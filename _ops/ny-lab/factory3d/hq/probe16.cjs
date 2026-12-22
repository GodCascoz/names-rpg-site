const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage();p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,650))})
await p.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-HQ-v1.7.html');await p.waitForFunction(()=>[...document.querySelectorAll('.card img')].filter(i=>i.naturalWidth>0).length>=16);
const data=[];
for(let j=0;j<16;j++){
 await p.locator('.card').nth(j).click();
 data.push(await p.locator('#angles img').evaluateAll((ims,j)=>[ims[0].src,ims[j===5?3:1].src,ims[j===5?1:2].src],j));
}
const code=(await require('esbuild').build({stdin:{contents:"import {createStudio} from './studio.js';import {validate} from './check16.js';import {models} from './catalog.js';Object.assign(window,{createStudio,models,validate})",resolveDir:process.cwd()},write:false,bundle:true})).outputFiles[0].text;
await p.addScriptTag({content:code});
const fail=await p.evaluate(async(data)=>{
 const list='verbena noctis apostelwein promethea wanda axio hartemys supernova nexus nebula bee ravage madona humana refrato rubra'.split(' ');
 const dst=document.createElement('canvas');dst.width=400;dst.height=320;
 const view=createStudio(dst,400),fail=[];
 for(const [idx,id] of list.entries()){
  const ims=await Promise.all(data[idx].map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
  const m=view.load(ims,id);
  if(idx===0){
   m.checks[0].add('Projeção inválida');
   const blocked=await validate(view,{},()=>{},{});
   if(blocked.errors[0]!=='Projeção inválida'||blocked.count!==0)fail.push({id,issue:'aceitou projeção inválida'});
   m.checks[0].clear();
   const weights=m.meshes[0].geometry.attributes.skinWeight;
   const old=weights.getX(0);weights.setX(0,NaN);
   const rejected=await validate(view,{},()=>{},{});
   if(!rejected.errors.length||rejected.count!==0)fail.push({id,issue:'aceitou peso inválido'});
   weights.setX(0,old);
  }
  const {errors,count}=await validate(view,{},()=>{},{});
  if(errors.length||count!==41)fail.push({id,errors,count});
  for(const mode of ['hq','3d']){
   let stamps=new Set();
   for(let i=0;i<8;i++){
    view.render({mode,angle:i*Math.PI/4,reset:true,key:'idle',u:.25});
    stamps.add(dst.toDataURL());
   }
   if(stamps.size!==8)fail.push({id,mode,issue:'vistas idênticas'});
  }
  for(const mult of [.22,1,2.75]){
   view.render({mult,cm:172});
   const {x,y,z}=m.root.scale;
   if(x!==y||x!==z||Math.abs(x-mult*172/175)>1e-6)fail.push({id,mult});
  }
  if(m.append.chain.length){
   const poses=[];
   for(let t=0;t<6;t++){
    view.render({key:'fly',u:t/6,time:t*.15,dt:.033});
    poses.push(m.append.chain.map(b=>b.pos).join(','));
   }
   if(new Set(poses).size<4)fail.push({id,issue:'sem dinâmica'});
  }
 }
 view.close();return fail;
},data);
require('node:assert/strict').deepEqual(fail,[]);console.log('OK 16 × 41 + direções, escalas e apêndices');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
