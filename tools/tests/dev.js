// Upstash-style REST in front of a real Redis, plus the site and its api folder
const http=require('http'),fs=require('fs'),path=require('path'),{createClient}=require('redis');const R='/home/claude/norma-narrandi';
(async()=>{const c=createClient({url:'redis://127.0.0.1:6399'});await c.connect();
http.createServer(async(q,s)=>{let b='';for await(const x of q)b+=x;if(q.headers.authorization!=='Bearer tk'){s.statusCode=401;return s.end()}const o=[];for(const cmd of JSON.parse(b)){try{let r=await c.sendCommand(cmd.map(String));o.push({result:r})}catch(e){o.push({error:e.message})}}s.end(JSON.stringify(o))}).listen(8201);
if(!process.env.OFF){process.env.KV_REST_API_URL='http://127.0.0.1:8201';process.env.KV_REST_API_TOKEN='tk'}
const api=require(R+'/api/nn.js'),shop=require(R+'/api/books.js'),T={html:'text/html',js:'text/javascript',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/api/nn')return api(q,s);if(u==='/api/books')return shop(q,s);const f=path.join(R,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('Content-Type',T[f.split('.').pop()]||'text/plain');s.end(d)})}).listen(+process.env.PORT||8123);console.log('up')})();
