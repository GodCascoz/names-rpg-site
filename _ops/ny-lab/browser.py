"""Teste local com a navegação do site e servidor de autorização simulado."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[2]
records=(root/'assets/registros-rede-1.js').read_text()
assert 'attachNYLab(T,a,o)' in records and "attachNYLab(_e.querySelector('nav.records-workspace-nav'),a,o.id)" in records
assert records.count('["Sala de teste","portal",()=>openLab(a,et,pt)]')==2
nav=records[records.index('function rt('):records.index('function Yt(')]
entry=records[records.index('function attachNYLab('):]
host="""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body><script type="module">
const Ia=()=>'';
const el=(tag,txt,cls)=>{let e=document.createElement(tag);e.textContent=txt;e.className=cls;return e};
const button=(s,fn,c)=>{const b=el('button',s,c);b.onclick=fn;return b};
const nav=rt(el,button,[['Sala de teste','portal',()=>window.old++],['Trocas','',()=>{}]],'Seções da Área do Jogador');
document.body.append(nav);
window.old=0;window.calls=0;window.subs=0;
const client={
  previewBeta:location.search==='?preview',
  auth:{onAuthStateChange(fn){window.logout=()=>fn('SIGNED_OUT',null);subs++;return {data:{subscription:{unsubscribe(){subs--}}}}}},
  rpc(name){
    if(name!=='ny_lab_v1')throw Error('RPC inesperada');
    calls++;
    return {async abortSignal(){
      if(window.deny||location.search==='?deny')return {data:null};
      if(location.search==='?offline')throw Error('rede');
      return {data:{version:1,ttl:location.search==='?short'?1:60,uid:location.search==='?wrong'?'x':'id',
      access:location.search==='?omega'?'omega':'tester',
      briefing:'Teste de isolamento <img src=x onerror=alert(1)>'}}
    }}
  }
};
""" + nav+entry+"""
attachNYLab(nav,client,'id');
window.again=()=>attachNYLab(nav,client,'id');
</script></body></html>"""
with sync_playwright() as p:
    path=os.getenv('CHROMIUM')
    b=p.chromium.launch(**({'executable_path':path} if path else {}))
    t=b.new_page(viewport={'width':1366,'height':768})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    def serve(r):
        url=r.request.url.split('?')[0]
        if url=='http://localhost/assets/':
            return r.fulfill(body=host,content_type='text/html; charset=UTF-8')
        for name in ('entry.js','surface.js'):
            if url=='http://localhost/assets/ny-lab/v1/'+name:
                return r.fulfill(path=root/'assets/ny-lab/v1'/name,content_type='text/javascript')
        errors.append(url)
        r.abort()
    t.route('**/*',serve)
    t.set_default_timeout(3000)
    def go(key):
        t.goto('http://localhost/assets/?'+key)
        t.get_by_text('Sala de teste').click()
        assert t.evaluate('old')==1
    launch=t.locator('[data-ny-lab]')
    for key in ('preview','deny','wrong','offline'):
        go(key)
        if key!='preview':t.wait_for_function('calls===1')
        assert launch.count()==0 and t.locator('iframe').count()==0
        if key=='preview':assert t.evaluate('calls')==0
    for key in ('omega','tester'):
        go(key)
        launch.wait_for()
        t.evaluate('again()')
        t.wait_for_function('calls===2')
        assert launch.count()==1
        assert t.locator('nav button').all_text_contents()[:2]==['Sala de teste','Trocas']
        launch.click()
        t.wait_for_selector('iframe')
        f=t.frames[-1]
        f.locator('h1').wait_for()
        assert ('Rank Ômega' if key=='omega' else 'Testador autorizado') in f.locator('body').inner_text()
        assert t.locator('iframe').get_attribute('sandbox')==''
        assert f.locator('img,script').count()==0
        for w,h in [(1366,768),(375,667),(844,390)]:
            t.set_viewport_size({'width':w,'height':h})
            assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert t.evaluate('document.querySelector("dialog").getBoundingClientRect().bottom<=innerHeight')
        t.keyboard.press('Escape')
        t.wait_for_selector('dialog',state='detached')
        assert t.evaluate('subs')==0
        launch.click()
        t.wait_for_selector('iframe')
        t.evaluate('logout()')
        assert t.locator('dialog').count()==0 and t.evaluate('subs')==0
        t.evaluate('window.deny=true')
        launch.click()
        t.get_by_text('Acesso indisponível.',exact=False).wait_for()
        assert t.locator('iframe').count()==0
        t.get_by_text('Fechar ×').click()
    go('short')
    launch.click()
    t.wait_for_selector('iframe')
    t.wait_for_selector('iframe',state='detached')
    t.get_by_text('Fechar ×').click()
    go('omega')
    launch.click()
    t.wait_for_selector('iframe')
    t.evaluate('document.querySelector("nav").remove()')
    t.wait_for_selector('dialog',state='detached')
    assert t.evaluate('subs')==0
    assert not errors,errors
    print('OK · navegação, acesso, isolamento, telas, expiração e limpeza')
    b.close()
