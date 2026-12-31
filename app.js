
const $=id=>document.getElementById(id);
const mk=s=>({get(k){try{return s.getItem(k)}catch(e){return null}},set(k,v){try{s.setItem(k,v)}catch(e){}},del(k){try{s.removeItem(k)}catch(e){}}});
const store=mk(window.localStorage),sess=mk(window.sessionStorage);
const pad=(n,l=2)=>String(n).padStart(l,'0');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const log=(t,c)=>{const p=document.createElement('div');if(c)p.className=c;p.textContent=t;$('log').appendChild(p);return p;};
const logH=(h,c)=>{const p=document.createElement('div');if(c)p.className=c;p.innerHTML=h;$('log').appendChild(p);return p;};

/* ---------- Ayudas emergentes (aparecen solo al pasar el puntero o al enfocar) ---------- */
const TIPS={
 busca:'<b>Búsqueda de datos faltantes (opcional).</b> Mira primero tu catálogo y, si hace falta, consulta VIES (Comisión Europea), GLEIF y OpenStreetMap según lo que ya hayas rellenado: NIF/CIF, nombre o dirección. Si escribes la web de la empresa en el nombre, lee su aviso legal (a través de r.jina.ai, que solo recibe la dirección web). Solo se consulta al pulsar y solo con datos de empresas, nunca de personas físicas. Lo que encuentre aparece en <b>azul</b> y no se puede generar el documento hasta que lo confirmes o lo descartes.',
 scan:'Fotografía el albarán, CMR o documento de transporte (bien iluminado, de frente y sin reflejos) y la app intentará rellenar los datos del formulario. Lo leído queda en <b>amarillo</b> para que lo revises; lo que no encuentre lo completas tú. La lectura se hace en tu dispositivo: la imagen no se sube a ningún sitio. La primera vez descarga el motor de lectura (unos 8 MB) y después queda guardado en el equipo. También admite un PDF: si el PDF tiene texto se lee directamente, sin OCR. Reconoce español, inglés, francés, alemán y chino (elige el idioma). No se leen datos del conductor.',
 rot:'Úsalo si el texto sale de lado o al revés.',
 adr:'Solo se aplica si alguna línea está marcada como mercancía peligrosa. La herramienta imprime los datos que le indicas (nº ONU, designación, peligro, grupo de embalaje, código de túnel, bultos, cantidad, expedidor y destinatario con dirección), pero <b>no decide</b> si algo procede ni resuelve todos los supuestos del ADR. No cubre, entre otros: embalajes vacíos sin limpiar, tramos marítimos o aéreos, exigencias por clase o disposición especial, ni el grado de llenado de cisternas (RD 97/2014, art. 43: se indica en % y no aplica a gases de la clase 2). Revisa el resultado con tu consejero de seguridad ADR.',
 adr_ex:'Se imprime la cantidad total y el valor calculado por categoría. Usa kg de masa neta para sólidos, litros para líquidos y kg de masa bruta para objetos (consulta el 1.1.3.6.3 para el resto). Exige categoría de transporte en todas las líneas ADR, máximo 1000 puntos y no admite categoría 0. El cálculo es orientativo y no decide la exención.',
 adr_mx:'Texto libre; no sustituye la comprobación de cada supuesto del ADR.',
 adr_ins:'Esta web no genera ni sustituye las instrucciones escritas ni la identificación con foto. Sin esta confirmación no se emite un documento con mercancías peligrosas.',
 env:'Mención adicional del 5.4.1.1.18. No procede para UN 3077 ni UN 3082, cuya designación ya la incluye.',
 wst:'Se antepone «RESIDUO» a la designación (5.4.1.1.3.1), salvo que ya forme parte de ella.',
 sus:'Solo si es una modificación de datos o un cambio de vehículo durante el servicio. El original se conserva.',
 sig:'Opcional: los recuadros de sello y firma de la copia impresa no son requisito del DeCA.',
 incpd:'Nombre, DNI/NIE y teléfono del conductor. No los exige la norma y el PDF es accesible para quien tenga el enlace.',
 dpo:'Email o teléfono para ejercer derechos de protección de datos. Obligatorio si rellenas DNI o teléfono del conductor.',
 foreign:'No se valida el formato de NIF/DNI.',
 rnd:'Hace la URL no adivinable.',
 pdfsrv:'Dirección del servicio que guarda los PDFs y el catálogo (Cloudflare). No hace falta cambiarla.',
 sync:'Se guarda en un repositorio <b>privado</b> a través de tu servicio de Cloudflare y se sincroniza al iniciar (empresas, mercancías, datos ADR…). <b>Nunca</b> se sincronizan datos del conductor ni de personas físicas (NIF/DNI/NIE).',
 syncp:'Solo se sincroniza si la denominación parece de empresa (S.L., S.A., etc.). No marcar si es una persona física.',
 lock:'Es un bloqueo contra cambios accidentales, no una medida de seguridad.',
 dirs:'Se abren en otra pestaña y la app no les envía ningún dato: copia el nombre o el CIF y pégalo en su buscador. Úsalos solo con empresas.'};
let tipT=null,tipEl=null;
function showTip(el){const t=TIPS[el.dataset.tip];if(!t)return;clearTimeout(tipT);
 if(tipEl&&tipEl!==el)tipEl.removeAttribute('aria-describedby');tipEl=el;
 const b=$('tip');b.innerHTML=t;b.hidden=false;el.setAttribute('aria-describedby','tip');
 const r=el.getBoundingClientRect(),bw=b.offsetWidth,bh=b.offsetHeight,vw=window.innerWidth||1024,vh=window.innerHeight||768;
 let x=Math.min(Math.max(8,r.left),Math.max(8,vw-bw-8)),y=r.bottom+8;if(y+bh>vh-8&&r.top-bh-8>8)y=r.top-bh-8;
 b.style.left=(x+(window.scrollX||0))+'px';b.style.top=(y+(window.scrollY||0))+'px';}
function hideTip(now){clearTimeout(tipT);const f=()=>{$('tip').hidden=true;if(tipEl)tipEl.removeAttribute('aria-describedby');tipEl=null;};if(now)f();else tipT=setTimeout(f,180);}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el&&el!==tipEl)showTip(el);else if(el)clearTimeout(tipT);});
document.addEventListener('mouseout',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(!el)return;const to=e.relatedTarget;if(to&&(el.contains(to)||$('tip').contains(to)))return;hideTip();});
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el)showTip(el);});
document.addEventListener('focusout',()=>hideTip());
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip(true);});
$('tip').addEventListener('mouseenter',()=>clearTimeout(tipT));$('tip').addEventListener('mouseleave',()=>hideTip());

/* ---------- Librerías (SRI opcional) ---------- */
/* Librerías servidas desde este mismo repositorio (sin CDN): jsPDF 2.5.1, pdf-lib 1.17.1, qrcode-generator 1.4.4. Licencias en LICENCIAS-librerias.txt */
const LIBS=[['jspdf','jspdf.umd.min.js'],['pdflib','pdf-lib.min.js'],['qr','qrcode.min.js']];
const SRI={};
const libsReady=Promise.all(LIBS.map(([k,u])=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.crossOrigin='anonymous';if(SRI[k])s.integrity=SRI[k];
 s.onload=res;s.onerror=()=>rej(new Error('No se pudo cargar la librería '+k+' (sin conexión, bloqueo o hash SRI incorrecto).'));document.head.appendChild(s);}))).catch(e=>e);
if(LIBS.some(([k,u])=>/^https?:/i.test(u)&&!SRI[k])){const b=$('sri');b.hidden=false;b.textContent='Aviso de seguridad: las librerías se cargan sin verificación de integridad (SRI). Rellena el objeto SRI del código con los hashes de cdnjs.';}

/* ---------- Formulario ---------- */
const FORM={
 gc:[['c_nom','Nombre o denominación social *',1],['c_nif','NIF / CIF *',1],['c_dir','Domicilio *',1]],
 gt:[['t_nom','Nombre o denominación social *',1],['t_nif','NIF / CIF *',1],['t_mat','Matrícula del vehículo (tractor) *',1],['t_rem','Matrícula del remolque (si lo hay)'],['f_srv','Fecha y hora previstas de inicio del servicio *',1,'type="datetime-local"']],
 gh:[['h_nom','Nombre del conductor'],['h_dni','DNI/NIE del conductor'],['h_tel','Teléfono del conductor',0,'type="tel" autocomplete="tel"']],
 go:[['o_nom','Lugar / empresa de origen *',1],['o_dir','Dirección'],['o_loc','C.P. y población']],
 gd:[['d_nom','Lugar / empresa de destino *',1],['d_dir','Dirección'],['d_loc','C.P. y población']],
 gp:[['ref_alb','Nº de albarán / referencia del cliente'],['r_nom','Destinatario (nombre o razón social)'],['r_nif','NIF / CIF del destinatario'],['x_nom','Expedidor, si es distinto del cargador (nombre y dirección)'],['ins','Instrucciones del cargador'],['res','Reservas / observaciones al recibir la mercancía']]};
const LAB={};
Object.entries(FORM).forEach(([g,fs])=>{$(g).innerHTML=fs.map(([id,lab,req,ex])=>{LAB[id]=lab.replace(' *','');ex=ex||'';
 return '<div><label for="'+id+'">'+lab+'</label><input id="'+id+'" maxlength="150" '+(req?'required aria-required="true" ':'')+(ex.includes('autocomplete')?'':'autocomplete="off" ')+ex+'></div>';}).join('');});

/* ---------- Ajustes protegidos ---------- */
const ADMIN_HASH='37984f381664576d0106a509781b55756a2f0cb1c07c19ecf1fec48b184e1a1c';
const TXT=new TextEncoder();
async function sha(s){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',TXT.encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');}
function setLock(on){document.querySelectorAll('.lock').forEach(c=>c.disabled=on);
 $('lockst').textContent=on?'Ajustes bloqueados con sus valores por defecto.':'Ajustes desbloqueados hasta que cierres o recargues la página.';}
async function unlockSettings(){try{if((await sha($('adm').value))===ADMIN_HASH){setLock(false);$('adm').value='';}else log('Contraseña de ajustes incorrecta.','er');}catch(e){log('No se pudo comprobar la contraseña: '+e.message,'er');}}
['g_rnd','sync_on','sync_o','sync_d'].forEach(id=>$(id).checked=true);
setLock(true);
$('inc_pd').addEventListener('change',()=>{$('drv').hidden=!$('inc_pd').checked;});

/* ---------- Memoria: catálogo en DeCA-datos (solo datos no personales) ---------- */
['deca_loc','deca_loc_ts','deca_mem_on'].forEach(k=>store.del(k)); /* limpia memoria local de versiones anteriores */
const MEMF=['c_nom','c_nif','c_dir','t_nom','t_nif','t_mat','t_rem','o_nom','o_dir','o_loc','d_nom','d_dir','d_loc','r_nom','r_nif'];
const DLK=MEMF.concat(['n','lc','tb','un','ds','pl','tn']);
const GROUPS={c:['c_nom','c_nif','c_dir'],t:['t_nom','t_nif'],o:['o_nom','o_dir','o_loc'],d:['d_nom','d_dir','d_loc'],r:['r_nom','r_nif']};
const DEF={tb:['Palé','Caja','Saco','Bidón','Rollo','Granel','Otros'],tn:['(B)','(B/D)','(B/E)','(C/D)','(C/E)','(D/E)','(E)','-'],pl:['1','2.1','2.2','2.3','3','4.1','4.2','4.3','5.1','5.2','6.1','6.2','7','8','9']};
const BADK=new Set(['__proto__','constructor','prototype']);
const CLD={mem:{},prof:{}};
const safeParse=t=>{try{const v=JSON.parse(t||'{}');return v&&typeof v==='object'?v:{}}catch(e){return {}}};
function load(S,raw){const o=safeParse(raw);if(o.mem&&typeof o.mem==='object')S.mem=o.mem;if(o.prof&&typeof o.prof==='object')S.prof=o.prof;}
load(CLD,store.get('deca_cld'));
const look=(g,n)=>(CLD.prof[g]||{})[n];
function dl(key){let el=$('dl_'+key);if(!el){el=document.createElement('datalist');el.id='dl_'+key;document.body.appendChild(el);}
 const a=k=>Array.isArray(k)?k:[];
 el.innerHTML=[...new Set([...a(CLD.mem[key]),...(DEF[key]||[])])].map(v=>'<option value="'+esc(v)+'">').join('');}
const dlAll=()=>DLK.forEach(dl);
function addMem(S,key,v){v=(v||'').trim();if(!v||BADK.has(key))return;S.mem[key]=[v,...(S.mem[key]||[]).filter(x=>x!==v)].slice(0,200);}
function setProf(S,g,name,obj){name=(name||'').trim();if(!name||BADK.has(name))return;S.prof[g]=S.prof[g]||{};S.prof[g][name]=obj;}
dlAll();
MEMF.forEach(k=>$(k).setAttribute('list','dl_'+k));
Object.entries(GROUPS).forEach(([g,f])=>$(f[0]).addEventListener('change',()=>{
 const p=look(g,$(f[0]).value.trim());if(p)f.slice(1).forEach(k=>{if(typeof p[k]==='string')$(k).value=p[k];});}));

function looksCompany(name){const n=' '+String(name).toUpperCase().replace(/[.,()]/g,' ').replace(/\s+/g,' ')+' ';
 return [' S L ',' SL ',' SLU ',' S L U ',' SA ',' S A ',' SAU ',' S A U ',' SLL ',' S L L ',' SCOOP ',' S COOP ',' SC ',' S C ',' CB ',' C B ',' SRL ',' SOCIEDAD ',' COOPERATIVA ',' FUNDACION ',' FUNDACIÓN ',' ASOCIACION ',' ASOCIACIÓN ',' AYUNTAMIENTO ',' COMUNIDAD DE BIENES ',' LTD ',' GMBH ',' SAS ',' SARL ',' SPA ',' BV ',' NV ',' AG ',' INC ',' LLC '].some(t=>n.includes(t));}
/* Reglas: qué puede ir al catálogo (nunca personas físicas ni conductor) */
function cloudRules(){const f=$('foreign').checked;return{
 c:!f&&cifOk($('c_nif').value),t:!f&&cifOk($('t_nif').value),r:!f&&$('r_nif').value.trim()!==''&&cifOk($('r_nif').value),
 o:$('sync_o').checked&&looksCompany($('o_nom').value),d:$('sync_d').checked&&looksCompany($('d_nom').value)};}
function readLines(){return [...document.querySelectorAll('.lw')].map(w=>{const q=s=>w.querySelector(s).value.trim();return{
 lc:q('.lc'),n:q('.ln'),t:q('.lt'),a:w.querySelector('.la').checked,u:q('.lu'),ds:q('.ld'),pl:q('.lh'),ge:q('.lg'),tn:q('.lk'),cat:q('.lcat')};});}
function writeStore(S){
 const ok=cloudRules();
 Object.entries(GROUPS).forEach(([g,f])=>{if(!ok[g])return;f.forEach(k=>addMem(S,k,$(k).value));
  setProf(S,g,$(f[0]).value,Object.fromEntries(f.slice(1).map(k=>[k,$(k).value])));});
 if(ok.t){addMem(S,'t_mat',$('t_mat').value);addMem(S,'t_rem',$('t_rem').value);}
 readLines().forEach(l=>{if(!l.n)return;
  addMem(S,'n',l.n);addMem(S,'lc',l.lc);addMem(S,'tb',l.t);
  const un=l.a?('UN'+(l.u.match(/\d{4}/)||[''])[0]):'';
  setProf(S,'gp',l.n,{lc:l.lc,t:l.t,u:un});
  if(l.a&&un.length===6){addMem(S,'un',un);addMem(S,'ds',l.ds);addMem(S,'pl',l.pl);addMem(S,'tn',l.tn);setProf(S,'ad',un,{ds:l.ds,pl:l.pl,ge:l.ge,tn:l.tn,cat:l.cat});}});
}
function cacheCld(){if($('sync_on').checked)store.set('deca_cld',JSON.stringify({mem:CLD.mem,prof:CLD.prof}));}
$('sync_on').addEventListener('change',()=>{if($('sync_on').checked)startSync();});

/* ---------- Servicio de Cloudflare: catálogo y numeración ---------- */
let pulled=false,cldSha=null;
function mergeInto(A,B){
 Object.entries(B.mem||{}).forEach(([k,v])=>{if(BADK.has(k)||!Array.isArray(v))return;A.mem[k]=[...new Set([...(A.mem[k]||[]),...v.filter(x=>typeof x==='string')])].slice(0,200);});
 Object.entries(B.prof||{}).forEach(([g,m])=>{if(BADK.has(g)||!m||typeof m!=='object')return;A.prof[g]=A.prof[g]||{};
  Object.entries(m).forEach(([n,o])=>{if(BADK.has(n)||!o||typeof o!=='object')return;const clean={};Object.entries(o).forEach(([k,v])=>{if(typeof v==='string'&&!BADK.has(k))clean[k]=v;});A.prof[g][n]={...clean,...(A.prof[g][n]||{})};});});}
