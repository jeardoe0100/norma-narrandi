// Finding books the built-in catalogue does not have, and describing books.
// iPhone app / own website: Open Library, plus Apple Books (through api/books.js) for what is new or not out yet. On claude.ai, where pages cannot call other sites: Claude with web search.
(function(){
const live=!!window.NN_NATIVE||!(window.claude&&window.claude.use);
const OL='https://openlibrary.org';
const MAP=[['High fantasy',/epic fantasy|high fantasy/],['Urban fantasy',/urban fantasy/],['Fantasy',/fantas/],['Space',/space opera|outer space|interplanetary|extraterrestrial/],['Science fiction',/science.?fiction|sci-fi/],['Dystopia',/dystopia|apocalyp/],['Time travel',/time travel/],['Detective',/detective/],['Mystery',/myster/],['Thriller',/thriller/],['Suspense',/suspense/],['Crime',/crime|murder/],['Horror',/horror|ghost/],['Vampires & shifters',/vampire|werewol|shapeshift/],['Paranormal',/paranormal|supernatural/],['Magic',/\bmagic\b|witch|wizard/],['Dragons',/dragon/],['Mythology',/mytholog|fairy tale|folklore/],['Magical realism',/magic(al)? realism/],['Adventure',/adventure/],['Erotica',/erotic/],['Historical romance',/historical romance|regency/],['Contemporary romance',/contemporary romance/],['Romance',/romance|love stories/],['New adult',/new adult/],['Historical fiction',/historical fiction|fiction, historical/],['Literary fiction',/literary/],['War',/\bwar\b|world war/],['Westerns',/western stories|westerns/],['Young adult',/young adult|teen/],['Middle grade',/middle grade/],["Children's",/children|juvenile/],['Coming of age',/coming of age|bildungs/],['Short stories',/short stories/],['Humor',/humor|humour/],['Poetry',/poetry/],['Plays',/drama\b|plays/],['Graphic novels',/graphic novel|comic/],['Manga',/manga/],['LGBTQ+',/lgbt|gay|lesbian|queer/],['Memoir',/memoir|autobiograph/],['Biography',/biograph/],['Technology',/comput|technology|engineering/],['Science',/\bscience\b(?! fiction)|physics|biology|astronomy/],['Psychology',/psycholog/],['Philosophy',/philosoph/],['Politics',/politic|sociolog/],['Religion',/religio|christian|theolog/],['Spirituality',/spiritual/],['Self-help',/self-help|self help|success/],['Business',/business|econom|management/],['Travel',/travel/],['Nature',/nature|animals|ecology/],['Art & music',/\bart\b|music|photograph/],['Cooking',/cook/],['Sports',/sport/],['History',/\bhistory\b/]];
function genres(subj){const o=[];for(const[g,r]of MAP){if(subj.some(s=>r.test(s.toLowerCase())))o.push(g)}return o.slice(0,7)}
const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('http '+r.status);return r.json()};
// Open Library keeps series as matching lists of names and places.
const list=x=>Array.isArray(x)?x:x===undefined||x===null?[]:[x];
const inSeries=d=>{const n=list(d.series_name),k=list(d.series_position);return n.map((x,i)=>({n:String(x),k:parseFloat(k[i])||0})).filter(x=>x.n)};
function fromOL(d){const se=inSeries(d)[0]||{n:'',k:0};return{id:'o'+d.key.split('/').pop(),ol:d.key,t:d.title,s:se.n,k:se.k,a:(d.author_name||['Unknown author']).slice(0,2).join(', '),y:d.first_publish_year||0,p:d.number_of_pages_median||0,avg:d.ratings_average?Math.round(d.ratings_average*100)/100:0,cnt:d.ratings_count||0,g:genres((d.subject||[]).slice(0,60)),cov:d.cover_i||0,src:'Open Library',core:-1}}
const F='key,title,author_name,first_publish_year,number_of_pages_median,ratings_average,ratings_count,subject,cover_i,series_name,series_position';
async function olSearch(q,n){const d=await get(OL+'/search.json?q='+encodeURIComponent(q)+'&fields='+F+'&limit='+(n||12));return(d.docs||[]).filter(x=>x.key&&x.title).map(fromOL)}
/* ---------- new and upcoming books ---------- */
const day=n=>{const d=new Date();d.setDate(d.getDate()+(n||0));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// Same book: same author and same title, not counting brackets or a tail like ": A Novel". Other subtitles count, or "Dune: House Atreides" would pass for "Dune".
const bare=t=>String(t||'').replace(/\s*\([^)]*\)\s*$/,'').replace(/:[^:]*\b(novel|novella|memoir|thriller|romance|romantasy|mystery|story|stories)\b[^:]*$/i,'');
const keyOf=(t,a)=>Series.fold(bare(t))+'|'+Series.fold(String(a||'').split(',')[0]).split(' ').pop();
const IMG=/^https:\/\/[\w.-]+\.mzstatic\.com\/[^\s"'<>]+$/;
// Everything here answers with an empty list when the store cannot be reached, so the app works as it did without it.
const inCat=(E,t,a)=>{const b=E&&E.match(t,a);return b&&keyOf(b.t,b.a)===keyOf(t,a)?b:null};
const store=async p=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch('/api/books?'+new URLSearchParams(p),{signal:c.signal});if(!r.ok)throw 0;const j=await r.json();return(Array.isArray(j.books)?j.books:[]).filter(x=>x&&x.ap&&x.t&&x.a)}catch(e){return[]}finally{clearTimeout(t)}};
// The store dates the ebook, so its date only counts for books that really are new.
const news=x=>({...(x.out>=day(-400)?{out:x.out}:{}),...(IMG.test(x.img||'')?{img:x.img}:{}),ap:x.ap,d:str(x.d,1500)});
function fromStore(x){const l=(window.LATER||[]).find(r=>keyOf(r[2],r[5]||r[3])===keyOf(x.t,x.a)),g=genres(x.g||[]),b=l&&Series.stub?Series.stub(l,g):{id:'i'+x.ap,t:x.t,s:x.s||'',k:x.k||0,a:x.a,y:int((x.out||'').slice(0,4)),p:0,avg:0,cnt:0,g,src:'Apple Books',core:-1};return{...b,...news(x)}}
// One list from both places. A book the catalogue or Open Library has keeps its record and id, and only gains what it was missing.
function merge(ol,ap,E,q){const by=new Map();for(const x of ap){const k=keyOf(x.t,x.a);if(!by.has(k))by.set(k,x)}const used=new Set(),one=new Map();
  // Open Library often has one book several times. Keep the first, with whatever the others know.
  for(const b of ol){const k=keyOf(b.t,b.a),f=one.get(k);if(!f)one.set(k,{...b});else{if(!f.cov&&b.cov)f.cov=b.cov;if(!f.p&&b.p)f.p=b.p;if(!f.g.length)f.g=b.g}}
  const o=[...one.values()].map(b=>{const k=keyOf(b.t,b.a),x=by.get(k);if(!x)return b;used.add(k);return{...b,...news(x),g:b.g.length?b.g:genres(x.g||[])}});
  for(const[k,x]of by)if(!used.has(k)&&!Series.SET.test(x.t)){const hit=inCat(E,x.t,x.a);o.push(hit?{...hit,...news(x)}:fromStore(x))}
  const f=Series.fold(q||''),top=b=>f&&Series.fold(b.t).startsWith(f)?0:1;return o.map((b,i)=>[top(b),i,b]).sort((p,r)=>p[0]-r[0]||p[1]-r[1]).map(x=>x[2])}
