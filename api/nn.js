// The friends server: accounts, library sync, recommendations, buddy reads. Runs on Vercel next to the site.
// Storage is an Upstash Redis database connected to the Vercel project, which puts its address and password in the environment.
// Accounts are invite-only: the first person in needs nothing, everyone after that needs a friend's code.
const crypto=require('crypto');
const E=process.env,uk=Object.keys(E).find(k=>/(^|_)(KV_REST_API|REDIS_REST)_URL$/.test(k)),URL_=uk&&E[uk],TOKEN=uk&&E[uk.replace(/_URL$/,'_TOKEN')];
const K=(...a)=>'nn:'+a.join(':');
async function pipe(cmds){if(!cmds.length)return[];const r=await fetch(URL_.replace(/\/$/,'')+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+TOKEN,'Content-Type':'application/json'},body:JSON.stringify(cmds)});if(!r.ok)throw new Error('store '+r.status);const o=await r.json();for(const x of o)if(x.error)throw new Error(x.error);return o.map(x=>x.result)}
const one=async(...c)=>(await pipe([c]))[0];
const obj=a=>{if(!a)return{};if(!Array.isArray(a))return a;const o={};for(let i=0;i<a.length;i+=2)o[a[i]]=a[i+1];return o};
const J=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex'),rid=n=>crypto.randomBytes(n||9).toString('base64url');
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',word=n=>Array.from({length:n},()=>ABC[crypto.randomInt(ABC.length)]).join('');
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const text=(s,n)=>String(s??'').replace(/[\u0000-\u0008\u000b-\u001f]/g,'').trim().slice(0,n);
class No extends Error{constructor(m,c){super(m);this.code=c||400}}
const CATS=['characters','relationships','communication','prose','world','tropes','plot','pacing','payoff','impact'];
const rated=r=>CATS.filter(c=>r&&r[c]>0).length,total=r=>{const v=CATS.map(c=>r&&+r[c]||0).filter(Boolean);return v.length?Math.round(v.reduce((a,b)=>a+b)/v.length*10):0};
const ID=/^[\w.-]{1,90}$/;
// The public part of a book. Notes, shelves of your own and hidden books never get this far.
const FACE=['id','gid','t','s','k','a','y','p','avg','cnt','g','cov','ol','out','img','ap'],MORE=['status','r','quick','finished','started','page','fav','owned'];
const face=(b,more)=>{if(!b||!ID.test(b.id||'')||!b.t)throw new No('That book could not be read.');const o={};for(const k of more?[...FACE,...MORE]:FACE)if(b[k]!==undefined&&b[k]!==null&&b[k]!=='')o[k]=typeof b[k]==='string'?b[k].slice(0,300):b[k];o.g=(Array.isArray(b.g)?b.g:[]).slice(0,10).map(x=>String(x).slice(0,40));return o};
const pub=(uid,u)=>({uid,name:u.name,ink:+u.ink||0,seen:+u.seen||0,card:J(u.card)});
const limit=async(k,n,sec)=>{const[c]=await pipe([['INCR',K('rl',k)],['EXPIRE',K('rl',k),sec,'NX']]);if(c>n)throw new No('Too many tries. Wait a few minutes.',429)};
const friends=async(me,uid)=>{if(!await one('SISMEMBER',K('f',me),uid))throw new No('You are not friends on here.',403)};
const tie=(a,b,at)=>[['SADD',K('f',a),b],['SADD',K('f',b),a],['HSET',K('new',b),a,at],['HDEL',K('new',a),b]];

async function device(uid){const t=rid(24);await pipe([['SET',K('t',sha(t)),uid],['SADD',K('ut',uid),sha(t)]]);return t}
async function freshCode(uid){for(;;){const c=word(8);if(await one('SET',K('code',c),uid,'NX'))return c}}
const nameKey=n=>n.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');

