// Shared worlds: several series, or a series with prequels, that belong together, and the orders to read them in.
// One line per book, in the order they came out: id | title;other titles | series | place in it | year | note | author, if not the first one.
// Orders list ids, and a1-5 means a1 to a5. A book left out of an order is shown under it as one to read at any time.
// To add a new book: add its line at the right place, then its id to rec and chron. tools/tests/ord.js checks the lot.
(function(root){
const W=[];const w=(id,name,by,o,rows)=>W.push({id,name,by:[].concat(by),...o,rows:rows.trim().split('\n').map(l=>{const[i,t,s,k,y,note,a]=l.split('|').map(x=>x.trim());return{i,t:t.split(';').map(x=>x.trim()),s,k:+k||0,y:+y||0,note:note||'',a:a||[].concat(by)[0]}})});

w('cosmere','The Cosmere','Brandon Sanderson',{find:'cosmere,stormlight,mistborn,wax and wayne',also:['Hoids Travails','Wax and Wayne'],
rec:'m1-3 e1 e2 o1 s1 s2 m4-6 x1 s3-4 x2 x3 s5-6 m7 h1 h2 o2 s7 h3 o3',
chron:'x3 e1 e2 m1-3 x1 o1 s1 s2 s3 s4 s5 s6 s7 m4-6 m7 h3 h1 o2 h2 o3',
why:'The usual fan route: Mistborn first, Warbreaker before Words of Radiance, and the most connected books last. Brandon Sanderson also names The Way of Kings, Tress and The Emperor\'s Soul as good starting points.',
cwhy:'Worked out by fans from clues in the books, since there is no official timeline. Best for a reread.'},`
e1|Elantris|Elantris|1|2005
m1|The Final Empire;Mistborn: The Final Empire;Mistborn|Mistborn|1|2006
m2|The Well of Ascension|Mistborn|2|2007
m3|The Hero of Ages|Mistborn|3|2008
o1|Warbreaker|Warbreaker|1|2009|Read before Words of Radiance
s1|The Way of Kings|The Stormlight Archive|1|2010
m4|The Alloy of Law|Mistborn|4|2011|Second Mistborn era starts here
e2|The Emperor's Soul|Elantris|1.5|2012|Novella
s2|Words of Radiance|The Stormlight Archive|2|2014
m5|Shadows of Self|Mistborn|5|2015
m6|The Bands of Mourning|Mistborn|6|2016
x1|Secret History;Mistborn: Secret History|Mistborn|3.5|2016|Novella. Spoils the first trilogy and a little of The Bands of Mourning
x2|Arcanum Unbounded: The Cosmere Collection;Arcanum Unbounded|The Cosmere|0|2016|Story collection. Includes The Emperor's Soul, Secret History and Edgedancer
s3|Edgedancer|The Stormlight Archive|2.5|2016|Novella
s4|Oathbringer|The Stormlight Archive|3|2017
x3|White Sand Omnibus;White Sand|White Sand|1|2019|Graphic novel. The year is when the story was finished
s5|Dawnshard|The Stormlight Archive|3.5|2020|Novella
s6|Rhythm of War|The Stormlight Archive|4|2020
m7|The Lost Metal|Mistborn|7|2022
h1|Tress of the Emerald Sea|Hoid's Travails|0|2023
h2|Yumi and the Nightmare Painter|Hoid's Travails|0|2023
o2|The Sunlit Man|The Stormlight Archive|0|2023|Stands alone, set far in the future
s7|Wind and Truth|The Stormlight Archive|5|2024
o3|Isles of the Emberdark|The Cosmere|0|2025|Contains the novella Sixth of the Dusk
h3|The Fires of December|Hoid's Travails|0|2026
`);

w('elderlings','Realm of the Elderlings','Robin Hobb',{find:'elderlings,farseer,fitz and the fool,robin hobb',also:['Farseer','Rain Wilds Chronicles','Rain Wilds'],
rec:'f1-3 l1-3 t1-3 r1-4 z1-3 p1',chron:'p1 f1-3 l1-3 t1-3 r1-4 z1-3',
why:'The order Robin Hobb\'s publisher recommends, the same as release order for the novels. Liveship Traders looks like a detour, but Tawny Man builds on it. In a hurry for more Fitz? The Rain Wild books are the easiest to leave for later.'},`
f1|Assassin's Apprentice|Farseer Trilogy|1|1995
f2|Royal Assassin|Farseer Trilogy|2|1996
f3|Assassin's Quest|Farseer Trilogy|3|1997
l1|Ship of Magic|Liveship Traders|1|1998
l2|The Mad Ship;Mad Ship|Liveship Traders|2|1999
l3|Ship of Destiny|Liveship Traders|3|2000
t1|Fool's Errand|Tawny Man|1|2001
t2|Golden Fool;The Golden Fool|Tawny Man|2|2002
t3|Fool's Fate|Tawny Man|3|2003
r1|The Dragon Keeper;Dragon Keeper|Rain Wild Chronicles|1|2009
r2|Dragon Haven|Rain Wild Chronicles|2|2010
r3|City of Dragons|Rain Wild Chronicles|3|2011
r4|Blood of Dragons|Rain Wild Chronicles|4|2013
p1|The Willful Princess and the Piebald Prince;The Wilful Princess and the Piebald Prince|Farseer Trilogy|0|2013|Prequel novella. Fine any time after the Farseer books
z1|Fool's Assassin|The Fitz and the Fool|1|2014
z2|Fool's Quest|The Fitz and the Fool|2|2015
z3|Assassin's Fate|The Fitz and the Fool|3|2017
`);

w('discworld','Discworld','Terry Pratchett',{find:'discworld,pratchett',also:['Discworld','Death','City Watch','Witches','Rincewind','Industrial Revolution','Moist von Lipwig'],
rec:'c1-8 d1-5 v1-6 y1-5 i0 i1-3 g1-8 n2 n1 n3-5',
why:'Most fans say to follow one storyline at a time, and to start with Guards! Guards!, Mort or Small Gods rather than The Color of Magic. Every storyline also stands on its own, so pick the one that sounds best.',
rwhy:'There is no separate story order: the books take place roughly as they came out.'},`
g1|The Color of Magic;The Colour of Magic|Rincewind|1|1983
g2|The Light Fantastic|Rincewind|2|1986
v1|Equal Rites|Witches|1|1987
d1|Mort|Death|1|1987
g3|Sourcery|Rincewind|3|1988
v2|Wyrd Sisters|Witches|2|1988|Many readers start the Witches here
n1|Pyramids|Stand-alone books|0|1989
c1|Guards! Guards!|City Watch|1|1989
g4|Eric;Faust Eric|Rincewind|4|1990
n3|Moving Pictures|Stand-alone books|0|1990
d2|Reaper Man|Death|2|1991
v3|Witches Abroad|Witches|3|1991
n2|Small Gods|Stand-alone books|0|1992
v4|Lords and Ladies|Witches|4|1992
c2|Men at Arms|City Watch|2|1993
d3|Soul Music|Death|3|1994
g5|Interesting Times|Rincewind|5|1994
v5|Maskerade|Witches|5|1995
c3|Feet of Clay|City Watch|3|1996
d4|Hogfather|Death|4|1996
c4|Jingo|City Watch|4|1997
g6|The Last Continent|Rincewind|6|1998
v6|Carpe Jugulum|Witches|6|1998
c5|The Fifth Elephant|City Watch|5|1999
i0|The Truth|Stand-alone books|0|2000|Good to read before Going Postal
d5|Thief of Time|Death|5|2001
g7|The Last Hero|Rincewind|7|2001
n4|The Amazing Maurice and His Educated Rodents;The Amazing Maurice|Stand-alone books|0|2001
c6|Night Watch|City Watch|6|2002
y1|The Wee Free Men|Tiffany Aching|1|2003
n5|Monstrous Regiment|Stand-alone books|0|2003
y2|A Hat Full of Sky|Tiffany Aching|2|2004
i1|Going Postal|Moist von Lipwig|1|2004
c7|Thud!|City Watch|7|2005
y3|Wintersmith|Tiffany Aching|3|2006
i2|Making Money|Moist von Lipwig|2|2007
g8|Unseen Academicals|Rincewind|8|2009
y4|I Shall Wear Midnight|Tiffany Aching|4|2010
c8|Snuff|City Watch|8|2011
i3|Raising Steam|Moist von Lipwig|3|2013
y5|The Shepherd's Crown|Tiffany Aching|5|2015|The last Discworld novel
`);

w('middle-earth','Middle-earth','J.R.R. Tolkien',{find:'middle earth,lord of the rings,lotr,tolkien,silmarillion',also:['Middle-earth Universe','The Hobbit'],
rec:'h1 r1-3 s1 u1 c1-3 n1',chron:'s1 c2 c1 c3 n1 h1 r1-3',
why:'The Hobbit, then The Lord of the Rings, then The Silmarillion if you want the deep history. The rest go into single tales in more detail.',
cwhy:'By the ages of the world. The first five overlap and spoil the later mood, so save this for a reread.'},`
h1|The Hobbit;The Hobbit, or There and Back Again|The Hobbit|0|1937
r1|The Fellowship of the Ring|The Lord of the Rings|1|1954
r2|The Two Towers|The Lord of the Rings|2|1954
r3|The Return of the King|The Lord of the Rings|3|1955
s1|The Silmarillion|Middle-earth Universe|0|1977
u1|Unfinished Tales of Númenor and Middle-Earth;Unfinished Tales|Middle-earth Universe|0|1980|Pieces from every age
c1|The Children of Húrin|Middle-earth Universe|0|2007
c2|Beren and Lúthien|Middle-earth Universe|0|2017
c3|The Fall of Gondolin|Middle-earth Universe|0|2018
n1|The Fall of Númenor|Middle-earth Universe|0|2022
`);

w('narnia','The Chronicles of Narnia','C.S. Lewis',{find:'narnia',
rec:'n1-7',chron:'n6 n1 n5 n2 n3 n4 n7',
why:'Release order, which most fans and scholars prefer: Lucy\'s first step through the wardrobe works best when you know as little as she does.',
cwhy:'The order printed on most modern box sets. C.S. Lewis told a young reader he liked it too.'},`
n1|The Lion, the Witch, and the Wardrobe;The Lion, the Witch and the Wardrobe|Chronicles of Narnia|1|1950
n2|Prince Caspian|Chronicles of Narnia|2|1951
n3|The Voyage of the Dawn Treader|Chronicles of Narnia|3|1952
n4|The Silver Chair|Chronicles of Narnia|4|1953
n5|The Horse and His Boy|Chronicles of Narnia|5|1954
n6|The Magician's Nephew|Chronicles of Narnia|6|1955
n7|The Last Battle|Chronicles of Narnia|7|1956
`);

w('shadowhunters','The Shadowhunter Chronicles','Cassandra Clare',{find:'shadowhunters',also:['Shadowhunter Chronicles'],
rec:'m1-3 i1-3 m4-6 b1 b2 d1-3 e1-2 b3 l1-3 x1 b4 w1',chron:'i1-3 l1-3 m1-3 e1 m4-6 e2 d1-3 w1',
why:'Cassandra Clare\'s own suggestion: start with The Mortal Instruments, and break off for The Infernal Devices after City of Glass.',
cwhy:'The novels by when they happen, starting in the 1870s. It gives away some family history early.'},`
m1|City of Bones|The Mortal Instruments|1|2007
m2|City of Ashes|The Mortal Instruments|2|2008
m3|City of Glass|The Mortal Instruments|3|2009
i1|Clockwork Angel|The Infernal Devices|1|2010
m4|City of Fallen Angels|The Mortal Instruments|4|2011
i2|Clockwork Prince|The Infernal Devices|2|2011
m5|City of Lost Souls|The Mortal Instruments|5|2012
i3|Clockwork Princess|The Infernal Devices|3|2013
x1|The Shadowhunter's Codex|Shadowhunter Chronicles|0|2013|Companion guide
m6|City of Heavenly Fire|The Mortal Instruments|6|2014
b1|The Bane Chronicles|Shadowhunter Chronicles|0|2014|Stories
d1|Lady Midnight|The Dark Artifices|1|2016
b2|Tales from the Shadowhunter Academy|Shadowhunter Chronicles|0|2016|Stories
d2|Lord of Shadows|The Dark Artifices|2|2017
d3|Queen of Air and Darkness|The Dark Artifices|3|2018
e1|The Red Scrolls of Magic|The Eldest Curses|1|2019
b3|Ghosts of the Shadow Market|Shadowhunter Chronicles|0|2019|Stories
l1|Chain of Gold|The Last Hours|1|2020
e2|The Lost Book of the White|The Eldest Curses|2|2020
l2|Chain of Iron|The Last Hours|2|2021
l3|Chain of Thorns|The Last Hours|3|2023
b4|Better in Black|Shadowhunter Chronicles|0|2025|Stories
w1|The Last King of Faerie|The Wicked Powers|1|2026|Read The Dark Artifices first
`);

w('grishaverse','The Grishaverse','Leigh Bardugo',{find:'grishaverse,grisha,six of crows',also:['Grishaverse','The Grisha','The Shadow and Bone Trilogy','King of Scars Duology'],
rec:'s1-3 c1-2 x1 k1-2 x2',chron:'s1-3 c1-2 k1-2',
why:'Shadow and Bone, then Six of Crows, then King of Scars. Many readers start with Six of Crows, the fan favorite, which works, but it gives away how the first trilogy ends.',
cwhy:'The three series happen in the same order they came out.'},`
s1|Shadow and Bone|Shadow and Bone|1|2012
s2|Siege and Storm|Shadow and Bone|2|2013
s3|Ruin and Rising|Shadow and Bone|3|2014
c1|Six of Crows|Six of Crows|1|2015
c2|Crooked Kingdom|Six of Crows|2|2016
x1|The Language of Thorns: Midnight Tales and Dangerous Magic;The Language of Thorns|Grishaverse|0|2017|Folk tales from this world
k1|King of Scars|King of Scars|1|2019
x2|The Lives of Saints|Grishaverse|0|2020|Folk tales from this world
k2|Rule of Wolves|King of Scars|2|2021
`);

w('maasverse','The Maasverse','Sarah J. Maas',{find:'maasverse,acotar,tog,throne of glass,crescent city,sarah j maas',also:[],
rec:'a1-5 t1-3 t0 t4-7 c1-3 a6',
why:'A Court of Thorns and Roses, then Throne of Glass, then Crescent City, because the third Crescent City book leans on the other two. The Assassin\'s Blade is a prequel: some start Throne of Glass with it, others wait until after Heir of Fire. Read it before Queen of Shadows.',
rwhy:'The three series happen on separate worlds, so there is no single story order.'},`
t1|Throne of Glass|Throne of Glass|1|2012
t2|Crown of Midnight|Throne of Glass|2|2013
t0|The Assassin's Blade|Throne of Glass|0.1|2014|Prequel novellas
t3|Heir of Fire|Throne of Glass|3|2014
a1|A Court of Thorns and Roses|A Court of Thorns and Roses|1|2015
t4|Queen of Shadows|Throne of Glass|4|2015
a2|A Court of Mist and Fury|A Court of Thorns and Roses|2|2016
t5|Empire of Storms|Throne of Glass|5|2016|Happens at the same time as Tower of Dawn
a3|A Court of Wings and Ruin|A Court of Thorns and Roses|3|2017
t6|Tower of Dawn|Throne of Glass|6|2017|Happens at the same time as Empire of Storms
a4|A Court of Frost and Starlight|A Court of Thorns and Roses|3.1|2018|Novella
t7|Kingdom of Ash|Throne of Glass|7|2018
c1|House of Earth and Blood|Crescent City|1|2020
a5|A Court of Silver Flames|A Court of Thorns and Roses|4|2021
c2|House of Sky and Breath|Crescent City|2|2022
c3|House of Flame and Shadow|Crescent City|3|2024
a6|A Court of Splintered Harmony|A Court of Thorns and Roses|5|2026|The sixth book, counting the novella
`);

w('riordanverse','The Riordanverse','Rick Riordan',{find:'riordanverse,percy jackson,camp half blood,heroes of olympus,rick riordan',also:['Percy Jackson & Kane Chronicles Crossover','Camp Half-Blood Chronicles'],
rec:'p1-5 h1-5 k1-3 x1 m1-3 a1-5 s1-2 n1-2 w1',chron:'p1 w1 p2-5 k1-3 h1-5 x1 m1-3 s1-2 a1-5 n1-2',
why:'Percy\'s five books, then Heroes of Olympus and The Trials of Apollo. The Kane Chronicles (Egypt) and Magnus Chase (Norse) are side series you can move or skip. Leave The Sun and the Star until after The Trials of Apollo, which it spoils.',
cwhy:'Pieced together by fans. Percy\'s school-year books fit either side of The Trials of Apollo.'},`
p1|The Lightning Thief|Percy Jackson and the Olympians|1|2005
p2|The Sea of Monsters|Percy Jackson and the Olympians|2|2006
p3|The Titan's Curse|Percy Jackson and the Olympians|3|2007
p4|The Battle of the Labyrinth|Percy Jackson and the Olympians|4|2008
p5|The Last Olympian|Percy Jackson and the Olympians|5|2009
k1|The Red Pyramid|Kane Chronicles|1|2010
h1|The Lost Hero|The Heroes of Olympus|1|2010
k2|The Throne of Fire|Kane Chronicles|2|2011
h2|The Son of Neptune|The Heroes of Olympus|2|2011
k3|The Serpent's Shadow|Kane Chronicles|3|2012
h3|The Mark of Athena|The Heroes of Olympus|3|2012
h4|The House of Hades|The Heroes of Olympus|4|2013
h5|The Blood of Olympus|The Heroes of Olympus|5|2014
m1|The Sword of Summer|Magnus Chase and the Gods of Asgard|1|2015
x1|Demigods & Magicians: Percy and Annabeth Meet the Kanes;Demigods & Magicians|Percy Jackson & Kane Chronicles Crossover|0|2016|Crossover stories
a1|The Hidden Oracle|The Trials of Apollo|1|2016
m2|The Hammer of Thor|Magnus Chase and the Gods of Asgard|2|2016
a2|The Dark Prophecy|The Trials of Apollo|2|2017
m3|The Ship of the Dead|Magnus Chase and the Gods of Asgard|3|2017
a3|The Burning Maze|The Trials of Apollo|3|2018
a4|The Tyrant's Tomb|The Trials of Apollo|4|2019
a5|The Tower of Nero|The Trials of Apollo|5|2020
n1|The Sun and the Star|Nico di Angelo Adventures|1|2023
s1|The Chalice of the Gods|Percy Jackson and the Olympians|6|2023
s2|Wrath of the Triple Goddess|Percy Jackson and the Olympians|7|2024
n2|The Court of the Dead|Nico di Angelo Adventures|2|2025
w1|The Wild Zone|Camp Half-Blood|1|2026
`);

w('enderverse','The Enderverse','Orson Scott Card',{find:'enderverse,enders game',also:['Enderverse'],
rec:'e1-4 s1-4 x1 s5 z1 f1-5 x2 x3',chron:'f1-5 x2 e1 s1 x3 s2-4 x1 s5 e2-4 z1',
why:'Ender\'s Game, then his three later books, then the Shadow books that retell and continue it from Bean\'s side. The Formic Wars prequels can wait.',
cwhy:'Starts about a century before Ender. Speaker for the Dead comes late here because it is set 3,000 years on.'},`
e1|Ender's Game|Ender's Saga|1|1985
e2|Speaker for the Dead|Ender's Saga|2|1986
e3|Xenocide|Ender's Saga|3|1991
e4|Children of the Mind|Ender's Saga|4|1996
s1|Ender's Shadow|Ender's Shadow|1|1999|Same events as Ender's Game
s2|Shadow of the Hegemon|Ender's Shadow|2|2001
s3|Shadow Puppets|Ender's Shadow|3|2002
s4|Shadow of the Giant|Ender's Shadow|4|2005
x2|A War of Gifts|Ender's Saga|1.1|2007|Short, set at Battle School
x1|Ender in Exile|Ender's Saga|1.2|2008|Read after Shadow of the Giant
s5|Shadows in Flight|Ender's Shadow|5|2012
f1|Earth Unaware|The First Formic War|1|2012
f2|Earth Afire|The First Formic War|2|2013
f3|Earth Awakens|The First Formic War|3|2014
f4|The Swarm|The Second Formic War|1|2016
x3|Children of the Fleet|Fleet School|1|2017
f5|The Hive|The Second Formic War|2|2019
z1|The Last Shadow|Ender's Shadow|6|2021|Ends both storylines
`);

w('foundation','Foundation and Robots','Isaac Asimov',{find:'foundation,asimov,robots',also:['Foundation: Prequel','Foundation (Publication Order)'],
rec:'r1-5 g1 g3 g2 f1-7',chron:'r1-5 g2 g3 g1 f6-7 f1-5',
why:'Robots, then Empire, then Foundation, keeping the two Foundation prequels for last because they give away the mystery. Only want the classic? Read the first three Foundation books by themselves.',
cwhy:'Close to the order Isaac Asimov listed himself. The prequels before Foundation spoil some of its surprises.'},`
r1|I, Robot|Robot|0.1|1950|Stories
g1|Pebble in the Sky|Galactic Empire|3|1950
f1|Foundation|Foundation|1|1951
g2|The Stars, Like Dust|Galactic Empire|1|1951
f2|Foundation and Empire|Foundation|2|1952
g3|The Currents of Space|Galactic Empire|2|1952
f3|Second Foundation|Foundation|3|1953
r2|The Caves of Steel|Robot|1|1954
r3|The Naked Sun|Robot|2|1957
f4|Foundation's Edge|Foundation|4|1982
r4|The Robots of Dawn|Robot|3|1983
r5|Robots and Empire|Robot|4|1985
f5|Foundation and Earth|Foundation|5|1986
f6|Prelude to Foundation|Foundation: Prequel|1|1988
f7|Forward the Foundation|Foundation: Prequel|2|1993
`);

w('dune','Dune','Frank Herbert',{find:'dune',also:['Dune','Dune Chronicles','Dune Universe'],
rec:'d1-8 a1-3 b1-3 s1-3 c1-3 h1-2 p1',chron:'b1-3 s1-3 a1-3 p1 c1-3 d1 h1 d2 h2 d3-8',
why:'Frank Herbert\'s six first. Plenty of readers stop there, or even after the third. The rest, by his son Brian and Kevin J. Anderson, are optional.',
cwhy:'Starts 10,000 years before Dune. It explains things the original means you to wonder about.'},`
d1|Dune|Dune Chronicles|1|1965
d2|Dune Messiah|Dune Chronicles|2|1969
d3|Children of Dune|Dune Chronicles|3|1976
d4|God Emperor of Dune|Dune Chronicles|4|1981
d5|Heretics of Dune|Dune Chronicles|5|1984
d6|Chapterhouse: Dune;Chapterhouse Dune|Dune Chronicles|6|1985|The last by Frank Herbert
a1|House Atreides;Dune: House Atreides|Prelude to Dune|1|1999||Brian Herbert
a2|House Harkonnen;Dune: House Harkonnen|Prelude to Dune|2|2000||Brian Herbert
a3|House Corrino;Dune: House Corrino|Prelude to Dune|3|2001||Brian Herbert
b1|The Butlerian Jihad;Dune: The Butlerian Jihad|Legends of Dune|1|2002||Brian Herbert
b2|The Machine Crusade;Dune: The Machine Crusade|Legends of Dune|2|2003||Brian Herbert
b3|The Battle of Corrin;Dune: The Battle of Corrin|Legends of Dune|3|2004||Brian Herbert
d7|Hunters of Dune|Dune Chronicles|7|2006|Finishes the story from Frank Herbert's notes|Brian Herbert
d8|Sandworms of Dune|Dune Chronicles|8|2007||Brian Herbert
h1|Paul of Dune|Heroes of Dune|1|2008|Set before and after Dune|Brian Herbert
h2|The Winds of Dune|Heroes of Dune|2|2009||Brian Herbert
s1|Sisterhood of Dune|Great Schools of Dune|1|2012||Brian Herbert
s2|Mentats of Dune|Great Schools of Dune|2|2014||Brian Herbert
s3|Navigators of Dune|Great Schools of Dune|3|2016||Brian Herbert
c1|Dune: The Duke of Caladan;The Duke of Caladan|The Caladan Trilogy|1|2020||Brian Herbert
c2|Dune: The Lady of Caladan;The Lady of Caladan|The Caladan Trilogy|2|2021||Brian Herbert
c3|Dune: The Heir of Caladan;The Heir of Caladan|The Caladan Trilogy|3|2022||Brian Herbert
p1|Princess of Dune|Heroes of Dune|3|2023||Brian Herbert
`);

w('witcher','The Witcher','Andrzej Sapkowski',{find:'witcher,geralt',also:['The Witcher','Saga o Wiedźminie'],
rec:'w1-9',chron:'w9 w1 w8 w2-7',
why:'The two story collections first, since the novels assume you know them. Season of Storms and Crossroads of Ravens are prequels that work best at the end.',
cwhy:'Season of Storms falls among the stories of The Last Wish.'},`
w2|Sword of Destiny;Miecz przeznaczenia|The Witcher|0|1992|Stories. Read The Last Wish before it
w1|The Last Wish|The Witcher|1|1993|Stories
w3|Blood of Elves;Krew elfów|The Witcher|1|1994|The first novel
w4|The Time of Contempt;Time of Contempt;Czas pogardy|The Witcher|2|1995
w5|Baptism of Fire;Chrzest ognia|The Witcher|3|1996
w6|The Tower of Swallows;The Tower of the Swallow;Wieża Jaskółki|The Witcher|4|1997
w7|The Lady of the Lake;Lady of the Lake;Pani Jeziora|The Witcher|5|1999
w8|Season of Storms;Sezon burz|The Witcher|0|2013|Prequel
w9|Crossroads of Ravens;Rozdroże kruków|The Witcher|0|2024|Prequel. In English since 2025
`);

w('firstlaw','The World of the First Law','Joe Abercrombie',{find:'first law,age of madness,abercrombie',also:['First Law World'],
rec:'f1-3 b1-3 s1 m1-3',chron:'f1-3 b1-3 m1-3',
why:'Release order, start to finish. The three middle books each tell a whole story, but they carry on from the trilogy and set up The Age of Madness, so skipping them costs you.',
cwhy:'The novels happen in the order they came out. The Sharp Ends stories are spread across them.'},`
f1|The Blade Itself|The First Law|1|2006
f2|Before They Are Hanged|The First Law|2|2007
f3|Last Argument of Kings|The First Law|3|2008
b1|Best Served Cold|First Law World|4|2009
b2|The Heroes|First Law World|5|2011
b3|Red Country|First Law World|6|2012
s1|Sharp Ends|First Law World|0|2016|Stories
m1|A Little Hatred|The Age of Madness|1|2019
m2|The Trouble with Peace|The Age of Madness|2|2020
m3|The Wisdom of Crowds|The Age of Madness|3|2021
`);

w('malazan','Malazan','Steven Erikson',{find:'malazan',also:['Malazan Empire'],
rec:'m1-5 n1 m6 n2 m7 n3 m8 n4 m9-10 n5-6 w1-3 a1-4 k1-2',chron:'k1-2 a1-4 n1 m5 m1-4 m6 n2 n3 m7-8 n4 m9-10 n5-6 w1-3',
why:'The popular fan route, with Ian C. Esslemont\'s books slotted in where they fit. To keep it simple, read Book of the Fallen 1 to 10 on its own first.',
cwhy:'Only for rereads: it starts with prequels that assume you know how things end.'},`
m1|Gardens of the Moon|The Malazan Book of the Fallen|1|1999
m2|Deadhouse Gates|The Malazan Book of the Fallen|2|2000
m3|Memories of Ice|The Malazan Book of the Fallen|3|2001
m4|House of Chains|The Malazan Book of the Fallen|4|2002
m5|Midnight Tides|The Malazan Book of the Fallen|5|2004
n1|Night of Knives|Novels of the Malazan Empire|1|2004||Ian C. Esslemont
m6|The Bonehunters|The Malazan Book of the Fallen|6|2006
m7|Reaper's Gale|The Malazan Book of the Fallen|7|2007
n2|Return of the Crimson Guard|Novels of the Malazan Empire|2|2008||Ian C. Esslemont
m8|Toll the Hounds|The Malazan Book of the Fallen|8|2008
m9|Dust of Dreams|The Malazan Book of the Fallen|9|2009
n3|Stonewielder|Novels of the Malazan Empire|3|2010||Ian C. Esslemont
m10|The Crippled God|The Malazan Book of the Fallen|10|2011
n4|Orb Sceptre Throne|Novels of the Malazan Empire|4|2012||Ian C. Esslemont
k1|Forge of Darkness|The Kharkanas Trilogy|1|2012
n5|Blood and Bone|Novels of the Malazan Empire|5|2012||Ian C. Esslemont
n6|Assail|Novels of the Malazan Empire|6|2014||Ian C. Esslemont
a1|Dancer's Lament|Path to Ascendancy|1|2016||Ian C. Esslemont
k2|Fall of Light|The Kharkanas Trilogy|2|2016
a2|Deadhouse Landing|Path to Ascendancy|2|2017||Ian C. Esslemont
a3|Kellanved's Reach|Path to Ascendancy|3|2019||Ian C. Esslemont
w1|The God Is Not Willing|Tales of Witness|1|2021
a4|Forge of the High Mage|Path to Ascendancy|4|2023||Ian C. Esslemont
w2|No Life Forsaken|Tales of Witness|2|2025
w3|Legacies of Betrayal|Tales of Witness|3|2026
`);

w('westeros','Westeros','George R.R. Martin',{find:'westeros,game of thrones,asoiaf,song of ice and fire,dunk and egg',also:[],
rec:'s1-5 d1 f1',chron:'f1 d1 s1-5',
why:'The five novels first, then the Dunk and Egg stories and the Targaryen history. Two more novels are planned but not out.',
cwhy:'Fire & Blood reads like a history book, so it is a hard place to begin.'},`
s1|A Game of Thrones|A Song of Ice and Fire|1|1996
s2|A Clash of Kings|A Song of Ice and Fire|2|1998
s3|A Storm of Swords|A Song of Ice and Fire|3|2000
s4|A Feast for Crows|A Song of Ice and Fire|4|2005
s5|A Dance with Dragons|A Song of Ice and Fire|5|2011
x1|The World of Ice & Fire: The Untold History of Westeros and the Game of Thrones;The World of Ice & Fire|Westeros companions|0|2014|Illustrated guide
d1|A Knight of the Seven Kingdoms|The Tales of Dunk and Egg|1|2015|Three novellas, set 90 years earlier
f1|Fire & Blood;Fire and Blood|A Targaryen History|1|2018|The first Targaryen kings
`);

w('wot','The Wheel of Time','Robert Jordan',{find:'wheel of time,wot',also:['Wheel of Time'],
rec:'w1-10 p1 w11-14',chron:'p1 w1-14',
why:'Release order. New Spring is a prequel, but it came out after book ten and means more once you know the characters.'},`
w1|The Eye of the World|Wheel of Time|1|1990
w2|The Great Hunt|Wheel of Time|2|1990
w3|The Dragon Reborn|Wheel of Time|3|1991
w4|The Shadow Rising|Wheel of Time|4|1992
w5|The Fires of Heaven|Wheel of Time|5|1993
w6|Lord of Chaos|Wheel of Time|6|1994
w7|A Crown of Swords|Wheel of Time|7|1996
w8|The Path of Daggers|Wheel of Time|8|1998
w9|Winter's Heart|Wheel of Time|9|2000
w10|Crossroads of Twilight|Wheel of Time|10|2003
p1|New Spring|Wheel of Time|0|2004|Prequel
w11|Knife of Dreams|Wheel of Time|11|2005
w12|The Gathering Storm|Wheel of Time|12|2009|Finished by Brandon Sanderson
w13|Towers of Midnight|Wheel of Time|13|2010
w14|A Memory of Light|Wheel of Time|14|2013
`);

w('vorkosigan','The Vorkosigan Saga','Lois McMaster Bujold',{find:'vorkosigan',also:['Vorkosigan Saga (Publication Order)','Vorkosigan Saga (Chronological Order)'],
rec:'v1-7 v8-12 q1 v13-14 u1 v15-16',chron:'q1 v1-7 v8-12 v13-14 u1 v15-16',
why:'Lois McMaster Bujold\'s own list: story order, except that Falling Free, set 200 years earlier, waits until just before Diplomatic Immunity. The Warrior\'s Apprentice is another good first book.'},`
v1|Shards of Honour;Shards of Honor|Vorkosigan Saga|1|1986
v3|The Warrior's Apprentice|Vorkosigan Saga|2|1986
v6|Ethan of Athos|Vorkosigan Saga|3|1986|A side story without Miles
q1|Falling Free|Vorkosigan Saga|4|1988|Set 200 years earlier
v8|Brothers in Arms|Vorkosigan Saga|5|1989
v7|Borders of Infinity|Vorkosigan Saga|5.1|1989|Three novellas
v4|The Vor Game|Vorkosigan Saga|6|1990
v2|Barrayar|Vorkosigan Saga|7|1991
v9|Mirror Dance|Vorkosigan Saga|8|1994
v5|Cetaganda|Vorkosigan Saga|9|1996
v10|Memory|Vorkosigan Saga|10|1996
v11|Komarr|Vorkosigan Saga|11|1998
v12|A Civil Campaign|Vorkosigan Saga|12|1999
v13|Diplomatic Immunity|Vorkosigan Saga|13|2002
v15|CryoBurn|Vorkosigan Saga|14|2010
v14|Captain Vorpatril's Alliance|Vorkosigan Saga|15|2012
v16|Gentleman Jole and the Red Queen|Vorkosigan Saga|16|2016
u1|The Flowers of Vashnoi|Vorkosigan Saga|14.1|2018|Novella
`);

w('hungergames','The Hunger Games','Suzanne Collins',{find:'hunger games',
rec:'h1-3 p1-2',chron:'p1-2 h1-3',
why:'The trilogy first. Both prequels lean on what you already know about Snow and Haymitch.'},`
h1|The Hunger Games|The Hunger Games|1|2008
h2|Catching Fire|The Hunger Games|2|2009
h3|Mockingjay|The Hunger Games|3|2010
p1|The Ballad of Songbirds and Snakes|The Hunger Games|0|2020|Prequel, 64 years earlier
p2|Sunrise on the Reaping|The Hunger Games|0|2025|Prequel, 24 years earlier
`);

w('hdm','His Dark Materials and The Book of Dust','Philip Pullman',{find:'his dark materials,book of dust',
rec:'h1-3 x1 x2 b1 x3 b2-3',chron:'x2 b1 h1-3 x1 x3 b2-3',
why:'The first trilogy, then The Book of Dust. La Belle Sauvage is a prequel, but it was written for people who already know Lyra.'},`
h1|The Golden Compass;Northern Lights|His Dark Materials|1|1995
h2|The Subtle Knife|His Dark Materials|2|1997
h3|The Amber Spyglass|His Dark Materials|3|2000
x1|Lyra's Oxford|His Dark Materials|3.5|2003|Short story
x2|Once Upon a Time in the North|His Dark Materials|0.5|2008|Short prequel
b1|La Belle Sauvage;The Book of Dust: La Belle Sauvage|The Book of Dust|1|2017|Prequel
b2|The Secret Commonwealth|The Book of Dust|2|2019
x3|Serpentine|His Dark Materials|3.6|2020|Short story
b3|The Rose Field|The Book of Dust|3|2025
`);

w('oldkingdom','The Old Kingdom','Garth Nix',{find:'old kingdom,abhorsen,sabriel',also:['The Old Kingdom','Abhorsen'],
rec:'o1-3 p1 o5 p2',chron:'p1 p2 o1-3 o5',
why:'Start with Sabriel. The prequels fill in families you meet in the first three books, and Goldenhand picks up threads from Clariel.'},`
o1|Sabriel|Abhorsen|1|1995
o2|Lirael|Abhorsen|2|2001
o3|Abhorsen|Abhorsen|3|2003
p1|Clariel|Abhorsen|4|2014|Prequel, 600 years earlier
o5|Goldenhand|Abhorsen|5|2016
p2|Terciel & Elinor;Terciel and Elinor|Abhorsen|6|2021|Prequel about Sabriel's parents
`);

w('tortall','Tortall','Tamora Pierce',{find:'tortall,alanna,tamora pierce',also:['Tortall'],
rec:'l1-4 i1-4 p1-4 t1-2 b1-3 n1',chron:'b1-3 l1-4 n1 i1-4 p1-4 t1-2',
why:'Begin with Alanna and go by series: each new heroine meets the ones before her. Beka Cooper\'s books are set two centuries earlier and are fine at the end, or by themselves.',
cwhy:'Tempests and Slaughter covers Numair\'s school days, which overlap with Alanna\'s books.'},`
l1|Alanna: The First Adventure|Song of the Lioness|1|1983
l2|In the Hand of the Goddess|Song of the Lioness|2|1984
l3|The Woman Who Rides Like a Man|Song of the Lioness|3|1986
l4|Lioness Rampant|Song of the Lioness|4|1988
i1|Wild Magic|Immortals|1|1992
i2|Wolf-Speaker|Immortals|2|1994
i3|Emperor Mage|Immortals|3|1995
i4|The Realms of the Gods|Immortals|4|1996
p1|First Test|Protector of the Small|1|1999
p2|Page|Protector of the Small|2|2000
p3|Squire|Protector of the Small|3|2001
p4|Lady Knight|Protector of the Small|4|2002
t1|Trickster's Choice|Daughter of the Lioness|1|2003
t2|Trickster's Queen|Daughter of the Lioness|2|2004
b1|Terrier|Beka Cooper|1|2006
b2|Bloodhound|Beka Cooper|2|2009
x1|Tortall and Other Lands: A Collection of Tales;Tortall and Other Lands|Tortall|0|2011|Stories
b3|Mastiff|Beka Cooper|3|2011
n1|Tempests and Slaughter|The Numair Chronicles|1|2018
`);

w('riftwar','The Riftwar Cycle','Raymond E. Feist',{find:'riftwar,midkemia,feist,krondor',also:['Riftwar Cycle','Raymond E. Feists Magician Apprentice'],
rec:'r1-4 e1-3 k1-2 s1-4 c1-3 d1-3 m1-2 z1-3 l1-3 g1-3',chron:'r1-2 g3 g1-2 e1 r3-4 e2 l1 e3 l2-3 k1-2 s1-4 c1-3 d1-3 m1-2 z1-3',
why:'The main story in the order it came out, with the Empire books read as one trilogy. The Riftwar Legacy and Legends of the Riftwar fill gaps and can wait.',
cwhy:'The timeline from Raymond E. Feist\'s website. It splits the Empire Trilogy up, so save it for a reread.'},`
r1|Magician: Apprentice|The Riftwar Saga|1|1982|Often sold with Magician: Master as one book, Magician
r2|Magician: Master|The Riftwar Saga|2|1982
r3|Silverthorn|The Riftwar Saga|3|1985
r4|A Darkness At Sethanon|The Riftwar Saga|4|1986
e1|Daughter of the Empire|The Empire Trilogy|1|1987
k1|Prince of the Blood|Krondor's Sons|1|1989
e2|Servant of the Empire|The Empire Trilogy|2|1990
e3|Mistress of the Empire|The Empire Trilogy|3|1992
k2|The King's Buccaneer|Krondor's Sons|2|1992
s1|Shadow of a Dark Queen|The Serpentwar Saga|1|1994
s2|Rise of a Merchant Prince|The Serpentwar Saga|2|1995
s3|Rage of a Demon King|The Serpentwar Saga|3|1997
s4|Shards of a Broken Crown|The Serpentwar Saga|4|1998
l1|Krondor: The Betrayal|The Riftwar Legacy|1|1998
l2|Krondor: The Assassins|The Riftwar Legacy|2|1999
l3|Krondor: Tear of the Gods|The Riftwar Legacy|3|2000
g1|Honoured Enemy;Honored Enemy|Legends of the Riftwar|1|2001
g2|Murder in LaMut|Legends of the Riftwar|2|2002
c1|Talon of the Silver Hawk|Conclave of Shadows|1|2002
g3|Jimmy the Hand|Legends of the Riftwar|3|2003
c2|King of Foxes|Conclave of Shadows|2|2003
c3|Exile's Return|Conclave of Shadows|3|2004
d1|Flight of the Nighthawks|The Darkwar Saga|1|2005
d2|Into a Dark Realm|The Darkwar Saga|2|2006
d3|Wrath of a Mad God|The Darkwar Saga|3|2008
m1|Rides a Dread Legion|The Demonwar Saga|1|2009
m2|At the Gates of Darkness|The Demonwar Saga|2|2010
z1|A Kingdom Besieged|The Chaoswar Saga|1|2011
z2|A Crown Imperilled|The Chaoswar Saga|2|2012
z3|Magician's End|The Chaoswar Saga|3|2013
`);

w('mercyverse','The Mercyverse','Patricia Briggs',{find:'mercyverse,mercy thompson,alpha and omega',also:[],
rec:'m1 m2 a0 m3 a1 m4 a2 m5 m6 a3 m7 m8 a4 m9 m10 a5 m11 m12 a6 m13 m14',
why:'Both series together, in the order they came out. Events in one affect the other. You can also read either series alone: By series shows them apart.'},`
m1|Moon Called|Mercy Thompson|1|2006
m2|Blood Bound|Mercy Thompson|2|2007
a0|On the Prowl|Alpha & Omega|0.5|2007|Holds the novella Alpha and Omega. Read it before Cry Wolf
m3|Iron Kissed|Mercy Thompson|3|2008
a1|Cry Wolf|Alpha & Omega|1|2008
m4|Bone Crossed|Mercy Thompson|4|2009
a2|Hunting Ground|Alpha & Omega|2|2009
m5|Silver Borne|Mercy Thompson|5|2010
m6|River Marked|Mercy Thompson|6|2011
a3|Fair Game|Alpha & Omega|3|2012
m7|Frost Burned|Mercy Thompson|7|2013
m8|Night Broken|Mercy Thompson|8|2014
a4|Dead Heat|Alpha & Omega|4|2015
m9|Fire Touched|Mercy Thompson|9|2016
m10|Silence Fallen|Mercy Thompson|10|2017
a5|Burn Bright|Alpha & Omega|5|2018
m11|Storm Cursed|Mercy Thompson|11|2019
m12|Smoke Bitten|Mercy Thompson|12|2020
a6|Wild Sign|Alpha & Omega|6|2021
m13|Soul Taken|Mercy Thompson|13|2022
m14|Winter Lost|Mercy Thompson|14|2024
`);

w('reacher','Jack Reacher','Lee Child',{find:'jack reacher,reacher',
rec:'j1-31',chron:'j8 j28 j21 j16 j1-7 j9-15 j17-20 j22-27 j29-31',
why:'Release order, as the official site suggests. Nearly every book stands alone, so you can also jump in anywhere.',
cwhy:'Puts the four novels from his army years first.'},`
j1|Killing Floor|Jack Reacher|1|1997
j2|Die Trying|Jack Reacher|2|1998
j3|Tripwire|Jack Reacher|3|1999
j4|Running Blind;The Visitor|Jack Reacher|4|2000
j5|Echo Burning|Jack Reacher|5|2001
j6|Without Fail|Jack Reacher|6|2002
j7|Persuader|Jack Reacher|7|2003
j8|The Enemy|Jack Reacher|8|2004|Set in his army years
j9|One Shot|Jack Reacher|9|2005
j10|The Hard Way|Jack Reacher|10|2006
j11|Bad Luck and Trouble|Jack Reacher|11|2007
j12|Nothing to Lose|Jack Reacher|12|2008
j13|Gone Tomorrow|Jack Reacher|13|2009
j14|61 Hours|Jack Reacher|14|2010|Worth Dying For follows straight on
j15|Worth Dying For|Jack Reacher|15|2010
j16|The Affair|Jack Reacher|16|2011|Leads up to Killing Floor
j17|A Wanted Man|Jack Reacher|17|2012
j18|Never Go Back|Jack Reacher|18|2013
j19|Personal|Jack Reacher|19|2014
j20|Make Me|Jack Reacher|20|2015
j21|Night School|Jack Reacher|21|2016|Set in his army years
j22|The Midnight Line|Jack Reacher|22|2017
j23|Past Tense|Jack Reacher|23|2018
j24|Blue Moon|Jack Reacher|24|2019
j25|The Sentinel|Jack Reacher|25|2020
j26|Better Off Dead|Jack Reacher|26|2021
j27|No Plan B|Jack Reacher|27|2022
j28|The Secret|Jack Reacher|28|2023|Set in his army years
j29|In Too Deep|Jack Reacher|29|2024
j30|Exit Strategy|Jack Reacher|30|2025
j31|Chain Reaction|Jack Reacher|31|2026
`);

w('vampireacademy','Vampire Academy and Bloodlines','Richelle Mead',{find:'vampire academy,bloodlines',
rec:'v1-6 b1-6',chron:'v1-6 b1-6',
why:'All of Vampire Academy, then Bloodlines, which follows on and gives away the ending.',cwhy:'Bloodlines begins soon after Last Sacrifice.'},`
v1|Vampire Academy|Vampire Academy|1|2007
v2|Frostbite|Vampire Academy|2|2008
v3|Shadow Kiss|Vampire Academy|3|2008
v4|Blood Promise|Vampire Academy|4|2009
v5|Spirit Bound|Vampire Academy|5|2010
v6|Last Sacrifice|Vampire Academy|6|2010
b1|Bloodlines|Bloodlines|1|2011
b2|The Golden Lily|Bloodlines|2|2012
b3|The Indigo Spell|Bloodlines|3|2013
b4|The Fiery Heart|Bloodlines|4|2013
b5|Silver Shadows|Bloodlines|5|2014
b6|The Ruby Circle|Bloodlines|6|2015
`);

w('mazerunner','The Maze Runner','James Dashner',{find:'maze runner,maze cutter',also:['The Maze Runner'],
rec:'m1-3 p1-2 c1-3',chron:'p1-2 m1-3 c1-3',
why:'The trilogy, then the two prequels, then the sequels. Reading the prequels first ruins the mystery of the Maze.'},`
m1|The Maze Runner|Maze Runner|1|2009
m2|The Scorch Trials|Maze Runner|2|2010
m3|The Death Cure|Maze Runner|3|2011
p1|The Kill Order|Maze Runner|0.5|2012|Prequel
p2|The Fever Code|Maze Runner|0.6|2016|Prequel
c1|The Maze Cutter|The Maze Cutter|1|2022|Set 73 years later
c2|The Godhead Complex|The Maze Cutter|2|2023
c3|The Infinite Glade|The Maze Cutter|3|2025
`);

/* ---------- finding a world, and its books in an order ---------- */
const S=root.Series,fold=S.fold,norm=S.norm,last=a=>fold((a||'').split(',')[0]).split(' ').pop();
const ids=s=>(s||'').trim().split(/\s+/).filter(Boolean).flatMap(x=>{const m=x.match(/^([a-z]+)(\d+)-(\d+)$/);return m?Array.from({length:m[3]-m[2]+1},(_,i)=>m[1]+(+m[2]+i)):[x]});
const T=new Map(),K=new Map();
for(const x of W){x.keys=new Set([...x.rows.map(r=>r.s),...(x.also||[]),x.name].map(norm));x.who=new Set(x.rows.map(r=>last(r.a)));for(const r of x.rows)for(const t of r.t)T.set(fold(t)+'|'+last(r.a),x);for(const k of x.keys)K.has(k)?K.get(k).push(x):K.set(k,[x])}
const bare=t=>fold((t||'').split('(')[0]),people=b=>(b.a||'').split(',').map(last);
// The world a book belongs to, by its title or by one of its series. Two authors can share a series name, so the author has to fit too.
const of=b=>{if(!b)return null;const p=people(b);for(const a of p){const x=T.get(bare(b.t)+'|'+a);if(x)return x}for(const s of S.names(b)){const x=(K.get(norm(s.n))||[]).find(x=>p.some(a=>x.who.has(a)));if(x)return x}return null};
const cache=new WeakMap();
const index=eng=>{let m=cache.get(eng);if(m)return m;m=new Map();for(const b of eng.byId.values()){const k=bare(b.t)+'|'+last(b.a);if(![...S.names(b)].some(s=>/manga|graphic/i.test(s.n))&&(!m.has(k)||(m.get(k).cnt||0)<(b.cnt||0)))m.set(k,b)}cache.set(eng,m);return m};
// Rows of a world with a book on each: yours if you have it, else the catalogue's, else one made from the row.
function books(eng,x,lib){const ix=index(eng),mine=new Map();for(const b of Object.values(lib||{}))for(const a of people(b)){mine.set(bare(b.t)+'|'+a,b);const t=(b.t||'').split(/:\s*/);if(t.length===2&&!S.SET.test(b.t)&&!/manga|graphic/i.test(b.s||'')){const k=bare(t[1])+'|'+a;if(!mine.has(k))mine.set(k,b)}}
  const hit=x.rows.map(r=>{for(const m of[mine,ix])for(const t of r.t){const b=m.get(fold(t)+'|'+last(r.a));if(b)return b}return null});
  const top=hit.filter(Boolean).sort((p,q)=>(q.cnt||0)-(p.cnt||0))[0],g=top&&top.g||[];
  return x.rows.map((r,i)=>{const later=!hit[i]&&(root.LATER||[]).find(l=>r.t.some(t=>fold(t)===fold(l[2]))&&last(l[5]||l[3])===last(r.a));return{...r,b:hit[i]||(later?S.stub(later,g):S.stub([r.s,r.k,r.t[0],r.a,r.y],g))}})}
const KINDS=[['rec','Recommended'],['chron','Chronological'],['rel','Release'],['set','By series']];
// Which orders this world has. "By series" is left out when there is only one, or when it would repeat the recommended list.
const seq=(x,o)=>o==='rec'||o==='chron'?ids(x[o]):o==='rel'?x.rows.map(r=>r.i):(()=>{const n=[...new Set(ids(x.rec).concat(x.rows.map(r=>r.i)).map(i=>x.rows.find(r=>r.i===i).s))];return n.flatMap(s=>{const l=x.rows.filter(r=>r.s===s);return l.sort((p,q)=>(p.k||99)-(q.k||99)||p.y-q.y).map(r=>r.i)})})();
const orders=x=>KINDS.filter(([k])=>k==='rec'||k==='rel'||k==='chron'&&x.chron||k==='set'&&new Set(x.rows.map(r=>r.s)).size>1&&seq(x,'set').join()!==seq(x,'rec').join());
const WHY={rel:'The order the books came out.',chron:'By when the story happens.',set:'Each series on its own, first book to last.'};
// {list, rest, why}: the books in one order, the ones that have no place in it, and a line on what it is for.
function order(eng,x,o,lib){const all=books(eng,x,lib),by=new Map(all.map(r=>[r.i,r])),q=seq(x,o),on=new Set(q);
  const same=o!=='rec'&&o!=='set'&&seq(x,o).join()===seq(x,'rec').join();
  return{list:q.map(i=>by.get(i)),rest:all.filter(r=>!on.has(r.i)),why:o==='rec'?x.why:(same?'The same as the recommended order. ':'')+(o==='chron'&&x.cwhy||o==='rel'&&x.rwhy||(same?'':WHY[o]))}}
// Typing the name of a world, one of its series or a nickname finds it. Short words have to be exact, or "dark" would find half of these.
const the=t=>fold(t).replace(/^(the|a) /,'');
const find=q=>{const f=the(q);if(f.length<3)return[];return W.filter(x=>[x.name,...x.keys,...x.find.split(',')].map(the).some(n=>n===f||f.length>4&&n.startsWith(f))).slice(0,2)};
root.Worlds={all:W,of,orders,order,books,seq,find,ids,get:id=>W.find(x=>x.id===id)};
if(typeof module!=='undefined')module.exports=root.Worlds;
})(typeof window!=='undefined'?window:globalThis);
