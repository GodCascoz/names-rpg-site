import assert from 'node:assert/strict';
import {Walker,MotionClock} from '../../assets/ny-lab/v2/movement.js';
import {AvatarWalker} from '../../assets/ny-lab/v3/heading.js';
import {Avatar,models} from '../../assets/ny-lab/v3/avatar.js';
import {build,clues,height,screen,world,allowed} from '../../assets/ny-lab/v2/district.js';
build();
// Ground-space unit vectors in sprite order S, SW, W, NW, N, NE, E, SE.
const axes=[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]];
function expected(p,q){
 const [x,y]=world(p),[u,v]=world(q);
 const scores=axes.map(([a,b])=>((u-x)*a+(v-y)*b)/Math.hypot(a,b));
 return scores.indexOf(Math.max(...scores));
}
let steps=0,vertical=0,oldErrors=0,edgeSamples=0;
function same(a,b){
 assert.deepEqual(b.pos,a.pos);
 assert.deepEqual(screen(b.pos),screen(a.pos));
 assert.equal(b.travel,a.travel);
 assert.equal(b.moving,a.moving);
 assert.equal(b.route.length,a.route.length);
 // Preserve the baseline at the subpixel pavement seam near the Garden.
 assert.equal(allowed(b.pos),allowed(a.pos));
 if(!allowed(a.pos)){
  assert.ok(Math.abs(a.pos[0]-1246)<1&&Math.abs(a.pos[1]-758)<.2);
  edgeSamples++;
 }
}
for(const [key,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+key+'.js');
 const actor=new Avatar(atlas,model);
 for(const mode of ['walk','run','rehearse','fly']){
  if(mode==='run')actor.command('run');
  if(mode==='rehearse')actor.command('rehearse');
  if(mode==='fly'){actor.command('flight',{flight:true,ceiling:3.6});actor.advance(1,false)}
  const a=new Walker(),b=new AvatarWalker();
  a.speed=b.speed=actor.speed;
  for(const j of [2,1,0]){
   const target=clues[j].place;
   assert.ok(a.go(target)&&b.go(target));assert.deepEqual(a.route,b.route);
   for(let i=0;a.route.length;i++){
    assert.ok(i<3000);
    const p=b.pos;
    a.tick(1/60);b.tick(1/60);same(a,b);steps++;
    if(!b.moving)continue;
    const heading=expected(p,b.pos);
    assert.equal(b.direction,heading,key+' '+mode+' '+j+' '+i);
    if(height(p)!==height(b.pos))vertical++;
    else assert.equal(a.direction,b.direction);
    if(a.direction!==heading)oldErrors++;
    if(j===0)assert.equal(b.direction,2,'Jardim → Livraria must face west');
   }
   assert.deepEqual(b.pos,target);
  }
 }
}
assert.ok(vertical>0&&oldErrors>0);
console.log({steps,vertical,oldErrors,newErrors:0,edgeSamples});
// Real turns, no-input facing, and a collision with a lamp under slow paints.
const a=new Walker(),b=new AvatarWalker();
const ca=new MotionClock(a),cb=new MotionClock(b);
ca.reset(0);cb.reset(0);
let time=0;
for(const [dx,dy,dir] of [[1,0,6],[0,-1,4],[-1,0,2],[0,1,0],[0,0,0]]){
 time+=100;
 ca.advance(time,dx,dy);cb.advance(time,dx,dy);same(a,b);assert.equal(b.direction,dir);
}
a.pos=[1200,813];b.pos=a.pos.slice();
ca.advance(time+1000,1,0);cb.advance(time+1000,1,0);same(a,b);
assert.ok(allowed(b.pos)&&b.pos[0]<1273);
b.direction=3;b.tick(1/60);assert.equal(b.direction,3);
console.log('OK · curvas, orientação manual, colisão e relógio');
