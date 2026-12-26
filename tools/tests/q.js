require('/home/claude/sample.js');global.Fun=require('/home/claude/norma-narrandi/fun.js');const Z=require('/home/claude/norma-narrandi/quiz.js');const bs=Object.values(books);
for(const q of Z.Q)if(q[3].length!==5||!Engine.CATS.includes(q[0]))console.log('BAD',q);
for(const[t,a]of[['Gone Girl','Gillian Flynn'],['Words of Radiance','Brandon Sanderson'],['Educated','Tara Westover'],['Pride and Prejudice','Jane Austen']]){const b=books[(eng.match(t,a)).id]||eng.match(t,a);const q=Z.build(b,bs,20,'1');console.log('\n#',t,q.length,JSON.stringify(Z.tags(b)));q.forEach(x=>console.log(' ',x.c.slice(0,5),x.q))}
// every book yields exactly 10 / 20 questions, no leftovers in braces
let bad=0,i=0;for(const b of eng.byId.values()){if(i++%7)continue;for(const st of['read','dnf'])for(const n of[10,20]){const q=Z.build({...b,status:st},bs,n,'x');if(q.length!==n||new Set(q.map(x=>x.id)).size!==n||q.some(x=>/[{}]|undefined/.test(x.q+x.o.map(o=>o.a).join())))bad++}}console.log('bad sets',bad,'of',i);
const q=Z.build(bs[0],bs,20,'1');console.log(Z.grade(q,Object.fromEntries(q.map((x,i)=>[x.id,i%6]))));
const why={};for(const b of eng.byId.values())for(const st of['read','dnf','reading'])for(const n of[10,20]){const q=Z.build({...b,status:st},bs,n,'x');if(q.length!==n){const cs=Engine.CATS.filter(c=>q.filter(x=>x.c===c).length<n/10).join();const k=st+n+cs+JSON.stringify(Object.keys(Z.tags(b)));why[k]=(why[k]||0)+1}else if(q.some(x=>/[{}]|undefined/.test(x.q+x.o.map(o=>o.a).join())))why.brace=(why.brace||0)+1}
console.log(Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,8));
