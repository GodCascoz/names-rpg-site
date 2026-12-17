// Synthetic paint schedules. Movement must depend on foreground time, not on the number of paints.
import assert from 'node:assert/strict';
import {Walker,MotionClock} from '../../assets/ny-lab/v2/movement.js';
import {clues,allowed,dist,spawn,build} from '../../assets/ny-lab/v2/district.js';
build();
function run(intervals,legacy=false){
 const actor=new Walker(),clock=new MotionClock(actor);
 let seconds=[];
 for(const {place} of clues){
  assert.ok(actor.go(place));
  clock.reset(0);
  let ms=0,acc=0,i=0;
  while(actor.route.length){
   const step=intervals[i++%intervals.length];
   ms+=step;
   if(legacy){
    acc+=Math.min(.15,step/1000);
    while(acc>=1/60){actor.tick(1/60);acc-=1/60}
   }else clock.advance(ms);
   assert.ok(allowed(actor.pos));assert.ok(ms<60000);
  }
  assert.ok(dist(place,actor.pos)<1e-6);
  seconds.push(ms/1000);
 }
 return seconds;
}
const reference=run([1000/60]);
for(const pattern of [[1000/120],[1000/30],[250],[1000],[16,20,780,61,17,400]]){
 const result=run(pattern);
 for(let i=0;i<3;i++)
  assert.ok(Math.abs(result[i]-reference[i])<=Math.max(...pattern)/1000+1/60);
 console.log('ms',pattern,'seconds',result.map(x=>+x.toFixed(2)));
}
console.log('Legacy 1 Hz',run([1000],true));
const actor=new Walker(),clock=new MotionClock(actor);
clock.reset(0);clock.advance(1500,1,0);
assert.ok(Math.abs(dist(spawn,actor.pos)-1.5*actor.speed)<.001);
actor.go(clues[1].place);
const paused=actor.pos.slice();
clock.reset();clock.reset(90000);clock.advance(90000);
assert.deepEqual(actor.pos,paused);
clock.advance(90250);
assert.ok(dist(actor.pos,paused)<1);
const blocked=new Walker();
blocked.pos=[1200,813];
const timer=new MotionClock(blocked);
timer.reset(0);timer.advance(1000,1,0);
assert.ok(allowed(blocked.pos)&&blocked.pos[0]<1273,'poste atravessado');
console.log('OK · pausa, retomada, teclado e colisão');
