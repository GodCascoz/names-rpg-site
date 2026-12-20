import assert from 'node:assert/strict';
import {allowed,build,cells,clues,height,path,pick,screen,kind} from '../../assets/ny-lab/v2/district.js';
import {alignGardenPavement} from '../../assets/ny-lab/v3/garden.js';
const original=await import('../../assets/ny-lab/v2/district.js?baseline');
const from=clues[1].place,to=clues[0].place;
original.build();
const baseline=original.path(from,to);
alignGardenPavement();
alignGardenPavement();
build();
assert.deepEqual([...cells],[...original.cells]);
assert.deepEqual(path(from,to),baseline);
const [end]=baseline;
let fixed=0;
for(let n=0;n<=18000;n++){
 const p=from.map((x,i)=>x+(end[i]-x)*n/18000);
 assert.ok(allowed(p));
 if(!original.allowed(p)){
  fixed++;
  assert.equal(kind(p),'Calçada');
  assert.equal(height(p),.13);
  const q=pick(screen(p));
  assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-9);
 }
}
assert.ok(fixed>0);
for(const p of [[1246,757.7],[1246,756],[1273,813]])assert.ok(!allowed(p));
for(let x=1242;x<=1250;x+=.125)for(let y=757;y<=759;y+=.125){
 if(allowed([x,y])!==original.allowed([x,y])){
  assert.ok(x>1244.7&&x<1246.8&&y>=757.82&&y<758);
  assert.equal(height([x,y]),.13);
 }
}
console.log('OK',cells.size,'grid points unchanged, 18001 route samples, corrected',fixed);
