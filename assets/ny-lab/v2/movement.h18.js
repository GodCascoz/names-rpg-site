import {clear,dist,path,spawn,screen,S,ppm} from './district.h18.js?rev=84d0e7d';
export class Walker {
 constructor(){this.pos=spawn.slice();this.route=[];this.direction=0;this.speed=3.15;this.travel=0}
 go(p){
  const route=path(this.pos,p);
  if(!route)return false;
  this.route=route;
  return true;
 }
 tick(dt,dx=0,dy=0){
  let left=dt*this.speed;
  const p=this.pos;
  if(dx||dy){
   this.route=[];
   const len=Math.hypot(dx,dy/S);
   const q=[p[0]+ppm*left*dx/len,p[1]+ppm*left*dy/len];
   const candidate=[q,[q[0],p[1]],[p[0],q[1]]].find(v=>dist(p,v)>0&&clear(p,v));
   if(candidate)this.pos=candidate;
  }else while(this.route.length&&left>0){
   const a=this.pos,b=this.route[0],d=dist(a,b);
   if(d<=left){this.pos=this.route.shift();left-=d}
   else {this.pos=a.map((n,i)=>n+(b[i]-n)*left/d);break}
  }
  if(this.pos===p){this.moving=false;return}
  const a=screen(p),b=screen(this.pos);
  this.moving=dist(p,this.pos)>1e-6;
  if(this.moving){
   this.direction=(Math.round(Math.atan2(a[0]-b[0],(b[1]-a[1])/S)*4/Math.PI)+8)%8;
   this.travel+=dt;
  }
 }
}

// Advance the same 60 Hz simulation even when the browser skips a paint.
// Short substeps retain collision checks. Idle time and hidden tabs do not accrue.
export class MotionClock {
 constructor(walker){this.walker=walker;this.reset()}
 reset(now){this.last=now;this.fraction=0}
 advance(now,dx=0,dy=0){
  const actor=this.walker;
  if(this.last===undefined || (!dx&&!dy&&!actor.route.length)){
   this.reset(now);
   actor.moving=false;
   return;
  }
  const elapsed=Math.max(0,now-this.last);
  this.last=now;
  const due=this.fraction+elapsed*60/1000;
  const steps=Math.floor(due+1e-8);
  this.fraction=due-steps;
  // A very long foreground stall must not replay unbounded keyboard input.
  // A route has a finite end; never truncate its elapsed travel time.
  const count=dx||dy?Math.min(steps,120):steps;
  for(let i=0;i<count;i++){
   actor.tick(1/60,dx,dy);
   if(!actor.route.length&&(!actor.moving||(!dx&&!dy)))break;
  }
 }
}
