import assert from 'node:assert/strict';
export function instrument(pages){
 const file='assets/ny-lab/v3/game.h18.js';
 pages.set(file,pages.get(file)+`
 window.observeScene=()=>({climate:light.climate,period:light.period,power:light.strength,
  age:light.t,active:fx.active,epicenter:fx.danger,area:area.id});
 `);
}
export async function check(page,game,second,origin){
 const read=g=>g.locator('#gameView').evaluate(()=>window.observeScene());
 const wait=async(g,test)=>{
  for(let i=0;i<70;i++){const s=await read(g);if(test(s))return s;await page.waitForTimeout(100)}
  assert.fail(JSON.stringify(await read(g)));
 };
 const click=(g,id)=>g.locator('#'+id).click();
 const select=(id,value)=>game.locator('#'+id).selectOption(value);
 await click(game,'skyButton');await select('climate','Inverno');await select('period','Noite');
 await click(game,'publishSky');
 await game.locator('#roomWeather').filter({hasText:'Sala · Noite · Inverno'}).waitFor({state:'attached'});
 await click(game,'fxButton');await select('look','damage');await click(game,'publishFX');
 const a=await wait(game,s=>s.active&&s.climate==='Inverno');
 await second.goto(origin+'homologacao-18.html?trial=5#jogar');
 const peer=second.frameLocator('iframe');
 await peer.getByText('Modo Livre',{exact:true}).click();
 const b=await wait(peer,s=>s.active&&s.climate==='Inverno');
 assert.deepEqual(b.epicenter,a.epicenter);assert.equal(b.period,'Noite');
 assert.equal(b.power,a.power);assert.ok(Math.abs(b.age-(await read(game)).age)<1);
 await click(game,'fxButton');await select('look','quake');await select('spanFX','5');
 await click(game,'publishFX');
 await peer.locator('#roomEffect').filter({hasText:'Terremoto'}).waitFor({state:'attached'});
 await wait(peer,s=>!s.active);await wait(game,s=>!s.active);
 await click(game,'fxButton');await select('look','eruption');await select('spanFX','0');
 await click(game,'markRoomFX');await game.locator('#gameView').click({position:{x:515,y:402}});
 const event=await wait(peer,s=>s.active);
 assert.deepEqual(event.epicenter,(await read(game)).epicenter);
 assert.notDeepEqual(event.epicenter,a.epicenter);
 await click(game,'fxButton');await click(game,'releaseFX');await wait(peer,s=>!s.active);
 await click(game,'skyButton');await click(game,'releaseSky');
 await wait(peer,s=>s.climate==='Limpo');await wait(game,s=>s.climate==='Limpo');
 await click(game,'skyButton');await select('climate','Chuva');await click(game,'publishSky');
 await wait(peer,s=>s.climate==='Chuva');
 await click(peer,'districts');await peer.locator('#stops [data-area="1"]').click();
 await wait(peer,s=>s.area===1&&s.climate==='Limpo');
 assert.equal((await read(game)).climate,'Chuva');
 console.log('OK · dois navegadores, entrada tardia, tempo, epicentro, expiração, remoção e viagem');
}
