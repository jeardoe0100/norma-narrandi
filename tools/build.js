// Run after any change: node tools/build.js
// Compiles src/app.jsx and stamps sw.js with a new version, which is what tells phones to update.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..'),p=f=>path.join(R,f);
try{require('child_process').execSync('npx --yes esbuild@0.25.0 src/app.jsx --jsx=transform --charset=utf8 --outfile=app.js',{cwd:R,stdio:'inherit'})}catch(e){process.exit(1)}
const FILES=['index.html','app.js','engine.js','store.js','lookup.js','rubric.js','genres.js','fun.js','guide.js','quiz.js','social.js','cloud.js','later.js','series.js','orders.js','fonts/caprasimo.woff2','fonts/caprasimo-ext.woff2','fonts/figtree.woff2','fonts/figtree-ext.woff2','vendor/react.js','vendor/react-dom.js','books.json','more.json','factors.json','covers.json','manifest.webmanifest','icon-180.png','icon-192.png'];
const h=crypto.createHash('sha256');for(const f of FILES)h.update(fs.readFileSync(p(f)));const v='nn-'+h.digest('hex').slice(0,10);
fs.writeFileSync(p('sw.js'),`// Made by tools/build.js. Keeps the app working offline; a new V makes phones fetch the new files.
const V=${JSON.stringify(v)},FILES=${JSON.stringify(['./',...FILES])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);console.log('version',v);
