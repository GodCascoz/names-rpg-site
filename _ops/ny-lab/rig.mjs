import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Avatar,models,loadModel} from '../../assets/ny-lab/v3/avatar.js';
import {pose,walkIndex,match} from '../../assets/ny-lab/v3/gait.js';
import {foot} from '../../assets/ny-lab/v3/support.js';
import frames from '../../assets/ny-lab/v3/stride-frames.js';
for(let i=0;i<=128;i++){
 const {hip,stance,passing}=pose(i/128,.198);
 for(const leg of [stance,passing]){
  assert.ok(Math.abs(Math.hypot(leg.kx,leg.ky-hip)-.24)<1e-9);
  assert.ok(Math.abs(Math.hypot(leg.x-leg.kx,leg.y-leg.ky)-.24)<1e-9);
 }
 if(i>0&&i<128)assert.ok(match[i].frame>=match[i-1].frame);
}
assert.deepEqual([...new Set(match.map(p=>p.frame))],[0,1,2,3,4]);
for(const [k,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+k+'.js');
 const a=new Avatar(atlas,model);
 const old=new Avatar(atlas,model,false);
 if(frames[k]){
  const webp=readFileSync(new URL('../../assets/ny-lab/v3/'+k+'-stride.webp',import.meta.url));
  assert.equal(webp.toString('ascii',12,16),'VP8X');
  const W=1+webp.readUIntLE(24,3),H=1+webp.readUIntLE(27,3);
  assert.equal(frames[k].length,8);
  for(const row of frames[k]){
   assert.equal(row.length,8);
   for(const [x,y,w,h] of row)assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=W&&y+h<=H);
  }
 }
 for(const state of ['walk','run']){
  a.state=state;a.moving=true;
  for(let d=0;d<8;d++){
   const indices=new Set();
   for(let i=0;i<256;i++){
    a.phase=i/256;
    indices.add(walkIndex(a));
    const q=foot(a,d);
    const [sheet,,,w,h,x,y]=a.frame(d);
    assert.ok(frames[k]?sheet===atlas.sheets:sheet<atlas.sheets);
    const left=216+199*(x/atlas.height+q.shiftX),top=266+199*(y/atlas.height+q.shiftY);
    assert.ok(left>=0&&top>=0&&left+w*199/atlas.height<=432&&top+h*199/atlas.height<=328);
   }
   assert.equal(indices.size,8);
  }
 }
 globalThis.Image=class {async decode(){if(this.src.href.endsWith('-stride.webp'))throw Error('offline')}};
 const fallback=await loadModel(k);
 assert.equal(fallback.images.length,atlas.sheets);
 assert.deepEqual(fallback.support,old.support);
 fallback.animate(true,.02);
 assert.ok(fallback.frame(0)[0]<atlas.sheets);
 console.log(k,'walk/run, 8 directions, bounds, fallback OK');
}
