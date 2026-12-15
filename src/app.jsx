// Source for app.js. Rebuild: esbuild src/app.jsx --jsx=transform --outfile=app.js
(function(){
const {useState,useEffect,useMemo,useRef,useCallback,createContext,useContext,memo}=React;
const CATS=Engine.CATS,{total,avgOf,rated}=Engine,GENRES=window.GENRES;
const Ctx=createContext(null),use=()=>useContext(Ctx);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nice=s=>{if(!s)return'';const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
const many=(n,w)=>n+' '+w+(n===1?'':'s');
const big=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'k':String(n);
const band=t=>BANDS.find(b=>t>=b[0])[1];
const STATUS=[['want','To read'],['reading','Reading'],['read','Read'],['dnf','Stopped']];
const SNAME=Object.fromEntries(STATUS);
const KEEP=['id','gid','t','s','k','a','y','p','avg','cnt','g','x','sim','cov','ol','src'];
const slim=b=>{const o={};for(const k of KEEP)if(b[k]!==undefined&&b[k]!==''&&b[k]!==false)o[k]=b[k];o.g=b.g||[];o.a=b.a||'Unknown author';return o};
const score=b=>rated(b.r)?total(b.r):b.quick?b.quick*10:0;
const DEFAULT_PREFS={genres:{Erotica:'less'},weights:{}};

/* ---------- small pieces ---------- */
const CLOTH=[[/Romance|Erotica|Chick/,'#7d3146'],[/Horror|Vampire|Dark/,'#3d1d22'],[/Science fiction|Space|Dystopia|Time/,'#1d4a60'],[/Mystery|Detective|Crime|Thriller|Suspense/,'#33374f'],[/fantasy|Magic|Dragon|Myth/i,'#54306a'],[/Classics|Literary|Plays|Poetry/,'#6d3f22'],[/Historical|War|History|Western/,'#6a5227'],[/Children|Middle|Humor|Graphic|Manga/,'#a0502c'],[/Nonfiction|Science|Biography|Memoir|Psych|Phil|Business|Self|Tech/,'#2c5f63']];
// Each book's cloth sits a little either side of its genre colour, so a shelf of one genre still looks like separate books.
const tint=(hex,t)=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),a=(h%7-3)*7,l=1+((h>>4)%5-2)*.09;return'rgb('+[v[0]+a,v[1],v[2]-a].map(x=>Math.max(0,Math.min(255,Math.round(x*l)))).join(' ')+')'};
const cloth=b=>{for(const g of(b.g||[]))for(const[r,c]of CLOTH)if(r.test(g))return tint(c,b.t);return tint('#5a4a3a',b.t)};
// Covers, in order: Open Library's own cover number, the address that came with the book data, then an Open Library search by title and author.
const Covers=(()=>{const subs=new Set(),KEY='nn-covers-v1';let map=null,found={},chain=Promise.resolve(),asked={},good=0,miss=0;try{found=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  const tell=()=>subs.forEach(f=>f());
  const live=Lookup.live,ol=n=>'https://covers.openlibrary.org/b/id/'+n+'-M.jpg';
  return{live,load(m){map=m||{};tell()},sub(f){subs.add(f);return()=>subs.delete(f)},ready:()=>!!map,
    list(b){if(!live)return[];const o=[];if(b.cov)o.push(ol(b.cov));const c=map&&b.gid&&map[b.gid];if(c&&!(miss>=8&&!good)){const[t,i]=c.split('/');o.push('https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/'+t+'l/'+(i||b.gid)+'.jpg')}if(found[b.id])o.push(ol(found[b.id]));return o},
    mark(u,ok){if(/gr-assets/.test(u))ok?good++:miss++},
    // One search at a time, spaced out, and each answer is remembered.
    find(b){if(!live||asked[b.id]||found[b.id]!==undefined||(b.ol&&!b.cov))return;asked[b.id]=1;chain=chain.then(async()=>{try{const n=await Lookup.cover(b);found[b.id]=n;try{localStorage.setItem(KEY,JSON.stringify(found))}catch(e){}if(n)tell()}catch(e){}await new Promise(r=>setTimeout(r,350))})}}})();
const Cover=memo(function Cover({b}){const[,tick]=useState(0),[bad,setBad]=useState([]),box=useRef();useEffect(()=>Covers.sub(()=>tick(x=>x+1)),[]);
  const src=Covers.list(b).find(u=>!bad.includes(u)),need=Covers.live&&Covers.ready()&&!src;
  useEffect(()=>{if(!need||!box.current)return;const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();Covers.find(b)}},{rootMargin:'300px'});io.observe(box.current);return()=>io.disconnect()},[need,b.id]);
  const fail=()=>{Covers.mark(src,false);setBad(x=>[...x,src])};
  return <span className="cv" ref={box} style={{'--c':cloth(b)}}><b>{b.t}</b><i>{b.a.split(',')[0]}</i>{src&&<img key={src} src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={fail} onLoad={e=>e.target.naturalWidth<40?fail():Covers.mark(src,true)}/>}</span>});
const Top=({title,right})=><header className="top"><p className="brand">Norma Narrandi</p><div className="row sp"><h1>{title}</h1>{right}</div></header>;
const Bar=({name,v,max=5,show})=><div className="bar"><span>{name}</span><u><i style={{width:Math.max(0,v/max*100)+'%'}}/></u><b>{show??v.toFixed(1)}</b></div>;
const Seg=({opts,value,onPick,label})=><div className="seg" role="group" aria-label={label}>{opts.map(([v,n])=><button key={v} aria-pressed={value===v} onClick={()=>onPick(v)}>{n}</button>)}</div>;
function Sheet({title,onClose,children}){const r=useRef();
  useEffect(()=>{const old=document.activeElement;r.current.focus();const k=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}};const n=r.current;n.addEventListener('keydown',k);return()=>{n.removeEventListener('keydown',k);old&&old.focus&&old.focus({preventScroll:true})}},[]);
  return <div className="veil" onClick={e=>e.target===e.currentTarget&&onClose()}><section className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={r}><div className="shead"><b className="gold">{title}</b><button className="btn" onClick={onClose}>Done</button></div><div className="sbody">{children}</div></section></div>}
const meta=b=>[b.s&&(b.s+(b.k?' #'+b.k:'')),b.y?(b.y<0?-b.y+' BC':b.y):'',b.p&&b.p+' pages'].filter(Boolean).join(' · ');

