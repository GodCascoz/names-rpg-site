const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({reducedMotion:'reduce'}),failures=[];
 page.on('pageerror',e=>failures.push(e.message));
 await page.goto(pathToFileURL('dist/Fabrica-NAMES-3D-v1.9.html').href);
 await page.waitForFunction(()=>document.querySelector('#bones').textContent==='25');
 const src=await page.locator('#sources img').first().evaluate(i=>i.src.split(',')[1]);
 const image={name:'front.png',mimeType:'image/png',buffer:Buffer.from(src,'base64')};
 await page.setInputFiles('#file',image);
 await page.waitForFunction(()=>document.querySelector('#bones').textContent==='0');
 assert(await page.isDisabled('#rig'));
 await page.setInputFiles('#file',[image,image,image]);
 await page.waitForFunction(()=>document.querySelectorAll('#sources img').length===3);
 const before=await page.textContent('#tris');
 await page.click('#rig');
 assert.match(await page.textContent('#alert'),/humanoide/);
 assert.equal(before,await page.textContent('#tris'));
 assert.equal(await page.textContent('#bones'),'0');
 assert.equal(await page.isDisabled('#export'),false);
 assert.deepEqual(failures,[]);console.log('Sem perfil e referências incompatíveis • bloqueio e preservação OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
