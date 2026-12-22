import assert from 'node:assert/strict';
import {id,sheet} from './lab.mjs';
const calls=[];
export function instrument(pages){
 const key='assets/ny-lab/v3/game.h18.js';
 pages.set(key,pages.get(key)+`
 window.appearance18=(remote)=>outfits.peek(remote?[...chat.crowd.people.keys()][0]:0)?.height||0;`);
 const paint='assets/ny-lab/v3/paint.h18.js';
 pages.set(paint,pages.get(paint).replace('if(skin)skin(ctx,actor,direction,size);',
  'if(skin){skin(ctx,actor,direction,size);if(!actor.skin)window.sharedPaint=true}'));
}
export function trace(name,args){
 if(name==='ny_lab_avatar18')calls.push(args);
}
export async function publish(page){
 await page.getByRole('button',{name:'Listar fichas aprovadas'}).click();
 const select=page.getByLabel('Ficha do visual');
 await select.waitFor();
 assert.equal(await select.locator('option').count(),3);
 await select.selectOption({label:'Doutor Axio · Teste 1'});
 await page.getByRole('button',{name:'Publicar visual na sala'}).click();
 await page.locator('output#status').filter({hasText:/publicado|indisponível|excede|mudou/}).waitFor();
 assert.match(await page.locator('output#status').textContent(),/Visual publicado para Doutor Axio/);
}
export async function check(p,game,second,origin,admin,sigma,db){
 const publish=calls.find(c=>c.op==='publish');
 assert.deepEqual(Object.keys(publish.item).sort(),['expected','png','rig','sheet']);
 const api=(u,arg)=>u.call('ny_lab_avatar18',arg);
 const deny=task=>assert.rejects(task,{code:'42501'});
 await deny(api(sigma,publish));await deny(api(sigma,{op:'list'}));
 await deny(api(admin,{...publish,item:{...publish.item,sheet:id(103)}}));
 await deny(sigma.c.query('select * from ny_lab.avatar18'));
 assert.equal((await api(admin,publish)).error,'stale');
 const wait=(page,remote,height)=>page.frames().find(f=>f.parentFrame()).waitForFunction(
  ([r,h])=>window.appearance18(r)===h&&window.sharedPaint,[remote,height],{timeout:11000});
 await wait(p,false,1.75);
 await second.goto(origin+'homologacao-18.html?trial=5#jogar');
 const peer=second.frameLocator('iframe');
 await peer.getByText('Modo Livre',{exact:true}).click();
 await peer.locator('#connection').filter({hasText:'Online'}).waitFor();
 await wait(second,true,1.75);
 const reads=()=>calls.filter(c=>c.op==='read');
 const read=reads()[0];
 await deny(api(admin,{...read,ticket:crypto.randomUUID()}));
 await deny(api(admin,{...read,place:read.place==='free:0'?'free:1':'free:0'}));
 await deny(api(admin,{...read,item:{...read.item,seat:0}}));
 await game.locator('#gameView').focus();await p.keyboard.down('ArrowRight');
 await p.waitForTimeout(370);await p.keyboard.up('ArrowRight');
 await p.waitForTimeout(2550);
 assert.equal(reads().length,2);
 const update=structuredClone(publish);update.item.expected=read.item.version;
 update.item.rig.body[0]=1.84;
 await assert.rejects(api(admin,{...update,item:{...update.item,png:'dGVzdA=='}}),{code:'22023'});
 await api(admin,update);
 await deny(api(admin,read));
 await Promise.all([wait(p,false,1.84),wait(second,true,1.84)]);
 assert.equal(reads().length,4);
 await db.query("update public.ficha_triagem set status='pendente' where ficha_id=$1",[sheet.id]);
 await Promise.all([wait(p,false,0),wait(second,true,0)]);
 await deny(api(admin,reads()[2]));
 await db.query("update public.ficha_triagem set status='aprovada' where ficha_id=$1",[sheet.id]);
 await second.close();
 console.log('OK · duas telas, uma leitura por versão e tela, atualização, revogação, concorrência e acesso · PNG',Buffer.from(publish.item.png,'base64').length,'bytes');
}
