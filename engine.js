// Recommendation engine. Runs on the device; no network.
// Book row: {id,t,s,k,a,y,p,avg,cnt,g:[genre names],x:non-English,core:index|-1}
(function(root){
const CATS=['characters','relationships','communication','prose','world','tropes','plot','pacing','payoff','impact'];
const SKIP=/box(ed)? ?set|\bsampler\b|study guide|sparknotes|cliffs ?notes|coloring book|penguin readers|modern critical|\bcompanion\b|ultimate guide|official illustrated|\btrilogy\b|\bomnibus\b|\bcollection\b|^the complete|\bcomplete works\b| \/ |books? \d+ ?[-–] ?\d+|\bultimate hitchhiker|\bseries by\b|\bprologue\b|, part \d+$|\bpart (one|two|three)\b|\bsneak peek\b|\bexcerpt\b|graphic novel/i;
const last=a=>(a||'').split(',')[0].trim().toLowerCase();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;

function avgOf(r,w){let s=0,n=0;for(const c of CATS)if(r&&r[c]){const q=(w&&w[c])??1;s+=r[c]*q;n+=q}return n?s/n:0}
// Score out of 50. Skipped categories are left out and the rest are scaled up.
function total(r){const a=avgOf(r);return a?Math.round(a*10):0}
const rated=r=>CATS.filter(c=>r&&r[c]).length;

function Engine(catalog,factors){
  const K=factors.k,N=factors.n,bin=typeof atob==='function'?atob(factors.b64):Buffer.from(factors.b64,'base64').toString('binary');
  const V=new Float32Array(N*K);
  for(let i=0;i<N*K;i++){let b=bin.charCodeAt(i);if(b>127)b-=256;V[i]=b*factors.scale[i%K]}
  const core=i=>V.subarray(i*K,i*K+K);
  const byId=new Map(catalog.map(b=>[b.id,b]));
  // Stand-ins for books the six million ratings do not cover: the author's other books, then the genres.
  const gs={},as={};
  const addTo=(m,k,v)=>{const e=m[k]||(m[k]={v:new Float32Array(K),n:0});for(let j=0;j<K;j++)e.v[j]+=v[j];e.n++};
  const gcount={};
  for(const b of catalog){for(const g of b.g)gcount[g]=(gcount[g]||0)+1;if(b.core>=0){const v=core(b.core);for(const g of b.g)addTo(gs,g,v);addTo(as,last(b.a),v)}}
  for(const m of[gs,as])for(const k in m)for(let j=0;j<K;j++)m[k].v[j]/=m[k].n;
  const cache=new Map();
  function vec(b){
    if(b.core>=0)return core(b.core);
    const c0=byId.get(b.id);if(c0&&c0.core>=0)return core(c0.core);
    const key=b.id;if(cache.has(key))return cache.get(key);
    const o=new Float32Array(K);let w=0;
    const add=(v,q)=>{for(let j=0;j<K;j++)o[j]+=v[j]*q;w+=q};
    for(const id of b.sim||[]){const s=byId.get(id);if(s&&s.core>=0)add(core(s.core),1.5)}
    const au=as[last(b.a)];if(au)add(au.v,1.5);
    for(const g of b.g||[])if(gs[g])add(gs[g].v,1/(b.g.length));
    if(w)for(let j=0;j<K;j++)o[j]/=w;
    cache.set(key,o);return o}
  const norm=v=>{let s=0;for(let j=0;j<K;j++)s+=v[j]*v[j];return Math.sqrt(s)||1e-9};
  const dot=(a,b)=>{let s=0;for(let j=0;j<K;j++)s+=a[j]*b[j];return s};
  const cos=(a,b)=>dot(a,b)/(norm(a)*norm(b));
  const idf=g=>clamp(Math.log(catalog.length/(gcount[g]||catalog.length/20))/4,.2,1);
  const jac=(a,b)=>{if(!a.length||!b.length)return 0;let i=0,u=0;const B=new Set(b);for(const g of a){if(B.has(g))i+=idf(g);u+=idf(g)}for(const g of b)if(!a.includes(g))u+=idf(g);return u?i/u:0};
  const sim=(a,b)=>.7*Math.max(0,cos(vec(a),vec(b)))+.3*jac(a.g||[],b.g||[]);

  // Turn everything known about the reader into signed evidence, -1 (dislike) to +1 (love).
  function evidence(books,signals,prefs,upto){
    const w=prefs.weights||{},R=books.filter(b=>rated(b.r)>=3),mid=R.length>=5?.5*3.2+.5*mean(R.map(b=>avgOf(b.r,w))):3.2;
    const ev=[],inLib=new Set(books.map(b=>b.id));
    for(const b of books){let s=null,why='';
      if(rated(b.r)>=3){s=clamp((avgOf(b.r,w)-mid)/1.4,-1,1);if(s>=0)s=Math.max(s,.08);why='rated'}
      else if(b.quick){s=clamp((b.quick-3.1)/2,-1,1);why='quick'}
      else if(b.status==='reading'||b.status==='want'){s=.35;why=b.status}
      else if(b.status==='read'){s=.15;why='read'}
      else if(b.owned){s=.15;why='owned'}
      if(b.status==='dnf'){s=Math.min(s??0,-.5);why='dnf'}
      if(s===null)continue;
      if(b.fav)s=Math.min(1.2,s+.3);
      ev.push({b,s,why,at:b.ratedAt||b.added||0})}
    for(const f of signals){if(inLib.has(f.b.id)&&f.v!==-1)continue;if(f.v===-1)ev.push({b:f.b,s:(f.why||[]).some(x=>x[0]==='g'||x[0]==='a')?-.25:-.4,why:'no',fb:f,at:f.at});else if(f.v===1)ev.push({b:f.b,s:.5,why:'more',fb:f,at:f.at})}
    return upto?ev.filter(e=>e.at<=upto):ev}

  function genreTaste(ev,prefs,raw){
    const s={},n={};
    for(const e of ev){const gs=e.b.g||[],named=e.fb&&(e.fb.why||[]).filter(x=>x.startsWith('g:')).map(x=>x.slice(2));
      for(const g of gs){if(named&&named.length&&!named.includes(g))continue;const q=named&&named.length?-1.6:e.s;s[g]=(s[g]||0)+q;n[g]=(n[g]||0)+1}}
    const o={};for(const g in s)o[g]=s[g]/(n[g]+2);
    if(!raw)for(const g in prefs.genres||{}){const m=prefs.genres[g];o[g]=(o[g]||0)+(m==='less'?-.6:m==='more'?.4:m==='never'?-2:0)}
    return{a:o,n}}

  function profile(books,signals,prefs,upto){
    prefs=prefs||{};const ev=evidence(books,signals,prefs,upto),G=genreTaste(ev,prefs);
    const u=new Float32Array(K);let W=0;
    for(const e of ev){const v=vec(e.b);for(let j=0;j<K;j++)u[j]+=v[j]*e.s;W+=Math.abs(e.s)}
    if(W)for(let j=0;j<K;j++)u[j]/=Math.sqrt(W);
    const au={};for(const e of ev){const a=last(e.b.a);const named=e.fb&&(e.fb.why||[]).includes('a');au[a]=(au[a]||0)+(named?-3:e.s*.5)}
    const R=books.filter(b=>rated(b.r)>=3),cm={};for(const c of CATS){const x=R.map(b=>b.r[c]).filter(Boolean);cm[c]=x.length?(mean(x)*x.length+3.3)/(x.length+1):3.3}
    return{ev,G,u,au,R,cm,prefs,never:new Set(Object.keys(prefs.genres||{}).filter(g=>prefs.genres[g]==='never'))}}

  // Estimate each category from the most similar books already rated.
  function predict(P,b){
    const R=P.R.filter(x=>x.id!==b.id);if(R.length<3)return null;
    const S=R.map(x=>[x,Math.pow(sim(x,b),2)]).sort((x,y)=>y[1]-x[1]).slice(0,12),cats={};
    const lift=clamp((b.avg||3.95)-3.95,-.6,.5)*.5;
    for(const c of CATS){const w0=.6/Math.sqrt(R.length);let s=P.cm[c]*w0,w=w0;for(const[x,q]of S)if(x.r[c]){s+=x.r[c]*q;w+=q}cats[c]=clamp(s/w+lift,1,5)}
    return{cats,total:Math.round(mean(CATS.map(c=>cats[c]))*10)}}

  const gScore=(P,b)=>{let s=0,w=0;for(const g of b.g){const q=idf(g);s+=(P.G.a[g]||0)*q;w+=q}return w?s/w:0};
  function because(P,b){
    const v=vec(b);let best=null,bs=0;
    for(const e of P.ev)if(e.s>0&&e.b.id!==b.id){const q=e.s*(.2+Math.max(0,cos(vec(e.b),v))+.5*jac(e.b.g||[],b.g));if(q>bs){bs=q;best=e}}
    const liked=b.g.filter(g=>(P.G.a[g]||0)>.12).sort((x,y)=>P.G.a[y]*idf(y)-P.G.a[x]*idf(x)).slice(0,2);
    return{book:best&&best.b,why:best&&best.why,genres:liked}}

  // Every book this reader could be shown, scored and sorted. recommend() and the mixes in fun.js both draw from it.
  function candidates(books,signals,P,opt){
    opt=opt||{};const have=new Set(books.map(b=>b.id)),no=new Set(signals.map(f=>f.b.id));
    const names=new Set(books.concat(signals.map(f=>f.b)).map(b=>key(b)));
    const ser={},held=new Set(books.concat(signals.map(f=>f.b)).map(b=>b.s).filter(Boolean));for(const b of books)if(b.s&&(b.status==='read'||b.status==='reading')){const bad=(b.quick&&b.quick<=2)||(rated(b.r)>=3&&avgOf(b.r)<2.6);const e=ser[b.s]||(ser[b.s]={max:0,bad:false});e.max=Math.max(e.max,b.k||0);e.bad=e.bad||bad}
    const pool=[],next=[];
    const cold=P.ev.length===0;let m=0,m2=0,c=0;
    for(const b of catalog.concat(opt.extra||[])){
      if(b.x||have.has(b.id)||no.has(b.id)||SKIP.test(b.t)||names.has(key(b)))continue;
      if(b.g.some(g=>P.never.has(g)))continue;
      if(opt.genre&&!b.g.includes(opt.genre))continue;
      if(opt.maxPages&&(!b.p||b.p>opt.maxPages))continue;
      if((P.au[last(b.a)]||0)<=-2)continue;
      if(b.s){const e=ser[b.s];if(e){if(!e.bad&&b.k>e.max&&b.k<=e.max+1)next.push(b);continue}if(b.k>1||held.has(b.s))continue}
      const cf=dot(P.u,vec(b))*(b.core>=0?1:.8);m+=cf;m2+=cf*cf;c++;pool.push({b,cf})}
    const mu=m/(c||1),sd=Math.sqrt(Math.max(1e-12,m2/(c||1)-mu*mu))||1;
    const tone=clamp(P.ev.length/4,0,1);
    for(const x of pool){const b=x.b;x.gs=gScore(P,b);
      x.z=cold?0:Math.min(5,(x.cf-mu)/sd);
      x.score=.5*x.z+3.2*x.gs+.9*clamp((b.avg||3.8)-3.9,-1,.6)+(1-tone)*.22*Math.log10(1+(b.cnt||0))+.5*clamp(P.au[last(b.a)]||0,-1,1)}
    pool.sort((x,y)=>y.score-x.score);
    return{pool,next}}

  function recommend(books,signals,prefs,opt){
    opt=opt||{};const P=profile(books,signals,prefs),n=opt.n||24,{pool,next}=candidates(books,signals,P,opt);
    const top=pool.slice(0,260);
    const base=mean(CATS.map(q=>P.cm[q]));
    const W=(prefs&&prefs.weights)||{};
    for(const x of top){x.pred=predict(P,x.b);if(x.pred)x.score+=1.1*(avgOf(x.pred.cats,W)-base)}
    top.sort((x,y)=>y.score-x.score);
    // Pick one at a time, marking down repeats of an author, series or genre mix.
    const out=[],au=new Set(),sr=new Set();
    const known=new Set(P.ev.filter(e=>e.s>0).flatMap(e=>e.b.g||[]));
    while(out.length<n&&top.length){
      const stretch=!opt.genre&&P.ev.length>=4&&out.length%6===5;let bi=-1,bs=-1e9;
      for(let i=0;i<top.length;i++){const x=top[i];if(au.has(last(x.b.a))||(x.b.s&&sr.has(x.b.s)))continue;
        let rep=0;for(const o of out.slice(-8))rep=Math.max(rep,jac(o.b.g,x.b.g));
        let q=x.score-1.1*rep;if(stretch)q+=2.2*x.b.g.filter(g=>!known.has(g)&&(P.G.a[g]||0)>=0).reduce((s,g)=>s+idf(g),0)/(x.b.g.length||1);
        if(q>bs){bs=q;bi=i}}
      if(bi<0)break;const x=top.splice(bi,1)[0];au.add(last(x.b.a));if(x.b.s)sr.add(x.b.s);
      out.push({b:x.b,pred:x.pred,because:because(P,x.b),stretch})}
    next.sort((a,b)=>a.k-b.k);const sn=new Set(),nx=[];for(const b of next)if(!sn.has(b.s)){sn.add(b.s);nx.push({b,pred:predict(P,b),because:because(P,b)})}
    return{list:out,next:nx,P}}

  const fold=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/['’.]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function key(b){return b._k||(b._k=fold((b.t||'').split(/[:(]/)[0])+'|'+fold(last(b.a)).split(' ').pop())}
  function search(q,n){
    const f=fold(q);if(f.length<2)return[];const tk=f.split(' '),o=[];
    for(const b of catalog){const t=b._t||(b._t=fold(b.t)),h=b._h||(b._h=' '+t+' '+fold(b.a)+' '+fold(b.s));
      let ok=true;for(const w of tk)if(!h.includes(' '+w)){ok=false;break}if(!ok)continue;
      let s=Math.log10(1+(b.cnt||0));if(t===f)s+=6;else if(t.startsWith(f))s+=2.5;if(fold(last(b.a))===f)s+=2;if(b.x)s-=1;if(SKIP.test(b.t))s-=2;if(b.k>1)s-=.2*Math.min(b.k,5);o.push([s,b])}
    return o.sort((x,y)=>y[0]-x[0]).slice(0,n||40).map(x=>x[1])}
  function match(t,a){const k=key({t,a});for(const b of catalog)if(key(b)===k)return b;return null}
  return{recommend,candidates,because,profile,predict,search,match,genreTaste,evidence,byId,key,similar:(b,n,ok)=>{const v=vec(b);return catalog.filter(x=>x.core>=0&&x.id!==b.id&&!x.x&&(!ok||ok(x))&&!SKIP.test(x.t)).map(x=>[cos(v,core(x.core))+.3*jac(x.g,b.g),x]).sort((p,q)=>q[0]-p[0]).slice(0,n).map(x=>x[1])}}}
const row=(r,G,core)=>({id:'b'+r[0],gid:r[0],t:r[1],s:r[2],k:r[3],a:r[4],y:r[5],p:r[6],avg:r[7],cnt:r[8],g:r[9].map(i=>G[i]),x:!!r[10],core});
root.Engine=Object.assign(Engine,{CATS,total,avgOf,rated,row});
if(typeof module!=='undefined')module.exports=root.Engine;
})(typeof window!=='undefined'?window:globalThis);
