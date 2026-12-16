// What two readers have in common, worked out on the phone from both libraries.
(function(root){
const{total}=root.Engine,rated=r=>root.Engine.rated(r),sc=b=>rated(b.r)>=3?total(b.r):b.quick?b.quick*10:0;
const side=(eng,books,signals,prefs)=>({books,P:eng.profile(books,signals||[],prefs||{genres:{Erotica:'less'},weights:{}}),by:Object.fromEntries(books.map(b=>[b.id,b]))});
// Half from how close the scores are on books both have scored, half from genres; the scores count for more as the overlap grows.
function match(A,B){const shared=A.books.filter(b=>sc(b)&&B.by[b.id]&&sc(B.by[b.id])).map(b=>({b,a:sc(b),z:sc(B.by[b.id])})).map(x=>({...x,d:Math.abs(x.a-x.z)}));
  const ga=A.P.G.a,gb=B.P.G.a,ks=new Set([...Object.keys(ga),...Object.keys(gb)]);let dot=0,na=0,nb=0;for(const k of ks){const p=ga[k]||0,q=gb[k]||0;dot+=p*q;na+=p*p;nb+=q*q}const gen=na&&nb?(dot/Math.sqrt(na*nb)+1)/2:.5;
  const n=shared.length,agree=n?1-Math.min(1,shared.reduce((s,x)=>s+x.d,0)/n/20):0,w=n/(n+3),pct=Math.round(100*Math.max(.05,Math.min(.99,w*agree+(1-w)*gen)));
  const both=[...ks].filter(k=>(ga[k]||0)>.08&&(gb[k]||0)>.08).sort((x,y)=>ga[y]+gb[y]-ga[x]-gb[x]);
  return{pct:A.books.length<3||B.books.length<3?null:pct,n,sure:n>=3,shared:shared.sort((x,y)=>y.a+y.z-x.a-x.z),agree:shared.slice().sort((x,y)=>x.d-y.d||y.a-x.a)[0],clash:shared.slice().sort((x,y)=>y.d-x.d)[0],both}}
const say=p=>p>=90?'Same brain':p>=78?'Very close':p>=64?'Plenty in common':p>=48?'Half and half':p>=30?'Good for arguments':'Opposite shelves';
// New to both of you, picked so that neither is bored: the lower of the two guesses counts most.
function blend(eng,A,B,seed,name){const pa=eng.candidates(A.books,[],A.P).pool.slice(0,500),pb=eng.candidates(B.books,[],B.P).pool,rb=new Map(pb.map((x,i)=>[x.b.id,i])),both=[];
  const one=x=>(eng.predict(A.P,x)||{total:32}).total,two=x=>(eng.predict(B.P,x)||{total:32}).total;const L=new Map(pa.map(x=>[x.b.id,x.b]));for(const x of pb.slice(0,500))if(!L.has(x.b.id)&&!A.by[x.b.id])L.set(x.b.id,x.b);
  for(const b of L.values()){if(A.by[b.id]||B.by[b.id]||!rb.has(b.id)||b.k>1||b.p>0&&b.p<60||/scripts?\b|journal|workbook/i.test(b.t))continue;const p=one(b),q=two(b);both.push({b,s:Math.min(p,q)+.4*Math.max(p,q)-Math.min(rb.get(b.id),3000)/900})}
  both.sort((x,y)=>y.s-x.s);const au=new Set(),top=[];for(const x of both){const a=x.b.a.split(',')[0];if(au.has(a))continue;au.add(a);top.push(x);if(top.length>=36)break}
  const r=root.Fun.rng(seed),ids=top.map((x,i)=>[i+r()*16,x.b.id]).sort((x,y)=>x[0]-y[0]).slice(0,12).map(x=>x[1]);return{id:'blend:'+seed,name:'You and '+name,sub:'New to both of you, picked to please both',motif:'twins',ink:root.Fun.INKS.lilac,ids}}
// Their favorites that you have not read, best bet for you first.
const borrow=(eng,A,B)=>B.books.filter(b=>(sc(b)>=36||b.fav)&&(!A.by[b.id]||A.by[b.id].status==='want')).map(b=>({b,z:sc(b),e:(eng.predict(A.P,b)||{}).total||0})).sort((x,y)=>(y.e+y.z*.5)-(x.e+x.z*.5)).slice(0,20);
const quiz=(B,seed)=>root.Fun.shuffle(B.books.filter(b=>rated(b.r)>=3),seed).slice(0,5);
root.Social={side,match,say,blend,borrow,quiz,sc};
})(typeof window!=='undefined'?window:globalThis);
