import assert from 'node:assert/strict';
import {Walker} from '../../assets/ny-lab/v2/movement.js';
import {ppm,S,C,project,world,screen,clear,pick,dist,kind,height,allowed,spawn,clues,solids,build,cells,path} from '../../assets/ny-lab/v2/district.js';
build();
for(const p of [spawn,...clues.map(c=>c.place),[920,690],[1120,870]]){
 const xy=pick(screen(p));assert.ok(dist(xy,p)<.01,'projection '+p);
 assert.ok(Math.abs(project(world(p))[1]-project(world(p,1.8))[1]-1.8*ppm*C)<1e-6);
}
for(const [x,y] of solids)assert.ok(!allowed([x,y]));
assert.ok(!allowed([960,535])&&!allowed([18,550]));
assert.ok(!clear([1250,810],[1315,810]));
assert.ok(!allowed([855,665]));
assert.equal(kind([945,655]),'Patamar');
const pts=[[495,410],[525,570],...clues.map(c=>c.place),[192,858],[1320,813],spawn];
for(const a of pts)for(const b of pts){
 const route=path(a,b);
 assert.ok(route,'no path '+a+' to '+b);
 let pos=a;
 for(const q of route){assert.ok(clear(pos,q),'collision '+pos+' to '+q);pos=q}
 assert.ok(dist(pos,b)<.01);
}
for(let fps of [30,60,120]){
 const guy=new Walker();let acc=0;
 guy.go([1000,825]);
 for(let n=0;n<fps;n++){acc+=1/fps;while(acc>=1/60){guy.tick(1/60);acc-=1/60}}
 assert.ok(Math.abs(dist(spawn,guy.pos)-guy.speed)<.001);
}
const guy=new Walker();
for(const c of clues){
 assert.ok(guy.go(c.place));
 for(let i=0;i<1000&&guy.route.length;i++){
  guy.tick(1/60);
  assert.ok(allowed(guy.pos),'step '+guy.pos);
 }
 assert.ok(dist(guy.pos,c.place)<.01);
}
assert.ok(Math.abs(height(guy.pos)-1.57)<.01);
console.log('OK',cells.size,'nodes',pts.length**2,'routes');
