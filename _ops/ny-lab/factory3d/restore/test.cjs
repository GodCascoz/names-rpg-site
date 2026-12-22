const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log('Error',e.message.slice(0,150))});
  page.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});
  const snap=async name=>{if(process.env.OUT)await page.screenshot({path:process.env.OUT+'/'+name+'.png'})};
  const download=async()=>{
   const event=page.waitForEvent('download',{timeout:12000});
   await page.click('#export');
   const file=await event;return fs.readFileSync(await file.path());
  };
  let baseline;
  for(const v of ['Original','v1.8']){
   await page.goto(pathToFileURL('dist/Fabrica-NAMES-3D-'+v+'.html').href);
   await page.waitForFunction(()=>document.querySelector('#bones').textContent==='25',null,{timeout:9000});
   assert.equal(await page.textContent('#tris'),'10.860');
   await snap(v);
   const glb=await download();
   if(!baseline){baseline=glb;continue}
   assert(glb.equals(baseline),'O GLB do piloto diverge da edição original.');
   const report=await require('gltf-validator').validateBytes(new Uint8Array(glb));
   assert.equal(report.issues.numErrors+report.issues.numWarnings,0);
   console.log('Dr. Axio idêntico',glb.length,report.info.totalTriangleCount);
  }
  await page.click('#compare');await page.click('#wire');
  const dirs=page.locator('#dirs button');assert.equal(await dirs.count(),8);
  for(let i=0;i<8;i++)await dirs.nth(i).click();
  await page.click('#collection');
  const hq=page.frameLocator('#gallery iframe');
  const cards=hq.locator('.card');
  await cards.nth(15).waitFor({timeout:8500});
  for(const idx of [14,12,5]){
   await cards.nth(idx).click();
   await hq.locator('#studio:enabled').waitFor({timeout:30000});
   const name=await hq.locator('#name').textContent();await snap('hq'+idx);
   await hq.locator('#transfer').click();
   await page.waitForSelector('#gallery',{state:'hidden',timeout:7000});
   assert.equal(await page.textContent('#title'),name);
   console.log(name,await page.textContent('#tris'),await page.textContent('#bones'));
   if(idx!==5){
    assert.equal(await page.textContent('#bones'),'0');
    assert.equal(await page.locator('#sources img').count(),3);
    const r=await require('gltf-validator').validateBytes(new Uint8Array(await download()));
    assert.equal(r.issues.numErrors,0);
    await page.click('#make');assert.equal(await page.textContent('#title'),name);
    await snap('study'+idx);
    await page.click('#collection');
   }
  }
  await page.setViewportSize({width:390,height:844});
  await snap('mobile');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.click('#collection');await hq.locator('#return3d').click();assert(!await page.locator('#gallery').isVisible());
  assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
