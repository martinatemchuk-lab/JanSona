// Avisos estilo "compañero de estudio": mensajes, solicitudes y amistades aceptadas.
// Se calculan con las tablas que ya existen; lo leído se guarda en st.notif (se sincroniza con tu progreso).
window.Avisos=({db,user,face,inChat,openChat,openFriends,save})=>{
let items=[],navBtn=null,entryBtn=null,started=false,loading=false,again=false,first=true,listOpen=null;
const announced=new Set(),box=el("div","banners",null,document.body);box.setAttribute("aria-live","polite");
const state=()=>{const n=st.notif||(st.notif={});n.since||=new Date(Date.now()-3*864e5).toISOString();n.chat||={};n.seen||={};n.at||={};return n};
const unread=()=>items.filter(i=>i.unread).length;
const later=(a,b)=>Date.parse(a||0)>Date.parse(b||0);
// Mascota original: una flor con carita.
function mascot(p){const s=el("span","mascot",null,p);s.setAttribute("aria-hidden","true");
  s.innerHTML='<svg viewBox="0 0 64 64" width="100%" height="100%"><g fill="#f78fb3"><circle cx="32" cy="13" r="12"/><circle cx="50" cy="26" r="12"/><circle cx="43" cy="48" r="12"/><circle cx="21" cy="48" r="12"/><circle cx="14" cy="26" r="12"/></g><circle cx="32" cy="33" r="19" fill="#fbf0cf"/><g fill="#573846"><circle cx="25" cy="30" r="3"/><circle cx="39" cy="30" r="3"/></g><path d="M24 39q8 8 16 0" fill="none" stroke="#573846" stroke-width="3" stroke-linecap="round"/></svg>';return s}
function content(i,p){
  const nf=el("span","nface",null,p);face(i.who,nf);el("span","kind",i.icon,nf);
  const t=el("span","ntext",null,p);el("b",null,i.title,t);el("small","mut",i.text+(i.time?" · "+when(i.time):""),t);
}
const when=d=>{const m=Math.floor((Date.now()-Date.parse(d))/6e4);return m<1?"recién":m<60?"hace "+m+" min":m<1440?"hace "+Math.floor(m/60)+" h":"hace "+Math.floor(m/1440)+" d"};
function banner(i){
  while(box.children.length>1)box.firstChild.remove();
  const n=el("div","noti",null,box);mascot(n);
  const hide=()=>{n.classList.add("bye");setTimeout(()=>n.remove(),250)};
  const b=btn("",n,()=>{n.remove();open(i)},"nbody");content(i,b);
  btn("✕",n,hide,"close").setAttribute("aria-label","Cerrar aviso");
  let t;const wait=()=>{t=setTimeout(()=>document.querySelector("body>[role=dialog]")?wait():hide(),6500)};wait();
  n.onpointerenter=()=>clearTimeout(t);n.onpointerleave=wait;
}
async function system(i){
  if(!document.hidden||window.Notification?.permission!=="granted")return;
  try{const r=await navigator.serviceWorker.ready;await r.showNotification(i.title,{body:i.text,icon:"icons/icon-192.png",badge:"icons/favicon-48.png",tag:i.kind+":"+i.from,data:{kind:i.kind,from:i.from}})}catch(e){}
}
function paint(){
  const n=unread();
  if(navBtn){navBtn.querySelector(".badge")?.remove();if(n)el("span","badge",n>9?"9+":n,navBtn);navBtn.setAttribute("aria-label","Amigos"+(n?", "+n+" avisos sin leer":""))}
  if(entryBtn?.isConnected)entryBtn.textContent="🔔 Avisos"+(n?" · "+n+" sin leer":"");
  if(listOpen?.isConnected)draw(listOpen);
}
async function refresh(){
  if(!user())return;if(loading){again=true;return}loading=true;
  try{
    const me=user().id,n=state();
    const msgs=await db.from("direct_messages").select().eq("recipient",me).order("created_at",{ascending:false}).limit(100);
    const links=await db.from("friendships").select();
    if(msgs.error||links.error)return;
    const reqs=links.data.filter(f=>f.status==="pending"&&f.addressee===me),acc=links.data.filter(f=>f.status==="accepted"&&f.requester===me);
    // La primera vez, las amistades que ya existían no cuentan como novedad.
    if(!n.init){acc.forEach(f=>n.seen["a:"+f.id]=2);n.init=true;save()}
    const by={};for(const m of msgs.data){
      if(!document.hidden&&inChat(m.sender)&&later(m.created_at,n.chat[m.sender]||n.since)){n.chat[m.sender]=m.created_at;save()}const g=by[m.sender]||(by[m.sender]={last:m,count:0});if(later(m.created_at,n.chat[m.sender]||n.since))g.count++}
    const ids=[...new Set([...Object.keys(by),...reqs.map(f=>f.requester),...acc.map(f=>f.addressee)])];
    const pr=ids.length?await db.from("profiles").select().in("id",ids):{data:[]};if(pr.error||!user()||user().id!==me)return;
    const who=id=>pr.data.find(p=>p.id===id)||{display_name:"Alguien"};
    const list=[];
    for(const [from,g] of Object.entries(by)){const w=who(from);list.push({key:"m:"+g.last.id,kind:"msg",from,who:w,icon:"💬",time:g.last.created_at,unread:g.count>0,
      title:w.display_name+(g.count>1?" te mandó "+g.count+" mensajes":" te escribió"),text:"“"+(g.last.content.length>60?g.last.content.slice(0,60)+"…":g.last.content)+"”"})}
    const link=(f,k,from,icon,title,text)=>{const key=k+":"+f.id;if(!n.at[key]){n.at[key]=f.created_at||new Date().toISOString();save()}
      const w=who(from);list.push({key,kind:k==="r"?"req":"acc",from,who:w,icon,time:n.at[key],unread:!n.seen[key],title:w.display_name+title,text})};
    reqs.forEach(f=>link(f,"r",f.requester,"👋"," quiere ser tu amigo","Tocá para responder"));
    acc.filter(f=>n.seen["a:"+f.id]!==2).forEach(f=>link(f,"a",f.addressee,"🤝"," aceptó tu solicitud","¡Ya pueden charlar! Decile toki"));
    items=list.sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
    const fresh=items.filter(i=>i.unread&&!announced.has(i.key)&&!(i.kind==="msg"&&inChat(i.from)&&!document.hidden));
    fresh.forEach(i=>announced.add(i.key));
    if(first&&fresh.length>2){banner({who:{avatar:"🔔"},icon:"✨",title:"¡Te estaban buscando!",text:"Tenés "+fresh.length+" avisos sin leer",kind:"list"})}
    else fresh.slice(0,2).reverse().forEach(i=>{banner(i);system(i)});
    first=false;paint();
  }catch(e){}finally{loading=false;if(again){again=false;refresh()}}
}
// Marca como leído solo lo de esa conversación.
function readChat(id,time){
  const n=state();const last=time||items.find(i=>i.kind==="msg"&&i.from===id)?.time||new Date().toISOString();
  if(later(last,n.chat[id]||n.since)){n.chat[id]=last;save()}
  items.forEach(i=>{if(i.from===id&&i.kind!=="req"){i.unread=false;if(i.kind==="acc"){n.seen[i.key]||=1;save()}}});paint();
}
function read(i){const n=state();if(i.kind==="msg"){if(later(i.time,n.chat[i.from]))n.chat[i.from]=i.time}else n.seen[i.key]=1;i.unread=false;save()}
function open(i){
  if(i.kind==="list")return center();
  read(i);paint();
  i.kind==="req"?openFriends():openChat(i.from,i.who.id?i.who:null);
}
function draw(p){
  p.textContent="";const n=unread(),h=el("div","card hello",null,p);mascot(h);
  el("b",null,n?(n===1?"Tenés 1 novedad. ¡Andá a saludar!":"Tenés "+n+" novedades. ¡Qué popular!"):items.length?"Estás al día ♡":"Todavía no hay avisos. Agregá amigos y charlen.",h);
  if(n)btn("Marcar todo como leído",p,()=>{items.forEach(read);paint()},"soft wide");
  items.forEach(i=>{const b=btn("",p,()=>open(i),"nbody nitem"+(i.unread?" unread":""));content(i,b);if(i.unread)el("span","new","Nuevo",b)});
  if(window.Notification&&Notification.permission==="default"){
    el("p","mut","Podés recibir avisos del celular mientras la app siga abierta en segundo plano.",p);
    btn("🔔 Activar avisos del celular",p,async()=>{await Notification.requestPermission();draw(p)},"wide")}
}
function center(){
  mark("social");const pg=page("Avisos");btn("← Volver a amigos",pg,openFriends,"soft wide");listOpen=el("div",null,null,pg);draw(listOpen);refresh();
}
// Un aviso del sistema tocado (con la app abierta o recién abierta).
const fromSystem=g=>{if(!user()||!g?.from)return;const i=items.find(x=>x.kind===g.kind&&x.from===g.from);i?open(i):g.kind==="req"?openFriends():openChat(g.from)};
navigator.serviceWorker?.addEventListener("message",e=>fromSystem(e.data?.aviso));
return{
  refresh,readChat,
  badge(b){navBtn=b;paint()},
  entry(p){entryBtn=btn("🔔 Avisos",p,center,"soft wide");paint()},
  async start(){
    await refresh();
    const h=/^#aviso=(\w+)(?::|%3A)([\w-]+)$/.exec(location.hash);
    if(h){history.replaceState(null,"",location.pathname);document.querySelector("body>[role=dialog]")?.remove();fromSystem({kind:h[1],from:h[2]})}
    if(started)return;started=true;
    // Las solicitudes no llegan en tiempo real: se revisa cada 30 s y al volver a la app.
    setInterval(()=>{if(!document.hidden)refresh()},30000);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
  }
};
};
window.Avisos.merge=(a,b)=>{a=a||{};b=b||{};const chat={...a.chat};for(const k in b.chat)if(!chat[k]||Date.parse(b.chat[k])>Date.parse(chat[k]))chat[k]=b.chat[k];
  return{since:[a.since,b.since].filter(Boolean).sort()[0],init:a.init||b.init,chat,seen:{...a.seen,...b.seen},at:{...b.at,...a.at}}};
