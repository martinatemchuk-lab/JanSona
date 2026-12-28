// Pegá acá los datos de tu proyecto. La clave "anon/publishable" es pública; NUNCA pongas la "service_role".
const SB_URL="https://tycdxxznjoweukbnseip.supabase.co", SB_KEY="sb_publishable_V1N7FNVKc8FdVDf3rFTF1g_uxjAysJ4";
(()=>{
const db=SB_URL.startsWith("http")&&window.supabase?window.supabase.createClient(SB_URL,SB_KEY):null;
let user=null,timer=null,recovering=false,ready=false;
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const ago=n=>iso(new Date(Date.now()-n*864e5));
const week=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
const must=r=>{if(r.error)throw r.error;return r.data};
const say=e=>toast(/Invalid login/.test(e.message)?"Email o contraseña incorrectos":"Error: "+e.message);
const run=f=>async()=>{try{await f()}catch(e){say(e)}};

const localPut=put;
put=(k,v)=>{localPut(k,v);if(user&&ready){clearTimeout(timer);timer=setTimeout(()=>push().catch(say),1500)}};

async function push(){
  if(!user||!ready)return;
  const w=week();if(!st.week||st.week.w!==w){st.week={w,base:st.pts};localPut("st",st)}
  const badges=ACH.filter(a=>a[2]()).map(a=>a[1]);
  must(await db.from("progress_private").upsert({user_id:user.id,data:{p:P,st:{...st,av:st.av?.t==="p"?undefined:st.av},hist}}));
  must(await db.from("progress").update({points:st.pts,week_start:w,week_points:Math.max(0,st.pts-st.week.base),streak:streak(),
    last_practice:st.day?iso(new Date(st.day)):null,words_learned:known.size,level:current()+1,lessons:st.les,games:st.games}).eq("user_id",user.id));
  if(st.av?.t==="e")must(await db.from("profiles").update({avatar:st.av.v.slice(0,8)}).eq("id",user.id));
  // La foto solo se actualiza si ya elegiste compartirla.
  if(sharedPhoto&&st.av){const next=st.av.t==="p"?st.av.v:null;if(next!==sharedPhoto){must(await db.from("profiles").update({photo:next}).eq("id",user.id));sharedPhoto=next}}
  if(badges.length)must(await db.from("user_achievements").upsert(badges.map(id=>({user_id:user.id,achievement_id:id})),{onConflict:"user_id,achievement_id",ignoreDuplicates:true}));
}
function merge(c){
  const cp=cleanP(c.p),cs=cleanSt(c.st);
  for(const i in cp.w)if(!P.w[i]||cp.w[i][3]>P.w[i][3])P.w[i]=cp.w[i];
  P.fav=[...new Set([...P.fav,...cp.fav])];st.exams=[...new Set([...st.exams,...cs.exams])];
  const max={};for(const k of ["pts","les","games","ok","bad","chats","best"])max[k]=Math.max(st[k],cs[k]);
  if(Date.parse(cs.day||0)>Date.parse(st.day||0)){max.day=cs.day;max.streak=cs.streak}
  if(cs.notif||st.notif)max.notif=Avisos.merge(cs.notif,st.notif);
  st=cleanSt({...cs,...st,...max});hist=cleanH(hist.length?hist:c.hist);
}
async function login(u){
  if(user?.id===u.id)return;user=u;ready=false;
  const owner=load("owner",null);
  // Si el progreso local es de otra cuenta, no se mezcla.
  if(owner&&owner!==u.id){P=cleanP({});st=cleanSt({});hist=[]}
  const row=must(await db.from("progress_private").select("data").eq("user_id",u.id).maybeSingle());
  if(row?.data?.p)merge(row.data);
  const mine=(await db.from("profiles").select().eq("id",u.id).maybeSingle()).data;
  sharedPhoto=validPhoto(mine?.photo)?mine.photo:null;
  if(sharedPhoto&&(!st.av||st.av.t==="p"))st.av={t:"p",v:sharedPhoto};
  sync();localPut("p",P);localPut("st",st);localPut("h",hist);localPut("owner",u.id);
  ready=true;listen();await push();theme();avisos.start();if(tabs.social.className==="on"){toast("¡Sesión iniciada! Progreso guardado ♡");social()}
}
function field(p,type,label){const i=el("input",null,null,p);i.type=type;i.placeholder=label;i.setAttribute("aria-label",label);i.style.margin="6px 0";return i}

function authView(){
  const p=page("Tu cuenta");
  if(!db){el("p",null,"Falta configurar Supabase en supabase.js. Mientras tanto, la app guarda todo en este dispositivo.",p);return}
  if(recovering){const n=field(p,"password","Nueva contraseña");btn("Guardar",p,run(async()=>{must(await db.auth.updateUser({password:n.value}));recovering=false;toast("Contraseña cambiada");go("social")}),"main");return}
  const mail=field(p,"email","Email"),pass=field(p,"password","Contraseña (mínimo 8)"),back=location.origin+location.pathname;
  const creds=()=>({email:mail.value.trim(),password:pass.value});
  btn("Entrar",p,run(async()=>{must(await db.auth.signInWithPassword(creds()))}),"main");
  btn("Crear cuenta",p,run(async()=>{if(pass.value.length<8)return toast("La contraseña necesita 8 caracteres");const d=must(await db.auth.signUp({...creds(),options:{emailRedirectTo:back}}));if(!d.session)toast("Revisá tu email para confirmar")}),"soft wide");
  btn("Entrar con Google",p,run(async()=>{must(await db.auth.signInWithOAuth({provider:"google",options:{redirectTo:back}}))}),"wide");
  btn("Olvidé mi contraseña",p,run(async()=>{must(await db.auth.resetPasswordForEmail(mail.value.trim(),{redirectTo:back}));toast("Si el email existe, te llega un enlace")}),"wide");
}

let openChat=null;
let editing=false;
let sharedPhoto=null;
const validPhoto=v=>typeof v==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(v);
function face(who,parent,c){
  const f=el("span","face "+(c||""),null,parent);
  if(validPhoto(who?.photo)){const i=el("img",null,null,f);i.src=who.photo;i.alt=""}else f.textContent=who?.avatar||"🌸";
  return f;
}
const profileOf=async id=>must(await db.from("profiles").select().eq("id",id).single());
async function cloudProfile(){
  const p=S.children[0],card=p.children?.[1],box=el("div","card");p.insertBefore?.(box,p.children[2]);
  const [face,hint,picker]=card?.children||[];
  const title=[...(card?.children||[])].find(c=>c.textContent==="jan pi kama sona");
  if(hint)hint.hidden=true;
  if(face)face.onclick=()=>{if(editing)picker.hidden=!picker.hidden};
  el("h2",null,"Mi cuenta",box);
  let me=null;
  if(user){if(title)title.textContent="…";
    try{me=must(await db.from("profiles").select().eq("id",user.id).single())}catch(e){say(e)}}
  if(title){
    title.textContent=me?me.display_name:"jan pi kama sona";title.style.margin="4px 0 0";
    const zone=el("div",null,null);card.insertBefore(zone,title.nextSibling);
    if(me)el("p","mut","@"+me.username,zone);
    const form=el("div",null,null);let dn,un;
    const open=()=>{form.hidden=!editing;toggle.textContent=editing?"Cerrar":"✎ Editar";if(!editing&&picker)picker.hidden=true};
    const toggle=btn("",zone,()=>{editing=!editing;open()},"chip");toggle.style.cssText="min-height:36px;padding:4px 14px;font-size:.85rem";zone.append(form);
    if(me){dn=field(form,"text","Nombre");un=field(form,"text","Usuario (a-z, 0-9, _)");dn.value=me.display_name;un.value=me.username;dn.maxLength=40;un.maxLength=30}
    btn("📷 Cambiar foto",form,()=>{picker.hidden=!picker.hidden},"soft wide");
    if(me)btn("Guardar",form,run(async()=>{const n=dn.value.trim(),u=un.value.trim().toLowerCase();
      if(!n)return toast("Escribí un nombre");if(!/^[a-z0-9_]{3,30}$/.test(u))return toast("Usuario: 3 a 30 letras, números o _");
      const r=await db.from("profiles").update({display_name:n,username:u}).eq("id",user.id);
      if(r.error)return r.error.code==="23505"?toast("Ese usuario ya existe"):say(r.error);editing=false;toast("Guardado ♡");profile()}),"main");
    open();
  }
  if(!user){btn("Iniciar sesión o crear cuenta",box,()=>social(),"main");return}
  if(!me)return;
  if("photo" in me){
    const pb=btn("",box,run(async()=>{
      if(!sharedPhoto&&st.av?.t!=="p")return toast("Primero elegí una foto tocando tu icono");
      const next=sharedPhoto?null:st.av.v;must(await db.from("profiles").update({photo:next}).eq("id",user.id));sharedPhoto=next;plabel()}),"wide"),
      plabel=()=>{pb.textContent="Mostrar mi foto a otras personas: "+(sharedPhoto?"sí":"no")};plabel();
  }
  let share=me.share_progress;const sb=btn("",box,run(async()=>{must(await db.from("profiles").update({share_progress:!share}).eq("id",user.id));share=!share;label()}),"wide"),label=()=>{sb.textContent="Mis amigos ven mi progreso: "+(share?"sí":"no")};label();
  btn("Cerrar sesión",box,run(async()=>{await push();must(await db.auth.signOut());["p","st","h","k","owner"].forEach(k=>localStorage.removeItem(k));ready=false;location.reload()}),"warm wide");
}
function bubbleDM(log,m){
  if(log.seen.has(m.id))return;log.seen.add(m.id);
  const r=el("div","msgrow"+(m.sender===user.id?" mine":""),null,log),d=el("div","msgb",null,r),sl=el("div","sline",null,d);
  m.content.toLowerCase().split(/[^a-z]+/).forEach(w=>{const i=W.indexOf(w);if(i>=0)glyph(i,sl)});
  el("div","tp",m.content,d);
  const tr=window.traducir?.(m.content);
  if(tr){const t=el("div","tr",null,d);t.lang="es";el("span","trk",tr.literal?"Palabra por palabra":"≈ Español",t);el("span",null,tr.t,t)}
  S.scrollTop=1e9;
}
async function chatWith(id,who){
  mark("social");
  if(!who)try{who=await profileOf(id)}catch(e){return say(e)}
  const p=page("");p.textContent="";
  const head=el("header","chathead",null,p),back=btn("←",head,()=>social(),"back");back.setAttribute("aria-label","Volver a amigos");
  const link=btn("",head,()=>friendProfile(id,who),"peer");link.setAttribute("aria-label","Ver el perfil de "+who.display_name);
  face(who,link);const t=el("span",null,null,link);el("b",null,who.display_name,t);el("small","mut","Ver perfil ›",t);
  const log=el("div",null,null,p);log.seen=new Set();log.setAttribute("role","log");log.setAttribute("aria-live","polite");openChat={id,log};let lastIn;
  const preview=el("div","sline",null,p),f=el("form",null,null,p),input=el("input",null,null,f);
  input.placeholder="o toki…";input.maxLength=500;input.setAttribute("aria-label","Mensaje");el("button","main","Enviar",f);
  const show=()=>{preview.textContent="";input.value.toLowerCase().split(/[^a-z]+/).forEach(w=>{const i=W.indexOf(w);if(i>=0)glyph(i,preview)})};
  input.oninput=show;
  let busy=false;f.onsubmit=async e=>{e.preventDefault();const t=input.value.trim();if(!t||busy)return;busy=true;
    try{bubbleDM(log,must(await db.from("direct_messages").insert({sender:user.id,recipient:id,content:t}).select().single()));input.value="";show()}catch(x){say(x)}busy=false};
  const keys=el("div","abc",null,p);keys.hidden=true;
  btn("⌨️ Teclado sitelen pona",p,()=>{keys.hidden=!keys.hidden;if(!keys.children?.length)W.forEach((w,i)=>{const b=btn("",keys,()=>{input.value=(input.value.trim()+" "+w).trim().slice(0,500);show()},"cell");glyph(i,b);el("small",null,w,b)});S.scrollTop=1e9},"wide");
  try{must(await db.from("direct_messages").select().or(`and(sender.eq.${user.id},recipient.eq.${id}),and(sender.eq.${id},recipient.eq.${user.id})`).order("created_at",{ascending:false}).limit(50)).reverse().forEach(m=>{bubbleDM(log,m);if(m.sender===id)lastIn=m.created_at});if(!log.seen.size)el("p","mut center empty","Todavía no hay mensajes. ¡Saludá con un toki!",log);if(log.isConnected)avisos.readChat(id,lastIn)}catch(e){say(e)}
}
async function friendProfile(id,who){
  mark("social");const fromChat=openChat?.id===id;openChat=null;
  const p=page("Perfil");btn(fromChat?"← Volver al chat":"← Volver a amigos",p,()=>fromChat?chatWith(id,who):social(),"soft wide");
  const wait=el("p","mut","Cargando…",p);
  try{
    who=await profileOf(id);
    const r=must(await db.from("progress").select().eq("user_id",id).maybeSingle());
    const badges=must(await db.from("user_achievements").select().eq("user_id",id));
    if(wait.isConnected===false)return;wait.remove();
    const c=el("div","card center",null,p);face(who,c,"xl");el("h2",null,who.display_name,c);el("p","mut","@"+who.username,c);
    if(r){
      el("small","mut","Nivel "+r.level,c);
      el("h2",null,"Estadísticas",p);const g=el("div","grid",null,p);
      [["Puntos esta semana",r.week_start===week()?r.week_points:0],["Puntos totales",r.points],["Racha","🔥 "+(r.last_practice>=ago(1)?r.streak:0)],["Palabras",r.words_learned],["Lecciones",r.lessons??0],["Juegos",r.games??0]].forEach(([k,v])=>{const s=el("div","card center stat",null,g);el("b",null,v,s);el("div","mut",k,s)});
      if(r.last_practice===ago(0))el("p","mut center","Practicó hoy ✓",p);
      el("h2",null,"Logros",p);const a=el("div","grid three",null,p);
      badges.forEach(b=>{const d=el("div","ach",null,a);el("span",null,ACH.find(x=>x[1]===b.achievement_id)?.[0]||"🏅",d);el("b",null,b.achievement_id,d)});
      if(!badges.length)el("p","mut","Sin logros todavía",p);
    }else el("p","mut center","Su progreso es privado.",p);
    btn("💬 Chatear",p,()=>chatWith(id,who),"main");
  }catch(e){wait.textContent="No pude cargar el perfil. Revisá tu conexión.";say(e)}
}
let channel=null;
function listen(){
  if(channel)return;
  channel=db.channel("dm").on("postgres_changes",{event:"INSERT",schema:"public",table:"direct_messages",filter:"recipient=eq."+user.id},({new:m})=>{
    if(inChat(m.sender)){openChat.log.querySelector?.(".empty")?.remove();bubbleDM(openChat.log,m);if(!document.hidden)return avisos.readChat(m.sender,m.created_at)}
    avisos.refresh()}).subscribe();
}
async function social(){
  mark("social");
  if(!user||recovering)return authView();
  const p=page("Amigos");avisos.entry(p);const wait=el("p","mut","Cargando…",p);openChat=null;
  try{
    await push();
    const links=must(await db.from("friendships").select());
    const other=f=>f.requester===user.id?f.addressee:f.requester;
    const people=Object.fromEntries(must(await db.from("profiles").select().in("id",[user.id,...links.map(other)])).map(x=>[x.id,x]));
    const friends=[user.id,...links.filter(f=>f.status==="accepted").map(other)];
    const prog=must(await db.from("progress").select().in("user_id",friends));
    const badges=must(await db.from("user_achievements").select().in("user_id",friends));
    if(wait.isConnected===false)return;wait.textContent="";
    const name=id=>(people[id]?.avatar||"🌸")+" "+(people[id]?.display_name||"Alguien");
    const pts=r=>r&&r.week_start===week()?r.week_points:0,of=id=>prog.find(r=>r.user_id===id);
    friends.sort((a,b)=>pts(of(b))-pts(of(a))).forEach((id,n)=>{const c=el("div","card",null,p),r=of(id);
      const top=btn("",c,()=>id===user.id?go("profile"):friendProfile(id,people[id]),"who");face(people[id],top);
      el("b",null,(n+1)+". "+(people[id]?.display_name||"Alguien")+(id===user.id?" (vos)":""),top);
      if(r){el("p",null,pts(r)+" pts esta semana · "+r.points+" en total",c);
        el("p","mut","🔥 "+(r.last_practice>=ago(1)?r.streak:0)+" · "+r.words_learned+" palabras · nivel "+r.level+(r.last_practice===ago(0)?" · practicó hoy ✓":""),c);
        el("small",null,badges.filter(b=>b.user_id===id).map(b=>b.achievement_id).join(" · ")||"Sin logros todavía",c)}
      else el("p","mut","Progreso privado",c);
      if(id!==user.id)btn("💬 Chatear",c,()=>chatWith(id,people[id]),"main")});
    if(friends.length<2)el("p","mut","Todavía no tenés amigos agregados.",p);
    links.filter(f=>f.status==="pending").forEach(f=>{const c=el("div","card",null,p),mine=f.requester===user.id,q=()=>db.from("friendships");
      el("b",null,(mine?"Enviada a ":"Solicitud de ")+name(other(f)),c);
      if(!mine)btn("Aceptar",c,run(async()=>{must(await q().update({status:"accepted"}).eq("id",f.id));social()}),"main");
      btn(mine?"Cancelar":"Rechazar",c,run(async()=>{must(await q().delete().eq("id",f.id));social()}),"wide")});
    el("h2",null,"Agregar amigos",p);
    el("p","mut","Tu usuario: @"+people[user.id].username+" (lo cambiás arriba en Perfil)",p);
    const s=field(p,"search","Usuario de tu amigo"),out=el("div",null,null,p);
    btn("Buscar",p,run(async()=>{const t=s.value.toLowerCase().replace(/[^a-z0-9_]/g,"");if(t.length<3)return toast("Escribí al menos 3 letras");
      const r=must(await db.from("profiles").select().ilike("username","%"+t+"%").neq("id",user.id).limit(10));out.textContent=r.length?"":"No encontré a nadie.";
      r.forEach(u=>btn((u.avatar||"🌸")+" "+u.display_name+" @"+u.username+" · Agregar",out,run(async()=>{must(await db.from("friendships").insert({requester:user.id,addressee:u.id}));toast("Solicitud enviada");social()}),"wide"))}),"soft wide");
  }catch(e){wait.textContent="No pude cargar. Revisá tu conexión y tocá Amigos otra vez.";say(e)}
}
const inChat=id=>!!(openChat&&openChat.id===id&&openChat.log.isConnected);
const avisos=Avisos({db,user:()=>user,face,inChat,openChat:chatWith,openFriends:social,save:()=>put("st",st)});
const baseProfile=profile;
profile=()=>{baseProfile();cloudProfile()};
TABS.find(t=>t[0]==="profile")[3]=profile;

// Pantalla de bienvenida al abrir la app.
const hello=el("div",null,null,document.body);hello.setAttribute("role","dialog");hello.setAttribute("aria-label","Bienvenida");
hello.style.cssText="position:fixed;inset:0;z-index:9;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:32px;text-align:center";
const logo=el("img",null,null,hello);logo.src="icons/icon-192.png";logo.alt="";logo.style.cssText="width:128px;height:128px;border-radius:32px";
el("h1",null,"Jan Sona",hello);el("p","mut","toki! Aprendé toki pona ♡",hello);
btn("Empezar",hello,()=>{hello.remove();go("home")},"main").style.maxWidth="280px";
// Barra arriba; en Netlify se deja lugar abajo para su cartel.
const css=document.createElement("style");
css.textContent="nav{order:-1;border-top:0;border-bottom:1px solid var(--line)}"+(location.hostname.endsWith("netlify.app")?"body{padding-bottom:64px}":"");
document.head.append(css);
const nb=btn("",$("nav"),()=>social());nb.innerHTML='<span aria-hidden="true">👯</span><small>Amigos</small>';
$("nav").style.gridTemplateColumns="repeat(6,1fr)";tabs.social=nb;avisos.badge(nb);TABS.push(["social","👯","Amigos",social]);
// Al volver la conexión, sincroniza lo practicado sin Internet.
window.addEventListener?.("online",async()=>{if(!db)return;try{if(user&&ready)await push();else{const {data}=await db.auth.getSession();if(data.session)await login(data.session.user)}}catch(e){user=null;say(e)}});
if(db)db.auth.onAuthStateChange((event,session)=>{
  if(event==="PASSWORD_RECOVERY")recovering=true;
  // setTimeout evita llamar a Supabase dentro del propio callback
  setTimeout(()=>{if(session?.user)login(session.user).then(()=>{if(recovering)go("social")}).catch(e=>{user=null;say(e)})},0);
});
})();
