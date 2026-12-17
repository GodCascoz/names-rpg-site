from pathlib import Path
from playwright.sync_api import sync_playwright

osroot=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium')
 t=b.new_page(viewport={'width':390,'height':780},has_touch=True,is_mobile=True)
 t.set_default_timeout(5000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)[:150]))
 t.on('console',lambda m: errors.append(m.text[:225]) if m.type in ['warning','error'] else None)
 slow=[]
 def mock(r):
  f=r.request.url.split('/names-rpg-site/')[-1].split('?')[0]
  if f.startswith('assets/supabase-'):r.fulfill(body="""export const isDiscord=()=>true; export const createRecordsClient=()=>({auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),getUser:async()=>({data:{user:{id:'test'}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:()=>({abortSignal:async()=>({data:{version:1,uid:'test',access:'omega',ttl:60,briefing:'Teste'}})})})""",content_type='text/javascript')
  elif f.endswith('/axio-0.webp'):slow.append((r,osroot/f))
  elif f=='homologacao.html' or f.startswith(('assets/ny-lab/v2/','assets/ny-lab/v3/')):r.fulfill(path=osroot/f,headers={'access-control-allow-origin':'*'})
  else:r.abort()
 t.route('**/*',mock)
 t.goto('https://godcascoz.github.io/names-rpg-site/homologacao.html')
 t.locator('[data-ny-lab]').click()
 t.wait_for_selector('iframe')
 f=t.frames[-1]
 f.get_by_text('Escolha uma pista',exact=False).wait_for(timeout=8000)
 f.locator('#toggle').tap()
 def act(name): f.locator('[data-act="'+name+'"]').tap()
 def has(text): f.wait_for_function('s=>document.querySelector("#state").textContent.includes(s)',arg=text,timeout=3500)
 for key in ['axoloteu','axio','morrigan']:
  if key!='axoloteu':
   f.select_option('#model',key)
   if key=='axio':
    f.wait_for_function('()=>document.querySelector("#state").textContent.includes("Carregando Dr. Axio")')
    assert f.locator('#model').is_disabled() and f.get_by_text('Decolar',exact=True).is_disabled()
    for _ in range(60):
     if slow:break
     t.wait_for_timeout(50)
    assert slow
    r,path=slow.pop()
    r.fulfill(path=path,headers={'access-control-allow-origin':'*'})
   f.wait_for_function('()=>!document.querySelector("#model").disabled')
  assert f.locator('#model').input_value()==key
  has('1,65' if key=='morrigan' else '1,20')
  for _ in range(8):
   if ' · S · ' in f.locator('#state').inner_text():break
   f.locator('#next').tap();t.wait_for_timeout(140)
  f.locator('#next').tap()
  has('SO')
  f.locator('#prev').tap()
  act('sit');has('Sentado');act('aura')
  act('flight');assert 'Sentado' in f.locator('#state').inner_text()
  act('rise');has('Parado')
  act('lie');has('Deitado')
  act('rise');has('Parado')
  act('wave');has('Acenar')
  act('flight');has('Pairar')
  act('cast');has('Conjurar')
  f.locator('body > canvas').focus()
  t.keyboard.down('d');has('Voar + Conjurar');t.keyboard.up('d');has('Pairar')
  t.keyboard.down('a');t.wait_for_timeout(105);t.keyboard.up('a')
  act('flight');has('Parado')
  act('rehearse')
  slow_mode=f.locator('[data-act="rehearse"]')
  assert slow_mode.get_attribute('aria-pressed')=='true'
  t.keyboard.down('d');has('Ensaio');t.keyboard.up('d');has('Parado')
  act('run')
  assert slow_mode.get_attribute('aria-pressed')=='false'
  t.keyboard.down('a');has('Correr');t.keyboard.up('a')
  act('run');has('Parado')
  print(f.locator('#state').inner_text())
  act('hero');has('Pose heroica');act('surprise');has('Surpresa')
  print(key,'OK',flush=True)
 f.locator('#toggle').tap()
 f.locator('#mesh').tap()
 f.locator('#info').wait_for()
 initial=f.locator('#info').inner_text()
 f.locator('body > canvas').tap(position={'x':105,'y':355})
 t.wait_for_timeout(600)
 assert initial!=f.locator('#info').inner_text()
 f.locator('#mesh').tap()
 assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
 for name in ['Livraria','Jardim','Sanctum']:
  f.locator('footer').get_by_text(name,exact=True).tap()
  f.locator('aside').wait_for(state='visible',timeout=18000)
  assert f.locator('aside h2').inner_text()==name
  f.locator('aside button').tap()
 assert f.locator('#score').inner_text()=='3 / 3'
 t.locator('dialog button').tap()
 assert len(t.frames)==1
 assert not errors,errors
 print('OK · toque, 3 pistas, fechamento e console')
 b.close()
