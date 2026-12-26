import asyncio,json
from playwright.async_api import async_playwright
W=393
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/home/claude/bar.y4m']);c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block',permissions=['camera'])
    async def rt(r):
      u=r.request.url
      if 'isbn=9780441013593' in u:return await r.fulfill(json={"docs":[{"key":"/works/OL893415W","title":"Dune","author_name":["Frank Herbert"],"first_publish_year":1965}]},headers={'access-control-allow-origin':'*'})
      if 'localhost' in u or u[:5] in('data:','blob:'):return await r.continue_()
      await r.abort()
    await c.route('**/*',rt);g=await c.new_page();g.set_default_timeout(8000);E=[];g.on('pageerror',lambda e:E.append(str(e)))
    await g.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open('/home/claude/sample.json').read()))
    nav=lambda i:g.click('nav button >> nth=%d'%i);get=lambda:g.evaluate("new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('nn-library-v1'))),400))")
    async def shot(n):
      h=await g.evaluate("(()=>{const s=document.querySelector('.sbody')||document.querySelector('main');return s.scrollHeight+170})()");await g.set_viewport_size({'width':W,'height':max(852,min(h,3600))});await g.wait_for_timeout(300);await g.screenshot(path='/home/claude/shots/e-%s.png'%n);await g.set_viewport_size({'width':W,'height':852})
    await g.goto('http://localhost:8123/');await g.wait_for_selector('.tiles')
    await nav(4);await g.click('[aria-label=More]');await g.click('[aria-label=More]');await g.click('text=Set goal');await g.wait_for_timeout(200);print('goal:',(await g.inner_text('.goal')).replace('\n',' | '))
    await nav(2);await g.click('.chips button:has-text("Reading")');await g.click('.shelf button');await g.fill('[aria-label]:has-text("x") >> nth=0','') if False else None
    inp=g.locator('label:has-text("Page I\'m on") input');await inp.fill('');await inp.type('450');d=await get();print('page log (from,to):',d['meta']['log']['days'])
    await g.click('text=Start timer');await g.wait_for_timeout(1200);await g.evaluate("(()=>{const t=JSON.parse(localStorage.getItem('nn-ui-timer'));t.at-=31*60000;localStorage.setItem('nn-ui-timer',JSON.stringify(t))})()");await g.click('.shead .btn');await nav(0);print('home shows timer:',await g.locator('text=Timer running').count());await g.click('text=Timer running');await g.wait_for_timeout(300);print('clock',await g.inner_text('.timer b'));await shot('timer');await g.click('.timer .btn');await g.fill('#tpage','480');await g.click('text=Save session');await g.wait_for_timeout(200);print(await g.inner_text('.toast span'),'|',(await g.inner_text('.timer')).replace('\n',' '));d=await get();print(d['meta']['log']['days'])
    await g.click('text=New shelf');await g.fill('#newtag','Cozy winter');await g.click('form .btn:has-text("Add")');await g.wait_for_timeout(200);await shot('book');await g.click('.shead .btn')
    await nav(2);await g.click('.chips button:has-text("Cozy winter 1")');print('own shelf has',await g.locator('.shelf button').count());await g.click('text=Edit');await g.click('.pickable');await g.click('.editbar .bad');await g.wait_for_timeout(200);print(await g.inner_text('.toast span'));d=await get();print('still in library:',[v['status'] for v in d['books'].values() if v['t']=='Words of Radiance'])
    await g.click('.chips button:has-text("Read ")');await g.click('.shelf button >> nth=0');t=await g.inner_text('.bhead h2');await g.click('text=Read it again');await g.wait_for_timeout(200);d=await get();v=[v for v in d['books'].values() if v['t']==t][0];print('reread',t,v['status'],v['past'],'score kept',bool(v['r']));await g.click('.shead .btn');await nav(4);print('goal still counts it:',(await g.inner_text('.goal h2')));await shot('you')
    await nav(0);await shot('home');await nav(1);await g.click('text=Scan barcode');await g.wait_for_selector('.bhead',timeout=15000);print('scanned ->',await g.inner_text('.bhead h2'),'| on shelf:',await g.inner_text('.shead b'));await g.click('.shead .btn');await g.wait_for_timeout(300);await g.click('.shead .btn')
    print('errors',E);await b.close()
asyncio.run(main())