const open={
  async join(b,ip){await limit('join:'+ip,12,900);const name=text(b.name,24);if(nameKey(name).length<2)throw new No('Pick a name with at least two letters.');
    const code=clean(b.code),host=code?await one('GET',K('code',code)):null,uid=rid(9);
    if(!host){if(code)throw new No('No one has that friend code. Check it and try again.');if(!await one('SET',K('first'),uid,'NX'))throw new No('You need a friend code to join. Ask a friend for theirs.')}
    if(!await one('SET',K('name',nameKey(name)),uid,'NX')){if(!host)await one('DEL',K('first'));throw new No('That name is taken. Try another.')}
    const key=[word(5),word(5),word(5),word(5)].join('-'),mine=await freshCode(uid),at=Date.now();
    await pipe([['HSET',K('u',uid),'name',name,'ink',Math.abs(b.ink|0)%11,'code',mine,'at',at,'seen',at],['SET',K('rk',sha(clean(key))),uid],['HSET',K('u',uid),'rk',sha(clean(key))],...(host?tie(uid,host,at):[])]);
    return{uid,name,code:mine,key,token:await device(uid)}},
  async signin(b,ip){await limit('in:'+ip,12,900);const uid=await one('GET',K('rk',sha(clean(b.key))));if(!uid)throw new No('That account key does not match anyone.');const u=obj(await one('HGETALL',K('u',uid)));return{uid,name:u.name,code:u.code,token:await device(uid)}}};

// One line in the feed per book: started, finished, scored. Later news about the same book replaces it.
function news(old,d){if(!d||d.priv)return null;const a=rated(d.r),t=total(d.r),was=old&&!old.priv?old:null;
  if(a>=3&&(!was||rated(was.r)<3||total(was.r)!==t))return{k:'score',sc:t,keep:was&&rated(was.r)>=3};
  const recent=!d.finished||Date.now()-new Date(d.finished).getTime()<45*864e5;
  if(d.status==='read'&&(!was||was.status!=='read')&&recent)return{k:'finish'};
  if(d.status==='reading'&&(!was||was.status!=='reading'))return{k:'start'};
  return null}

