import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 393
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();E=[]
    async def phone(name,data):
      c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block')
      await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort())
      g=await c.new_page();g.set_default_timeout(7000);g.on('pageerror',lambda e:E.append(name+': '+str(e)))
      if data:await g.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open(data).read()))
      await g.goto('http://localhost:8123/');await g.wait_for_selector('nav');await g.wait_for_timeout(500);return g
    nav=lambda g,i:g.click('nav button >> nth=%d'%i);lib=lambda g:g.evaluate("new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('nn-library-v1')||'{\"books\":{}}').books),400))")
    async def shot(g,n,full=True):
      if full:
        h=await g.evaluate("(()=>{const s=document.querySelector('.sbody')||document.querySelector('main');return s.scrollHeight+170})()");await g.set_viewport_size({'width':W,'height':max(852,min(h,3800))});await g.wait_for_timeout(350)
        ov=await g.evaluate("[...document.querySelectorAll('main *,.sbody *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&!e.closest('.strip,.chips,svg,.bhead,.conf,.cv,.pick')}).slice(0,3).map(e=>e.className+'|'+e.textContent.slice(0,30))")
        if ov:print(n,'OVERFLOW',ov)
      await g.screenshot(path='/home/claude/shots/f%d-%s.png'%(W,n));await g.set_viewport_size({'width':W,'height':852})
    col=await phone('colin','/home/claude/sample.json');before=await lib(col)
    await nav(col,3);await col.wait_for_selector('#jname');await shot(col,'join');await col.fill('#jname','Colin');await col.click('.inks button >> nth=3');await col.click('.btn:has-text("Join")');await col.wait_for_selector('.bigcode');code=await col.inner_text('.bigcode b');print('code',code)
    after=await lib(col);print('library untouched by joining:',before==after,len(after));print('kept aside:',await col.evaluate("Object.keys(JSON.parse(localStorage.getItem('nn-before-sync')).books).length"))
    sam=await phone('sam','/home/claude/sam.json');await sam.goto('http://localhost:8123/#join-'+code.replace('-',''));await sam.reload();await sam.wait_for_selector('#jcode');print('invite prefilled:',await sam.input_value('#jcode'));await sam.fill('#jname','Sam');await sam.click('.btn:has-text("Join")');await sam.wait_for_selector('.people button')
    ava=await phone('ava',None);await nav(ava,3);await ava.fill('#jname','Ava');await ava.click('.btn:has-text("Join")');await ava.wait_for_selector('[role=alert]');print('no code:',await ava.inner_text('[role=alert]'));await ava.fill('#jcode',code.lower());await ava.click('.btn:has-text("Join")');await ava.wait_for_selector('.people button')
    # colin sees both, compares, plays
    await nav(col,0);await nav(col,3);await col.wait_for_selector('.people button >> nth=1');await col.wait_for_timeout(700);print('badge',await col.locator('.badge').count(),await col.locator('.people').inner_text())
    await col.click('.people button:has-text("Sam")');await col.wait_for_selector('.match');await shot(col,'friend');t=await col.inner_text('.sbody');print('hidden book shown?','Goldfinch' in t,'| note leaked?','PRIVATE' in t)
    await col.click('.both >> nth=0');await col.wait_for_selector('.dots');await shot(col,'duo');await col.click('.shead .btn')
    await col.click('.tile:has-text("Mix for two")');await col.wait_for_selector('.mhead');print('blend',(await col.locator('.item h3').all_inner_texts())[:5]);await shot(col,'blend');await col.click('.shead .btn')
    await col.click('.tile:has-text("Know Sam")');await col.wait_for_selector('.rng')
    for i in range(5):await col.click('text=Lock it in');await (shot(col,'know') if i==0 else asyncio.sleep(0));await col.click('.sbody > .btn.pri')
    print('know:',await col.inner_text('.champ'));await col.click('.shead .btn');await col.click('.shead .btn')
    # recommend
    await nav(col,1);await col.fill('#findq','project hail mary');await col.wait_for_timeout(400)
    await col.fill('#findq','the left hand of darkness');await col.wait_for_timeout(500);await col.click('.item button >> nth=1');await col.wait_for_selector('.circle');await col.click('text=Recommend to a friend');await col.click('.ppl button:has-text("Sam")');await col.fill('#recnote','Slow start, then it wrecks you.');await col.evaluate("(()=>{const e=document.querySelector('.rng');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,44);e.dispatchEvent(new Event('input',{bubbles:true}))})()");await shot(col,'rec');await col.click('text=Send to Sam');await col.wait_for_timeout(500);print('toast:',await col.inner_text('.toast span'));await col.click('.shead .btn')
    await nav(sam,0);await sam.evaluate("Cloud.refresh()");await sam.wait_for_selector('.gifts');await shot(sam,'gift',False);await nav(sam,3);await sam.wait_for_selector('.gift');await shot(sam,'inbox');await sam.click('.gift .btn >> nth=0');await sam.wait_for_timeout(500);print('sam saved it:',[x['status'] for x in (await lib(sam)).values() if 'Left Hand' in x['t']])
    # sam scores it on his phone; colin hears
    await nav(sam,2);await sam.click('.chips button:has-text("To read")');await sam.click('.shelf button');await sam.click('text=/read this. Rate it/');
    for i in range(10):await sam.click('.cat >> nth=%d >> .five button >> nth=%d'%(i,3 if i%2 else 4))
    await sam.wait_for_timeout(3200);await sam.click('.shead .btn')
    await nav(col,3);await col.evaluate("Cloud.refresh()");await col.wait_for_timeout(700);print('outcome:',[x for x in (await col.locator('.item p').all_inner_texts()) if 'Sam' in x][:1]);
    await col.click('.news .link >> nth=0');await col.click('.cheers button:has-text("Told you so")');await col.wait_for_timeout(500);await shot(col,'friends')
    # buddy read with a spoiler lock
    await nav(col,2);await col.click('.chips button:has-text("Reading")');await col.click('.shelf button');await col.click('text=Read together');await col.click('.ppl button:has-text("Ava")');await col.click('text=Start reading together');await col.wait_for_timeout(700);await col.click('.shead .btn');await nav(col,3);await col.evaluate("Cloud.refresh()");await col.click('.buddy');await col.fill('#bnote','Kaladin. KALADIN.');await col.click('text=Leave note >> nth=-1');await col.wait_for_timeout(600);await shot(col,'buddy')
    await ava.evaluate("Cloud.refresh()");await ava.click('.buddy');print('ava sees:',(await ava.inner_text('.bnote')).replace('\n',' '));await shot(ava,'buddylock');await ava.click('.shead .btn');await col.click('.shead .btn')
    # a second phone for colin, then edits both ways
    key=await col.evaluate("Cloud.me.key");two=await phone('colin2',None);await nav(two,3);await two.click('text=I have an account');await two.fill('#jkey',key);await two.click('.btn:has-text("Sign in")');await two.wait_for_selector('.people');L2=await lib(two);L1=await lib(col);print('second phone has',len(L2),'of',len(L1),'same:',{k:v.get('r') for k,v in L1.items()}=={k:v.get('r') for k,v in L2.items()})
    await nav(two,2);await two.click('.chips button:has-text("To read")');await two.click('.shelf button >> nth=0');await two.click('text=Remove from To read');await two.wait_for_timeout(3000);await col.evaluate("Cloud.sync()");await col.wait_for_timeout(400);f=lambda l:sorted((v['t'],v.get('status')) for v in l.values());print('removal reached phone one:',f(await lib(two))==f(await lib(col)),[v.get('status') for v in (await lib(col)).values() if v['t']=='Hyperion'])
    # account, sign out keeps books
    await nav(col,3);await col.click('text=Account');await shot(col,'account');await col.click('text=Sign out');await col.click('text=Yes, sign out');await col.wait_for_selector('#jkey');print('after sign out still has',len(await lib(col)),'books; key prefilled',bool(await col.input_value('#jkey')))
    await col.click('.btn:has-text("Sign in")');await col.wait_for_selector('.people');print('back in:',len(await lib(col)))
    print('errors',E);await b.close()
asyncio.run(main())
