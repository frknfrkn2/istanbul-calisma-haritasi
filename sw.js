const AD='calisma-db455f3ecb',DOSYA=["./", "stil.css", "leaflet.js", "uygulama.js", "veri.json", "ag.json", "altlik.json", "manifest.webmanifest", "overpass-latin.woff2", "overpass-latin-ext.woff2", "apple-touch-icon.png", "ikon-192.png", "favicon.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(a=>a.startsWith('calisma-')&&a!==AD&&a!=='calisma-karo').map(a=>caches.delete(a)))).then(()=>self.clients.claim())));
const sureli=(p,ms)=>new Promise((o,r)=>{const t=setTimeout(()=>r(Error('sure')),ms);p.then(v=>{clearTimeout(t);o(v)},r)});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const kok=e.request.mode==='navigate',veri=u.pathname.endsWith('/veri.json');
  if(kok||veri){const an=kok?'./':'veri.json';e.respondWith(sureli(fetch(e.request),4000).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(an,k)))}return r}).catch(()=>caches.match(an).then(r=>r||Response.error())));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