async function api(c,path,opt){
 opt=opt||{};
 if(!/^https:\/\//i.test(c.srv))throw new Error('La dirección del servicio debe empezar por https://');
 const init={method:opt.method||'GET',headers:{'Authorization':'Bearer '+authToken()}};
 if(opt.cache)init.cache=opt.cache;
 if(opt.body!==undefined){init.headers['Content-Type']='application/json';init.body=typeof opt.body==='string'?opt.body:JSON.stringify(opt.body);}
 return fetch(c.srv+path,init);}
function apiErr(r,msg){return new Error(msg+' (HTTP '+r.status+').');}
async function pull(){
 const c=cfg();
 if(!authToken())throw new Error('Entra con tu usuario para usar el servicio.');
 const r=await api(c,'/api/catalogo',{cache:'no-store'});
 if(r.status===401)throw new Error('La clave del servicio no es válida (HTTP 401).');
 if(r.status===404){cldSha=null;pulled=true;return;}
 if(!r.ok)throw apiErr(r,'No se pudo leer el catálogo');
 const j=await r.json();
 if(!j.existe){cldSha=null;pulled=true;return;}
 cldSha=j.sha||null;
 const txt=new TextDecoder().decode(Uint8Array.from(atob(String(j.content||'').replace(/\s/g,'')),ch=>ch.charCodeAt(0)));
 mergeInto(CLD,safeParse(txt));cacheCld();dlAll();pulled=true;}
async function push(){
 const c=cfg();
 for(let i=0;i<3;i++){
  const body={content:b64(new TextEncoder().encode(JSON.stringify({v:1,mem:CLD.mem,prof:CLD.prof})))};
  if(cldSha)body.sha=cldSha;
  const r=await api(c,'/api/catalogo',{method:'PUT',body:body});
  if(r.ok){const j=await r.json();cldSha=j.sha||cldSha;cacheCld();return;}
  if(r.status===409){await pull();continue;}
  if(r.status===401)throw new Error('La clave del servicio no es válida (HTTP 401).');
  throw apiErr(r,'No se pudo guardar el catálogo');}
 throw new Error('Conflicto al guardar el catálogo; reintenta.');}
function startSync(){if($('sync_on').checked&&authToken())pull().then(()=>log('Catálogo sincronizado al iniciar.','ok')).catch(e=>log(e.message,'er'));}
async function syncNow(){$('log').innerHTML='';try{if(!$('sync_on').checked)throw new Error('La sincronización está desactivada (ajuste protegido).');await pull();if(esAdmin()){await push();log('Catálogo sincronizado.','ok');}else{log('Catálogo actualizado (los usuarios solo lo leen).','ok');}}catch(e){log(e.message,'er');}}
async function cloudClear(){$('log').innerHTML='';try{if(!confirm('¿Borrar el catálogo guardado en la nube?'))return;await pull();
 const c=cfg();
 if(cldSha){const r=await api(c,'/api/catalogo',{method:'DELETE',body:{sha:cldSha}});if(!r.ok)throw apiErr(r,'No se pudo borrar');}
 CLD.mem={};CLD.prof={};cldSha=null;cacheCld();dlAll();log('Catálogo en la nube vaciado.','ok');}catch(e){log(e.message,'er');}}

/* ---------- Configuración persistente (sin datos personales) ---------- */
const SAVE=['g_pdfsrv'];
SAVE.forEach(id=>{const v=store.get('deca_'+id);if(v)$(id).value=v;});
['deca_tok','deca_tokc'].forEach(k=>{store.del(k);sess.del(k);}); /* limpia tokens de versiones anteriores */
/* La clave compartida ya no se usa: se borra de los equipos donde estuviera guardada. */
['deca_pdfkey'].forEach(k=>{store.del(k);sess.del(k);});

/* ---------- Sesión de usuario ---------- */
const SESK='deca_ses';
let SES=null;
function sesLeer(){try{const a=store.get(SESK)||sess.get(SESK);return a?JSON.parse(a):null;}catch(e){return null;}}
function sesGuardar(rec){SES=rec||null;if(!rec){store.del(SESK);sess.del(SESK);return;}
 const j=JSON.stringify(rec);(rec.recordar?store:sess).set(SESK,j);}
function authToken(){return SES&&SES.token?SES.token:'';}
const esAdmin=()=>!SES||SES.rol==='admin';

async function doLogin(){
 const c=cfg(),u=$('l_user').value.trim(),p=$('l_pass').value;$('l_msg').textContent='';
 if(!/^https:\/\//i.test(c.srv)){$('l_msg').textContent='La dirección del servicio debe empezar por https:// (Ajustes → Servicio y clave).';return;}
 if(!u||!p){$('l_msg').textContent='Escribe usuario y contraseña.';return;}
 try{
  const r=await fetch(c.srv+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({usuario:u,clave:p,recordar:$('l_rem').checked})});
  const j=await r.json().catch(()=>({}));
  if(r.status===429){$('l_msg').textContent='Demasiados intentos seguidos. Espera un cuarto de hora.';return;}
  if(!r.ok||!j.token){$('l_msg').textContent='Usuario o contraseña incorrectos.';return;}
  sesGuardar({token:j.token,usuario:j.usuario,rol:j.rol,recordar:$('l_rem').checked});
  $('l_pass').value='';$('l_msg').textContent='';
  aplicarSesion();
 }catch(e){$('l_msg').textContent='No se pudo conectar con el servicio ('+e.message+').';}}

async function salir(){
 try{const c=cfg();if(SES&&SES.token)await fetch(c.srv+'/api/logout',{method:'POST',headers:{'Authorization':'Bearer '+SES.token}});}catch(e){}
 sesGuardar(null);aplicarSesion();}

async function arrancar(){
 const g=sesLeer();
 if(g&&g.token){
  try{const r=await api(cfg(),'/api/sesion',{cache:'no-store'});
   if(r.ok){const j=await r.json();sesGuardar({...g,...j,token:g.token,recordar:g.recordar});}
   else sesGuardar(null);}
  catch(e){SES=g;}
 }
 aplicarSesion();}

function aplicarSesion(){
 const bar=$('sesbar'),admin=!SES||SES.rol==='admin';
 if(SES){
  document.body.classList.remove('noauth');$('login').hidden=true;bar.hidden=false;
  bar.innerHTML='Sesión: <b>'+esc(SES.usuario)+'</b> — '+(admin?'administrador':'usuario')+' ';
  const b=document.createElement('button');b.className='s';b.type='button';b.textContent='Salir';b.onclick=salir;bar.appendChild(b);
  $('setsec').hidden=!admin;$('prot').hidden=!admin;$('usuarios').hidden=!admin;
  setLock(!admin);
  if(admin)cargarUsuarios();
  startSync();
 }else{
  document.body.classList.add('noauth');bar.hidden=true;$('login').hidden=false;
  setLock(true);
  const f=$('l_user');if(f)f.focus();
 }}

async function cargarUsuarios(){
 const box=$('ulist');box.textContent='Cargando…';
 try{const r=await api(cfg(),'/api/usuarios',{cache:'no-store'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json();box.innerHTML='';
  const us=j.usuarios||[];
  if(!us.length)box.textContent='Todavía no hay usuarios.';
  us.forEach(u=>{
   const d=document.createElement('div');d.className='u';
   const t=document.createElement('span');t.textContent=u.usuario+' ('+(u.rol==='admin'?'administrador':'usuario')+')';d.appendChild(t);
   const p1=document.createElement('button');p1.className='s';p1.type='button';p1.textContent='Cambiar contraseña';
   p1.onclick=()=>{$('u_chg').value=u.usuario;$('u_chgp').focus();};d.appendChild(p1);
   const p2=document.createElement('button');p2.className='s';p2.type='button';p2.textContent='Borrar';
   p2.onclick=()=>borrarUsuarioUI(u.usuario);d.appendChild(p2);
   box.appendChild(d);});
 }catch(e){box.textContent='No se pudo leer la lista de usuarios: '+e.message;}}

async function crearUsuarioUI(){
 const u=$('u_new').value.trim(),p=$('u_pass').value,rol=$('u_role').value;
 if(!u||!p){log('Escribe el usuario y la contraseña del usuario nuevo.','er');return;}
 try{const r=await api(cfg(),'/api/usuarios',{method:'POST',body:{usuario:u,clave:p,rol}});
  const j=await r.json().catch(()=>({}));
  if(r.status===409)throw new Error('Ese usuario ya existe.');
  if(r.status===400)throw new Error(j.error==='clave_corta'?'La contraseña debe tener al menos 8 caracteres.':'Usuario no válido: de 3 a 32 caracteres, letras, números, punto, guion o guion bajo.');
  if(!r.ok)throw new Error('HTTP '+r.status);
  $('u_new').value='';$('u_pass').value='';
  log('Usuario '+u+' creado.','ok');cargarUsuarios();
 }catch(e){log('No se pudo crear el usuario: '+e.message,'er');}}

async function cambiarClaveUI(){
 const u=$('u_chg').value.trim(),p=$('u_chgp').value;
 if(!u||!p){log('Indica el usuario y su contraseña nueva.','er');return;}
 try{const r=await api(cfg(),'/api/usuarios/clave',{method:'POST',body:{usuario:u,clave:p}});
  if(r.status===404)throw new Error('Ese usuario no existe.');
  if(r.status===400)throw new Error('La contraseña debe tener al menos 8 caracteres.');
  if(!r.ok)throw new Error('HTTP '+r.status);
  $('u_chgp').value='';log('Contraseña de '+u+' cambiada.','ok');
 }catch(e){log('No se pudo cambiar la contraseña: '+e.message,'er');}}

async function borrarUsuarioUI(u){
 if(!confirm('¿Borrar el usuario '+u+'?'))return;
 try{const r=await api(cfg(),'/api/usuarios/'+encodeURIComponent(u),{method:'DELETE'});
  const j=await r.json().catch(()=>({}));
  if(r.status===403&&j.error==='ultimo_admin')throw new Error('No se puede borrar el último administrador.');
  if(!r.ok)throw new Error('HTTP '+r.status);
  log('Usuario '+u+' borrado.','ok');cargarUsuarios();
 }catch(e){log('No se pudo borrar: '+e.message,'er');}}

arrancar();

/* ---------- Líneas de mercancía ---------- */
let lineN=0;
function addLine(){const n=++lineN,d=document.createElement('div');d.className='lw';
 d.innerHTML='<div class="l">'+
 '<div><label for="lc_'+n+'">Código</label><input id="lc_'+n+'" class="lc" list="dl_lc" maxlength="30" autocomplete="off"></div>'+
 '<div><label for="ln_'+n+'">Descripción / naturaleza *</label><input id="ln_'+n+'" class="ln" list="dl_n" maxlength="200" required aria-required="true" autocomplete="off"></div>'+
 '<div><label for="lb_'+n+'">Nº de bultos</label><input id="lb_'+n+'" class="lb" type="number" min="0" step="1"></div>'+
 '<div><label for="lt_'+n+'">Tipo de bulto</label><input id="lt_'+n+'" class="lt" list="dl_tb" maxlength="40" autocomplete="off"></div>'+
 '<div><label for="lp_'+n+'">Peso bruto (kg) *</label><input id="lp_'+n+'" class="lp" type="number" min="0" step="any" required aria-required="true"></div>'+
 '<button class="x" data-act="removeline" aria-label="Quitar línea de mercancía">✕</button></div>'+
 '<label data-tip="adr"><input type="checkbox" class="la" id="la_'+n+'"> Mercancía peligrosa (ADR)</label>'+
 '<div class="adr" hidden><div class="g">'+
 '<div><label for="lu_'+n+'">Nº ONU *</label><input id="lu_'+n+'" class="lu" list="dl_un" placeholder="UN1203" maxlength="8" autocomplete="off"></div>'+
 '<div><label for="ld_'+n+'">Designación oficial de transporte (con nombre técnico si procede) *</label><input id="ld_'+n+'" class="ld" list="dl_ds" maxlength="200" autocomplete="off"></div>'+
 '<div><label for="lh_'+n+'">Peligro: clase y riesgos subsidiarios *</label><input id="lh_'+n+'" class="lh" list="dl_pl" placeholder="3 (6.1)" maxlength="30" autocomplete="off"></div>'+
 '<div><label for="lg_'+n+'">Grupo de embalaje</label><select id="lg_'+n+'" class="lg"><option value="">No aplica</option><option>I</option><option>II</option><option>III</option></select></div>'+
 '<div><label for="lk_'+n+'">Código de restricción en túneles *</label><input id="lk_'+n+'" class="lk" list="dl_tn" placeholder="(D/E)" maxlength="12" autocomplete="off"></div>'+
 '<div><label for="lq_'+n+'">Cantidad total *</label><input id="lq_'+n+'" class="lq" type="number" min="0" step="any"></div>'+
 '<div><label for="lm_'+n+'">Unidad de la cantidad *</label><select id="lm_'+n+'" class="lm"><option>kg (masa bruta)</option><option>kg (masa neta)</option><option>L (volumen)</option><option>kg (NEQ, explosivos)</option></select></div>'+
 '<div><label for="lcat_'+n+'">Categoría de transporte (1.1.3.6)</label><select id="lcat_'+n+'" class="lcat"><option value="">—</option><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option></select></div>'+
 '</div><label data-tip="env"><input type="checkbox" class="lev" id="le_'+n+'"> Peligrosa para el medio ambiente</label><label data-tip="wst"><input type="checkbox" class="lwt" id="lw_'+n+'"> Residuo</label></div>';
 $('lines').appendChild(d);}
addLine();
$('lines').addEventListener('change',e=>{const t=e.target,w=t.closest('.lw');if(!w)return;const set=(s,v)=>{const el=w.querySelector(s);if(el&&!el.value&&typeof v==='string')el.value=v;};
 if(t.classList.contains('la')){w.querySelector('.adr').hidden=!t.checked;return;}
 if(t.classList.contains('lu')){const p=look('ad',normUN(t.value));if(p){t.value=normUN(t.value);set('.ld',p.ds);set('.lh',p.pl);set('.lg',p.ge);set('.lk',p.tn);set('.lcat',p.cat);}}
 if(t.classList.contains('ln')){const p=look('gp',t.value.trim());if(!p)return;set('.lc',p.lc);set('.lt',p.t);
  if(p.u){const c=w.querySelector('.la');c.checked=true;w.querySelector('.adr').hidden=false;set('.lu',p.u);const a=look('ad',p.u);if(a){set('.ld',a.ds);set('.lh',a.pl);set('.lg',a.ge);set('.lk',a.tn);set('.lcat',a.cat);}}}});
const normUN=v=>{const m=String(v).match(/\d{4}/);return m?'UN'+m[0]:String(v).trim();};

/* ---------- Utilidades ---------- */
function qrPng(url,code,orig,dest){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{
 const W=Math.max(im.width,420),P=14,LH=22,cv=document.createElement('canvas');cv.width=W;cv.height=10;let ctx=cv.getContext('2d');
 const f='16px Arial, sans-serif',fb='bold 20px Arial, sans-serif';
 const wrap=(t)=>{ctx.font=f;const out=[];let line='';String(t).split(' ').forEach(w=>{const tt=line?line+' '+w:w;if(ctx.measureText(tt).width>W-2*P&&line){out.push(line);line=w;}else line=tt;});if(line)out.push(line);return out;};
 const lines=[{t:'DeCA Nº '+code,f:fb}];
 wrap('Origen: '+orig).slice(0,2).forEach(t=>lines.push({t,f}));wrap('Destino: '+dest).slice(0,2).forEach(t=>lines.push({t,f}));
 cv.height=im.height+10+lines.length*LH+P;ctx=cv.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,(W-im.width)/2,0);ctx.fillStyle='#000';ctx.textAlign='center';
 lines.forEach((l,i)=>{ctx.font=l.f;ctx.fillText(l.t,W/2,im.height+10+(i+1)*LH-4);});
 res(cv.toDataURL('image/png'));};im.onerror=()=>rej(new Error('imagen del QR no disponible'));im.src=qrImg(url,10);});}
function rnd(){const a=new Uint8Array(6);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');}
function qrImg(url,cell){const q=qrcode(0,'M');q.addData(url);q.make();return q.createDataURL(cell,2);}
function b64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);}
const CP=new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');const bad=new Set();
const okc=ch=>{const c=ch.codePointAt(0);return (c>=32&&c<=255)||CP.has(ch);};
function S(v){v=String(v==null?'':v).replace(/[\r\n\t]+/g,' ');let o='';for(const ch of v){if(okc(ch))o+=ch;else{bad.add(ch);const b=ch.normalize('NFD').replace(/[\u0300-\u036f]/g,'');o+=(b&&b!==ch&&[...b].every(okc))?b:'?';}}return o;}
const g=id=>S($(id).value);
function vErr(id,msg){const e=new Error(msg);e.field=id;throw e;}
const nrm=v=>String(v).toUpperCase().replace(/[\s.-]/g,'').replace(/^ES(?=[A-Z0-9]{9}$)/,'');
const LET='TRWAGMYFPDXBNJZSQVHLCKE';
function dniNie(v){v=nrm(v);let m=v.match(/^(\d{8})([A-Z])$/);if(m)return LET[parseInt(m[1],10)%23]===m[2];
 m=v.match(/^([XYZ])(\d{7})([A-Z])$/);if(m)return LET[parseInt('XYZ'.indexOf(m[1])+m[2],10)%23]===m[3];return false;}
function cifOk(v){v=nrm(v);const m=v.match(/^([ABCDEFGHJKLMNPQRSUVW])(\d{7})([0-9A-J])$/);if(!m)return false;
 let sp=0,si=0;for(let i=0;i<7;i++){let n=+m[2][i];if(i%2===0){n*=2;si+=Math.floor(n/10)+n%10;}else sp+=n;}
 const c=(10-((sp+si)%10))%10,l='JABCDEFGHI'[c];
 if('PQRSNW'.includes(m[1]))return m[3]===l;if('ABEH'.includes(m[1]))return m[3]===String(c);return m[3]===String(c)||m[3]===l;}
const nifOk=v=>dniNie(v)||cifOk(v);

