import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 393
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block',has_touch=True)
    await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort())
    pg=await c.new_page();pg.set_default_timeout(6000);E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    await pg.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open('/home/claude/sample.json').read()))
    bad=[]
    def ok(n,v,x=''):
      print('ok ' if v else 'BAD',n,x);v or bad.append(n)
    async def full(n):
      h=await pg.evaluate("(document.querySelector('.sbody')||document.querySelector('main')).scrollHeight+90");await pg.set_viewport_size({'width':W,'height':min(h,3000)});await pg.wait_for_timeout(300);await pg.screenshot(path='/home/claude/shots/o%d-%s.png'%(W,n));await pg.set_viewport_size({'width':W,'height':852})
      wide=await pg.evaluate("[...document.querySelectorAll('.seg button,.sheet .btn,.sheet h2,.sheet h3')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)");ok(n+' fits',not wide,wide or '')
    titles=lambda:pg.locator('.vol h3').all_inner_texts()
    async def chip(n):await pg.click('[aria-label="Reading order"] button:has-text("%s")'%n);await pg.wait_for_timeout(200)
    async def home():
      while await pg.locator('.shead .btn').count():await pg.locator('.shead .btn').first.click();await pg.wait_for_timeout(250)
    async def find(q,t):
      await home();await pg.click('nav button >> nth=1');await pg.fill('#findq',q);await pg.wait_for_timeout(500);await pg.click('.item button:has-text("%s") >> nth=0'%t);await pg.wait_for_timeout(300)
    await pg.goto('http://localhost:8123/');await pg.wait_for_selector('.tiles');await pg.wait_for_timeout(600)
    # Farseer, from a book page
    await find("assassin's apprentice","Assassin's Apprentice");await full('book');ok('book names its world',await pg.locator('.serl:has-text("Realm of the Elderlings")').count()==1)
    await pg.click('.serl:has-text("Farseer")');await pg.wait_for_timeout(400);await full('farseer');t=await titles();ok('elderlings recommended',t[:4]==["Assassin's Apprentice",'Royal Assassin',"Assassin's Quest",'Ship of Magic'],t[:4])
    await chip('Chronological');t=await titles();ok('elderlings chronological',t[0].startswith('The Willful'),t[0])
    await chip('Release');t=await titles();ok('elderlings release',t[-1]=="Assassin's Fate",t[-1])
    await chip('By series');await full('byseries');ok('five series',await pg.locator('.grp h2').count()==5)
    await chip('Recommended')
    await pg.click('.seg button:has-text("Farseer")');await pg.wait_for_timeout(300);t=await titles();ok('toggle to one series','Ship of Magic' not in t and 'Royal Assassin' in t,t);await full('one');await pg.click('.seg button:has-text("Elderlings")')
    # Mistborn leads to the Cosmere
    await find('final empire','The Final Empire');await pg.click('.serl:has-text("Mistborn")');await pg.wait_for_timeout(300);ok('cosmere',await pg.inner_text('.mhead h2')=='The Cosmere')
    for n in['Recommended','Chronological','Release','By series']:await chip(n);await full('cosmere-'+n[:3]);print('   ',n,(await titles())[:6])
    await chip('Recommended')
    # Save a book the catalogue does not have, find it again, undo
    async def made():return await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('nn-library-v1')).books).filter(k=>k==='lhoids-travails-tress-of-the-emerald-sea').length")
    s=pg.locator('button[aria-label="Save Tress of the Emerald Sea"]');n0=len(await titles());await s.click();await pg.wait_for_timeout(900);ok('made book saved',await made()==1 and await s.count()==0 and len(await titles())==n0);await pg.click('.toast button') if await pg.locator('.toast button').count() else None
    await pg.click('button[aria-label="Open Tress of the Emerald Sea"] >> nth=0');await pg.wait_for_timeout(300);await full('madebook');await pg.click('.shead .btn >> nth=0');await pg.wait_for_timeout(300)
    n1=await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('nn-library-v1')).books).length");await pg.click('text=/Save (all|the other)/');await pg.wait_for_timeout(900);n2=await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('nn-library-v1')).books).length");await pg.click('.toast button');await pg.wait_for_timeout(900);n3=await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('nn-library-v1')).books).length");ok('save the rest, undo',n2>n1 and n3==n1,(n1,n2,n3))
    # Find: a world by name, and the row of worlds
    await find('cosmere','The Cosmere');ok('find a world',await pg.inner_text('.mhead h2')=='The Cosmere');await home();await full('find');await pg.fill('#findq','');await pg.wait_for_timeout(300);await full('findrow');await pg.click('.chips button:has-text("Discworld")');await pg.wait_for_timeout(300);t=await titles();ok('discworld',len(t)==41 and t[0]=='Guards! Guards!',(len(t),t[0]));ok('no chronological tab',await pg.locator('button:has-text("Chronological")').count()==0);await full('discworld')
    # Next up: read the first five, the button jumps to the sixth
    async def shelf(ts):await pg.evaluate("ts=>{const k='nn-library-v1',d=JSON.parse(localStorage.getItem(k));for(const[id,t]of ts)d.books[id]={id,t,a:'Terry Pratchett',g:[],status:'read'};localStorage.setItem(k,JSON.stringify(d))}",ts)
    await shelf([['w1','Guards! Guards!'],['w2','Men at Arms'],['w3','Feet of Clay'],['w4','Jingo'],['w5','The Fifth Elephant']]);await pg.reload();await pg.wait_for_selector('nav');await pg.click('nav button >> nth=1');await pg.click('.chips button:has-text("Discworld")');await pg.wait_for_timeout(400)
    ok('counts read books saved under other ids','5 of 41' in await pg.inner_text('.sbody'));ok('next up is Night Watch','Night Watch' in await pg.inner_text('.vol:has-text("Next up")'));await pg.click('text=Go to next up');await pg.wait_for_timeout(700);bx=await pg.locator('.vol:has-text("Next up")').bounding_box();ok('jumps there',0<bx['y']<800,round(bx['y']));await pg.screenshot(path='/home/claude/shots/o%d-next.png'%W)
    # A world that is one series, and a series with no world
    await find('great hunt','The Great Hunt');await pg.click('.serl >> nth=1');await pg.wait_for_timeout(300);await full('wot');await pg.click('.seg button:has-text("Every edition")');await pg.wait_for_timeout(200);ok('editions kept',await pg.locator('summary').count()==1)
    await find('red rising','Red Rising');await pg.click('.serl >> nth=1');await pg.wait_for_timeout(300);ok('no world, plain series page',await pg.locator('[aria-label="Reading order"]').count()==0 and 'Golden Son' in await titles())
    print('page errors',E);print('PROBLEMS '+', '.join(bad) if bad or E else 'all good');await b.close();sys.exit(1 if bad or E else 0)
asyncio.run(main())
