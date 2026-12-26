import sys,json,asyncio
from playwright.async_api import async_playwright
W=int(sys.argv[2]) if len(sys.argv)>2 else 393
async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':852 if W<500 else 900},device_scale_factor=1.5,service_workers='block',has_touch=True)
    await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort())
    pg=await c.new_page();pg.set_default_timeout(6000);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    await pg.add_init_script('navigator.canShare=undefined');await pg.clock.set_fixed_time('2026-12-15T19:30:00') if which!='story' else await pg.add_init_script('navigator.canShare=undefined')
    if which!='empty':
      d=open('/home/claude/sample.json').read()
      if which=='small':
        j=json.loads(d);j['books']=dict(list(j['books'].items())[:2]);d=json.dumps(j)
      await pg.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(d))
    o='/home/claude/shots/%s-%d-'%(which,W)
    await pg.goto('http://localhost:8123/');await pg.wait_for_selector('.tiles' ,timeout=20000);await pg.wait_for_timeout(700)
    async def full(n):
      h=await pg.evaluate("(()=>{const m=document.querySelector('.sbody')||document.querySelector('main');return m.scrollHeight+160})()")
      await pg.set_viewport_size({'width':W,'height':min(h,5200)});await pg.wait_for_timeout(350);await pg.screenshot(path=o+n+'.png');await pg.set_viewport_size({'width':W,'height':852})
      ov=await pg.evaluate("[...document.querySelectorAll('main *,.sbody *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&!e.closest('.strip,.chips,svg,.bhead,.conf,.cv')}).slice(0,4).map(e=>e.className+'|'+e.textContent.slice(0,30))")
      if ov:print(n,'OVERFLOW',ov)
    await full('foryou')
    if which in('main','small'):
      nav=lambda t:pg.click('nav button >> nth=%d'%['For you','Find','Library','Friends','You'].index(t))
      await nav('You');await pg.wait_for_timeout(300);print(errs);await full("you")
    if which=='main':
      for t in('Tuning','Guide','Backup'):
        await pg.click('.seg button:has-text("%s")'%t);await full(t)
      await nav('Library');await full('lib')
      await pg.click('.seg button:has-text("Spines")');await full('spines')
      await nav('Find');await pg.fill('#findq','dune');await pg.wait_for_timeout(500);await full('find')
      await nav('For you');await pg.click('.tiles .tile >> nth=0');await full('mix')
      await pg.click('.item button >> nth=1');await full('book');await pg.click('.shead .btn');await pg.wait_for_timeout(100);print('back to',await pg.inner_text('.shead b'));await pg.click('.shead .btn')
      await pg.click('.duo .tile >> nth=0');await pg.click('.moods button >> nth=1');await pg.click('.moods button >> nth=7');await full('make');await pg.click('text=Make my mix');await pg.wait_for_timeout(500);await full('mymix');await pg.click('.btn:has-text("Keep this mix")');await pg.click('.shead .btn');await pg.click('.shead .btn')
      await pg.click('.duo .tile >> nth=1');await full('face')
      for i in range(7):await pg.click('.face button >> nth=%d'%(i%2));await pg.wait_for_timeout(60)
      await pg.wait_for_timeout(500);await full('champ');await pg.click('.shead .btn')
      await pg.click('text=Unwrap it');await pg.wait_for_timeout(700);await pg.locator('.blind').screenshot(path=o+'blind.png')
      await nav('Library');await pg.click('.chips button:has-text("Reading")');await pg.wait_for_timeout(200);await pg.click('.spines button >> nth=0');
      for i in range(10):await pg.click('.cat >> nth=%d >> .five button >> nth=%d'%(i,4 if i%3 else 3))
      await pg.wait_for_timeout(500);await pg.screenshot(path=o+'won.png');await full('rated')
    if which=='story':
      await pg.click('.recap');n=await pg.locator('.prog u').count()
      for i in range(n):
        await pg.wait_for_timeout(1700);await pg.screenshot(path=o+'%02d.png'%i)
        if i<n-1:await pg.mouse.click(W*.7,400)
      await pg.click('text=Share this');await pg.wait_for_timeout(900);await pg.screenshot(path=o+'share.png')
    print(which,W,'errors',errs);await b.close()
for w in sys.argv[1].split(','):asyncio.run(main(w))
