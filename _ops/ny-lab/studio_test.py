"""Use the same simulated Omega as social_test.py. No network requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,json
root=Path(__file__).resolve().parents[2]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':1440,'height':900})
 t.set_default_timeout(4000)
 errors=[]; denied=True
 t.on('pageerror',lambda e: errors.append(str(e)))
 def mock(r):
  key=r.request.url.split('/names-rpg-site/')[-1].split('?')[0]
  if key.startswith('assets/supabase-'):
   code=(root/'_ops/ny-lab/social_mock.js').read_text()
   return r.fulfill(body=code.replace("access:'omega'","access:'denied'") if denied else code,content_type='text/javascript')
  if key=='homologacao.html' or key.startswith('assets/ny-lab/'):
   return r.fulfill(path=root/key,headers={'access-control-allow-origin':'*'})
  r.abort()
 t.route('**/*',mock)
 def button(name):return t.get_by_role('button',name=name,exact=True)
 def pick(name,value):t.get_by_label(name,exact=True).select_option(label=value)
 def status(value):expect(t.locator('output#status')).to_contain_text(value,timeout=3500)
 def click(name):button(name).click()
 def ensure():
  assert not errors,errors
  assert t.locator('#board canvas').is_visible()
 t.goto('https://godcascoz.github.io/names-rpg-site/homologacao.html')
 t.get_by_text('O servidor não liberou',exact=False).wait_for()
 assert not button('World Editor').count()
 denied=False;t.reload();click('World Editor')
 t.get_by_text('Elementos',exact=True).wait_for()
 click('Verificar geometria');status('válidos')
 if os.getenv('INSPECT'):t.screenshot(path='/tmp/studio6.png')
 handle=t.get_by_text('ESTÚDIO DE CRIAÇÃO',exact=False).bounding_box()
 x,y=handle['x']+10,handle['y']+5
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+250,y+150);t.mouse.up()
 assert t.locator('dialog').evaluate('n=>n.getBoundingClientRect().right<=innerWidth+1 && n.getBoundingClientRect().bottom<=innerHeight+1')
 click('Malha');pick('Ferramenta','Colisão')
 cv=t.locator('#board canvas');box=cv.bounding_box()
 def point(x,y):
  expect(cv).to_have_attribute('aria-busy','false')
  k=min(box['width']/1536,box['height']/1024)
  t.mouse.click(box['x']+box['width']/2+(x-768)*k,box['y']+box['height']/2+(y-512)*k)
 for x,y in [(502,390),(718,394),(540,498),(697,500)]:point(x,y)
 click('Fechar polígono');click('Verificar geometria');status('cruzadas')
 click('↶ Desfazer');click('Verificar geometria');status('válidos')
 click('↷ Refazer');click('Verificar geometria');status('cruzadas');click('↶ Desfazer')
 pick('Clima','Névoa')
 t.get_by_label('Substituir imagem de fundo',exact=True).set_input_files(root/'assets/ny-lab/v4/soho.webp')
 status('Imagem substituída');expect(cv).to_have_attribute('aria-busy','false')
 click('↶ Desfazer')
 pick('Modelo','Tribeca');click('＋ Novo ambiente')
 pick('Ferramenta','Portal');point(180,870);status('Alteração no rascunho')
 click('Verificar geometria');status('válidos')
 click('Publicar localmente');status('Versão 1')
 click('▷ Jogar');expect(cv).to_have_attribute('aria-busy','false');click('Portal');status('Chegada · SoHo');ensure()
 t.locator('dialog').get_by_role('button',name='Fábrica de Avatares').click()
 for name in ['Morrigan','Axoloteu','Dr. Axio']:
  pick('Modelo de referência',name)
  for motion in ['Acenar','Sentado','Voar','Andar']:
   pick('Movimento',motion);t.wait_for_timeout(90);ensure()
 expect(cv).to_have_attribute('aria-busy','false')
 with t.expect_download() as d:click('Exportar atlas PNG')
 assert d.value.path().stat().st_size>10000
 t.get_by_label('Importar vista S',exact=True).set_input_files(root/'assets/ny-lab/v3/axio-0.webp')
 expect(t.locator('#read')).to_contain_text('1/8')
 t.get_by_text('Recortar imagem',exact=True).click()
 for name,value in [('Recorte L','79'),('Recorte A','164')]:
  field=t.get_by_label(name,exact=True);field.fill(value);field.press('Tab')
 click('Aplicar recorte');status('Vista recortada')
 expect(cv).to_have_attribute('aria-busy','false')
 click('Publicar localmente');status('oito vistas')
 click('Salvar');status('Rascunho salvo')
 with t.expect_download() as d:click('Exportar JSON')
 source=d.value.path()
 assert json.loads(source.read_text())['hero']['views'][0].startswith('data:image/png')
 pick('Versões locais','Versão 1');click('Abrir');status('Versão aberta')
 expect(t.locator('#read')).to_contain_text('Atlas original')
 t.locator('#source').set_input_files(source);status('Projeto importado')
 expect(t.locator('#read')).to_contain_text('1/8')
 expect(cv).to_have_attribute('aria-busy','false')
 t.set_viewport_size({'width':390,'height':780})
 if os.getenv('INSPECT'):t.screenshot(path='/tmp/mobile6.png')
 assert t.locator('dialog').evaluate('n=>n.scrollWidth<=n.clientWidth+1')
 ensure();click('Fechar ×');click('Fábrica de Avatares');status('Rascunho disponível')
 pick('Versões locais','Rascunho');click('Abrir');status('Versão aberta');ensure()
 assert not t.evaluate('typeof sim!=="undefined"&&sim.count()>0')
 print('OK · grant, polygon validation, history, portal, preview, three avatars, atlas, files, local versions, mobile and isolation')
 b.close()
