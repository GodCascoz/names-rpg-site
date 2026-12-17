import {S} from '../v2/district.js';
// Sagittal two-link IK. Coordinates and lengths are fractions of standing height.
// Morrigan has a painted pose library but no editable mesh. Match both knees
// and ankles to a native pose instead of pulling the hem along with a boot.
export function leg(x,y,hip){
 const thigh=.24,shin=.24;
 const down=hip-y,r=Math.hypot(x,down);
 if(r>thigh+shin||r<=0)throw RangeError('Unreachable ankle');
 const along=(thigh*thigh-shin*shin+r*r)/(2*r);
 const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along));
 return {x,y,kx:(x*along+down*bend)/r,ky:hip-(down*along-x*bend)/r};
}
export function pose(t,reach){
 const swing=Math.sin(Math.PI*t);
 const hip=.465+.025*swing*swing;
 const stance=leg(reach*(1-2*t),.05,hip);
 const passing=leg(-reach*Math.cos(Math.PI*t),.05+.085*swing,hip);
 return {hip,stance,passing};
}
function error(a,b){
 return (a.x-b.x)**2+(a.y-b.y)**2+(a.kx-b.kx)**2+(a.ky-b.ky)**2;
}
// Eight walk frames comprise two symmetric support intervals. The last
// sample is also the next heel strike, with the other leg now in front.
const library=Array.from({length:5},(_,i)=>pose(i/4,23.5/150));
export const match=Array.from({length:128},(_,i)=>{
 const target=pose(i/128,.198);
 let min=Infinity,frame=0;
 for(const [j,p] of library.entries()){
  const cost=error(p.stance,target.stance)+.45*error(p.passing,target.passing);
  if(cost<min){min=cost;frame=j}
 }
 return {frame,drop:library[frame].hip-target.hip};
});
export function walkIndex(actor){
 const u=actor.phase*8;
 return actor.model.key==='morrigan'&&!actor.rehearsal
  ?((u>=4?4:0)+match[Math.floor(u%4*32)].frame)%8:Math.floor(u);
}

// Full 3D pilot and illustrated Fusion use their own baked hip / knee solvers.
// Reproject the very same planted ankles used by bake_stride.py.
export function rigSupport(key){
 const pilot=key==='axoloteu',scale=150/(pilot?110:256);
 const step=(pilot?12:27)*scale;
 const contacts=Array.from({length:8},(_,d)=>{
  const a=d*Math.PI/4,s=Math.sin(a),c=Math.cos(a);
  return Array.from({length:8},(_,i)=>{
   const side=(i<4?1:-1)*((!pilot&&d>0&&d<4)?-1:1);
   const lateral=(pilot?7.45:19)*side*scale;
   const toe=(pilot?2.45:5)*scale;
   const mx=c*lateral-s*toe,my=.5*(s*lateral+c*toe);
   const dx=-s*step,dy=.5*c*step;
   return {x:mx+(1.5-i%4)*dx,y:my+(1.5-i%4)*dy,mx,my,dx,dy:S*c*step};
  });
 });
 return {step,contacts};
}
