// New and upcoming books, from Apple's public store search (no key needed). The phone asks this instead of Apple because Apple does not
// promise that web pages can call it, and because Vercel can then keep each answer for everyone: Apple allows about 20 searches a minute.
// Only a search, an author's name or an ISBN ever comes in here. Nothing is stored, and nothing about the reader is sent on.
const JUNK=/^(summary|study guide|analysis|workbook|trivia|sidekick|conversation starters|quicklet|notes on|a guide to|guide to|insights on|extended summary)\b|\b(summary (of|and|&)|study guide|summari[sz]ed|unofficial|chapter sampler|free preview|sneak peek)\b/i;
const text=(s,n)=>String(s??'').replace(/[\u0000-\u001f"\\]/g,' ').trim().slice(0,n);
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',mdash:'\u2014',ndash:'\u2013',rsquo:'\u2019',lsquo:'\u2018',ldquo:'\u201c',rdquo:'\u201d',hellip:'\u2026'};
const plain=h=>String(h||'').replace(/<br\s*\/?>|<\/p>|<\/div>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&#(x?)([0-9a-f]+);/gi,(m,x,n)=>{const c=parseInt(n,x?16:10);return c>31&&c<0x110000?String.fromCodePoint(c):' '}).replace(/&(\w+);/g,(m,n)=>ENT[n]??m).replace(/[ \t]+/g,' ').replace(/ ?\n[ \n]*/g,'\n\n').trim();
// "Onyx Storm (The Empyrean, Book 3)" carries its series in the title.
function split(t){const m=t.match(/^(.*?)\s*\((.+?),?\s*(?:#|book |bk\.? |vol(?:ume)?\.? |no\.? )(\d+(?:\.\d+)?)\)\s*$/i);return m&&m[1]?{t:m[1],s:m[2].trim(),k:+m[3]}:{t,s:'',k:0}}
function book(r){if(!r||r.kind!=='ebook'||!r.trackId||!r.trackName||!r.artistName)return null;const x=split(String(r.trackName).trim());if(JUNK.test(x.t))return null;
  const out=/^\d{4}-\d\d-\d\d/.test(r.releaseDate||'')?r.releaseDate.slice(0,10):'',img=/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(r.artworkUrl100||'')?r.artworkUrl100.replace(/\/\d+x\d+(bb|w)?([^/]*)$/,'/400x600bb$2'):'';
  let g=(Array.isArray(r.genres)?r.genres:[]).filter(y=>typeof y==='string'&&y!=='Books');if(g.length>1)g=g.filter(y=>y!=='Sci-Fi & Fantasy'&&y!=='Fiction & Literature');
  return{ap:r.trackId,t:x.t.slice(0,200),s:x.s.slice(0,120),k:x.k,a:String(r.artistName).split(/\s*(?:&|,| and )\s*/).slice(0,2).join(', ').slice(0,120),out,g:g.slice(0,8),img,d:plain(r.description).slice(0,1500)}}
// The US store also sells translations. English blurbs are full of these little words; others are not.
const SMALL=new Set('the and of to is with for her his she he that from this an are when who by it they has as'.split(' '));
function english(b){if(/[^\u0000-\u024f\u2000-\u206f]/.test(b.t)||/\b(utg\u00e5va|edici\u00f3n|\u00e9dition|ausgabe|edizione|tome|band|tom) ?\d*\b/i.test(b.t))return false;const w=b.d.toLowerCase().match(/\p{L}+/gu)||[];return w.length<12||w.filter(x=>SMALL.has(x)).length/w.length>.14}
module.exports=async(req,res)=>{const send=(c,o,keep)=>{res.statusCode=c;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control',keep?'public, max-age=3600, s-maxage=43200, stale-while-revalidate=604800':'no-store');res.end(JSON.stringify(o))};
  if(req.method!=='GET')return send(405,{error:'GET only'});
  const p=new URL(req.url,'http://x').searchParams,q=text(p.get('q'),120),a=text(p.get('author'),80),n=String(p.get('isbn')||'').replace(/[^\dX]/gi,'').slice(0,13);
  const u=n.length>=10?'https://itunes.apple.com/lookup?isbn='+n:'https://itunes.apple.com/search?'+new URLSearchParams({term:a||q,country:'US',media:'ebook',entity:'ebook',...(a?{attribute:'authorTerm'}:{}),limit:a?'200':'25'});
  if(n.length<10&&(a||q).length<2)return send(400,{error:'Nothing to look for'});
  try{const r=await fetch(u,{signal:AbortSignal.timeout(7000),headers:{Accept:'application/json'}});if(!r.ok)throw new Error('store '+r.status);const j=await r.json();let l=(j.results||[]).map(book).filter(Boolean);
    if(q&&!a){const f=q.toLowerCase();l=l.filter(b=>english(b)||b.t.toLowerCase().startsWith(f))}
    // An author's list is only used for what is new, so leave the backlist out of the answer.
    if(a){const from=new Date(Date.now()-365*864e5).toISOString().slice(0,10);l=l.filter(b=>b.out>=from&&english(b))}
    return send(200,{books:l},true)}catch(e){console.error('books',e.message);return send(502,{error:'The book store did not answer.'})}};
module.exports.book=book;module.exports.english=english;
