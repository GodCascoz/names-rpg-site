// Disposable browser fixture only. Instrument the in-memory preview, never the game bundle.
import assert from 'node:assert/strict';
export async function instrument(p,pages){
 const file='assets/ny-lab/v3/game.h18.js';
 pages.set(file,pages.get(file)+`
 window.stormTick=rain=>sky(rain?130014.2:130001.2,false);
 window.urban=()=>({count:civilians.list.length,walking:civilians.list.filter(n=>n.phase>0).length,
  ids:civilians.list.map(n=>n.profile.id),fear:civilians.list.some(n=>n.fleeing),
  climate:light.climate,active:fx.active,shake:fx.tremor(),hero:hero.pos});
 `);
 await p.addInitScript(()=>{
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
  window.sounds={loops:0,thunder:0};
  proto.start=function(...args){if(this.loop)sounds.loops++;else sounds.thunder++;return start.apply(this,args)};
  proto.stop=function(...args){if(this.loop)sounds.loops--;return stop.apply(this,args)};
 });
}
export async function check(p,game){
 const el=id=>game.locator('#'+id),read=()=>el('gameView').evaluate(()=>urban());
 const wait=async fn=>{for(let i=0;i<40;i++){if(await fn())return;await p.waitForTimeout(100)}assert.fail(JSON.stringify(await read()))};
 const capture=async name=>{if(process.env.URBAN_SHOTS)await p.screenshot({path:process.env.URBAN_SHOTS+'/'+name+'.png'})};
 await el('skyButton').click();
 await el('residents').selectOption('20');
 await wait(async()=> (await read()).count===20);
 const {ids,hero}=await read();
 assert.equal(new Set(ids).size,20);
 assert.equal(await el('whoFX').locator('option').count(),20);
 const poses=await el('portrait').evaluate(select=>{
  const canvas=document.querySelector('#portraits'),ctx=canvas.getContext('2d');
  // The isolated iframe allows painting but not pixel readback.
  const paint=ctx.drawImage,rows=new Set();
  ctx.drawImage=function(img,x,y,...rest){
   if(img.naturalWidth===1024&&img.naturalHeight===1536)rows.add(Math.floor(y/512));
   return paint.call(this,img,x,y,...rest);
  };
  try{
   return Array.from(select.options,o=>{
    rows.clear();select.value=o.value;select.onchange();
    return rows.size===3;
   });
  }finally{ctx.drawImage=paint}
 });
 assert.deepEqual(poses,Array(20).fill(true));
 await wait(async()=> (await read()).walking>0);
 await el('portrait').selectOption('8');await el('portraits').scrollIntoViewIfNeeded();
 await capture('walk');
 await el('residents').selectOption('0');
 for(const name of ['Inverno','Tempestade de areia','Tempestade','Chuva']){
  await el('climate').selectOption(name);
  if(name==='Tempestade')await el('thunder').check();
  assert.equal(await el('thunder').isEnabled(),name==='Tempestade');
  await p.keyboard.press('Escape');
  await wait(async()=> (await read()).climate===name);
  if(name==='Tempestade'||name==='Chuva'){
   const delta=await el('gameView').evaluate((_,rain)=>{
    const before=sounds.thunder;window.stormTick(rain);return sounds.thunder-before;
   },name==='Chuva');
   assert.equal(delta,name==='Chuva'?0:1);
  }
  await capture('weather'+name.length);await el('skyButton').click();
 }
 await el('resetSky').click();await p.keyboard.press('Escape');
 await wait(async()=> (await read()).walking>0);
 for(const id of ['damage','quake','tsunami','hurricane','meteors','eruption','seaquake']){
  await el('fxButton').click();await el('look').selectOption(id);
  if(id==='damage')await el('soundFX').check();
  if(id==='hurricane')await el('detail').selectOption('eco');
  await el('applyFX').click();
  await wait(async()=> (await read()).fear);
  assert.equal((await read()).active,true);
  await p.waitForTimeout(390);await capture(id);
  assert.equal(await el('gameView').evaluate(()=>sounds.loops),1);
  assert.deepEqual((await read()).hero,hero);
 }
 await el('skyButton').click();await el('still').check();await p.keyboard.press('Escape');
 assert.deepEqual((await read()).shake,[0,0]);
 await el('fxButton').click();await el('clearFX').click();
 assert.equal((await read()).active,false);
 assert.equal(await el('gameView').evaluate(()=>sounds.loops),0);
 await el('fxButton').click();await el('applyFX').click();
 console.log('OK 20 residents × 3 views, walking, four climates, seven hazards, evacuation, audio, reduced motion, removal');
}
