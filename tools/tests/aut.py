import asyncio,json,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1])
OL={"docs":[{"key":"/works/OL9W","title":"Skyward Flight","author_name":["Brandon Sanderson"],"first_publish_year":2022,"cover_i":1,"ratings_count":40},{"key":"/works/OL8W","title":"Elantris","author_name":["Brandon Sanderson"],"ratings_count":900},{"key":"/works/OL7W","title":"Stray junk","author_name":["Brandon Sanderson"]},{"key":"/works/OL6W","title":"Other person","author_name":["Someone Else"],"ratings_count":99}]}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block')
    async def rt(r):
      u=r.request.url
      if 'localhost' in u or u[:5] in('data:','blob:'):return await r.continue_()
      if 'author_name%3A' in u and 'series_name%3A' not in u:return await r.fulfill(json=OL,headers={'access-control-allow-origin':'*'})
      await r.abort()
    await c.route('**/*',rt);pg=await c.new_page();pg.set_default_timeout(6000);E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    await pg.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(open('/home/claude/sample.json').read()))
    o='/home/claude/shots/a%d-'%W;L=lambda:pg.evaluate("new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('nn-library-v1')).books),350))")
    async def full(n):
      h=await pg.evaluate("document.querySelector('.sbody').scrollHeight+90");await pg.set_viewport_size({'width':W,'height':min(h,3600)});await pg.wait_for_timeout(300);await pg.screenshot(path=o+n+'.png');await pg.set_viewport_size({'width':W,'height':852})
    nav=lambda i:pg.click('nav button >> nth=%d'%i);T=lambda:pg.inner_text('.toast span')
    await pg.goto('http://localhost:8123/');await pg.wait_for_selector('.tiles')
    await nav(2);n0=len(await L());await pg.click('.chips button:has-text("To read")');await pg.wait_for_timeout(150);names=await pg.locator('.shelf button').evaluate_all("e=>e.map(x=>x.getAttribute('aria-label'))");print('to read',names)
    # one book from its page: not owned, then owned
    await pg.click('[aria-label="Rebecca"]');await pg.wait_for_timeout(200);await pg.screenshot(path=o+'remove.png');await pg.click('text=Remove from To read');await pg.wait_for_timeout(200);print(await T(),'| sheet says',await pg.inner_text('.shead b'),'| gone',len(await L())==n0-1);await pg.click('.toast button');print('undo',len(await L())==n0,await pg.inner_text('.shead b'));await pg.click('.shead .btn')
    await pg.click('[aria-label="Hyperion"]');await pg.click('text=Remove from To read');await pg.wait_for_timeout(150);x=[v for v in (await L()).values() if v['t']=='Hyperion'];print('owned book kept as owned only:',x[0].get('status'),x[0].get('owned'),await pg.inner_text('.shead b'));await pg.click('[aria-pressed=true]:has-text("I own it")');print('owned off -> gone',not [v for v in (await L()).values() if v['t']=='Hyperion']);await pg.click('.shead .btn')
    # several at once
    await pg.click('text=Edit');await pg.click('.pickable >> nth=0');await pg.click('.pickable >> nth=1');await pg.wait_for_timeout(150);await pg.screenshot(path=o+'edit.png');await pg.click('.editbar .bad');await pg.wait_for_timeout(150);print(await T());await pg.click('.toast button')
    await pg.click('text=Edit');await pg.click('.pickable >> nth=0');await pg.select_option('.editbar select','reading');await pg.wait_for_timeout(150);print(await T());await pg.click('.toast button')
    await pg.click('.seg button:has-text("List")');await pg.click('text=Edit');await pg.click('.pickable >> nth=0');await pg.wait_for_timeout(150);await pg.screenshot(path=o+'editlist.png');await pg.click('.top .btn')
    # rated book
    await pg.click('.chips button:has-text("Read ")');await pg.click('.item:has-text("The Way of Kings")');await pg.click('text=Remove from Read');await pg.wait_for_timeout(150);print(await T());await pg.click('.toast button');await pg.wait_for_timeout(100);v=[v for v in (await L()).values() if v['t']=='The Way of Kings'][0];print('score back',sum(v['r'].values()))
    await pg.click('.who .serl');await pg.wait_for_timeout(500);await full('author')
    for s in('Newest','Best for you'):await pg.click('.seg button:has-text("%s")'%s);await pg.wait_for_timeout(200);print(s,(await pg.locator('.vol h3').all_inner_texts())[:6])
    await full('best');await pg.click('.seg button:has-text("By series")');await pg.click('.serh >> nth=0');await pg.wait_for_timeout(300);print('series',await pg.inner_text('.mhead h2'));await pg.click('.mhead .in');await pg.wait_for_timeout(200);print('author',await pg.inner_text('.mhead h2'))
    print('OL extras',await pg.locator('.grp:has-text("Also on Open Library") h3').all_inner_texts());print('errors',E);await b.close()
asyncio.run(main())
