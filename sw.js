// Made by tools/build.js. Keeps the app working offline; a new V makes phones fetch the new files.
const V="nn-5b58eeb6d3",FILES=["./","index.html","app.js","engine.js","store.js","lookup.js","rubric.js","genres.js","vendor/react.js","vendor/react-dom.js","books.json","more.json","factors.json","covers.json","manifest.webmanifest","icon-180.png","icon-192.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
