const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
 p.setDefaultTimeout(12000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,170))});
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))});
 const click=id=>p.click('#'+id),snap=async n=>{if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/'+n+'.png'})};
 const file=async()=>{
  const event=p.waitForEvent('download');await click('export');
  const b=fs.readFileSync(await (await event).path());
  const r=await require('gltf-validator').validateBytes(new Uint8Array(b));
  console.log('GLB',b.length,r.issues.numErrors,r.issues.numWarnings,r.info.animationCount,r.issues.messages.filter(m=>m.severity<2).slice(0,2));
  assert.equal(r.issues.numErrors+r.issues.numWarnings,0);
  return b;
 };
 const load=async v=>{
  await p.goto(pathToFileURL('dist/Fabrica-NAMES-3D-'+v+'.html').href);
  await p.waitForFunction(()=>document.querySelector('#bones').textContent==='25');
 };
 const measure=async()=>{
  await click('checkShape');const values=await p.locator('#overlap figcaption').allTextContents();
  console.log(await p.textContent('#title'),values,await p.textContent('#alert'));
  assert(values.length>=3);return values.map(v=>+v.match(/(\d+)%/)[1]);
 };
 await load('Original');const original=await file();
 await load('v1.9');assert(original.equals(await file()));await measure();
 const h=p.frameLocator('#gallery iframe');
 async function transfer(i){
  await click('collection');await h.locator('.card').nth(i).click();
  await h.locator('#studio:enabled').waitFor({timeout:30000});
  await h.locator('#transfer').click();
  await p.waitForSelector('#gallery',{state:'hidden'});
  console.log(await p.textContent('#state'),await p.textContent('#alert'));
 }
 await transfer(14);await snap('rf19');assert.equal(await p.textContent('#bones'),'15');
 await p.selectOption('#camera','0');const measured=await measure();await snap('rf19audit');
 await p.locator('#dirs button').nth(2).click();await snap('rf19side');
 await p.locator('#dirs button').nth(3).click();await snap('rf19diag');
 const rig=await file();
 const code=require('esbuild').buildSync({entryPoints:['atelier/reload.js'],bundle:true,write:false,format:'iife'}).outputFiles[0].text;
 const viewer=await browser.newPage();await viewer.addScriptTag({content:code});
 const poses=await viewer.evaluate(b=>window.verify(b),rig.toString('base64'));
 await viewer.close();console.log(poses);assert(poses.length===4&&poses.every(([,d])=>d>0.0001));
 await click('free');const old=await measure();assert.equal(await p.textContent('#bones'),'0');
 console.log('comparativo',measured,old);
 await click('undo');assert.equal(await p.textContent('#bones'),'15');
 await click('reset');await click('brush');await click('clay');
 const rect=await p.locator('#view').boundingBox();
 await p.mouse.click(rect.x+rect.width*.5,rect.y+rect.height*.38);
 console.log(await p.textContent('#hint'));assert.match(await p.textContent('#hint'),/1 ajuste/);
 await snap('rf19clay');await click('brush');await click('clay');
 const edited=await file();assert.notDeepEqual(payload(edited),payload(rig));
 await click('save');await p.waitForFunction(()=>document.getElementById('alert').textContent.includes('salvo'));
 await click('undo');assert.deepEqual(payload(rig),payload(await file()));await click('open');
 await p.waitForFunction(()=>document.getElementById('alert').textContent.includes('restaurado'));assert.deepEqual(payload(edited),payload(await file()));
 for(const v of ['1','2','3'])await p.selectOption('#cycle',v);
 await click('play');
 for(let i=0;i<8;i++)await p.locator('#dirs button').nth(i).click();
 const images=await p.locator('#sources img').evaluateAll(els=>els.map(el=>el.src.split(',')[1]));
 await p.setInputFiles('#file',images.map((s,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(s,'base64')})));
 await p.waitForFunction(()=>document.getElementById('bones').textContent==='0');
 await click('rig');console.log('Auto',await p.textContent('#alert'),await p.textContent('#bones'));
 assert.equal(await p.textContent('#bones'),'15');{await measure();await snap('rf19auto');await file()}
 await transfer(12);await measure();await snap('mc19');await p.locator('#dirs button').nth(2).click();await snap('mc19side');await file();
 await transfer(5);assert(original.equals(await file()));
 await p.setViewportSize({width:390,height:844});await snap('mob19');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,300),e.stack?.split('\n').slice(-2));process.exitCode=1});
// Compare the actual accessors. PNG encoders may order image chunks
// differently even when all positions and skinning weights match.
function payload(b){
 const n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n));
 return g.accessors.map(acc=>{
  const v=g.bufferViews[acc.bufferView],start=28+n+(v.byteOffset||0);
  return require('node:crypto').createHash('sha256').update(b.subarray(start,start+v.byteLength)).digest('hex');
 });
}
