// Pehli baar internet se load hone ke baad model bhi phone me save ho jata hai.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.includes('generativelanguage'))return;
  const same=u.origin===location.origin;
  e.respondWith(caches.open('rs1').then(async c=>{
    const m=await c.match(e.request);
    if(!same&&m)return m;
    try{const r=await fetch(e.request);c.put(e.request,r.clone());return r}
    catch(err){return m||Response.error()}
  }));
});
