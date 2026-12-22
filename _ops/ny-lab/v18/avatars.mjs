import assert from 'node:assert/strict';
export async function prepare(page,wardrobe){
 const result=await page.evaluate(async()=>{
  const {project}=await import('/assets/ny-lab/v6/world.h18.js');
  const {unpack}=await import('/assets/ny-lab/v6/storage.h18.js');
  const {motions,figures,tryOn}=await import('/assets/ny-lab/v6/figure.h18.js');
  const {loadModel,models}=await import('/assets/ny-lab/v3/avatar.h18.js');
  const {Crowd}=await import('/assets/ny-lab/v5/peers.h18.js');
  const stream=await import('/assets/ny-lab/v17/stream.h18.js');
  const check=(x,why)=>{if(!x)throw Error(why)};
  check(Object.keys(models).join()==='axio,morrigan','catálogo');
  const [a,b]=await Promise.all([loadModel('axio'),loadModel('axoloteu')]);
  check(a!==b&&a.images===b.images&&a.support===b.support,'cache');
  a.command('wave');check(!b.action,'estado compartilhado');
  for(const [id,key] of [[0,'axio'],[1,'axio'],[2,'morrigan']]){
   const packet=stream.unpack([3,id,0,0,-1,-1,0,0,0,0,0]);
   check(packet.avatar===key&&stream.pack(packet)[1]===(id||1),'protocolo');
  }
  const p=project(),file=()=>new File([JSON.stringify(p)],'test.json');
  p.hero.model='axoloteu';p.hero.name='Axoloteu';p.maps[0].parts[0].model='axoloteu';
  const old=await unpack(file());
  check(old.hero.model==='axio'&&old.hero.name==='Dr. Axio'&&old.maps[0].parts[0].model==='axio','legado');
  p.hero.name='Ensaio';p.hero.height=1.75;
  const images=new Map(),cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
  // Use existing idle frames as ephemeral, in-memory import fixtures.
  for(let d=0;d<8;d++){
   const [i,x,y,w,h]=a.atlas.clips.idle[1][d][0];
   cv.width=w;cv.height=h;ctx.drawImage(a.images[i],x,y,w,h,0,0,w,h);
   const src=p.hero.views[d]=cv.toDataURL();
   images.set(src,await createImageBitmap(cv));
   if(!d)check(await tryOn(file()).then(()=>false,e=>e.message.includes('oito')),'vistas incompletas');
  }
  const hero=await tryOn(file()),peer={};
  new Crowd().spawn(peer,hero);
  check(!peer.actor.skin&&peer.actor.model===models.axio&&hero.model.meters===1.75,'isolamento');
  hero.release();
  const fig=figures();await fig.attach('axio');
  cv.width=cv.height=256;
  let total=0;
  for(let d=0;d<8;d++){
   const seen=new Set();
   for(const m of Object.keys(motions)){
    ctx.clearRect(0,0,256,256);fig.draw(ctx,p.hero,images,128,209,148,d,m,.39,.25);
    const rgba=ctx.getImageData(0,0,256,256).data;
    let mass=0,moment=0;
    for(let i=3;i<rgba.length;i+=4){mass+=rgba[i];moment+=i*rgba[i]}
    check(mass>80000,'vazio '+m+' '+d);
    seen.add(moment);total++;
   }
   check(seen.size===Object.keys(motions).length,'poses repetidas '+d);
  }
  return {json:JSON.stringify(p),total};
 });
 assert.equal(result.total,88);
 const input={name:'projeto-omega.json',mimeType:'application/json',buffer:Buffer.from(result.json)};
 await page.getByRole('button',{name:'Fábrica de Avatares',exact:true}).click();
 await page.locator('#source').setInputFiles(input);
 await page.locator('output#status').filter({hasText:'Projeto importado'}).waitFor();
 assert.equal(await page.getByLabel('Modelo de referência',{exact:true}).locator('option').count(),2);
 const clips=page.getByLabel('Movimento',{exact:true});
 assert.equal(await clips.locator('option').count(),11);
 await clips.selectOption('wave');
 await page.locator('#board canvas[aria-busy="false"]').waitFor();
 await wardrobe?.publish(page);
 await page.getByRole('button',{name:'Fechar ×',exact:true}).click();
 console.log('OK · Fábrica, 88 combinações, legado, isolamento, cache e protocolo');
 return input;
}
export async function check(game,file){
 const menu=game.locator('#model');
 assert.equal(await menu.inputValue(),'axio');
 await game.locator('#toggle').click();
 await game.locator('#costumeFile').setInputFiles(file);
 await game.locator('#model option[value=local]').waitFor({state:'attached'});
 assert.equal(await menu.inputValue(),'local');
 await game.locator('[data-act=wave]').click();
 await game.locator('#state').filter({hasText:'Acenar'}).waitFor();
 await menu.selectOption('morrigan');
 await game.locator('#model option[value=local]').waitFor({state:'detached'});
 await game.locator('#toggle').click();
 console.log('OK · ensaio no mapa, ação, troca e remoção do visual local');
}
