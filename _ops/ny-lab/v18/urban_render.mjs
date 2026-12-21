// Local deterministic rendering sample. Run from the project root with CHROMIUM set.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
try{
 const page=await browser.newPage();
 const origin='https://lab.invalid/';
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url===origin)return route.fulfill({contentType:'text/html',body:'<canvas width="1152" height="768"></canvas>'});
  if(!url.startsWith(origin+'assets/ny-lab/'))return route.abort();
  return route.fulfill({path:new URL(url).pathname.slice(1)});
 });
 await page.goto(origin);
 const results=await page.evaluate(async()=>{
  const {street,lane,pavement,lamps}=await import('/assets/ny-lab/v2/district.js');
  const {loadPeople,people,paintPerson}=await import('/assets/ny-lab/v12/portraits.js');
  const {damagePath,under,over}=await import('/assets/ny-lab/v13/optics.js');
  const {calamity,sites}=await import('/assets/ny-lab/v13/calamity.js');
  const {environment,groundLight,weather}=await import('/assets/ny-lab/v11/atmosphere.js');
  const map=new Image();map.src='/assets/ny-lab/v2/village.webp';
  await Promise.all([map.decode(),loadPeople()]);
  const floor=[street,lane,...pavement],posts=lamps.map(([x,y,k])=>[x,y-169*k,k]);
  const actors=people.map((profile,i)=>({profile,direction:i%8,moving:true}));
  const c=document.querySelector('canvas').getContext('2d',{willReadFrequently:true});
  c.scale(.75,.75);
  const samples={};
  for(const mode of ['civis','Inverno','Tempestade','damage','quake','eruption','hurricane','tsunami','seaquake','meteors']){
   const climate=['Inverno','Tempestade'].includes(mode)?mode:'Limpo';
   const hazard=climate==='Limpo'&&mode!=='civis';
   const s={mode,x:715,y:825,eco:false,power:.8,colors:['#ff772c','#ffdc78']};
   if(hazard){s.paths=damagePath(floor,s.x,s.y);s.sites=sites(s)}
   const times=[];
   for(let i=-16;i<80;i++){
    const t=s.t=1+i/30;
    const start=performance.now();
    c.clearRect(0,0,1536,1024);
    const e=environment({period:'Dia',climate,intensity:75},t);
    groundLight(c,e,map,floor,map,posts);
    if(hazard){calamity(c,s);under(c,s,map)}
    for(const [j,n] of actors.entries()){
     n.phase=(t*(6+j%5)+j)%(2*Math.PI);
     paintPerson(c,n,260+(j%10)*99+30*Math.sin(t),710+105*Math.floor(j/10),n.profile.meters*41,t*1000);
    }
    if(mode==='damage')over(c,s);
    weather(c,e,1536,1024);
    // Force completion of rasterization in the local test only.
    c.getImageData(0,0,1,1);
    if(i>=0)times.push(performance.now()-start);
   }
   times.sort((a,b)=>a-b);
   samples[mode]=[times[39],times[75]].map(n=>+n.toFixed(2));
  }
  return {count:actors.length,samples};
 });
 assert.equal(results.count,20);
 console.log(JSON.stringify(results.samples));
}finally{await browser.close()}
