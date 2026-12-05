// Data layer. Supabase when config.js is filled in, else a local demo backend (same interface).
// Money = double-entry ledger: every txn writes balanced entries; balances are always derived, never stored.
const Store=(()=>{
const C=window.FU_CONFIG||{},remote=!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase),sb=remote?supabase.createClient((u=>{try{return new URL(u.trim()).origin}catch(e){return u.trim()}})(C.SUPABASE_URL),C.SUPABASE_ANON_KEY.trim()):null;
const BAD=/[<>&"'`]/g,clean=s=>String(s||'').replace(BAD,'').trim().slice(0,24),memo=s=>String(s||'').replace(BAD,'').trim().slice(0,60);
const phone=s=>{let d=String(s||'').replace(/\D/g,'');if(/^66\d{9}$/.test(d))d='0'+d.slice(2);return/^0\d{8,9}$/.test(d)?d:''};
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},W=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const TEX=['rocky','gas','ocean','ice','lava','desert'],num=(v,d)=>Number.isFinite(+v)?+v:d,r2=v=>Math.round(v*100)/100;
const norm=r=>({id:String(r.id),name:clean(r.name)||'?',type:['person','recurring','other','saving'].includes(r.type)?r.type:'other',orbitLevel:Math.min(3,Math.max(1,num(r.orbitLevel,1)|0)),size:Math.min(.8,Math.max(.25,num(r.size,.4))),initialAngle:num(r.initialAngle,0),rotationSpeed:num(r.rotationSpeed,.4),texture:TEX.includes(r.texture)?r.texture:'rocky',description:String(r.description||'').replace(BAD,'').slice(0,80),mockBalance:0,linkedUser:/^[\w-]{3,40}$/.test(r.linkedUser||'')?r.linkedUser:null});
const toRow=(p,o)=>({owner:o,id:p.id,name:p.name,type:p.type,orbit_level:p.orbitLevel,size:p.size,initial_angle:p.initialAngle,rotation_speed:p.rotationSpeed,texture:p.texture,description:p.description,mock_balance:0,linked_user:p.linkedUser||null});
const fromRow=r=>norm({id:r.id,name:r.name,type:r.type,orbitLevel:r.orbit_level,size:r.size,initialAngle:r.initial_angle,rotationSpeed:r.rotation_speed,texture:r.texture,description:r.description,linkedUser:r.linked_user});
const dn=u=>u.user_metadata&&u.user_metadata.display_name,ph0=u=>u.user_metadata&&u.user_metadata.phone;
const summ=(B,name,ph,pl)=>{const sav=new Set(pl.filter(p=>p.type==='saving').map(p=>'planet:'+p.id)),S=f=>r2(Object.entries(B).filter(([k])=>f(k)).reduce((a,[,v])=>a+v,0));return{name:clean(name)||'ผู้ใช้',phone:ph||'',balance:r2(B.wallet||0),income:0-S(k=>k.startsWith('income:')),expense:S(k=>k.startsWith('planet:')&&!sav.has(k)),saving:S(k=>sav.has(k))}};
const withBal=(rows,B)=>rows.map(p=>({...p,mockBalance:r2(B['planet:'+p.id]||0)}));
const ERR={insufficient:'ยอดเงินไม่พอ',amount:'จำนวนเงินไม่ถูกต้อง',forbidden:'ไม่อนุญาตรายการนี้'};
let cur=null;const db=()=>J('fu_db_'+cur.id),put=d=>W('fu_db_'+cur.id,d),lb=d=>{const B={};(d.ledger||[]).forEach(e=>B[e.account]=(B[e.account]||0)+e.amount);return B};
return{mode:remote?'supabase':'local',clean,memo,phone,
async user(){if(remote){const{data}=await sb.auth.getSession(),u=data.session&&data.session.user;return u?{id:u.id,email:u.email,name:dn(u),phone:ph0(u)}:null}return J('fu_session')},
async signUp(email,pw,name,ph){if(remote){const t=await sb.rpc('phone_taken',{p:ph});if(t.data)throw Error('เบอร์โทรนี้ถูกใช้แล้ว');
  const{data,error}=await sb.auth.signUp({email,password:pw,options:{data:{display_name:name,phone:ph}}});if(error)throw error;if(!data.session)throw Error('สมัครสำเร็จ — กรุณายืนยันอีเมล แล้วกลับมาเข้าสู่ระบบ');return{id:data.user.id,email,name,phone:ph}}
 const us=J('fu_users')||{};if(us[email])throw Error('อีเมลนี้ถูกใช้แล้ว');if(Object.values(us).some(x=>x.phone===ph))throw Error('เบอร์โทรนี้ถูกใช้แล้ว');
 const u={id:'u'+Date.now().toString(36),email,name,phone:ph};us[email]={...u,h:await sha(pw)};W('fu_users',us);W('fu_session',u);return u},
async signIn(email,pw){if(remote){const{data,error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw error;return{id:data.user.id,email,name:dn(data.user),phone:ph0(data.user)}}
 const r=(J('fu_users')||{})[email];if(!r||r.h!==await sha(pw))throw Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');const{h,...u}=r;W('fu_session',u);return u},
async signOut(){if(remote)await sb.auth.signOut();else localStorage.removeItem('fu_session')},
async load(u){cur=u;
 if(remote){let{data:p}=await sb.from('profiles').select('*').eq('id',u.id).maybeSingle();
  if(!p){const r=await sb.from('profiles').insert({id:u.id,display_name:clean(u.name),phone:phone(u.phone)||null}).select().single();if(r.error)throw r.error;p=r.data}
  let{data:rows,error}=await sb.from('planets').select('*').eq('owner',u.id);if(error)throw error;
  if(!rows.length){const r=await sb.from('planets').insert(CFG.planets.map(x=>toRow(x,u.id))).select();if(r.error)throw r.error;rows=r.data}
  const b=await sb.rpc('my_balances');if(b.error)throw b.error;const B={};b.data.forEach(r=>B[r.account]=+r.bal);
  const pl=withBal(rows.map(fromRow),B);return{user:u,profile:summ(B,p.display_name,p.phone,pl),planets:pl}}
 let d=db();if(!d){d={profile:{name:clean(u.name),phone:u.phone||''},planets:CFG.planets.map(norm),ledger:[]};put(d)}const B=lb(d);
 const pl=withBal(d.planets.map(norm),B);return{user:u,profile:summ(B,d.profile.name,d.profile.phone,pl),planets:pl}},
async saveProfile(n,p){n=clean(n);const ph=phone(p);if(p&&!ph)throw Error('เบอร์โทรไม่ถูกต้อง');
 if(remote){const r=await sb.from('profiles').update({display_name:n||'ผู้ใช้',phone:ph||null}).eq('id',cur.id);if(r.error)throw Error(r.error.code==='23505'?'เบอร์โทรนี้ถูกใช้แล้ว':r.error.message)}
 else{const us=J('fu_users')||{};if(ph&&Object.values(us).some(x=>x.phone===ph&&x.id!==cur.id))throw Error('เบอร์โทรนี้ถูกใช้แล้ว');if(us[cur.email]){us[cur.email].phone=ph;W('fu_users',us)}const d=db();d.profile={name:n||d.profile.name,phone:ph};put(d)}},
async findByPhone(p){if(remote){const r=await sb.rpc('find_user_by_phone',{p});if(r.error)throw r.error;const x=r.data&&r.data[0];return x?{id:x.id,name:clean(x.display_name)||'ผู้ใช้'}:null}
 const x=Object.values(J('fu_users')||{}).find(u=>u.phone===p);return x?{id:x.id,name:clean(x.name)||'ผู้ใช้'}:null},
async addMember(p){p=norm(p);if(remote){const r=await sb.from('planets').insert(toRow(p,cur.id));if(r.error)throw r.error}else{const d=db();d.planets.push(p);put(d)}},
async setOrbit(id,lv,ang){if(remote){const r=await sb.from('planets').update({orbit_level:lv,initial_angle:ang}).eq('owner',cur.id).eq('id',id);if(r.error)throw r.error}else{const d=db(),p=d.planets.find(x=>x.id===id);if(p){p.orbitLevel=lv;p.initialAngle=ang;put(d)}}},
async editPlanet(id,x){const row={};if(x.name!==undefined){row.name=clean(x.name);if(!row.name)throw Error('กรุณากรอกชื่อ')}if(x.type)row.type=x.type==='saving'?'saving':'other';if(x.orbitLevel){row.orbit_level=x.orbitLevel;row.initial_angle=x.initialAngle}
 if(remote){const r=await sb.from('planets').update(row).eq('owner',cur.id).eq('id',id);if(r.error)throw r.error}
 else{const d=db(),p=d.planets.find(z=>z.id===id);if(p){if(row.name)p.name=row.name;if(row.type)p.type=row.type;if(row.orbit_level){p.orbitLevel=row.orbit_level;p.initialAngle=row.initial_angle}put(d)}}},
async removeMember(id){if(remote){const r=await sb.from('planets').delete().eq('owner',cur.id).eq('id',id);if(r.error)throw r.error}else{const d=db();d.planets=d.planets.filter(p=>p.id!==id);put(d)}},
async post(t){const a=r2(t.amount);
 if(remote){const{error}=await sb.rpc('post_txn',{p_kind:t.kind,p_amount:a,p_memo:memo(t.memo),p_date:t.date,p_from:t.from,p_to:t.to,p_peer:t.peer||null});if(error)throw Error(ERR[error.message]||error.message);return}
 const d=db(),B=lb(d);if(!(a>0))throw Error(ERR.amount);if(!t.from.startsWith('income:')&&(B[t.from]||0)<a-1e-9)throw Error(ERR.insufficient);
 const base={id:Date.now().toString(36),kind:t.kind,memo:memo(t.memo),date:t.date};
 d.ledger=(d.ledger||[]).concat([{...base,account:t.from,amount:-a},{...base,account:t.to,amount:a}]);put(d);
 if(t.peer){const k='fu_db_'+t.peer,p=J(k)||{profile:{name:'',phone:''},planets:CFG.planets.map(norm),ledger:[]};p.ledger=(p.ledger||[]).concat([{...base,account:'wallet',amount:a},{...base,account:'income:โอนจากผู้ใช้อื่น',amount:-a}]);W(k,p)}},
async history(){if(remote){const{data,error}=await sb.from('entries').select('amount,txns(kind,memo,occurred_on)').eq('owner',cur.id).eq('account','wallet').order('id',{ascending:false}).limit(50);if(error)throw error;
  return data.map(r=>({amount:+r.amount,kind:r.txns.kind,memo:memo(r.txns.memo),date:String(r.txns.occurred_on).slice(0,10)}))}
 return(db().ledger||[]).filter(e=>e.account==='wallet').reverse().slice(0,50).map(e=>({amount:e.amount,kind:e.kind,memo:e.memo,date:String(e.date).slice(0,10)}))}};
})();
