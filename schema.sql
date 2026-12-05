-- Run in Supabase → SQL Editor. Each user can only ever see their own universe (RLS).
create table profiles(
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default '',
  balance numeric not null default 45850, income numeric not null default 35000, expense numeric not null default 12500,
  created_at timestamptz default now());
create table planets(
  owner uuid not null references auth.users on delete cascade,
  id text not null, name text not null, type text not null,
  orbit_level int not null check (orbit_level between 1 and 3),
  size real not null, initial_angle real not null, rotation_speed real not null default 0.4,
  texture text not null, description text default '', mock_balance numeric not null default 0,
  primary key (owner,id));
alter table profiles enable row level security;
alter table planets enable row level security;
create policy own_profile on profiles for all using (id=auth.uid()) with check (id=auth.uid());
create policy own_planets on planets for all using (owner=auth.uid()) with check (owner=auth.uid());
