// The rating quiz. Questions are chosen for each book from its genres, length, place in a series and the reader's own shelf.
// Each entry: [category, when it fits, question, answers worth 1 to 5 in that order]. {t} title, {s} series, {p} pages, {k} number in series.
(function(root){
const Q=[
['characters','fic','A month from now, who from {t} will you remember?',['Nobody, honestly','One of them, vaguely','The lead, and maybe one other','Most of the cast','All of them, like people I used to know']],
['characters','fic','When someone in {t} made a big decision, you usually thought:',['That makes no sense','The plot needed that','Fair enough','Of course they would, and it will cost them','I knew it, and it still hurt']],
['characters','fan sf','Take away the powers, titles and weapons. Who is left in {t}?',['Nobody, they were their powers','A type or two','Decent people without much to them','People with real fears and grudges','People I would follow into an ordinary life']],
['characters','mys','How did the suspects and investigators of {t} hold up as people?',['Pieces on a board','One good lead, the rest were alibis','Distinct enough to keep straight','Each had a believable reason to lie','I cared about them beyond the case']],
['characters','s2','By book {k} of {s}, how have the people changed?',['They have gone backwards','Not at all','A little, when the plot asked','In ways the earlier books set up','So much that rereading book one would sting']],
['characters','ya coa','Did the lead of {t} feel their age?',['No age at all','An adult in disguise','Mostly','Yes, with the mistakes to prove it','So exactly that I remembered being that age']],
['characters','non','How real did the people in {t} become?',['Names attached to facts','A quick sketch or two','Clear enough to follow','Complicated, with good and bad sides','I feel as if I have met them']],
['characters','non','Would you want to spend an evening with the people, or the author, behind {t}?',['I would make an excuse','For a coffee','Yes, I think so','Yes, with a list of questions','I would cancel plans for it']],
['relationships','fic','Which is closest to how you felt about the people in {t} together?',['They were near each other, that is all','I was told they were close','The main pair worked','I cared about several of the bonds','The bonds were the reason I kept reading']],
['relationships','fic','Two people in {t} fall out. Your reaction?',['Who were they again?','It came out of nowhere','A pity, but fine','I could see both sides','I had to put the book down for a second']],
['relationships','rom','When did you believe in the couple in {t}?',['Never','When the book insisted','Somewhere past the middle','Early, and more with each scene','Before they did']],
['relationships','rom','What kept the couple in {t} apart?',['Nothing that a text could not fix','Something a bit forced','A fair obstacle','Who they are, and I understood it','Something that made me ache for both of them']],
['relationships','fan sf','Think of the group at the center of {t}. How did they become a group?',['They were simply in the same place','Too fast to believe','Shared danger did most of it','One earned moment after another','I could name the scene when each of them joined in their heart']],
['relationships','mys hor','How much did trust matter in {t}?',['It never came up','People trusted or doubted at random','It added some tension','Each broken trust had a history','Who to trust was the real story']],
['relationships','non','How well does {t} show how people affected each other?',['It does not','It mentions it in passing','The main ties are clear','I understood the loyalties and the grudges','Those ties explain everything that happened']],
['relationships','non','Did you care how the people in {t} treated each other?',['It gave me no reason to','Briefly','In the main story, yes','Yes, and I took sides','It was the part I talked about afterwards']],
['communication','fic','Cover the names in a conversation from {t}. Could you tell who is talking?',['No, they all sound alike','Only if they mention their job','The main two, usually','Most of the time','Always, from one line']],
['communication','fic','Would the trouble in {t} survive one honest conversation?',['It would be over in five minutes','Most of it would go','Some of it would','Yes, and I see why they never had it','Honesty would have made it worse, and that is the point']],
['communication','rom','How was the talking between the two leads of {t}?',['Painful','Cute lines, no conversation','Pleasant','I looked forward to it','I would read a book of only that']],
['communication','mys','How good were the lies and interviews in {t}?',['They confessed when the book ran out','Easy to see through','Solid questions, fair answers','I caught some lies and missed others','Every answer meant something else later']],
['communication','cla his','How did the speech of {t} suit its time?',['It shut me out','It felt like a costume','I got used to it','It gave each person a place and a class','It made the period speak']],
['communication','fun','How did the funny dialogue in {t} land?',['It did not','A smile or two','Often enough','I laughed out loud','I have repeated lines to people']],
['communication','non','How does {t} talk to you?',['Over my head or down at me','Like a lecture','Clearly enough','Like a smart friend','Like someone who knew what I would ask next']],
['communication','non','How does {t} use quotes, voices or examples?',['Barely, or badly','They feel like padding','They support the point','They bring it to life','I remember them word for word']],
['prose','any','How many lines of {t} did you stop to reread because you liked them?',['None, I reread to understand','None at all','Perhaps one','Several','I lost count']],
['prose','any','If {t} had no name on it, what would you say about the writing?',['It needed another draft','It tries too hard, or not at all','It does the job','Someone good wrote this','I know exactly who wrote this']],
['prose','fan sf','When {t} described something that does not exist, what happened?',['I could not follow it','I skimmed it','I got the idea','I saw it','I saw it, and I still do']],
['prose','hor mys','How did the sentences of {t} handle tension?',['They killed it','They announced it','They kept out of the way','They tightened it','I held my breath without noticing']],
['prose','cla lit','The style of {t} was:',['A wall','Admirable and tiring','Worth getting used to','A pleasure in itself','The whole reason to read it']],
['prose','non','Explaining hard things, the writing in {t} was:',['Muddy','Dry','Clear','Clear and alive','So good that I forgot it was explaining']],
['world','fic','Close your eyes. How much of the place in {t} can you see?',['Nothing','A vague backdrop','The main places','Streets, rooms and weather','I could walk around in it']],
['world','fic','Could the story of {t} happen somewhere else?',['Anywhere at all','Nearly anywhere','With some changes','Only with a lot of changes','Nowhere else']],
['world','fan','How did the magic and rules of {t} behave?',['They changed when convenient','They were explained and then ignored','They were clear','They had costs that mattered','They shaped how everyone lives']],
['world','sf','How far had {t} thought through its big idea?',['It was set dressing','One clever page','Enough for the story','Into daily life and politics','Into corners I would never have thought of']],
['world','his war','How did {t} handle its period?',['Modern people in old clothes','A list of dates and fabrics','Believable','It changed what people could want or say','I forgot that I do not live there']],
['world','con rom mys','How present was the setting of {t}?',['I could not tell you where it was','A name on a map','I could picture the main spots','It added mood to every scene','It was practically a character']],
['world','non','How well does {t} put you in its time, place or subject?',['It stays on the page','A few facts of scenery','I got the picture','I felt the conditions people worked in','I was there']],
['world','non','How much did {t} explain about why things were the way they were?',['Nothing','A paragraph here and there','The basics','Enough to see the pressure people were under','So much that nothing seemed strange any more']],
['tropes','fic','How often did you guess what came next in {t}?',['Always, and I sighed','Often','About half the time','Now and then, happily','I guessed, and the book was waiting for me']],
['tropes','fic','{t} uses some ideas you have met before. How did that feel?',['Like a copy','A bit tired','Comfortable','Like a favorite song played well','Like hearing it for the first time']],
['tropes','fan ya','Chosen ones, mentors, prophecies, academies. What did {t} do with its share?',['Ticked the boxes','Used them as shortcuts','Used them well','Bent them','Broke one open and made it mean something']],
['tropes','rom','Enemies, friends, fake dates, one bed. How did {t} play its setup?',['By numbers','I had read this exact version','Sweetly','With a wink and some real feeling','It is now my favorite version']],
['tropes','mys','How did {t} treat the usual mystery moves?',['Red herrings you could smell','The least likely person, as usual','By the rules, and neatly','It knew what I would suspect','It used my own suspicions to hide the answer']],
['tropes','hor','How scary were the familiar scares in {t}?',['They were not','I saw them coming','They worked while I read','They went somewhere new','I have not looked at that ordinary thing the same way since']],
['tropes','non','How fresh is {t} next to others on the same subject?',['I had heard it all','Old points in new covers','Some new angles','A new way in','It changed how I will read the next one']],
['tropes','non','Every subject has its worn-out stories and advice. How did {t} treat them?',['Repeated them','Leaned on them','Used them with care','Questioned them','Took them apart and built something better']],
['plot','fic','Tell a friend the story of {t}. How does it go?',['I get lost in the middle','"And then, for some reason..."','In order, no trouble','Each thing causes the next','They beg me to stop before I spoil it']],
['plot','fic nodnf','After the last page, did the story of {t} hold up?',['It fell apart as I read','I found holes within the hour','Fine if you do not poke it','Yes, I checked','It got better the more I thought']],
['plot','mys nodnf','When the truth came out in {t}:',['It was random','I had it by chapter three','I was close','I was wrong, and the clues were there','I went straight back to find how I had been fooled']],
['plot','fan sf nodnf','How did the big conflict in {t} build?',['It was always just there','It grew when the book remembered','Step by step','Every win made something worse','Everything, large and small, met in one place']],
['plot','rom con lit','{t} does not need explosions. How well did its events lead on from each other?',['They did not','Loosely','Well enough','Small choices had real consequences','Looking back, it could only have gone this way']],
['plot','s2','As book {k} of {s}, how well does {t} carry the larger story?',['It marks time','It moves one piece','It does its share','It raises the stakes for good reasons','It changes what the series is about']],
['plot','non','How well is {t} put together?',['A pile of notes','It wanders','Sensible order','Each chapter builds on the last','It unfolds like a thriller']],
['plot','non','Could you follow why {t} went from one chapter to the next?',['No','Sometimes','Usually','Nearly always','Always, and I could not wait to see where it went']],
['pacing','any','How did you actually read {t}?',['By force','With long gaps','A bit each day','In big sittings','It took over my week']],
['pacing','any','The middle of {t} was:',['Where I nearly quit','A slog with bright spots','A little slow','As good as the start','Where I stopped being able to put it down']],
['pacing','long','{t} runs to about {p} pages. How many did it need?',['Half of them','Two thirds','Most of them','All of them, give or take','I wanted more']],
['pacing','short','{t} is only about {p} pages. Did it use them well?',['It still felt long','It rushed the parts that mattered','Yes, mostly','Very well','Not one page more or less would do']],
['pacing','mys hor','How often did {t} get you to read "just one more chapter"?',['Never','Once','A few times','Most nights','I finished it at an unreasonable hour']],
['payoff','fic nodnf','You closed {t}. The first thing you did was:',['Complain','Shrug','Nod','Sit there for a bit','Turn back to page one']],
['payoff','any nodnf','How much did the ending of {t} owe you, and did it pay?',['It owed a lot and left','It paid part of it','Paid in full','Paid with interest','It paid debts I had forgotten about']],
['payoff','s1 nodnf','As the start of {s}, what did {t} give you at the end?',['A cliff and no rope','Mostly setup','A fair stopping point','A real ending with a door left open','A complete book that also made me order the next']],
['payoff','s2 nodnf','Did {t} justify coming back to {s}?',['It made me regret it','Only just','Yes','It paid off things from earlier books','It was what the whole series had been promising']],
['payoff','mys nodnf','Was the solution of {t} worth the wait?',['No','It was a bit of a cheat','Yes','Yes, and it was fair','It was better than anything I had come up with']],
['payoff','rom nodnf','The moment {t} had been building to between the two of them:',['Missed','Was over too fast','Was nice','Gave me butterflies','I went back and read it twice']],
['payoff','dnf','When you put {t} down, how curious were you about the ending?',['Not at all','I looked it up and forgot it','Mildly','I may go back for it','I have every intention of finishing']],
['payoff','dnf','In the part you read, did the moments {t} was building to deliver?',['There were none','They fizzled','One did','Most did','Yes, which is why stopping was odd']],
['payoff','mid','You are still reading {t}. Are its promises paying off so far?',['It has broken a few','It keeps putting them off','Some of them','Yes, steadily','Every one, and then some']],
['payoff','mid','How much do you trust {t} to end well?',['Not at all','I have doubts','It could go either way','I am fairly sure it will','Completely']],
['plot','mid dnf','In the part of {t} you have read, do things happen for a reason?',['They just happen','The reasons are thin','Mostly','Yes, I can trace them','Each one sets off three more']],
['payoff','non nodnf','What did {t} leave you with at the end?',['Nothing new','A summary','A clear point','A conclusion the book had earned','Something I have already used or passed on']],
['impact','any','Somebody asks for a book suggestion. Does {t} come up?',['As a warning','Only if it fits exactly','If I think of it','Early','Before they finish the question']],
['impact','any','How long did {t} stay with you?',['It was gone by breakfast','A day or so','A week','Weeks','It has not left']],
['impact','hor','Lights off, after a few chapters of {t}:',['Slept like a baby','Slept fine','Checked the door once','Left a light on','I would rather not talk about it']],
['impact','lit cla mem','Did {t} change how you see anything?',['No','It tried to','It gave me something to think about','Yes, one thing for certain','I divide my thinking into before and after']],
['impact','rom coa','What did {t} do to your heart?',['Nothing','A small tug','It warmed it','It squeezed hard','It is still recovering']],
['impact','fan sf','How did it feel to leave the world of {t}?',['Like being let out','Fine','A little flat','I went looking for more','I was homesick']],
['impact','non','Have you acted on, or argued about, anything from {t}?',['No','I might have mentioned it','I told someone a fact from it','Yes, more than once','It changed something I do']]];
const TAG={fan:/antasy|Magic|Dragon|Myth|Paranormal|Vampire/,sf:/Science fiction|Space|Dystopia|Time travel/,mys:/Mystery|Detective|Thriller|Suspense|Crime/,rom:/omance|Chick|Erotica|New adult/,hor:/Horror/,his:/Historical/,war:/^War$|Western/,cla:/Classics/,lit:/Literary/,con:/Contemporary|Women/,ya:/Young|Middle|Children/,coa:/Coming of age/,fun:/Humor/,mem:/Memoir|Biography/};
const NON=/^(Nonfiction|History|Biography|Memoir|Science|Technology|Psychology|Philosophy|Politics|Religion|Spirituality|Self-help|Business|Essays|Travel|Nature|Cooking|Sports|Art & music)$/,FIC=/antasy|fiction|Mystery|Thriller|Romance|romance|Horror|Detective|Suspense|Space|Dystopia|Magic|Paranormal|Plays|Short stories|Graphic|Manga|Contemporary/;
function tags(b){const g=b.g||[],non=g.filter(x=>NON.test(x)).length,fic=g.filter(x=>FIC.test(x)).length,T={any:0};
  // Nonfiction gets its own questions; the built-in genres say plainly when a book is nonfiction.
  const isN=g.includes('Nonfiction')?fic<2:non>0&&!fic;if(isN){T.non=3;if(g.some(x=>TAG.mem.test(x)))T.mem=2}
  else{T.fic=1;for(const k in TAG){const i=g.slice(0,6).findIndex(x=>TAG[k].test(x));if(i>=0)T[k]=3-i*.35}}
  if(b.p>=550)T.long=3.5;if(b.p>0&&b.p<=220)T.short=3.5;if(b.s&&b.k===1)T.s1=2.6;if(b.s&&b.k>1&&b.k<40&&b.k%1===0)T.s2=3.2;if(b.status==='dnf')T.dnf=9;else if(b.status==='reading')T.mid=9;else T.nodnf=0;return T}
const short=b=>b.t.split(/[:(]/)[0].trim();
const fill=(s,b)=>s.replace(/\{t\}/g,()=>short(b)).replace(/\{s\}/g,()=>b.s).replace(/\{p\}/g,b.p).replace(/\{k\}/g,b.k);
// Another scored book to measure against: shares genres, and sits near the middle of the scale so both directions stay open.
function rival(b,books,c,used,want){const G=new Set(b.g||[]),N='non'in tags(b);let best=null,bs=-9;for(const x of books){if(x.id===b.id||!x.r||!x.r[c])continue;if(want&&x.r[c]!==want)continue;const same=(x.g||[]).filter(g=>G.has(g)).length;if(!want&&!same||('non'in tags(x))!==N)continue;const s=same*.5-(want?0:Math.abs(x.r[c]-3)*1.1)-(used[x.id]||0)*2;if(s>bs){bs=s;best=x}}if(best)used[best.id]=(used[best.id]||0)+1;return best}
const THING={characters:'the better characters',relationships:'the better relationships',communication:'the better dialogue',prose:'the better writing',world:'the stronger setting',tropes:'more fun with familiar ideas',plot:'the better plot',pacing:'the better pace',payoff:'the better ending',impact:'the bigger effect on you'};
function build(b,books,n,seed){const T=tags(b),r=root.Fun.rng(seed+b.id),cats=root.Engine.CATS,per=n>=20?2:1,used={},out=[];
  cats.forEach((c,ci)=>{
    const l=Q.map((q,i)=>({q,i})).filter(x=>x.q[0]===c).map(x=>{const w=x.q[1].split(' ');
      // "nodnf" is a condition; the other words are alternatives, and the best match decides how specific the question is.
      if(w.includes('nodnf')&&!('nodnf'in T))return null;const m=w.filter(y=>y!=='nodnf'&&y in T).map(y=>T[y]);return m.length?{...x,w:Math.max(...m)+r()*1.1}:null}).filter(Boolean).sort((x,y)=>y.w-x.w);
    const pick=l.slice(0,per),rv=per===2&&(ci+Math.floor(r()*2))%2===0&&!(c==='payoff'&&!('nodnf'in T))?rival(b,books,c,used):null;if(rv)pick.length=Math.min(1,pick.length);
    pick.forEach(x=>{const o=x.q[3].map((a,i)=>({a:fill(a,b),v:i+1}));out.push({id:'q'+x.i,c,q:fill(x.q[2],b),o:root.Fun.shuffle(o,seed+x.i+b.id)})});
    if(rv)out.push({id:'v'+c+rv.id,c,vs:rv,q:'Put '+short(b)+' next to '+short(rv)+'. Which had '+THING[c]+'?',o:[[2,short(b)+', easily'],[1,short(b)+', by a little'],[0,'About even'],[-1,short(rv)+', by a little'],[-2,short(rv)+', easily']].map(([d,a])=>({a,v:Math.max(1,Math.min(5,rv.r[c]+d))}))})});
  return out}
// answers: {question id: value, or 0 for "doesn't apply"}. Returns each category's average and whether it was a near thing.
function grade(qs,ans){const o={};for(const c of root.Engine.CATS){const v=qs.filter(q=>q.c===c).map(q=>ans[q.id]).filter(Boolean);if(v.length){const m=v.reduce((a,b)=>a+b)/v.length;o[c]={m,v:Math.round(m),close:Math.abs(m%1-.5)<.01}}}return o}
root.Quiz={Q,build,grade,tags,rival,short,THING};
if(typeof module!=='undefined')module.exports=root.Quiz;
})(typeof window!=='undefined'?window:globalThis);
