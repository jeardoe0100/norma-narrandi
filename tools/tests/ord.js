// Reading orders: every id in an order exists once, every book is found or can be made, and no world swallows another author's series.
require('./s.js');const fs=require('fs'),R='/home/claude/norma-narrandi/';const w=globalThis;w.window=undefined;
new Function('window',fs.readFileSync(R+'later.js','utf8'))(w);const Se=require(R+'series.js'),O=require(R+'orders.js');
const eng=Engine(cat,JSON.parse(fs.readFileSync(R+'factors.json')));let bad=0;const no=(...x)=>{bad++;console.log('BAD',...x)};const miss=[];
for(const x of O.all){const I=x.rows.map(r=>r.i);if(new Set(I).size!==I.length)no(x.id,'repeated id');
  x.rows.forEach((r,i)=>{if(i&&r.y<x.rows[i-1].y)no(x.id,'release years out of order at',r.t[0]);if(!(r.y>1900&&r.y<2027))no(x.id,r.t[0],'year')});
  for(const[k]of O.orders(x)){const q=O.seq(x,k);for(const i of q)if(!I.includes(i))no(x.id,k,'unknown id',i);if(new Set(q).size!==q.length)no(x.id,k,'repeats a book');const left=I.filter(i=>!q.includes(i));if(left.length)console.log(' ',x.id,k,'any time:',left.map(i=>x.rows.find(r=>r.i===i).t[0]).join('; '));if(O.order(eng,x,k,{}).list.some(r=>!r||!r.b))no(x.id,k,'no book')}
  const B=O.books(eng,x,{}),seen=new Set();for(const r of B){if(seen.has(r.b.id))no(x.id,'two rows share',r.b.t);seen.add(r.b.id);if(O.of(r.b)!==x)no(x.id,r.b.t,'leads to',(O.of(r.b)||{}).id);if(r.b.cnt&&Math.abs((r.b.y||r.y)-r.y)>4)console.log('  year?',x.id,r.t[0],r.y,'catalogue',r.b.y);if(!r.b.cnt)miss.push([x.id,r])}
  // Saving a made book and coming back must find it again.
  for(const r of B){const b=r.b,l={[b.id]:{...b,status:'read'}};if(O.books(eng,x,l).find(q=>q.i===r.i).b!==l[b.id])no(x.id,b.t,'not found once saved')}
  console.log(x.id.padEnd(15),x.rows.length,'books,',B.filter(r=>!r.b.cnt).length,'made,',O.orders(x).map(o=>o[0]).join(' '))}
const n={};for(const b of eng.byId.values()){const x=O.of(b);if(x)(n[x.id]=n[x.id]||new Set()).add(b.a.split(',')[0])}for(const k in n)console.log(k,[...n[k]].join(', '));
if(process.argv[2]==='rows')for(const[w,r]of miss)console.log(JSON.stringify([r.s,r.k,r.t[0],r.a,r.y]),r.b.id,(root=>root.find(l=>l[2]===r.t[0])?'LATER':'')(globalThis.LATER));
for(const q of['cosmere','the cosmere','stormlight','farseer','discworld','realm of the eld','lord of the rings','dark','fire','dune','acotar','six of','percy jackson'])console.log('find',q,'->',O.find(q).map(x=>x.name).join(' / '));
console.log(bad?bad+' PROBLEMS':'all good');process.exit(bad?1:0);