const signed={
  async sync(me,b){const ch=(Array.isArray(b.ch)?b.ch:[]).slice(0,300),now=Date.now(),lib=K('lib',me);let rev=+await one('GET',K('rev',me))||0,wrote=new Set();
    const ok=ch.filter(c=>c&&/^(books|signals|meta)\|[\w.-]{1,90}$/.test(c.k)&&c.u>0&&JSON.stringify(c.d||null).length<12000);
    if(ok.length){if(await one('HLEN',lib)>12000)throw new No('Your library has hit the size limit for sync.');
      const old=await one('HMGET',lib,...ok.map(c=>c.k)),put=[],ev=[],hits=[];const mine=ok.map((c,i)=>({c,o:J(old[i])})).filter(x=>!x.o||x.c.u>x.o.u);
      if(mine.length){rev=await one('INCR',K('rev',me));const rb=obj(await one('HGETALL',K('rb',me)));
        const es=obj(await one('HGETALL',K('ev',me)));
        for(const{c,o}of mine){put.push(c.k,JSON.stringify({u:Math.min(c.u,now+6e4),s:rev,d:c.d||null}));wrote.add(c.k);if(!c.k.startsWith('books|'))continue;const id=c.k.slice(6),d=c.d;
          if(!d||d.priv){if(es[id])ev.push(['HDEL',K('ev',me),id])}
          else if(!b.init){const n=news(o&&o.d,d);if(n){const p=J(es[id]);ev.push(['HSET',K('ev',me),id,JSON.stringify({b:face(d),k:n.k,sc:n.sc,at:n.keep&&p?p.at:now})])}}
          if(d&&rb[id])hits.push([J(rb[id])||[],d])}
        await pipe([['HSET',lib,...put],...ev]);
        if(Object.keys(es).length>70){const x=Object.entries(es).map(([k,v])=>[k,(J(v)||{}).at||0]).sort((p,q)=>q[1]-p[1]).slice(60).map(y=>y[0]);await one('HDEL',K('ev',me),...x)}
        // A recommendation settles itself when the reader scores the book.
        for(const[ids,d]of hits)for(const r of(await pipe(ids.map(i=>['GET',K('rec',i)]))).map(J)){if(!r)continue;const sc=rated(d.r)>=3?total(d.r):0,st=sc?'read':d.status==='dnf'?'dnf':d.status==='want'?'want':d.status==='reading'?'reading':d.status==='read'?'read':r.st;if(st!==r.st||sc!==(r.sc||0))await one('SET',K('rec',r.id),JSON.stringify({...r,st,sc,up:now}))}}}
    if(b.card){const c=JSON.stringify(b.card);if(c.length<6000)await one('HSET',K('u',me),'card',c)}
    const since=+b.since||0,out=[];if(rev>since+(wrote.size?1:0)||since>rev){const all=obj(await one('HGETALL',lib));for(const k in all){const v=J(all[k]);if(v&&(v.s>since||since>rev)&&!wrote.has(k))out.push({k,u:v.u,d:v.d})}}
    return{rev,ch:out,now}},

  async home(me){const now=Date.now(),[u,fl,nw,inn,outt,ub]=await pipe([['HGETALL',K('u',me)],['SMEMBERS',K('f',me)],['HGETALL',K('new',me)],['LRANGE',K('in',me),0,40],['LRANGE',K('out',me),0,40],['SMEMBERS',K('ub',me)],['HSET',K('u',me),'seen',now]]);const m=obj(u);
    const fs=fl.length?await pipe(fl.flatMap(f=>[['HGETALL',K('u',f)],['HGETALL',K('ev',f)],['HGETALL',K('re',f)]])):[],F=[],feed=[];
    const cheers=(o,id)=>Object.entries(o).filter(([k])=>k.startsWith(id+'|')).map(([k,v])=>({by:k.slice(id.length+1),r:+v}));
    fl.forEach((f,i)=>{const a=obj(fs[i*3]);if(!a.name)return;F.push(pub(f,a));const e=obj(fs[i*3+1]),r=obj(fs[i*3+2]);for(const id in e){const v=J(e[id]);if(v)feed.push({uid:f,id,...v,re:cheers(r,id)})}});
    const[me_ev,me_re]=(await pipe([['HGETALL',K('ev',me)],['HGETALL',K('re',me)]])).map(obj);for(const id in me_ev){const v=J(me_ev[id]),re=cheers(me_re,id);if(v)feed.push({uid:me,id,...v,re})}
    const known=new Set([me,...F.map(f=>f.uid)]),recs=async l=>l.length?(await one('MGET',...l.map(i=>K('rec',i)))).map(J).filter(r=>r&&known.has(r.from)&&known.has(r.to)):[];
    const bd=[];for(const id of ub){const[a,p,c]=await pipe([['GET',K('bd',id)],['HGETALL',K('bdp',id)],['LRANGE',K('bdc',id),0,120]]),d=J(a);if(!d)continue;const pr=obj(p);for(const k in pr)pr[k]=J(pr[k]);const at=(pr[me]||{}).p||0;
      bd.push({...d,pr,talk:c.map(J).filter(Boolean).map(x=>x.by===me||x.p<=at?x:{id:x.id,by:x.by,p:x.p,at:x.at,locked:true})})}
    const names={};for(const d of bd)for(const x of d.who)if(!known.has(x))names[x]=1;const nl=Object.keys(names),nv=nl.length?await pipe(nl.map(x=>['HMGET',K('u',x),'name','ink'])):[];
    return{me:{uid:me,name:m.name,ink:+m.ink||0,code:m.code},friends:F,fresh:obj(nw),feed:feed.sort((a,b)=>b.at-a.at).slice(0,60),inbox:await recs(inn),sent:await recs(outt),buddies:bd.sort((a,b)=>b.at-a.at),others:Object.fromEntries(nl.map((x,i)=>[x,{uid:x,name:nv[i][0]||'Someone',ink:+nv[i][1]||0}])),now}},

  async friend(me,b){await friends(me,b.uid);const rev=+await one('GET',K('rev',b.uid))||0;if(rev&&rev===b.rev)return{rev,same:true};const all=obj(await one('HGETALL',K('lib',b.uid))),books=[];for(const k in all)if(k.startsWith('books|')){const d=(J(all[k])||{}).d;if(d&&!d.priv&&d.t)try{books.push(face(d,true))}catch(e){}}return{rev,books}},
  async who(me,b){if(!ID.test(b.id||''))throw new No('Unknown book.');const fl=await one('SMEMBERS',K('f',me));if(!fl.length)return{who:[]};const r=await pipe(fl.map(f=>['HGET',K('lib',f),'books|'+b.id]));return{who:fl.map((f,i)=>{const d=(J(r[i])||{}).d;return d&&!d.priv?{uid:f,status:d.status,owned:!!d.owned,r:d.r||{},quick:d.quick||0,page:d.page||0,p:d.p||0}:null}).filter(Boolean)}},

  async add(me,b){await limit('add:'+me,20,900);const uid=await one('GET',K('code',clean(b.code)));if(!uid)throw new No('No one has that friend code. Check it and try again.');if(uid===me)throw new No('That is your own code. Send it to a friend.');await pipe(tie(me,uid,Date.now()));return{name:await one('HGET',K('u',uid),'name')}},
  async hello(me){await one('DEL',K('new',me));return{}},
  async unfriend(me,b){await pipe([['SREM',K('f',me),b.uid],['SREM',K('f',b.uid),me]]);return{}},

  async recommend(me,b){const bk=face(b.b),to=[...new Set(Array.isArray(b.to)?b.to:[])].slice(0,20);if(!to.length)throw new No('Pick at least one friend.');for(const f of to)await friends(me,f);await limit('rec:'+me,60,3600);const at=Date.now();
    for(const f of to){const id=rid(8),L=J((await one('HGET',K('lib',f),'books|'+bk.id)))||{},d=L.d&&!L.d.priv?L.d:null,sc=d&&rated(d.r)>=3?total(d.r):0,g=Math.round(+b.guess);const old=J(await one('HGET',K('rb',f),bk.id))||[];
      await pipe([['SET',K('rec',id),JSON.stringify({id,from:me,to:f,b:bk,note:text(b.note,280),guess:g>=10&&g<=50?g:0,at,st:sc?'read':'new',sc})],['LPUSH',K('in',f),id],['LTRIM',K('in',f),0,80],['LPUSH',K('out',me),id],['LTRIM',K('out',me),0,80],['HSET',K('rb',f),bk.id,JSON.stringify([id,...old].slice(0,10))]])}
    return{n:to.length}},
  async reply(me,b){const r=J(await one('GET',K('rec',text(b.id,20))));if(!r||r.to!==me)throw new No('That recommendation is gone.');const st=['want','no','read','reading'].includes(b.st)?b.st:r.st;await one('SET',K('rec',r.id),JSON.stringify({...r,st,re:b.re===undefined?r.re:text(b.re,200),up:Date.now()}));return{}},
  async react(me,b){if(b.uid!==me)await friends(me,b.uid);if(!ID.test(b.id||''))throw new No('Unknown book.');const f=b.id+'|'+me;await(b.r>0&&b.r<7?one('HSET',K('re',b.uid),f,b.r|0):one('HDEL',K('re',b.uid),f));return{}},

  async buddy(me,b){const bk=face(b.b),who=[...new Set(Array.isArray(b.who)?b.who:[])].slice(0,7);if(!who.length)throw new No('Pick at least one friend.');for(const f of who)await friends(me,f);if(await one('SCARD',K('ub',me))>=20)throw new No('That is a lot of buddy reads. Finish one first.');const id=rid(8),all=[me,...who];await pipe([['SET',K('bd',id),JSON.stringify({id,b:bk,by:me,who:all,at:Date.now()})],...all.map(f=>['SADD',K('ub',f),id])]);return{id}},
  async progress(me,b){const d=await this._bd(me,b.id),p=Math.max(0,Math.min(100,Math.round(+b.p||0)));await one('HSET',K('bdp',d.id),me,JSON.stringify({p,at:Date.now()}));return{}},
  async say(me,b){const d=await this._bd(me,b.id),t=text(b.t,600);if(!t)throw new No('Write something first.');await limit('say:'+me,60,600);const at=(J(await one('HGET',K('bdp',d.id),me))||{}).p||0,p=Math.max(0,Math.min(100,Math.round(b.p===undefined?at:+b.p||0)));await pipe([['LPUSH',K('bdc',d.id),JSON.stringify({id:rid(6),by:me,p,t,at:Date.now()})],['LTRIM',K('bdc',d.id),0,199]]);return{}},
  async unsay(me,b){const d=await this._bd(me,b.id);for(const x of await one('LRANGE',K('bdc',d.id),0,199)){const v=J(x);if(v&&v.id===b.c&&v.by===me)await one('LREM',K('bdc',d.id),1,x)}return{}},
  async leave(me,b){const d=await this._bd(me,b.id),who=d.who.filter(x=>x!==me);await pipe([['SREM',K('ub',me),d.id],['HDEL',K('bdp',d.id),me],who.length?['SET',K('bd',d.id),JSON.stringify({...d,who})]:['DEL',K('bd',d.id),K('bdp',d.id),K('bdc',d.id)]]);return{}},
  async _bd(me,id){const d=J(await one('GET',K('bd',text(id,20))));if(!d||!d.who.includes(me))throw new No('That buddy read is gone.');return d},

  async rename(me,b){const u=obj(await one('HGETALL',K('u',me))),name=text(b.name,24)||u.name;if(nameKey(name).length<2)throw new No('Pick a name with at least two letters.');if(nameKey(name)!==nameKey(u.name)){if(!await one('SET',K('name',nameKey(name)),me,'NX'))throw new No('That name is taken. Try another.');await one('DEL',K('name',nameKey(u.name)))}await one('HSET',K('u',me),'name',name,'ink',b.ink===undefined?u.ink:Math.abs(b.ink|0)%11);return{name}},
  async newcode(me){const old=await one('HGET',K('u',me),'code'),c=await freshCode(me);await pipe([['HSET',K('u',me),'code',c],['DEL',K('code',old)]]);return{code:c}},
  async signout(me,b,tok){await pipe([['DEL',K('t',sha(tok))],['SREM',K('ut',me),sha(tok)]]);return{}},
  // Removes the account and everything stored for it. The library on the phone is untouched.
  async erase(me){const[u,fl,ts,ub]=await pipe([['HGETALL',K('u',me)],['SMEMBERS',K('f',me)],['SMEMBERS',K('ut',me)],['SMEMBERS',K('ub',me)]]),m=obj(u);for(const id of ub)await this.leave(me,{id}).catch(()=>{});
    await pipe([...fl.map(f=>['SREM',K('f',f),me]),...ts.map(t=>['DEL',K('t',t)]),['DEL',K('name',nameKey(m.name||'')),K('code',m.code),K('rk',m.rk),...['u','f','ut','lib','rev','ev','re','new','in','out','rb','ub'].map(x=>K(x,me))]]);return{}}};

