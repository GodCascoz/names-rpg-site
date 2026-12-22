import * as T from 'three';
import {canvas} from './core.js';
import {makeModel,clamp} from './mesh.js';
import {animate,yaw} from './kinetics.js';
import {material,applyForm,accents} from './effects.js';

export function createStudio(target,width=920){
 const c=target.getContext('2d'),layer=canvas(width,width*.8).getContext('2d',{willReadFrequently:true});
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
 renderer.setSize(width,width*.8,false);renderer.setClearColor(0,0);
 const scene=new T.Scene(),ortho=new T.OrthographicCamera(),persp=new T.PerspectiveCamera(26,1.25,1,8000);
 const fill=new T.AmbientLight(0xffffff),key=new T.DirectionalLight(0xfff7f1),rim=new T.DirectionalLight(0xb3d2ff);
 key.position.set(-3,6,6);rim.position.set(4,2,-5);scene.add(fill,key,rim);
 let model,lastCam;
 function resolution(next){
  const prev=width;if(prev===next)return prev;
  width=next;renderer.setSize(width,width*.8,false);
  layer.canvas.width=width;layer.canvas.height=width*.8;
  return prev;
 }
 function load(images,id){
  if(model){scene.remove(model.root);model.dispose()}
  model=makeModel(images,id);scene.add(model.root);return model;
 }
 function render({mode='hq',angle=0,key:action='idle',u=0,time=0,dt=.016,wind=.4,talk=false,blinking=true,form='base',mult=1,zoom=1,cm=175,pitch=7,reset=false,decor=true}={}){
  const ink=mode==='hq',cam=ink?ortho:persp;
  const size=clamp(mult,.12,2.8);
  model.root.rotation.y=angle;
  model.root.scale.setScalar(size*cm/175);
  const state=animate(model,action,u,time,dt,{talk,blinking,wind,reset});
  const factor=model.root.scale.x;
  const view=(state.lie?722:623+state.flight*(model.cfg.wing==='harpia'?195:91))/zoom*Math.max(1,factor/1.10);
  const targetY=state.lie?view*.29:(state.lotus&&model.cfg.legs)||state.sit?view*.33:view*.44;
  const inclination=(state.lie?Math.max(pitch,29):pitch)*Math.PI/180;
  const z=ink?1900:view*.5/Math.tan(13*Math.PI/180);
  cam.position.set(0,targetY+Math.sin(inclination)*z,Math.cos(inclination)*z);
  cam.lookAt(0,targetY,0);
  if(ink){cam.left=-view*.625;cam.right=view*.625;cam.top=view*.5;cam.bottom=-view*.5;cam.near=1;cam.far=7000}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  fill.intensity=ink?2.67:1.69;key.intensity=ink?.84:2.25;rim.intensity=ink?.65:2.1;
  // Resolve the near-profile from the actual side reference. Fade to the
  // animated atlas for expressions and oblique views.
  const flank=clamp((Math.abs(Math.sin(angle))-.91)/.075);
  model.profileWeight.value=flank*flank*(3-2*flank)*(1-Math.max(state.blink,state.opening));
  renderer.render(scene,cam);lastCam=cam;
  const W=target.width,H=target.height;
  c.clearRect(0,0,W,H);layer.clearRect(0,0,width,width*.8);
  layer.drawImage(renderer.domElement,0,0);
  const project=v=>{const a=v.clone().project(cam);return [(a.x+1)*W/2,(1-a.y)*H/2]};
  const origin=project(new T.Vector3());
  if(decor){
   const w=H*factor/view*(state.lie?238:state.flight?163:101);
   c.save();c.translate(...origin);c.scale(1,.135+pitch*.004);
   const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#07091aba');g.addColorStop(1,'#04081a00');
   c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore();
  }
  if(form!=='base')material(layer,form,time*2.2);
  applyForm(c,layer,form,time*2.2);
  const hands=[-1,1].map(s=>project(model.joints['arm'+s].localToWorld(new T.Vector3(0,-19,0))));
  const head=project(model.nodes.head.getWorldPosition(new T.Vector3()));
  const unit=H/view*factor;
  c.save();c.translate(...head);c.scale(unit,unit);c.translate(0,-95);
  const arms=hands.map(a=>Array(4).fill([(a[0]-head[0])/unit,95+(a[1]-head[1])/unit]));
  accents(c,{arms,feet:[],center:[0,219],map:p=>p,key:action,full:state.active,blast:state.burst,t:u*Math.PI*2,u},form);
  c.restore();
  return {state,hands,triangles:renderer.info.render.triangles,origin,view,factor};
 }
 return {load,render,resolution,get model(){return model},get layer(){return layer},get camera(){return lastCam},
  close(){model?.dispose();renderer.dispose();renderer.forceContextLoss()}};
}
