(function(){
const box=document.getElementById('auth'),SK='fpm_session';
const read=()=>{try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}};
if(!FIREBASE.apiKey||!FIREBASE.projectId){document.getElementById('account').innerHTML='<p>Login weli lama habayn: buuxi config.js (README.txt).</p>';return}
const api=(path,body)=>call('https://identitytoolkit.googleapis.com/v1/accounts:'+path+'?key='+FIREBASE.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
const docs='https://firestore.googleapis.com/v1/projects/'+FIREBASE.projectId+'/databases/(default)/documents/users';
async function call(url,opt){const r=await fetch(url,opt),j=await r.json();if(!r.ok){const e=new Error(j.error?.message||'ERROR');e.server=true;throw e}return j}
const messages={EMAIL_EXISTS:'Email-kan hore ayaa loo diiwaan geliyey. Riix Gal.',INVALID_LOGIN_CREDENTIALS:'Email ama password khaldan.',TOO_MANY_ATTEMPTS_TRY_LATER:'Isku dayo badan. Sug wax yar.'};
function screen(msg){box.hidden=false;box.innerHTML=`<div class="dialog"><h2>⚽ Football Pro Manager</h2><div class="field"><label>Gmail</label><input id="em" type="email" autocomplete="username"></div><div class="field"><label>Password-ka app-ka (ugu yaraan 8 xaraf; HA isticmaalin kan Gmail-kaaga)</label><input id="pw" type="password"></div><p id="msg"></p><div class="actions"><button class="primary" id="in">Gal</button><button class="secondary" id="up">Is diiwaan geli</button><button class="link" id="forgot">Password ma ilowday?</button></div></div>`;
 document.getElementById('msg').textContent=msg||'';
 document.getElementById('in').onclick=()=>submit(false);document.getElementById('up').onclick=()=>submit(true);document.getElementById('forgot').onclick=forgot}
const say=t=>document.getElementById('msg').textContent=t;
const email=()=>document.getElementById('em').value.trim().toLowerCase();
const fail=e=>say(e.server?(messages[e.message]||e.message):'Internet ma jiro. Mar kale isku day.');
async function forgot(){if(!email().endsWith('@gmail.com'))return say('Marka hore qor Gmail-kaaga.');try{await api('sendOobCode',{requestType:'PASSWORD_RESET',email:email()});say('Fiiri Gmail-kaaga (xitaa Spam).')}catch(e){fail(e)}}
async function submit(isNew){const em=email(),pw=document.getElementById('pw').value;
 if(!/^[^@\s]+@gmail\.com$/.test(em))return say('Geli Gmail sax ah (@gmail.com).');
 if(pw.length<8)return say('Password-ku waa inuu ka kooban yahay 8 xaraf ama ka badan.');
 say('Sug...');
 try{const r=await api(isNew?'signUp':'signInWithPassword',{email:em,password:pw,returnSecureToken:true});
  const u=(await api('lookup',{idToken:r.idToken})).users[0];
  if(!u.emailVerified){await api('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:r.idToken}).catch(()=>{});return say('Link xaqiijin ah ayaa Gmail-kaaga loo diray (fiiri Spam). Riix link-ga, kadibna riix Gal.')}
  const s={uid:r.localId,email:em,refresh:r.refreshToken};localStorage.setItem(SK,JSON.stringify(s));await enter(s,r.idToken)}catch(e){fail(e)}}
async function enter(s,token){box.hidden=true;
 const admin=s.email===ADMIN_EMAIL,acc=document.getElementById('account'),rep=document.getElementById('adminReport');
 acc.innerHTML='<p id="who"></p><button class="secondary" id="out">Ka bax</button>';
 document.getElementById('who').textContent=s.email+(admin?' (Admin)':'');
 document.getElementById('out').onclick=()=>{localStorage.removeItem(SK);rep.hidden=true;acc.innerHTML='';screen()};
 if(!token)return;
 const auth={Authorization:'Bearer '+token};
 try{await call(docs+'/'+s.uid+'?updateMask.fieldPaths=email&updateMask.fieldPaths=lastSeen',{method:'PATCH',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({fields:{email:{stringValue:s.email},lastSeen:{timestampValue:new Date().toISOString()}}})});
  if(admin)await report(auth)}catch(e){if(admin){rep.hidden=false;rep.textContent='Warbixinta lama keeni karo: '+e.message}}}
async function report(auth){let all=[],page='';do{const j=await call(docs+'?pageSize=300'+(page?'&pageToken='+page:''),{headers:auth});all=all.concat(j.documents||[]);page=j.nextPageToken}while(page);
 const rows=all.map(d=>[d.fields.email?.stringValue||'',d.fields.lastSeen?.timestampValue||'']).sort((a,b)=>b[1].localeCompare(a[1]));
 const day=new Date().toDateString(),now=rows.filter(r=>new Date(r[1]).toDateString()===day).length;
 const rep=document.getElementById('adminReport');rep.hidden=false;
 rep.innerHTML=`<h2>Warbixinta Admin</h2><p>Dadka soo galay: <b>${rows.length}</b> · Maanta: <b>${now}</b></p>`+rows.map(r=>`<p>${esc(r[0])} <span class="muted">· ${esc(new Date(r[1]).toLocaleString())}</span></p>`).join('')}
async function start(){const s=read();if(!s)return screen();enter(s);
 try{const r=await call('https://securetoken.googleapis.com/v1/token?key='+FIREBASE.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.refresh)});await enter(s,r.id_token)}
 catch(e){if(e.server){localStorage.removeItem(SK);screen('Fadlan mar kale gal.')}}}
start();
})();
