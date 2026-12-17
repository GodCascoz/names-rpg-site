import assert from 'node:assert/strict';
import {Avatar,models} from '../../assets/ny-lab/v3/avatar.js';
import {foot,seatPose} from '../../assets/ny-lab/v3/support.js';
import {C,S,ppm} from '../../assets/ny-lab/v2/district.js';

for(const [key,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+key+'.js');
 let worst=0,peak=0,samples=0;
 for(let d=0;d<8;d++){
  const a=new Avatar(atlas,model);
  assert.equal(a.speed,3.15);
  assert.equal(seatPose(a,d),null);
  assert.ok(!a.command('sit',{floor:false}));
  assert.ok(a.command('sit'));
  assert.equal(seatPose(a,d).alpha,0);
  a.advance(1,false);
  const seat=seatPose(a,d);
  assert.equal(seat.alpha,1);assert.ok(seat.y-seat.height<0);
  assert.ok(a.command('aura'));assert.deepEqual(seatPose(a,d),seat);
  a.advance(0,true);assert.equal(a.pose,'stand_up');
  a.advance(1,true);assert.equal(seatPose(a,d),null);
  assert.ok(a.command('rehearse'));assert.ok(a.speed>0&&a.speed<3.15);
  // Compare projected ground positions of each planted sole throughout both
  // half-cycles. Exercise axis-aligned and off-axis headings at two rates.
  for(const angle of [d*Math.PI/4,d*Math.PI/4+.26])for(const hz of [30,60]){
   a.animate(false,0);
   const delta=a.speed/hz,dx=-Math.sin(angle)*ppm*delta,dy=Math.cos(angle)*S*ppm*delta;
   const size=model.meters*C*ppm;
   let ref=null,last=-1;
   for(let i=1;i<=hz*2/3;i++){
    a.animate(true,delta,[0,0],[dx,dy]);
    const q=foot(a,d),stance=Math.floor(a.phase*2);
    const x=i*dx+size*(q.x+q.shiftX),y=i*dy+size*(q.y+q.shiftY);
    if(last!==stance){ref=[x,y];last=stance}
    worst=Math.max(worst,Math.hypot(x-ref[0],y-ref[1]));
    peak=Math.max(peak,Math.hypot(q.shiftX,q.shiftY));
    const [,,,w,h,ox,oy]=a.frame(d);
    const left=216+199*(ox/atlas.height+q.shiftX),top=266+199*(oy/atlas.height+q.shiftY);
    assert.ok(left>=0&&top>=0&&left+w*199/atlas.height<=432&&top+h*199/atlas.height<=328);
    samples++;
   }
  }
  a.command('run');assert.equal(a.speed,5.1);assert.equal(a.rehearsal,false);
  a.command('rehearse');assert.equal(a.running,false);
  a.command('flight',{flight:true,ceiling:3.6});a.advance(1,false);
  assert.equal(a.speed,4.5);assert.equal(seatPose(a,d),null);
 }
 assert.ok(worst<1e-7);assert.ok(peak<.09);
 console.log(key,samples,'samples, max anchor drift (px)',worst,'max offset (%)',(peak*100).toFixed(2));
}
