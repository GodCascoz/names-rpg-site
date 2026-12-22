import {preview} from './stage.mjs';
import {lab,sheet,id,mock} from './lab.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const origin='https://lab.invalid/';
const scenes=process.argv.includes('--social')?await import('./social_pair.mjs'):
 process.argv.includes('--scenes')?await import('./scene_pair.mjs'):null;
const urban=process.argv.includes('--urban')?await import('./urban.mjs'):null;
const wardrobe=process.argv.includes('--wardrobe')?await import('./wardrobe.mjs'):null;
const avatars=wardrobe||process.argv.includes('--avatars')?await import('./avatars.mjs'):null;
const motion=process.argv.includes('--motion')?await import('./motion.mjs'):null;
for(const group of avatars||motion||urban||scenes?['omega']:['omega','pilot']){
 const {pages,migration}=preview(group);
 await lab(async({client,db})=>{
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
   wardrobe?.instrument(pages);
   if(scenes?.instrument)scenes.instrument(pages);
   if(urban)await urban.instrument(p,pages);
   if(motion)await motion.instrument(p,pages);
   let u=sigma;
   async function bind(p,identity){
    p.setDefaultTimeout(6500);
    p.on('pageerror',e=>errors.push(e.message));
    await p.exposeBinding('localRPC',async({frame},name,args)=>{
     assert.equal(frame,p.mainFrame());
     wardrobe?.trace(name,args);
     if(name==='catalogo_fichas')return {data:[{ficha:sheet}]};
     if(name==='nivel_jogador')return {data:{nivel:2,pontos:0}};
     return {data:await identity().user.call(name,args)};
    });
    await p.route('**/*',r=>{
     const url=r.request().url(),key=new URL(url).pathname.slice(1);
     if(!url.startsWith(origin)||!(/^(homologacao-18\.html|assets\/[a-zA-Z0-9_.\/-]+)$/.test(key)))return r.abort();
     const headers={'access-control-allow-origin':'*'};
     if(key.startsWith('assets/supabase-client-'))return r.fulfill({body:mock.replace(id(1),identity().uid),contentType:'text/javascript'});
     if(pages.has(key))return r.fulfill({headers,body:pages.get(key),contentType:key.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});
     return r.fulfill({headers,path:key});
    });
   }
   await bind(p,()=>({user:u,uid:u===sigma?id(3):id(1)}));
   await p.goto(origin+'homologacao-18.html?trial=1#jogar');
   await p.locator('article #status').filter({hasText:'Homologação restrita'}).waitFor();
   assert.equal(await p.locator('iframe').count(),0);
   u=admin;
   let file;
   if(avatars){await p.goto(origin+'homologacao-18.html');file=await avatars.prepare(p,wardrobe)}
   await p.goto(origin+'homologacao-18.html?trial=2#jogar');
   const game=p.frameLocator('iframe');
   await game.getByText('Modo Livre',{exact:true}).click();
   await game.locator('#connection').filter({hasText:'Online'}).waitFor();
   if(avatars)await avatars.check(game,file);
   await game.locator('#persona').click();
   await game.getByText('Usar personagem',{exact:true}).click();
   await game.getByText('Em uso',{exact:true}).first().waitFor();
   await game.locator('#closeSheet').click();
   if(urban)await urban.check(p,game);
   if(scenes||wardrobe){
    await db.query("update public.profiles set rank='admin' where id=$1",[id(4)]);
    const guest=await client(4),second=await browser.newPage();
    await bind(second,()=>({user:guest,uid:id(4)}));
    if(wardrobe)await wardrobe.check(p,game,second,origin,admin,sigma,db);
    else await scenes.check(p,game,second,origin);
   }
   await game.locator('#districts').click();
   await game.locator('#stops [data-area="1"]').click();
   await game.locator('canvas[aria-label*="SoHo"]').waitFor({timeout:14000});
   if(urban)assert.equal(await game.locator('#fxButton').getAttribute('aria-pressed'),'false');
   if(motion){
    await motion.check(p,game);
    if(process.argv.includes('--pair')){
     // A second synthetic Omega in the disposable cluster only.
     await db.query("update public.profiles set rank='admin' where id=$1",[id(4)]);
     const guest=await client(4);
     const touch=await browser.newPage({viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:true,isMobile:true});
     await bind(touch,()=>({user:guest,uid:id(4)}));
     await motion.pair(p,game,touch,origin);
    }
   }
   await scenes?.afterTrip?.(p,game);
   assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 },migration);
 console.log('OK',group,pages.size);
}
