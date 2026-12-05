-- Run ONCE in Supabase SQL Editor, AFTER schema.sql. Adds phone numbers, member links and the double-entry ledger.
alter table profiles add column if not exists phone text unique;
alter table planets add column if not exists linked_user uuid references auth.users on delete set null;

create table txns(
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users,
  kind text not null check (kind in ('income','expense','transfer','move')),
  memo text default '', occurred_on date not null default current_date, created_at timestamptz default now());
create table entries(
  id bigint generated always as identity primary key,
  txn_id uuid not null references txns on delete restrict,
  owner uuid not null references auth.users,
  account text not null,            -- 'wallet' | 'planet:<id>' | 'income:<source>'
  amount numeric(14,2) not null);   -- debit +, credit −; each txn sums to 0 per owner
create index on entries(owner,account);
alter table txns enable row level security;
alter table entries enable row level security;
-- read-only for clients: no insert/update/delete policies => the ledger can only change through post_txn()
create policy see_entries on entries for select using (owner=auth.uid());
create policy see_txns on txns for select using (exists(select 1 from entries e where e.txn_id=txns.id and e.owner=auth.uid()));

create or replace function phone_taken(p text) returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from profiles where phone=p) $$;
create or replace function find_user_by_phone(p text) returns table(id uuid, display_name text) language sql security definer set search_path=public as
$$ select id, display_name from profiles where phone=p and id<>auth.uid() and auth.uid() is not null $$;
create or replace function my_balances() returns table(account text, bal numeric) language sql security definer set search_path=public as
$$ select account, sum(amount) from entries where owner=auth.uid() group by account $$;

create or replace function post_txn(p_kind text,p_amount numeric,p_memo text,p_date date,p_from text,p_to text,p_peer uuid)
returns uuid language plpgsql security definer set search_path=public as $$
declare me uuid:=auth.uid(); t uuid; bal numeric;
begin
  if me is null then raise exception 'forbidden'; end if;
  if p_amount is null or p_amount<=0 or p_amount>100000000 or p_from=p_to then raise exception 'amount'; end if;
  if p_from !~ '^(wallet|planet:.+|income:.+)$' or p_to !~ '^(wallet|planet:.+)$' then raise exception 'forbidden'; end if;
  if p_from like 'planet:%' and not exists(select 1 from planets where owner=me and linked_user is null and 'planet:'||id=p_from) then raise exception 'forbidden'; end if;
  if p_to like 'planet:%' and not exists(select 1 from planets where owner=me and 'planet:'||id=p_to) then raise exception 'forbidden'; end if;
  if p_peer is not null and not exists(select 1 from planets where owner=me and linked_user=p_peer and 'planet:'||id=p_to) then raise exception 'forbidden'; end if;
  perform pg_advisory_xact_lock(hashtext(me::text));
  if p_from not like 'income:%' then
    select coalesce(sum(amount),0) into bal from entries where owner=me and account=p_from;
    if bal<p_amount then raise exception 'insufficient'; end if;
  end if;
  insert into txns(created_by,kind,memo,occurred_on) values(me,p_kind,left(coalesce(p_memo,''),60),coalesce(p_date,current_date)) returning id into t;
  insert into entries(txn_id,owner,account,amount) values (t,me,p_from,-p_amount),(t,me,p_to,p_amount);
  if p_peer is not null then
    insert into entries(txn_id,owner,account,amount) values (t,p_peer,'wallet',p_amount),(t,p_peer,'income:โอนจากผู้ใช้อื่น',-p_amount);
  end if;
  return t;
end $$;

revoke all on function phone_taken(text), find_user_by_phone(text), my_balances(), post_txn(text,numeric,text,date,text,text,uuid) from public, anon;
grant execute on function phone_taken(text) to anon, authenticated;
grant execute on function find_user_by_phone(text), my_balances(), post_txn(text,numeric,text,date,text,text,uuid) to authenticated;