module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');const send=(c,o)=>{res.statusCode=c;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
  try{
    const ready=!!(URL_&&TOKEN);if(req.method==='GET'){let db=false;if(ready)try{db=await one('PING')==='PONG'}catch(e){console.error('nn ping',e.message)}return send(200,{ok:true,ready:db,connected:ready})}if(req.method!=='POST')return send(405,{error:'POST only'});if(!ready)return send(503,{error:'Friends is not switched on yet.',ready});
    let b=req.body;if(b===undefined){let s='';for await(const c of req)s+=c;b=s}if(typeof b==='string'||Buffer.isBuffer(b))b=JSON.parse(b.toString()||'{}');b=b||{};const op=String(b.op||'');
    if(Object.hasOwn(open,op))return send(200,await open[op](b,String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'?').split(',')[0].trim()));
    const tok=String(req.headers.authorization||'').replace(/^Bearer /,''),me=tok&&await one('GET',K('t',sha(tok)));if(!me)return send(401,{error:'Signed out. Use your account key to sign back in.'});
    if(op[0]==='_'||!Object.hasOwn(signed,op))return send(400,{error:'Unknown request'});await limit('u:'+me,240,60);return send(200,await signed[op](me,b,tok))
  }catch(e){if(e instanceof No)return send(e.code,{error:e.message});if(e instanceof SyntaxError)return send(400,{error:'Bad request'});console.error('nn',e.message);return send(500,{error:'The friends server had a problem. Try again.'})}};
