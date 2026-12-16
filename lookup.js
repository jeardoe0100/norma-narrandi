// Finding books the built-in catalogue does not have, and describing books.
// iPhone app / own website: Open Library, live. On claude.ai, where pages cannot call other sites: Claude with web search.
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
window.Lookup={live,genres,
  canAsk:async()=>live||!!(await sample()),
  async search(q,E){
    if(live)return olSearch(q);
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
  async isbn(n,E){const d=await get(OL+'/search.json?isbn='+encodeURIComponent(n)+'&fields='+F+'&limit=3'),x=(d.docs||[]).find(x=>x.key&&x.title);if(!x)return null;const b=fromOL(x);return E.match(b.t,b.a)||b},
  async cover(b){const d=await get(OL+'/search.json?title='+encodeURIComponent(b.t.split(/[:(]/)[0].trim())+'&author='+encodeURIComponent(b.a.split(',')[0])+'&fields=key,cover_i&limit=5');const x=(d.docs||[]).find(x=>x.cover_i);return x?x.cover_i:0},
  async about(b){
    if(live){let key=b.ol;if(!key){const r=await olSearch(b.t+' '+b.a.split(',')[0],3);if(!r[0])return{text:''};key=r[0].ol;b={...b,cov:r[0].cov}}
      const d=await get(OL+key+'.json');const x=d.description;return{text:str(typeof x==='string'?x:x&&x.value,1500),cov:b.cov||0,from:'Open Library'}}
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
