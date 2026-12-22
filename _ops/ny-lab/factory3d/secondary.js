import * as T from 'three';

// Damped angular chains. Integrate at a fixed time step, then sample a
// periodic motion so the same secondary response travels with the GLB.
export function simulate({wind=55,hair=true,cloth=true}={},motion=1){
 const frames=120,dt=1/120,period=6,cycles=5,output=[];
 const locks=Array.from({length:3},()=>[0,0]),train=Array.from({length:4},()=>[0,0]);
 function spring(chain,input,stiffness,damping,limit,load){
  for(let i=0;i<chain.length;i++){
   const [a,v]=chain[i];
   const target=input*(.68+i*.08)+load*(i+1);
   let speed=v+dt*((target-a)*stiffness-damping*v);
   const angle=T.MathUtils.clamp(a+speed*dt,-limit,limit);
   if(Math.abs(angle)===limit)speed=0;
   chain[i]=[angle,speed];input=angle;
  }
 }
 for(let n=0;n<period/dt*cycles;n++){
  const t=n*dt*Math.PI*2/period;
  const air=wind/100*(Math.sin(t*2)+.32*Math.sin(5*t+.8));
  const torso=.115*motion*Math.sin(t),head=.29*motion*Math.sin(2*t);
  const lift=.5-.5*Math.cos(t*2);
  spring(locks,hair?(.19*air+.30*head+.12*torso):0,68,9,.18,hair?.005*air:0);
  spring(train,cloth?(.127*air-.44*torso):0,24,6.2,.105,cloth?.004*air:0);
  if(n<(cycles-1)*period/dt||n%6)continue;
  const angles={Coluna:[.013*Math.sin(t*2),torso,0],Cabeca:[.044*Math.sin(t),head,0]};
  for(const [s,k] of [['D',-1],['E',1]]){
   const a=motion*(k===1?lift:1-lift);
   angles['Braco_'+s]=[-.22*a,0,k*(.035+.36*a)];
   angles['Cotovelo_'+s]=[-.77*a,0,.14*k*a];
   angles['Mao_'+s]=[-.10*a,.23*k*a,.14*k*a];
   const step=.5*motion*Math.max(0,-k*Math.sin(t))**2;
   angles['Coxa_'+s]=[-.58*step,0,0];
   angles['Joelho_'+s]=[.91*step,0,0];
   angles['Tornozelo_'+s]=[-.33*step,0,0];
  }
  locks.forEach(([a],i)=>angles['Cacho_'+i]=[hair?.018*Math.abs(a)*6:0,a*.34-(i===0?.66*head:0),a]);
  train.forEach(([a],i)=>angles['Manto_'+i]=[cloth?.022*(.65+wind/100*Math.sin(t*2-i*.56)):0,a*.43,a]);
  output.push(angles);
 }
 if(output.length!==frames)throw Error('Amostragem inválida');
 return [...output,output[0]];
}
export function dynamics(options){
 const keys=simulate(options);
 return new T.AnimationClip('Ensaio_Wanda',6,Object.keys(keys[0]).map(name=>{
  const values=keys.flatMap(k=>new T.Quaternion().setFromEuler(new T.Euler(...k[name])).toArray());
  return new T.QuaternionKeyframeTrack(name+'.quaternion',keys.map((_,i)=>i/20),values);
 }));
}
