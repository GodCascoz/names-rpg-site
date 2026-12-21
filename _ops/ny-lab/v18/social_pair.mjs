import assert from 'node:assert/strict';
export function instrument(pages){
 const path='assets/ny-lab/v3/game.h18.js';
 pages.set(path,pages.get(path)+`
 window.coords=other=>{
  const seat=other?[...chat.crowd.people.keys()][0]:0;
  const a=seat!=null&&locate(seat);
  return a&&{x:a.x,y:(a.bottom+a.y)/2,dir:hero.direction,pos:hero.pos};
 };`);
}
export async function afterTrip(page,game){
 await game.locator('#connection').filter({hasText:'Online'}).waitFor();
 await game.locator('#chatButton').click();
 await game.locator('#lines .pensamento').filter({hasText:'De onde veio'}).waitFor();
 const panel=game.locator('#conversation'),grip=panel.locator('.top');
 const initial=await panel.boundingBox(),bar=await grip.boundingBox();
 await page.mouse.move(bar.x+bar.width/2,bar.y+8);
 await page.mouse.down();await page.mouse.move(bar.x+bar.width/2-65,bar.y-12,{steps:4});await page.mouse.up();
 const moved=await panel.boundingBox();assert.ok(moved.x<initial.x-40);
 await page.mouse.move(moved.x+moved.width-5,moved.y+moved.height-5);
 await page.mouse.down();await page.mouse.move(moved.x+moved.width-50,moved.y+moved.height-40,{steps:4});await page.mouse.up();
 assert.ok((await panel.boundingBox()).width<moved.width-20);
 await page.locator('#names-ny-lab-v3').getByText('Fechar ×',{exact:true}).click();
 await page.locator('[data-memory18]').click();
 await page.getByText('Nenhuma memória salva.',{exact:false}).waitFor();
 console.log('OK · histórico entre mapas, arraste, redimensionamento, saída e Memórias de Sessões');
}
export async function check(page,game,second,origin){
 const capture=async(p,n)=>{if(process.env.SOCIAL_SHOTS)await p.screenshot({path:process.env.SOCIAL_SHOTS+'/'+n+'.png'})};
 const click=(g,name)=>g.locator('#'+name).click();
 const button=(g,name)=>g.getByRole('button',{name,exact:true}).last().click();
 const get=(g,other=false)=>g.locator('#gameView').evaluate((_,q)=>coords(q),other);
 const hit=async(g,other=false)=>{
  const {x,y}=await get(g,other);
  await g.locator('#gameView').click({position:{x,y}});
  await g.locator('#residentMenu').waitFor();
 };
 await hit(game);await capture(page,'own');
 assert.equal(await game.locator('#choices18 button').count(),6);
 await button(game,'Emotes');await button(game,'Acenar');
 await second.setViewportSize({width:390,height:800});
 await second.goto(origin+'homologacao-18.html?trial=5#jogar');
 const peer=second.frameLocator('iframe');
 await peer.getByText('Modo Livre',{exact:true}).click();
 await peer.locator('#connection').filter({hasText:'Online'}).waitFor({state:'attached'});
 await peer.locator('#gameView').focus();await second.keyboard.down('ArrowRight');
 await second.waitForTimeout(650);await second.keyboard.up('ArrowRight');
 await page.waitForTimeout(3600);
 const old=await get(game);
 assert.ok((await get(game,true)).x>old.x+30);
 await hit(game,true);await capture(page,'peer');
 assert.equal((await get(game)).dir,6);assert.deepEqual((await get(game)).pos,old.pos);
 await button(game,'Solicitar amizade');
 await peer.locator('#alert18').filter({hasText:'amizade'}).waitFor();
 await click(peer,'alert18');await button(peer,'Aceitar');
 await game.locator('#quick18 button').first().waitFor();
 await peer.locator('#mobile18 .handle button').click();
 await capture(second,'mobile');
 await hit(game,true);await button(game,'VFX compartilhado');
 await peer.locator('#alert18').filter({hasText:'VFX'}).waitFor();
 await click(peer,'alert18');await button(peer,'Ativar');
 await peer.locator('#mobile18 .handle button').click();
 await game.locator('#speech').selectOption('pensamento');
 await game.locator('#words').fill('De onde veio essa luz?');
 await game.locator('#words').press('Enter');
 await game.locator('#balloons .pensamento').waitFor();
 await page.waitForTimeout(450);await capture(page,'thought');
 await click(peer,'chatButton');
 await peer.locator('#lines .pensamento').filter({hasText:'De onde veio'}).waitFor();
 await capture(second,'history');
 await click(peer,'hideChat');
 await hit(game,true);await button(game,'Sussurrar');
 await game.locator('#mobile18 input').fill('Segredo');await game.locator('#mobile18 form button').click();await game.locator('#notice18').filter({hasText:'Sussurro enviado'}).waitFor();
 await peer.locator('#alert18').filter({hasText:'sussurro'}).waitFor();
 await click(peer,'alert18');await peer.getByText('Segredo',{exact:true}).waitFor();
 assert.equal(await peer.locator('#lines').getByText('Segredo').count(),0);
 await game.locator('#mobile18 .handle button').click();
 await peer.locator('#mobile18 .handle button').click();
 await hit(peer,true);await button(peer,'Ver ficha');
 await peer.locator('#mobile18 h3').filter({hasText:'Doutor Axio'}).waitFor();
 await capture(second,'profile');
 await peer.locator('#mobile18 .handle button').click();
 await game.locator('#quick18 button').first().click();
 await game.locator('#mobile18 input').fill('Até logo');
 await game.locator('#mobile18 input').press('Enter');
 await game.locator('#mobile18 .thread18').getByText('Até logo').waitFor();
 await peer.locator('#quick18 button').first().click();
 await peer.locator('#mobile18 .thread18').getByText('Até logo').waitFor();
 await game.locator('#mobile18 .handle button').click();
 assert.equal(await game.locator('#keep18').isVisible(),false);
 console.log('OK · menu próprio, orientação, amizade, VFX social, balão, histórico, sussurro, ficha e celular em duas telas');
}