function cfg(){return {srv:$('g_pdfsrv').value.trim().replace(/\/+$/,'')};}
function pdfId(){const b=crypto.getRandomValues(new Uint8Array(24));return [...b].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function subirPdf(c,bytes,id,name){
 try{const r=await fetch(c.srv+'/upload?id='+id+'&filename='+encodeURIComponent(name),
  {method:'POST',headers:{'Authorization':'Bearer '+authToken(),'Content-Type':'application/pdf'},body:bytes});
  return r.status;}
 catch(e){throw new Error('Sin conexión con el servicio de PDFs ('+e.message+').');}}
async function reservar(c,ymd){
 const r=await api(c,'/api/numero',{method:'POST',body:{fecha:ymd}});
 if(r.status===401)throw new Error('La clave del servicio no es válida (HTTP 401). Vuelve a copiarla del vault de Instinct.');
 if(r.status===503)throw new Error('El servicio no encontró un número libre; reintenta en un minuto.');
 if(!r.ok)throw apiErr(r,'No se pudo reservar el número');
 const j=await r.json();
 if(!j.codigo)throw new Error('El servicio no devolvió ningún número.');
 return j.codigo;}

/* ---------- Diagnóstico ---------- */
async function check(){
 $('log').innerHTML='';const c=cfg();
 try{
  if(!/^https:\/\//i.test(c.srv))throw new Error('La dirección del servicio debe empezar por https://');
  if(!authToken())throw new Error('Entra con tu usuario para usar el servicio.');
  const r=await api(c,'/api/diagnostico',{cache:'no-store'});
  if(r.status===401)throw new Error('La clave del servicio no es válida (HTTP 401): vuelve a copiarla del vault de Instinct.');
  if(!r.ok)throw apiErr(r,'El servicio no responde bien');
  const d=await r.json();
  if(!d.token)log('El servicio no tiene configurado el acceso a GitHub: no se podrá numerar ni sincronizar el catálogo.','er');
  if(d.aplicacion&&d.aplicacion.repo)logH('Aplicación y numeración: <b>'+esc(d.aplicacion.repo)+'</b> — rama <b>'+esc(d.aplicacion.rama||'—')+'</b>');
  else if(d.aplicacion&&d.aplicacion.error)log('No se pudo comprobar el repositorio de la aplicación ('+esc(d.aplicacion.error)+').','er');
  if(d.datos&&d.datos.repo){logH('Catálogo: <b>'+esc(d.datos.repo)+'</b> — '+(d.datos.privado?'<span class="ok">privado</span>':'<span class="er">PÚBLICO</span>'));if(!d.datos.privado)log('El repositorio del catálogo es público: conviértelo en privado.','er');}
  else if(d.datos&&d.datos.error)log('No se pudo comprobar el repositorio del catálogo ('+esc(d.datos.error)+').','er');
  if(d.pages&&d.pages.estado)log('GitHub Pages: estado '+esc(d.pages.estado)+'.');
  log('✔ Servicio en marcha (guarda los PDFs '+esc(String(d.retencionDias||''))+' días).','ok');
  const t=await fetch(c.srv+'/upload',{method:'POST',headers:{'Authorization':'Bearer '+authToken()},body:new Uint8Array([0])});
  if(t.status===200){const j2=await t.json();await fetch(c.srv+'/p/'+j2.id,{method:'DELETE',headers:{'Authorization':'Bearer '+authToken()}});log('✔ La sesión sirve para subir y deshacer la prueba.','ok');}
  else if(t.status===401)log('La sesión no es válida: vuelve a entrar.','er');
  else log('Prueba de subida: HTTP '+t.status+'.','er');
 }catch(e){log(e.message,'er');}
}

/* ---------- Lectura y validación ---------- */
const FACT={1:50,2:3,3:1,4:0},NOTEA=['0081','0082','0084','0241','0331','0332','0482','1005','1017'];
let lastPts=0,lastCats={};
function readForm(upload){
 if(upload){const p=document.querySelector('.prop');if(p)vErr(p.id,'Confirma o descarta los datos propuestos (en azul) antes de generar el documento.');}
 ['c_nom','c_nif','c_dir','t_nom','t_nif','t_mat','o_nom','d_nom','f_srv'].forEach(k=>{if(!$(k).value.trim())vErr(k,'Campo obligatorio (art. 6 Orden FOM/2861/2012): '+LAB[k]+'.');});
 ['c_nom','t_nom','r_nom','o_nom','d_nom'].forEach(k=>{if(looksUrl($(k).value))vErr(k,'«'+LAB[k]+'» contiene una dirección web: usa «Buscar datos que faltan» para obtener la denominación social, o escríbela.');});
 if(!$('foreign').checked){
  ['c_nif','t_nif'].forEach(k=>{if(!nifOk($(k).value))vErr(k,'El NIF de '+(k==='c_nif'?'cargador':'transportista')+' no es un NIF/CIF válido (formato o dígito de control).');});
  if($('r_nif').value.trim()&&!nifOk($('r_nif').value))vErr('r_nif','El NIF del destinatario no es válido.');
}
 if($('inc_pd').checked){
  if(!$('foreign').checked&&$('h_dni').value.trim()&&!dniNie($('h_dni').value))vErr('h_dni','El DNI/NIE del conductor no es válido.');
  if($('h_tel').value.trim()&&!/^[+\d][\d\s().-]{6,19}$/.test($('h_tel').value.trim()))vErr('h_tel','Teléfono no válido.');
  if(($('h_dni').value.trim()||$('h_tel').value.trim())&&!$('g_dpo').value.trim())vErr('g_dpo','Indica un contacto para ejercer derechos de protección de datos o vacía el DNI y el teléfono del conductor.');}
 const start=new Date($('f_srv').value);if(isNaN(start))vErr('f_srv','Fecha y hora de inicio no válidas.');
 if(upload&&start.getTime()<Date.now()-15*60000)vErr('f_srv','El DeCA debe generarse antes del inicio efectivo del servicio (Resolución, apartado primero.2). Indica una fecha y hora de ahora en adelante (se admiten hasta 15 minutos de margen).');
 if($('sus').value.trim()&&!/^\d{8}-\d{3}$/.test($('sus').value.trim()))vErr('sus','El nº del DeCA sustituido debe tener el formato AAAAMMDD-XXX.');

 lastCats={};const lines=[];let pts=0,anyAdr=false;
 document.querySelectorAll('.lw').forEach(w=>{const q=s=>w.querySelector(s),n=q('.ln'),b=q('.lb'),t=q('.lt'),p=q('.lp'),c=q('.lc');
  if(!(n.value.trim()||b.value||t.value.trim()||p.value||c.value.trim()))return;
  if(!n.value.trim())vErr(n.id,'Cada línea necesita descripción.');
  const pv=parseFloat(p.value);if(!(pv>0&&isFinite(pv)))vErr(p.id,'El peso debe ser un número mayor que 0.');
  if(b.value!==''&&!(Number.isInteger(+b.value)&&+b.value>=0))vErr(b.id,'El nº de bultos debe ser un entero igual o mayor que 0.');
  const Ln={c:S(c.value.trim()),n:S(n.value.trim()),b:b.value,t:S(t.value.trim()),p:p.value,adr:null};
  if(q('.la').checked){anyAdr=true;
   const u=q('.lu'),ds=q('.ld'),pl=q('.lh'),ge=q('.lg'),tn=q('.lk'),qt=q('.lq'),mu=q('.lm'),cat=q('.lcat');
   if(!/^(UN)?\s?\d{4}$/i.test(u.value.trim()))vErr(u.id,'El nº ONU debe tener 4 dígitos (p. ej. UN1203).');
   if(!ds.value.trim())vErr(ds.id,'Indica la designación oficial de transporte.');
   if(!pl.value.trim())vErr(pl.id,'Indica el peligro (clase y riesgos subsidiarios).');
   if(!tn.value.trim())vErr(tn.id,'Indica el código de restricción en túneles (o «-» si no procede).');
   const qv=parseFloat(qt.value);if(!(qv>0&&isFinite(qv)))vErr(qt.id,'Indica la cantidad total de la materia (mayor que 0).');
   const un4=(normUN(u.value).match(/\d{4}/)||[''])[0];
   if(q('.lev').checked&&['3077','3082'].includes(un4))vErr(q('.lev').id,'UN 3077 y UN 3082: la mención «peligroso para el medio ambiente» ya forma parte de la designación; desmarca la casilla.');
   if($('adr_ex').checked){
    if(cat.value==='')vErr(cat.id,'La exención 1.1.3.6 exige indicar la categoría de transporte en todas las líneas ADR.');
    if(cat.value==='0')vErr(cat.id,'Las materias de categoría de transporte 0 no pueden acogerse a la exención 1.1.3.6.');
    const fac=(+cat.value===1&&NOTEA.includes(un4))?20:FACT[+cat.value],val=qv*fac,cc=cat.value;lastCats[cc]=lastCats[cc]||{q:[],v:0,f:[]};lastCats[cc].q.push(qv+' '+S(mu.value));lastCats[cc].v+=val;if(!lastCats[cc].f.includes(fac))lastCats[cc].f.push(fac);pts+=val;}
   Ln.adr={u:normUN(u.value),ds:S(ds.value.trim()),pl:S(pl.value.trim()),ge:ge.value,tn:S(tn.value.trim()),q:String(qv),mu:S(mu.value),cat:cat.value,env:q('.lev').checked,wst:q('.lwt').checked};}
  lines.push(Ln);});
 if(!lines.length)vErr($('lines').querySelector('.ln').id,'Añade al menos una línea de mercancía.');
 if(anyAdr){
  if(!$('c_dir').value.trim())vErr('c_dir','ADR 5.4.1: indica el domicilio del cargador/expedidor.');
  if(!$('d_dir').value.trim())vErr('d_dir','ADR 5.4.1: indica la dirección del destinatario (dirección del destino).');
  if(upload&&!$('adr_ins').checked)vErr('adr_ins','ADR: confirma que el conductor llevará las instrucciones escritas (5.4.3) y su identificación con foto (1.10.1.4) antes de emitir el documento.');
  if($('adr_ex').checked&&pts>1000)vErr('adr_ex','La suma de puntos ('+Math.round(pts*100)/100+') supera 1000: no puede acogerse a la exención 1.1.3.6.');}
 lastPts=Math.round(pts*100)/100;
 return lines;}

/* ---------- PDF ---------- */
async function buildPdf(code,url,lines,now,preview){
 const {jsPDF}=window.jspdf;const d=new jsPDF({unit:'mm',format:'a4'});
 const L=15,R=195,W=R-L;let y=0;const qr=preview?null:qrImg(url,8);
 const NAVY=[10,31,68],KIWI=[142,229,63],KT=[234,247,201],LINE=[213,222,238],INK=[15,28,58],MUT=[79,95,128],WHITE=[255,255,255];
 const fill=c=>d.setFillColor(c[0],c[1],c[2]),stroke=c=>d.setDrawColor(c[0],c[1],c[2]),ink=c=>d.setTextColor(c[0],c[1],c[2]);
 const inc=$('inc_pd').checked,sus=$('sus').value.trim(),anyAdr=lines.some(l=>l.adr);
 const dt=new Date($('f_srv').value).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'});
 const qo=g('o_nom')+(g('o_loc')?' · '+g('o_loc'):''),qd=g('d_nom')+(g('d_loc')?' · '+g('d_loc'):'');
 const clip=(s,n)=>{const a=d.splitTextToSize(String(s),38);return a.length>n?[...a.slice(0,n-1),a[n-1].slice(0,-3)+'...']:a;};
 const hdr=(first)=>{
  fill(NAVY);d.rect(0,0,210,34,'F');fill(KIWI);d.rect(0,34,210,1.4,'F');
  fill(KIWI);d.roundedRect(L,9,12,12,3,3,'F');stroke(NAVY);d.setLineWidth(1);d.lines([[2.2,2.2],[3.8,-4.6]],L+3.2,15.6,[1,1],'S');
  ink(WHITE);d.setFont('helvetica','bold');d.setFontSize(16);d.text(anyAdr?'DOCUMENTO DE TRANSPORTE · ADR':'DOCUMENTO DE TRANSPORTE',L+17,16);
  d.setFont('helvetica','normal');d.setFontSize(8.5);ink([200,214,242]);d.text(anyAdr?'Mercancías peligrosas por carretera (ADR 5.4.1) · DeCA':'Documento electrónico de control administrativo (DeCA)',L+17,22);
  d.setFontSize(7.5);d.text('Orden FOM/2861/2012 · Resolución de 5 de junio de 2026',L+17,27);
  fill(WHITE);stroke(LINE);d.setLineWidth(.3);d.roundedRect(R-42,6,42,54,3,3,'FD');
  if(qr)d.addImage(qr,'PNG',R-37,9,32,32);else{stroke([200,0,0]);d.rect(R-37,9,32,32);d.setFontSize(8);ink([200,0,0]);d.text('SIN QR',R-21,26,{align:'center'});}
  let ty=44.5;ink(NAVY);d.setFont('helvetica','bold');d.setFontSize(7);d.text('DeCA Nº '+code,R-21,ty,{align:'center'});ty+=3.2;
  d.setFont('helvetica','normal');d.setFontSize(6.3);ink(INK);
  [['Origen: ',qo],['Destino: ',qd]].forEach(([k,v])=>{clip(k+v,2).forEach(t=>{d.text(t,R-40,ty);ty+=2.6;});});
  ink(NAVY);d.setFont('helvetica','bold');d.setFontSize(13);d.text('Nº '+code,L,44);
  if($('ref_alb').value.trim()){d.setFont('helvetica','normal');d.setFontSize(9);ink(INK);d.text('Albarán / ref.: '+g('ref_alb').slice(0,30),L+55,44);}
  d.setFont('helvetica','normal');d.setFontSize(8.5);ink(INK);
  if(first){d.text('Emisión: '+now.toLocaleString('es-ES')+'    Fecha de realización del transporte: '+dt,L,50);
   if(sus){ink([170,0,0]);d.text('Sustituye y anula el DeCA nº '+sus+' (conservado a efectos de trazabilidad)',L,54.5);}}
  d.setLineWidth(.3);y=64;};
 hdr(true);
 const need=h=>{if(y+h>278){d.addPage();hdr(false);}};
 const prep=(title,rows,w,tint)=>{const ls=rows.map(([k,v])=>d.splitTextToSize(k+': '+(v&&String(v).trim()?v:'—'),w-8));return{title,ls,w,tint,h:14+ls.flat().length*4.1+2};};
 const draw=(b,x,h)=>{stroke(LINE);d.setLineWidth(.3);fill(WHITE);d.roundedRect(x,y,b.w,h,2.5,2.5,'FD');
  d.setFont('helvetica','bold');d.setFontSize(7.5);const tw=d.getTextWidth(b.title)+7;
  fill(b.tint?b.tint[0]:KT);d.roundedRect(x+3,y+2.8,tw,5.6,2.8,2.8,'F');ink(b.tint?b.tint[1]:NAVY);d.text(b.title,x+6.5,y+6.6);
  d.setFont('helvetica','normal');d.setFontSize(8.5);ink(INK);let yy=y+13.5;b.ls.flat().forEach(t=>{d.text(t,x+4,yy);yy+=4.1;});};
 const pair=(a,b)=>{const A=prep(...a,87),B=prep(...b,87),h=Math.max(A.h,B.h);need(h+4);draw(A,L,h);draw(B,R-87,h);y+=h+4;};
 const full=(title,rows,tint)=>{const A=prep(title,rows,W,tint);need(A.h+4);draw(A,L,A.h);y+=A.h+4;};
 const cond=inc?[['Conductor',g('h_nom')],['DNI/NIE conductor',g('h_dni')],['Teléfono conductor',g('h_tel')]]:[];
 pair(['CARGADOR CONTRACTUAL',[['Nombre',g('c_nom')],['NIF',g('c_nif')],['Domicilio',g('c_dir')]]],
      ['TRANSPORTISTA EFECTIVO',[['Nombre',g('t_nom')],['NIF',g('t_nif')],['Matrícula',g('t_mat')],...(g('t_rem')?[['Remolque/semirremolque',g('t_rem')]]:[]),...cond]]);
 pair(['ORIGEN',[['Lugar',g('o_nom')],['Dirección',g('o_dir')],['C.P. / población',g('o_loc')],['Fecha de realización del transporte',dt]]],
      ['DESTINO (entrega)',[['Lugar',g('d_nom')],['Dirección',g('d_dir')],['C.P. / población',g('d_loc')],...(g('r_nom')?[['Destinatario',g('r_nom')]]:[]),...(g('r_nif')?[['NIF destinatario',g('r_nif')]]:[])]]);
 const hasC=lines.some(l=>l.c),hasB=lines.some(l=>l.b),hasT=lines.some(l=>l.t);
 const cols=[];if(hasC)cols.push(['c','CÓDIGO',24]);cols.push(['n','DESCRIPCIÓN / NATURALEZA',0]);if(hasB)cols.push(['b','BULTOS',18]);if(hasT)cols.push(['t','TIPO DE BULTO',32]);cols.push(['p','PESO BRUTO (kg)',34]);
 const fixed=cols.reduce((s,c)=>s+c[2],0);cols.forEach(c=>{if(c[0]==='n')c[2]=W-fixed;});
 const cx=[L];cols.forEach(c=>cx.push(cx[cx.length-1]+c[2]));cx[cx.length-1]=R;
 const th=()=>{fill(NAVY);d.rect(L,y,W,6.8,'F');d.setFont('helvetica','bold');d.setFontSize(7.5);ink(WHITE);cols.forEach((c,i)=>d.text(c[1],cx[i]+2,y+4.6));y+=6.8;};
 need(24);th();
 let tb=0,tp=0;
 lines.forEach(l=>{d.setFont('helvetica','normal');d.setFontSize(9);
  const cell={c:l.c||'—',n:l.n,b:String(l.b||'—'),t:l.t||'—',p:String(l.p)};
  const parts=cols.map((c,i)=>d.splitTextToSize(cell[c[0]],cx[i+1]-cx[i]-4)),h=Math.max(7,Math.max(...parts.map(p=>p.length))*4.3+3);
  let s1=null,s2=null,ah=0;
  if(l.adr){const a=l.adr;d.setFont('helvetica','bold');d.setFontSize(8);
   const dsx=(a.wst&&!/\b(residuos?|desechos?)\b/i.test(a.ds))?'RESIDUO '+a.ds:a.ds;
   s1=d.splitTextToSize(a.u.replace(/^UN/,'UN ')+', '+dsx+', '+a.pl+(a.ge?', GE '+a.ge:'')+', '+a.tn,W-6);
   d.setFont('helvetica','normal');
   s2=d.splitTextToSize('Bultos: '+(l.b?l.b+' '+(l.t||''):'—')+' · Cantidad total: '+a.q+' '+a.mu+(a.cat!==''?' · Categoría de transporte: '+a.cat:'')+((a.env&&!['UN3077','UN3082'].includes(a.u))?' · PELIGROSO PARA EL MEDIO AMBIENTE':''),W-6);
   ah=(s1.length+s2.length)*3.8+3;}
  if(y+h+ah>270){d.addPage();hdr(false);th();}
  stroke(LINE);d.setLineWidth(.25);fill(WHITE);d.setFont('helvetica','normal');d.setFontSize(9);ink(INK);
  d.rect(L,y,W,h);for(let i=1;i<cols.length;i++)d.line(cx[i],y,cx[i],y+h);
  parts.forEach((p,i)=>d.text(p,cx[i]+2,y+5));
  tb+=parseFloat(l.b)||0;tp+=parseFloat(l.p)||0;y+=h;
  if(l.adr){fill([255,244,242]);stroke([240,179,171]);d.rect(L,y,W,ah,'FD');fill([217,72,59]);d.rect(L,y,1.4,ah,'F');
   d.setFontSize(8);ink([110,20,10]);d.setFont('helvetica','bold');d.text(s1,L+3,y+4);d.setFont('helvetica','normal');ink(INK);d.text(s2,L+3,y+4+s1.length*3.8);y+=ah;}});
 if(lines.length>1){need(8);fill(KT);stroke(LINE);d.setLineWidth(.25);d.rect(L,y,W,7,'FD');for(let i=1;i<cols.length;i++)d.line(cx[i],y,cx[i],y+7);
  d.setFont('helvetica','bold');d.setFontSize(9);ink(NAVY);
  const ni=cols.findIndex(c=>c[0]==='n'),bi=cols.findIndex(c=>c[0]==='b'),pi=cols.findIndex(c=>c[0]==='p');
  d.text('TOTAL',cx[ni]+2,y+5);if(bi>=0)d.text(String(tb||'—'),cx[bi]+2,y+5);d.text(String(Math.round(tp*1000)/1000),cx[pi]+2,y+5);y+=11;}else y+=4;
 if(anyAdr){
  const rows=[['Expedidor',g('x_nom')||(g('c_nom')+', '+g('c_dir'))],['Destinatario',(g('r_nom')||g('d_nom'))+', '+g('d_dir')+(g('d_loc')?', '+g('d_loc'):'')]];
  if($('adr_ex').checked){rows.push(['Exención 1.1.3.6','Aplicación prevista (ADR 5.4.1.1.1 f, nota 1): cantidad total y valor calculado por categoría de transporte.']);
   Object.keys(lastCats).sort().forEach(k=>{const c=lastCats[k];rows.push(['Categoría '+k,'cantidad total: '+c.q.join(' + ')+' · valor calculado: '+Math.round(c.v*100)/100+' (factor '+c.f.join('/')+')']);});
   rows.push(['Valor total calculado',lastPts+' (máximo 1000)']);}
  if(g('adr_mx'))rows.push(['Menciones adicionales',g('adr_mx')]);
  rows.push(['Documentación ADR a bordo',$('adr_ins').checked?'el transportista confirma que el conductor lleva las instrucciones escritas (5.4.3) y su identificación con foto (1.10.1.4); esta web no las genera ni las sustituye':'pendiente de confirmar por el transportista (instrucciones escritas 5.4.3 e identificación con foto 1.10.1.4)']);
  full('INFORMACIÓN ADR · MERCANCÍAS PELIGROSAS',rows,[[255,224,220],[140,30,20]]);}
 {const rows=[];if(!anyAdr&&g('x_nom'))rows.push(['Expedidor',g('x_nom')]);if(g('ins'))rows.push(['Instrucciones del cargador',g('ins')]);if(g('res'))rows.push(['Reservas / observaciones',g('res')]);if($('obs').value.trim())rows.push(['Observaciones',g('obs')]);if(rows.length)full('DATOS COMPLEMENTARIOS',rows);}
 if($('sig_on').checked){
 need(52);
 d.setFont('helvetica','bold');d.setFontSize(8.5);ink(NAVY);d.text('SELLO Y FIRMA (copia impresa)',L,y+3);y+=6;
 [['Cargador contractual',g('c_nom'),g('c_nif'),L],['Transportista efectivo',g('t_nom'),g('t_nif'),L+61],['Destinatario (recibí)',g('r_nom')||g('d_nom'),g('r_nif'),L+122]].forEach(([t,nom,nif,x])=>{
  stroke(LINE);d.setLineWidth(.3);fill(WHITE);d.roundedRect(x,y,58,40,2.5,2.5,'FD');
  d.setFont('helvetica','bold');d.setFontSize(7.5);const tw=d.getTextWidth(t)+6;fill(KT);d.roundedRect(x+2.5,y+2.5,tw,5.2,2.6,2.6,'F');ink(NAVY);d.text(t,x+5.5,y+6.1);
  d.setFont('helvetica','normal');ink(MUT);d.setFontSize(7.5);
  const nl=d.splitTextToSize('Nombre: '+(nom||'—'),52).slice(0,3);d.text(nl,x+3,y+12);
  if(nif||x<L+100)d.text('NIF: '+(nif||'—'),x+3,y+12+nl.length*3.3);
  stroke(LINE);d.line(x+4,y+35,x+54,y+35);d.setFontSize(6.3);d.text('Firma y sello',x+4,y+38.3);});
 y+=44;need(30);
 d.setFont('helvetica','normal');d.setFontSize(8);ink(INK);d.text('Ejemplares (Orden FOM/2861/2012, art. 8):',L,y);
 stroke(MUT);d.setLineWidth(.3);[['Cargador contractual',L+62],['Transportista efectivo (a bordo del vehículo)',L+100]].forEach(([t,x])=>{d.rect(x,y-2.8,3,3);d.text(t,x+4.5,y);});y+=7;}
 need(14);d.setFontSize(7);ink(MUT);
 const cl=d.splitTextToSize(($('sig_on').checked?'Los sellos y firmas son opcionales y solo figuran en la copia impresa; no son requisito del DeCA. ':'')+'Las anotaciones manuscritas en la copia impresa no modifican el DeCA digital: cualquier modificación se realiza mediante un nuevo DeCA.',W);d.text(cl,L,y);y+=cl.length*3+3;
 d.setFontSize(8);ink(INK);
 if(preview){ink([170,0,0]);d.text('VISTA PREVIA: este documento no tiene URL ni QR y no es válido como DeCA.',L,y);y+=6;}
 else{d.text('Documento original en línea (el QR dirige a esta URL de descarga directa):',L,y);y+=4;ink([23,74,156]);const ul=d.splitTextToSize(url,W);d.text(ul,L,y);y+=ul.length*3.6+3;}
 if(inc&&(g('h_dni')||g('h_tel'))){need(14);d.setFontSize(6.5);ink(MUT);
  d.text(d.splitTextToSize('Protección de datos: los datos personales del conductor se tratan para cumplir el control administrativo del transporte (Ley 9/2025 y Orden FOM/2861/2012) y se conservan un año. Responsable: '+g('c_nom')+' (NIF '+g('c_nif')+'). Ejercicio de derechos y consultas: '+g('g_dpo')+'.',W),L,y);}
 const np=d.getNumberOfPages();
 for(let p=1;p<=np;p++){d.setPage(p);stroke(LINE);d.setLineWidth(.3);d.line(L,286,R,286);d.setFont('helvetica','normal');d.setFontSize(7);ink(MUT);
  d.text('DeCA Nº '+code+(preview?' (vista previa)':''),L,290);d.text('Página '+p+' de '+np,R,290,{align:'right'});}
 if(preview){for(let p=1;p<=np;p++){d.setPage(p);d.saveGraphicsState();d.setGState(new d.GState({opacity:.2}));
  d.setFont('helvetica','bold');d.setFontSize(32);d.setTextColor(200,0,0);const t='VISTA PREVIA · NO VÁLIDO',w=d.getTextWidth(t),a=35*Math.PI/180;
  d.text(t,105-(w/2)*Math.cos(a),148+(w/2)*Math.sin(a),{angle:35});d.restoreGraphicsState();}}
 const pdf=await PDFLib.PDFDocument.load(d.output('arraybuffer'),{updateMetadata:false});
 pdf.setTitle('DeCA '+code);pdf.setCreator('Generador DeCA');pdf.setProducer('Generador DeCA');
 pdf.setCreationDate(now);pdf.setModificationDate(now);
 return await pdf.save();}
function saveLocal(bytes,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.download=name;a.click();}

/* ---------- Verificación en segundo plano ---------- */
async function verify(url,el){
 el.className='';el.textContent='Comprobando que el enlace del PDF ya responde…';
 for(let i=0;i<12;i++){await sleep(2500);
  try{const r=await fetch(url+'?v='+Date.now(),{cache:'no-store'});
   if(r.ok&&(r.headers.get('content-type')||'').includes('pdf')){el.className='ok';el.textContent='✔ Verificado: la URL descarga el PDF. Ya puede salir el servicio.';return;}}catch(e){}}
 el.className='er';el.textContent='No se ha podido verificar la URL. Usa «Comprobar la configuración» para ver el motivo. ';
 const b=document.createElement('button');b.className='s';b.textContent='Reintentar verificación';b.onclick=()=>verify(url,el);el.appendChild(b);}

/* ---------- Escaneo de albarán / CMR con la cámara (OCR en el navegador) ---------- */
const TESS={lib:'tesseract.min.js',worker:'worker.min.js',core:'tesseract-core-simd.wasm.js',lang:'spa',langPath:'tessdata',langPathCdn:'https://cdn.jsdelivr.net/gh/naptha/tessdata@gh-pages/4.0.0'};
let tessP=null,ocrWk=null,ocrWkLang='',ocrUndo=null,OCRD=[];
function loadTess(){if(window.Tesseract)return Promise.resolve();
 if(!tessP)tessP=new Promise((res,rej)=>{const s=document.createElement('script');s.src=TESS.lib;s.onload=res;s.onerror=()=>{tessP=null;rej(new Error('No se pudo cargar el motor de lectura.'));};document.head.appendChild(s);});
 return tessP;}
async function ocrWorker(lang,say){await loadTess();
 if(ocrWk&&ocrWkLang===lang)return ocrWk;
 if(ocrWk){try{await ocrWk.terminate();}catch(e){}ocrWk=null;ocrWkLang='';}
 const langPath=lang==='spa'?TESS.langPath:TESS.langPathCdn;
 ocrWk=await Tesseract.createWorker(lang,1,{workerPath:TESS.worker,corePath:TESS.core,langPath,
  logger:m=>{if(m.status&&say)say(m.status+(m.progress?' '+Math.round(m.progress*100)+' %':''));}});
 ocrWkLang=lang;return ocrWk;}
async function loadPdfLib(){if(window.pdfjsLib)return window.pdfjsLib;
 await new Promise((res,rej)=>{const s=document.createElement('script');s.src='pdf.min.js';s.onload=res;s.onerror=()=>rej(new Error('No se pudo cargar el lector de PDF.'));document.head.appendChild(s);});
 window.pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';return window.pdfjsLib;}
async function pdfPage(file){
 const lib=await loadPdfLib();const buf=await file.arrayBuffer();
 const doc=await lib.getDocument({data:buf}).promise;const page=await doc.getPage(1);
 const tc=await page.getTextContent();
 const rows=new Map();
 for(const it of tc.items){if(!it.str||!it.str.trim())continue;const y=Math.round(it.transform[5]);
  if(!rows.has(y))rows.set(y,[]);rows.get(y).push(it);}
 const txt=[...rows.entries()].sort((a,b)=>b[0]-a[0])
  .map(([y,arr])=>arr.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ').replace(/\s+/g,' ').trim())
  .filter(Boolean).join('\n');
 if(txt.length>200)return {texto:txt,cv:null,paginas:doc.numPages};
 const vp=page.getViewport({scale:2});const cv=document.createElement('canvas');
 cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
 await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
 return {texto:'',cv,paginas:doc.numPages};}
function prepImage(file,rot){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const big=Math.max(im.width,im.height),k=big<1600?1600/big:Math.min(1,2200/big);
  let cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
  let x=cv.getContext('2d');x.drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(url);
  if(rot){const c2=document.createElement('canvas'),q=rot%180!==0;c2.width=q?cv.height:cv.width;c2.height=q?cv.width:cv.height;
   const y2=c2.getContext('2d');y2.translate(c2.width/2,c2.height/2);y2.rotate(rot*Math.PI/180);y2.drawImage(cv,-cv.width/2,-cv.height/2);cv=c2;x=cv.getContext('2d');}
  const id=x.getImageData(0,0,cv.width,cv.height),p=id.data,hist=new Uint32Array(256);
  for(let i=0;i<p.length;i+=4){const v=Math.round(.299*p[i]+.587*p[i+1]+.114*p[i+2]);p[i]=v;hist[v]++;}
  const tot=p.length/4;let acc=0,lo=0,hi=255;for(let v=0;v<256;v++){acc+=hist[v];if(acc>=tot*.01){lo=v;break;}}acc=0;for(let v=255;v>=0;v--){acc+=hist[v];if(acc>=tot*.01){hi=v;break;}}
  const sc=hi>lo?255/(hi-lo):1;for(let i=0;i<p.length;i+=4){const v=Math.max(0,Math.min(255,(p[i]-lo)*sc));p[i]=p[i+1]=p[i+2]=v;}
  x.putImageData(id,0,0);res(cv);};
 im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('No se pudo leer la imagen.'));};im.src=url;});}
