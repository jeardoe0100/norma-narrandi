// The phone's side of Friends. Keeps the account, sends library changes up, brings other devices' changes down.
// The library on the phone stays the one the app reads; without an account nothing here does anything.
(function(){
const LS='nn-cloud-v1',can=!window.NN_NATIVE&&!(window.claude&&window.claude.use)&&/^https?:$/.test(location.protocol);
let st={};try{st=JSON.parse(localStorage.getItem(LS))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(st))}catch(e){}};
const subs=new Set(),C={can,ready:null,home:null,libs:{},err:'',busy:false,card:null};const emit=()=>{C.v=(C.v||0)+1;subs.forEach(f=>f())};
C.on=f=>{subs.add(f);return()=>subs.delete(f)};
Object.defineProperties(C,{me:{get:()=>st.token?{uid:st.uid,name:st.name,code:st.code,key:st.key}:null},pending:{get:()=>Object.keys(st.dirty||{}).length},at:{get:()=>st.at||0}});
C.call=async(op,b)=>{let r;try{r=await fetch('/api/nn',{method:'POST',headers:{'Content-Type':'application/json',...(st.token?{Authorization:'Bearer '+st.token}:{})},body:JSON.stringify({...b,op})})}catch(e){throw new Error('No connection. Try again when you are online.')}
  let d={};try{d=await r.json()}catch(e){}if(r.status===401&&st.token){const{uid,name,key}=st;st={was:{uid,name,key}};save();C.home=null;emit()}if(!r.ok)throw new Error(d.error||'The friends server did not answer. Try again.');return d};
C.status=async()=>{if(!can)return;try{const r=await fetch('/api/nn'),d=await r.json();C.ready=!!d.ready}catch(e){C.ready=C.ready||false;C.offline=!navigator.onLine}emit()};

let store,put,del,t,running=false,again=false;
const KINDS=['books','signals','meta'],LOCAL=new Set(['meta|fresh']);
const mark=(k,id)=>{const x=k+'|'+id;if(!st.token||!KINDS.includes(k)||LOCAL.has(x))return;st.dirty=st.dirty||{};st.dirty[x]=Date.now()+(st.off||0);save();clearTimeout(t);t=setTimeout(C.sync,2200)};
C.attach=s=>{store=s;if(!can||s.mode==='cloud')return;put=s.put;del=s.del;s.put=(k,id,d)=>{put(k,id,d);mark(k,id)};s.del=(k,id)=>{del(k,id);mark(k,id)};
  if(st.token){C.ready=true;setTimeout(()=>C.sync().then(C.refresh),600)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&st.token)C.sync().then(C.refresh)});addEventListener('online',()=>st.token&&C.sync())};
// Everything already on this phone goes up once. A copy is kept aside first, in case anything about the first sync is unwanted.
function link(d,fresh){try{localStorage.setItem('nn-before-sync',JSON.stringify({app:'norma-narrandi',v:1,at:new Date().toISOString().slice(0,10),books:store.books,signals:store.signals,meta:store.meta}))}catch(e){}
  st={token:d.token,uid:d.uid,name:d.name,code:d.code,key:d.key||st.key,since:0,init:true,dirty:{}};
  for(const k of KINDS)for(const id in store[k])if(!LOCAL.has(k+'|'+id)){const x=store[k][id]||{};st.dirty[k+'|'+id]=fresh?Date.now():Math.max(1,x.ratedAt||0,x.added||0,x.at||0)}save();emit()}
C.join=async b=>{const d=await C.call('join',b);link(d,true);await C.sync();await C.refresh();return d};
C.signin=async key=>{const d=await C.call('signin',{key});d.key=key.toUpperCase().trim();link(d,false);await C.sync();await C.refresh();return d};
C.sync=async()=>{if(!st.token||!store)return;if(running){again=true;return}running=true;C.busy=true;emit();let lastCard=st.cardWas;
  try{for(let n=0;n<60;n++){const D=st.dirty||{},ks=Object.keys(D).slice(0,120),sent=ks.map(k=>{const i=k.indexOf('|'),a=k.slice(0,i),id=k.slice(i+1);return{k,u:D[k],d:(store[a]||{})[id]||null}});
      let card;try{card=C.card&&C.card()}catch(e){}const cs=card&&JSON.stringify(card);
      const r=await C.call('sync',{since:st.since||0,init:!!st.init,ch:sent,...(cs&&cs!==lastCard?{card}:{})});if(!st.token)return;if(cs)lastCard=st.cardWas=cs;st.off=r.now-Date.now();
      for(const c of sent)if(st.dirty[c.k]===c.u)delete st.dirty[c.k];
      for(const c of r.ch){if(st.dirty[c.k]>c.u)continue;delete st.dirty[c.k];const i=c.k.indexOf('|'),a=c.k.slice(0,i),id=c.k.slice(i+1);if(c.d){if(JSON.stringify((store[a]||{})[id])!==JSON.stringify(c.d))put(a,id,c.d)}else if((store[a]||{})[id])del(a,id)}
      st.since=r.rev;st.at=Date.now();save();if(!Object.keys(st.dirty).length){if(st.init){delete st.init;save()}break}}
    C.err=''}catch(e){C.err=e.message}finally{running=false;C.busy=false;emit();if(again){again=false;clearTimeout(t);t=setTimeout(C.sync,1500)}}};
C.refresh=async()=>{if(!st.token)return;try{const h=await C.call('home');if(!st.token)return;C.home=h;C.err='';if(h.me.name!==st.name||h.me.code!==st.code){st.name=h.me.name;st.code=h.me.code;save()}
    // A buddy read follows the page you set on the book itself.
    for(const d of h.buddies){const b=store.books[d.b.id];if(!b)continue;const p=b.status==='read'?100:b.p>0&&b.page>0?Math.min(99,Math.round(b.page/b.p*100)):0,was=(d.pr[st.uid]||{}).p||0;if(p>was){d.pr[st.uid]={p,at:Date.now()};C.call('progress',{id:d.id,p}).catch(()=>{})}}
  }catch(e){C.err=e.message}emit()};
C.lib=async uid=>{const c=C.libs[uid];if(c&&Date.now()-c.at<20000)return c;const r=await C.call('friend',{uid,rev:c?c.rev:undefined});const n=r.same?{...c,at:Date.now()}:{rev:r.rev,books:r.books.map(b=>({...b,g:b.g||[],r:b.r||{}})),at:Date.now()};C.libs[uid]=n;emit();return n};
C.act=async(op,b)=>{const r=await C.call(op,b);await C.refresh();return r};
C.out=async erase=>{try{await C.call(erase?'erase':'signout')}catch(e){if(erase)throw e}st=erase?{}:{was:{uid:st.uid,name:st.name,key:st.key}};save();C.home=null;C.libs={};emit()};
C.was=()=>st.was||null;
window.Cloud=C;
})();
