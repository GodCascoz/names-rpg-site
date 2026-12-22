import * as T from 'three';
import {actions,tau} from './motion.js';
import {clamp} from './mesh.js';
export const cycles=[['idle','Respirar',4],...actions.slice(0,6),['lift','Decolar',2],actions[6],['land','Pousar',2],...actions.slice(7)];
export const bearings=['N','NE','L','SE','S','SO','O','NO'];
export const yaw=n=>(4-n)*Math.PI/4;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const ease=(v,l,r)=>smooth((v-l)/(r-l));
export function animate(m,key,u,time,dt,{talk=false,blinking=true,wind=.3,reset=false}={}){
 const {nodes:n,pivot,cfg,base,bones,hipY}=m;
 const t=tau*u,s=Math.sin(t),c=Math.cos(t),breath=Math.sin(time*2.3);
 const active=ease(u,0,.19)*(1-ease(u,.78,1));
 const gait=key==='walk'||key==='run',run=key==='run',sit=key==='sit',lie=key==='lie',lotus=key==='lotus'||key==='float';
 const airborne=key==='land'?1-u:u;
 const flight=key==='fly'?1:['lift','land'].includes(key)?ease(airborne,.16,.94):0;
 const crouch=['lift','land'].includes(key)?Math.sin(Math.PI*clamp(airborne/.36)):0;
 const burst=key==='burst'?ease(u,.48,.59)*(1-ease(u,.825,.99)):0;
 const stride=gait?(run?1:.54):0;
 for(const b of bones)b.rotation.set(0,0,0);
 n.pelvis.position.copy(base[0]);
 n.spine.rotation.x=.017*breath+(run?.19:gait?.05:0)+.21*crouch;
 n.spine.rotation.y=gait?-.075*c:key==='wave'?.1*active:0;
 n.spine.rotation.z=gait?.025*s:key==='surprise'?.048*active:0;
 n.head.rotation.y=-n.spine.rotation.y*.72+.034*Math.sin(time*1.3);
 n.head.rotation.x=-.014*breath-.58*flight+(lotus?.14:0)-(run?.10:0)+(key==='burst'?.4*active-.63*burst:key==='surprise'?-.2*active:0);
 n.pelvis.rotation.x=lie?-Math.PI/2:flight*1.06;
 if(lie)n.head.rotation.x=.18;
 for(const sign of [-1,1]){
  const a=n['arm'+sign+'_0'],e=n['arm'+sign+'_1'],w=n['arm'+sign+'_2'];
  const l=n['leg'+sign+'_0'],k=n['leg'+sign+'_1'],f=n['leg'+sign+'_2'];
  const side=sign>0?1:0,phase=(u+side*.5)%1,angle=tau*phase;
  const swing=Math.cos(angle);
  let curl=-.09-.037*breath,abduct=.016*breath,pitch=0,fore=0,wrist=0,twist=0;
  if(gait){
   pitch=(run?.62:.37)*Math.cos(angle+.18)+(run?.28:.06);
   curl=-(run?1.1:.24)-(run?.18:.08)*Math.sin(angle+.3);
   abduct=-.085;twist=-.15;
  }else if(flight||crouch){
   pitch=flight*(side?-1.72:.24)+.34*crouch;abduct=.27*flight+.19*crouch;
   curl=-.1-.23*flight+.055*s;wrist=.08*s;
  }else if(sit){pitch=-.21;curl=-1.26;abduct=-.05;fore=-.24}
  else if(lie){abduct=.08;curl=-.19}
  else if(lotus){pitch=-.36;abduct=.36;curl=-1.31;fore=-.64;twist=-1.36}
  else if(key==='wave'&&side){
   pitch=-.5*active;abduct=1.03*active;fore=(1.39+.26*Math.sin(3*t))*active;
   curl=-.25*active;wrist=.41*Math.sin(3*t+.64)*active;twist=.57*active;
  }else if(key==='surprise'){
   pitch=-.9*active;abduct=.31*active;curl=-1.75*active;fore=.25*active;wrist=.2*active;
  }else if(key==='guard'){
   pitch=-(.84+.16*side)*active;abduct=.03*active;
   curl=-1.71*active;fore=-1.18*active;twist=-.45*active;wrist=-.22*active;
  }else if(key==='mind'||key==='burst'){
   const hold=active*(1-burst);
   pitch=-1.06*hold;abduct=.78*hold+1.44*burst;
   curl=-2.00*hold-.082*burst;fore=-.46*hold;wrist=.4*hold;
   if(key==='burst')n.head.rotation.z=.071*hold*Math.sin(t*9);
  }else if(key==='spark'){
   const push=ease(u,.39,.6);
   pitch=(-.56-1.02*push)*active;curl=-1.21*active*(1-push);
   abduct=(-.23+.21*push)*active;fore=-.36*active;wrist=.36*active;
  }else if(key==='spell'){
   pitch=-(.87+.44*Math.sin(t*2+sign))*active;curl=(-.91+.24*Math.cos(t*2))*active;
   abduct=(.25+.43*Math.cos(t*2+sign))*active;fore=-.48*active;twist=1.03*Math.sin(2*t)*active;wrist=.48*s*active;
  }else if(key==='portal'){
   pitch=-(1.22+.68*s)*active;abduct=(.51-.62*c)*active;
   curl=-.47*active;fore=.13*s;twist=.87*s*active;wrist=.51*c*active;
  }
  a.rotation.set(pitch,sign*twist*.32,sign*abduct,'ZXY');e.rotation.set(curl,sign*twist,sign*fore,'XZY');w.rotation.z=sign*wrist;
  if(l){
   if(gait){
    const drive=run?.88:.46;
    const flex=Math.max(0,Math.sin((phase-.42)*Math.PI/.58))**2;
    l.rotation.x=-drive*swing-(run?.35:.16)*flex;
    k.rotation.x=(run?.2:.075)+(run?1.34:.65)*flex;
    f.rotation.x=-(l.rotation.x+k.rotation.x)*(1-flex*.67)+.16*flex;
   }else if(sit){l.rotation.x=-1.56;k.rotation.x=1.55;f.rotation.x=.01}
   else if(lotus){
    // Orient the femur and then solve the tibia relative to it. An offset in
    // depth separates the two ankles when they cross in front of the hips.
    const align=(rest,x,y,z)=>new T.Quaternion().setFromUnitVectors(rest.clone().normalize(),new T.Vector3(x,y,z).normalize());
    l.quaternion.copy(align(k.position,sign*.74,-.38,.67));
    const shin=align(f.position,-sign*.98,side?-.02:-.17,side?.42:.21);
    k.quaternion.copy(l.quaternion).invert().multiply(shin);
    f.quaternion.setFromAxisAngle(new T.Vector3(0,0,1),-sign*.27);
   }else if(flight||crouch){
    l.rotation.x=flight*(-.2+sign*.19+.044*s)-.48*crouch;
    k.rotation.x=flight*(side?.24:.46)+.98*crouch;f.rotation.x=flight*.56-.5*crouch;
   }
  }
 }
 const floating=key==='float'?65+13*s:0;
 m.append.update(n,time,flight,stride,wind,dt,reset);
 if(sit||lotus){
  for(const a of m.append.chain){
   const b=n[a.name];
   if(a.group==='cloth'){
    if(a.i===0)b.rotation.x+=cfg.cape[0]<150?(lotus?.55:.31):(lotus?.87:.47);
    if(a.i===1)b.rotation.x+=.25;
   }
   if(a.group==='tail'&&a.i===0)b.rotation.x+=lotus?.61:.36;
   if(a.group==='wing'&&cfg.wing==='harpia'&&a.i===0)b.rotation.z+=a.s*(lotus?.82:.48);
  }
 }
 pivot.position.y=0;pivot.updateMatrixWorld(true);
 let lowest=1e5;
 // Evaluate the sole in the avatar's own coordinate system so display scale
 // can never feed back into the skeleton or change the contact plane.
 const inv=new T.Matrix4().copy(pivot.matrixWorld).invert();
 for(const sign of [-1,1]){
  const f=m.joints['leg'+sign];
  if(f)for(const z of [-8,29]){
   const q=new T.Vector3(0,-39,z).applyMatrix4(f.matrixWorld).applyMatrix4(inv);
   lowest=Math.min(lowest,q.y);
  }
 }
 if(!cfg.legs)lowest=-6;
 let level=-lowest;
 if(gait)level+=run?13*(1-Math.cos(t*2))*.5:1;
 if(lotus)level=(cfg.legs?-(493-hipY)+71:5)+floating+1.2*s;
 if(lie)level=-(493-hipY)+(cfg.id==='axio'?96:58);
 if(flight)level=level*(1-flight)+flight*(68+11*breath);
 pivot.position.y=level;
 pivot.updateMatrixWorld(true);
 const opening=talk?clamp(.53+.36*Math.sin(time*16)+.26*Math.sin(time*23)):key==='surprise'?active*.85:burst*.86;
 const blink=blinking?clamp(1-Math.abs((time+1.8)%3.68-.12)/.11):0;
 m.expression(blink,opening);
 return {flight,level,lowest,active,burst,opening,blink,lie,sit,lotus};
}
