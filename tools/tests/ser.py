import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1])
OL={"docs":[{"key":"/works/OL1W","title":"Red God","author_name":["Pierce Brown"],"first_publish_year":2026,"cover_i":1,"series_name":["Red Rising Saga"],"series_position":["7"]},{"key":"/works/OL2W","title":"Golden Son","author_name":["Pierce Brown"],"series_name":["Red Rising Saga"],"series_position":["2"]},{"key":"/works/OL3W","title":"Junk","author_name":["Pierce Brown"],"series_name":["Other"],"series_position":["9"]},{"key":"/works/OL4W","title":"No number","author_name":["Pierce Brown"],"series_name":"Red Rising"}]}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block')
    seen=[]
    async def rt(r):
      u=r.request.url
      if 'localhost' in u or u[:5] in('data:','blob:'):return await r.continue_()
      if 'openlibrary.org/search.json' in u and 'series_name%3A' in u:
        seen.append(u);return await r.fulfill(json=OL,headers={'access-control-allow-origin':'*'})
      await r.abort()
    await c.route('**/*',rt);pg=await c.new_page();pg.set_default_timeout(6000);E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    await pg.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open('/home/claude/sample.json').read()))
    o='/home/claude/shots/s%d-'%W
    async def full(n):
      h=await pg.evaluate("document.querySelector('.sbody').scrollHeight+90");await pg.set_viewport_size({'width':W,'height':min(h,4000)});await pg.wait_for_timeout(300);await pg.screenshot(path=o+n+'.png');await pg.set_viewport_size({'width':W,'height':852})
    async def find(q,t):
      await pg.click('nav button >> nth=1');await pg.fill('#findq',q);await pg.wait_for_timeout(500);await pg.click('.item button:has-text("%s") >> nth=0'%t)
    await pg.goto('http://localhost:8123/');await pg.wait_for_selector('.tiles')
    await find("assassin's apprentice","Assassin's Apprentice");await pg.wait_for_timeout(300);await full('book');await pg.click('.serl:has-text("Farseer")');await pg.wait_for_timeout(500);await full('farseer')
    await pg.click('.vol button:has-text("Royal Assassin") >> nth=0');await pg.wait_for_timeout(200);print('opened',await pg.inner_text('.bhead h2'));await pg.click('.shead .btn');print('back',await pg.inner_text('.mhead h2'))
    await pg.click('text=/Save (all|the other)/');await pg.wait_for_timeout(300);print(await pg.inner_text('.toast'));await pg.click('.toast button');await pg.wait_for_timeout(200);print('undone, save buttons:',await pg.locator('.vol .btn').count())
    await pg.click('.shead .btn');await pg.click('.shead .btn')
    for q,t,n in[('red rising','Red Rising','red'),('guards guards','Guards! Guards!','disc'),('ready player','Ready Player One','rpo')]:
      await find(q,t);k=await pg.locator('.serl').all_inner_texts();print(t,k);await pg.locator('.serl').nth(1).click();await pg.wait_for_timeout(500);print('  ',(await pg.inner_text('.mhead p')),'|',(await pg.locator('.vol h3').all_inner_texts())[:9]);await full(n);await pg.click('.shead .btn');await pg.click('.shead .btn')
    print(seen[:1]);print('errors',E);await b.close()
asyncio.run(main())
