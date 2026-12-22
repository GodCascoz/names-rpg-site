const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:850}});page.setDefaultTimeout(20000);
 const errors=[];page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Rede externa')});page.on('pageerror',e=>{errors.push(String(e));console.error(e)});
 page.on('console',m=>{if(['warning','error'].includes(m.type))console.log(m.text().slice(0,200))});
 const click=s=>page.click('#'+s),snap=async n=>page.screenshot({path:'dist/'+n+'.png'}),count=()=>page.locator('#bones').innerText();
 await page.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-3D.html');await page.waitForSelector('#export:enabled');if(await page.isVisible('#actors'))await click('axio');
 await click('play');await snap('studio');
 const download=async(partial=false)=>{
 const [d]=await Promise.all([page.waitForEvent('download'),click('export')]);let path='dist/'+(partial?'isolation.glb':d.suggestedFilename());await d.saveAs(path);
 let buffer=fs.readFileSync(path);
 const report=await require('gltf-validator').validateBytes(new Uint8Array(buffer),{maxIssues:8});
 const json=JSON.parse(buffer.subarray(20,20+buffer.readUInt32LE(12)));
 if(json.skins){
  const groups=json.nodes.filter(n=>n.mesh!==undefined).map(n=>n.extras.component);
  for(const key of ['Mãos','Botas','Óculos'])assert.equal(groups.includes(key),!partial);
  for(const key of ['Cabeça','Pernas','Braços'])assert.ok(groups.includes(key));
  assert.equal(groups.length,partial?13:22);
  for(const n of json.nodes.filter(n=>n.name?.startsWith('Tornozelo_')||n.name?.startsWith('Coxa_')))
   assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);
 }
 assert.equal(json.scenes[0].extras.approved,false);if(json.skins){assert.equal(json.skins[0].joints.length,25);assert.equal(json.animations.length,1)}else assert.equal(json.scenes[0].extras.meters,1.8);console.log(path,buffer.length,json.skins?.length,json.animations?.length,JSON.stringify(report.issues).slice(0,780));return report.issues;
 };
 const results=[await download()];await page.waitForFunction(()=>!document.querySelector('#alert').textContent);
 const outfit=async(id)=>click('styles button:nth-child('+(id+1)+')');
 const select=(i,id)=>page.selectOption('#piece'+i,String(id));
 const verify=require('./verify-look.cjs');
 const getPieces=()=>page.locator('#partSelectors select').evaluateAll(items=>items.map(el=>+el.value));
 for(const id of [1,2,3]){
  await outfit(id);assert.deepEqual(await getPieces(),[id,id,id,id]);
 }
 results.push(await download());verify('dist/Dr-Axio.glb','dist/Dr-Axio-Visual.glb');
 await click('generate');assert.notEqual((await getPieces())[0],3);
 await outfit(2);await select(1,3);await select(2,0);await select(3,1);
 await page.locator('#color2').evaluate(el=>{el.value='#1abc9c';el.dispatchEvent(new Event('change'))});
 await page.fill('#lookName','Guarda da baía');await click('keep');
 await page.waitForSelector('#collection button');
 await click('revert');assert.deepEqual(await getPieces(),[0,0,0,0]);
 await click('undo');assert.deepEqual(await getPieces(),[2,3,0,1]);
 results.push(await download());verify('dist/Dr-Axio.glb','dist/Dr-Axio-Visual.glb');
 await page.reload();await page.waitForSelector('#export:enabled');if(await page.isVisible('#actors'))await click('axio');await click('play');
 const setValue=(id,n)=>page.locator('#'+id).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('change'))},n);
 await setValue('depth',140);await setValue('scale',155);
 await page.locator('#joint').evaluate(el=>{el.value=-85;el.dispatchEvent(new Event('input'))});
 await click('collection button');
 assert.deepEqual(await getPieces(),[2,3,0,1]);
 for(const [id,v] of [['depth','140'],['scale','155'],['joint','-85'],['color2','#1abc9c']])
  assert.equal(await page.inputValue('#'+id),v);
 await click('save');await page.waitForFunction(()=>document.querySelector('#alert').textContent.includes('salvo'));
 await click('pilot');await click('open');await page.waitForFunction(()=>document.querySelector('#scale').value==='155');
 assert.deepEqual(await getPieces(),[2,3,0,1]);
 await click('refsTab');assert.equal(await page.locator('#sources img').count(),4);
 await click('looksTab');await click('restore');
 if(await page.getAttribute('#play','aria-pressed')==='true')await click('play');
 const pose=n=>page.locator('#joint').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},n);
 await pose(-100);assert.match(await page.locator('#jointN').innerText(),/Dir/);
 await pose(100);assert.match(await page.locator('#jointN').innerText(),/Esq/);
 for(const name of ['Mãos','Botas','Óculos'])await page.locator('#groups label').filter({hasText:name}).click();
 results.push(await download(true));
 assert.equal(await page.locator('#joint').inputValue(),'100');
 await click('play');assert.equal(await page.locator('#joint').inputValue(),'0');
 await click('play');await click('restore');
 await click('compare');await page.selectOption('#camera','35');await snap('split');await click('compare');
 for(let i=1;i<=8;i++){
 await click('dirs button:nth-child('+i+')');assert.equal(await page.locator('#dirs [aria-pressed=true]').count(),1);
 if([1,3,6].includes(i))await page.locator('#view').screenshot({path:'dist/d'+i+'.png'});
 }
 await click('wire');await click('groups input');await click('undo');assert.equal(await page.locator('#groups input').first().isChecked(),true);
 const range=async(id,n)=>page.locator('#'+id).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('change'))},n);
 await range('depth',115);await click('save');await page.waitForFunction(()=>document.querySelector('#alert').textContent.includes('salvo'));
 await click('restore');await click('open');await page.waitForFunction(()=>document.querySelector('#depth').value==='115');
 const refs=await page.locator('#sources img').evaluateAll(elements=>elements.map(e=>e.src.split(',')[1]));
 const input=refs.map((x,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(x,'base64')}));
 await page.setInputFiles('#file',input[0]);await page.waitForFunction(()=>document.querySelector('#bones').textContent==='0');
 await range('scale',180);await snap('volume');results.push(await download());
 await page.setInputFiles('#file',[input[0],input[1],input[3]]);await page.waitForFunction(()=>document.querySelector('#state').textContent.includes('Com perfil'));
 for(const type of ['image/jpeg','image/webp']){
  const raw=await page.locator('#sources img').first().evaluate((img,type)=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.fillStyle='#55ff55';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0);return c.toDataURL(type,.98).split(',')[1]},type);
  await click('pilot');await page.setInputFiles('#file',{name:'ref.'+type.slice(6),mimeType:type,buffer:Buffer.from(raw,'base64')});await page.waitForFunction(()=>document.querySelector('#bones').textContent==='0');
 }
 await click('pilot');assert.equal(await count(),'25');await page.setViewportSize({width:390,height:844});await snap('mobile');
 assert.deepEqual(errors,[]);for(const result of results){assert.equal(result.numErrors,0);assert.equal(result.numWarnings,0)}
 console.log('Smoke OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
