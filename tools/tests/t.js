const A='http://127.0.0.1:8123/api/nn',assert=require('assert');const call=async(tok,op,b)=>{const r=await fetch(A,{method:'POST',headers:{...(tok?{Authorization:'Bearer '+tok}:{})},body:JSON.stringify({op,...b})});return{s:r.status,...await r.json()}};
const r5={characters:5,relationships:5,communication:4,prose:4,world:4,tropes:4,plot:4,pacing:4,payoff:4,impact:4};const bk=(id,x)=>({id,t:'Book '+id,a:'Some Author',g:['Fantasy'],p:300,...x});const ch=(id,d,u)=>({k:'books|'+id,u:u||Date.now(),d});
(async()=>{let x;
assert.equal((await call('', 'home')).s,401);
const a=await call('','join',{name:'Colin',ink:2});assert(a.token,JSON.stringify(a));
x=await call('','join',{name:'Sneaky'});assert.equal(x.s,400);assert(/friend code/.test(x.error));
x=await call('','join',{name:'colin',code:a.code});assert(/taken/.test(x.error));
const b=await call('','join',{name:'Sam',code:a.code.toLowerCase().replace(/(.{4})/,'$1-')});assert(b.token);const c=await call('','join',{name:'Ava',code:b.code});
x=await call(a.token,'home');assert.deepEqual(x.friends.map(f=>f.name),['Sam']);assert(x.fresh[b.uid]);await call(a.token,'hello');assert.deepEqual((await call(a.token,'home')).fresh,{});
// strangers cannot see each other
assert.equal((await call(a.token,'friend',{uid:c.uid})).s,403);assert.equal((await call(a.token,'recommend',{to:[c.uid],b:bk('b1')})).s,403);assert.equal((await call(a.token,'react',{uid:c.uid,id:'b1',r:1})).s,403);
// sync: first upload makes no news, notes and hidden books stay private
x=await call(b.token,'sync',{since:0,init:true,ch:[ch('b1',bk('b1',{status:'read',r:r5,notes:'SECRET',tags:['x']})),ch('b2',bk('b2',{status:'read',r:r5,priv:true}))]});assert.equal(x.rev,1);
x=await call(a.token,'home');assert.equal(x.feed.length,0);x=await call(a.token,'friend',{uid:b.uid});assert.equal(x.books.length,1);assert(!JSON.stringify(x).includes('SECRET')&&!JSON.stringify(x).includes('"tags"'));assert((await call(a.token,'friend',{uid:b.uid,rev:x.rev})).same);
x=await call(a.token,'who',{id:'b1'});assert.equal(x.who.length,1);assert.equal((await call(a.token,'who',{id:'b2'})).who.length,0);
// two devices, last change wins, deletes travel
const b2=await call('','signin',{key:b.key.toLowerCase()});assert(b2.token&&b2.uid===b.uid);assert.equal((await call('','signin',{key:'nope'})).s,400);
x=await call(b2.token,'sync',{since:0,ch:[]});assert.equal(x.ch.length,2);const t=Date.now();
await call(b.token,'sync',{since:1,ch:[ch('b3',bk('b3',{status:'reading'}),t)]});x=await call(b2.token,'sync',{since:1,ch:[ch('b3',bk('b3',{status:'want'}),t-5000)]});assert.equal(x.ch[0].d.status,'reading','older change must lose');
await call(b2.token,'sync',{since:x.rev,ch:[ch('b3',null,t+10)]});x=await call(b.token,'sync',{since:2,ch:[]});assert.equal(x.ch[0].d,null);
// feed
await call(b.token,'sync',{since:9,ch:[ch('b4',bk('b4',{status:'reading'}))]});x=await call(a.token,'home');assert.deepEqual(x.feed.map(f=>f.k),['start']);
await call(a.token,'react',{uid:b.uid,id:'b4',r:2});x=await call(b.token,'home');assert.deepEqual(x.feed.find(f=>f.id==='b4').re,[{by:a.uid,r:2}]);assert(!('b3'in x.feed));
// recommend, answer, settle by scoring
x=await call(a.token,'recommend',{to:[b.uid],b:bk('b9',{notes:'no'}),note:'Read this!',guess:44});assert.equal(x.n,1);x=await call(b.token,'home');assert.equal(x.inbox[0].note,'Read this!');assert.equal(x.inbox[0].st,'new');const id=x.inbox[0].id;
assert.equal((await call(c.token,'reply',{id,st:'no'})).s,400);await call(b.token,'reply',{id,st:'want'});
await call(b.token,'sync',{since:9,ch:[ch('b9',bk('b9',{status:'read',r:r5,finished:new Date().toISOString().slice(0,10)}))]});x=await call(a.token,'home');assert.equal(x.sent[0].sc,42);assert.equal(x.sent[0].st,'read');assert.equal(x.feed[0].sc,42);
// buddy read: comments past your page stay locked
x=await call(a.token,'buddy',{b:bk('b5'),who:[b.uid]});const bd=x.id;await call(a.token,'progress',{id:bd,p:60});await call(a.token,'say',{id:bd,t:'THE BUTLER'});x=await call(b.token,'home');let k=x.buddies[0].talk[0];assert(k.locked&&!k.t);await call(b.token,'progress',{id:bd,p:60});x=await call(b.token,'home');assert.equal(x.buddies[0].talk[0].t,'THE BUTLER');assert.equal((await call(c.token,'say',{id:bd,t:'hi'})).s,400);
await call(a.token,'unsay',{id:bd,c:x.buddies[0].talk[0].id});assert.equal((await call(b.token,'home')).buddies[0].talk.length,0);
// rename, new code, junk
assert(/taken/.test((await call(b.token,'rename',{name:'Ava'})).error));await call(b.token,'rename',{name:'Sammy',ink:5});const nc=await call(a.token,'newcode');assert.equal((await call(c.token,'add',{code:a.code})).s,400);x=await call(c.token,'add',{code:nc.code});assert.equal(x.name,'Colin');
for(const op of['_bd','__proto__','constructor','nope'])assert.equal((await call(a.token,op,{id:bd})).s,400,op);assert.equal((await call(a.token,'sync',{since:0,ch:[{k:'evil|x',u:1,d:{}},null,{k:'books|../x',u:1}]})).s,200);assert.equal((await fetch(A,{method:'POST',body:'{bad'})).status,400);
// erase leaves nothing behind
await call(b.token,'erase');assert.equal((await call(b.token,'home')).s,401);x=await call(a.token,'home');assert.deepEqual(x.friends.map(f=>f.name),['Ava']);assert.equal(x.sent.length,0);
for(let i=0;i<20;i++)x=await call('','join',{name:'zz'+i,code:'XXXXXXXX'});assert.equal(x.s,429);console.log('server: all good')})().catch(e=>{console.error(e);process.exit(1)});
