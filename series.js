// Puts the books of a series in order. Works from the series names in the catalogue, which are not always spelled the same way
// ("Farseer Trilogy", "The Farseer Trilogy") and sometimes hold two series at once ("Discworld, #9; Rincewind").
(function(root){
const fold=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/['’]/g,'').replace(/&/g,'and').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const TAIL=/ (trilogy|series|saga|cycle|chronicles|duology|quartet|quintet|tetralogy|sequence|novels|books)$/;
// Other names the catalogue uses for the same series.
const ALSO={'peter grant':'rivers of london','slepkabota dienasgramatas':'murderbot diaries'};
const norm=n=>{let x=fold(n).replace(/^(the|a) /,'');while(TAIL.test(x))x=x.replace(TAIL,'');return ALSO[x]||x};
const SET=/box(ed)? ?set|boxset|\bset #?\d|omnibus|collection|trilogy|complete |books? \d+ ?[-–]| \/ |,? part (\d|one|two|three)|prologue|sampler|excerpt|sneak peek|companion|\bseries by\b|volumes? \d+ ?[-–]|\d ?[-–] ?\d+$/i;
const who=b=>fold((b.a||'').split(',')[0]),title=b=>fold(b.t.split(/[:(]/)[0]);
// The series a book belongs to: [{n: name, k: place in it}]
let known;const look=b=>{if(!known){known=new Map();for(const r of root.LATER||[])known.set(fold(r[2])+'|'+fold(r[5]||r[3]).split(' ').pop(),r)}return known.get(fold(b.t)+'|'+who(b).split(' ').pop())};
function names(b){if(!b.s){const r=look(b),m=!r&&b.t.match(/\(([^()#]+?),?\s*#(\d+(?:\.\d+)?)(?![\d-])/);return r?[{n:r[0],k:r[1]}]:m?[{n:m[1].trim(),k:+m[2]}]:[]}const p=b.s.split(';'),o=[];p.forEach((x,i)=>{const m=x.match(/^(.*?)[\s,]*#\s*(\d+(?:\.\d+)?)(.*)$/);if(m&&m[1].trim())o.push({n:m[1].trim(),k:+m[2],part:/part/i.test(m[3])});else{const n=x.replace(/[\s,]*#.*$/,'').trim();if(n)o.push({n,k:i===p.length-1?b.k||0:0,part:/#/.test(x)})}});return o}
const cache=new WeakMap();
function index(eng){let ix=cache.get(eng);if(ix)return ix;ix=new Map();for(const b of eng.byId.values())for(const s of names(b)){const k=norm(s.n);if(!ix.has(k))ix.set(k,[]);ix.get(k).push({b,k:s.k,n:s.n,part:s.part})}cache.set(eng,ix);return ix}
// Two authors can use one series name. Keep books that share an author with this one, then add others only where they continue the numbering
// (Harry Potter 8, the last Dune books), never where the numbers clash.
function mine(all,b){const people=x=>(x.b.a||'').split(',').map(fold),gr=[];
  for(const x of all){const p=people(x),hit=gr.filter(g=>p.some(a=>g.p.has(a)));const g=hit[0]||{p:new Set(),l:[]};if(!hit.length)gr.push(g);for(const h of hit.slice(1)){h.l.forEach(y=>g.l.push(y));h.p.forEach(a=>g.p.add(a));gr.splice(gr.indexOf(h),1)}p.forEach(a=>g.p.add(a));g.l.push(x)}
  const num=g=>new Set(g.l.filter(x=>x.k&&!SET.test(x.b.t)).map(x=>x.k));gr.sort((x,y)=>num(y).size-num(x).size);
  const a=gr[0];if(a&&num(a).size>1)for(let on=true;on;){on=false;for(const g of gr.slice(1)){const A=num(a),G=[...num(g)];if(G.length&&A.has(1)&&!G.some(k=>A.has(k))&&G.some(k=>A.has(k-1))){a.l.push(...g.l);g.p.forEach(p=>a.p.add(p));gr.splice(gr.indexOf(g),1);on=true;break}}}
  const p=people({b});return(gr.find(g=>g.l.some(x=>x.b.id===b.id))||gr.find(g=>p.some(q=>g.p.has(q)))||{l:[]}).l}
// more: extra books for this series, from later.js or Open Library, as {b,k}
function build(eng,b,s,lib,more){const key=norm(s.n),all=(index(eng).get(key)||[]).slice(),have=new Set(all.map(x=>x.b.id));
  for(const x of Object.values(lib||{}))if(!have.has(x.id))for(const y of names(x))if(norm(y.n)===key)all.push({b:x,k:y.k,n:y.n,part:y.part});all.forEach((x,i)=>all[i]={...x});
  if(!all.some(x=>x.b.id===b.id))all.push({b,k:s.k,n:s.n});
  const l=mine(all,b),main=[],extra=[],T=new Map();
  const w=x=>(lib&&lib[x.b.id]?1e9:0)+(x.b.cnt||0);l.sort((x,y)=>w(y)-w(x));for(const x of l){const set=x.part||SET.test(x.b.t),t=title(x.b),full=fold(x.b.t);if(set||T.has(full)||(T.has(t)&&T.get(t)===x.k&&x.k)){extra.push(x);continue}T.set(full,x.k);T.set(t,x.k);main.push(x)}
  // Two or more books bound together carry the number of the first one. They are longer than it, or name it and then some.
  for(const x of main.slice())if(x.k>=1&&main.some(y=>y!==x&&y.k===x.k&&(y.b.cnt||0)>=(x.b.cnt||0)&&((x.b.p>1.6*y.b.p&&y.b.p>0)||(fold(x.b.t).includes(title(y.b))&&fold(x.b.t)!==fold(y.b.t))))){main.splice(main.indexOf(x),1);extra.push(x)}
  // One book under two titles (Rivers of London, Midnight Riot): same place, same length.
  for(const x of main.slice())if(x.k>=1&&x.b.p>0&&main.some(y=>y!==x&&y.k===x.k&&y.b.p===x.b.p&&w(y)>=w(x)&&main.indexOf(y)<main.indexOf(x))){main.splice(main.indexOf(x),1);extra.push(x)}
  for(const x of main.slice())if(norm(x.b.t)===key&&main.some(y=>y!==x&&y.k===x.k&&(y.b.cnt||0)>0)&&(x.b.p>700||main.some(y=>y!==x&&y.k===x.k&&(y.b.cnt||0)>(x.b.cnt||0)))){main.splice(main.indexOf(x),1);extra.push(x)}
  // A series that is only known as a set still deserves its one row.
  if(!main.length&&extra.length)main.push(...extra.splice(0,1));
  for(const x of more||[]){const t=title(x.b);if(x.k>0&&!main.some(y=>y.k===x.k)){const z=main.find(y=>!(y.k>0)&&title(y.b)===t);if(z){z.k=x.k;continue}}if(T.has(t)||T.has(fold(x.b.t))||x.k>0&&main.some(y=>y.k===x.k))continue;T.set(t,x.k);main.push({b:x.b,k:x.k,n:s.n,late:true})}
  const numbered=main.filter(x=>x.k>0).sort((x,y)=>x.k-y.k||(x.b.y||9999)-(y.b.y||9999)),loose=main.filter(x=>!(x.k>0)).sort((x,y)=>(x.b.y||9999)-(y.b.y||9999));
  const got=new Set(numbered.map(x=>Math.floor(x.k))),max=numbered.length?Math.floor(numbered[numbered.length-1].k):0,gaps=[];if(max<=80)for(let i=1;i<=max;i++)if(!got.has(i))gaps.push(i);
  const c={};l.forEach(x=>{c[x.n]=(c[x.n]||0)+1});const name=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];
  const given=(root.LATER||[]).find(r=>norm(r[0])===key);return{key,name:given?given[0]:name?name[0]:s.n,list:numbered,loose,extra,gaps}}
// Rows of later.js for this series. A catalogue book with the same title wins, so its cover, genres and ratings are used.
const later=(eng,s,b)=>{const key=norm(s.n),kin=new Set((index(eng).get(key)||[]).map(x=>who(x.b)).concat(who(b)));return(root.LATER||[]).filter(r=>norm(r[0])===key&&(kin.has(fold(r[3]))||kin.has(fold(r[5])))).map(r=>{const a=r[5]||r[3],hit=eng.match(r[2],a);return{k:r[1],b:hit||stub(r,b.g)}})};
// A book made from a later.js row. Its id has to stay the same, because libraries are saved under it.
const stub=(r,g)=>({id:'l'+norm(r[0]).replace(/ /g,'-')+'-'+fold(r[2]).replace(/ /g,'-').slice(0,40),t:r[2],a:r[5]||r[3],s:r[0],k:r[1],y:r[4],p:0,avg:0,cnt:0,g:(g||[]).slice(0,5),core:-1});
/* ---------- one author ---------- */
// "Kurt Vonnegut Jr." and "Kurt Vonnegut", "Renée Ahdieh" and "Renee Ahdieh" are the same person.
const akey=a=>fold(a).replace(/ (jr|sr)$/,'').replace(/ /g,'');
const NOBODY=new Set(['','anonymous','unknown','unknownauthor','various','more']);
const authors=b=>(b.a||'').split(',').map(x=>x.trim()).filter(Boolean).map(a=>({a,real:!NOBODY.has(akey(a))}));
const by=(b,k)=>(b.a||'').split(',').some(a=>akey(a)===k);
// The catalogue's "not English" mark is wrong for plenty of English books (Cujo, Christine), so only another alphabet counts.
const foreign=b=>b.x&&/[^\u0000-\u024f\u2000-\u206f]/.test(b.t);
const acache=new WeakMap();
function aindex(eng){let m=acache.get(eng);if(m)return m;m=new Map();for(const b of eng.byId.values())for(const a of new Set((b.a||'').split(',').map(akey)))m.has(a)?m.get(a).push(b):m.set(a,[b]);acache.set(eng,m);return m}
// Everything by one author: series in order, then books that stand alone, then sets and foreign editions.
function author(eng,name,lib){const key=akey(name),all=(aindex(eng).get(key)||[]).slice(),have=new Set(all.map(b=>b.id));
  for(const b of Object.values(lib||{}))if(!have.has(b.id)&&by(b,key)){all.push(b);have.add(b.id)}
  const keys=new Map();for(const b of all)for(const s of names(b)){const k=norm(s.n);if(!keys.has(k))keys.set(k,{b,s})}
  // Series known only from later.js
  for(const r of root.LATER||[])if(akey(r[5]||r[3])===key&&!keys.has(norm(r[0])))keys.set(norm(r[0]),{b:{id:'-',t:'',a:name,g:[]},s:{n:r[0],k:0},bare:true});
  const groups=[],used=new Set(),extra=[],seen=new Set(),take=x=>{used.add(x.b.id);seen.add(title(x.b))};
  const built=[...keys.values()].map(({b,s,bare})=>{const r=build(eng,b,s,lib,later(eng,s,b));const mineOnly=x=>x.b.id!=='-'&&by(x.b,key)&&!(foreign(x.b)&&!(lib&&lib[x.b.id]));return{s,b:bare?(r.list[0]||{b}).b:b,name:r.name,list:[...r.list,...r.loose].filter(mineOnly),extra:r.extra.filter(x=>by(x.b,key))}}).sort((x,y)=>y.list.length-x.list.length);
  for(const g of built){const l=g.list.filter(x=>!used.has(x.b.id));g.extra.forEach(x=>{if(!used.has(x.b.id)){used.add(x.b.id);extra.push(x)}});if(l.length>1&&l.length>=g.list.length/2){l.forEach(take);groups.push({...g,list:l})}}
  const solo=[];for(const x of built.flatMap(g=>g.list).concat(all.map(b=>({b,k:0}))).sort((x,y)=>(y.b.cnt||0)-(x.b.cnt||0))){if(used.has(x.b.id))continue;used.add(x.b.id);const t=title(x.b),own=lib&&lib[x.b.id];if(!own&&(foreign(x.b)||SET.test(x.b.t)||seen.has(t))){extra.push(x);continue}seen.add(t);solo.push({b:x.b,k:0})}
  solo.sort((x,y)=>(x.b.y||9999)-(y.b.y||9999));groups.sort((x,y)=>Math.max(...y.list.map(z=>z.b.cnt||0))-Math.max(...x.list.map(z=>z.b.cnt||0)));
  return{key,groups,solo,extra,all:[...groups.flatMap(g=>g.list),...solo]}}
root.Series={author,authors,akey,title,SET,names,norm,build,index,later,stub,fold};
if(typeof module!=='undefined')module.exports=root.Series;
})(typeof window!=='undefined'?window:globalThis);
