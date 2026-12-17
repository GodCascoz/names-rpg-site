export const models={
 axoloteu:{name:'Axoloteu',meters:1.20,color:'#78f5ea'},
 axio:{name:'Dr. Axio',meters:1.20,color:'#8abfff'},
 morrigan:{name:'Morrigan',meters:1.65,color:'#ffca69'}
};
export const directions=['S','SO','O','NO','N','NE','L','SE'];
export const labels={idle:'Parado',walk:'Andar',run:'Correr',sit:'Sentar',sit_idle:'Sentado',stand_up:'Levantar',
 lie:'Deitar',lie_idle:'Deitado',get_up:'Levantar',takeoff:'Decolar',hover:'Pairar',fly:'Voar',land:'Pousar',
 wave:'Acenar',cast:'Conjurar',hero:'Pose heroica',surprise:'Surpresa'};
const next={sit:'sit_idle',lie:'lie_idle',get_up:'idle',stand_up:'idle',takeoff:'hover',land:'idle'};
const up={sit_idle:'stand_up',lie_idle:'get_up'};
const duration={wave:8/9,cast:1.4,surprise:1,hero:2};
export class Avatar {
 constructor(atlas,model){
  this.atlas=atlas;this.model=model;
  this.pose='idle';this.state='idle';this.action=null;
  this.aura=false;this.running=false;this.z=0;this.time=0;this.phase=0;
  this.actTime=0;this.moving=false;
 }
 get ready(){return this.pose==='idle'||this.pose==='hover'}
 get speed(){return !this.ready?0:this.pose==='hover'?4.5:this.running?5.1:3.15}
 get busy(){return !!(next[this.pose]||this.action)}
 transition(pose){this.pose=pose;this.time=0;this.action=null}
 command(name,{floor=true,flight=false,ceiling=0}={}){
  if(name==='aura'){this.aura=!this.aura;return true}
  if(name==='run'){this.running=!this.running;return true}
  if(next[this.pose])return false;
  if(name==='rise'&&up[this.pose])this.transition(up[this.pose]);
  else if(name==='flight'&&this.pose==='hover'&&floor)this.transition('land');
  else if(name==='flight'&&this.pose==='idle'&&flight&&floor&&ceiling>this.model.meters){
   this.lift=Math.min(1.8,ceiling-this.model.meters);
   this.transition('takeoff');
  }else if((name==='sit'||name==='lie')&&floor&&this.pose==='idle')this.transition(name);
  else if(duration[name]&&(this.pose==='idle'||(name==='cast'&&this.pose==='hover'))){
   this.action=name;this.actTime=0;
  }else return false;
  return true;
 }
 advance(dt,wantsMove){
  this.time+=dt;this.actTime+=dt;
  if(this.actTime>=duration[this.action])this.action=null;
  if(next[this.pose]){
   const [fps,seq]=this.atlas.clips[this.pose];
   const t=Math.min(1,this.time*fps/seq[0].length);
   if(this.pose==='takeoff'||this.pose==='land'){
    const ease=t*t*(3-2*t);
    this.z=this.lift*(this.pose==='land'?1-ease:ease);
   }
   if(t===1)this.transition(next[this.pose]);
  }
  if(wantsMove){
   if(up[this.pose])this.transition(up[this.pose]);
   if(this.action!=='cast')this.action=null;
  }
 }
 animate(moving,distance){
  this.moving=moving&&this.ready;
  this.state=this.moving?(this.pose==='hover'?'fly':this.running?'run':'walk'):this.pose;
  if(this.moving)this.phase=(this.phase+distance/(2*this.model.meters*this.atlas.stride))%1;
  else this.phase=0;
 }
 frame(direction){
  const ground=this.pose==='idle'&&!this.moving;
  let clip=this.state==='run'?'walk':this.state;
  if(ground&&['wave','cast','surprise'].includes(this.action))clip='wave';
  if(ground&&this.action==='hero')clip='takeoff';
  const [fps,seq]=this.atlas.clips[clip],frames=seq[direction];
  let i=Math.floor(this.time*fps)%frames.length;
  if(this.moving)i=Math.floor(this.phase*frames.length);
  else if(ground&&this.action){
   const t=this.actTime/duration[this.action];
   i=this.action==='wave'?Math.floor(t*frames.length):
    Math.round(Math.min(1,5*t,5*(1-t))*(this.action==='hero'?2:4));
  }
  return frames[i];
 }
}

export async function loadModel(key){
 if(!Object.hasOwn(models,key))throw Error('Avatar inválido');
 const {default:atlas}=await import('./'+key+'.js');
 const images=await Promise.all(Array.from({length:atlas.sheets},async (_,i)=>{
  const img=new Image();
  img.src=new URL(key+'-'+i+'.webp',import.meta.url);
  await img.decode();
  return img;
 }));
 const avatar=new Avatar(atlas,models[key]);
 avatar.images=images;
 return avatar;
}
