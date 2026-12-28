// Red primero para los archivos propios (siempre la última versión); la copia guardada se usa sin conexión.
const CACHE="jan-sona-v5";
const CORE=["./","index.html","supabase.js","traductor.js","avisos.js","manifest.json","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/favicon-48.png","icons/icon.svg","icons/maskable-512.png"];
const EXTRA=["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js","https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})));
  await Promise.allSettled(EXTRA.map(u=>c.add(new Request(u,{mode:"cors"}))));
  await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith("jan-sona-")&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
// Al tocar un aviso del sistema, vuelve a la app y abre la sección correspondiente.
self.addEventListener("notificationclick",e=>{
  e.notification.close();const go=e.notification.data||{};
  e.waitUntil((async()=>{
    const [w]=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(w){await w.focus();w.postMessage({aviso:go})}else await self.clients.openWindow("./#aviso="+encodeURIComponent(go.kind+":"+go.from));
  })());
});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const own=u.origin===location.origin;
  // Nunca se guardan las respuestas de Supabase ni de otros servicios.
  if(!own&&!["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.mode==="navigate"?"index.html":r;
    if(!own){const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==="opaque")await c.put(r,res.clone());return res}
    try{
      const res=await fetch(r.url,{cache:"no-cache",credentials:"same-origin",signal:AbortSignal.timeout?.(8000)});
      if(res.ok&&!res.redirected&&(r.mode!=="navigate"||u.pathname==="/"||u.pathname.endsWith("index.html")))await c.put(key,res.clone());
      return res;
    }catch(err){const hit=await c.match(key,{ignoreSearch:true});if(hit)return hit;throw err}
  })());
});