function grayOf(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,g=new Uint8Array(cv.width*cv.height);for(let i=0,j=0;i<d.length;i+=4,j++)g[j]=d[i];return g;}

/*OCR-PARSE-START*/
const SRC={
 t:'transportista(?: efectivo)?|porteador|carrier|transporteur|frachtf[uü]hrer|承运人|承运商|运输公司',
 c:'cargador(?: contractual)?|proveedor|remitente|expedidor|sender|shipper|supplier|consignor|exp[eé]diteur|chargeur|absender|versender|auftraggeber|发货人|托运人|发件人',
 r:'destinatario|cliente|comprador|consignatario|consignee|customer|destinataire|empf[aä]nger|收货人|收件人',
 ref:'albar[aá]n|delivery\\s*note|delivery\\s*slip|packing\\s*(?:slip|list)|lieferschein(?:nummer)?|lieferanten?|bon\\s+de\\s+livraison|bordereau\\s+de\\s+livraison|送货单|发货单|出库单',
 ori:'lugar y fecha de carga|lugar de carga|punto de carga|origen|recogida|place of taking over|place of loading|loading place|lieu de chargement|lieu de prise en charge|ladeort|beladestelle|abholung|装货地|发货地|起运地',
 dst:'lugar de entrega|punto de entrega|destino|descarga|place of delivery|delivery place|delivery address|place of unloading|unloading place|lieu de livraison|lieu de d[eé]chargement|lieferort|entladestelle|abladestelle|交货地|卸货地|目的地',
 fecha:'fecha(?: de (?:carga|entrega|emisi[oó]n|salida|servicio))?|date de chargement|date|datum|装货日期|日期',
 peso:'peso(?: bruto| neto)?|gross weight|weight|poids(?: brut)?|(?:brutto)?gewicht|毛重|重量',
 desc:'descripci[oó]n(?: de la mercanc[ií]a)?|concepto|mercanc[ií]a|naturaleza(?: de la mercanc[ií]a)?|designaci[oó]n|art[ií]culo|producto|description(?: of goods)?|nature of (?:the )?goods|goods|d[eé]signation(?: de la marchandise)?|marchandise|nature de la marchandise|warenbezeichnung|bezeichnung(?: des gutes)?|art der ware|货物名称|货物描述|品名',
 mat:'matr[ií]cula|kennzeichen|immatriculation|plaque|plate|registration(?: no\\.?)?|车牌号?|vehicle',
 dom:'domicilio(?: social| fiscal)?|direcci[oó]n(?: postal)?|address|adresse|anschrift|地址',
 nif:'n\\.?i\\.?f\\.?|c\\.?i\\.?f\\.?|vat(?: no\\.?)?|tva|ust-?idnr\\.?|税号'};
const ADDR=/(?:(?:^|\s)c\/|\b(?:calle|avda\.?|avenida|pol[ií]gono|pol\.|ctra\.?|carretera|plaza|paseo|camino|nave|rue|avenue|boulevard|chemin|route|stra(?:ß|ss)e|str\.|weg|platz|allee|road|street|st\.|lane|industrial)(?=\W|$)|[路街道号號])/i;
const ROLE=[['t',new RegExp(SRC.t,'i')],['c',new RegExp(SRC.c,'i')],['r',new RegExp(SRC.r,'i')]];
const ORI=new RegExp(SRC.ori,'i'),DST=new RegExp(SRC.dst,'i');
const LBLALL=[SRC.ori,SRC.dst,SRC.ref,SRC.t,SRC.c,SRC.r,SRC.peso,SRC.fecha,SRC.desc,SRC.mat,SRC.dom,SRC.nif].join('|');
const LABELRE=new RegExp('^[^A-Za-z0-9À-ÿ\\u3400-\\u9fff]*((?:'+LBLALL+')(?![A-Za-zÀ-ÿ])(?:\\s*(?:n[ºo°]\\.?|nr\\.?|num\\.?|no\\.?)(?![A-Za-zÀ-ÿ]))?)\\s*[:\\-–]?\\s*(.*)$','i');
const LBLRE=/^(?:transportista(?: efectivo)?|cargador(?: contractual)?|remitente|expedidor|destinatario|consignatario|porteador|nombre|raz[oó]n social|empresa|cliente|sender|shipper|consignor|consignee|carrier|name|company|exp[eé]diteur|destinataire|transporteur|chargeur|absender|empf[aä]nger|frachtf[uü]hrer|firma|发货人|托运人|发件人|收货人|收件人|承运人|承运商)\s*(?:\([^)]*\))?\s*[:\-]?\s*/i;
function cleanName(s){let t=String(s).replace(/^\s*(?:contacto|contact|atn\.?|att\.?|a la atenci[oó]n de|atenci[oó]n)\s*[:\-]?\s*/i,'').replace(/\b(?:N\.?I\.?F\.?|C\.?I\.?F\.?|VAT|TVA|USt-?IdNr\.?|UID)\b\s*[:\-]?/ig,' ').replace(/[|_]+/g,' ').replace(/\s+/g,' ').trim().replace(LBLRE,'').replace(/[:\-,;\s]+$/,'').trim();
 t=t.replace(TRAIL_LABEL,'').replace(/[\s.,;:\-]+$/,'').trim();
 return /[A-Za-zÀ-ÿ\u3400-\u9fff]{2}/.test(t)&&t.length>=2?t.slice(0,120):'';}
const CORPN=/(?:^|[\s,.])(?:s\.?\s?l\.?\s?u?|s\.?\s?a\.?\s?u?|s\.?\s?l\.?\s?l|s\.?coop|sociedad(?:\s+limitada)?|gmbh|ltd|llc|inc)\.?(?=$|[\s,;])/i;
const GENERIC_NAME=/^(?:agencia|agencias|agencia de transportes|transporte|transportes|transportista|cargador|cliente|proveedor|remitente|destinatario|empresa|nombre|raz[oó]n social|firma|sello|fecha|total|observaciones|domicilio|direcci[oó]n|contacto|pedido|albar[aá]n|albaran|factura|conductor)$/i;
const TRAIL_LABEL=/[\s,:;\-]+(?:transportista(?: efectivo)?|cargador(?: contractual)?|cliente|proveedor|remitente|destinatario|consignatario|porteador|agencia)\s*:?\s*$/i;
function looksAddrName(v){const s=String(v||'').trim();if(!s)return true;
 if(ADDR.test(s))return true;
 if(/^(?:c\/|c\.|cr\b|ctra|pol\.|pol[ií]gono|calle|avda|av\.|avenida|plaza|paseo|camino|nave|carretera|ronda|traves[ií]a|urb\.|urbanizaci[oó]n)\b/i.test(s))return true;
 if(/\b\d{5}\b/.test(s))return true;
 if(/\d/.test(s)&&/\b(?:nave|pol[ií]gono|s\/n|bajo|planta|piso)\b/i.test(s))return true;
 return false;}
function validName(v){let s=String(v||'').replace(TRAIL_LABEL,'').replace(/[\s.,;:\-]+$/,'').trim();
 if(s.length<2)return '';
 if(/^(?:ES)?[A-Z]?\d{7,9}[0-9A-J]?(?:\s|$)/i.test(s.replace(/[\s.-]/g,' ').trim()))return '';
 if(/^(?:ES)?[A-Z]\d{7}[0-9A-J]$/i.test(s.replace(/[\s.-]/g,''))||/^(?:ES)?\d{8}[A-Z]$/i.test(s.replace(/[\s.-]/g,''))||/^\d{9}$/.test(s.replace(/[\s.-]/g,'')))return '';
 if(looksAddrName(s))return '';
 if(GENERIC_NAME.test(s))return '';
 if((s.match(/[A-Za-zÀ-ÿ\u3400-\u9fff]/g)||[]).length<2)return '';
 return s;}
const CONFUS={O:'0',Q:'0',D:'0',I:'1',L:'1',S:'5',B:'8',G:'6',Z:'2',T:'7',J:'3'};
const CONFUS_REV={'0':'O','1':'I','5':'S','8':'B','6':'G','2':'Z','7':'T','3':'J'};
function fixNif(v){const s0=nrm(v);
 for(let i=0;i<s0.length;i++){const a=CONFUS[s0[i]];if(a){const t=s0.slice(0,i)+a+s0.slice(i+1);if(nifOk(t))return t;}}
 for(let i=0;i<s0.length;i++){const a=CONFUS_REV[s0[i]];if(a){const t=s0.slice(0,i)+a+s0.slice(i+1);if(nifOk(t))return t;}}
 return null;}
function parseNum(s){s=String(s).replace(/\s/g,'');const d=s.lastIndexOf('.'),c=s.lastIndexOf(',');
 if(d>=0&&c>=0){const dec=d>c?'.':',';s=s.split(dec==='.'?',':'.').join('');if(dec===',')s=s.replace(',','.');}
 else if(d>=0||c>=0){const sep=d>=0?'.':',',p=s.split(sep);
  if(p.length>2||(p.length===2&&p[1].length===3&&p[0].length<=3&&p[0]!=='0'&&p[0]!==''))s=p.join('');else s=p.join('.');}
 return parseFloat(s);}
function place(a){if(!a||!a.length)return null;let name=a[0],dir='',loc='';const ci=a.findIndex(s=>/\b\d{5,6}\b/.test(s));
 if(ci>=0){const m=a[ci].match(/^(.*?)[,\s]*\b(\d{5,6})\b\s*(.*)$/);loc=(m[2]+' '+m[3]).trim();const pre=m[1].replace(/[,\s]+$/,'');
  if(ci===0){const p=pre.split(/\s*,\s*/);name=p[0];dir=p.slice(1).join(', ');}else dir=pre||a.slice(1,ci).join(', ');}
 else{const ai=a.findIndex((s,k)=>k>0&&ADDR.test(s));if(ai>0)dir=a[ai];}
 name=name.replace(/\b(?:N\.?I\.?F\.?|C\.?I\.?F\.?|VAT)\b.*$/i,'').replace(/[,\s]+$/,'').trim();
 return name?{name:name.slice(0,150),dir:dir.slice(0,150),loc:loc.slice(0,150)}:null;}
