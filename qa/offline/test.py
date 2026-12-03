from playwright.sync_api import sync_playwright
from pathlib import Path
import json
base=Path(__file__).resolve().parent
html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+ (base/'current.css').read_text()+'</style></head><body><div id="app"></div></body></html>'
fixture=[dict(date='2026-12-02',base='USD',quote=code,rate=rate) for code,rate in {'CNY':1/.1502,'JPY':24.1557/.1502,'HKD':1.1763/.1502,'TWD':4.9493/.1502,'EUR':.87,'GBP':.75,'AUD':1.53,'CAD':1.39,'SGD':1.29}.items()]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu'])
 page=b.new_page(viewport={'width':393,'height':873},device_scale_factor=2,locale='en-US',is_mobile=True,has_touch=True)
 page.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True))
 page.on('console',lambda m:print('CONSOLE',m.type,m.text[:300],flush=True) if m.type in ('error','warning') else None)
 page.route('http://converter.test/',lambda route:route.fulfill(content_type='text/html',body=html))
 page.route('https://api.frankfurter.dev/**',lambda route:route.fulfill(content_type='application/json',json=fixture,headers={'access-control-allow-origin':'*'}))
 page.set_content(html,timeout=10000)
 page.evaluate("""fixture => { const data=new Map(); Object.defineProperty(window,'localStorage',{value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),clear:()=>data.clear()}}); window.__fixture=fixture; window.__requests=[]; window.fetch=async (url)=>{window.__requests.push(String(url));return {ok:true,json:async()=>window.__fixture};}; }""",fixture)
 page.add_script_tag(path=str(base/'vue.global.js'))
 page.add_script_tag(path=str(base/'dependencies.js'))
 page.evaluate('(data)=>window.__sourceModules=data',json.loads((base/'modules.json').read_text()))
 page.add_script_tag(path=str(base/'loader.js'))
 page.wait_for_timeout(900)
 print('body',page.locator('body').inner_text()[:1000],flush=True)
 print('values',page.locator('input.amount').evaluate_all('(els)=>els.map(x=>x.value)'),flush=True)
 page.screenshot(path=str(base/'screenshots'/'revised-test-main.png'))
 def eq(a,b,label):
  assert a==b,(label,a,b); print('PASS',label,flush=True)
 def state(): return page.evaluate("JSON.parse(localStorage.getItem('converter-v1-approved'))")
 def codes(): return page.locator('.slot').evaluate_all('(els)=>els.map(x=>x.dataset.currency)')
 def card(code): return page.locator(f'.slot[data-currency={code}] .card')
 def tap(code):
  r=card(code).bounding_box(); page.touchscreen.tap(r['x']+r['width']-25,r['y']+10); page.wait_for_timeout(100)
 eq(codes(),['CNY','JPY','USD','HKD','TWD'],'initial currencies')
 eq(len(page.evaluate('window.__requests')),1,'startup API request')
 tap('CNY');eq(page.evaluate('document.activeElement.id'),'amount-CNY','tap focuses amount')
 page.locator('#amount-CNY').fill('0.01');page.wait_for_timeout(100);tap('USD');eq(state()['amount'],'0.01','focus preserves precision');eq(state()['source'],'CNY','focus preserves source');tap('CNY');eq(page.locator('#amount-CNY').input_value(),'0.01','focus back preserves value')
 page.locator('#amount-CNY').fill('119.99');tap('TWD');page.screenshot(path=str(base/'screenshots'/'revised-test-edit.png'));page.locator('#amount-TWD').fill('1000');page.wait_for_timeout(100);eq(state()['source'],'TWD','edit changes source');print('CNY after editing TWD',page.locator('#amount-CNY').input_value())
 page.locator('.settings').tap();page.wait_for_timeout(150);page.screenshot(path=str(base/'screenshots'/'revised-test-settings.png'));page.locator('.setting-row').nth(0).tap();page.wait_for_timeout(200);page.screenshot(path=str(base/'screenshots'/'revised-test-language.png'));page.get_by_role('button',name='简体中文').tap();page.wait_for_timeout(100);eq(page.locator('h1').inner_text(),'设置','language switch')
 page.locator('.setting-row').nth(1).tap();page.get_by_role('button',name='浅色').tap();page.wait_for_timeout(100);eq(page.evaluate('document.documentElement.dataset.theme'),'light','theme switch')
 page.locator('.setting-row').nth(2).tap();page.get_by_role('button',name='3',exact=True).tap();page.wait_for_timeout(100);eq(state()['digits'],3,'decimal places')
 page.get_by_role('button',name='返回').tap();page.wait_for_timeout(150);page.screenshot(path=str(base/'screenshots'/'revised-test-light.png'));eq(page.locator('#amount-TWD').input_value(),'1,000.000','source display precision')
 page.get_by_role('button',name='添加货币').tap();page.wait_for_timeout(150);page.locator('.search').fill('EUR');page.wait_for_timeout(100);page.screenshot(path=str(base/'screenshots'/'revised-test-picker.png'));page.locator('.option').tap();page.wait_for_timeout(150);eq(codes()[-1],'EUR','add currency')
 cdp=page.context.new_cdp_session(page)
 def gesture(code,dx,dy,hold=0):
  r=card(code).bounding_box();x=r['x']+r['width']*.65;y=r['y']+r['height']*.5
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});page.wait_for_timeout(hold)
  for i in range(1,9):
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/8,'y':y+dy*i/8}]});page.wait_for_timeout(30)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});page.wait_for_timeout(250)
 gesture('TWD',-100,0);eq(page.locator('.slot[data-currency=TWD] .delete').count(),1,'left swipe');page.screenshot(path=str(base/'screenshots'/'revised-test-swipe.png'));gesture('TWD',100,0);eq(page.locator('.slot[data-currency=TWD] .delete').count(),0,'right swipe')
 value=page.locator('#amount-CNY').input_value();gesture('TWD',-100,0);page.locator('.slot[data-currency=TWD] .delete').tap();page.wait_for_timeout(150);eq('TWD' in codes(),False,'delete currency');eq(state()['source'],'TWD','delete preserves calculation source');eq(page.locator('#amount-CNY').input_value(),value,'delete preserves value')
 before=codes();gesture('JPY',0,180,hold=420);print('sort',before,codes(),flush=True);assert codes()!=before;print('PASS touch long press sorting',flush=True);page.screenshot(path=str(base/'screenshots'/'revised-test-sort.png'))
 page.get_by_role('button',name='设置').tap();page.get_by_role('button',name='刷新汇率').tap();page.wait_for_timeout(200);eq(len(page.evaluate('window.__requests')),2,'manual refresh')
 page.get_by_role('button',name='返回').tap()
 for width in [320,360,393,430]:
  page.set_viewport_size({'width':width,'height':873});page.wait_for_timeout(100)
  eq(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),True,f'no horizontal overflow at {width}px')
  eq(page.locator('.card').first.evaluate('(e)=>getComputedStyle(e).webkitTapHighlightColor'),'rgba(0, 0, 0, 0)',f'no WebKit tap highlight at {width}px')
 eq(page.evaluate('getComputedStyle(document.documentElement).scrollbarWidth'),'none','mobile scrollbar hidden')
 page.set_viewport_size({'width':393,'height':500});page.wait_for_timeout(200);page.evaluate('window.scrollTo(0,0)');before=codes();gesture(codes()[1],0,-170);assert page.evaluate('scrollY')>0,'native scroll failed';eq(codes(),before,'vertical scroll does not sort');print('PASS native scroll',flush=True)
 checks=page.evaluate("""() => { const {convertAmount:c,formatAmount:f,sanitizeAmount:s}=window.__load('utils/number.ts'); return [c('0.1','1','3',2),c('119.99','1','24.1557',4),c('1','1','2.675',2),c('1','1','2.675',0),c('1','0','2',2),f('1234567.89'),s('1a2.3.4'),s('.')]}""")
 eq(checks,['0.30','2898.4424','2.68','3',None,'1,234,567.89','12.34','0.'],'decimal and sanitization assertions')
 print('ALL BROWSER CHECKS PASSED',flush=True);b.close()
