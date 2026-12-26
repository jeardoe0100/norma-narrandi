import asyncio,json,datetime
from urllib.parse import urlparse,parse_qs
from playwright.async_api import async_playwright
W=393;T=datetime.date.today();soon=str(T+datetime.timedelta(20));late=str(T-datetime.timedelta(40))
def bk(i,t,a,out,**k):return{"ap":i,"t":t,"s":"","k":0,"a":a,"out":out,"g":["Fantasy"],"img":"https://is1-ssl.mzstatic.com/image/thumb/a/%d/400x600bb.jpg"%i,"d":"What the publisher says about "+t+".",**k}
STORE=[bk(11,"Zorblat Court","Brandon Sanderson",soon),bk(12,"Zorblat Winter","Brandon Sanderson",late),bk(14,"Dune: The Zorblat of Caladan","Brian Herbert",late),bk(13,"The Way of Kings","Brandon Sanderson","2010-08-31")]
OL=[{"key":"/works/OL9W","title":"Zorblat Winter","author_name":["Brandon Sanderson"],"first_publish_year":T.year,"number_of_pages_median":512},{"key":"/works/OL7W","title":"Zorblat Winter: A Cosmere Novel","author_name":["Brandon Sanderson"],"first_publish_year":T.year,"subject":["Fantasy"]},{"key":"/works/OL8W","title":"Old Zorblat","author_name":["Ann Other"],"first_publish_year":1999}]
PNG=bytes.fromhex('89504e470d0a1a0a0000000d4948445200000001000000010806000000 1f15c4890000000d49444154789c6360606060000000050001a5f645400000000049454e44ae426082'.replace(' ',''))
async def run(p,mode):
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':852},device_scale_factor=1.5,service_workers='block');asked=[]
    async def rt(r):
      u=r.request.url;P=urlparse(u);q=parse_qs(P.query);h={'access-control-allow-origin':'*'}
      if P.path=='/api/books':
        asked.append(P.query)
        if mode=='down':return await r.fulfill(status=502,json={"error":"x"})
        l=[x for x in STORE if q['author'][0]==x['a']] if 'author' in q else [x for x in STORE if any(w in x['t'].lower() for w in q.get('q',[''])[0].lower().split() if w not in('the','of'))] if 'q' in q else STORE[:1]
        return await r.fulfill(json={"books":l})
      if 'localhost' in u or u[:5] in('data:','blob:'):return await r.continue_()
      if 'openlibrary.org/search.json' in u:
        if mode=='olDown':return await r.abort()
        return await r.fulfill(json={"docs":[] if 'isbn' in q else OL if 'zorblat' in u.lower() else []},headers=h)
      if 'openlibrary.org/works' in u:return await r.fulfill(json={},headers=h)
      if 'mzstatic' in u:return await r.fulfill(body=open('/home/claude/bar.png','rb').read(),content_type='image/png')
      await r.abort()
    await c.route('**/*',rt);g=await c.new_page();g.set_default_timeout(8000);E=[];g.on('pageerror',lambda e:E.append(str(e)))
    lib=json.loads(open('/home/claude/sample.json').read());before=json.dumps(lib['books'],sort_keys=True)
    await g.add_init_script("if(!localStorage.getItem('nn-library-v1'))localStorage.setItem('nn-library-v1',%s)"%json.dumps(json.dumps(lib)))
    get=lambda:g.evaluate("new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('nn-library-v1'))),500))")
    await g.goto('http://localhost:8123/');await g.wait_for_selector('.tiles');await g.click('nav button >> nth=1');await g.wait_for_timeout(2500)
    sec=g.locator('section:has(> h2:text("Coming soon and new"))');n=await sec.count();print(mode,'section',n);assert n==(0 if mode=='down' else 1)
    if n:
      t=await sec.inner_text();print(t.replace('\n',' | '));assert 'Out ' in t and 'Came out' in t and 'Way of Kings' not in t;await g.screenshot(path='/home/claude/shots/new-find.png')
    assert all(k in('q','author','isbn') for a in asked for k in parse_qs(a))
    await g.fill('#findq','zorblat');await g.wait_for_timeout(1800);r=g.locator('.item h3');names=await r.all_inner_texts();print('search',names);z=[x for x in names if 'Zorblat' in x]
    assert sorted(z)==({'down':['Old Zorblat','Zorblat Winter'],'olDown':['Dune: The Zorblat of Caladan','Zorblat Court','Zorblat Winter']}.get(mode,['Dune: The Zorblat of Caladan','Old Zorblat','Zorblat Court','Zorblat Winter']))
    if mode!='down':await g.screenshot(path='/home/claude/shots/new-search.png')
    d=await get();assert json.dumps(d['books'],sort_keys=True)==before,'library changed by looking'
    if mode=='ok':
      await g.click('.item button:has-text("Zorblat Court") >> nth=0');await g.wait_for_selector('.bhead');await g.wait_for_timeout(700);t=await g.inner_text('.sheet');assert 'Out ' in t and 'publisher says' in t and 'Apple Books' in t;await g.screenshot(path='/home/claude/shots/new-book.png')
      await g.click('.sheet .seg button:has-text("To read")');d=await get();v=d['books']['i11'];print('saved',{k:v.get(k) for k in('id','t','out','ap','src')});assert v['out']==soon and v['status']=='want' and 'd' not in v
      await g.click('.shead .btn');await g.click('.item button:has-text("Zorblat Winter") >> nth=0');await g.wait_for_timeout(600);t=await g.inner_text('.sheet');assert '512' in t and 'publisher says' in t
      await g.click('.sheet .seg button:has-text("To read")');d=await get();v=d['books']['oOL9W'];assert v['ap']==12 and v['p']==512;print('Open Library record kept its id')
      await g.click('.shead .btn');await g.wait_for_timeout(300);assert await g.locator('.item:has-text("Zorblat Court") .gold:text("To read")').count()==1
      new={k:{f:v for f,v in x.items() if f!='_k'} for k,x in d['books'].items() if k not in('i11','oOL9W')};assert json.dumps(new,sort_keys=True)==before # _k is a search key engine.js leaves on books it compares
    assert not E,E;await b.close()
async def main():
  async with async_playwright() as p:
    for m in('ok','down','olDown'):await run(p,m)
  print('new ok')
asyncio.run(main())
