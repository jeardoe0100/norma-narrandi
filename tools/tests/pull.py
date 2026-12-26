import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,service_workers='block');await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    g=await c.new_page();g.set_default_timeout(6000);E=[];g.on('pageerror',lambda e:E.append(str(e)));cd=await c.new_cdp_session(g)
    await g.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open('/home/claude/sample.json').read()))
    async def swipe(x,y,dy,ms=200,n=10):
      await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
      for i in range(n):await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+dy*(i+1)/n}]});await g.wait_for_timeout(ms/n)
      await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await g.wait_for_timeout(450)
    top=lambda q:g.evaluate("q=>{const e=document.querySelector(q);return e?Math.round(e.scrollTop):null}",q);sheets=lambda:g.locator('.sheet').count();head=lambda:g.evaluate("new Promise(r=>setTimeout(r,400)).then(()=>"+"(()=>{const r=document.querySelector('.shead').getBoundingClientRect();return r.top+r.height/2})()"+")")
    await g.goto('http://localhost:8123/');await g.wait_for_selector('.tiles');await swipe(200,600,-300);m=await top('main');print('main scrolls when nothing is open:',m>0,m)
    # cascade three deep: mix > book > author
    await g.evaluate("document.querySelector('main').scrollTop=200");m=await top('main');await g.click('.tiles .tile >> nth=0');await g.click('.item button >> nth=1');await g.click('.who .serl >> nth=0');print('title',await g.inner_text('.shead b'));await g.wait_for_timeout(400);m=await top('main')
    await swipe(200,600,-250);print('sheet moved:',await top('.sbody'));await swipe(200,500,300);await swipe(200,400,350);print('behind stayed put:',await top('main')==m,'| sheet scrolls:',await top('.sbody'))
    await g.click('.shead .btn');print('Done goes back one:',await sheets(),await g.locator('.bhead').count())
    y=await head();await swipe(180,y,50,600);print('small pull springs back:',await sheets()==1,await g.evaluate("document.querySelector('.sheet').style.transform"))
    await g.screenshot(path='/home/claude/shots/pull.png');await swipe(180,y,260,250);print('long pull closes all:',await sheets()==0,'| main where it was:',await top('main')==m)
    await swipe(200,600,-200);print('main scrolls again:',await top('main')!=m)
    # flick, and the guide opened over a book
    await g.click('nav button >> nth=2');await g.click('.shelf button >> nth=0');await g.evaluate("document.querySelector('.rate').scrollIntoView()");await g.click('text=See levels >> nth=0');await g.click('text=/Read the full guide/');print('two sheets:',await sheets());await g.wait_for_timeout(400);y=await g.evaluate("(()=>{const r=[...document.querySelectorAll('.shead')].pop().getBoundingClientRect();return r.top+20})()");await swipe(180,y,70,60,4);print('flick closes both:',await sheets()==0)
    # short sheet that cannot scroll
    await g.click('nav button >> nth=0');await g.evaluate("document.querySelector('main').scrollTop=600");await g.wait_for_timeout(200);m=await top('main');await g.click('.duo .tile >> nth=1');await g.wait_for_timeout(400);m=await top('main');await swipe(200,700,-250);print('short sheet, behind stayed put:',await top('main')==m);await g.click('.shead .btn')
    # toast
    await g.click('nav button >> nth=1');await g.fill('#findq','neuromancer');await g.wait_for_timeout(500);await g.click('.item .btn >> nth=0');await g.wait_for_selector('.toast');await g.wait_for_timeout(350);r=await g.evaluate("(()=>{const r=document.querySelector('.toast').getBoundingClientRect();return[r.left+60,r.top+r.height/2]})()");await swipe(r[0],r[1],8,300);print('toast nudge stays:',await g.locator('.toast').count());await swipe(r[0],r[1],60,200);print('toast swiped away:',await g.locator('.toast').count()==0,'| book kept:',await g.locator('.item >> nth=0').inner_text())
    await g.fill('#findq','snow crash');await g.wait_for_timeout(500);await g.click('.item .btn >> nth=0');await g.click('.toast button');await g.wait_for_timeout(300);print('undo still taps:',await g.locator('.item .btn >> nth=0').inner_text(),await g.locator('.toast').count())
    print('errors',E);await b.close()
asyncio.run(main())