const same=async b=>{const k=keyOf(b.t,b.a),l=await store({q:b.t.split(/[:(]/)[0].trim()+' '+b.a.split(',')[0]});return l.find(x=>keyOf(x.t,x.a)===k)||null};
let smp;const sample=()=>smp||(smp=window.claude.use('sample').catch(()=>null));
const str=(x,n)=>typeof x==='string'?x.slice(0,n||200):'';
const int=x=>{const n=parseInt(x,10);return n>0&&n<1e5?n:0};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
function fromClaude(x,E){if(!x||!str(x.title)||!str(x.author))return null;const hit=E.match(x.title,x.author);const extra={why:str(x.why,260)};if(hit)return{...hit,...extra};
  const sim=(Array.isArray(x.similar)?x.similar:[]).map(s=>E.match(str(s&&s.title),str(s&&s.author))).filter(Boolean).map(b=>b.id).slice(0,6);
  return{id:'c'+hash(E.key({t:x.title,a:x.author})),t:str(x.title),s:str(x.series),k:Number(x.number)||0,a:str(x.author),y:int(x.year),p:int(x.pages),avg:0,cnt:0,g:(Array.isArray(x.genres)?x.genres:[]).filter(g=>window.GENRES.includes(g)).slice(0,7),sim,src:'Found on the web by Claude',core:-1,...extra}}
const SHAPE=()=>'Each item: {"title","author","series" (name or ""),"number" (place in series or 0),"year" (first published, number),"pages" (number, 0 if unsure),"genres" (3-6, only from this list: '+window.GENRES.join(', ')+'),"similar" (4-6 well-known books published before 2017 that readers of this one also love, as {"title","author"}),"why"}.';
async function ask(prompt){const s=await sample();if(!s)throw{code:'not_granted'};let web=false;try{web=!!(await s.limits()).webSearch}catch(e){}return s.json(prompt,web?{webSearch:true}:{})}
const arr=v=>Array.isArray(v)?v:v&&Array.isArray(v.books)?v.books:[];
window.Lookup={live,genres,IMG,keyOf,
  // What these authors have out in the last half year or coming up, soonest first. Only the authors' names are sent.
  async upcoming(names,E){if(!live)return[];const out=[],todo=names.slice();const run=async()=>{while(todo.length){const a=todo.shift(),k=Series.akey(a);for(const x of await store({author:a}))if(x.a.split(',').some(y=>Series.akey(y)===k)&&x.out>=day(-180)&&!Series.SET.test(x.t)){const hit=inCat(E,x.t,x.a);if(hit&&hit.y&&hit.y<new Date().getFullYear()-1)continue;out.push(hit?{...hit,...news(x)}:fromStore(x))}}};
    await Promise.all([run(),run()]);const seen=new Set();return out.filter(b=>{const k=keyOf(b.t,b.a);return!seen.has(k)&&seen.add(k)}).sort((p,q)=>p.out<q.out?-1:1)},
  // Release date, cover and page count for a book that is missing them. For showing only: it never changes a saved book.
  async info(b){if(!live)return{};const o={};const soon=!b.out&&(!b.y||b.y>=new Date().getFullYear())&&b.core===-1;const[x,p]=await Promise.all([soon&&!b.ap?same(b):null,!b.p?olSearch(b.t.split(/[:(]/)[0]+' '+b.a.split(',')[0],3).catch(()=>[]):[]]);
    if(x){const n=news(x);if(n.out)o.out=n.out;if(n.img)o.img=n.img;o.ap=n.ap}const h=p.find(y=>keyOf(y.t,y.a)===keyOf(b.t,b.a));if(h&&h.p)o.p=h.p;return o},
  canAsk:async()=>live||!!(await sample()),
  async search(q,E){
    if(live){const[ol,ap]=await Promise.all([olSearch(q).then(l=>({l}),e=>({l:[],e})),store({q})]);if(ol.e&&!ap.length)throw ol.e;return merge(ol.l,ap,E,q)}
    const v=await ask('Find the real published book or books that match this search: '+JSON.stringify(q)+'. It may be recent, so check the web. Return only JSON: an array of up to 5 books, best match first, or [] if nothing real matches. Never invent a book. '+SHAPE()+' Leave "why" as "".');
    return arr(v).map(x=>fromClaude(x,E)).filter(Boolean)},
  // The rest of a series, for books newer than the catalogue. Only books that Open Library itself files under this series and numbers.
  async series(name,author){if(!live)return[];const q='series_name:'+JSON.stringify(name.replace(/["\\]/g,''))+' AND author_name:'+JSON.stringify(author.replace(/["\\]/g,''));
    const d=await get(OL+'/search.json?q='+encodeURIComponent(q)+'&fields='+F+'&limit=60'),key=Series.norm(name);
    return(d.docs||[]).filter(x=>x.key&&x.title).map(x=>{const s=inSeries(x).find(y=>Series.norm(y.n)===key);return s&&s.k>0?{k:s.k,b:{...fromOL(x),s:s.n,k:s.k}}:null}).filter(Boolean)},
  // Other books by an author. Open Library holds many stray records, so a book needs some readers, or a cover if it is recent.
  async author(name){if(!live)return[];const d=await get(OL+'/search.json?q='+encodeURIComponent('author_name:'+JSON.stringify(name.replace(/["\\]/g,''))+' AND language:eng')+'&fields='+F+'&limit=100'),k=Series.akey(name),y=new Date().getFullYear()-7;
    return(d.docs||[]).filter(x=>x.key&&x.title&&(x.author_name||[]).some(a=>Series.akey(a)===k)&&!Series.SET.test(x.title)&&((x.ratings_count||0)>=5||x.first_publish_year>=y&&x.cover_i)).map(fromOL)},
  // A scanned barcode. The catalogue's own copy wins, so its ratings, genres and suggestions come along.
  async isbn(n,E){const d=await get(OL+'/search.json?isbn='+encodeURIComponent(n)+'&fields='+F+'&limit=3'),x=(d.docs||[]).find(x=>x.key&&x.title);if(!x){const y=(await store({isbn:n}))[0];return y?inCat(E,y.t,y.a)||fromStore(y):null}const b=fromOL(x);return E.match(b.t,b.a)||b},
  async cover(b){let d,bad;try{d=await get(OL+'/search.json?title='+encodeURIComponent(b.t.split(/[:(]/)[0].trim())+'&author='+encodeURIComponent(b.a.split(',')[0])+'&fields=key,cover_i&limit=5')}catch(e){bad=e}const x=d&&(d.docs||[]).find(x=>x.cover_i);if(x)return x.cover_i;if(b.y>=2018){const y=await same(b);if(y&&IMG.test(y.img||''))return y.img}if(bad)throw bad;return 0},
  async about(b){
    if(live){const shop=async()=>{const x=await same(b);return x&&x.d?{text:str(x.d,1500),from:'Apple Books'}:null};if(b.ap){const x=await shop();if(x)return x}const own=await(async()=>{let key=b.ol;if(!key){const r=await olSearch(b.t+' '+b.a.split(',')[0],3);if(!r[0])return{text:''};key=r[0].ol;b={...b,cov:r[0].cov}}
      const d=await get(OL+key+'.json');const x=d.description;return{text:str(typeof x==='string'?x:x&&x.value,1500),cov:b.cov||0,from:'Open Library'}})().catch(e=>({e}));if(own.text)return own;const x=b.ap?null:await shop();if(x)return x;if(own.e)throw own.e;return own}
    const s=await sample();if(!s)throw{code:'not_granted'};
    const r=await s('In 60 to 90 words, describe the premise, tone and setting of the book '+JSON.stringify(b.t)+' by '+b.a+(b.y?' ('+b.y+')':'')+' in your own words, with no spoilers past the opening chapters and no quotes. Plain text, one paragraph. If you do not know this book, reply only: UNKNOWN',{modelTier:'quick'});
    const t=r.text.trim();return{text:/^UNKNOWN/.test(t)?'':t,from:'Written by Claude'}},
  async fresh(ctx,E){
    const year=new Date().getFullYear();
    if(live){const out=[];for(const g of ctx.genres.slice(0,3)){try{const d=await get(OL+'/search.json?q='+encodeURIComponent('subject:"'+g.toLowerCase()+'" AND first_publish_year:['+(year-5)+' TO '+year+'] AND language:eng')+'&sort=rating&fields='+F+'&limit=25');out.push(...(d.docs||[]).map(fromOL))}catch(e){}}
      if(!out.length)throw{code:'empty'};const seen=new Set();return out.filter(b=>!seen.has(b.id)&&seen.add(b.id)).map(b=>E.match(b.t,b.a)||b)}
    const v=await ask('You are choosing books for one reader. Suggest 8 real, published books first released between 2018 and '+year+' that fit this reader. Check the web that each exists. Their taste, as data:\n'+JSON.stringify(ctx.taste)+'\nRespect "avoid" strictly. Do not suggest anything in "have". Vary the authors. No sequels unless they have read the earlier book. Return only a JSON array of 8. '+SHAPE()+' "why": one sentence, under 25 words, tying the book to specific books or categories this reader scored.');
    return arr(v).map(x=>fromClaude(x,E)).filter(Boolean)}};
})();
