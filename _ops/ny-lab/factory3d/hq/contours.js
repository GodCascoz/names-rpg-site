// Units are 1/500 of the source figure. Horizontal coordinates are relative
// to the centre of the profile crop. These landmarks exclude capes and tails.
const anchors={
 // face, upper arm, elbow, hand, hip, knee, ankle
 verbena:[14,6,9,19,9,11,6],noctis:[16,6,8,28,18,15,1],
 apostelwein:[3,-3,-2,4,0,-6,-13],promethea:[6,-9,-4,4,4,-7,-14],
 wanda:[77,66,69,75,70,66,64],hartemys:[6,-2,1,18,10,6,2],
 supernova:[10,-6,-4,10,1,-5,-16],nexus:[-1,-15,-14,2,0,-6,-17],
 nebula:[22,13,26,40,15,12,0],bee:[15,14,20,33,25,15,10],
 ravage:[0,-13,-10,20,0,-9,-19],humana:[-1,-10,-7,7,0,-6,-15],
 rubra:[18,11,1,6,22,10,-3],axio:[30,4,3,10,22,20,10],
 refrato:[0,-17,-15,9,-3,-7,-21],madona:[24,20,21,27,23,22,12]
};
// y, transverse radius, posterior contour, anterior contour. The horns,
// antennae and gills have their own volume independent of the skull.
const head={
 humana:[24,4,-4,4,29,24,-22,25,47,34,-39,37,68,37,-41,39,79,31,-38,37,91,24,-32,41,105,17,-24,33,112,10,-19,27],
 bee:[22,5,-6,6,31,21,-26,17,46,32,-34,34,66,37,-36,37,79,31,-32,36,86,21,-21,38,97,14,-15,29,104,9,-13,18],
 nebula:[7,7,-8,6,18,33,-32,25,36,34,-42,32,53,28,-32,29,68,18,-23,23,75,11,-16,21,87,8,-10,12],
 refrato:[18,3,-5,5,21,14,-19,17,28,23,-27,25,40,26,-32,30,51,25,-31,28,59,23,-30,31,65,21,-25,31,71,18,-22,26,79,13,-16,25,83,9,-13,21,88,8,-13,9],
 madona:[43,5,-7,7,49,19,-22,18,57,31,-34,25,70,37,-39,34,78,39,-37,36,84,37,-35,38,92,29,-31,35,101,21,-28,31,107,14,-22,28,112,10,-14,14],
 axio:[61,4,-5,5,65,23,-20,25,73,40,-37,39,85,52,-49,51,100,57,-57,57,117,57,-55,62,130,52,-46,58,144,37,-33,37,149,23,-25,26,153,10,-9,12]
};
const profile={
 // Coordinates in the local sagittal plane, without the arm.
 refrato:[78,-17,17,94,-28,20,109,-44,28,125,-42,34,145,-38,35,155,-35,43,178,-31,42,191,-29,34,202,-34,38,215,-31,31,230,-35,33,246,-29,25,257,-9,10],
 madona:[97,-13,12,110,-16,15,122,-21,20,131,-20,29,144,-21,40,151,-20,41,164,-16,29,182,-15,24,198,-20,24,217,-26,25,238,-10,15],
 axio:[148,-20,19,161,-33,21,181,-39,32,200,-41,43,225,-36,40,251,-37,39,267,-39,43,282,-40,38,301,-36,28,315,-11,10]
};
export function curve(a,y,stride=2,key=1){
 let i=0;
 while(i+stride<a.length&&a[i+stride]<y)i+=stride;
 if(y<=a[0])return a[key];
 if(i+stride>=a.length)return a[i+key];
 const b=i+stride,p=Math.max(0,i-stride),n=Math.min(a.length-stride,b+stride);
 const h=a[b]-a[i],t=(y-a[i])/h;
 const slope=(l,r)=>(a[r+key]-a[l+key])/(a[r]-a[l]);
 const m=v=>Math.sign(v)===Math.sign(slope(i,b))?Math.sign(v)*Math.min(Math.abs(v),2*Math.abs(slope(i,b))):0;
 return a[i+key]+(a[b+key]-a[i+key])*t*t*(3-2*t)+h*t*(1-t)*((1-t)*m(slope(p,b))-t*m(slope(i,n)));
}
export function anatomy(id,cfg){
 const [face,shoulder,elbow,hand,hip,knee,ankle]=anchors[id],custom=head[id];
 const heavy=['noctis','nexus','refrato','ravage'].includes(id);
 const neck=cfg.body[0]+1;
 const trunk=profile[id]||[neck-8,-12,12,neck+12,-17,16,neck+28,-26,25,neck+51,-24,heavy?34:32,Math.min(187,neck+77),-21,23,190,-19,19,211,-24,23,228,-27,21,255,-9,11];
 function skull(y){
  const mid=face;
  if(custom)return [curve(custom,y,4,1),curve(custom,y,4,2),curve(custom,y,4,3),mid];
 }
 function torso(y,w){
  const k=id==='refrato'?.97:heavy?1.13:1;
  return cfg.veil?[-w*.59,w*.59]:[curve(trunk,y,3,1)*k,curve(trunk,y,3,2)*k];
 }
 function limb(key,y,r){
  if(key==='arm'){
   const a=cfg.arms,b=a.at(-3);
   const centre=curve([a[0],shoulder,a[0]+(b-a[0])*.47,elbow,b-37,hand-6,b,hand],y);
   const z=curve([a[0],-3,a[0]+(b-a[0])*.43,-6,b-40,9,b,15],y);
   if(id==='madona')return [z,curve([121,5,133,11,163,8,178,8,201,11,225,7,246,11,267,6],y),centre];
   return [z,Math.min(heavy?21:17,r*1.17),centre];
  }
  const ax=id==='axio', heel=ax?448:451;
  const foot=curve([heel,0,464,.31,475,.91,483,1,493,.97],y);
  const centre=curve([cfg.legs[0],hip,335,knee,408,ankle,heel,ankle],y);
  const z=curve([cfg.legs[0],-3,266,0,321,7,347,5,385,-5,422,-7,heel,-6],y);
  const size=heavy?1.17:ax?1.07:.91;
  const radius=Math.min(heavy?30:25,Math.max(4,r*1.27));
  const rz=y<heel?radius:radius*(1-foot)+size*35*foot;
  return [z+size*18*foot,rz,centre+size*17*foot];
 }
 return {skull,start:custom?.[0],end:custom?.at(-4),face,hip,torso,limb};
}
