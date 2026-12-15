// The playful layer: jacket art, daily and weekly mixes, reader types, facts, stamps and recaps.
// Everything here is worked out on the device from the library and the catalogue. No network, no saved state.
(function(root){
const E0=root.Engine,CATS=E0.CATS,{total,avgOf,rated}=E0;
const score=b=>rated(b.r)?total(b.r):b.quick?b.quick*10:0;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const median=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[s.length>>1]:0};
const num=n=>Math.round(n).toLocaleString('en-US');
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// Same seed, same picks: this is what keeps a mix still all day and changes it overnight.
function rng(seed){let a=hash(seed);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(l,seed)=>{const r=rng(seed);return l.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const monday=day=>{const[y,m,d]=day.split('-').map(Number),x=new Date(y,m-1,d);x.setDate(x.getDate()-(x.getDay()+6)%7);return ymd(x)};
const low=g=>g==='LGBTQ+'||g==='Christian fiction'?g:g.toLowerCase();
const writer=b=>b.a.split(',')[0];

/* ---------- jacket art ---------- */
const C={ink:'#12251c',cream:'#fff3dc',tomato:'#ff5c38',marigold:'#ffc233',pink:'#ff9fc5',sky:'#86c9ff',lime:'#b9e05c',lilac:'#b8a2ff',teal:'#17907a',blue:'#2546c9',plum:'#4b1f6b',wine:'#8e1d3f',mint:'#8fe0c2'};
// [cloth, shape, shape, small accent, lettering]
const CLOTH=[[/Horror|Vampire|Dark/,[['#2b1024',C.tomato,'#7d2346',C.cream,C.cream],['#3a0d16','#f0a38a',C.tomato,C.cream,C.cream]]],
 [/Romance|Erotica|Chick|romance/,[[C.pink,C.wine,C.cream,C.tomato,'#4a0f24'],[C.tomato,C.pink,C.cream,C.wine,'#3a0d16'],[C.wine,C.pink,C.tomato,C.cream,C.cream]]],
 [/Science fiction|Space|Dystopia|Time/,[[C.blue,C.sky,C.marigold,C.cream,C.cream],['#10204f',C.tomato,C.sky,C.marigold,C.cream],[C.sky,C.blue,C.cream,C.tomato,'#10204f']]],
 [/Mystery|Detective|Crime|Thriller|Suspense/,[[C.marigold,C.ink,C.tomato,C.cream,C.ink],['#1c2430',C.marigold,'#54708a',C.tomato,C.cream],[C.lime,'#1c2430',C.cream,C.tomato,'#1c2430']]],
 [/fantasy|Magic|Dragon|Myth|Magical/i,[[C.plum,C.marigold,C.lilac,C.pink,C.cream],[C.lilac,C.plum,C.cream,C.tomato,'#2c0f44'],['#0f5c4c',C.lime,C.marigold,C.cream,C.cream]]],
 [/Classics|Literary|Plays|Poetry/,[['#f6e3bd','#b3321b',C.teal,C.ink,C.ink],[C.teal,'#f6e3bd',C.marigold,C.tomato,C.cream],['#b3321b','#f6e3bd',C.marigold,C.ink,C.cream]]],
 [/Historical|War|History|Western/,[['#c4522a','#f6d28b','#5c1d10',C.cream,C.cream],['#f0c173','#8a3518',C.teal,C.cream,'#40170a']]],
 [/Children|Middle|Humor|Graphic|Manga/,[[C.mint,C.tomato,C.cream,C.blue,C.ink],[C.marigold,C.blue,C.cream,C.tomato,C.ink]]],
 [/Nonfiction|Science|Biography|Memoir|Psych|Phil|Business|Self|Tech|Politics|Essays/,[['#dcecf2','#1f6f8b',C.marigold,C.tomato,'#10303d'],['#14566e',C.sky,C.marigold,C.cream,C.cream]]]];
const PLAIN=[[C.lime,C.teal,C.cream,C.tomato,C.ink],[C.cream,C.tomato,C.teal,C.marigold,C.ink]];
const cloth=b=>{const h=hash(b.t);for(const g of b.g||[])for(const[r,o]of CLOTH)if(r.test(g))return o[h%o.length];return PLAIN[h%2]};
const R=(x,y,w,h,f,o)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o||''}/>`,O=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o||''}/>`,D=(d,f,o)=>`<path d="${d}" fill="${f}"${o||''}/>`,L=(d,s,w)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// Drawn on a 100 by 100 square that is cropped to fit. Only fixed shapes and our own colours ever reach this markup.
const ART={
 sun:(a,b,c)=>O(50,54,27,a)+times(5,i=>R(0,56+i*9,100,3.5+i,b))+O(79,20,4,c),
 arches:(a,b,c)=>[[38,a],[27,b],[16,c]].map(([r,f])=>D(`M${50-r} 100V${62-r*.2}a${r} ${r} 0 0 1 ${2*r} 0V100z`,f)).join(''),
 waves:(a,b,c)=>O(70,26,13,c)+times(4,i=>D(`M-10 ${50+i*14}q15-14 30 0t30 0 30 0 30 0V100H-10z`,i%2?b:a)),
 dots:(a,b,c)=>times(25,i=>O(14+i%5*18,14+(i/5|0)*18,i===13?9:6.2,i===13?c:i%2?b:a)),
 stack:(a,b,c)=>R(18,76,64,12,a)+R(25,63,56,12,b)+R(15,50,60,12,c)+R(28,37,52,12,a)+R(21,24,50,12,b)+R(30,11,8,12,c,' transform="rotate(8 34 17)"'),
 moon:(a,b,c)=>O(62,32,20,a)+O(54,27,17,b,' opacity="0"')+D('M0 72q26-26 52-4t52-8v46H0z',b)+D('M0 88q30-18 58-4t46-6v30H0z',a,' opacity=".85"')+O(20,22,2.2,c)+O(34,42,1.6,c)+O(88,58,2,c),
 eye:(a,b,c)=>D('M4 50Q50 4 96 50 50 96 4 50z',a)+O(50,50,21,b)+O(50,50,9,c)+times(5,i=>L(`M${18+i*16} ${14-Math.abs(i-2)*-4}v-9`,a,3)),
 steps:(a,b,c)=>times(5,i=>R(i*20,82-i*15,21,90,i%2?b:a))+O(22,28,12,c),
 petals:(a,b,c)=>times(8,i=>`<ellipse cx="50" cy="26" rx="10" ry="21" fill="${i%2?b:a}" transform="rotate(${i*45} 50 50)"/>`)+O(50,50,10,c),
 rings:(a,b,c)=>O(50,50,44,a)+O(50,50,33,b)+O(50,50,22,a)+O(50,50,11,c),
 pillars:(a,b,c)=>[46,70,90,60,78].map((h,i)=>R(7+i*18,100-h,14,h,i%2?b:a)).join('')+O(79,12,6,c),
 twins:(a,b,c)=>O(37,50,28,a)+O(63,50,28,b)+D('M50 25.200a28 28 0 0 1 0 49.600 28 28 0 0 1 0-49.600z',c),
 peaks:(a,b,c)=>O(74,24,11,c)+D('M-6 100L32 34l38 66z',a)+D('M36 100l32-48 38 48z',b)+D('M32 34l12 21-9-3-6 6-8-5z',c),
 door:(a,b,c)=>R(0,78,100,22,b)+D('M32 78V40a18 18 0 0 1 36 0v38z',a)+D('M42 78V42a8 8 0 0 1 16 0v36z',c)+D('M42 78h16l22 22H20z',c,' opacity=".55"'),
 deep:(a,b,c)=>R(0,30,100,70,b)+D('M-5 31q12-10 24 0t24 0 24 0 24 0 24 0v8H-5z',a)+O(50,76,8,c)+L('M50 42v22',c,1.6),
 clock:(a,b,c)=>O(50,50,40,a)+O(50,50,32,b)+L('M50 50V28M50 50l15 9',c,5)+O(50,50,4,c),
 grid:(a,b,c)=>times(16,i=>{const x=i%4*25,y=(i/4|0)*25,k=(i*7+(i/4|0))%4;return D([`M${x} ${y}h25a25 25 0 0 1-25 25z`,`M${x} ${y}a25 25 0 0 0 25 25v-25z`,`M${x+25} ${y+25}h-25a25 25 0 0 1 25-25z`,`M${x+25} ${y+25}a25 25 0 0 0-25-25v25z`][k],[a,b,c,a][k])}),
 stray:(a,b,c)=>times(12,i=>O(16+i%4*17,24+(i/4|0)*17,6,i%2?a:b))+O(84,80,10,c)};
const MOTIFS=Object.keys(ART);
const art=(kind,p)=>(ART[kind]||ART.sun)(p[1],p[2],p[3]);
const motif=s=>MOTIFS[hash('m'+s)%MOTIFS.length];
const INKS={night:[C.plum,C.marigold,C.lilac,C.pink,C.cream],rose:[C.pink,C.wine,C.cream,C.tomato,'#4a0f24'],fire:[C.tomato,C.marigold,C.cream,C.wine,'#2c0a08'],sea:[C.blue,C.sky,C.marigold,C.cream,C.cream],sunny:[C.marigold,C.tomato,C.cream,C.blue,C.ink],leaf:[C.lime,C.teal,C.cream,C.tomato,C.ink],ice:[C.sky,C.blue,C.cream,C.tomato,'#10204f'],lilac:[C.lilac,C.plum,C.cream,C.tomato,'#2c0f44'],fog:[C.cream,C.tomato,C.teal,C.marigold,C.ink],pool:[C.teal,C.mint,C.marigold,C.cream,C.cream],mint:[C.mint,C.teal,C.cream,C.tomato,C.ink]};

/* ---------- mixes ---------- */
// Categories as readers feel them. Used for the mixes, the reader types and the stories.
const FEEL={characters:['People you will miss','Books with the strongest characters for you','eye','rose'],relationships:["It's all about them",'Bonds that drive the whole story','twins','lilac'],communication:['Great talkers','Sharp dialogue and loaded silences','waves','ice'],prose:['Lines worth underlining','Picked for the sentences','sun','fog'],world:['Places to get lost','Worlds that keep going after the last page','peaks','leaf'],tropes:['Old tricks, done well','Familiar patterns with a twist','grid','sunny'],plot:["Didn't see that coming",'Plots where every piece fits','door','fire'],pacing:['Just one more chapter','The ones that steal your evening','pillars','sea'],payoff:['Endings that land','Worth every page of build-up','rings','night'],impact:['Still thinking about it','They stay for a while','moon','pool']};
const TEXTURE=new Set(['Adventure','Contemporary','Action','Dark','Nonfiction','Magic','Suspense']);
const GINK=g=>{for(const[r,o]of CLOTH)if(r.test(g))return o[hash(g)%o.length];return PLAIN[hash(g)%2]};

// Pick n from a ranked list: mostly the top, shaken by the seed, one book per author and series.
function draw(list,n,seed,used){const au=new Set(),se=new Set(),top=[];
  for(const x of list){const b=x.b,a=writer(b);if(used&&used.has(b.id)||au.has(a)||(b.s&&se.has(b.s)))continue;au.add(a);if(b.s)se.add(b.s);top.push(x);if(top.length>=n*4)break}
  const r=rng(seed),m=top.length,o=top.map((x,i)=>[i+r()*m*.75,x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]).sort((a,b)=>b.score-a.score);
  if(used)o.forEach(x=>used.add(x.b.id));return o.map(x=>x.b.id)}

// Editions and tie-ins that make poor picks.
const ODD=/\bpart \d|annotated|piano|screenplay|\bscript\b|journal|workbook|essential tales|selected|cookbook|calendar/i;
function context(eng,books,signals,P){const pool=eng.candidates(books,signals,P).pool.filter(x=>(!x.b.p||x.b.p>48)&&!ODD.test(x.b.t)),at=new Map(pool.map(x=>[x.b.id,x]));let near=null;
  return{eng,books,P,pool,at,get near(){return near||(near=pool.slice(0,400).map(x=>({...x,pred:eng.predict(P,x.b)})))}}}

function mixes(K,day,salt){salt=salt||'';const{eng,books,P,pool,at}=K,s=day+salt,used=new Set(),out=[];
  const add=(id,name,sub,motif,ink,ids)=>{if(ids.length>=5)out.push({id,name,sub,motif,ink,ids})};
  const full=P.R.length>=3;
  const wk=monday(day);add('weekly:'+wk,'The Monday stack','Twelve picks, new every Monday','stack',INKS.fire,draw(pool,12,wk+salt,used));
  const liked=Object.keys(P.G.a).filter(g=>P.G.a[g]>.12&&!TEXTURE.has(g)&&!P.never.has(g)).sort((x,y)=>P.G.a[y]-P.G.a[x]).slice(0,6);
  const G=shuffle(liked,s+'g').slice(0,2).map(g=>()=>add('g:'+g,g+' mix','Because it keeps working on you',motif(g),GINK(g),draw(pool.filter(x=>x.b.g.slice(0,5).includes(g)),12,s+g,used)));
  const loved=P.ev.filter(e=>e.s>=.45&&e.why!=='no'&&e.why!=='more').map(e=>e.b);
  const A=shuffle(loved,s+'l').slice(0,2).map(b=>()=>add('l:'+b.id,'After '+b.t.split(/[:(]/)[0].trim(),'For when you miss it','twins',cloth(b),draw(eng.similar(b,70,x=>at.has(x.id)&&!(x.k>1)).map((x,i)=>({b:x,score:70-i})),10,s+b.id,used)));
  const cats=full?shuffle(CATS.slice().sort((x,y)=>P.cm[y]-P.cm[x]).slice(0,7),s+'c').slice(0,2).map(c=>()=>{const f=FEEL[c];add('c:'+c,f[0],f[1],f[2],INKS[f[3]],draw(K.near.filter(x=>x.pred).map(x=>({b:x.b,score:x.pred.cats[c]+(x.pred.cats[c]-x.pred.total/10)})).sort((x,y)=>y.score-x.score),10,s+c,used))}):[];
  const want=books.filter(b=>b.status==='want');
  const known=new Set(P.ev.filter(e=>e.s>0).flatMap(e=>e.b.g||[]));
  const F=shuffle([
   ()=>add('short','One-sitting reads','All under 220 pages','sun',INKS.sunny,draw(pool.filter(x=>x.b.p>40&&x.b.p<220),10,s+'sh',used)),
   ()=>add('long','Doorstoppers','Six hundred pages and up','pillars',INKS.sea,draw(pool.filter(x=>x.b.p>=600&&x.b.p<1600),10,s+'lo',used)),
   ()=>add('deep','Deep cuts','Highly rated, barely known','deep',INKS.pool,draw(pool.filter(x=>x.b.cnt>0&&x.b.cnt<9000&&x.b.avg>=4.1),10,s+'de',used)),
   ()=>add('time','Time machine','Written before 1960, still good','clock',INKS.fog,draw(pool.filter(x=>x.b.y&&x.b.y<1960),10,s+'ti',used)),
   ()=>add('lane','Outside your lane','Good books from genres you never pick','stray',INKS.mint,draw(pool.filter(x=>x.b.avg>=4&&x.b.cnt>2e4&&x.b.g.length&&x.b.g.slice(0,4).filter(g=>!TEXTURE.has(g)&&!known.has(g)).length>=2),10,s+'la',used)),
   ()=>add('famous','Everyone but you','Huge books you have not logged','dots',INKS.rose,draw(pool.filter(x=>x.b.cnt>4e5),10,s+'fa',used)),
   ()=>add('first','Start something long','Book one of a series','steps',INKS.leaf,draw(pool.filter(x=>x.b.s&&x.b.k===1&&x.b.avg>=3.9),10,s+'fi',used))],s+'f');
  const pile=()=>{if(want.length>=5)add('pile','Your pile, ranked','The books you saved, best bet first','stack',INKS.lilac,want.map(b=>[b,(eng.predict(P,b)||{total:b.avg*8}).total]).sort((x,y)=>y[1]-x[1]).slice(0,20).map(x=>x[0].id))};
  [G[0],A[0],cats[0],F[0],F[1],pile,G[1],cats[1],F[2],A[1],F[3]].forEach(f=>f&&f());return out}

const daily=(K,day,n)=>draw(K.pool.filter(x=>x.b.p>0),n||8,'pick'+day).sort((a,b)=>hash(day+a)-hash(day+b));
const blind=(K,day)=>shuffle(draw(K.pool.filter(x=>x.b.p>0&&x.b.y&&x.b.g.length>1),14,'blind'+day),'b'+day);
const faceoff=(K,seed)=>shuffle(draw(K.pool.filter(x=>x.b.cnt>2e4||K.pool.length<200),8,'face'+seed),seed);

// The mix maker. Each mood names the genres that carry it and the ones that spoil it.
const MOODS={Cozy:[/Humor|Women's|Contemporary romance|Children|Middle grade|Cooking|Nature|Chick/,/Horror|Dark|War|Crime|Thriller|Dystopia|Erotica/],Dark:[/Horror|Dark|Crime|Dystopia|Thriller/,/Humor|Children|Cooking/],Funny:[/Humor/,/Horror|War/],Swoony:[/omance|Chick/,/Horror|War/],Epic:[/High fantasy|Space|Mythology|Dragons|War/,/Short|Essays/],Brainy:[/Science$|Philosophy|Psychology|Essays|Politics|Science fiction|History$/,/Chick|Erotica/],Strange:[/Magical realism|Time travel|Paranormal|Mythology|Short stories/,/Business|Cooking/],Twisty:[/Mystery|Detective|Suspense|Thriller/,/Cooking|Poetry/],Tender:[/Coming of age|Memoir|LGBTQ|Literary fiction|Women's/,/Horror|Thriller/],Restless:[/Adventure|Action|Travel|Westerns|Space|Dragons/,/Self-help|Business/]};
const LENGTHS={any:['Any length',b=>true,''],short:['Under 250',b=>b.p>40&&b.p<250,'under 250 pages'],mid:['250 to 450',b=>b.p>=250&&b.p<=450,'mid-length'],long:['Over 450',b=>b.p>450,'and long']};
const ERAS={any:['Any time',b=>true,''],old:['Before 1970',b=>b.y&&b.y<1970,'from before 1970'],late:['1970 to 1999',b=>b.y>=1970&&b.y<2000,'from 1970 to 1999'],now:['2000 on',b=>b.y>=2000,'from this century']};
function custom(K,o,seed){const ms=o.moods.map(m=>MOODS[m]);
  const L=K.pool.filter(x=>LENGTHS[o.len][1](x.b)&&ERAS[o.era][1](x.b)&&ms.every(m=>!x.b.g.some(g=>m[1].test(g)))).map(x=>{const hit=ms.map(m=>x.b.g.findIndex(g=>m[0].test(g))).map(i=>i<0?0:1/(1+i*.18));return{b:x.b,hits:hit.filter(Boolean).length,score:x.score*.6+hit.reduce((a,b)=>a+b,0)*1.6}});
  let l=[];for(let need=ms.length;need>=0&&l.length<24;need--)l=L.filter(x=>x.hits>=Math.max(need,Math.min(1,ms.length)));
  l.sort((a,b)=>b.score-a.score);if(o.cat)l=l.slice(0,220).map(x=>({b:x.b,score:((K.eng.predict(K.P,x.b)||{cats:{}}).cats[o.cat]||3)*1.5+x.score*.4})).sort((a,b)=>b.score-a.score);
  const m=o.moods.map(x=>x.toLowerCase()),a=m.length>1?m.slice(0,-1).join(', ')+' and '+m[m.length-1]:m[0]||'',bits=[a,LENGTHS[o.len][2],ERAS[o.era][2]].filter(Boolean).join(', ')||'A bit of everything';
  const k=Object.keys(INKS),h=hash(bits+seed);return{id:'mine:'+h.toString(36),name:bits[0].toUpperCase()+bits.slice(1),sub:o.cat?'Made by you, weighted for '+RUB(o.cat).toLowerCase():'Made by you',motif:MOTIFS[h%MOTIFS.length],ink:INKS[k[(h>>5)%k.length]],ids:draw(l,12,bits+seed)}}
const RUB=c=>(root.RUBRIC||[]).find(x=>x.id===c)?.name||c;

/* ---------- reader type ---------- */
const NOUN={characters:'People Watcher',relationships:'Matchmaker',communication:'Eavesdropper',prose:'Sentence Collector',world:'Mapmaker',tropes:'Pattern Spotter',plot:'Clockmaker',pacing:'Page Sprinter',payoff:'Finale Hunter',impact:'Overthinker'};
const ADJ=[[/Horror|Vampire/,'Midnight'],[/omance|Chick|Erotica|New adult/,'Lovestruck'],[/antasy|Magic$|Dragon|Myth/,'Spellbound'],[/Science fiction|Space|Dystopia|Time travel/,'Starbound'],[/Mystery|Detective|Thriller|Suspense|Crime/,'Suspicious'],[/Classics|Literary|Plays|Poetry/,'Old-Soul'],[/Historical|War|Western|History/,'Time-Traveling'],[/Young|Coming/,'Forever-Young'],[/Children|Middle|Humor|Graphic|Manga/,'Grinning'],[/Nonfiction|Science$|Biography|Memoir|Psych|Phil|Business|Self|Tech|Politics|Essays/,'Curious']];
function topGenres(books){const s={},n={};for(const b of books){const w=score(b)?(score(b)-22)/20:.35;for(const g of(b.g||[]).slice(0,5)){s[g]=(s[g]||0)+w;n[g]=(n[g]||0)+1}}return Object.keys(s).map(g=>({g,n:n[g],s:s[g]})).sort((x,y)=>y.s-x.s)}
function type(books){const bs=books.filter(b=>b.status==='read'||score(b)),F=bs.filter(b=>rated(b.r)>=3).sort((x,y)=>total(y.r)-total(x.r));
  const tg=topGenres(bs).filter(x=>!TEXTURE.has(x.g)&&x.g!=='Classics'||x.n>2).map(x=>x.g);let adj='Wandering';for(const g of tg){const a=ADJ.find(a=>a[0].test(g));if(a){adj=a[1];break}}
  if(F.length<3)return{name:'The '+adj+' Reader',adj,cat:null,need:3-F.length,motif:'door',ink:INKS.night};
  // The category that separates this reader's favourites from the rest.
  const h=Math.ceil(F.length/2),hi=F.slice(0,h),lo=F.slice(h),m=(l,c)=>mean(l.map(b=>b.r[c]).filter(Boolean)),all=mean(F.map(b=>avgOf(b.r)));
  const r=CATS.map(c=>{const a=m(hi,c),b=m(lo,c);return{c,hi:a,lo:b,s:a?(b?(a-b):0)+.6*(m(F,c)-all):-9}}).sort((x,y)=>y.s-x.s),x=r[0],f=FEEL[x.c];
  return{name:'The '+adj+' '+NOUN[x.c],adj,cat:x.c,hi:x.hi,lo:x.lo,second:r[1].c,motif:f[2],ink:INKS[f[3]],n:F.length}}

function traits(books){const bs=books.filter(b=>b.status==='read'||score(b)),o=[],cl=(x,a,b)=>Math.max(.04,Math.min(.96,(x-a)/(b-a)));
  const p=bs.map(b=>b.p).filter(x=>x>0);if(p.length>1)o.push(['Short','Long',cl(mean(p),150,650),num(mean(p))+' pages on average']);
  const y=bs.map(b=>b.y).filter(Boolean);if(y.length>1){const m=median(y);o.push(['Vintage','New',cl(m,1930,2022),'middle of your shelf: '+m])}
  const c=bs.map(b=>b.cnt).filter(x=>x>0);if(c.length>1)o.push(['Hidden','Famous',cl(Math.log10(median(c)),3.6,6.5),'typical book: '+(median(c)>=1e6?(median(c)/1e6).toFixed(1)+'M':num(median(c)/1e3)+'k')+' ratings']);
  const g=bs.filter(b=>(b.g||[]).length);if(g.length>1){const q=g.filter(b=>b.g.some(x=>/antasy|Science fiction|Space|Dystopia|Magic|Paranormal|Vampire|Dragon|Myth|Time travel/.test(x))).length/g.length;o.push(['Our world','Other worlds',cl(q,0,1),Math.round(q*100)+'% fantasy, sci-fi or uncanny'])}
  const s=bs.map(score).filter(Boolean);if(s.length>1)o.push(['Harsh','Generous',cl(mean(s),18,46),num(mean(s))+' of 50 on average']);return o}

/* ---------- facts ---------- */
const us=()=>{try{return/US|LR|MM/.test(navigator.language)}catch(e){return true}};
// A paperback page is about 0.07 mm thick; a page takes a typical reader a little over a minute.
const tall=p=>{const m=p*.000073;return us()?(m*3.281<1.2?num(m*39.37)+' inches':(m*3.281).toFixed(1)+' feet'):m<1?num(m*100)+' cm':m.toFixed(1)+' metres'};
const hours=p=>p*1.15/60;
const gap=b=>score(b)/10-b.avg;
const dayOf=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
function facts(books){const o=[],bs=books.filter(b=>b.status==='read'||score(b)),sc=bs.filter(score),F=bs.filter(b=>rated(b.r)>=3),add=(k,fig,text,b)=>o.push({k,fig,text,b});
  const by=(l,f)=>l.slice().sort((x,y)=>f(y)-f(x)),pages=bs.reduce((s,b)=>s+(b.p||0),0);
  if(bs.length<2)return o;
  if(pages>600)add('stack',tall(pages),'That is how tall your finished books would stand in one pile.');
  if(pages>600){const h=hours(pages);add('time',h>=48?(h/24).toFixed(1)+' days':num(h)+' hours','Roughly how long you have spent inside books, at a typical reading pace.')}
  const yr=bs.filter(b=>b.y);if(yr.length>2){const x=by(yr,b=>-b.y)[0],z=by(yr,b=>b.y)[0];if(z.y-x.y>25)add('span',num(z.y-x.y)+' years','The gap between '+x.t+' and '+z.t+', your oldest and newest reads.',x)}
  const gp=(F.length>2?F:sc).filter(b=>b.avg>0);if(gp.length>2){const d=by(gp,b=>-gap(b))[0],u=by(gp,gap)[0];
    if(gap(d)<-.7)add('harsh',score(d)+' of 50','You gave '+d.t+' that. Everyone else gives it '+d.avg.toFixed(1)+' out of 5.',d);
    if(gap(u)>.35)add('champion',score(u)+' of 50','You rate '+u.t+' far above the crowd, who settle on '+u.avg.toFixed(1)+' out of 5.',u)}
  if(F.length>2){const m=CATS.map(c=>[c,mean(F.map(b=>b.r[c]).filter(Boolean))]).filter(x=>x[1]).sort((x,y)=>x[1]-y[1]),a=m[0],z=m[m.length-1];
    add('tough',a[1].toFixed(1)+' of 5','Your average for '+RUB(a[0]).toLowerCase()+'. No other category has to work harder for you.');
    add('soft',z[1].toFixed(1)+' of 5','Your average for '+RUB(z[0]).toLowerCase()+', the one you hand out points for most easily.');
    const fives=F.reduce((s,b)=>s+CATS.filter(c=>b.r[c]===5).length,0),cells=F.reduce((s,b)=>s+rated(b.r),0);if(fives)add('fives',num(fives)+(fives===1?' five':' fives'),'Handed out so far. That is '+Math.round(fives/cells*100)+'% of all your category scores.');
    const near=F.find(b=>rated(b.r)===10&&CATS.filter(c=>b.r[c]===5).length===9);if(near){const c=CATS.find(c=>near.r[c]!==5);add('near','1 short',near.t+' got a five for everything except '+RUB(c).toLowerCase()+'.',near)}
    const sp=by(F.filter(b=>rated(b.r)>=8),b=>Math.max(...CATS.map(c=>b.r[c]||0))*10-Math.min(...CATS.map(c=>b.r[c]||9))*10+rated(b.r)/10)[0];
    if(sp){const v=CATS.filter(c=>sp.r[c]).sort((x,y)=>sp.r[x]-sp.r[y]),l=v[0],t=v[v.length-1];if(sp.r[t]-sp.r[l]>=3)add('split',sp.r[t]+' and '+sp.r[l],sp.t+' got both: '+sp.r[t]+' for '+RUB(t).toLowerCase()+', '+sp.r[l]+' for '+RUB(l).toLowerCase()+'.',sp)}}
  const ob=bs.filter(b=>b.cnt>0);if(ob.length>2){const x=by(ob,b=>-b.cnt)[0];if(x.cnt<6e4)add('rare',num(x.cnt),'Ratings on file for '+x.t+', the least known book on your shelf.',x)}
  const pg=bs.filter(b=>b.p>0);if(pg.length>3){const l=by(pg,b=>b.p)[0],s=by(pg,b=>-b.p)[0];add('long',(l.p/s.p).toFixed(l.p/s.p<10?1:0)+' times','How much longer '+l.t+' is than '+s.t+'.',l)}
  if(sc.length>=8){const q=[['under 300 pages',b=>b.p&&b.p<300],['of 300 to 450 pages',b=>b.p>=300&&b.p<=450],['over 450 pages',b=>b.p>450]].map(([n,f])=>[n,sc.filter(f)]).filter(x=>x[1].length>1).map(([n,l])=>[n,mean(l.map(score)),l.length]).sort((x,y)=>y[1]-x[1]);if(q.length>1&&q[0][1]-q[q.length-1][1]>=1.5)add('sweet',num(q[0][1])+' of 50','Your average for books '+q[0][0]+'. That is your sweet spot.')}
  const au={};bs.forEach(b=>{const a=writer(b);(au[a]=au[a]||[]).push(b)});const ta=Object.entries(au).sort((x,y)=>y[1].length-x[1].length)[0];if(ta&&ta[1].length>1)add('author',ta[1].length+' books','By '+ta[0]+', more than anyone else on your shelf.',ta[1][0]);
  const dec={};sc.filter(b=>b.y>1800).forEach(b=>{const d=Math.floor(b.y/10)*10;(dec[d]=dec[d]||[]).push(score(b))});const dl=Object.entries(dec).filter(x=>x[1].length>1).map(([d,l])=>[d,mean(l)]).sort((x,y)=>y[1]-x[1]);if(dl.length>1)add('decade','The '+dl[0][0]+'s','Your best decade. Its books average '+num(dl[0][1])+' of 50 with you.');
  const mo={};bs.filter(b=>b.finished).forEach(b=>{const k=b.finished.slice(0,7);mo[k]=(mo[k]||0)+1});const tm=Object.entries(mo).sort((x,y)=>y[1]-x[1])[0];if(tm&&tm[1]>1)add('month',tm[1]+' books','Finished in '+MONTH[+tm[0].slice(5)-1]+' '+tm[0].slice(0,4)+', your busiest month.');
  const fast=bs.filter(b=>b.started&&b.finished&&b.p>100).map(b=>[b,b.p/(dayOf(b.finished)-dayOf(b.started)+1)]).sort((x,y)=>y[1]-x[1])[0];if(fast)add('fast',num(fast[1])+' a day','Pages you got through on '+fast[0].t+', your fastest read.',fast[0]);
  const the=bs.filter(b=>/^the /i.test(b.t)).length;if(the>2)add('the',the+' times','You picked up a book whose title starts with "The".');
  const ck=F.filter(b=>b.predAtRating);if(ck.length>2){const e=mean(ck.map(b=>Math.abs(b.predAtRating-total(b.r))));add('guess',e.toFixed(1)+' points','How far off the app is, on average, when it guesses your score.')}
  const ow=books.filter(b=>b.owned&&b.status!=='read'&&b.status!=='dnf');if(ow.length>1)add('owned',ow.length+' books','Sit on your own shelf, bought and not yet read. No judgment.');
  return o}

/* ---------- stamps ---------- */
function stamps(books){const bs=books.filter(b=>b.status==='read'),F=books.filter(b=>rated(b.r)>=3),n=bs.length,se={};bs.forEach(b=>b.s&&(se[b.s]=(se[b.s]||0)+1));const gs=new Set(bs.flatMap(b=>(b.g||[]).slice(0,4)));const k=(id,name,how,have,need,ink)=>({id,name,how,ink,done:have>=need,have:Math.min(have,need),need});const any=f=>books.some(f)?1:0;
  return[k('first','First verdict','Score a book in all ten categories',any(b=>rated(b.r)===10),1,C.marigold),k('ten','Double digits','Finish 10 books',n,10,C.sky),k('fifty','Half century','Finish 50 books',n,50,C.tomato),k('brick','Brick layer','Finish a book over 800 pages',any(b=>b.status==='read'&&b.p>800),1,C.pink),
   k('old','Time traveler','Read something from before 1900',any(b=>b.status==='read'&&b.y&&b.y<1900),1,C.lilac),k('hop','Genre hopper','Read across 15 genres',gs.size,15,C.lime),k('rare','Deep diver','Finish a book under 10,000 people rated',any(b=>b.status==='read'&&b.cnt>0&&b.cnt<1e4),1,C.mint),k('series','In for the long haul','Finish 3 books of one series',Math.max(0,...Object.values(se)),3,C.marigold),
   k('top','All-time shelf','Give a book 45 or more',any(b=>rated(b.r)>=8&&total(b.r)>=45),1,C.tomato),k('against','Against the crowd','Score a book a full star below its average',F.filter(b=>b.avg&&gap(b)<=-1).length?1:0,1,C.sky),k('quit','Life is short','Stop a book that was not working',any(b=>b.status==='dnf'),1,C.pink),k('mind','Mind reader','Have the app guess your score exactly',F.some(b=>b.predAtRating&&b.predAtRating===total(b.r))?1:0,1,C.lime)]}

/* ---------- recaps ---------- */
function periods(books,day){const read=books.filter(b=>b.status==='read'),o=[],y0=day.slice(0,4),ym=day.slice(0,7);
  const ys=[...new Set(read.map(b=>(b.finished||'').slice(0,4)).filter(Boolean))].sort().reverse();
  for(const y of ys){const l=read.filter(b=>(b.finished||'').startsWith(y));if(l.length>=3)o.push({id:'y'+y,label:y,title:'Your '+y+' in books',books:l,year:y,sofar:y===y0})}
  const m=read.filter(b=>(b.finished||'').startsWith(ym));if(m.length>=2)o.push({id:'m'+ym,label:MONTH[+ym.slice(5)-1],title:'Your '+MONTH[+ym.slice(5)-1]+' in books',books:m});
  if(read.length>=3&&!(o.length===1&&o[0].year&&o[0].books.length===read.length))o.push({id:'all',label:'All time',title:'Your reading life so far',books:read});return o}
function recap(p){const bs=p.books,tie=b=>(b.fav?1:0)+((b.r&&b.r.impact)||0)/10,sc=bs.filter(score).sort((x,y)=>score(y)-score(x)||tie(y)-tie(x)),pages=bs.reduce((s,b)=>s+(b.p||0),0),S=[],I=INKS;
  S.push({k:'open',ink:I.fire,motif:'stack'});S.push({k:'count',ink:I.sunny,n:bs.length,pages,tall:pages?tall(pages):'',hours:num(hours(pages)),books:bs});
  if(p.year){const m=Array(12).fill(0);bs.forEach(b=>{m[+b.finished.slice(5,7)-1]++});if(m.filter(Boolean).length>1)S.push({k:'months',ink:I.sea,m,best:MONTH[m.indexOf(Math.max(...m))]})}
  const gc={};bs.forEach(b=>(b.g||[]).slice(0,5).forEach(g=>{if(!TEXTURE.has(g))gc[g]=(gc[g]||0)+1}));const g=Object.entries(gc).sort((x,y)=>y[1]-x[1]).slice(0,5);if(g.length>1)S.push({k:'genres',ink:I.lilac,g,of:bs.length});
  const au={};bs.forEach(b=>{const a=writer(b);au[a]=(au[a]||0)+1});const ta=Object.entries(au).sort((x,y)=>y[1]-x[1]);S.push({k:'author',ink:I.leaf,name:ta[0][0],n:ta[0][1],all:ta.length,motif:'eye',books:bs.filter(b=>writer(b)===ta[0][0])});
  const pg=bs.filter(b=>b.p>0).sort((x,y)=>y.p-x.p),yr=bs.filter(b=>b.y).sort((x,y)=>x.y-y.y),ob=bs.filter(b=>b.cnt>0).sort((x,y)=>x.cnt-y.cnt),su=[];if(pg.length>2){su.push(['Longest',pg[0],num(pg[0].p)+' pages']);su.push(['Shortest',pg[pg.length-1],num(pg[pg.length-1].p)+' pages'])}if(yr.length>2)su.push(['Oldest',yr[0],yr[0].y<0?-yr[0].y+' BC':yr[0].y]);if(ob.length>2)su.push(['Least known',ob[0],num(ob[0].cnt)+' ratings']);if(su.length)S.push({k:'super',ink:I.ice,list:su});
  const gp=sc.filter(b=>b.avg>0).sort((x,y)=>gap(x)-gap(y));if(gp.length>2&&gap(gp[0])<-.6)S.push({k:'against',ink:I.pool,b:gp[0],motif:'stray'});
  if(sc.length>2)S.push({k:'top',ink:I.night,list:sc.slice(0,5)});
  const t=type(bs);S.push({k:'type',ink:t.ink,t});
  S.push({k:'end',ink:I.fog,n:bs.length,pages,g:g.map(x=>x[0]).slice(0,3),top:sc[0],list:sc.slice(0,3),t,title:p.title});return S}

root.Fun={C,INKS,ART,art,motif,cloth,mixes,context,daily,blind,faceoff,custom,MOODS,LENGTHS,ERAS,FEEL,type,traits,facts,stamps,periods,recap,topGenres,rng,shuffle,hash,score,low,num,monday,writer,ymd};
if(typeof module!=='undefined')module.exports=root.Fun;
})(typeof window!=='undefined'?window:globalThis);
