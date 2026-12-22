const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'names-test-'));
 const p=await b.newPage({viewport:{width:1366,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('rede')});
 const t=Date.now();
 await p.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-HQ-v1.4.html');
 const ready=()=>p.waitForFunction(()=>document.querySelectorAll('#angles img').length&&Array.from(document.querySelectorAll('#angles img')).every(i=>i.naturalWidth>0)&&document.querySelector('#figure').naturalWidth>0);
 await ready();console.log('primeira',Date.now()-t);
 await p.waitForFunction(()=>[...document.querySelectorAll('.card img')].filter(i=>i.naturalWidth>0).length>=6);
 console.log('galeria',Date.now()-t);
 await p.click('#scene');await p.waitForFunction(()=>[...document.querySelectorAll('.actor img')].every(i=>i.naturalWidth));await p.screenshot({path:tmp+'/scene.png'});await p.click('#ink');
 const names=['Verbena','Noctis','Apostelwein','Promethea','Wanda','Dr. Axio'];
 const shots=[];
 const out=process.env.QA_OUT;
 if(out)fs.mkdirSync(out,{recursive:true});

 for(const [i,name] of names.entries()){
  await p.locator('.card').nth(i).click();await ready();
  assert.equal(await p.innerText('#name'),name);
  assert.equal(await p.locator('#compass .yes').count(),i===5?4:3);
  const a=await p.locator('#angles img').evaluateAll(imgs=>imgs.map(i=>i.src));
  assert.equal(a.length,4);shots.push(a);
  if(out&&i<5){
   const event=p.waitForEvent('download');await p.click('#pack');
   const download=await event;
   await download.saveAs(out+'/'+name+'.zip');
  }
 }
 const png=await p.evaluate(async matrix=>{
  const canvas=document.createElement('canvas');canvas.width=1180;canvas.height=1280;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#c9c7be';ctx.fillRect(0,0,1180,1280);
  for(let i=0;i<6;i++)for(let k=0;k<4;k++){
   const im=new Image();im.src=matrix[i][k];await im.decode();
   const w=Math.round(im.width/im.height*301);
   ctx.drawImage(im,98+196*i-w/2,5+k*320,w,301);
  }
  return canvas.toDataURL().split(',')[1];
 },shots);
 fs.writeFileSync(tmp+'/all.png',Buffer.from(png,'base64'));
 if(out){
  const sheet=await p.evaluate(async({shots,names})=>{
   const canvas=document.createElement('canvas');canvas.width=2040;canvas.height=1080;
   const c=canvas.getContext('2d');c.fillStyle='#e9e7e0';c.fillRect(0,0,2040,1080);
   c.fillStyle='#121a26';c.fillRect(0,0,2040,133);c.fillStyle='#efc783';c.font='600 52px Barlow';c.fillText('N.A.M.E.S.',68,82);
   c.font='600 36px Barlow';c.fillStyle='#f7f2e9';c.fillText('FÁBRICA DE AVATARES    /    ESTUDO DE TRAÇO',310,80);
   c.textAlign='right';c.fillStyle='#efc783';c.font='700 23px Manrope';c.fillText('HQ   •   2,5D      /      01.4',1972,76);
   c.fillStyle='#d9d8d2';
   for(let y=223;y<=918;y+=69)c.fillRect(40,y,1960,1);
   c.textAlign='center';c.imageSmoothingQuality='high';
   for(const [j,i] of [5,0,1,2,3,4].entries()){
    const x=[178,463,749,1047,1337,1723][j];
    const im=new Image();im.src=shots[i][0];await im.decode();
    const h=i===5?500:720,w=im.width*h/im.height;
    c.fillStyle='#1624391c';c.beginPath();c.ellipse(x,908,108,14,0,0,Math.PI*2);c.fill();
    c.drawImage(im,x-w*.5,917-h,w,h);c.fillStyle='#171f2e';c.font='600 42px Barlow';c.fillText(names[i],x,986);
    c.fillStyle='#676355';c.font='700 16px Manrope';c.fillText(i===5?'REFERÊNCIA':'FRENTE    /    S',x,1027);
   }
   return canvas.toDataURL('image/webp',.98).split(',')[1];
  },{shots,names});
  fs.writeFileSync(out+'/Elenco-NAMES-HQ.webp',Buffer.from(sheet,'base64'));
 }
 await p.locator('.card').nth(3).click();await ready();
 const initial=await p.getAttribute('#figure','src');
 await p.click('#raw');assert.notEqual(initial,await p.getAttribute('#figure','src'));await p.click('#ink');
 await p.fill('#s-ink','86');await p.waitForFunction(()=>!document.querySelector('#png').disabled);
 assert.notEqual(initial,await p.getAttribute('#figure','src'));
 await p.click('#reset');await p.waitForFunction(()=>!document.querySelector('#png').disabled);
 assert.equal(await p.inputValue('#s-ink'),'66');
 const download=p.waitForEvent('download');await p.click('#png');assert.equal((await download).suggestedFilename(),'Promethea-Frente.png');
 await p.setInputFiles('#file','private/promethea.webp');
 await p.waitForSelector('dialog[open]');assert.equal(await p.locator('#item option').count(),4);
 assert.equal(await p.isDisabled('#png'),true);
 await p.selectOption('#direction','2');await p.click('#apply');
 await p.waitForFunction(()=>document.querySelector('#msg').textContent.includes('uma vez'));
 await p.selectOption('#direction','4');await p.click('#apply');await p.waitForSelector('dialog[open]',{state:'detached'});
 await p.click('#save');await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('salvo'));
 await p.reload();await p.waitForSelector('.card:nth-child(7)');await p.locator('.card').nth(6).click();await ready();
 await p.waitForFunction(()=>!document.querySelector('#png').disabled);
 await p.setInputFiles('#file',{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')});
 await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('ler a imagem'));
 assert.equal(await p.locator('.card').count(),7);
 await p.setViewportSize({width:390,height:844});
 await p.screenshot({path:tmp+'/mobile.png',fullPage:true});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);console.log('OK');

 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
