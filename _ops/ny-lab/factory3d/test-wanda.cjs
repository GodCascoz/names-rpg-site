const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:895},reducedMotion:'reduce'});
 page.setDefaultTimeout(20000);
 const errors=[];page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Rede externa')});
 page.on('pageerror',e=>{errors.push(String(e));console.error(e)});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))});
 const click=s=>page.click('#'+s),read=s=>page.innerText('#'+s);
 const set=(s,x)=>page.locator('#'+s).evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'))},x);
 const download=async file=>{
  const [d]=await Promise.all([page.waitForEvent('download'),click('export')]);
  const path='dist/'+file+'.glb';await d.saveAs(path);const b=fs.readFileSync(path);
  const report=await require('gltf-validator').validateBytes(new Uint8Array(b),{maxIssues:5});
  const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
  console.log(file,b.length,j.meshes.length,j.skins[0].joints.length,report.issues.numErrors,report.issues.numWarnings);
  if(report.issues.numWarnings||report.issues.numErrors)console.log(report.issues.messages);
  assert.equal(report.issues.numErrors+report.issues.numWarnings,0);
  assert.equal(j.animations.length,1);assert.equal(j.skins[0].joints.length,22);
  return j;
 };
 await page.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-3D.html');
 await page.waitForSelector('#export:enabled');assert.equal(await read('title'),'Wanda');
 await page.screenshot({path:'dist/wanda.png'});
 const original=await download('Wanda');
 for(const [depth,file] of [[65,'Wanda-65'],[140,'Wanda-140']]){await set('depth',depth);await set('wind',100);await download(file)}
 await set('depth',100);await set('wind',55);
 await click('library');assert.equal(await page.inputValue('#camera'),'35');
 for(let i=1;i<=8;i++)await click('dirs button:nth-child('+i+')');
 await click('studio');await click('reset');
 await click('play');await page.waitForTimeout(500);await click('play');
 await set('wind',100);await click('locks');await click('train');
 await set('joint',-100);await set('joint',100);
 await page.screenshot({path:'dist/flex.png'});
 await click('clothTool summary');await click('dress');
 await page.selectOption('#piece','4');await click('dress');
 const changed=await download('Wanda-patch');
 assert.deepEqual(changed.scenes[0].extras.panels,['Traje','Manto']);
 assert.deepEqual(changed.scenes[0].extras.secondary,{hair:false,cloth:false,wind:100});
 assert.equal(changed.meshes.length,original.meshes.length);
 await click('undo');assert.equal(await read('used'),'Estampas em Traje. Use Salvar local para conservar os recortes.');
 await click('save');await page.waitForFunction(()=>document.querySelector('#alert').textContent.includes('salvo'));
 await click('axio');assert.equal(await read('title'),'Dr. Axio');
 await page.setInputFiles('#artInput',process.env.WANDA_SHEET||'wanda.webp');
 await page.waitForFunction(()=>document.querySelector('#cropBox input').value==='0');
 await click('example');await click('dress');assert.match(await read('used'),/Uniforme/);
 await click('open');await page.waitForFunction(()=>document.querySelector('#title').textContent==='Wanda');
 assert.match(await read('used'),/Traje/);assert.equal(await page.inputValue('#wind'),'100');
 await click('restore');await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('Wanda OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
