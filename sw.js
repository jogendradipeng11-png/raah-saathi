// ऐप फ़ाइलें और छोटा पहचान-मॉडल पहली बार के बाद फोन में सेव हो जाते हैं (ऑफ़लाइन चलता है)।
// बड़े AI मॉडल (huggingface आदि) यहाँ सेव नहीं होते; WebLLM उन्हें अपनी कैश में रखता है।
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||/generativelanguage|huggingface|hf\.co|githubusercontent/.test(u.hostname))return;
  const same=u.origin===location.origin;
  e.respondWith(caches.open('rs5').then(async c=>{
    const m=await c.match(e.request);
    if(!same&&m)return m;
    try{const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}
    catch(err){return m||Response.error()}
  }));
});
