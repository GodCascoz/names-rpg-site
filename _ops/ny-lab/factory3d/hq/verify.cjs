const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME});
const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'names-motion-'));console.log(tmp);
try{
const p=await b.newPage({viewport:{width:1366,height:886}});const errors=[];
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network')});
await p.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-HQ-v1.5.html');
await p.waitForFunction(()=>[...document.querySelectorAll('.card img')].filter(i=>i.naturalWidth>0).length>=6);
const shot=name=>p.screenshot({path:tmp+'/'+name+'.png'});
const test=async()=>{await p.click('#audit');await p.waitForFunction(()=>document.querySelector('#meter').value===15&&document.querySelector('#audit').textContent.includes('Executar'));console.log(await p.innerText('#verdict'))}
await p.locator('.card').nth(3).click();await p.click('#motion');await p.selectOption('#act','spell');await p.waitForTimeout(900);await shot('lab');
assert.equal(await p.locator('#act option').count(),15);assert.equal(await p.locator('#material option').count(),7);
await p.selectOption('#material','fire');await p.check('#grant');
await test();await shot('result');
assert(await p.isEnabled('#applyRig'));await p.click('#applyRig');await p.waitForFunction(()=>document.querySelector('#verdict').textContent.includes('salvo'));
await p.click('#bones summary');await p.click('#front');await p.waitForTimeout(130);
const rect=await p.locator('#screen').boundingBox();
const pt=(x,y)=>[rect.x+(400+x)*rect.width/800,rect.y+(65+y)*rect.height/640];
await p.mouse.move(...pt(61,182));await p.mouse.down();await p.mouse.move(...pt(62,86),{steps:5});await p.mouse.up();
await test();assert(await p.isDisabled('#applyRig'));assert.equal(await p.locator('#checks .bad').count(),10);assert.match(await p.locator('#checks .bad').first().innerText(),/Cotovelo/);await p.click('#fix');await p.waitForFunction(()=>document.querySelector('#verdict').textContent.includes('105/105'));assert(await p.isEnabled('#applyRig'));
await p.click('#leave');await p.reload();
await p.locator('.card').nth(3).click();await p.click('#motion');await p.selectOption('#material','fire');assert.equal(await p.innerText('#actor'),'Promethea');assert(await p.isChecked('#grant'));
const download=p.waitForEvent('download');await p.click('#snap');assert((await download).suggestedFilename().includes('fire'));
await p.setViewportSize({width:390,height:844});await p.selectOption('#act','run');await p.waitForTimeout(180);await shot('mobile');
assert(await p.evaluate(()=>document.querySelector('#lab').scrollWidth<=document.querySelector('#lab').clientWidth));
await p.click('#leave');await p.setViewportSize({width:1320,height:810});
await p.setInputFiles('#file','private/promethea.webp');await p.waitForSelector('#editor[open]');
await p.click('#apply');await p.waitForSelector('#editor[open]',{state:'detached'});
await p.click('#motion');assert.equal(await p.inputValue('#template'),'promethea');await test();assert(await p.isEnabled('#applyRig'));
await p.click('#leave');assert.deepEqual(errors,[]);console.log('OK');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
