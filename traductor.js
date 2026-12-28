// Traductor aproximado de toki pona a español. Es por reglas: funciona sin Internet y sin claves.
// traducir(texto) devuelve {t: traducción, literal: bool} o null si el texto no parece toki pona.
(()=>{
const V=W; // vocabulario de la app
const known=w=>w==="ali"||V.includes(w);
const gl=w=>G[V.indexOf(w==="ali"?"ale":w)];
// Sustantivos: [singular, género]
const N={jan:["persona","f"],moku:["comida","f"],telo:["agua","m"],tomo:["casa","f"],soweli:["animal","m"],waso:["pájaro","m"],kala:["pez","m"],akesi:["reptil","m"],pipi:["bicho","m"],kili:["fruta","f"],pan:["pan","m"],suno:["sol","m"],mun:["luna","f"],kasi:["planta","f"],ma:["lugar","m"],kon:["aire","m"],seli:["fuego","m"],ko:["pasta","f"],kiwen:["piedra","f"],lipu:["libro","m"],ilo:["herramienta","f"],ijo:["cosa","f"],len:["ropa","f"],poki:["caja","f"],supa:["mesa","f"],mani:["dinero","m"],esun:["tienda","f"],sitelen:["dibujo","m"],nimi:["nombre","m"],kalama:["sonido","m"],nasin:["camino","m"],tenpo:["tiempo","m"],meli:["mujer","f"],mije:["hombre","m"],mama:["madre o padre","m"],kulupu:["grupo","m"],toki:["idioma","m"],musi:["juego","m"],sona:["saber","m"],pilin:["corazón","m"],lawa:["cabeza","f"],uta:["boca","f"],luka:["mano","f"],noka:["pie","m"],nena:["bulto","m"],selo:["piel","f"],lupa:["puerta","f"],linja:["hilo","m"],palisa:["palo","m"],sijelo:["cuerpo","m"],lukin:["ojo","m"],kute:["oreja","f"],olin:["amor","m"],pali:["trabajo","m"],utala:["pelea","f"],moli:["muerte","f"],pakala:["error","m"],kule:["color","m"],sike:["círculo","m"],nanpa:["número","m"],monsi:["espalda","f"],sinpin:["frente","m"],insa:["interior","m"],poka:["lado","m"],sewi:["cielo","m"],anpa:["suelo","m"],wile:["deseo","m"],pana:["regalo","m"],pu:["libro pu","m"]};
// Adjetivos: [masculino, femenino]
const A={pona:["bueno","buena"],ike:["malo","mala"],suli:["grande","grande"],lili:["chico","chica"],jelo:["amarillo","amarilla"],loje:["rojo","roja"],laso:["azul","azul"],pimeja:["negro","negra"],walo:["blanco","blanca"],sin:["nuevo","nueva"],suwi:["dulce","dulce"],wawa:["fuerte","fuerte"],nasa:["raro","rara"],jaki:["sucio","sucia"],lete:["frío","fría"],seli:["caliente","caliente"],ante:["distinto","distinta"],sama:["igual","igual"],weka:["lejos","lejos"],sewi:["alto","alta"],moli:["muerto","muerta"],pakala:["roto","rota"],mute:["mucho","mucha"],ale:["todo","toda"],pini:["terminado","terminada"],open:["abierto","abierta"],awen:["quieto","quieta"],sike:["redondo","redonda"],musi:["divertido","divertida"],kiwen:["duro","dura"]};
// Verbos: infinitivo, yo, vos, él, nosotros, ellos, pasado(yo,vos,él,nos,ellos), imperativo, imperativo negado
const vb=s=>s.split(",");
const VB={moku:vb("comer,como,comés,come,comemos,comen,comí,comiste,comió,comimos,comieron,comé,comas"),
lape:vb("dormir,duermo,dormís,duerme,dormimos,duermen,dormí,dormiste,durmió,dormimos,durmieron,dormí,duermas"),
toki:vb("hablar,hablo,hablás,habla,hablamos,hablan,hablé,hablaste,habló,hablamos,hablaron,hablá,hables"),
tawa:vb("ir,voy,vas,va,vamos,van,fui,fuiste,fue,fuimos,fueron,andá,vayas"),
kama:vb("venir,vengo,venís,viene,venimos,vienen,vine,viniste,vino,vinimos,vinieron,vení,vengas"),
lukin:vb("mirar,miro,mirás,mira,miramos,miran,miré,miraste,miró,miramos,miraron,mirá,mires"),
kute:vb("escuchar,escucho,escuchás,escucha,escuchamos,escuchan,escuché,escuchaste,escuchó,escuchamos,escucharon,escuchá,escuches"),
jo:vb("tener,tengo,tenés,tiene,tenemos,tienen,tuve,tuviste,tuvo,tuvimos,tuvieron,tené,tengas"),
wile:vb("querer,quiero,querés,quiere,queremos,quieren,quise,quisiste,quiso,quisimos,quisieron,queré,quieras"),
sona:vb("saber,sé,sabés,sabe,sabemos,saben,supe,supiste,supo,supimos,supieron,sabé,sepas"),
ken:vb("poder,puedo,podés,puede,podemos,pueden,pude,pudiste,pudo,pudimos,pudieron,podé,puedas"),
olin:vb("amar,amo,amás,ama,amamos,aman,amé,amaste,amó,amamos,amaron,amá,ames"),
pali:vb("hacer,hago,hacés,hace,hacemos,hacen,hice,hiciste,hizo,hicimos,hicieron,hacé,hagas"),
pana:vb("dar,doy,das,da,damos,dan,di,diste,dio,dimos,dieron,dá,des"),
musi:vb("jugar,juego,jugás,juega,jugamos,juegan,jugué,jugaste,jugó,jugamos,jugaron,jugá,juegues"),
utala:vb("pelear,peleo,peleás,pelea,peleamos,pelean,peleé,peleaste,peleó,peleamos,pelearon,peleá,pelees"),
pilin:vb("sentir,siento,sentís,siente,sentimos,sienten,sentí,sentiste,sintió,sentimos,sintieron,sentí,sientas"),
kepeken:vb("usar,uso,usás,usa,usamos,usan,usé,usaste,usó,usamos,usaron,usá,uses"),
open:vb("abrir,abro,abrís,abre,abrimos,abren,abrí,abriste,abrió,abrimos,abrieron,abrí,abras"),
pini:vb("terminar,termino,terminás,termina,terminamos,terminan,terminé,terminaste,terminó,terminamos,terminaron,terminá,termines"),
pakala:vb("romper,rompo,rompés,rompe,rompemos,rompen,rompí,rompiste,rompió,rompimos,rompieron,rompé,rompas"),
alasa:vb("buscar,busco,buscás,busca,buscamos,buscan,busqué,buscaste,buscó,buscamos,buscaron,buscá,busques"),
sitelen:vb("escribir,escribo,escribís,escribe,escribimos,escriben,escribí,escribiste,escribió,escribimos,escribieron,escribí,escribas"),
awen:vb("quedar,quedo,quedás,queda,quedamos,quedan,quedé,quedaste,quedó,quedamos,quedaron,quedate,quedes"),
moli:vb("morir,muero,morís,muere,morimos,mueren,morí,moriste,murió,morimos,murieron,morí,mueras"),
weka:vb("sacar,saco,sacás,saca,sacamos,sacan,saqué,sacaste,sacó,sacamos,sacaron,sacá,saques"),
lon:vb("estar,estoy,estás,está,estamos,están,estuve,estuviste,estuvo,estuvimos,estuvieron,quedate,estés")};
const SER=vb("ser,soy,sos,es,somos,son,fui,fuiste,fue,fuimos,fueron,sé,seas"),EST=VB.lon;
const PREP={lon:"en",tawa:"a",tan:"de",kepeken:"con",sama:"como"};
const PRE={wile:"wile",ken:"ken",kama:"kama",awen:"awen",sona:"sona",alasa:"alasa",open:"open",pini:"pini",lukin:"lukin"};
const COMP={"jan pona":["amigo","m"],"jan lili":["chico","m"],"jan sona":["experto","m"],"jan lawa":["líder","m"],"jan pi kama sona":["estudiante","m"],"tomo tawa":["auto","m"],"tomo sona":["escuela","f"],"tomo moku":["restaurante","m"],"tomo lape":["dormitorio","m"],"ilo toki":["teléfono","m"],"ilo sona":["computadora","f"],"lipu sona":["libro de estudio","m"],"kalama musi":["música","f"],"sitelen tawa":["película","f"],"ma tomo":["ciudad","f"],"soweli lili":["animalito","m"],"tenpo suno":["día","m"],"tenpo pimeja":["noche","f"],"telo suli":["mar","m"]};
const FIXED={"toki":"hola","pona":"bien","ike":"qué mal","a":"ah","mu":"muu","ala":"no","mi pona":"estoy bien","sina pona":"sos bueno","sina lon seme":"¿dónde estás?","sina tawa seme":"¿adónde vas?","mi ike":"estoy mal","sina pilin seme":"¿cómo te sentís?","tawa pona":"que te vaya bien","kama pona":"bienvenido","lape pona":"que duermas bien","moku pona":"buen provecho","musi pona":"que te diviertas","pona tawa sina":"que te guste","mi olin e sina":"te amo","seme li sin":"¿qué hay de nuevo?","sina seme":"¿qué hacés?"};
const TIME={"tenpo ni":["ahora",0],"tenpo suno ni":["hoy",0],"tenpo pimeja ni":["esta noche",0],"tenpo suno pini":["ayer",1],"tenpo suno kama":["mañana",2],"tenpo pini":["antes",1],"tenpo kama":["en el futuro",2],"tenpo mute":["muchas veces",0],"tenpo ale":["siempre",0]};

const isName=w=>/^\p{Lu}/u.test(w)&&!known(w.toLowerCase());
const plural=s=>s.includes(" ")?plural(s.split(" ")[0])+s.slice(s.indexOf(" ")):/[aeiouáéó]$/i.test(s)?s+"s":/z$/.test(s)?s.slice(0,-1)+"ces":/ón$/.test(s)?s.slice(0,-2)+"ones":s+"es";
// Grupo nominal. art: agregar artículo ("la persona").
function np(t,art){
  if(!t.length)return"";
  const and=t.indexOf("en");if(and>0)return np(t.slice(0,and),art)+" y "+np(t.slice(and+1),art);
  const or=t.indexOf("anu");if(or>0)return np(t.slice(0,or),art)+" o "+np(t.slice(or+1),art);
  const s=t.join(" ");
  const pron={"mi":"yo","sina":"vos","ona":"él o ella","mi mute":"nosotros","sina mute":"ustedes","ona mute":"ellos","ni":"esto","seme":"qué","ijo ale":"todo","ale":"todo","ala":"nada","jan ala":"nadie","jan seme":"quién","ijo seme":"qué","ma seme":"dónde","tenpo seme":"cuándo","toki pona":"toki pona"};
  if(pron[s])return pron[s];
  if(isName(t[0]))return t.join(" ");
  if(t[0]==="jan"&&t[1]&&isName(t[1]))return t.slice(1).join(" ");
  if(t[0]==="ma"&&t[1]&&isName(t[1]))return t.slice(1).join(" ");
  let head,g,i=1;
  for(let n=Math.min(4,t.length);n>1&&!head;n--){const c=COMP[t.slice(0,n).join(" ")];if(c){[head,g]=c;i=n}}
  if(!head){if(N[t[0]])[head,g]=N[t[0]];else if(A[t[0]]){head=A[t[0]][0];g="m"}else if(isName(t[0]))head=t[0];else head=gl(t[0]).split("/")[0],g="m"}
  let poss="",det="",q="",many=false,adj=[],tail="";
  for(;i<t.length;i++){const w=t[i],f=g==="f";
    if(w==="pi"){const r=t.slice(i+1);if(A[r[0]]){adj.push((r.includes("mute")?"muy ":"")+A[r[0]][f?1:0])}else tail+=" de "+np(r,true);break}
    if(w==="mi"||w==="sina"||w==="ona"){const pl=t[i+1]==="mute";poss=w==="mi"?(pl?(f?"nuestra":"nuestro"):"mi"):w==="sina"?"tu":"su";if(pl)i++}
    else if(w==="ni")det=f?"esta":"este";
    else if(w==="seme")q="qué";
    else if(w==="mute"){q=f?"muchas":"muchos";many=true}
    else if(w==="wan")q=f?"una":"un";
    else if(w==="tu"){q="dos";many=true}
    else if(w==="ale"||w==="ali"){q=f?"todas las":"todos los";many=true}
    else if(w==="ala")q=f?"ninguna":"ningún";
    else if(w==="laso"&&t[0]==="kasi")adj.push("verde");
    else if(A[w])adj.push(A[w][f?1:0]);
    else if(isName(w))adj.push(w);
    else if(N[w])tail+=" de "+N[w][0];
    else adj.push(gl(w).split("/")[0]);
  }
  if(many){head=plural(head);adj=adj.map(plural);if(poss)poss=plural(poss);if(det)det=g==="f"?"estas":"estos"}
  let front=det||poss||q;
  if(!front&&art)front=g==="f"?(head==="agua"?"el":"la"):"el";
  return [front,head,...adj].filter(Boolean).join(" ")+tail;
}
// Sujeto -> persona gramatical: 0 yo, 1 vos, 2 él, 3 nosotros, 4 ellos
function who(t){
  const s=t.join(" ");
  if(s==="mi")return 0;if(s==="sina")return 1;
  if(s==="mi mute"||/^(mi en .+|.+ en mi)$/.test(s))return 3;
  if(s==="sina mute"||t.includes("en")||t.includes("mute"))return 4;
  return 2;
}
// Corta los complementos con preposición del final.
function splitPrep(t){
  const out=[];
  for(let i=t.length-2;i>=1;i--)if(PREP[t[i]]){out.unshift([t[i],t.slice(i+1)]);t=t.slice(0,i)}
  return[t,out];
}
const place=(p,t)=>{const x=t.join(" ");if(p==="tawa"){if(x==="mi")return"para mí";if(x==="sina")return"para vos";if(x==="tomo")return"a casa"}if(p==="lon"&&x==="tomo")return"en casa";
  if(x==="mi")return PREP[p]+(p==="kepeken"?" mi ayuda":" mí");if(x==="sina")return PREP[p]+" vos";
  const s=PREP[p]+" "+np(t,true);return s.replace(/^a el /,"al ").replace(/^de el /,"del ")};
// Predicado: preverbos + núcleo + e objeto + preposiciones
function pred(t,p,tense,subj,imp,plant){
  const parts=[];let cur=[];for(const w of t){if(w==="e"){parts.push(cur);cur=[]}else cur.push(w)}parts.push(cur);
  let head=parts.shift(),objs=parts,preps=[],neg=false;
  if(objs.length){const r=splitPrep(objs[objs.length-1]);objs[objs.length-1]=r[0];preps=r[1]}
  else{const r=splitPrep(head);head=r[0];preps=r[1]}
  const pre=[];
  while(head.length>1){
    if(head[1]==="ala"&&head[2]===head[0]){head=head.slice(2);continue} // pregunta sí/no
    if(PRE[head[0]]&&head[1]!=="ala"&&(VB[head[1]]||A[head[1]]||N[head[1]])){pre.push(head.shift());continue}
    if(PRE[head[0]]&&head[1]==="ala"&&head.length>2){neg=true;pre.push(head.shift());head.shift();continue}
    break;
  }
  const h=head[0];let mods=head.slice(1);
  if(mods.includes("ala")){neg=true;mods=mods.filter(x=>x!=="ala")}
  const no=neg?"no ":"";
  const conj=v=>{if(imp)return neg?v[12]:v[11];if(tense===1)return v[6+p];if(tense===2)return["voy","vas","va","vamos","van"][p]+" a "+v[0];return v[1+p]};
  const obj=objs.map(o=>{const x=o.join(" ");if(x==="mi")return"a mí";if(x==="sina")return"a vos";const n=np(o,false),m=N[o[0]];
    // "un libro", "la luna": artículo según el verbo y el sustantivo.
    if(o.length===1&&m&&["mun","suno"].includes(o[0]))return(m[1]==="f"?"la ":"el ")+n;
    if(o.length===1&&m&&head[0]==="jo"&&!["telo","moku","mani","pan","kon","ko","seli","sona"].includes(o[0]))return(m[1]==="f"?"una ":"un ")+n;
    return n}).join(" y ");
  const comp=preps.map(x=>place(x[0],x[1])).join(" ");
  const join=(...a)=>a.filter(Boolean).join(" ");
  const adv=mods.map(m=>m==="mute"?"mucho":m==="pona"?"bien":m==="ike"?"mal":m==="lili"?"un poco":m==="sin"?"de nuevo":A[m]?A[m][0]:N[m]?N[m][0]:m);
  // "X li pona tawa mi" = "me gusta X"
  if(!pre.length&&!objs.length&&h==="pona"&&preps.length===1&&preps[0][0]==="tawa"){
    const x=preps[0][1].join(" "),io={mi:"me",sina:"te",ona:"le","mi mute":"nos"}[x];
    if(io)return{like:join(no+io,p===4?"gustan":"gusta")+(adv.length?" "+adv.join(" "):"")};
  }
  if(pre.length){
    const inner=h==="sona"&&pre[pre.length-1]==="kama"?null:VB[h];
    const FIRST={wile:"wile",ken:"ken",sona:"sona",alasa:null,open:null,pini:null,awen:null,kama:null,lukin:null};
    let first=pre.shift(),lead,last=inner?inner[0]:A[h]?"estar "+A[h][0]:N[h]?"ser "+N[h][0]:gl(h);
    if(first==="kama"&&h==="sona")return{s:join(no+conj(vb("aprender,aprendo,aprendés,aprende,aprendemos,aprenden,aprendí,aprendiste,aprendió,aprendimos,aprendieron,aprendé,aprendas")),obj,comp)};
    if(FIRST[first])lead=conj(VB[first]);
    else if(first==="kama")lead=conj(vb("llegar a,llego a,llegás a,llega a,llegamos a,llegan a,llegué a,llegaste a,llegó a,llegamos a,llegaron a,llegá a,llegues a"));
    else if(first==="awen")lead=conj(vb("seguir,sigo,seguís,sigue,seguimos,siguen,seguí,seguiste,siguió,seguimos,siguieron,seguí,sigas")),last=inner?inner[0].replace(/ar$/,"ando").replace(/(er|ir)$/,"iendo").replace(/^dormiendo$/,"durmiendo"):last;
    else if(first==="lukin"||first==="alasa")lead=conj(vb("intentar,intento,intentás,intenta,intentamos,intentan,intenté,intentaste,intentó,intentamos,intentaron,intentá,intentes"));
    else if(first==="open")lead=conj(vb("empezar a,empiezo a,empezás a,empieza a,empezamos a,empiezan a,empecé a,empezaste a,empezó a,empezamos a,empezaron a,empezá a,empieces a"));
    else lead=conj(vb("terminar de,termino de,terminás de,termina de,terminamos de,terminan de,terminé de,terminaste de,terminó de,terminamos de,terminaron de,terminá de,termines de"));
    return{s:join(no+lead,...pre.map(x=>VB[x][0]),last,obj,comp,...adv)};
  }
  if(objs.length){
    if(h==="pona")return{s:join(no+conj(vb("arreglar,arreglo,arreglás,arregla,arreglamos,arreglan,arreglé,arreglaste,arregló,arreglamos,arreglaron,arreglá,arregles")),obj,comp)};
    const v=VB[h]||VB.pali;
    if(h==="olin"&&(obj==="a vos"||obj==="a mí")&&!imp)return{s:join(no+(obj==="a vos"?"te":"me"),conj(v),comp)};
    return{s:obj==="qué"?join("qué",no+conj(v),comp,...adv):join(no+conj(v),obj,comp,...adv)};
  }
  if(PREP[h]&&mods.length){
    if(h==="tawa")return{s:join(no+conj(VB.tawa),place("tawa",mods),comp)};
    if(h==="lon")return{s:join(no+conj(EST),place("lon",mods),comp)};
    return{s:join(no+conj(SER),place(h,mods),comp)};
  }
  if(!head.length&&preps.length)return{s:comp};
  if(VB[h]&&!(subj==="nominal"&&N[h]&&mods.some(m=>A[m])))return{s:join(no+conj(VB[h]),...adv,comp)};
  const fem=subj==="f";
  if(A[h]){const state=["pona","ike"].includes(h)&&p<2;
    if(state&&!mods.length&&!imp)return{s:join(no+conj(EST),h==="pona"?"bien":"mal",comp)};
    const a=h==="laso"&&subj==="f"&&plant?"verde":A[h][fem?1:0];return{s:join(no+conj(h==="weka"||h==="pakala"||h==="moli"?EST:SER),p>2?plural(a):a,...adv,comp)}}
  if(h==="seme")return{s:join(no+conj(SER),"qué",comp)};
  return{s:join(no+conj(SER),np(head,false),comp)};
}
function clause(t,tense){
  if(!t.length)return"";
  const o=t.indexOf("o");
  if(o>=0){
    const voc=t.slice(0,o),rest=t.slice(o+1),name=voc.length?np(voc,false):"";
    if(!rest.length)return name||"¡oye!";
    return (name?name+", ":"")+pred(rest,1,0,"",true).s;
  }
  let li=t.indexOf("li"),subj,rest;
  if(li>0){subj=t.slice(0,li);rest=t.slice(li+1)}
  else if((t[0]==="mi"||t[0]==="sina")&&t.length>1){const n=t[1]==="mute"&&t.length>2?2:1;subj=t.slice(0,n);rest=t.slice(n)}
  else return np(t,false);
  const p=who(subj),kind=subj.length>0&&(N[subj[0]]||[])[1]==="f"?"f":p>1?"nominal":"";
  const preds=[];let cur=[];for(const w of rest){if(w==="li"){preds.push(cur);cur=[]}else cur.push(w)}preds.push(cur);
  const res=preds.map(x=>pred(x,p,tense,kind,false,subj[0]==="kasi"));
  const s=subj.join(" "),name=p<2||s==="mi mute"||s==="ona"?"":np(subj,true);
  if(res[0].like){const thing=s==="mi"?"yo":s==="sina"?"vos":s==="ona"?"él o ella":np(subj,true);return res[0].like+" "+thing}
  return[name,res.map(r=>r.s||r.like).join(" y ")].filter(Boolean).join(" ");
}
function sentence(words,q){
  const low=words.map(w=>isName(w)?w:w.toLowerCase());
  const key=low.join(" ");
  if(FIXED[key])return FIXED[key];
  if(low[0]==="toki"&&low.length>1&&(low[1]==="jan"||isName(low[1])))return"hola, "+np(low.slice(1),false);
  const parts=[];let cur=[];for(const w of low){if(w==="la"){parts.push(cur);cur=[]}else cur.push(w)}parts.push(cur);
  const main=parts.pop();let tense=0;
  const ctx=parts.map(c=>{const k=c.join(" ");if(TIME[k]){tense=TIME[k][1];return{t:TIME[k][0],time:true}}
    if(k==="mi")return"para mí";if(k==="sina")return"para vos";if(k==="ken")return"quizás";if(k==="ni")return"entonces";
    if(c.includes("li")||c[0]==="mi"||c[0]==="sina")return"si "+clause(c,0);return"sobre "+np(c,true)});
  let m=main,anu="",ask=q;
  if(m.slice(-2).join(" ")==="anu seme"){m=m.slice(0,-2);anu=" o qué";ask=true}
  if(m.includes("seme")||m.some((w,i)=>m[i+1]==="ala"&&m[i+2]===w))ask=true;
  const s=ctx.map(c=>c.time?c.t+" ":c+", ").join("")+(FIXED[m.join(" ")]||clause(m,tense))+anu;
  return ask&&!s.startsWith("¿")?"¿"+s+"?":s;
}
window.traducir=text=>{
  const chunks=String(text).split(/([.!?…]+|\n+|,)/);
  const all=String(text).match(/\p{L}+/gu)||[];
  if(!all.length)return null;
  const hits=all.filter(w=>known(w.toLowerCase())).length,names=all.filter(isName).length;
  if(!hits)return null;
  if(hits+names<all.length){ // hay palabras que no son toki pona
    if(hits/all.length<.7)return null;
    return{t:all.map(w=>known(w.toLowerCase())?gl(w.toLowerCase()):w).join(" · "),literal:true};
  }
  try{
    let out="";
    for(let i=0;i<chunks.length;i+=2){
      const words=chunks[i].match(/\p{L}+/gu),sep=(chunks[i+1]||"").trim();
      if(!words)continue;
      let s=sentence(words,sep.includes("?"));
      if(!out||/[.!?…]\s*$/.test(out))s=s.replace(/\p{L}/u,c=>c.toUpperCase());
      if(s.endsWith("?"))out+=s+" ";
      else if(sep.includes("!"))out+="¡"+s.replace(/^¡|!$/g,"")+"! ";
      else out+=s+(sep||"")+" ";
    }
    return out.trim()?{t:out.trim(),literal:false}:null;
  }catch(e){return{t:all.map(w=>known(w.toLowerCase())?gl(w.toLowerCase()):w).join(" · "),literal:true}}
};
})();
