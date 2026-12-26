import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':760 if W<500 else 900},device_scale_factor=1.5,service_workers='block')
    await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort())
    pg=await c.new_page();pg.set_default_timeout(6000);E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    j=json.load(open('/home/claude/sample.json'));k=[x for x in j['books'] if j['books'][x]['t']=='Gone Girl'][0];j['books'][k]['r']={}
    await pg.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(json.dumps(j)))
    o='/home/claude/shots/r%d-'%W;S=lambda n:pg.screenshot(path=o+n+'.png')
    get=lambda:pg.evaluate("new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('nn-library-v1')).books['%s'].r),400))"%k)
    await pg.goto('http://localhost:8123/');await pg.wait_for_selector('.tiles')
    await pg.click('text=Take the quiz');await pg.wait_for_timeout(400);await S('q1')
    for i in range(4):await pg.click('.qa button >> nth=%d'%(i%5));await pg.wait_for_timeout(320)
    await S('q5');await pg.click('text=Back');await pg.wait_for_timeout(100);print('after back:',await pg.inner_text('.kind'))
    await pg.click('text=Finish later');await pg.click('text=How was Gone Girl?');
    await pg.click('.nowr [aria-label="Open Gone Girl"]');await pg.click('.seg button:has-text("Quiz")');await pg.wait_for_timeout(200);await pg.locator('.rate').scroll_into_view_if_needed();await S('mode');await pg.click('text=Carry on')
    print('resumed at:',await pg.inner_text('.kind'))
    while await pg.locator('.qa').count():await pg.click('.qa button >> nth=1');await pg.wait_for_timeout(320)
    await pg.wait_for_timeout(500);await S('res');await pg.click('[aria-label="Raise Prose"]') if await pg.locator('[aria-label="Raise Prose"]').is_enabled() else None
    tot=await pg.inner_text('.res .big');await pg.click('text=Save these scores');g=await get();print('quiz saved',tot,g,round(sum(g.values())))
    # 20 question with comparisons
    await pg.click('text=20 questions');seen=0;n=0
    while await pg.locator('.qa').count():
      if await pg.locator('.duel.sm').count() and not seen:seen=1;await pg.wait_for_timeout(300);await S('cmp')
      n+=1;await pg.click('.qa button >> nth=0');await pg.wait_for_timeout(300)
    print('20q asked',n);await pg.click('text=Leave without saving')
    # versus: a reader whose true answer is 4 everywhere should land on 4
    await pg.click('.seg button:has-text("Versus")');await pg.click('.panel .btn:has-text("Start")');await pg.wait_for_timeout(300);await S('vs');n=0
    lib=json.load(open('/home/claude/sample.json'))['books'];short=lambda t:t.split(':')[0].split('(')[0].strip();L={short(x['t']):x for x in lib.values()};C=['Characters','Relationships','Communication','Prose','World Building','Tropes','Plot','Pacing','Payoff','Impact'];K=['characters','relationships','communication','prose','world','tropes','plot','pacing','payoff','impact']
    while await pg.locator('.qn').count():
      cat=K[C.index(await pg.inner_text('.kind'))];n+=1
      if await pg.locator('.duel').count():
        v=L[await pg.inner_text('.duel button >> nth=1 >> span >> nth=-1')]['r'][cat]
        await (pg.click('.duel button >> nth=0') if 4>v else pg.click('.duel button >> nth=1') if 4<v else pg.click('text=About even'))
      else:
        t=await pg.locator('.qa button').count();await pg.click('.qa button >> nth=0')
    await pg.click('text=Save these scores');g=await get();print('versus taps',n,g)
    # desk
    await pg.click('.seg button:has-text("Mixer")');await pg.wait_for_timeout(200);await pg.locator('.say').scroll_into_view_if_needed();bx=await pg.locator('.desk').bounding_box()
    await pg.mouse.move(bx['x']+8,bx['y']+200);await pg.mouse.down()
    for i in range(10):await pg.mouse.move(bx['x']+bx['width']*(i+.5)/10,bx['y']+26+44*(4-i%5)+20,steps=2)
    await pg.mouse.up();await pg.wait_for_timeout(2300);await S('desk');print('desk',await get())
    await pg.click('.say + div .link');await pg.wait_for_timeout(300);await S('cat0')
    h=await pg.evaluate("document.querySelectorAll('.sbody')[1].scrollHeight+90");await pg.set_viewport_size({'width':W,'height':h});await pg.wait_for_timeout(300);await S('cat');await pg.set_viewport_size({'width':W,'height':760})
    await pg.locator('.shead .btn').last.click();print('book sheet still open:',await pg.locator('.desk').count());await pg.click('.shead .btn')
    await pg.click('nav button >> nth=4');await pg.click('.seg button:has-text("Guide")');await pg.set_viewport_size({'width':W,'height':1900});await pg.wait_for_timeout(300);await S('guide');await pg.click('.seg button:has-text("By score")');await pg.wait_for_timeout(200);await S('score')
    print('errors',E);await b.close()
asyncio.run(main())
