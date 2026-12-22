const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME});try{
const p=await b.newPage();p.on('pageerror',console.log);
await p.goto('file://'+process.cwd()+'/dist/Fabrica-NAMES-HQ-v1.5.html');await p.waitForFunction(()=>[...document.querySelectorAll('.card img')].filter(i=>i.naturalWidth>0).length>=6);
const data=[];
for(let j=0;j<6;j++){
 await p.locator('.card').nth(j).click();
 data.push(await p.locator('#angles img').evaluateAll((ims,j)=>[ims[0].src,ims[j===5?3:1].src],j));
}
const code=(await require('esbuild').build({stdin:{contents:"import * as r from './rig.js';import * as m from './motion.js';import * as d from './stage.js';Object.assign(window,r,m,d)",resolveDir:process.cwd()},write:false,bundle:true})).outputFiles[0].text;
await p.addScriptTag({content:code});
for(const [i,model] of ['verbena','noctis','apostelwein','promethea','wanda','axio'].entries()){
 const rs=await p.evaluate(async({model,urls})=>{
  const imgs=await Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
  const rigs=assemble(imgs,model);
  const rows=await battery(rigs,()=>{},{});
  return rows.filter(r=>r.failed).map(r=>r.key+' '+(r.reason||Object.values(r.errors)[0]));
 },{urls:data[i],model});console.log(model,rs.length?rs:"105/105");if(rs.length)process.exitCode=1
}
}finally{await b.close()}})()
