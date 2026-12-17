import assert from "node:assert/strict";
// Flat paths at 60 Hz. Report mean peak excursion within each completed half-cycle.
// Tracks are estimates in model space, not per-pixel measurements.
import {Avatar,models} from '../../assets/ny-lab/v3/avatar.js';
import {foot} from '../../assets/ny-lab/v3/support.js';
import {C,S,ppm} from '../../assets/ny-lab/v2/district.js';
for(const [key,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+key+'.js');
 for(const mode of ['normal','rehearse']){
 const ranges=[];
 for(let d=0;d<8;d++){
 const a=new Avatar(atlas,model);
 if(mode==='rehearse')a.command(mode);
 let last=0,ref,drift=0;
 const dx=-Math.sin(d*Math.PI/4),dy=Math.cos(d*Math.PI/4)*S;
 for(let i=0;i<180;i++){
 const len=a.speed/60;
 a.animate(true,i?len:0,[0,0],[len*dx*ppm,len*dy*ppm]);
 const ph=Math.floor(a.phase*2),q=foot(a,d);
 const pos=[i*len*dx+(q.x+q.shiftX)*C*model.meters,(i*len*dy+(q.y+q.shiftY)*C*model.meters)/S];
 if(ph!==last||!ref){if(ref)ranges.push(drift);drift=0;ref=pos;last=ph}
 drift=Math.max(drift,Math.hypot(pos[0]-ref[0],pos[1]-ref[1]));
 }
 }
 const cm=100*ranges.reduce((x,y)=>x+y,0)/ranges.length;
 assert.ok(ranges.length>0);
 assert.ok(cm<(mode==="rehearse"?0.001:{axoloteu:36,axio:37,morrigan:24}[key]));
 console.log(key,mode,ranges.length,cm.toFixed(1),"cm");
 }
}
