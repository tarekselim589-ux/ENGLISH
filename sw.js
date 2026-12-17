/* English: network first, the saved copy only when there is no internet.
   Each address is kept under its own name, so no page ever replaces another. */
const C="english-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("english-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url),scope=new URL(self.registration.scope);
  const own=u.origin===scope.origin&&u.pathname.startsWith(scope.pathname);
  const fb=u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/");
  if(!own&&!fb)return;
  e.respondWith(fetch(r).then(res=>{
    if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:own}).then(m=>m||(r.mode==="navigate"?caches.match(scope.href):undefined)).then(m=>m||Response.error())));
});