const tbOf=t=>{t=String(t).toLowerCase();return /pal|托盘/.test(t)?'Palé':/caja|box|carton|karton|colis|kiste|箱/.test(t)?'Caja':/saco|sack/.test(t)?'Saco':/bid|drum|f[uü]sser|f[uü]t|桶/.test(t)?'Bidón':/rollo|roll|rouleau|卷/.test(t)?'Rollo':'Otros';};
function parseDocText(text,opts){
 opts=opts||{};const strict=!!opts.strict,low=(opts.low instanceof Set)?opts.low:new Set(Array.isArray(opts.low)?opts.low:(opts.low==null?[]:[String(opts.low)])),doubts=[],isLow=ln=>low.has(ln);
 let T0=String(text).replace(/：/g,': ').replace(/，/g,', ').replace(/（/g,'(').replace(/）/g,')');
 T0=T0.replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g,'$1');
 const L=T0.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),R={};
 const NIFRE=/\b(?:ES-?)?([A-HJ-NP-SUVW]\d{7}[0-9A-J]|\d{8}[A-Z]|[XYZ]\d{7}[A-Z]|\d{9})\b/g,SKIP=/conductor|chofer|driver|fahrer|chauffeur|司机/i;
 const VATRE=/(?:\b(?:VAT|TVA|USt-?IdNr\.?|UID|Tax\s?ID|N°\s?TVA)\b|税号|统一社会信用代码)\s*(?:No\.?|Nr\.?|N°)?\s*[:#.]?\s*((?:[A-Z]{2}\s?[A-Z0-9]{8,12})|[0-9A-Z]{18})/i;
 const found={},unas=[];
 L.forEach((ln,i)=>{if(SKIP.test(ln))return;
  const roleOf=idx=>{let best=null,bestPos=-1;
   for(const [r,re] of ROLE){const g=new RegExp(re.source,'gi');let mm2;while((mm2=g.exec(L[i]))){if(mm2.index<=idx&&mm2.index>bestPos){bestPos=mm2.index;best=r;}}}
   if(best)return best;
   for(const j of [i-1,i-2,i-3]){if(j<0)continue;
    const prev=L[j];
    if(/^(?:n\.?i\.?f\.?|c\.?i\.?f\.?|vat|contacto|tel[eé]fono|email|e-mail)\s*:?\s*$/i.test(prev.trim()))continue;
    if(/\d/.test(prev)&&/^(?:[^:]{0,18}:\s*\d[\d\/.-]*\s*)$/.test(prev))continue;
    const hit=ROLE.find(([r,re])=>re.test(prev));if(hit)return hit[0];}
   return null;};
  const looksAddr=x=>ADDR.test(x)||/^(?:c\/|calle|avda|av\.|avenida|pol[ií]gono|pol\.|ctra|carretera|plaza|paseo|camino|nave|paseo)\b/i.test(String(x).trim());
  const nameOf=idx=>{const cands=[];const pre=cleanName(ln.slice(0,idx));if(pre)cands.push(pre);
   const post=cleanName(ln.slice(idx));if(post&&cands.indexOf(post)<0)cands.push(post);
   const ok=cands.map(validName).filter(Boolean);
   const corp=ok.find(x=>CORPN.test(x));if(corp)return corp;
   if(ok.length)return ok[0];
   /* Sin nombre en la misma linea: buscar el nombre del bloque hacia arriba, sin cruzar etiquetas de otro papel. */
   const up=(needCorp)=>{for(let k=1;k<=12;k++){const j=i-k;if(j<0)break;const raw=L[j];
     if(/\b(?:n\.?i\.?f\.?|c\.?i\.?f\.?|vat)\b/i.test(raw))continue;
     if(ROLE.some(([r2,re2])=>r2!==roleOf(idx)&&re2.test(raw)))break;
     if(/\d{4,}/.test(raw))continue;
     const c2=validName(cleanName(raw));if(!c2)continue;
     if(needCorp){if(CORPN.test(c2))return c2;continue;}
     if(/[A-Za-zÀ-ÿ]{2,}\s+[A-Za-zÀ-ÿ]{2,}/.test(c2))return c2;}
    return '';};
   return up(true)||up(false);};
  const add=(rec,role)=>{if(isLow(ln)){doubts.push({t:'nif',nif:rec.nif,name:rec.name,why:'lectura poco nítida'});return;}if(role&&!found[role])found[role]=rec;else unas.push(rec);};
  let m,any=false;NIFRE.lastIndex=0;
  while((m=NIFRE.exec(ln))){let v=m[1],fixed=false;
   if(!nifOk(v)){const fx=fixNif(v);if(fx){v=fx;fixed=true;}else continue;}
   any=true;add({nif:v,name:nameOf(m.index),i,fix:fixed||undefined},roleOf(m.index));}
  if(!any){const fm=ln.match(VATRE);if(fm&&!/^ES/i.test(fm[1]))add({nif:fm[1].replace(/\s/g,'').toUpperCase(),name:nameOf(fm.index),i,foreign:true},roleOf());}});
 if(strict)unas.forEach(u=>doubts.push({t:'nif',nif:u.nif,name:u.name,why:'sin identificar de quién es'}));
 else ['c','t','r'].forEach(r=>{if(!found[r]&&unas.length){found[r]=unas.shift();found[r].guess=true;}});
 ROLE.forEach(([r,re])=>{if(found[r]&&found[r].name)return;
  for(const ln of L){if(SKIP.test(ln))continue;const x=ln.match(new RegExp('^(?:'+re.source+')[^:]{0,30}:\\s*(.{2,})$','i'));
   if(x){const n=validName(cleanName(x[1]));if(n){if(found[r])found[r].name=n;else found[r]={nif:'',name:n,i:L.indexOf(ln)};break;}}}});
 // Si el CIF no se ha leído, al menos el nombre: etiqueta sola y nombre en la línea siguiente.
 ROLE.forEach(([r,re])=>{if(found[r]&&found[r].name)return;
  for(let k=0;k<L.length;k++){if(SKIP.test(L[k]))continue;
   const lab=L[k].match(new RegExp('^(?:'+re.source+')\\s*(?:\\([^)]*\\))?\\s*[:\\-]?\\s*(.*)$','i'));
   if(!lab)continue;
   let raw=cleanName(lab[1]||'');
   if(!raw&&k+1<L.length)raw=cleanName(L[k+1]);
   if(!raw&&k+2<L.length)raw=cleanName(L[k+2]);
   if(!raw)continue;
   const n=validName(raw);
   if(!n){if(GENERIC_NAME.test(String(raw).replace(/[.,;:]+$/,'')))doubts.push({t:'nombre',v:String(raw).slice(0,40),why:'solo pone una palabra genérica, no una empresa'});continue;}
   if(found[r])found[r].name=n;else found[r]={nif:'',name:n,i:k};
   break;}});
 if(!found.c&&unas.length){const minI=Math.min(...['t','r'].map(k=>found[k]&&found[k].i!=null?found[k].i:99));
  const head=unas.filter(u=>u.i<minI).sort((a,b)=>a.i-b.i)[0];
  if(head){found.c=head;unas.splice(unas.indexOf(head),1);}}
 const corpRE=/(?:^|[\s,.])(?:s\.?\s?l\.?\s?u?|s\.?\s?a\.?\s?u?|s\.?\s?l\.?\s?l|s\.?coop|sociedad(?:\s+limitada)?|gmbh|ltd|llc|inc)\.?(?=$|[\s,;])/i;
 if(!found.c){
  const head=L.slice(0,10).map((ln,i)=>({i,v:validName(ln)})).filter(o=>o.v&&corpRE.test(o.v)&&!looksAddrName(o.v));
  if(head.length){
   const h=head[0], near=unas.filter(u=>u.i<=h.i+3).sort((a,b)=>Math.abs(a.i-h.i)-Math.abs(b.i-h.i))[0];
   found.c={nif:near?near.nif:'',name:h.v,i:near?near.i:h.i};
   if(near)unas.splice(unas.indexOf(near),1);}}
 const frag=x=>{const t=String(x||'').trim();if(t.length<2||t.length>45)return false;if(/\d/.test(t))return false;
  if(looksAddrName(t))return false;if(LABELRE.test(t))return false;if(SKIP.test(t))return false;return /[A-Za-zÀ-ÿ]{2}/.test(t);};
 const headParts=[];for(let k=0;k<4&&k<L.length;k++){if(!frag(L[k]))break;headParts.push(L[k].trim());}
 const headName=headParts.length?validName(headParts.join(' ').replace(/\s+/g,' ')):'';
 if(found.c&&(!found.c.name||/^(?:ES)?[A-Z]?\d{7,9}[0-9A-J]?$/i.test(String(found.c.name).replace(/[\s.-]/g,'')))){
  const corp=/(?:^|[\s,.])(?:s\.?\s?l\.?\s?u?|s\.?\s?a\.?\s?u?|s\.?\s?l\.?\s?l|s\.?coop|sociedad(?:\s+limitada)?|gmbh|ltd|llc|inc)\.?(?=$|[\s,;])/i;
  const cand=(headName?[headName]:[]).concat(L.slice(0,10).map(validName).filter(Boolean)).filter(x=>corp.test(x)||/[A-Z]{2,}\s+[A-Z]{2,}/.test(x));
  if(cand.length)found.c.name=cand[0];}
 if(found.c&&found.c.name&&typeof headName==='string'&&headName&&found.c.name.length<headName.length&&headName.toLowerCase().includes(String(found.c.name).toLowerCase().split(/[ ,]/)[0]))found.c.name=headName;
 if(found.c&&found.c.name&&!corpRE.test(found.c.name)){
  const h=L.slice(0,10).map((ln,i)=>({i,v:validName(ln)})).filter(o=>o.v&&corpRE.test(o.v)&&!looksAddrName(o.v));
  if(h.length&&h[0].i<=(found.c.i==null?99:found.c.i))found.c.name=h[0].v;}
 if(found.c){const i=found.c.i;
  if(i!=null&&i<=8){for(let k=i;k<=Math.min(L.length-1,i+3);k++){if(ADDR.test(L[k])){found.c.dir=L[k].replace(/^.*?(?:domicilio|direcci[oó]n|address|adresse|anschrift|地址)\s*[:\-]?\s*/i,'').trim();break;}}}
  if(found.c.dir&&!/\b\d{5}\b/.test(found.c.dir)){
   for(let k=0;k<Math.min(L.length,14);k++){if(L[k]!==found.c.dir&&/\b\d{5}\b/.test(L[k])&&L[k].length<70&&!looksAddrName(L[k].replace(/^\d{5}\s*/,''))===false){found.c.dir=(found.c.dir+', '+L[k]).trim();break;}
    if(L[k]!==found.c.dir&&/^\d{5}\b/.test(L[k])&&L[k].length<70){found.c.dir=(found.c.dir+', '+L[k]).trim();break;}}}
  if(!found.c.dir){for(let k=0;k<Math.min(L.length,8);k++){if(ADDR.test(L[k])){found.c.dir=L[k].replace(/^.*?(?:domicilio|direcci[oó]n|address|adresse|anschrift|地址)\s*[:\-]?\s*/i,'').trim();break;}}}
  if(found.c.dir&&!/\b\d{5}\b/.test(found.c.dir)){
   for(let k=0;k<Math.min(L.length,14);k++){if(/^\d{5}\s+[A-Za-zÀ-ÿ]/.test(L[k])&&L[k].length<70){found.c.dir=(found.c.dir+', '+L[k]).trim();break;}}}}
 ['c','t','r'].forEach(g=>{const f=found[g];if(!f||!f.name)return;
  if(!(ADDR.test(f.name)||/^(?:c\/|calle|avda|av\.|avenida|pol[ií]gono|pol\.|ctra|carretera|plaza|paseo|camino|nave)\b/i.test(f.name)))return;
  let fixed='';
  for(let k=1;k<=4;k++){const j=(f.i||0)-k;if(j<0)break;const c2=cleanName(L[j]);
   if(!c2||/\b(?:n\.?i\.?f\.?|c\.?i\.?f\.?|vat)\b/i.test(L[j]))continue;
   if(looksAddrName(c2))continue;const v2=validName(c2);if(!v2)continue;fixed=v2;break;}
  f.name=fixed;});
 ['c','t','r'].forEach(g=>{const f=found[g];if(f&&f.name&&!validName(f.name))f.name='';});
 ['c','t','r'].forEach(g=>{const f=found[g];if(f&&!f.name){if(f.nif)doubts.push({t:'nif',nif:f.nif,name:'',why:'no se sabe de quién es'});delete found[g];}});
 /* CIF y domicilio del emisor cuando están en el pie: se busca un CIF cuyo nombre cercano coincida con el de la cabecera. */
 if(found.c&&(!found.c.nif||!found.c.dir)){
  const isAddrLn=x=>ADDR.test(x)||/^(?:c\/|cr\b|ctra|calle|avda|av\.|avenida|plaza|paseo|camino|pol[ií]gono|pol\.|nave|carretera|ronda|urb\.)/i.test(String(x).trim());
  const toks=(String(found.c.name||'').toUpperCase().match(/[A-ZÀ-Ý]{4,}/g)||[]);
  const GENW=/^(SUBMINISTRES|SUMINISTROS|SOCIEDAD|LIMITADA|LABORATORIOS?|COMERCIAL|DISTRIBUCIONES|INDUSTRIAL|INDUSTRIALES|TRANSPORTES?|SERVICIOS?)$/;
  const key=toks.filter(t=>!GENW.test(t));
  if(key.length){for(let i=0;i<L.length&&(!found.c.nif||!found.c.dir);i++){
   const mm2=new RegExp(NIFRE.source).exec(L[i]);if(!mm2)continue;let v2=mm2[1];
   if(!nifOk(v2)){const fx=fixNif(v2);if(!fx)continue;v2=fx;}
   if(['c','t','r'].some(g=>found[g]&&found[g].nif===v2))continue;
   let hit='';
   for(const j of [i-1,i-2,i-3,i-4,i-5,i-6,i+1,i+2,i+3]){if(j<0||j>=L.length)continue;const c2=validName(cleanName(L[j]));if(!c2)continue;
    const t2=(c2.toUpperCase().match(/[A-ZÀ-Ý]{4,}/g)||[]);if(t2.some(t=>key.indexOf(t)>=0)){hit=c2;break;}}
   if(!hit)continue;
   if(!found.c.nif)found.c.nif=v2;
   if(!found.c.dir){for(const j of [i-1,i-2,i-3,i-4,i-5,i-6]){if(j<0)continue;if(isAddrLn(L[j])){found.c.dir=L[j].trim();break;}}}}}}
 R.nif=found;
 const T=L.join('\n'),PR=/\bR\s?-?\s?(\d{4})\s?-?\s?([BCDFGHJKLMNPRSTVWXYZ]{3})\b/;
 let m=T.match(PR);if(m)R.rem='R'+m[1]+' '+m[2];
 const T2=T.replace(new RegExp(PR.source,'g'),' '),BL=['KGS','LTS','MTS','CMS','KMS','PCS'];
 for(const x of T2.matchAll(/\b(\d{4})\s?-?\s?([BCDFGHJKLMNPRSTVWXYZ]{3})\b/g)){if(!BL.includes(x[2])){R.mat=x[1]+' '+x[2];break;}}
 if(!R.mat){m=T2.match(/\b([A-Z]{1,2})\s?-?\s?(\d{4})\s?-?\s?([A-Z]{1,2})\b/);if(m)R.mat=m[1]+' '+m[2]+' '+m[3];}
 const PL='([A-Z0-9](?=[A-Z0-9 \\-]*\\d)[A-Z0-9 \\-]{2,11}[A-Z0-9])';
 if(!R.mat){m=T2.match(new RegExp('(?:'+SRC.mat+')\\s*[:#]?\\s*'+PL,'i'));if(m)R.mat=m[1].trim().toUpperCase();}
 if(!R.rem){m=T2.match(new RegExp('(?:remolque|semirremolque|trailer|anh[aä]nger|remorque|semi-?remorque|挂车)\\s*[:#]?\\s*'+PL,'i'));if(m)R.rem=m[1].trim().toUpperCase();}
 const WR=/(\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*(?:(?:kgs?|kilos?|kilogramos?|kilogrammes?|kilogramm)(?![A-Za-z])|公斤|千克)/i,WLBL=new RegExp(SRC.peso,'i');
 let w=null,wl=null;
 for(const ln of L){if(WLBL.test(ln)){const x=ln.match(WR);if(x){w=parseNum(x[1]);wl=ln;break;}}}
 if(w==null)for(const ln of L){const x=ln.match(WR);if(x){w=parseNum(x[1]);wl=ln;break;}}
 if(w>0){if(isLow(wl))doubts.push({t:'peso',v:w+' kg',why:'lectura poco nítida'});else if(w>44000||w<1)doubts.push({t:'peso',v:w+' kg',why:'peso poco plausible'});else R.peso=w;}
 const BR=/(?<![\w-])(\d{1,4})\s*(palets?|pal[eé]s?|pallets?|palettes?|paletten|cajas?|bultos?|sacos?|bidones?|rollos?|big\s?bags?|packages?|pieces?|cartons?|colis|kartons?|kisten?|packst[uü]cke|sacks?|drums?|f[uü]sser|f[uü]ts?|rolls?|rouleaux?|托盘|箱|件|桶|卷)(?![A-Za-z])/i;
 const TOTB=/(?:total|totales|n[ºo°]\s*(?:total\s*)?(?:de\s*)?bultos|total\s*(?:de\s*)?paquetes)\D{0,12}(\d{1,4})/i;
 let bulTot=null,bulFirst=null;
 for(const ln of L){const x=ln.match(BR);if(!x)continue;
  if(isLow(ln)){doubts.push({t:'bultos',v:x[0],why:'lectura poco nítida'});bulFirst=null;break;}
  if(!bulFirst){bulFirst={n:x[1],tb:tbOf(x[2])};}
  const t2=ln.match(TOTB);if(t2){bulTot={n:t2[1],tb:tbOf(x[2])};}}
 const bb=bulTot||bulFirst;if(bb){R.bul=bb.n;R.tb=bb.tb;}
 const DESC=new RegExp('^(?:'+SRC.desc+')\\s*[:\\-]\\s*(.{3,})$','i');
 const descOk=v=>{const s=String(v||'').trim();
  if((s.match(/[A-Za-zÀ-ÿ]/g)||[]).length<6)return false;
  if(/^(?:presentaci[oó]n|unid(?:ades)?|precio|cantidad|importe|bultos|descripci[oó]n|referencia|c[oó]digo|total)$/i.test(s))return false;
  if(/^[A-Z]{1,3}\d*$/.test(s))return false;
  return true;};
 let descIdx=-1;
 for(let i2=0;i2<L.length;i2++){const x=L[i2].match(DESC);if(!x)continue;
  if(isLow(L[i2]))doubts.push({t:'descripción',v:x[1].slice(0,60),why:'lectura poco nítida'});
  if(descOk(x[1])){R.desc=x[1].trim().slice(0,200);descIdx=-2;}
  else descIdx=i2;
  break;}
 if(!R.desc&&descIdx!==-2){
  const hi=descIdx>=0?descIdx:L.findIndex(ln=>new RegExp('(?:'+SRC.desc+')','i').test(ln));
  if(hi>=0){
   const hdr=/^(?:presentaci[oó]n|unidades?|unid\.?|uds?\.?|cantidad|precio|c[oó]digo|referencia|importe|neto|total|descripci[oó]n|lote|n[ºo°]|art[ií]culo)$/i;
   for(let k=hi+1;k<Math.min(L.length,hi+14);k++){const ln=L[k];
    if(/\b\d{5,}\b/.test(ln))continue;
    const wd=ln.replace(/[^A-Za-zÀ-ÿ ]/g,' ').trim().split(/\s+/).filter(x=>x.length>2);
    if(wd.length<2)continue;
    if(hdr.test(wd[0]))continue;
    if(/^(?:total|suma|observaciones|firma|sello|codigo|referencia|base|iva|importe)$/i.test(wd[0]))continue;
    let d=ln.replace(/^[A-Z]{2,}[\/-]?\d{2,}\s+/,'').replace(/\s+\d[\d.,xX\s]*(?:kgs?|kilos?|kilogramos?|uds?\.?|unidades?|pcs|palets?|cajas?)?\s*$/i,'').trim();
    /* continuacion de la descripcion en la linea siguiente, sin numeros */
    for(let k2=k+1;k2<Math.min(L.length,k+3);k2++){const nx=L[k2];
     if(/\d/.test(nx))break;const w2=nx.trim().split(/\s+/).filter(x=>x.length>2);
     if(w2.length>=2&&!hdr.test(w2[0])){d=(d+' '+nx.trim()).trim();break;}
     break;}
    R.desc=d.slice(0,200);break;}}}
 const REFRE=new RegExp('(?:'+SRC.ref+')(?![A-Za-zÀ-ÿ])','i');
 const tokOk=t=>/^[A-Z0-9][A-Z0-9\/\-.]{2,24}$/i.test(t)&&/\d/.test(t)&&!/^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}$/.test(t);
 const refFrom=s=>{s=s.replace(/^[\s:.\-–#]*(?:(?:n[ºo°]\.?|nr\.?|num(?:ero)?\.?|number|no\.?)(?![A-Za-zÀ-ÿ]))?[\s:.\-–#]*/i,'').replace(/\s+/g,' ').trim();
  let y=s.match(/^((?:19|20)\d{2})\s*[\/\-.]\s*([A-Z]{1,3}\s?\d{2,8})\b/i);
  if(y)return y[1]+'/'+y[2].replace(/\s+/g,' ').toUpperCase();
  y=s.match(/^([A-Z]{1,3}\s?\d{2,8})\s*[\/\-.]\s*((?:19|20)\d{2})\b/i);
  if(y)return y[1].replace(/\s+/g,' ').toUpperCase()+'/'+y[2];
  let k=0;for(const t of s.split(/\s+/)){if(++k>6)break;const c=t.replace(/[,;:]+$/,'');if(tokOk(c))return c;}return '';};
 for(let i=0;i<L.length;i++){const mm=L[i].match(REFRE);if(!mm)continue;let v=refFrom(L[i].slice(mm.index+mm[0].length));
  if(!v&&i+1<L.length&&!LABELRE.test(L[i+1]))v=refFrom(L[i+1]);
  if(i+1<L.length){const rest=L[i].slice(mm.index+mm[0].length).replace(/^[\s:.\-–#]*(?:(?:n[ºo°]\.?|nr\.?|num(?:ero)?\.?|no\.?)(?![A-Za-zÀ-ÿ]))?[\s:.\-–#]*/i,'').trim();
   const two=rest.match(/^((?:19|20)\d{2})\s*[\/\-.]\s*([A-Z]{1,3})\s*$/i);
   const nx=(L[i+1].match(/^[A-Z]?\d{3,8}\b/)||[])[0];
   if(two&&nx)v=two[1]+'/'+two[2].toUpperCase()+' '+nx;
   else if(/^(?:19|20)\d{2}\/[A-Z]{1,3}$/.test(v)&&nx)v=v+' '+nx;}
  if(v){if(isLow(L[i]))doubts.push({t:'ref',v,why:'lectura poco nítida'});else R.ref=v;break;}}
 for(const ln of L){const x=ln.match(/\bUN\s?(\d{4})\b(.*)$/i);if(x){R.un='UN'+x[1];const rest=x[2].replace(/^[\s,:;.\-–]+/,''),parts=rest.split(/\s*,\s*/);
  const ge=rest.match(/\b(?:GE|PG|packing group|verpackungsgruppe|groupe d'emballage)\s*[:.]?\s*(III|II|I)\b/i),tn=rest.match(/\(([B-E](?:\/[D-E])?)\)/),cl=rest.match(/(?:\b(?:clase|class|classe|klasse)|类别)\s*[:.]?\s*([1-9](?:\.\d)?)/i);
  if(ge)R.ge=ge[1].toUpperCase();if(tn)R.tn='('+tn[1]+')';
  if(cl)R.pl=cl[1];else if(parts[1]&&/^[1-9](?:\.\d)?(?:\s*\([1-9](?:\.\d)?\))?$/.test(parts[1]))R.pl=parts[1];
  const ds=parts[0].replace(/\b(?:GE|PG)\b.*$/i,'').trim();if(ds.length>2)R.ds=ds.slice(0,150);break;}}
 const DT=[[/\b(\d{4})-(\d{2})-(\d{2})\b/,x=>[x[1],x[2],x[3]]],[/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日?/,x=>[x[1],x[2],x[3]]],[/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})\b/,x=>[x[3].length===2?'20'+x[3]:x[3],x[2],x[1]]]];
 const STRONG=/carga|salida|servicio|entrega|loading|chargement|ladedatum|delivery date|装货/i,OTHER=/impresi[oó]n|emisi[oó]n|factura|vencim|pedido|print|invoice|issue|order|rechnung|facture|bestell/i,GENERIC=new RegExp(SRC.fecha,'i');
 const fmtD=d=>d.split('-').reverse().join('/');let fecha=null,weak=null,loose=null;
 for(const ln of L){let hit=null;for(const [re,f] of DT){const x=ln.match(re);if(x){const [y,mo,d]=f(x);hit=y+'-'+pad(+mo)+'-'+pad(+d);break;}}
  if(!hit)continue;
  if(OTHER.test(ln)){doubts.push({t:'fecha',v:fmtD(hit),why:'es otra fecha (impresión, emisión, factura…)'});continue;}
  if(isLow(ln)){doubts.push({t:'fecha',v:fmtD(hit),why:'lectura poco nítida'});continue;}
  if(STRONG.test(ln)){fecha=hit;break;}
  if(GENERIC.test(ln)){if(!weak)weak=hit;}else if(!loose)loose=hit;}
 if(fecha||weak)R.fecha=fecha||weak;else if(loose){if(strict)doubts.push({t:'fecha',v:fmtD(loose),why:'sin la etiqueta «fecha»'});else R.fecha=loose;}
 const blockAfter=re=>{const i=L.findIndex(l=>re.test(l));if(i<0)return null;const f=L[i].replace(re,'').replace(/^[\s:.\-–]+/,'').trim(),a=f?[f]:[];
  for(let k=1;k<=4&&a.length<4;k++){const l=L[i+k];if(!l)break;if(ORI.test(l)||DST.test(l)||ROLE.some(([r,x])=>x.test(l)))break;a.push(l);}return {a,low:isLow(L[i])};};
 const cpOk=loc=>{const x=String(loc).match(/^(\d{5})\b/);return !x||(+x[1].slice(0,2)>=1&&+x[1].slice(0,2)<=52);};
 const mk=(key,b)=>{if(!b)return null;const p=place(b.a);if(!p)return null;if(b.low){doubts.push({t:key,v:p.name,why:'lectura poco nítida'});return null;}
  if(!cpOk(p.loc)){doubts.push({t:key,v:p.loc,why:'C.P. inusual'});p.loc='';}return p;};
 R.o=mk('origen',blockAfter(ORI));R.d=mk('destino',blockAfter(DST));
 R.doubts=doubts;
 return R;}
/*OCR-PARSE-END*/

/*LAYOUT-START*/
function detectRules(g,w,h){
 const DARK=110,GAP=2;
 const scan=(n,m,at,minLen,maxT)=>{const out=[];let open=[];
  const close=o=>{if(o.last-o.first+1<=maxT)out.push({p:(o.first+o.last)/2,a:o.a,b:o.b});};
  for(let i=0;i<n;i++){const runs=[];let s=-1,gap=0;
   for(let j=0;j<m;j++){if(at(i,j)<DARK){if(s<0)s=j;gap=0;}else if(s>=0){gap++;if(gap>GAP){const e=j-gap;if(e-s+1>=minLen)runs.push([s,e]);s=-1;gap=0;}}}
   if(s>=0){const e=m-1-gap;if(e-s+1>=minLen)runs.push([s,e]);}
   const next=[];
   for(const r of runs){const seg=open.find(o=>o.last===i-1&&r[0]<=o.b&&r[1]>=o.a);
    if(seg){seg.last=i;seg.a=Math.min(seg.a,r[0]);seg.b=Math.max(seg.b,r[1]);next.push(seg);open=open.filter(o=>o!==seg);}else next.push({first:i,last:i,a:r[0],b:r[1]});}
   open.forEach(close);open=next;}
  open.forEach(close);return out;};
 return {h:scan(h,w,(i,j)=>g[i*w+j],Math.round(w*.10),14).map(o=>({y:o.p,x0:o.a,x1:o.b})),
         v:scan(w,h,(i,j)=>g[j*w+i],Math.round(h*.05),14).map(o=>({x:o.p,y0:o.a,y1:o.b}))};}
function collectWords(d){const out=[];
 const add=wd=>{if(!wd||!wd.bbox||typeof wd.text!=='string')return;const t=wd.text.trim();if(!t)return;out.push({t,c:wd.confidence==null?100:wd.confidence,x0:wd.bbox.x0,y0:wd.bbox.y0,x1:wd.bbox.x1,y1:wd.bbox.y1});};
 if(d&&Array.isArray(d.words)&&d.words.length)d.words.forEach(add);
 else((d&&d.blocks)||[]).forEach(b=>(b.paragraphs||[]).forEach(p=>(p.lines||[]).forEach(l=>(l.words||[]).forEach(add))));
 return out;}
function buildCells(words,rules){
 words=words.filter(w=>w.c>=35&&/[^\s|_.\-—]/.test(w.t));if(!words.length)return {cells:[],mh:0};
 const hs=words.map(w=>w.y1-w.y0).sort((a,b)=>a-b),mh=hs[Math.floor(hs.length/2)]||10,V=(rules&&rules.v)||[];
 const ws=[...words].sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1)),lines=[];
 ws.forEach(w=>{const yc=(w.y0+w.y1)/2;let ln=lines[lines.length-1];if(!ln||Math.abs(yc-ln.yc)>.7*mh){ln={yc,words:[]};lines.push(ln);}ln.words.push(w);ln.yc=ln.words.reduce((s,q)=>s+(q.y0+q.y1)/2,0)/ln.words.length;});
 const cells=[];
 lines.forEach((ln,li)=>{ln.words.sort((a,b)=>a.x0-b.x0);let cur=null;
  ln.words.forEach(w=>{const split=cur&&((w.x0-cur.x1>Math.max(2.2*mh,25))||V.some(v=>v.x>cur.x1-2&&v.x<w.x0+2&&v.y0<=ln.yc&&v.y1>=ln.yc));
   if(!cur||split){cur={t:[w.t],cs:[w.c],x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,li};cells.push(cur);}
   else{cur.t.push(w.t);cur.cs.push(w.c);cur.x1=Math.max(cur.x1,w.x1);cur.y0=Math.min(cur.y0,w.y0);cur.y1=Math.max(cur.y1,w.y1);}});});
 cells.forEach(c=>{c.text=c.t.join(' ').replace(/\s+/g,' ').trim();c.conf=c.cs.reduce((s,x)=>s+x,0)/c.cs.length;});
 return {cells,mh};}
/* Reconstruye el texto "ETIQUETA: valor" usando la posición: el valor debe estar a la derecha de su etiqueta
   (en el mismo recuadro) o justo debajo, sin cruzar una línea de recuadro. */
function layoutText(words,rules){
 const {cells,mh}=buildCells(words,rules);if(!cells.length)return {text:'',low:new Set(),cells:[]};
 const H=(rules&&rules.h)||[],norm=s=>String(s).replace(/\s+/g,' ').trim();
 const lab=cells.map(c=>{const m=c.text.match(LABELRE);return m?{label:m[1].trim(),rest:m[2].trim()}:null;});
 const used=cells.map(()=>false),vi=cells.map(()=>[]),val=cells.map(()=>null);
 cells.forEach((c,i)=>{if(!lab[i])return;
  if(lab[i].rest.replace(/[^A-Za-z0-9À-ÿ\u3400-\u9fff]/g,'').length>=2){val[i]=lab[i].rest;return;}
  const cand=cells.map((d,j)=>j).filter(j=>j!==i&&!used[j]&&!lab[j]&&cells[j].y0>=c.y1-.3*mh).sort((a,b)=>cells[a].y0-cells[b].y0);
  let lastY=c.y1,cnt=0;
  for(const j of cand){if(cnt>=3)break;const d=cells[j];
   if(!(d.x0>=c.x0-1.5*mh&&d.x0<=c.x1+4*mh))continue;
   if(d.y0-lastY>1.9*mh)break;
   if(H.some(r=>r.y>lastY-2&&r.y<d.y0+2&&r.x1>=d.x0&&r.x0<=d.x1))break;
   used[j]=true;vi[i].push(j);lastY=d.y1;cnt++;}
  if(vi[i].length)val[i]=cells[vi[i][0]].text;});
 const out=[],low=new Set(),order=cells.map((c,i)=>i).sort((a,b)=>cells[a].li-cells[b].li||cells[a].x0-cells[b].x0);
 order.forEach(i=>{if(used[i])return;const c=cells[i];
  if(lab[i]){const lines=[lab[i].label+': '+(val[i]||''),...vi[i].slice(1).map(j=>cells[j].text)];
   const lowL=c.conf<60||vi[i].some(j=>cells[j].conf<60);
   lines.forEach(s=>{const t=norm(s);out.push(t);if(lowL&&/[A-Za-z0-9]/.test(t.replace(/^[^:]*:/,'')))low.add(t);});}
  else{out.push(c.text);if(c.conf<60)low.add(norm(c.text));}});
 return {text:out.join('\n'),low,cells};}
/*LAYOUT-END*/

const OCRF=['c_nom','c_nif','c_dir','t_nom','t_nif','t_mat','t_rem','o_nom','o_dir','o_loc','d_nom','d_dir','d_loc','r_nom','r_nif','ref_alb'];
function ocrPut(el,v){v=String(v==null?'':v).trim();if(!el||!v||el.value.trim())return false;el.value=v;el.classList.add('ocr');return true;}
const DLB={ref:'Nº de albarán',peso:'Peso',fecha:'Fecha',bultos:'Bultos','descripción':'Descripción',origen:'Origen',destino:'Destino'};
function applyOcr(text,low,info){
 const R=parseDocText(text,{strict:true,low}),filled=[],notes=[];
 const w=document.querySelector('.lw'),q=s=>w?w.querySelector(s):null;
 const snap={f:{},l:null};OCRF.forEach(k=>snap.f[k]=$(k).value);
 if(w)snap.l={ln:q('.ln').value,lb:q('.lb').value,lt:q('.lt').value,lp:q('.lp').value,la:q('.la').checked,lu:q('.lu').value,ld:q('.ld').value,lh:q('.lh').value,lg:q('.lg').value,lk:q('.lk').value};
 ocrUndo=snap;
 const put=ocrPut,setF=(id,v)=>{if(put($(id),v))filled.push(LAB[id]||id);};
 [['c','c_nom','c_nif',['c_dir']],['t','t_nom','t_nif',[]],['r','r_nom','r_nif',[]]].forEach(([g,nom,nif,ex])=>{const f=R.nif[g];if(!f)return;
  setF(nif,f.nif);if(f.foreign&&!$('foreign').checked){$('foreign').checked=true;notes.push('Se ha activado «Permitir identificadores no españoles» porque el documento trae un identificador fiscal extranjero.');}const key=nrm(f.nif);
  for(const [n,p] of Object.entries(CLD.prof[g]||{})){if(key&&p&&nrm(p[nif]||'')===key){setF(nom,n);ex.forEach(k=>{if(typeof p[k]==='string')setF(k,p[k]);});break;}}
  setF(nom,f.name);if(g==='c'&&f.dir)setF('c_dir',f.dir);});
 setF('t_mat',R.mat);setF('t_rem',R.rem);setF('ref_alb',R.ref);
 if(R.o){setF('o_nom',R.o.name);setF('o_dir',R.o.dir);setF('o_loc',R.o.loc);}
 if(w&&!$('o_nom').value.trim()&&$('c_nom').value.trim()){
  const cn=$('c_nom').value.trim(),cd=($('c_dir')||{}).value||'';
  if(put($('o_nom'),cn))filled.push('Lugar / empresa de origen (propuesto del cargador)');
  if(cd){const mm=cd.match(/\b(\d{5})\b\s*[-–,]?\s*([^,()]{2,40})/);
   if(!$('o_dir').value.trim())put($('o_dir'),cd.replace(/\b\d{5}\b\s*[-–,]?\s*[^,()]{0,40}$/,'').replace(/[,\s]+$/,'').trim());
   if(mm&&!$('o_loc').value.trim())put($('o_loc'),(mm[1]+' '+(mm[2]||'').trim()).trim());}}
 if(R.d){setF('d_nom',R.d.name);setF('d_dir',R.d.dir);setF('d_loc',R.d.loc);}
 if(w){
  if(!q('.ln').value.trim()&&!q('.lp').value){
   if(put(q('.ln'),R.desc))filled.push('Descripción de la mercancía');
   if(R.peso&&put(q('.lp'),String(R.peso)))filled.push('Peso bruto');
   if(put(q('.lb'),R.bul))filled.push('Nº de bultos');
   if(put(q('.lt'),R.tb))filled.push('Tipo de bulto');}
  if(R.un&&!q('.la').checked&&!q('.lu').value){
   q('.la').checked=true;w.querySelector('.adr').hidden=false;put(q('.lu'),R.un);
   const a=look('ad',R.un)||{};put(q('.ld'),a.ds||R.ds);put(q('.lh'),a.pl||R.pl);put(q('.lk'),a.tn||R.tn);
   const ge=a.ge||R.ge;if(ge&&!q('.lg').value)q('.lg').value=ge;if(a.cat&&!q('.lcat').value)q('.lcat').value=a.cat;
   filled.push('Datos ADR (revisa y añade la cantidad)');}}
 const miss=[];['c_nom','c_nif','c_dir','t_nom','t_nif','t_mat','o_nom','d_nom','f_srv'].forEach(id=>{if(!$(id).value.trim())miss.push([id,LAB[id]||id]);});
 if(w){if(!q('.ln').value.trim())miss.push([q('.ln').id,'Descripción de la mercancía']);if(!q('.lp').value)miss.push([q('.lp').id,'Peso bruto']);}
 const badF=[...OCRF,'f_srv'].filter(id=>[...$(id).value].some(ch=>!okc(ch)));if(w&&[...q('.ln').value].some(ch=>!okc(ch)))badF.push('ln');
 if(badF.length)notes.push('Hay caracteres que el PDF no puede imprimir (p. ej. chinos) en: '+badF.map(id=>LAB[id]||'Descripción de la mercancía').join(', ')+'. Escríbelos en alfabeto latino (p. ej. pinyin) para que salgan en el documento.');
 let html=filled.length?'<p class="ok">Rellenado automáticamente (marcado en amarillo, revísalo): '+esc([...new Set(filled)].join(', '))+'. Solo se rellena la primera línea de mercancía.</p>':'<p class="er">No he podido reconocer datos útiles con seguridad. Prueba con otra foto (más luz, de frente, sin reflejos), gira la imagen si el texto sale de lado, o escríbelos a mano.</p>';
 if(info){html+='<p><small>'+(info.boxes?'Se han detectado recuadros ('+info.h+' líneas horizontales y '+info.v+' verticales): cada dato se busca a la derecha o justo debajo de su etiqueta, dentro de su recuadro. ':'No se han detectado recuadros. ')+'Fiabilidad media de la lectura: '+Math.round(info.conf)+' %.'+(info.conf<60?' Es baja: revisa todo con cuidado.':'')+'</small></p>';}
 html+=notes.map(n=>'<p class="er">'+esc(n)+'</p>').join('');
 OCRD=R.doubts.filter(d=>d.t==='nif');
 if(R.doubts.length){html+='<p><b>Datos encontrados pero dudosos (no se han aplicado):</b></p><ul>'+R.doubts.map(d=>{
   if(d.t==='nif'){const i=OCRD.indexOf(d);return '<li>CIF/NIF '+esc(d.nif)+(d.name?' ('+esc(d.name)+')':'')+' — '+esc(d.why)+'. Usar como: '+['c','t','r'].map(g=>'<button type="button" class="s q" data-assign="'+g+':'+i+'">'+esc(LBLG[g])+'</button>').join(' ')+'</li>';}
   return '<li>'+esc(DLB[d.t]||d.t)+': '+esc(d.v)+' — '+esc(d.why)+'</li>';}).join('')+'</ul>';}
 if(R.fecha)html+='<p>Fecha detectada junto a su etiqueta: '+esc(R.fecha.split('-').reverse().join('/'))+'. Indica tú la fecha y hora de inicio del servicio.</p>';
 if(miss.length)html+='<p>Faltan por completar: '+miss.map(([id,l])=>'<button class="s" data-focus="'+esc(id)+'">'+esc(l)+'</button>').join(' ')+'</p>';
 html+='<button class="s" id="ocrundo">Deshacer lectura</button><details><summary>Texto reconocido (ordenado por etiquetas)</summary><textarea readonly rows="8" aria-label="Texto reconocido">'+esc(text)+'</textarea></details>';
 $('ocrres').innerHTML=html;}
function ocrRevert(){if(!ocrUndo)return;
 Object.entries(ocrUndo.f).forEach(([k,v])=>{$(k).value=v;$(k).classList.remove('ocr');});
 const w=document.querySelector('.lw'),s=ocrUndo.l;
 if(w&&s){const q=x=>w.querySelector(x);q('.ln').value=s.ln;q('.lb').value=s.lb;q('.lt').value=s.lt;q('.lp').value=s.lp;q('.la').checked=s.la;q('.lu').value=s.lu;q('.ld').value=s.ld;q('.lh').value=s.lh;q('.lg').value=s.lg;q('.lk').value=s.lk;
  w.querySelector('.adr').hidden=!s.la;['.ln','.lb','.lt','.lp','.lu','.ld','.lh','.lg','.lk'].forEach(x=>q(x).classList.remove('ocr'));}
 ocrUndo=null;$('ocrres').innerHTML='';$('ocrst').textContent='Lectura deshecha.';}
async function scanPick(inp){
 const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
 const say=t=>{$('ocrst').textContent=t;};$('ocrres').innerHTML='';
 try{
  const esPdf=/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'');
  let cv=null,textoPdf='';
  if(esPdf){say('Abriendo el PDF…');const p=await pdfPage(f);cv=p.cv;textoPdf=p.texto;}
  if(textoPdf){say('PDF leído ('+1+' página). Revisa los datos marcados en amarillo.');
   applyOcr(textoPdf,new Set(),{boxes:false,conf:100,h:0,v:0});return;}
  if(!cv){say('Preparando la imagen…');cv=await prepImage(f,parseInt($('ocrRot').value,10)||0);}
  say('Buscando recuadros…');const rules=detectRules(grayOf(cv),cv.width,cv.height),boxes=rules.h.length>=3&&rules.v.length>=2;
  say('Preparando el motor de lectura…');
  const lang=($('ocrLang')&&$('ocrLang').value)||TESS.lang;
  const wk=await ocrWorker(lang,say);
  try{await wk.setParameters({tessedit_pageseg_mode:boxes?'11':'3',preserve_interword_spaces:'1'});}catch(e){}
  say('Leyendo el documento…');const r=await wk.recognize(cv,{},{blocks:true,text:true});
  const words=collectWords(r.data),lay=layoutText(words,rules),raw=(r.data&&r.data.text)||'';
  const text=lay.text&&lay.text.length>20?lay.text:raw,conf=words.length?words.reduce((s,x)=>s+x.c,0)/words.length:((r.data&&r.data.confidence)||0);
  say('Lectura terminada. Revisa los datos marcados en amarillo.');applyOcr(text,lay.low,{boxes,conf,h:rules.h.length,v:rules.v.length});
 }catch(e){say('');log('No se pudo leer el documento: '+e.message,'er');}}
$('ocrres').addEventListener('click',e=>{const b=e.target.closest('[data-focus]');if(b){const el=$(b.dataset.focus);if(el){el.scrollIntoView({block:'center'});el.focus();}return;}
 const a=e.target.closest('[data-assign]');if(a){const [g,i]=a.dataset.assign.split(':'),d=OCRD[+i];if(d){const m=VMAP[g];ocrPut($(m[1]),d.nif);if(d.name)ocrPut($(m[0]),d.name);a.closest('li').remove();}return;}
 if(e.target.id==='ocrundo')ocrRevert();});
document.addEventListener('input',e=>{if(e.target&&e.target.classList)e.target.classList.remove('ocr');});

/* ---------- Web de la empresa: aviso legal -> denominación social, CIF y domicilio ---------- */
const RELAY='https://r.jina.ai/';
function looksUrl(s){s=String(s).trim();return !/\s/.test(s)&&/^(https?:\/\/)?(www\.)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(s);}
function normUrl(s){s=String(s).trim();if(!/^https?:\/\//i.test(s))s='https://'+s;try{const u=new URL(s);return /^https?:$/.test(u.protocol)&&u.hostname.includes('.')?u.href:null;}catch(e){return null;}}
/*LEGAL-START*/
function mdText(md){return String(md).replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_`#>|]+/g,' ').replace(/[ \t]+/g,' ');}
function legalLinks(md,base){const out=[],seen=new Set();let host;try{host=new URL(base).hostname.replace(/^www\./,'');}catch(e){return out;}
 for(const m of String(md).matchAll(/\[([^\]]{0,80})\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g)){const ref=m[1]+' '+m[2];
  if(!/aviso|legal|privacidad|privacy|impressum|mentions|condiciones/i.test(ref))continue;
  let u;try{u=new URL(m[2],base);}catch(e){continue;}
  const hn=u.hostname.replace(/^www\./,'');if(!(hn===host||hn.endsWith('.'+host)))continue;
  if(seen.has(u.href))continue;seen.add(u.href);
  out.push({href:u.href,score:/aviso[\s-]*legal|impressum|mentions[\s-]*l[eé]gales/i.test(ref)?0:/privacidad|privacy/i.test(ref)?1:2});}
 return out.sort((a,b)=>a.score-b.score).slice(0,3);}
function parseLegal(raw){const t=mdText(raw),R=parseFicha(t),flat=t.replace(/\s+/g,' ');
 const CON=/^(?:de|del|y|e|la|las|los|&)$/i;
 if(!R.name&&R.nif){const i=flat.indexOf(R.nif);if(i>0){
  const b=flat.slice(Math.max(0,i-130),i).replace(/(?:[\s,(:]+(?:con\s+)?)?(?:C\.?I\.?F\.?|N\.?I\.?F\.?)[\s:nº.]*$/i,'').replace(/[\s,;]+$/,'');
  const toks=b.split(/\s+/),out=[];
  for(let k=toks.length-1;k>=0;k--){const tk=toks[k];if(/^[A-ZÁÉÍÓÚÑ0-9&][^\s]*$/.test(tk)||(CON.test(tk)&&out.length))out.unshift(tk);else break;}
  while(out.length&&CON.test(out[0]))out.shift();
  const n=cleanName(out.join(' '));if(n&&looksCompany(n))R.name=n;}}
 if(R.dir&&R.dir.length>100)delete R.dir;
 if(!R.dir){const m=flat.match(/domicilio(?: social| fiscal)?\s*(?:en|:)\s*(.{5,140}?)(?=\.\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,}|;|\s+(?:Tel|Teléfono|Email|E-mail|Correo|NIF|CIF)\b|$)/i)||flat.match(/(?:direcci[oó]n|sede)(?: social)?\s*:\s*(.{5,140}?)(?=\.\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,}|;|\s+(?:Tel|Teléfono|Email|E-mail|Correo|NIF|CIF)\b|$)/i);if(m)R.dir=m[1].trim().replace(/\.$/,'').slice(0,150);}
 if(R.name&&!R.nif&&!looksCompany(R.name))delete R.name;
 return R;}
/*LEGAL-END*/
async function relay(u){const r=await fetch(RELAY+u,{headers:{Accept:'text/plain'}});if(!r.ok)throw new Error('HTTP '+r.status);return await r.text();}
async function webLookup(raw){
 const url=normUrl(raw);if(!url)return {err:'La dirección web no parece válida.'};
 let home;try{home=await relay(url);}catch(e){return {err:'No se pudo leer la web ('+e.message+').'};}
 let R=parseLegal(home);R.src=url;
 if(!R.nif){for(const l of legalLinks(home,url)){let t;try{t=await relay(l.href);}catch(e){continue;}
  const x=parseLegal(t);if(x.nif){R=x;R.src=l.href;break;}for(const k of ['name','dir'])if(!R[k]&&x[k])R[k]=x[k];}}
 return {R,url};}
async function webEntity(g){
 const m=VMAP[g],res=await webLookup($(m[0]).value.trim());
 if(res.err)return ER(esc(res.err)+' Compruébalo a mano en el aviso legal de la web de la empresa.');
 const R=res.R,got=[];
 if(R.name&&(R.nif||looksCompany(R.name))&&propose(m[0],R.name,'web de la empresa',true))got.push('denominación social');
 if(propose(m[1],R.nif,'web de la empresa'))got.push('CIF');
 if(m[2]&&propose(m[2],R.dir,'web de la empresa'))got.push('domicilio');
 return got.length?P('Leído en '+esc(R.src)+'. Propuesto en azul: '+got.join(', ')+'. Si no te cuadra, descarta la denominación y se restaura la dirección web que escribiste.'):ER('No he encontrado CIF, denominación social ni domicilio en el aviso legal de esa web.');}
async function webPlace(g){
 const m=AMAP[g],res=await webLookup($(m.nom).value.trim());
 if(res.err)return ER(esc(res.err));
 const R=res.R,got=[];
 if(R.name&&(R.nif||looksCompany(R.name))&&propose(m.nom,R.name,'web de la empresa',true))got.push('nombre');
 const pl=R.dir?place([R.dir]):null;
 if(R.dir){const dd=pl&&pl.loc?R.dir.replace(pl.loc,'').replace(/[,\s]+$/,''):R.dir;if(propose(m.dir,dd,'web de la empresa'))got.push('dirección');if(pl&&propose(m.loc,pl.loc,'web de la empresa'))got.push('C.P. y población');}
 return got.length?P('Leído en '+esc(R.src)+'. Propuesto en azul: '+got.join(', ')+'.'):ER('No he encontrado datos en el aviso legal de esa web.');}
/* ---------- Búsqueda de datos faltantes (catálogo, VIES, GLEIF y OpenStreetMap) ---------- */
const LK={vies:'https://ec.europa.eu/taxation_customs/vies/rest-service/check-vat-number',nom:'https://nominatim.openstreetmap.org/search',gleif:'https://api.gleif.org/api/v1/lei-records',viesWeb:'https://ec.europa.eu/taxation_customs/vies/#/vat-validation'};
const EU=['AT','BE','BG','CY','CZ','DE','DK','EE','EL','FI','FR','HR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK','XI'];
/*LK-PURE-START*/
function parseVat(raw){const u=String(raw).toUpperCase().replace(/[\s.-]/g,'');
 if(cifOk(u))return{cc:'ES',num:nrm(u)};
 if(dniNie(u))return{skip:'persona física'};
 const m=u.match(/^([A-Z]{2})([A-Z0-9]{8,12})$/);if(m){const cc=m[1]==='GR'?'EL':m[1];if(EU.includes(cc))return{cc,num:m[2]};}
 return null;}
function fmtVies(s){if(s==null)return '';s=String(s).trim();if(!s||/^-+$/.test(s))return '';return s.replace(/\s*\n+\s*/g,', ').replace(/\s+/g,' ').trim();}
function candFrom(r){const a=(r&&r.address)||{},road=a.road||a.pedestrian||a.footway||a.path||'',street=[road,a.house_number].filter(Boolean).join(' ');
 const city=a.city||a.town||a.village||a.municipality||a.county||'',loc=[a.postcode,city].filter(Boolean).join(' ');
 return {street,loc,label:[street,loc].filter(Boolean).join(', ')};}
function gleifCand(rec){const e=(rec&&rec.attributes&&rec.attributes.entity)||{},nm=(e.legalName&&e.legalName.name)||'',a=e.legalAddress||{};
 const street=(Array.isArray(a.addressLines)?a.addressLines:[]).filter(Boolean).join(', '),loc=[a.postalCode,a.city].filter(Boolean).join(' '),cc=String(a.country||'').toUpperCase();
 const reg=String(e.registeredAs||'').toUpperCase().replace(/[\s.-]/g,''),nif=(cc==='ES'&&cifOk(reg))?nrm(reg):'',addr=[street,loc].filter(Boolean).join(', ');
 return {name:nm,addr,cc,nif,label:[nm,[a.city,cc].filter(Boolean).join(', ')].filter(Boolean).join(' · ')+(nif?' ('+nif+')':'')};}
/*LK-PURE-END*/
const VMAP={c:['c_nom','c_nif','c_dir','cargador'],t:['t_nom','t_nif',null,'transportista'],r:['r_nom','r_nif',null,'destinatario']};
const AMAP={o:{nom:'o_nom',dir:'o_dir',loc:'o_loc'},d:{nom:'d_nom',dir:'d_dir',loc:'d_loc'}};
const LBLG={c:'Cargador',t:'Transportista',r:'Destinatario',o:'Origen',d:'Destino'};
const DIRS=[
 ['eInforma','https://www.einforma.com/cif-empresas','buscar por nombre de la sociedad para obtener su CIF/NIF'],
 ['Empresite (INFORMA D&B)','https://empresite.eleconomista.es/','directorio gratuito; fichas con CIF y domicilio a partir del BORME, cuentas depositadas y otras fuentes'],
 ['Iberinform · buscador de CIF','https://www.iberinform.es/buscador-cif-empresas','NIF, capital social y datos comerciales básicos de sociedades del Registro Mercantil'],
 ['Iberinform · directorio por provincias','https://www.iberinform.es/informacion-de-empresas','directorio geográfico y sectorial con CIF, teléfono y dirección'],
 ['Axesor · buscador','https://www.axesor.es/buscador-empresas.aspx','buscar por nombre, dirección o teléfono para localizar el NIF'],
 ['Axesor · informes de empresa','https://www.axesor.es/Informes-Empresas/','informes de empresa (puede pedirte verificar que eres una persona)'],
 ['DatosCif','https://www.datoscif.es/','informes de empresas y directivos españoles'],
 ['OpenMercantil','https://openmercantil.es/','CIF y anuncios oficiales a partir del BORME, el BOE y otros registros públicos'],
 ['Registro de Empresas Acreditadas (REA)','https://expinterweb.mites.gob.es/rea/pub/consultains.htm','solo para empresas de construcción o subcontratación (Ministerio de Trabajo)']];
function dirsHtml(g){const m=VMAP[g];
 return '<details class="dirs"><summary data-tip="dirs">Consultar en directorios de empresas (manual)</summary>'+
  '<p><button type="button" class="s q" data-copy="'+m[0]+'">Copiar nombre</button><button type="button" class="s q" data-copy="'+m[1]+'">Copiar NIF/CIF</button></p>'+
  '<p><label for="pst_'+g+'">Pega aquí el texto de la ficha de la empresa (copiado de uno de estos directorios)</label><textarea id="pst_'+g+'" rows="3" maxlength="3000"></textarea><button type="button" class="s q" data-paste="'+g+'">Extraer datos de lo pegado</button></p>'+
  '<ul>'+DIRS.map(([n,u,t])=>'<li><a href="'+u+'" target="_blank" rel="noopener noreferrer">'+esc(n)+'</a> — '+esc(t)+'</li>').join('')+
  '<li>Aviso legal de la web de la propia empresa: si tiene página con actividad económica, suele incluir su denominación social y su NIF en el aviso legal o en el pie de página.</li></ul></details>';}
const LKROWS={gc:['c'],gt:['t'],go:['o'],gd:['d'],gp:['r']};
Object.entries(LKROWS).forEach(([cid,gs])=>$(cid).insertAdjacentHTML('afterend','<div class="lkrow"><button type="button" class="s q" data-fill="'+gs.join(',')+'" data-tip="busca">Buscar datos que faltan</button><div class="lkst" role="status" aria-live="polite"></div>'+(VMAP[gs[0]]?dirsHtml(gs[0]):'')+'</div>'));
let LKC={},LKN=0,nomT=0;
const P=s=>'<p>'+s+'</p>',ER=s=>'<p class="er">'+s+'</p>',OK=s=>'<p class="ok">'+s+'</p>';
function addCands(type,g,list){const k='k'+(++LKN);LKC[k]={type,g,list};return k;}
function candBtns(k,list){return list.map((c,i)=>'<button type="button" class="s q" data-cand="'+k+':'+i+'">'+esc(c.label)+'</button>').join(' ');}
function propose(id,v,src,force){v=String(v==null?'':v).trim();const el=$(id);if(!el||!v)return false;
 if(el.value.trim()){if(!force)return false;el.dataset.prev=el.value;}
 el.value=v;el.classList.add('prop');el.classList.remove('ocr');
 let box=el.parentNode.querySelector('.pact[data-for="'+id+'"]');if(box)box.remove();
 box=document.createElement('div');box.className='pact';box.dataset.for=id;
 box.innerHTML='<span>Propuesto · '+esc(src)+'</span><button type="button" class="s" data-pa="ok" aria-label="Confirmar dato propuesto">Confirmar</button><button type="button" class="x" data-pa="no" aria-label="Descartar dato propuesto">Descartar</button>';
 el.insertAdjacentElement('afterend',box);return true;}
function clearProp(el,discard){el.classList.remove('prop');const b=el.parentNode.querySelector('.pact[data-for="'+el.id+'"]');if(b)b.remove();if(discard)el.value=el.dataset.prev||'';delete el.dataset.prev;}
const viesFail=()=>ER('No se pudo consultar VIES desde el navegador (el servicio puede no admitir consultas desde esta página). Compruébalo a mano: <a href="'+LK.viesWeb+'" target="_blank" rel="noopener">abrir VIES</a>.');

/* 1) Catálogo propio: en ambos sentidos (NIF → nombre y domicilio; nombre → NIF y domicilio) */
function catEntity(g){const m=VMAP[g],nif=$(m[1]).value.trim(),name=$(m[0]).value.trim(),got=[];let prof=null,pn=null;
 if(nif){const key=nrm(nif);for(const [n,p] of Object.entries(CLD.prof[g]||{})){if(key&&p&&nrm(p[m[1]]||'')===key){prof=p;pn=n;break;}}}
 else if(name){prof=look(g,name);pn=name;}
 if(!prof)return got;
 if(!name&&pn&&propose(m[0],pn,'catálogo'))got.push('nombre');
 if(!nif&&typeof prof[m[1]]==='string'&&propose(m[1],prof[m[1]],'catálogo'))got.push('NIF/CIF');
 if(m[2]&&typeof prof[m[2]]==='string'&&propose(m[2],prof[m[2]],'catálogo'))got.push('domicilio');
 return got;}
/* 2) VIES: NIF/IVA → validez, nombre y domicilio (donde el país los comunica) */
async function viesEntity(g){
 const m=VMAP[g],id=parseVat($(m[1]).value.trim());
 if(!id)return ER('No consulto VIES: solo admite CIF de empresas españolas o números de IVA de la UE (p. ej. FR12345678901).');
 if(id.skip)return ER('El identificador corresponde a una persona física: no se envía a servicios externos.');
 const nameEl=$(m[0]),body={countryCode:id.cc,vatNumber:id.num};
 if(nameEl.value.trim()&&!nameEl.classList.contains('prop'))body.traderName=nameEl.value.trim();
 let r;try{r=await fetch(LK.vies,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});}catch(e){return viesFail();}
 if(!r.ok)return ER('VIES respondió con el error HTTP '+r.status+'. Inténtalo más tarde o consúltalo a mano: <a href="'+LK.viesWeb+'" target="_blank" rel="noopener">abrir VIES</a>.');
 let j;try{j=await r.json();}catch(e){return ER('Respuesta de VIES no válida.');}
 if(/UNAVAILABLE|TIMEOUT|MAX_CONCURRENT|SERVICE/i.test(String(j.userError||'')))return ER('El servicio de IVA del país ('+esc(id.cc)+') no está disponible ahora mismo. Inténtalo más tarde.');
 let out=j.valid===true?OK('VIES: el número '+esc(id.cc+id.num)+' figura como válido.'):ER('VIES: el número '+esc(id.cc+id.num)+' no figura como válido (no implica que la empresa no exista: puede no estar dada de alta como operador intracomunitario).');
 if(body.traderName&&j.traderNameMatch){const tm=String(j.traderNameMatch).toUpperCase();
  if(tm==='VALID')out+=OK('El nombre introducido coincide con el registrado.');else if(tm==='INVALID')out+=ER('El nombre introducido NO coincide con el registrado para ese número. Revísalo.');}
 const name=fmtVies(j.name),addr=fmtVies(j.address),got=[];
 if(j.valid===true){if(propose(m[0],name,'VIES'))got.push('nombre');if(m[2]&&propose(m[2],addr,'VIES'))got.push('domicilio');
  if(!name&&!addr)out+=P(esc(id.cc==='ES'?'España':'Ese país')+' no comunica el nombre ni la dirección a través de VIES: solo se confirma que el número es válido.');}
 if(got.length)out+=P('Propuesto en azul: '+got.join(' y ')+'. Fuente: VIES (Comisión Europea).');
 return out;}
/* 3) GLEIF: nombre → CIF y domicilio (solo empresas con código LEI, normalmente grandes) */
async function gleifEntity(g){
 const m=VMAP[g],name=$(m[0]).value.trim();
 if(!looksCompany(name))return ER('Para buscar por nombre, la denominación debe incluir la forma jurídica (S.L., S.A., etc.). Con personas físicas no se consulta ningún servicio externo.');
 const p=new URLSearchParams({'filter[entity.legalName]':name,'page[size]':'8'});if(!$('foreign').checked)p.set('filter[entity.legalAddress.country]','ES');
 let r;try{r=await fetch(LK.gleif+'?'+p.toString());}catch(e){return ER('No se pudo consultar GLEIF desde el navegador ('+esc(e.message)+').');}
 if(!r.ok)return ER('GLEIF respondió con el error HTTP '+r.status+'.');
 let j;try{j=await r.json();}catch(e){return ER('Respuesta de GLEIF no válida.');}
 const list=(j&&Array.isArray(j.data)?j.data:[]).map(gleifCand).filter(c=>c.name);
 if(!list.length)return P('No he encontrado esa empresa en GLEIF, que solo recoge empresas con código LEI (normalmente grandes). Para el resto no hay una fuente pública gratuita que convierta un nombre en CIF: escríbelo una vez y quedará en tu catálogo para la próxima. También puedes consultarla a mano en los directorios gratuitos («Consultar en directorios de empresas», debajo de este botón).');
 const k=addCands('gleif',g,list);
 return P('Empresas encontradas. Elige una para proponer su CIF y domicilio (quedará en azul hasta que lo confirmes):')+candBtns(k,list)+P('<small>Fuente: GLEIF (Global Legal Entity Identifier Foundation).</small>');}
async function entityFill(g){
 const m=VMAP[g];let out='';
 if(looksUrl($(m[0]).value.trim()))return await webEntity(g);
 const got=catEntity(g);
 if(got.length)out+=P('Del catálogo, propuesto en azul: '+got.join(', ')+'.');
 const miss=!$(m[0]).value.trim()||!$(m[1]).value.trim()||(m[2]&&!$(m[2]).value.trim());
 if(!miss)return out+(got.length?'':P('No faltan datos del '+m[3]+'.'));
 if($(m[1]).value.trim())out+=await viesEntity(g);
 else if($(m[0]).value.trim())out+=await gleifEntity(g);
 else out+=ER('Escribe el NIF/CIF o el nombre del '+m[3]+' para poder buscar.');
 return out;}
/* 4) Lugares: catálogo y OpenStreetMap (dirección ↔ C.P. y población) */
async function placeFill(g){
 const m=AMAP[g],nom=$(m.nom).value.trim();let out='';
 if(looksUrl(nom))return await webPlace(g);
 if(nom){const pr=look(g,nom),got=[];if(pr){if(propose(m.dir,pr[m.dir],'catálogo'))got.push('dirección');if(propose(m.loc,pr[m.loc],'catálogo'))got.push('C.P. y población');}
  if(got.length)out+=P('Del catálogo, propuesto en azul: '+got.join(' y ')+'.');}
 const dir=$(m.dir).value.trim(),loc=$(m.loc).value.trim();
 if(dir&&loc)return out+(out?'':P('No faltan datos de '+(g==='o'?'origen':'destino')+'.'));
 if(!nom)return out+ER('Escribe el nombre de la empresa de '+(g==='o'?'origen':'destino')+' para poder buscar.');
 if(!looksCompany(nom))return out+ER('Solo se buscan direcciones de empresas: la denominación debe incluir S.L., S.A., etc. Para personas físicas no se envía ningún dato a servicios externos.');
 const q=dir?[dir,loc].filter(Boolean).join(', '):[nom,loc].filter(Boolean).join(', ');
 if(!dir&&!loc)return out+ER('Indica al menos la población o parte de la dirección para poder buscar.');
 const wait=nomT+1100-Date.now();if(wait>0)await sleep(wait);nomT=Date.now();
 let r;try{r=await fetch(LK.nom+'?'+new URLSearchParams({q,format:'jsonv2',addressdetails:'1',limit:'4','accept-language':'es'}).toString(),{headers:{Accept:'application/json'}});}
 catch(e){return out+ER('No se pudo consultar OpenStreetMap ('+esc(e.message)+').');}
 if(!r.ok)return out+ER('OpenStreetMap respondió con el error HTTP '+r.status+'.');
 let arr;try{arr=await r.json();}catch(e){return out+ER('Respuesta no válida de OpenStreetMap.');}
 const cands=(Array.isArray(arr)?arr:[]).map(candFrom).filter(c=>c.label);
 if(!cands.length)return out+P('No he encontrado propuestas para «'+esc(q)+'». Prueba con más datos (calle y población).');
 const k=addCands('osm',g,cands);
 return out+P('Propuestas de dirección (elige una; quedará en azul hasta que la confirmes):')+candBtns(k,cands)+P('<small>Datos © colaboradores de OpenStreetMap.</small>');}
/*FICHA-START*/
function parseFicha(text){
 const L=String(text).replace(/：/g,': ').split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),R={};
 const NIFRE=/\b(?:ES-?)?([A-HJ-NP-SUVW]\d{7}[0-9A-J])\b/;
 for(const ln of L){const m=ln.match(NIFRE);if(m&&cifOk(m[1])){R.nif=nrm(m[1]);break;}}
 for(const ln of L){const x=ln.match(/^(?:denominaci[oó]n(?: social)?|raz[oó]n social|nombre(?: comercial)?|empresa|titular(?: del sitio web| de la web)?|propietario|prestador|responsable|raison sociale|firma)\s*[:\-]\s*(.{3,})$/i);if(x){const n=cleanName(x[1]);if(n){R.name=n;break;}}}
 if(!R.name){const c=L.find(l=>looksCompany(l)&&l.length<=90&&!/\b\d{5}\b/.test(l));if(c){const n=cleanName(c);if(n)R.name=n;}}
 const withCp=(d,i)=>(!/\b\d{5}\b/.test(d)&&L[i+1]&&/\b\d{5}\b/.test(L[i+1]))?d+', '+L[i+1]:d;
 for(let i=0;i<L.length;i++){const x=L[i].match(/^(?:domicilio(?: social| fiscal)?|direcci[oó]n(?: postal)?)\s*[:\-]\s*(.{3,})$/i);if(x){R.dir=withCp(x[1].trim(),i).slice(0,150);break;}}
 if(!R.dir){const i=L.findIndex(l=>ADDR.test(l));if(i>=0)R.dir=withCp(L[i],i).slice(0,150);}
 return R;}
/*FICHA-END*/
function pasteFicha(g,st){const m=VMAP[g],ta=$('pst_'+g),R=parseFicha(ta?ta.value:'');
 if(!ta||!ta.value.trim())return st.innerHTML=ER('Pega primero el texto de la ficha.');
 const got=[];if(propose(m[1],R.nif,'ficha pegada'))got.push('CIF');if(propose(m[0],R.name,'ficha pegada'))got.push('nombre');if(m[2]&&propose(m[2],R.dir,'ficha pegada'))got.push('domicilio');
 st.innerHTML=got.length?P('Propuesto en azul a partir del texto pegado: '+got.join(', ')+'. Compruébalo con la ficha y confírmalo o descártalo en cada campo. Todo se ha procesado en tu navegador.'):ER('No he encontrado datos nuevos en el texto (necesito un CIF válido, la denominación o el domicilio) o los campos ya estaban rellenos.');
 ta.value='';}
async function fillMissing(gs,st){let out='';
 for(const g of gs){st.innerHTML=out+P('Buscando datos de '+LBLG[g].toLowerCase()+'…');
  let part;try{part=VMAP[g]?await entityFill(g):await placeFill(g);}catch(e){part=ER(esc(e.message));}
  out+='<p><b>'+LBLG[g]+'</b></p>'+part;}
 st.innerHTML=out;}
function applyCand(b){const [k,i]=String(b.dataset.cand).split(':'),C=LKC[k];if(!C)return;const c=C.list[+i];if(!c)return;const got=[];let note='';
 if(C.type==='osm'){const m=AMAP[C.g];if(propose(m.dir,c.street,'OpenStreetMap'))got.push('dirección');if(propose(m.loc,c.loc,'OpenStreetMap'))got.push('C.P. y población');}
 else{const m=VMAP[C.g];if(c.nif&&propose(m[1],c.nif,'GLEIF'))got.push('CIF');if(m[2]&&c.addr&&propose(m[2],c.addr,'GLEIF'))got.push('domicilio');
  if(!c.nif)note=' El registro no incluye un CIF español verificable.';}
 const st=b.closest('.lkst');if(st)st.insertAdjacentHTML('beforeend',P((got.length?'Propuesto en azul: '+got.join(' y ')+'. Confírmalo o descártalo en el campo.':'No había campos vacíos que rellenar con esta propuesta.')+note));}
document.addEventListener('click',e=>{
 const f=e.target.closest&&e.target.closest('[data-fill]');
 if(f){const st=f.closest('.lkrow').querySelector('.lkst');f.disabled=true;
  fillMissing(f.dataset.fill.split(','),st).catch(err=>{st.innerHTML=ER(esc(err.message));}).finally(()=>{f.disabled=false;});return;}
 const ps=e.target.closest&&e.target.closest('[data-paste]');
 if(ps){pasteFicha(ps.dataset.paste,ps.closest('.lkrow').querySelector('.lkst'));return;}
 const cp=e.target.closest&&e.target.closest('[data-copy]');
 if(cp){const el=$(cp.dataset.copy),v=el&&el.value.trim(),t0=cp.textContent;
  if(!v){cp.textContent='Está vacío';setTimeout(()=>{cp.textContent=t0;},1500);return;}
  const done=()=>{cp.textContent='Copiado ✓';setTimeout(()=>{cp.textContent=t0;},1500);};
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v).then(done):Promise.reject()).catch(()=>{el.focus();el.select();cp.textContent='Copia con Ctrl+C';setTimeout(()=>{cp.textContent=t0;},2500);});return;}
 const c=e.target.closest&&e.target.closest('[data-cand]');if(c){applyCand(c);return;}
 const a=e.target.closest&&e.target.closest('[data-pa]');
 if(a){const box=a.closest('.pact'),el=box&&$(box.dataset.for);if(el)clearProp(el,a.dataset.pa==='no');}});
document.addEventListener('input',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('prop'))clearProp(e.target,false);});

/* ---------- Recordar tras generar ---------- */
async function remember(){
 if($('sync_on').checked&&esAdmin()){
  try{if(!pulled)await pull();writeStore(CLD);cacheCld();await push();log('Catálogo sincronizado (solo datos no personales).','ok');}
  catch(e){log('No se pudo sincronizar el catálogo: '+e.message,'er');}}
 dlAll();}

/* ---------- Acciones de la interfaz (sin manejadores en línea: la CSP no permite 'unsafe-inline') ---------- */
const ACC={
 login:()=>doLogin(),
 pick:t=>{const el=$(t.dataset.target);if(el)el.click();},
 addline:()=>addLine(),
 run:t=>run(t.dataset.upload==='1'),
 unlock:()=>unlockSettings(),
 lock:()=>setLock(true),
 check:()=>check(),
 sync:()=>syncNow(),
 cloudclear:()=>cloudClear(),
 newuser:()=>crearUsuarioUI(),
 chgpass:()=>cambiarClaveUI(),
 removeline:t=>{const w=t.closest('.lw');if(w)w.remove();}};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-act]');if(!t)return;
 const f=ACC[t.dataset.act];if(!f)return;e.preventDefault();f(t);});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=e.target.closest&&e.target.closest('[data-enter]');if(!t)return;
 e.preventDefault();const f=ACC[t.dataset.enter];if(f)f(t);});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.change==='scan')scanPick(t);});

/* ---------- Flujo principal ---------- */
async function run(upload){
 $('log').innerHTML='';document.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));
 $('bgo').disabled=true;bad.clear();
 try{
  const lr=await libsReady;if(lr instanceof Error)throw lr;
  const lines=readForm(upload),c=cfg();
  SAVE.forEach(id=>store.set('deca_'+id,$(id).value));
  const now=new Date(),yy=String(now.getFullYear()),mm=pad(now.getMonth()+1),ym=yy+mm,ymd=ym+pad(now.getDate());
  if(!upload){const bytes=await buildPdf(ymd+'-PRV','',lines,now,true);
   window.open(URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),'_blank');log('Vista previa generada (sin número, sin QR; no es válida).');
   if(bad.size)log('Aviso: se han sustituido caracteres no admitidos por el PDF: '+[...bad].join(' '),'er');return;}
  if(!/^https:\/\//i.test(c.srv))vErr('g_pdfsrv','La dirección del servicio debe empezar por https://');
  if(!authToken())vErr('l_user','Entra con tu usuario antes de generar el documento.');
  log('Asignando número…');
  const code=await reservar(c,ymd);
  let done=null;
  for(let t=0;t<3&&!done;t++){
   const name=code+($('g_rnd').checked?'_'+rnd():'')+'.pdf';
   const id=pdfId(),url=c.srv+'/p/'+id;
   const bytes=await buildPdf(code,url,lines,now,false);
   if(bytes.length>5*1024*1024)throw new Error('El PDF supera los 5 MB permitidos por la Resolución (apartado segundo.1). El número '+code+' ha quedado reservado sin documento.');
   log('Número '+code+' reservado. Subiendo '+name+'…');
   const st=await subirPdf(c,bytes,id,name);
   if(st===200)done={code,name,url,bytes};
   else if(st===409){log('Ese identificador ya estaba en uso; pruebo con otro…');continue;}
   else if(st===401)throw new Error('La clave del servicio no es válida (HTTP 401). Vuelve a copiarla del vault de Instinct en Ajustes → Servicio y clave. El número '+code+' ha quedado reservado sin documento.');
   else if(st===413)throw new Error('El PDF supera el tamaño máximo que acepta el servicio de PDFs. El número '+code+' ha quedado reservado sin documento.');
   else throw new Error('Error al subir el PDF al servicio de Cloudflare (HTTP '+st+'). El número '+code+' ha quedado reservado sin documento: no lo reutilices para otro envío.');}
  if(!done)throw new Error('No se pudo subir el documento.');
  saveLocal(done.bytes,done.name);
  if(bad.size)log('Aviso: se han sustituido caracteres no admitidos por el PDF: '+[...bad].join(' ')+'. Revisa el documento.','er');
  log('Subido: DeCA '+done.code+' (copia descargada en tu equipo).','ok');
  logH('URL del documento: <a href="'+esc(done.url)+'" target="_blank" rel="noopener">'+esc(done.url)+'</a>');
  try{const q=await qrPng(done.url,done.code,$('o_nom').value.trim()+($('o_loc').value.trim()?' · '+$('o_loc').value.trim():''),$('d_nom').value.trim()+($('d_loc').value.trim()?' · '+$('d_loc').value.trim():''));
   logH('<a href="'+q+'" download="'+esc(done.name.replace('.pdf','_QR.png'))+'">Descargar QR (PNG con nº, origen y destino)</a>');}catch(e){log('No se pudo generar el PNG del QR: '+e.message,'er');}
  const el=log('');verify(done.url,el);
  await remember();
 }catch(e){
  if(e.field&&$(e.field)){$(e.field).setAttribute('aria-invalid','true');$(e.field).focus();}
  log(e.message,'er');}
 finally{$('bgo').disabled=false;}
}

/* Arrastrar una foto o un PDF sobre el recuadro del lector. */
(function(){try{
 const inp=document.getElementById('imgFile');if(!inp)return;
 const w=document.querySelector('.lw');if(!w)return;
 const stop=e=>{e.preventDefault();e.stopPropagation();};
 w.addEventListener('dragover',e=>{stop(e);w.classList.add('drop');});
 w.addEventListener('dragleave',e=>{stop(e);w.classList.remove('drop');});
 w.addEventListener('drop',e=>{stop(e);w.classList.remove('drop');
  const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!f)return;
  if(!/^image\//i.test(f.type||'')&&!/pdf/i.test(f.type||'')&&!/\.(png|jpe?g|webp|heic|pdf)$/i.test(f.name||'')){document.getElementById('ocrst').textContent='Ese archivo no es una foto ni un PDF.';return;}
  try{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;}catch(err){}
  scanPick({files:[f],value:''});});
}catch(e){}})();
/* Propuesta de fecha y hora de inicio: el momento de emitir el documento. Es editable. */
(function(){try{const el=document.getElementById('f_srv');if(!el||el.value)return;
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 el.value=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());
}catch(e){}})();
/* Si el navegador guardó una versión antigua de la página, se recarga sola una vez. */
(function(){try{
 var m=document.querySelector('meta[name="app-version"]'),v=m?m.content:'';
 if(!v)return;
 if(sessionStorage.getItem('deca-v')===v)return;
 sessionStorage.setItem('deca-v',v);
 fetch('/?v='+Date.now(),{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){
  var q=t.match(/<meta name="app-version" content="([^"]+)"/);
  if(q&&q[1]&&q[1]!==v){location.replace('/?v='+Date.now());}
 }).catch(function(){});
}catch(e){}})();
