import {preview} from './stage.mjs';
import {lab,sheet,id,mock} from './lab.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const origin='https://lab.invalid/';
for(const group of ['omega','pilot']){
 const {pages,migration}=preview(group);
 await lab(async({client})=>{
  const admin=await client(1),sigma=await client(3),player=await client(51);
  for(const u of group==='omega'?[sigma,player]:[player]){
   await assert.rejects(()=>u.sync({join:true}),{code:'42501'});
   await assert.rejects(()=>u.persona('list'),{code:'42501'});
  }
  assert.equal((await sigma.call('ny_lab_access_v15')).access,'sigma');
  if(group==='pilot'){
   assert.deepEqual(await sigma.persona('list'),[]);
   assert.deepEqual((await sigma.sync({join:true})).peers,[]);
   return;
  }
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
   const p=await browser.newPage(),errors=[];
   let u=sigma;
   p.setDefaultTimeout(6500);
   p.on('pageerror',e=>errors.push(e.message));
   await p.exposeBinding('localRPC',async({frame},name,args)=>{
    assert.equal(frame,p.mainFrame());
    if(name==='catalogo_fichas')return {data:[{ficha:sheet}]};
    if(name==='nivel_jogador')return {data:{nivel:2,pontos:0}};
    return {data:await u.call(name,args)};
   });
   await p.route('**/*',r=>{
    const url=r.request().url(),key=new URL(url).pathname.slice(1);
    if(!url.startsWith(origin)||!(/^(homologacao-18\.html|assets\/[a-zA-Z0-9_.\/-]+)$/.test(key)))return r.abort();
    const headers={'access-control-allow-origin':'*'};
    if(key.startsWith('assets/supabase-client-'))return r.fulfill({body:mock.replace(id(1),u===sigma?id(3):id(1)),contentType:'text/javascript'});
    if(pages.has(key))return r.fulfill({headers,body:pages.get(key),contentType:key.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});
    return r.fulfill({headers,path:key});
   });
   await p.goto(origin+'homologacao-18.html?trial=1#jogar');
   await p.locator('article #status').filter({hasText:'Homologação restrita'}).waitFor();
   assert.equal(await p.locator('iframe').count(),0);
   u=admin;
   await p.goto(origin+'homologacao-18.html?trial=2#jogar');
   const game=p.frameLocator('iframe');
   await game.getByText('Modo Livre',{exact:true}).click();
   await game.locator('#connection').filter({hasText:'Online'}).waitFor();
   await game.locator('#persona').click();
   await game.getByText('Usar personagem',{exact:true}).click();
   await game.getByText('Em uso',{exact:true}).first().waitFor();
   await game.locator('#closeSheet').click();
   await game.locator('#districts').click();
   await game.locator('#stops [data-area="1"]').click();
   await game.locator('canvas[aria-label*="SoHo"]').waitFor({timeout:14000});
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 },migration);
 console.log('OK',group,pages.size);
}
