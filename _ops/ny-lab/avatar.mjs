import assert from 'node:assert/strict';
import {Avatar,models,directions} from '../../assets/ny-lab/v3/avatar.js';
import {readFileSync} from 'node:fs';
import {height,world,project,screen,C,ppm,spawn} from '../../assets/ny-lab/v2/district.js';
for(const [key,model] of Object.entries(models)){
 const {default:atlas}=await import('../../assets/ny-lab/v3/'+key+'.js');
 const sizes=Array.from({length:atlas.sheets},(_,i)=>{
  const b=readFileSync(new URL('../../assets/ny-lab/v3/'+key+'-'+i+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',12,16),'VP8X');
  return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
 });
 let count=0;
 for (const [fps,seq] of Object.values(atlas.clips)){
  assert.equal(seq.length,8);assert.ok(fps>0);
  for(const frames of seq){
   assert.equal(frames.length,seq[0].length);
   for(const [i,x,y,w,h,dx,dy] of frames){
    const [W,H]=sizes[i];
    assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=W&&y+h<=H&&Number.isFinite(dx+dy));
    count++;
   }
  }
 }
 assert.equal(count,656);
 for(const d of directions.keys()){
  const a=new Avatar(atlas,model),test=(state,move=false,dt=1)=>{
   a.advance(dt,move);a.animate(move,.12);
   assert.equal(a.state,state);assert.ok(a.frame(d));
  };
  test('idle');test('walk',true);a.command('run');test('run',true);
  for(const name of ['wave','hero','cast','surprise']){
   assert.ok(a.command(name));test('idle',false,.2);assert.equal(a.action,name);test('idle',false,2);assert.equal(a.action,null);
  }
  assert.ok(!a.command('flight'));
  const grant={flight:true,ceiling:3.6};
  assert.ok(!a.command('flight',{...grant,ceiling:1}));
  for(const [name,up] of [['sit','stand_up'],['lie','get_up']]){
   assert.ok(a.command(name));test(name,false,.1);assert.equal(a.speed,0);
   test(name+'_idle');assert.ok(!a.command('flight',grant));a.command('aura');
   assert.equal(a.aura,name==='sit');test(up,true,.05);test('idle');
  }
  assert.ok(a.command('flight',grant));test('takeoff',false,.3);
  assert.ok(a.z>0&&a.z<1.8);test('hover');assert.equal(a.z,1.8);
  const [x,y]=screen(spawn),[u,v]=project(world(spawn,height(spawn)+a.z));
  assert.equal(u,x);assert.ok(Math.abs(y-v-1.8*ppm*C)<1e-6);
  assert.ok(!a.command('sit'));assert.ok(!a.command('lie'));
  assert.ok(a.command('cast'));test('fly',true,.3);assert.equal(a.action,'cast');
  assert.ok(!a.command('flight',{floor:false}));assert.equal(a.z,1.8);
  assert.ok(a.command('flight'));test('land',false,.1);test('idle');assert.equal(a.z,0);
 }
 console.log(key,count,'quadros, 8 direções, FSM, Z OK');
}
