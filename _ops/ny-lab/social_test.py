from pathlib import Path
from playwright.sync_api import sync_playwright
import os
base=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':390,'height':780},has_touch=True,is_mobile=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(6500)
 def mock(r):
  file=r.request.url.split('/names-rpg-site/')[-1].split('?')[0]
  if file.startswith('assets/supabase-'):
   return r.fulfill(path=base/'_ops/ny-lab/social_mock.js',content_type='text/javascript')
  if file=='assets/ny-lab/v3/game.js':
   return r.fulfill(body=(base/file).read_text()+'\nwindow.testOtherCount=()=>others.length;',content_type='text/javascript',headers={'access-control-allow-origin':'*'})
  if file=='homologacao.html' or file.startswith('assets/ny-lab/'):
   return r.fulfill(path=base/file,headers={'access-control-allow-origin':'*'})
  r.abort()
 t.route('**/*',mock)
 t.goto('https://godcascoz.github.io/names-rpg-site/homologacao.html')
 t.locator('[data-ny-lab]').tap();t.wait_for_selector('iframe');f=t.frames[-1]
 f.get_by_text('Escolha uma pista',exact=False).wait_for(timeout=9000)
 def connected(n):
  f.get_by_text('Online · '+str(n),exact=True).wait_for()
 connected(1)
 f.locator('#chatButton').tap();f.locator('#history').tap()
 for i,mode in enumerate(('fala','acao','pensamento','off')):
  f.select_option('#speech',mode)
  if i<2:f.locator('[data-bit]').nth(i).tap()
  f.locator('#words').fill('<img>Teste '+mode)
  if i==0:f.locator('#words').press('Enter')
  else:f.locator('#submitChat').tap()
  f.locator('#lines .'+mode).wait_for()
 assert not f.locator('#lines img').count()
 f.locator('#words').fill('Z'*201);f.locator('#submitChat').tap()
 f.get_by_text('Limite de 200 caracteres.').wait_for()
 f.locator('#lines .off button').tap();f.locator('#lines .off button').tap()
 f.locator('#lines .off').wait_for(state='detached')
 f.locator('#hideChat').tap()
 t.evaluate('sim.cut()')
 f.get_by_text('Reconectando…',exact=True).wait_for();connected(1)
 f.locator('#chatButton').tap();assert f.locator('#lines .ny-line').count()==3
 f.locator('#hideChat').tap()
 for n in (1,10,25,50,75):
  t.evaluate('n=>sim.load(n)',n);connected(n);t.evaluate('sim.burst()')
  t.wait_for_timeout(550)
  f.wait_for_function('n=>testOtherCount()===n-1',arg=n)
  if n==10:
   t.wait_for_function("()=>sim.sent.some(m=>m.name==='ny5:0:local'&&m.event==='motion'&&m.payload.avatar==='axoloteu')")
  frames=f.evaluate('''async()=>{let t=performance.now(),n=0;
   do{await new Promise(requestAnimationFrame);n++}while(performance.now()-t<800);
   return Math.round(n*1000/(performance.now()-t))}''')
  if n>1:assert 0<f.locator('#balloons .ny-line').count()<=2
  print('simulated',n,'rAF/s',frames,flush=True)
  assert not errors,errors
 f.locator('#chatButton').tap()
 assert f.locator('#lines .ny-line').count()==120
 f.get_by_text('Ver anteriores').tap()
 f.wait_for_function('()=>document.querySelectorAll("#lines .ny-line").length===159')
 assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
 f.locator('#hideChat').tap();f.locator('#districts').tap()
 f.locator('#atlas button:enabled').filter(has_text='SoHo').tap()
 f.get_by_role('heading',name='SoHo',exact=True).wait_for(timeout=11000)
 connected(1);f.locator('#chatButton').tap();assert f.locator('#lines .ny-line').count()==0
 t.locator('dialog button').tap();assert t.evaluate('sim.count()')==0
 assert not errors,errors
 print('OK · chat, moderation, reconnect, room switch, cleanup')
 b.close()
