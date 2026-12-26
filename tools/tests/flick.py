import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,service_workers='block');await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort());g=await c.new_page();cd=await c.new_cdp_session(g);await g.goto('http://localhost:8123/');await g.wait_for_selector('.tiles');out={}
    for name,dy,ms,hold,n in[('quick flick',70,60,0,12),('normal flick',80,160,0,12),('slow drag far',200,900,0,4),('drag far, hold, release',200,400,300,4),('small drag, hold',60,300,300,8),('tap',0,20,0,8)]:
      k=0
      for _ in range(n):
        await g.click('.duo .tile >> nth=0');await g.wait_for_timeout(330);y=await g.evaluate("document.querySelector('.shead').getBoundingClientRect().top+20")
        await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':y}]})
        for i in range(5 if dy else 0):await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':200,'y':y+dy*(i+1)/5}]});await g.wait_for_timeout(ms/5)
        await g.wait_for_timeout(hold);await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await g.wait_for_timeout(420)
        if await g.locator('.sheet').count()==0:k+=1
        else:await g.click('.shead .btn');await g.wait_for_timeout(50)
      out[name]='%d of %d closed'%(k,n)
    print(out);await b.close()
asyncio.run(main())
