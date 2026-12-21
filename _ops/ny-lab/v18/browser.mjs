// Intercept every browser request. Auth, catalog and level are local fixtures.
// Mode, sheet, history and motion calls use the real SQL in the disposable cluster.
import {lab,id,sheet} from './lab.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {allowed,clear} from '../../../assets/ny-lab/v2/district.js';
const mock=`
export const isDiscord=()=>true;
export function createRecordsClient(){
 const callbacks=new Set(),user={id:'${sheet.owner_id}'};
 window.logoutTest=()=>callbacks.forEach(f=>f('SIGNED_OUT',null));
 return {auth:{getSession:async()=>({data:{session:{user}}}),getUser:async()=>({data:{user}}),
  onAuthStateChange(f){callbacks.add(f);return {data:{subscription:{unsubscribe:()=>callbacks.delete(f)}}}}},
  rpc(name,args){return {abortSignal:()=>window.localRPC(name,args)}}};
}`;
const root='https://lab.invalid/';
await lab(async({db,client})=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.setDefaultTimeout(5500);
 let account=1,user=await client(account),frame,timer;
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.exposeBinding('localRPC',async({frame},name,args)=>{
  assert.equal(frame,page.mainFrame());
  if(name==='catalogo_fichas')return {data:[{ficha:sheet}]};
  if(name==='nivel_jogador')return {data:{nivel:2,pontos:2,pp_por_sessao:3}};
  try{return {data:await user.call(name,args)}}catch(e){if(e.code!=='42501')errors.push([name,e.code]);return {error:{code:e.code}}}
 });
 await page.route('**/*',r=>{
  const url=r.request().url(),path=new URL(url).pathname.slice(1);
  if(!url.startsWith(root)||!(/^(mundo-de-batalha\.html|assets\/[A-Za-z0-9_.\/-]+)$/.test(path))){
   errors.push(url.split('?')[0]);return r.abort();
  }
  const headers={'access-control-allow-origin':'*'};
  if(path.startsWith('assets/supabase-client-'))return r.fulfill({body:mock.replace(sheet.owner_id,id(account)),contentType:'text/javascript'});
  if(path==='assets/ny-lab/v3/game.js'){
   const src=readFileSync(path,'utf8').replace('frames++;','frames++; window.paint18?.push(now);');
   return r.fulfill({body:src+'\nwindow.stats18=()=>({peers:others.length,area:area.id,model:selected,pos:hero.pos,visible:visibleActors.length,npcs:civilians.list.length});',
    contentType:'text/javascript',headers});
  }
  return r.fulfill({path,headers});
 });
 async function menu(){
  await page.goto(root+'mundo-de-batalha.html?profile='+account+'#jogar');
  const container=await page.waitForSelector('iframe');
  assert.equal(await container.getAttribute('sandbox'),'allow-scripts');
  frame=await container.contentFrame();
  await frame.getByText('Modo Livre',{exact:true}).waitFor();
 }
 const click=selector=>frame.locator(selector).click();
 const waitFor=fn=>frame.waitForFunction(fn);
 const play=async()=>{
  await frame.getByText('Modo Livre',{exact:true}).click();
  await waitFor(()=>document.querySelector('#connection').textContent.startsWith('Online'));
 };
 const logout=async()=>{
  await page.evaluate(()=>window.logoutTest());
  await page.waitForSelector('iframe',{state:'detached'});
 };
 async function measure(width,height){
  await page.setViewportSize({width,height});await page.waitForTimeout(350);
  await frame.evaluate(()=>{window.paint18=[]});
  await page.waitForTimeout(3000);
  const info=await frame.evaluate(()=>{
   const xs=window.paint18;delete window.paint18;
   const gaps=xs.slice(1).map((v,i)=>v-xs[i]).sort((a,b)=>a-b);
   return {...window.stats18(),fps:Math.round(10000*gaps.length/(xs.at(-1)-xs[0]))/10,
    gapP95:Math.round(gaps[Math.ceil(.95*gaps.length)-1])};
  });
  assert.equal(info.peers,49);assert.ok(info.fps>0);
  console.log(width,height,info);
 }
 try{
  if(!process.argv.includes('--quick')){
   await page.goto(root+'mundo-de-batalha.html');
   const named=name=>page.getByRole('button',{name,exact:true});
   await named('World Editor').click();
   await named('Verificar geometria').click();
   await page.locator('output#status').filter({hasText:'válidos'}).waitFor();
   await named('Fechar ×').click();
   await named('Fábrica de Avatares').click();
   for(const label of ['Morrigan','Axoloteu','Dr. Axio']){
    await page.getByLabel('Modelo de referência',{exact:true}).selectOption({label});
    await page.getByLabel('Movimento',{exact:true}).selectOption({label:'Andar'});
    await page.locator('#board canvas[aria-busy="false"]').waitFor();
   }
   await named('Fechar ×').click();
   console.log('OK · World Editor e três modelos na Fábrica');
  }
  await menu();
  assert.equal(await page.locator('nav button').count(),3);
  await play();
  await click('#persona');
  await frame.getByText('Usar personagem',{exact:true}).click();
  await frame.getByText('Em uso',{exact:true}).first().waitFor();
  assert.equal(await frame.locator('#dossier meter').count(),9);
  assert.equal(await frame.evaluate(()=>window.stats18().model),'axio');
  await frame.locator('summary').filter({hasText:'Luz de ensaio'}).click();
  await frame.getByText('Interpretar na sala',{exact:true}).click();
  await frame.locator('#dossier').waitFor({state:'hidden'});
  await click('#chatButton');await click('#history');
  await frame.locator('#lines').getByText(/Usa Luz de ensaio/).waitFor();
  await click('#hideChat');
  console.log('OK · Ficha, Power Grid, técnica e chat');
  await click('#skyButton');await frame.selectOption('#climate',{label:'Chuva'});
  await frame.selectOption('#residents','8');await page.keyboard.press('Escape');
  await waitFor(()=>window.stats18().npcs===8);
  await click('#skyButton');await click('#resetSky');await page.keyboard.press('Escape');
  await click('#fxButton');await click('#fx .close');
  await click('#districts');await frame.locator('#atlas[open]').waitFor();await page.keyboard.press('Escape');
  console.log('OK · Clima, população, efeitos e bairros');
  if(!process.argv.includes('--quick')){
   const clients=await Promise.all(Array.from({length:49},(_,i)=>client(i+2)));
   const points=[];
   for(let y=765;y<=888;y+=15)for(let x=567;x<=850;x+=29)
    if(allowed([x,y])&&clear([x,y],[x+20,y]))points.push([x,y]);
   assert.ok(points.length>=49);
   let seq=0,busy=false;
   async function move(){
    if(busy)return;
    busy=true;const n=++seq;
    try{
     await Promise.all(clients.map(async(c,i)=>{
      const [x,y]=points[i],d=n%2?0:20;
      const r=await c.sync({join:n===1,pose:[n,i%3,x+d,y,x+20-d,y,d?2:6,0,0,3.15,0]});
      if(r.ack!==n)errors.push('ack '+i);
     }));
    }finally{busy=false}
   }
   await move();timer=setInterval(()=>move().catch(e=>errors.push(e.message)),900);
   await frame.waitForFunction(()=>window.stats18().peers===49,null,{timeout:9000});
   await measure(1440,900);await measure(390,780);
   clearInterval(timer);
  }
  await click('#chatButton');
  if(await frame.locator('#lines').isHidden())await click('#history');
  await frame.locator('#lines .ny-line').first().waitFor();
  await db.query("update public.profiles set rank='player' where id=$1",[id(1)]);
  await waitFor(()=>document.querySelector('#connection').textContent==='Conversa indisponível');
  assert.equal(await frame.locator('#submitChat').isDisabled(),true);
  assert.equal(await frame.locator('#lines .ny-line').count(),0,'revocation should clear history');
  await logout();
  await user.close();account=3;user=await client(account);
  await menu();await frame.getByText('Sessão',{exact:true}).waitFor();
  assert.equal(await page.locator('nav button').count(),1);
  assert.equal(await frame.getByText('Painel do Mestre',{exact:true}).count(),0);
  if(!process.argv.includes('--quick')){
   await play();
   await click('#districts');await click('#stops [data-area="1"]');
   await frame.waitForFunction(()=>window.stats18().area===1&&document.querySelector('#connection').textContent==='Online · 1',null,{timeout:14000});
   await click('#districts');await click('#door');
   await frame.waitForFunction(()=>window.stats18().area===5&&document.querySelector('#connection').textContent==='Online · 1',null,{timeout:14000});
   assert.equal(await frame.locator('#lines .ny-line').count(),0);
   await click('#modeButton');
   console.log('OK · Greenwich Village → SoHo → Galeria Greene');
  }
  await frame.getByText('Sessão',{exact:true}).click();
  await waitFor(()=>window.stats18().area===0&&!document.querySelector('#modes').open&&document.querySelector('#connection').textContent==='Online · 1');
  assert.equal(await frame.locator('#mesh').isVisible(),false);
  const master=await client(1);
  await db.query("update public.profiles set rank='admin' where id=$1",[id(1)]);
  await master.direct('pause',{id:id(201),revision:0});
  await frame.locator('#pauseNote').waitFor();
  assert.ok(await frame.locator('#toggle').isDisabled());
  await master.direct('resume',{id:id(201),revision:1});
  await frame.locator('#pauseNote').waitFor({state:'hidden'});
  assert.ok(await frame.locator('#toggle').isEnabled());
  console.log('OK · Pausa e retomada pelo Mestre');
  await logout();
  assert.deepEqual(errors,[]);
  console.log('OK · Revogação, saída e inscrição Sigma');
 }catch(e){
  console.error(errors.slice(0,6),await page.locator('article #status').textContent({timeout:600}).catch(()=>null),await frame?.evaluate(()=>[...document.querySelectorAll('#msg,#sheetStatus,#modeProblem,#connection,dialog[open]')].map(el=>el.textContent.slice(0,100))).catch(()=>null));
  throw e;
 }finally{clearInterval(timer);await browser.close()}
});
