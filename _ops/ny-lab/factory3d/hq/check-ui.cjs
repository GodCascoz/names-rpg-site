const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'names17-'));console.log(tmp);
try{
const p=await browser.newPage({viewport:{width:1440,height:950}});
const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
const shot=async n=>{await p.waitForTimeout(400);await p.screenshot({path:tmp+'/'+n+'.png'})};
await p.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-HQ-v1.7.html');
await p.waitForFunction(()=>document.querySelectorAll('.card img[src]').length===16);
await p.locator('.card').nth(10).click();await shot('main');
await p.click('#studio');await p.waitForSelector('#dual[open]',{timeout:4500}).catch(async e=>{console.log(await p.innerText('#notice'));throw e});
await shot('bee');await p.click('#threeMode');await p.locator('#bearings button').nth(3).click();await p.selectOption('#action16','fly');await shot('bee3');
await p.click('#speech');await p.click('#blink');await p.click('#dRoom');await p.click('#tiny');await p.waitForFunction(()=>document.querySelector('#metres').textContent.includes('0,22×'));await p.click('#giant');await p.waitForFunction(()=>document.querySelector('#metres').textContent.includes('2,75×'));await shot('room');
await p.click('#normal');await p.click('#dRoom');await p.click('#dAudit');
await p.waitForFunction(()=>document.querySelector('#dAudit').textContent.includes('Executar'),null,{timeout:60000});console.log('audit',await p.innerText('#report'));
assert(await p.isEnabled('#dSave'));await p.click('#dSave');await p.waitForFunction(()=>document.querySelector('#report').textContent.includes('salvo'));await p.selectOption('#action16','walk');await p.waitForTimeout(600);
for(const id of ['glb','sheet8','shot']){
 const event=p.waitForEvent('download',{timeout:15000});await p.click('#'+id);const file=await event.catch(async e=>{console.log(await p.innerText('#report'));throw e});
 await file.saveAs(tmp+'/'+file.suggestedFilename());console.log(file.suggestedFilename());
 if(id==='glb'){
 const r=await require('gltf-validator').validateBytes(new Uint8Array(fs.readFileSync(tmp+'/'+file.suggestedFilename())));
 console.log('glb',r.issues.numErrors,r.issues.numWarnings,r.issues.messages.slice(0,2));
 assert.equal(r.issues.numErrors+r.issues.numWarnings,0);
 const code=(await require('esbuild').build({stdin:{contents:"import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import * as T from 'three';Object.assign(window,{GLTFLoader,T})",resolveDir:process.cwd()},write:false,bundle:true})).outputFiles[0].text;
 const reader=await browser.newPage();await reader.addScriptTag({content:code});
 const info=await reader.evaluate(async b64=>{
  const sceneData=await new GLTFLoader().parseAsync(Uint8Array.from(atob(b64),x=>x.charCodeAt(0)).buffer,'');
  const {scene,animations}=sceneData;
  scene.traverse(n=>{if(!n.isMesh)return;if(n.name.startsWith('Antena')){if(n.material.color.getHex()!==0xaa6a28)throw Error('Cor da antena incorreta')}else if(!n.material.map)throw Error('Falta textura em '+n.name)});const mixer=new T.AnimationMixer(scene);mixer.clipAction(animations[0]).play();
  function height(t){
   mixer.setTime(t);scene.updateMatrixWorld(true);
   const bbox=new T.Box3().setFromObject(scene,true);return bbox.max.y-bbox.min.y;
  }
  return {key:animations[0].name,h1:height(.01),h2:height(.24)};
 },fs.readFileSync(tmp+'/'+file.suggestedFilename()).toString('base64'));
 await reader.close();console.log(info);assert.equal(info.key,'walk');assert(info.h1>1.50&&info.h1<1.8&&Math.abs(info.h1-info.h2)>.0001);
 }
}
await p.click('#exitDual');await p.locator('.card').nth(15).click();await p.click('#studio');await p.selectOption('#action16','lift');await p.waitForFunction(()=>document.querySelector('#action16').value==='fly');await shot('rubra');await p.selectOption('#action16','land');await p.waitForFunction(()=>document.querySelector('#action16').value==='idle');
await p.setViewportSize({width:390,height:844});await shot('phone');
assert(await p.evaluate(()=>document.querySelector('#dual').scrollWidth<=document.querySelector('#dual').clientWidth));assert.deepEqual(errors,[]);console.log('OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