/* ---------- rating ---------- */
function Rate({b}){const{saveRating,rubric}=use();const r=b.r||{},n=rated(r),t=total(r);const[open,setOpen]=useState(null);
  return <section><div className="tot"><div><h2>Your rating</h2><p className="sm soft">{n===0?'Tap 1 to 5. The meaning appears as you choose.':n<10?n+' of 10 rated'+(n>=3?', scaled to 50':''):band(t)}</p></div><div className="big">{t||'–'}<small> / 50</small></div></div>
    {rubric.map(c=>{const v=r[c.id];return <div className="cat" key={c.id}><div className="row sp" style={{flexWrap:'nowrap'}}><h3>{c.name}</h3><button className="link sm" aria-expanded={open===c.id} onClick={()=>setOpen(open===c.id?null:c.id)}>{open===c.id?'Hide levels':'See levels'}</button></div>
      <div className="five" role="radiogroup" aria-label={c.name}>{[1,2,3,4,5].map(i=><button key={i} role="radio" aria-checked={v===i} aria-label={i+': '+c.levels[i-1]} className={v>i?'on':''} onClick={()=>saveRating(b,c.id,v===i?null:i)}>{i}</button>)}</div>
      {open===c.id?<div className="lv">{c.levels.map((l,i)=><React.Fragment key={i}><b>{i+1}</b><span>{l}</span></React.Fragment>)}</div>:<p className={v?'':'soft it'}>{v?c.levels[v-1]:c.ask}</p>}</div>})}
    {n>0&&n<10&&<p className="sm soft" style={{marginTop:12}}>Leave a category blank if it doesn't apply, such as tropes in a history book. Tap a number again to clear it.</p>}</section>}

/* ---------- one book ---------- */
function BookSheet({b0}){const{lib,eng,prefs,signals,put,patch,remove,close,open,P,say,feedback}=use();const b=lib[b0.id]?{...b0,...lib[b0.id]}:b0,mine=!!lib[b0.id];
  const[about,setAbout]=useState(b.about?{text:b.about,from:b.aboutFrom}:null),[busy,setBusy]=useState(false),[err,setErr]=useState('');const[can,setCan]=useState(false);
  const top=useRef();useEffect(()=>{top.current&&top.current.scrollIntoView({block:'end'});Lookup.canAsk().then(setCan)},[b0.id]);
  const pred=useMemo(()=>rated(b.r)>=3?null:eng.predict(P,b),[P,b.id,rated(b.r)>=3]);
  const like=useMemo(()=>eng.similar(b,10,x=>!lib[x.id]&&!(x.k>1)),[b.id]);
  const doAbout=async()=>{setBusy(true);setErr('');try{const r=await Lookup.about(b);setAbout(r);if(mine&&r.text)patch(b,{about:r.text,aboutFrom:r.from,...(r.cov?{cov:r.cov}:{})})}catch(e){setErr(e.code==='rate_limited'?'Too many requests right now. Try again in a minute.':'Could not get a description. Try again.')}setBusy(false)};
  const set=s=>{if(b.status===s)return;const x={status:s};if(s==='read'&&!b.finished)x.finished=today();if(s==='reading'&&!b.started)x.started=today();patch(b,x)};
  return <><div ref={top} style={{display:'grid',gridTemplateColumns:'116px minmax(0,1fr)',gap:18,alignItems:'center'}}><Cover b={b}/><div className="col" style={{gap:8}}><h2>{b.t}</h2><p>{b.a}</p><p className="sm soft">{meta(b)}</p>{b.cnt>0&&<p className="sm soft">Readers' average {b.avg.toFixed(2)} of 5, from {big(b.cnt)} ratings</p>}{b.src&&<p className="sm soft">{b.src}</p>}</div></div>
    {b.g.length>0&&<div className="chips wrapc">{b.g.map(g=><span className="tag" key={g}>{g}</span>)}</div>}
    <div className="col"><Seg label="Shelf" opts={STATUS} value={b.status} onPick={set}/><div className="row"><button className="btn" aria-pressed={!!b.owned} onClick={()=>patch(b,{owned:!b.owned})}>{b.owned?'I own it':'Mark as owned'}</button><button className="btn" aria-pressed={!!b.fav} onClick={()=>patch(b,{fav:!b.fav})}>{b.fav?'Favorite':'Mark as favorite'}</button></div>
      {b.status==='reading'&&<div className="two"><label className="f">Page I'm on<input type="number" inputMode="numeric" min="0" value={b.page??''} onChange={e=>patch(b,{page:e.target.value===''?null:Math.max(0,+e.target.value)})}/></label><label className="f">Total pages<input type="number" inputMode="numeric" min="0" value={b.p||''} onChange={e=>patch(b,{p:+e.target.value||0})}/></label></div>}
      {b.status==='reading'&&b.p>0&&b.page>0&&<div className="bar" style={{gridTemplateColumns:'minmax(0,1fr) 54px'}}><u><i style={{width:Math.min(100,b.page/b.p*100)+'%'}}/></u><b>{Math.min(100,Math.round(b.page/b.p*100))}%</b></div>}
      {b.status==='read'&&<label className="f">Finished on<input type="date" value={b.finished||''} onChange={e=>patch(b,{finished:e.target.value})}/></label>}</div>
    {pred&&<section className="panel"><div className="row sp"><h3>Estimated for you</h3><span className="est">{pred.total}<small> / 50</small></span></div><p className="sm soft">From how you scored the most similar books on your shelves.</p><div>{CATS.map(c=><Bar key={c} name={RUBRIC.find(x=>x.id===c).name} v={pred.cats[c]}/>)}</div></section>}
    {about&&about.text?<section className="col"><h3>About this book</h3><p style={{whiteSpace:'pre-line'}}>{about.text}</p><p className="sm soft">{about.from}</p></section>:about?<p className="soft">No description found for this book.</p>:can&&<div><button className="btn" disabled={busy} onClick={doAbout}>{busy?'Looking it up':'What is it about?'}</button>{err&&<p className="sm" role="alert" style={{color:'var(--bad)',marginTop:8}}>{err}</p>}</div>}
    {(b.status==='read'||b.status==='dnf'||b.status==='reading'||rated(b.r)>0)?<Rate b={b}/>:<button className="btn pri" onClick={()=>set('read')}>I've read this. Rate it</button>}
    {b.predAtRating&&rated(b.r)>=3&&<p className="soft">The app estimated {b.predAtRating} before you rated it. You gave it {total(b.r)}.</p>}
    {mine&&<label className="f">Notes<textarea value={b.notes||''} placeholder="Favorite scenes, who lent it to you, why it worked" onChange={e=>patch(b,{notes:e.target.value})}/></label>}
    {!mine&&<div className="row"><button className="btn" onClick={()=>feedback(b,1)}>More like this</button><button className="btn" onClick={()=>open({type:'no',b})}>Not for me</button></div>}
    {like.length>0&&<section className="col"><h3>Readers of this also rate highly</h3><div className="strip">{like.map(x=><button key={x.id} onClick={()=>open({type:'book',b:x},true)}><Cover b={x}/><span>{x.t}</span></button>)}</div></section>}
    <div className="row sp sm"><a href={'https://openlibrary.org/search?q='+encodeURIComponent(b.t+' '+b.a.split(',')[0])} target="_blank" rel="noopener">Open Library</a>{b.gid&&<a href={'https://www.goodreads.com/book/show/'+b.gid} target="_blank" rel="noopener">Goodreads page</a>}{mine&&<button className="link" style={{color:'var(--bad)'}} onClick={()=>{remove(b);close()}}>Remove from library</button>}</div></>}

/* ---------- not for me ---------- */
function NoSheet({b}){const{feedback,close,setGenre,prefs}=use();const[why,setWhy]=useState([]);const tog=w=>setWhy(x=>x.includes(w)?x.filter(y=>y!==w):[...x,w]);
  const gs=b.g.filter(g=>!['Contemporary','Nonfiction'].includes(g)||b.g.length<3),pick=why.filter(w=>w[0]==='g').map(w=>w.slice(2));
  return <><div style={{display:'grid',gridTemplateColumns:'64px minmax(0,1fr)',gap:14,alignItems:'center'}}><Cover b={b}/><div><h2>{b.t}</h2><p className="soft">{b.a}</p></div></div>
    <div className="col"><h3>What put you off?</h3><p className="soft sm">Pick any that fit. The more you tell it, the less it guesses.</p><div className="chips wrapc">{gs.map(g=><button key={g} className="btn" aria-pressed={why.includes('g:'+g)} onClick={()=>tog('g:'+g)}>{g}</button>)}<button className="btn" aria-pressed={why.includes('a')} onClick={()=>tog('a')}>This author</button></div></div>
    <button className="btn pri" onClick={()=>{feedback(b,-1,why);close()}}>{why.length?'Show me less of that':'Just this book'}</button>
    {pick.map(g=>prefs.genres[g]!=='never'&&<button key={g} className="btn bad" onClick={()=>{feedback(b,-1,why);setGenre(g,'never');close()}}>Never suggest {g} again</button>)}</>}

/* ---------- quick start ---------- */
function Starter({n0=8}){const{eng,lib,quickAdd,signals}=use();const[n,setN]=useState(n0);const first=useMemo(()=>eng.recommend([],[],DEFAULT_PREFS,{n:48}).list.map(x=>x.b),[eng]);const[done,setDone]=useState({});
  const rows=first.filter(b=>!lib[b.id]||done[b.id]).slice(0,n);
  return <section className="col"><h2>Which of these have you read?</h2><p className="soft">A quick verdict is enough to start. You can score any of them in full later. Skip the ones you haven't read.</p><div className="list">{rows.map(b=><div className="start" key={b.id}><Cover b={b}/><div><h3>{b.t}</h3><p className="sm soft">{b.a.split(',')[0]}</p></div><Seg label={'Verdict on '+b.t} opts={[[5,'Loved it'],[3,'It was OK'],[1,'Not for me']]} value={lib[b.id]&&lib[b.id].quick} onPick={v=>{setDone(d=>({...d,[b.id]:1}));quickAdd(b,v)}}/></div>)}</div>{n<first.length&&<button className="btn" onClick={()=>setN(n+8)}>Show more books</button>}</section>}

/* ---------- library ---------- */
const SORTS=[['score','Total score'],...RUBRIC.map(c=>['c:'+c.id,c.name]),['finished','Date finished'],['added','Date added'],['t','Title'],['a','Author'],['y','Year published'],['p','Length']];
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem('nn-ui-'+k))??d}catch(e){return d}};
function useUI(k,d){const[v,s]=useState(()=>ls(k,d));return[v,x=>{s(x);try{localStorage.setItem('nn-ui-'+k,JSON.stringify(x))}catch(e){}}]}
function Library(){const{books,open,go}=use();const[shelf,setShelf]=useUI('shelf','read'),[sort,setSort]=useUI('sort','score'),[up,setUp]=useUI('up',false),[view,setView]=useUI('view','covers'),[g,setG]=useState(''),[q,setQ]=useState(''),[lim,setLim]=useState(120);
  const on={read:b=>b.status==='read',reading:b=>b.status==='reading',want:b=>b.status==='want',owned:b=>b.owned,dnf:b=>b.status==='dnf'};
  const base=books.filter(on[shelf]),cat=sort.startsWith('c:')?sort.slice(2):null;
  const gs=useMemo(()=>[...new Set(base.flatMap(b=>b.g))].sort(),[books,shelf]);
  const val=b=>cat?(b.r&&b.r[cat])||0:sort==='score'?score(b):sort==='t'?b.t.replace(/^(the|a|an) /i,'').toLowerCase():sort==='a'?b.a.split(',')[0].split(' ').pop().toLowerCase():b[sort]||0;
  const list=base.filter(b=>(!g||b.g.includes(g))&&(!q||(b.t+' '+b.a+' '+(b.s||'')).toLowerCase().includes(q.toLowerCase()))).sort((x,y)=>{const a=val(x),b=val(y);const e=v=>v===0||v==='';if(e(a)!==e(b))return e(a)?1:-1;const txt=sort==='t'||sort==='a';const d=a<b?-1:a>b?1:(cat?score(x)-score(y):0);return(txt?1:-1)*(up?-1:1)*d||x.t.localeCompare(y.t)});
  const tabs=[['read','Read'],['reading','Reading'],['want','To read'],['owned','Owned'],['dnf','Stopped']];
  if(!books.length)return <div className="wrap"><Top title="Your library"/><p>Your shelves are empty. Look up a book to rate it in full, or start with a few quick verdicts below.</p><button className="btn pri" onClick={()=>go('find')}>Look up a book</button><Starter/></div>;
  const pts=b=>cat?(b.r&&b.r[cat]?<>{b.r[cat]}<small> / 5</small></>:null):score(b)?<>{score(b)}<small> {rated(b.r)?'/ 50':'quick'}</small></>:null;
  return <div className="wrap"><Top title="Your library" right={<span className="soft">{many(base.length,'book')}</span>}/>
    <div className="col"><div className="chips" role="group" aria-label="Shelf">{tabs.map(([k,n])=><button key={k} className="btn" aria-pressed={shelf===k} onClick={()=>{setShelf(k);setG('')}}>{n} {books.filter(on[k]).length}</button>)}</div>
      {base.length>0&&<><div className="two"><label className="f">Sort by<select value={sort} onChange={e=>setSort(e.target.value)}>{SORTS.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label><label className="f">Genre<select value={g} onChange={e=>setG(e.target.value)}><option value="">All genres</option>{gs.map(x=><option key={x}>{x}</option>)}</select></label></div>
      <div className="row sp"><button className="btn" onClick={()=>setUp(!up)}>{sort==='t'||sort==='a'?(up?'Z to A':'A to Z'):sort==='finished'||sort==='added'||sort==='y'?(up?'Oldest first':'Newest first'):sort==='p'?(up?'Shortest first':'Longest first'):(up?'Lowest first':'Highest first')}</button><button className="btn" onClick={()=>setView(view==='covers'?'list':'covers')}>{view==='covers'?'Show as list':'Show covers'}</button></div>
      {base.length>12&&<input id="libq" type="search" aria-label="Filter this shelf" placeholder="Filter this shelf" value={q} onChange={e=>setQ(e.target.value)}/>}</>}</div>
    {!base.length?<p className="soft">{{read:'Nothing here yet. Finished books land on this shelf.',reading:'Nothing on the go. Set a book to Reading and track your page here.',want:'Save books here from Find or For you.',owned:'Mark a book as owned from its page and it appears here.',dnf:'Books you gave up on. They teach the suggestions too.'}[shelf]}</p>:
    view==='covers'?<div className="shelf">{list.slice(0,lim).map(b=><button key={b.id} onClick={()=>open({type:'book',b})} aria-label={b.t+(score(b)?', '+score(b)+' of 50':'')}><Cover b={b}/>{pts(b)?<span className="sc">{pts(b)}</span>:<span className="sm soft">{b.status==='reading'&&b.p&&b.page?Math.min(100,Math.round(b.page/b.p*100))+'%':b.status==='read'?'Not rated':''}</span>}</button>)}</div>:
    <div className="list">{list.slice(0,lim).map(b=><button className="item" key={b.id} onClick={()=>open({type:'book',b})}><Cover b={b}/><div><h3>{b.t}</h3><p className="sm soft">{b.a.split(',')[0]}{sort==='finished'&&b.finished?' · '+nice(b.finished):sort==='y'&&b.y?' · '+b.y:sort==='p'&&b.p?' · '+b.p+' pages':''}</p></div>{pts(b)?<span className="n">{pts(b)}</span>:<span className="sm soft">{shelf==='owned'?SNAME[b.status]||'':'Not rated'}</span>}</button>)}</div>}
    {list.length>lim&&<button className="btn" onClick={()=>setLim(lim+120)}>Show more</button>}</div>}

/* ---------- find ---------- */
function Row({b}){const{lib,open,patch}=use();const m=lib[b.id];return <div className="item"><button onClick={()=>open({type:'book',b})} aria-label={'Open '+b.t}><Cover b={b}/></button><button onClick={()=>open({type:'book',b})}><h3>{b.t}</h3><p className="sm soft">{b.a}{b.y?' · '+b.y:''}</p></button>{m?<span className="sm gold">{SNAME[m.status]||'Owned'}</span>:<button className="btn" aria-label={'Add '+b.t+' to your to-read shelf'} onClick={()=>patch(b,{status:'want'})}>Save</button>}</div>}
function Find(){const{eng,full,open}=use();const[q,setQ]=useState(''),[dq,setDq]=useState(''),[web,setWeb]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[can,setCan]=useState(false),[g,setG]=useState('');const run=useRef(0);
  useEffect(()=>{Lookup.canAsk().then(setCan)},[]);
  useEffect(()=>{setWeb(null);setErr('');run.current++;setBusy(false);const t=setTimeout(()=>setDq(q.trim()),160);let t2;if(Lookup.live&&q.trim().length>2)t2=setTimeout(()=>look(q.trim()),650);return()=>{clearTimeout(t);clearTimeout(t2)}},[q]);
  const res=useMemo(()=>dq.length>1?eng.search(dq,30):[],[dq,eng]);
  const browse=useMemo(()=>g?eng.recommend([],[],DEFAULT_PREFS,{genre:g,n:24}).list.map(x=>x.b):[],[g,eng]);
  const look=async s=>{const me=++run.current;setBusy(true);setErr('');try{const r=await Lookup.search(s,eng);if(me===run.current)setWeb(r)}catch(e){if(me===run.current)setErr(e.code==='rate_limited'?'Too many lookups right now. Try again in a minute.':Lookup.live?'Open Library did not answer. Check your connection and try again.':'The web lookup did not work. Try again, or add the book by hand.')}if(me===run.current)setBusy(false)};
  const have=new Set(res.map(b=>eng.key(b))),extra=(web||[]).filter(b=>!have.has(eng.key(b)));
  return <div className="wrap"><Top title="Find a book"/><input id="findq" type="search" autoComplete="off" autoCorrect="off" enterKeyHint="search" aria-label="Search by title, author or series" placeholder="Title, author or series" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&e.target.blur()}/>
    {dq.length>1?<><div className="list">{res.map(b=><Row key={b.id} b={b}/>)}</div>{!res.length&&<p className="soft">{full?'Not in the built-in catalogue.':'Still loading the rest of the catalogue.'}</p>}
      {extra.length>0&&<section><h2>From the web</h2><div className="list">{extra.map(b=><Row key={b.id} b={b}/>)}</div></section>}
      {web&&!extra.length&&!busy&&<p className="soft">{Lookup.live?'Open Library has nothing more.':'Nothing else found on the web.'}</p>}{err&&<p role="alert" style={{color:'var(--bad)'}}>{err}</p>}
      <section className="panel"><h3>Not the one you want?</h3><p className="soft sm">The built-in catalogue has about 30,000 books, mostly from before 2020.</p>{can&&(!Lookup.live||err)&&<button className="btn pri" disabled={busy} onClick={()=>look(q.trim())}>{busy?'Searching the web':'Look it up on the web'}</button>}{Lookup.live&&busy&&<p className="soft">Asking Open Library</p>}<button className="btn" onClick={()=>open({type:'add',t:q})}>Add it by hand</button></section></>:
    <section className="col"><h2>Browse by genre</h2><div className="chips wrapc">{GENRES.filter(x=>x!=='Erotica'&&x!=='Dark').slice(0,g?99:99).map(x=><button key={x} className="btn" aria-pressed={g===x} onClick={()=>setG(g===x?'':x)}>{x}</button>)}</div>{g&&<><h2 id="gres">Well loved in {g.toLowerCase()}</h2><div className="list">{browse.map(b=><Row key={b.id} b={b}/>)}</div></>}</section>}</div>}
function AddSheet({t}){const{open,eng}=use();const[f,setF]=useState({t:t||'',a:'',y:'',p:'',g:[]});const s=k=>e=>setF({...f,[k]:e.target.value});
  const add=e=>{e.preventDefault();if(!f.t.trim()||!f.a.trim())return;const b={t:f.t.trim(),a:f.a.trim(),y:+f.y||0,p:+f.p||0,g:f.g,s:'',k:0,avg:0,cnt:0,core:-1,src:'Added by hand'};b.id='m'+Date.now().toString(36);open({type:'book',b},true)};
  return <form className="col" onSubmit={add}><label className="f">Title<input required value={f.t} onChange={s('t')}/></label><label className="f">Author<input required value={f.a} onChange={s('a')}/></label><div className="two"><label className="f">Year<input inputMode="numeric" value={f.y} onChange={s('y')}/></label><label className="f">Pages<input inputMode="numeric" value={f.p} onChange={s('p')}/></label></div><p className="soft sm">Genres help the suggestions learn from it.</p><div className="chips wrapc">{GENRES.map(g=><button type="button" key={g} className="btn" aria-pressed={f.g.includes(g)} onClick={()=>setF({...f,g:f.g.includes(g)?f.g.filter(x=>x!==g):[...f.g,g]})}>{g}</button>)}</div><button className="btn pri">Next: pick a shelf</button></form>}

/* ---------- for you ---------- */
function Why({r}){const b=r.because;if(r.b.why)return <p>{r.b.why}</p>;const w=b.book&&(score(b.book)?'You gave '+b.book.t+' '+score(b.book):b.why==='more'?'You asked for more like '+b.book.t:b.why==='want'?'You saved '+b.book.t:b.why==='reading'?"You're reading "+b.book.t:'You have '+b.book.t);
  let c='';if(r.pred){const s=CATS.map(k=>[k,r.pred.cats[k]]).sort((x,y)=>y[1]-x[1])[0];if(s[1]>=3.8)c=' Likely strongest for you: '+RUBRIC.find(x=>x.id===s[0]).name.toLowerCase()+'.'}
  return <p>{w?w+(b.genres.length?', and you lean toward '+b.genres.join(' and ').toLowerCase()+'.':'.'):b.genres.length?'You lean toward '+b.genres.join(' and ').toLowerCase()+'.':'Widely loved. A good test of your taste.'}{c}</p>}
function Rec({r,onAct}){const{open,patch}=use();const b=r.b;return <article className="rec"><button onClick={()=>open({type:'book',b})} aria-label={'Open '+b.t}><Cover b={b}/></button><div className="col" style={{gap:7,alignContent:'start'}}><button onClick={()=>open({type:'book',b})}><h3>{b.t}</h3></button><p className="sm soft">{b.a.split(',')[0]}{meta(b)?' · '+meta(b):''}</p>{r.pred&&<p className="est">{r.pred.total}<small> / 50, estimated</small></p>}{r.stretch&&<p className="gold sm"><b>A stretch, to test your range</b></p>}<div className="sm"><Why r={r}/></div></div>
  <div className="acts"><button className="btn pri" onClick={()=>{onAct(b.id);patch(b,{status:'want',via:'rec',predWhenSaved:r.pred?r.pred.total:undefined})}}>Want to read</button><button className="btn" onClick={()=>{onAct(b.id);patch(b,{status:'read'});open({type:'book',b})}}>Read it</button><button className="btn" onClick={()=>{onAct(b.id);open({type:'no',b})}}>Not for me</button></div></article>}
function ForYou(){const{books,signals,prefs,eng,lib,fresh,setFresh,P,open,tasteFor}=use();const[g,setG]=useState(''),[mp,setMp]=useState(0),[n,setN]=useState(18),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[can,setCan]=useState(false);
  useEffect(()=>{Lookup.canAsk().then(setCan)},[]);
  const lite=JSON.stringify([books.map(b=>[b.id,b.status,b.r,b.quick,b.fav,b.owned]),signals.map(f=>[f.b.id,f.v,f.why]),prefs]);
  const R=useMemo(()=>eng.recommend(books,signals,prefs,{genre:g||undefined,maxPages:mp||undefined,n:60}),[lite,eng,g,mp]);
  // Books above the one just acted on stay put; everything below is picked again.
  const pin=useRef({k:'',ids:[]}),seen=useRef(new Map());const fk=g+'|'+mp;if(pin.current.k!==fk)pin.current={k:fk,ids:[]};
  const gone=id=>lib[id]||signals.some(f=>f.b.id===id),bad=b=>b.g.some(x=>prefs.genres[x]==='never');
  R.list.forEach(x=>seen.current.set(x.b.id,x));
  const head=pin.current.ids.filter(id=>!gone(id)).map(id=>R.list.find(x=>x.b.id===id)||seen.current.get(id)).filter(x=>x&&!bad(x.b));
  const list=[...head,...R.list.filter(x=>!head.some(h=>h.b.id===x.b.id))].slice(0,n);
  const act=id=>{const i=list.findIndex(x=>x.b.id===id);if(i>=0)pin.current={k:fk,ids:list.slice(0,i).map(x=>x.b.id)}};
  const nR=P.R.length,nE=P.ev.length,no=signals.filter(f=>f.v===-1).length;
  const fr=(fresh.books||[]).filter(b=>!gone(b.id)&&!bad(b)).map(b=>({b,pred:eng.predict(P,b),because:{genres:[]}}));
  const more=async()=>{setBusy(true);setErr('');try{const r=await Lookup.fresh(tasteFor(),eng);let l=r.filter(b=>!gone(b.id)&&!bad(b));if(Lookup.live){const s=b=>{const p=eng.predict(P,b);return(p?p.total/10:3)+b.avg*.5+b.g.reduce((q,x)=>q+(P.G.a[x]||0),0)};l=l.sort((x,y)=>s(y)-s(x)).slice(0,10)}setFresh({at:Date.now(),books:l.map(b=>({...slim(b),why:b.why||''}))});if(!l.length)setErr('Nothing new turned up this time.')}catch(e){setErr(e.code==='rate_limited'?'Too many requests right now. Try again in a minute.':'Could not look for newer books. Try again.')}setBusy(false)};
  if(!nE)return <div className="wrap"><Top title="For you"/><p>Suggestions start once the app knows a few books you've read. Three verdicts make a difference. Ten or more make it personal.</p><Starter n0={12}/></div>;
  return <div className="wrap"><Top title="For you"/><p className="soft">{nR<3?'Early days: learning from '+many(nE,'signal')+'. Score '+many(3-nR,'more book')+' in full to see estimates out of 50.':'Learning from '+many(nR,'full rating')+(no?' and '+many(no,'pass').replace('passs','passes'):'')+'. Every choice below changes this list.'}</p>
    <div className="two"><label className="f">Genre<select value={g} onChange={e=>setG(e.target.value)}><option value="">Any genre</option>{GENRES.filter(x=>prefs.genres[x]!=='never').map(x=><option key={x}>{x}</option>)}</select></label><label className="f">Length<select value={mp} onChange={e=>setMp(+e.target.value)}><option value="0">Any length</option><option value="250">Under 250 pages</option><option value="400">Under 400 pages</option><option value="600">Under 600 pages</option></select></label></div>
    {R.next.length>0&&!g&&!mp&&<section className="col"><h2>Next in your series</h2><div className="strip">{R.next.map(x=><button key={x.b.id} onClick={()=>open({type:'book',b:x.b})}><Cover b={x.b}/><span>{x.b.t}</span></button>)}</div></section>}
    <section>{list.length?list.map(r=><Rec key={r.b.id} r={r} onAct={act}/>):<p className="soft">Nothing fits those filters. Try another genre or length.</p>}</section>
    {n<60&&R.list.length>n&&<button className="btn" onClick={()=>setN(n+14)}>Show more</button>}
    {can&&<section className="panel"><h2>Newer books</h2><p className="soft sm">{Lookup.live?'Recent releases from Open Library in the genres you like.':'The built-in catalogue thins out after 2019. Claude can search the web for recent releases that fit your ratings.'}</p><button className="btn pri" disabled={busy} onClick={more}>{busy?'Searching, this can take a minute':fr.length?'Find different ones':'Find newer books for me'}</button>{err&&<p role="alert" style={{color:'var(--bad)'}}>{err}</p>}{fr.map(r=><Rec key={r.b.id} r={r} onAct={()=>{}}/>)}</section>}</div>}

/* ---------- taste ---------- */
function Taste(){const{books,signals,prefs,setGenre,setWeight,P,eng,undoSignal,open,go}=use();const[all,setAll]=useState(false);
  const R=P.R,scored=books.filter(b=>score(b));
  const cm=CATS.map(c=>{const x=R.map(b=>b.r[c]).filter(Boolean);return[c,x.length?x.reduce((a,b)=>a+b)/x.length:0]});
  const a=P.G.a,raw=useMemo(()=>eng.genreTaste(P.ev,prefs,true).a,[P]);
  const gl=Object.keys({...a,...prefs.genres}).sort((x,y)=>(a[y]||0)-(a[x]||0)),short=gl.length>11?[...gl.slice(0,6),...gl.slice(-5)]:gl,shown=all?[...gl,...GENRES.filter(g=>!gl.includes(g))]:short;
  const shift=useMemo(()=>{const t=P.ev.map(e=>e.at).sort((x,y)=>x-y);if(t.length<8)return[];const cut=t[Math.max(0,t.length-Math.max(4,Math.round(t.length/4)))-1];const old=eng.genreTaste(P.ev.filter(e=>e.at<=cut),prefs,true).a;return Object.keys(raw).map(g=>[g,raw[g]-(old[g]||0)]).filter(x=>Math.abs(x[1])>.06).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,4)},[P]);
  const chk=books.filter(b=>b.predAtRating&&rated(b.r)>=3).sort((x,y)=>(y.ratedAt||0)-(x.ratedAt||0)),off=l=>l.reduce((s,b)=>s+Math.abs(b.predAtRating-total(b.r)),0)/l.length;
  const bands=BANDS.map(([m,n],i)=>[n,R.filter(b=>{const t=total(b.r);return t>=m&&(i===0||t<BANDS[i-1][0])}).length]);
  const passes=signals.slice().sort((x,y)=>y.at-x.at);
  return <div className="wrap"><Top title="Your taste"/>
    {!P.ev.length?<><p>This page fills in as you rate. It shows what you reward, which genres work for you and how good the estimates are getting.</p><button className="btn pri" onClick={()=>go('find')}>Rate your first book</button></>:<>
    <div className="two"><div><p className="fig">{scored.length}</p><p className="soft">books with a verdict</p></div><div><p className="fig">{R.length?Math.round(R.reduce((s,b)=>s+total(b.r),0)/R.length):'–'}<small className="sm soft" style={{fontFamily:'var(--sans)'}}> / 50</small></p><p className="soft">average full rating</p></div></div>
    {R.length>0&&<section className="col"><h2>How you score each category</h2><div>{cm.slice().sort((x,y)=>y[1]-x[1]).map(([c,v])=><Bar key={c} name={RUBRIC.find(x=>x.id===c).name} v={v} show={v?undefined:'–'}/>)}</div></section>}
    {R.length>1&&<section className="col"><h2>Where your ratings land</h2><div>{bands.map(([n,c])=><Bar key={n} name={n} v={c} max={Math.max(1,...bands.map(b=>b[1]))} show={String(c)}/>)}</div></section>}</>}
    <section className="col"><h2>What matters most to you</h2><p className="soft sm">Changes which books get suggested. It never changes the scores you gave.</p><div>{RUBRIC.map(c=><div className="gen" style={{gridTemplateColumns:'minmax(0,1fr) 150px'}} key={c.id}><span>{c.name}</span><select aria-label={c.name+' importance'} value={prefs.weights[c.id]??1} onChange={e=>setWeight(c.id,+e.target.value)}><option value="2.5">Matters a lot</option><option value="1">Normal</option><option value="0.3">Less</option></select></div>)}</div></section>
    <section className="col"><h2>Genres it thinks you like</h2><p className="soft sm">Right of the line is a lean toward, left is a lean away. Overrule any of them.</p><div>{shown.map(g=>{const v=Math.max(-1,Math.min(1,a[g]||0));return <div className="gen" key={g}><span>{g}</span><div className="div" role="img" aria-label={v>0.05?'likes':v<-.05?'dislikes':'neutral'}><i className={v<0?'neg':''} style={v<0?{right:'50%',width:-v*50+'%'}:{left:'50%',width:v*50+'%'}}/></div><select aria-label={g+' rule'} value={prefs.genres[g]||''} onChange={e=>setGenre(g,e.target.value)}><option value="">Learn</option><option value="more">More</option><option value="less">Less</option><option value="never">Never</option></select></div>})}</div><button className="btn" onClick={()=>setAll(!all)}>{all?'Show fewer':'Show every genre'}</button></section>
    {shift.length>0&&<section className="col"><h2>What changed lately</h2>{shift.map(([g,d])=><p key={g}>{d>0?'Warming to ':'Cooling on '}<b className={d>0?'gold':''} style={d>0?null:{color:'var(--bad)'}}>{g.toLowerCase()}</b></p>)}</section>}
    {chk.length>0&&<section className="col"><h2>How close are the estimates?</h2><p>Off by {off(chk).toFixed(1)} points on average over {many(chk.length,'book')}.{chk.length>=8?' Last five: '+off(chk.slice(0,5)).toFixed(1)+'. First five: '+off(chk.slice(-5)).toFixed(1)+'.':''}</p><div className="list">{chk.slice(0,5).map(b=><button className="item" key={b.id} style={{gridTemplateColumns:'minmax(0,1fr) auto'}} onClick={()=>open({type:'book',b})}><h3>{b.t}</h3><span className="sm soft">guessed {b.predAtRating}, you gave {total(b.r)}</span></button>)}</div></section>}
    {passes.length>0&&<section className="col"><h2>Your feedback on suggestions</h2><div className="list">{passes.slice(0,40).map(f=><div className="item" style={{gridTemplateColumns:'minmax(0,1fr) auto'}} key={f.b.id}><div><h3>{f.b.t}</h3><p className="sm soft">{f.v===1?'More like this':(f.why||[]).length?'Less of: '+f.why.map(w=>w==='a'?f.b.a.split(',')[0]:w.slice(2)).join(', '):'Just this book'}</p></div><button className="btn" onClick={()=>undoSignal(f.b.id)}>Undo</button></div>)}</div></section>}
    <Data/></div>}

/* ---------- import, backup ---------- */
function csv(t){const o=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===','){r.push(c);c=''}else if(x==='\n'){r.push(c.replace(/\r$/,''));o.push(r);r=[];c=''}else c+=x}if(c||r.length){r.push(c);o.push(r)}return o}
function Data(){const{store,eng,say,putMany}=use();const[msg,setMsg]=useState(''),[txt,setTxt]=useState(''),[dl,setDl]=useState(null);
  useEffect(()=>{window.claude&&window.claude.use&&window.claude.use('downloads').then(setDl,()=>{})},[]);
  const dump=()=>JSON.stringify({app:'norma-narrandi',v:1,at:today(),books:store.books,signals:store.signals,meta:{prefs:store.meta.prefs||DEFAULT_PREFS}});
  const copy=async()=>{const d=dump();if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:'share',data:d}));return}try{await navigator.clipboard.writeText(d);setMsg('Copied. Paste it into Notes or into the iPhone app.')}catch(e){setTxt(d);setMsg('Copying was blocked. Select the text below and copy it.')}};
  const load=t=>{t=t.trim();if(!t)return;try{
      if(t[0]==='{'){const d=JSON.parse(t);if(d.app!=='norma-narrandi')throw 0;const bs=Object.values(d.books||{}).filter(b=>b&&typeof b.id==='string'&&/^[\w.-]{1,60}$/.test(b.id)&&typeof b.t==='string'&&typeof b.a==='string').map(b=>({...b,g:(b.g||[]).filter(g=>GENRES.includes(g))}));
        putMany('books',bs.map(b=>[b.id,b]));putMany('signals',Object.entries(d.signals||{}).filter(([k,f])=>/^[\w.-]{1,60}$/.test(k)&&f&&f.b&&f.b.t&&f.b.a&&Array.isArray(f.b.g)));if(d.meta&&d.meta.prefs)putMany('meta',[['prefs',d.meta.prefs]]);setMsg(many(bs.length,'book')+' restored.');setTxt('');return}
      const rows=csv(t.replace(/^﻿/,'')),H=rows[0].map(x=>x.trim()),c=n=>H.indexOf(n);if(c('Book Id')<0||c('Exclusive Shelf')<0)throw 0;let seen=0;const out=[];
      for(const r of rows.slice(1)){if(!r[c('Title')])continue;const gid=+r[c('Book Id')];const raw=r[c('Title')],m=raw.match(/^(.*?)\s*\((.*?),?\s*#([\d.]+)\)\s*$/),title=m?m[1]:raw,au=(r[c('Author')]||'Unknown author').replace(/\s+/g,' ');
        const b=eng.byId.get('b'+gid)||eng.match(title,au)||{id:'b'+gid,gid,t:title,s:m?m[2]:'',k:m?+m[3]:0,a:au,y:+r[c('Original Publication Year')]||0,p:+r[c('Number of Pages')]||0,avg:+r[c('Average Rating')]||0,cnt:0,g:[],src:'From your Goodreads file'};
        const d=s=>s?s.replace(/\//g,'-'):'',sh=r[c('Exclusive Shelf')],st=sh==='read'?'read':sh==='currently-reading'?'reading':sh==='to-read'?'want':'dnf',my=+r[c('My Rating')]||0,add=d(r[c('Date Added')]);
        if(store.books[b.id]){seen++;continue}
        out.push([b.id,{...slim(b),status:st,...(my?{quick:my}:{}),finished:st==='read'?d(r[c('Date Read')]):'',owned:(+r[c('Owned Copies')]||0)>0,added:add?new Date(add+'T12:00').getTime():Date.now()}])}
      putMany('books',out);setMsg(many(out.length,'book')+' imported'+(seen?', '+seen+' already here':'')+'. Your Goodreads stars count as quick verdicts until you score a book in full.');setTxt('')}catch(e){setMsg("That isn't a backup from this app or a Goodreads library export.")}};
  return <section className="panel"><div className="row sp"><h2>Import and backup</h2>{window.claude&&<claude-share></claude-share>}</div><p className="soft sm">{store.mode==='cloud'?'Your library is saved privately to your Claude account.':store.mode==='phone'?'Your library is saved on this phone. Keep a backup.':'Your library is saved on this device only. Keep a backup.'}</p><div className="row"><button className="btn" onClick={copy}>{window.ReactNativeWebView?'Share backup':'Copy backup'}</button>{dl&&<button className="btn" onClick={()=>dl.save({filename:'norma-narrandi-backup.json',data:dump()}).catch(()=>{})}>Save backup file</button>}</div>
    <label className="f">Open a backup or a Goodreads export (.csv)<input type="file" accept=".csv,.json,text/csv,application/json,text/plain" onChange={e=>{const f=e.target.files[0];if(f)f.text().then(load);e.target.value=''}}/></label><label className="f">Or paste a backup here<textarea value={txt} onChange={e=>setTxt(e.target.value)} spellCheck={false}/></label><button className="btn" disabled={!txt.trim()} onClick={()=>load(txt)}>Restore from pasted text</button><p role="status">{msg}</p>
    <p className="sm soft">Book data: goodbooks-10k by Zygmunt Zając (CC BY-SA 4.0), its extended edition, and the Best Books Ever dataset by Lorena Casanova Lozano and Sergio Costa Planells. Newer books come from {Lookup.live?'Open Library':'the web, through Claude'}.</p></section>}

/* ---------- guide ---------- */
function Guide(){const{rubric,setRubric}=use();const[ed,setEd]=useState(null),[d,setD]=useState(null);
  return <div className="wrap"><Top title="The ten categories"/><p className="it" style={{fontSize:20}}>Each category earns 1 to 5 points.</p>
    <section className="list">{rubric.map((c,i)=><details key={c.id} open={i===0} style={{borderBottom:'1px solid var(--line)',padding:'10px 0'}}><summary><h2>{c.name}</h2></summary>{ed===c.id?<div className="col" style={{padding:'10px 0'}}><label className="f">What it covers<textarea value={d.def} onChange={e=>setD({...d,def:e.target.value})}/></label>{d.levels.map((l,j)=><label className="f" key={j}>What earns a {j+1}<textarea value={l} onChange={e=>setD({...d,levels:d.levels.map((x,k)=>k===j?e.target.value:x)})}/></label>)}<div className="row"><button className="btn pri" onClick={()=>{setRubric(c.id,{def:d.def,levels:d.levels});setEd(null)}}>Save wording</button><button className="btn" onClick={()=>setEd(null)}>Cancel</button><button className="link" onClick={()=>{setRubric(c.id,null);setEd(null)}}>Use the original</button></div></div>:
      <div className="col" style={{padding:'6px 0 14px'}}><p>{c.def}</p><p className="it gold">{c.ask}</p><div className="lv" style={{gap:'10px 8px'}}>{c.levels.map((l,j)=><React.Fragment key={j}><b>{j+1}</b><span>{l}</span></React.Fragment>)}</div><div><button className="btn" onClick={()=>{setD({def:c.def,levels:[...c.levels]});setEd(c.id)}}>Change the wording</button></div></div>}</details>)}</section>
    <section className="col"><h2>What the total means</h2><div>{BANDS.map(([m,n],i)=><div className="gen" style={{gridTemplateColumns:'minmax(0,1fr) auto'}} key={n}><span>{n}</span><span className="serif" style={{fontSize:20}}>{i===4?'10 to 19':m+' to '+(i?BANDS[i-1][0]-1:50)}</span></div>)}</div></section>
    <section className="col"><h2>Keeping scores honest</h2><p>Start every category at 3. Move up or down only if you can name the scene that earned it.</p><p>Judge each category alone. A book can have a 2 for plot and a 5 for prose.</p><p>Save 5 for books you would use as the example. If everything is a 5, sorting stops working.</p></section></div>}

/* ---------- app ---------- */
const ICON={library:'M4 4h4v16H4zM8 4h4v16H8zM13.2 5.2l3.8-1 4 15-3.8 1z',find:'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21','for-you':'M12 3l2.5 6 6.5.5-5 4.2 1.600 6.300L12 16.600 6.400 20 8 13.700 3 9.500 9.500 9z',taste:'M4 20V10M10 20V4M16 20v-8M21 20H3',guide:'M12 6c-2-1.700-5-2-8-2v14c3 0 6 .3 8 2 2-1.700 5-2 8-2V4c-3 0-6 .3-8 2zM12 6v14'};
const TABS=[['library','Library',Library],['find','Find',Find],['for-you','For you',ForYou],['taste','Taste',Taste],['guide','Guide',Guide]];
const hash=()=>{const h=location.hash.slice(1);return TABS.some(t=>t[0]===h)?h:'library'};
function App({store}){
  const[,tick]=useState(0),[eng,setEng]=useState(null),[full,setFull]=useState(false),[tab,setTab]=useState(hash),[stack,setStack]=useState([]),[toast,setToast]=useState(null),[fail,setFail]=useState(''),[slow,setSlow]=useState(false);const main=useRef();
  useEffect(()=>store.subscribe(()=>tick(x=>x+1)),[store]);
  const say=useCallback((m,undo,label)=>setToast({m,undo,label,k:Date.now()}),[]);
  useEffect(()=>{const f=()=>say('A new version is ready',()=>location.reload(),'Reload');if(window.NN_UPDATED)f();addEventListener('nn-update',f);return()=>removeEventListener('nn-update',f)},[]);
  useEffect(()=>{store.err=m=>say(m)},[store]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(null),toast.label?30000:toast.undo?7000:4500);return()=>clearTimeout(t)},[toast]);
  useEffect(()=>{const t=setTimeout(()=>setSlow(true),10000);return()=>clearTimeout(t)},[]);
  useEffect(()=>{(async()=>{const j=async n=>window.NN_DATA?window.NN_DATA[n]:(await fetch(n+'.json')).json();if(Lookup.live)j('covers').catch(()=>({})).then(Covers.load);try{const[a,f]=await Promise.all([j('books'),j('factors')]);const c=a.map((r,i)=>Engine.row(r,GENRES,i));setEng(Engine(c,f));
      const m=await j('more');setEng(Engine(c.concat(m.map(r=>Engine.row(r,GENRES,-1))),f));setFull(true)}catch(e){setFail('The book catalogue did not load. Check your connection and reopen the app.')}})()},[]);
  const go=t=>{setTab(t);try{history.replaceState(null,'','#'+t)}catch(e){location.hash=t}};
  useEffect(()=>{const f=()=>setTab(hash());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  useEffect(()=>{main.current&&(main.current.scrollTop=0)},[tab]);
  const lib=store.books,books=useMemo(()=>Object.values(lib),[lib]),signals=useMemo(()=>Object.values(store.signals),[store.signals]);
  const prefs=useMemo(()=>{const p=store.meta.prefs||DEFAULT_PREFS;return{...p,genres:p.genres||{},weights:p.weights||{}}},[store.meta.prefs]);
  const P=useMemo(()=>eng&&store.ready?eng.profile(books,signals,prefs):null,[eng,books,signals,prefs,store.ready]);
  const rubric=useMemo(()=>RUBRIC.map(c=>({...c,...((prefs.rubric||{})[c.id]||{})})),[prefs]);
  if(fail)return <div className="boot"><h1>Norma Narrandi</h1><p role="alert">{fail}</p></div>;
  if(!eng||!store.ready||!P)return <div className="boot"><h1>Norma Narrandi</h1><p className="soft">{store.dead?'Your library could not be opened. Close the app and try again.':slow&&!store.ready?"Still trying to reach your saved library. Nothing is lost.":'Opening your library'}</p></div>;
  const now=()=>Date.now(),cur=b=>store.books[b.id]||{...slim(b),added:now()};
  const drop=id=>{if(store.signals[id])store.del('signals',id)};
  const patch=(b,x)=>{const was=store.books[b.id];store.put('books',b.id,{...cur(b),...x});drop(b.id);if(!was&&x.status==='want')say('Saved to your to-read shelf',()=>store.del('books',b.id))};
  const saveRating=(b,c,v)=>{const o=cur(b),r={...(o.r||{})};if(v)r[c]=v;else delete r[c];const n={...o,r};
    if(!o.status||o.status==='want'){n.status='read';n.finished=o.finished||today()}
    if(rated(r)>=3&&!o.ratedAt){n.ratedAt=now();const p=eng.predict(P,b);if(p)n.predAtRating=p.total}
    store.put('books',b.id,n);drop(b.id)};
  const quickAdd=(b,v)=>{const o=store.books[b.id];if(o&&o.quick===v&&!rated(o.r)){store.del('books',b.id);return}store.put('books',b.id,{...cur(b),status:'read',quick:v})};
  const remove=b=>{const o=store.books[b.id];store.del('books',b.id);say('Removed '+b.t,()=>store.put('books',b.id,o))};
  const setPrefs=p=>store.put('meta','prefs',p);
  const setGenre=(g,m)=>{const gs={...prefs.genres};if(m)gs[g]=m;else delete gs[g];setPrefs({...prefs,genres:gs});if(m==='never')say(g+' is off your suggestions',()=>setGenre(g,prefs.genres[g]))};
  const feedback=(b,v,why=[])=>{store.put('signals',b.id,{b:slim(b),v,why,at:now()});
    // Three passes for the same genre turn it down on their own; the Taste page shows it and can undo it.
    if(v===-1){const all=[...signals.filter(f=>f.b.id!==b.id),{v,why}];const g=why.filter(w=>w.startsWith('g:')).map(w=>w.slice(2)).find(g=>!prefs.genres[g]&&all.filter(f=>f.v===-1&&(f.why||[]).includes('g:'+g)).length>=3);if(g){setPrefs({...prefs,genres:{...prefs.genres,[g]:'less'}});say("That's three passes on "+g+', so it is turned down from now on',()=>{store.del('signals',b.id);setPrefs(prefs)});return}}
    say(v===1?'You will see more like it':why.length?'Noted. The list below has been picked again':'Gone from your suggestions',()=>store.del('signals',b.id))};
  const tasteFor=()=>{const s=books.filter(score).sort((x,y)=>score(y)-score(x)),f=b=>({title:b.t,author:b.a.split(',')[0],score:score(b)+'/50',...(rated(b.r)>=3?{categories:b.r}:{})}),a=P.G.a,G=Object.keys(a).sort((x,y)=>a[y]-a[x]);
    return{genres:G.filter(g=>a[g]>0&&!['Adventure','Contemporary'].includes(g)),taste:{highest_rated:s.slice(0,14).map(f),lowest_rated:s.slice(-6).filter(b=>score(b)<30).map(f),likes_genres:G.filter(g=>a[g]>.1).slice(0,8),dislikes_genres:G.filter(g=>a[g]<-.05),avoid:Object.keys(prefs.genres).filter(g=>prefs.genres[g]==='never'),cares_most_about:CATS.filter(c=>(prefs.weights[c]||1)>1),passed_on:signals.filter(f=>f.v===-1).slice(-20).map(f=>f.b.t+(f.why&&f.why.length?' ('+f.why.map(w=>w==='a'?'author':w.slice(2)).join(', ')+')':'')),have:books.map(b=>b.t).concat((store.meta.fresh&&store.meta.fresh.books||[]).map(b=>b.t)).slice(0,250)}}};
  const open=(x,push)=>setStack(s=>push||x.type==='no'&&s.length?(x.type==='no'?[x]:[...s,x]):[x]),close=()=>setStack(s=>s.slice(0,-1));
  const v={store,lib,books,signals,prefs,eng,full,P,rubric,open,close,go,say,patch,put:store.put,saveRating,quickAdd,remove,setGenre,feedback,undoSignal:id=>store.del('signals',id),tasteFor,fresh:store.meta.fresh||{},setFresh:f=>store.put('meta','fresh',f),setWeight:(c,w)=>{const ws={...prefs.weights};if(w===1)delete ws[c];else ws[c]=w;setPrefs({...prefs,weights:ws})},setRubric:(c,x)=>{const r={...(prefs.rubric||{})};if(x)r[c]=x;else delete r[c];setPrefs({...prefs,rubric:r})},putMany:(k,l)=>l.forEach(([id,d])=>store.put(k,id,d))};
  const S=TABS.find(t=>t[0]===tab)[2],x=stack[stack.length-1];
  return <Ctx.Provider value={v}><div className="app"><main ref={main}><S key={tab}/></main><nav aria-label="Main">{TABS.map(([k,n])=><button key={k} aria-current={tab===k?'page':undefined} onClick={()=>{setStack([]);tab===k?main.current.scrollTo({top:0}):go(k)}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]}/></svg>{n}</button>)}</nav></div>
    {x&&<Sheet key={stack.length+(x.b?x.b.id:x.type)+x.type} title={x.type==='book'?(lib[x.b.id]?SNAME[lib[x.b.id].status]||'Owned':'Not on your shelves'):x.type==='no'?'Not for me':'Add a book'} onClose={close}>{x.type==='book'?<BookSheet b0={x.b}/>:x.type==='no'?<NoSheet b={x.b}/>:<AddSheet t={x.t}/>}</Sheet>}
    {toast&&<div className="toast" role="status" key={toast.k}><span>{toast.m}</span>{toast.undo&&<button onClick={()=>{toast.undo();setToast(null)}}>{toast.label||'Undo'}</button>}</div>}</Ctx.Provider>}
openStore().then(s=>ReactDOM.createRoot(document.getElementById('root')).render(<App store={s}/>));
})();
