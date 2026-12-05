// Data layer: Supabase when config.js is filled in, otherwise a local demo backend. Same interface for both.
const Store=(()=>{
const C=window.FU_CONFIG||{},remote=!!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase),sb=remote?supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;
const BAD=/[<>&"'`]/g,clean=s=>String(s||'').replace(BAD,'').trim().slice(0,24);
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},W=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const TEX=['rocky','gas','ocean','ice','lava','desert'],num=(v,d)=>Number.isFinite(+v)?+v:d;
const norm=r=>({id:String(r.id),name:clean(r.name)||'?',type:['person','recurring','other'].includes(r.type)?r.type:'other',orbitLevel:Math.min(3,Math.max(1,num(r.orbitLevel,1)|0)),size:Math.min(.8,Math.max(.25,num(r.size,.4))),initialAngle:num(r.initialAngle,0),rotationSpeed:num(r.rotationSpeed,.4),texture:TEX.includes(r.texture)?r.texture:'rocky',description:String(r.description||'').replace(BAD,'').slice(0,80),mockBalance:num(r.mockBalance,0)});
const toRow=(p,o)=>({owner:o,id:p.id,name:p.name,type:p.type,orbit_level:p.orbitLevel,size:p.size,initial_angle:p.initialAngle,rotation_speed:p.rotationSpeed,texture:p.texture,description:p.description,mock_balance:p.mockBalance});
const fromRow=r=>norm({id:r.id,name:r.name,type:r.type,orbitLevel:r.orbit_level,size:r.size,initialAngle:r.initial_angle,rotationSpeed:r.rotation_speed,texture:r.texture,description:r.description,mockBalance:r.mock_balance});
const dn=u=>u.user_metadata&&u.user_metadata.display_name;
let cur=null;const db=()=>J('fu_db_'+cur.id),put=d=>W('fu_db_'+cur.id,d);
return{mode:remote?'supabase':'local',clean,
async user(){if(remote){const{data}=await sb.auth.getSession(),u=data.session&&data.session.user;return u?{id:u.id,email:u.email,name:dn(u)}:null}return J('fu_session')},
async signUp(email,pw,name){if(remote){const{data,error}=await sb.auth.signUp({email,password:pw,options:{data:{display_name:name}}});if(error)throw error;if(!data.session)throw Error('สมัครสำเร็จ — กรุณายืนยันอีเมล แล้วกลับมาเข้าสู่ระบบ');return{id:data.user.id,email,name}}
 const us=J('fu_users')||{};if(us[email])throw Error('อีเมลนี้ถูกใช้แล้ว');const u={id:'u'+Date.now().toString(36),email,name};us[email]={...u,h:await sha(pw)};W('fu_users',us);W('fu_session',u);return u},
async signIn(email,pw){if(remote){const{data,error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw error;return{id:data.user.id,email,name:dn(data.user)}}
 const r=(J('fu_users')||{})[email];if(!r||r.h!==await sha(pw))throw Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');const{h,...u}=r;W('fu_session',u);return u},
async signOut(){if(remote)await sb.auth.signOut();else localStorage.removeItem('fu_session')},
async load(u){cur=u;
 if(remote){let{data:p}=await sb.from('profiles').select('*').eq('id',u.id).maybeSingle();
  if(!p){const r=await sb.from('profiles').insert({id:u.id,display_name:clean(u.name)}).select().single();if(r.error)throw r.error;p=r.data}
  let{data:rows,error}=await sb.from('planets').select('*').eq('owner',u.id);if(error)throw error;
  if(!rows.length){const r=await sb.from('planets').insert(CFG.planets.map(x=>toRow(x,u.id))).select();if(r.error)throw r.error;rows=r.data}
  return{user:u,profile:{name:clean(p.display_name)||'ผู้ใช้',balance:num(p.balance,0),income:num(p.income,0),expense:num(p.expense,0)},planets:rows.map(fromRow)}}
 let d=db();if(!d){d={profile:{name:clean(u.name),balance:CFG.user.balance,income:CFG.user.income,expense:CFG.user.expense},planets:CFG.planets};put(d)}
 return{user:u,profile:{...d.profile,name:clean(d.profile.name)||'ผู้ใช้'},planets:d.planets.map(norm)}},
async saveName(n){n=clean(n);if(remote){const r=await sb.from('profiles').update({display_name:n}).eq('id',cur.id);if(r.error)throw r.error}else{const d=db();d.profile.name=n;put(d)}},
async addMember(p){p=norm(p);if(remote){const r=await sb.from('planets').insert(toRow(p,cur.id));if(r.error)throw r.error}else{const d=db();d.planets.push(p);put(d)}},
async removeMember(id){if(remote){const r=await sb.from('planets').delete().eq('owner',cur.id).eq('id',id);if(r.error)throw r.error}else{const d=db();d.planets=d.planets.filter(p=>p.id!==id);put(d)}}};
})();
