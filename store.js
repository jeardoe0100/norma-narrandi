// Where the library is kept. On claude.ai: the viewer's private database rows. In the iPhone app or a plain browser: on the device.
(function(){
const KEY='nn-library-v1';
function base(){const s={books:{},signals:{},meta:{},ready:false,mode:'',subs:new Set(),err:null};s.emit=()=>s.subs.forEach(f=>f());s.subscribe=f=>{s.subs.add(f);return()=>s.subs.delete(f)};return s}
function local(mode){
  const s=base();s.mode=mode;let raw=null;try{raw=window.NN_INITIAL||localStorage.getItem(KEY)}catch(e){}
  try{const d=raw?JSON.parse(raw):null;if(d)for(const k of['books','signals','meta'])s[k]=d[k]||{}}catch(e){}
  let t;const save=()=>{clearTimeout(t);t=setTimeout(()=>{const data=JSON.stringify({books:s.books,signals:s.signals,meta:s.meta});
    if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:'save',data}));else try{localStorage.setItem(KEY,data)}catch(e){s.err&&s.err('This browser is not letting the app save.')}},250)};
  s.put=(k,id,doc)=>{s[k]={...s[k],[id]:doc};s.emit();save()};s.del=(k,id)=>{const o={...s[k]};delete o[id];s[k]=o;s.emit();save()};s.pending=()=>0;s.ready=true;return s}
function cloud(db,uid){
  const s=base();s.mode='cloud';const col={books:db.collection('data/users/'+uid),signals:db.collection('data/users/'+uid+'/lists/signals'),meta:db.collection('data/users/'+uid+'/lists/meta')};
  const q=new Map(),busy=new Set(),got={};let running=0,fails=0;
  for(const k in col)col[k].onSnapshot(snap=>{
      const o={};for(const d of snap.docs)if(d.exists)o[d.id]=d.data();
      // A change still on its way out wins over what the server last had.
      for(const[key,v]of q){const[kk,id]=key.split('|');if(kk===k){if(v.doc)o[id]=v.doc;else delete o[id]}}
      for(const key of busy){const[kk,id]=key.split('|');if(kk===k&&!q.has(key)){if(s[k][id])o[id]=s[k][id];else delete o[id]}}
      s[k]=o;if(!snap.metadata.fromCache)got[k]=1;s.ready=!!(got.books&&got.signals&&got.meta);s.emit()},
    e=>{s.dead=e.code;s.err&&s.err('The connection to your saved library was lost. Reopen the app to keep saving.');s.emit()});
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function pump(){
    if(running>=3)return;const now=Date.now();let pick=null,soon=1e9;
    for(const[key,v]of q){if(busy.has(key))continue;if(v.at<=now){pick=key;break}soon=Math.min(soon,v.at-now)}
    if(!pick){if(soon<1e9)setTimeout(pump,soon+5);return}
    const v=q.get(pick);q.delete(pick);busy.add(pick);running++;const[k,id]=pick.split('|');const ref=col[k].doc(id);setTimeout(pump,0);
    for(let i=0;;i++){try{await(v.doc?ref.set(v.doc):ref.delete());break}catch(e){
      if((e.code==='resource_exhausted'||e.code==='unavailable')&&i<6){await wait(600*2**i+Math.random()*400);continue}
      if(!fails++||fails%20===0)s.err&&s.err(e.code==='quota_exceeded'?'Your saved library is full. Remove some books to add more.':'That change could not be saved.');break}}
    busy.delete(pick);running--;pump();if(!q.size&&!busy.size)s.emit()}
  const push=(k,id,doc,d)=>{q.set(k+'|'+id,{doc,at:Date.now()+d});setTimeout(pump,d+5)};
  s.put=(k,id,doc)=>{doc=JSON.parse(JSON.stringify(doc));s[k]={...s[k],[id]:doc};s.emit();push(k,id,doc,450)};
  s.del=(k,id)=>{const o={...s[k]};delete o[id];s[k]=o;s.emit();push(k,id,null,0)};
  s.pending=()=>q.size+busy.size;return s}
window.openStore=async function(){
  if(window.NN_NATIVE)return local('phone');
  if(!window.claude||!window.claude.use)return local('browser');
  try{const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);const id=db&&user?await user.id():null;return id?cloud(db,id):local('browser')}catch(e){return local('browser')}};
})();
