"""Isolated Chromium integration using the same simulated Omega as avatar_touch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
base=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'))
 t=b.new_page(viewport={'width':390,'height':780},has_touch=True,is_mobile=True)
 errors=[];loaded=[];block=False
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(5000)
 def mock(r):
  file=r.request.url.split('/names-rpg-site/')[-1].split('?')[0]
  if file.startswith('assets/supabase-'):
   return r.fulfill(body="""export const isDiscord=()=>true; export const createRecordsClient=()=>({auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),getUser:async()=>({data:{user:{id:'test'}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:()=>({abortSignal:async()=>({data:{version:1,uid:'test',access:'omega',ttl:60,briefing:'Teste'}})})})""",content_type='text/javascript')
  if file=='homologacao.html' or file.startswith('assets/ny-lab/'):
   if file.endswith('.webp') and ('/v4/' in file or 'village' in file):
    loaded.append(Path(file).stem)
    if block:return r.abort()
   return r.fulfill(path=base/file,headers={'access-control-allow-origin':'*'})
  r.abort()
 t.route('**/*',mock)
 t.goto('https://godcascoz.github.io/names-rpg-site/homologacao.html')
 t.locator('[data-ny-lab]').tap()
 t.wait_for_selector('iframe');f=t.frames[-1]
 f.get_by_text('Escolha uma pista',exact=False).wait_for(timeout=9000)
 assert loaded==['village']
 def choose(dest):
  f.locator('#districts').tap()
  f.locator('#atlas button:enabled').filter(has_text=dest).tap()
 def wait(name):
  f.get_by_role('heading',name=name,exact=True).wait_for(state='attached',timeout=17000)
  f.wait_for_function('!document.body.classList.contains("travel")')
  assert f.locator('#model').input_value()=='axio'
  assert f.locator('[data-act="aura"]').get_attribute('aria-pressed')=='true'
  assert f.locator('[data-act="run"]').get_attribute('aria-pressed')=='true'
  assert f.locator('body > img,body > canvas[aria-hidden="true"]').count()==1
  if name in ['Greenwich Village','SoHo','Tribeca','Financial District']:
   asset={'Greenwich Village':'village','SoHo':'soho','Tribeca':'tribeca','Financial District':'financial'}[name]
   assert f.locator('body > img').evaluate('(i)=>i.complete && i.naturalWidth===1536 && i.src.includes("'+asset+'.webp")')
  assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(name,loaded,flush=True)
 f.select_option('#model','axio');f.locator('#model:enabled').wait_for()
 f.locator('#toggle').tap()
 for cmd in ('aura','run'):f.locator('[data-act="'+cmd+'"]').tap()
 f.locator('#toggle').tap()
 f.get_by_text('Sanctum',exact=True).tap()
 f.locator('aside button').tap(timeout=10000)
 block=True
 choose('SoHo');f.get_by_text('Falha na travessia',exact=False).wait_for(timeout=10000)
 assert f.locator('h1').inner_text()=='Greenwich Village'
 block=False
 for name in ('SoHo','Galeria Greene','SoHo','Tribeca','Bistrô da Staple','Tribeca','Financial District','Átrio da Bolsa','Financial District','Tribeca','SoHo','Greenwich Village','Livraria de Bleecker','Greenwich Village'):
  choose(name);wait(name)
 assert f.locator('#score').inner_text()=='1 / 3'
 # Chromium may reuse decoded data without another request on backtracking.
 assert list(dict.fromkeys(loaded))==['village','soho','tribeca','financial']
 assert loaded[:3]==['village','soho','soho']
 t.locator('dialog button').tap();assert len(t.frames)==1
 print('OK · failed load, retry, streaming, state, interior, return and disposal')
 b.close()
