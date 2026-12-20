import assert from "node:assert/strict";
// Flat paths. Report mean peak excursion within each completed half-cycle.
// Tracks are estimates in model space, not per-pixel measurements.
import {Avatar,models} from '../../assets/ny-lab/v3/avatar.js';
import {foot} from '../../assets/ny-lab/v3/support.js';
import {C,S,ppm} from '../../assets/ny-lab/v2/district.js';
for(const [key,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+key+'.js');
 for(const hz of [30,60,120])for(const mode of ['normal','rehearse']){
 const ranges=[];
 for(let d=0;d<8;d++){
 const a=new Avatar(atlas,model);
 if(mode==='rehearse')a.command(mode);
 let last=0,ref,drift=0;
 const dx=-Math.sin(d*Math.PI/4),dy=Math.cos(d*Math.PI/4)*S;
 for(let i=0;i<3*hz;i++){
 const len=a.speed/hz;
 a.animate(true,i?len:0,[0,0],[len*dx*ppm,len*dy*ppm]);
 if(mode==='normal'){
  assert.equal(a.speed,3.15);
  // No short or long pose from rounding at cycle boundaries.
  assert.equal(Math.floor(a.phase*8),Math.floor(i*20/hz)%8);
 }
 const ph=Math.floor(a.phase*2),q=foot(a,d);
 const pos=[i*len*dx+(q.x+q.shiftX)*C*model.meters,(i*len*dy+(q.y+q.shiftY)*C*model.meters)/S];
 if(ph!==last||!ref){if(ref)ranges.push(drift);drift=0;ref=pos;last=ph}
 drift=Math.max(drift,Math.hypot(pos[0]-ref[0],pos[1]-ref[1]));
 }
 }
 const cm=100*ranges.reduce((x,y)=>x+y,0)/ranges.length;
 assert.ok(ranges.length>0);
 const limits={30:[23,24,14],60:[28,29,16],120:[31,32,19]};
 const limit=limits[hz][['axoloteu','axio','morrigan'].indexOf(key)];
 assert.ok(cm<(mode==="rehearse"?0.001:limit));
 console.log(key,mode,hz,'Hz',ranges.length,cm.toFixed(1),"cm");
 }
}
