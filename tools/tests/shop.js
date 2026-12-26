// api/books.js: what it makes of Apple's answers. Apple is faked here.
const assert=require('assert'),api=require('/home/claude/norma-narrandi/api/books.js');
const R=x=>({kind:'ebook',trackId:6760126699,trackName:'A Court of Forgotten Melody',artistName:'Sarah J. Maas',releaseDate:'2027-01-12T08:00:00Z',genres:['Romance','Books','Sci-Fi & Fantasy'],artworkUrl100:'https://is1-ssl.mzstatic.com/image/thumb/Publication/v4/a/b.jpg/100x100bb.jpg',description:'<b>One</b> &amp; two<br />three &#8212; four',...x});
let asked,reply;global.fetch=async u=>{asked=u;return reply};const ok=l=>({ok:true,json:async()=>({resultCount:l.length,results:l})});
const call=(url,method='GET')=>new Promise(r=>{const h={},s={setHeader:(k,v)=>h[k]=v,end:b=>r({code:s.statusCode,h,b:JSON.parse(b)})};api({method,url},s)});
(async()=>{reply=ok([R(),R({trackId:2,trackName:'Summary of Fourth Wing'}),R({trackId:3,trackName:'Onyx Storm (The Empyrean, Book 3)',artistName:'Rebecca Yarros & Someone Else',artworkUrl100:'https://evil.example/x.jpg'}),{kind:'song'},null]);
let r=await call('/api/books?q=court%20melody');assert.equal(r.code,200);assert.equal(r.b.books.length,2);const[a,b]=r.b.books;
assert.equal(a.out,'2027-01-12');assert.equal(a.d,'One & two\n\nthree \u2014 four');assert.match(a.img,/400x600bb\.jpg$/);assert.deepEqual(a.g,['Romance']);assert.match(asked,/entity=ebook/);assert.match(r.h['Cache-Control'],/s-maxage/);
assert.deepEqual([b.t,b.s,b.k,b.a,b.img],['Onyx Storm','The Empyrean',3,'Rebecca Yarros, Someone Else','']);
reply=ok([R(),R({trackId:9,releaseDate:'2015-01-01T00:00:00Z'})]);r=await call('/api/books?author=Sarah%20J.%20Maas');assert.equal(r.b.books.length,1);assert.match(asked,/authorTerm/);
await call('/api/books?isbn=978-0-7653-2361-3');assert.equal(asked,'https://itunes.apple.com/lookup?isbn=9780765323613');
assert.equal((await call('/api/books?q=')).code,400);assert.equal((await call('/api/books?q=dune','POST')).code,405);
console.error=()=>{};reply={ok:false,status:403};r=await call('/api/books?q=dune');assert.equal(r.code,502);assert.equal(r.h['Cache-Control'],'no-store');console.log('shop ok')})();
