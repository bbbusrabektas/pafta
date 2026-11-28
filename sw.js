// Pafta çevrimdışı önbellek. Uygulamayı güncellediğinde SURUM'ü değiştir.
const SURUM='pafta-v7';
const DOSYALAR=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SURUM).then(c=>c.addAll(DOSYALAR)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SURUM).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(/goatcounter|zgo\.at/.test(e.request.url))return; // istatistik isteklerini önbelleğe alma
  if(e.request.mode==='navigate'){
    // Önce cihazdaki kopyayı hemen aç (internet olmasa da), arkada yeni sürümü indir.
    e.respondWith(caches.open(SURUM).then(async c=>{
      const kayit=await c.match('./index.html');
      const ag=fetch(e.request).then(r=>{if(r.ok)c.put('./index.html',r.clone());return r}).catch(()=>null);
      if(kayit){e.waitUntil(ag);return kayit}
      return (await ag)||new Response('<h1>Pafta</h1><p>İlk açılış için bir kez internete bağlan.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
    }));return}
  // Diğer dosyalar ve yazı tipi: önce önbellek, yoksa internetten alıp sakla.
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(SURUM).then(x=>x.put(e.request,c))}return r}).catch(()=>new Response('',{status:504}))));
});
