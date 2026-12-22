import {rigged} from './atelier/fit.js';
import {validate,stroke,deviation} from './atelier/tools.js';
import {models} from './hq/catalog.js';
const known=id=>Object.hasOwn(models,id);
const clayMaterial=new T.MeshStandardMaterial({color:0xb9c4ce,roughness:.83,side:T.DoubleSide});
let clay=false,editing=false,sign=1;
function renderStudio(){
 if(!clay){renderer.render(scene,camera);return}
 clayMaterial.wireframe=wire;
 scene.overrideMaterial=clayMaterial;floor.visible=false;
 try{renderer.render(scene,camera)}finally{scene.overrideMaterial=null;floor.visible=true}
}
function prepare(target,next){
 try{
  const meshes=Object.values(target.groups).flat();
  for(const op of next.strokes||[]){
   const m=meshes[op.index];
   if(m?.name!==op.name)throw Error('A malha mudou. Restaure o modelo antes de esculpir.');
   const k=target.bones.length?next.scale/op.cm:1;
   const z=next.depth/op.depth;
   const scale=p=>[p[0]*k,p[1]*k,p[2]*k*z];
   stroke(m,{...op,r:op.r*k,at:scale(op.at),by:scale(op.by)});
  }
  validate(target);
 }catch(e){target.release?.();throw e}
}
function initTools(action){
 $('audit').hidden=true;
 $('buildModes').hidden=isPilot;
 $('rig').disabled=!refs[0]||!refs[1]||!refs[2];
 pressed('rig',!!model.clips);pressed('free',!model.clips);
 $('cycleRow').hidden=!model.clips;
 $('cycle').replaceChildren(...(model.clips||[]).map((c,i)=>new Option(c.name,i)));
 if(model.clips)$('cycle').value=String(model.clips.indexOf(model.clip));
 if(action==='new'){setEditing(false);clay=false;pressed('clay',false)}
 if(editing){neutral();$('play').disabled=true}
 $('hint').textContent='Clique na superfície para ajustar. Shift inverte o sentido. Use os rumos para girar.';
 radiusLabel();
}
function describe(){
 $('make').textContent=model.clips?'Refazer encaixe':'Reconstruir volume';
 $('make').hidden=$('tol').hidden=$('tol').previousElementSibling.hidden=!!model.clips&&known(settings.sourceId);
 if(!model.clips)return;
 $('title').textContent=settings.actorName||'Humanoide';
 $('mode').textContent=known(settings.sourceId)?'AJUSTE MULTIVISTA':'ENCAIXE AUTOMÁTICO';
 $('state').textContent='3 vistas · '+Object.values(model.groups).flat().length+' peças · 4 movimentos';
 $('explain').textContent='Verifique os contornos, as articulações e a textura em movimento. O GLB inclui os quatro ciclos.';
}
function neutral(){
 play(false);
 if(mixer){
  mixer.stopAllAction();
  model.root.updateMatrixWorld(true);
 }
 dirty=true;
}
function setEditing(v){
 editing=v;pressed('brush',v);$('stage').toggleAttribute('data-edit',v);
 $('cursor').hidden=true;$('sculpt').hidden=!v;
 $('play').disabled=v;$('cycle').disabled=v;
 if(v)neutral();
 else if(mixer)mixer.clipAction(model.clip).play();
}
$('brush').onclick=()=>{if(!locked)setEditing(!editing)};
$('clay').onclick=()=>{clay=!clay;pressed('clay',clay);dirty=true};
$('cycle').onchange=()=>{
 if(locked||!model.clips)return;
 mixer.stopAllAction();model.clip=model.clips[+$('cycle').value];
 mixer.clipAction(model.clip).reset().play();play(true);
};
for(const [id,rig] of [['free',false],['rig',true]]){
 $(id).onclick=safe(()=>{
  if(!!model.clips===rig)return;
  build(false,refs,{...settings,rig,hidden:[],strokes:[]},'edit');
 });
}
const ray=new T.Raycaster();
function radiusLabel(){$('radius').textContent=(+$('size').value*settings.scale/100).toFixed(1).replace('.',',')+' cm'}
$('size').oninput=radiusLabel;
for(const [id,s] of [['outward',1],['inward',-1]])$(id).onclick=()=>{
 sign=s;pressed('outward',s===1);pressed('inward',s===-1);
};
function circle(e){
 const p=$('cursor'),d=2*settings.scale/100*+$('size').value/100*view.clientHeight/(camera.top-camera.bottom);
 p.hidden=false;Object.assign(p.style,{width:d+'px',height:d+'px',top:e.clientY+'px',left:e.clientX+'px'});
}
view.addEventListener('pointermove',e=>{if(editing)circle(e)});
view.addEventListener('pointerleave',()=>{$('cursor').hidden=true});
view.addEventListener('pointerdown',e=>{
 if(!editing)return;
 e.stopImmediatePropagation();e.preventDefault();
 if(locked)return;
 if((settings.strokes?.length||0)>=120)return notice('Limite de 120 toques. Desfaça ou restaure o estudo.');
 if(e.pointerType==='mouse')circle(e);
 const box=view.getBoundingClientRect(),meshes=Object.values(model.groups).flat();
 scene.updateMatrixWorld(true);camera.updateMatrixWorld();
 ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
 const hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0];
 if(!hit)return notice('Clique sobre uma peça visível.');
 const m=hit.object,point=m.worldToLocal(hit.point.clone()),r=+$('size').value/100*settings.scale/100/m.matrixWorld.getMaxScaleOnAxis();
 const by=ray.ray.direction.clone().transformDirection(m.matrixWorld.clone().invert()).multiplyScalar((e.shiftKey?1:-1)*sign*r*.14);
 const op={index:meshes.indexOf(m),name:m.name,r,at:point.toArray(),by:by.toArray(),cm:settings.scale,depth:settings.depth};
 if(!stroke(m,op))return notice('Aumente o raio para alcançar os vértices.');
 remember();(settings.strokes??=[]).push(op);refresh();
 $('audit').hidden=true;$('hint').textContent=m.name+' · '+settings.strokes.length+(settings.strokes.length===1?' ajuste.':' ajustes.')+' Shift inverte o sentido.';
},true);
$('checkShape').onclick=safe(()=>{
 if(locked)return;
 const old=display.rotation.y,run=playing,at=mixer?.time;
 const wires=Object.values(model.groups).flat();
 neutral();display.rotation.y=0;floor.visible=false;
 wires.forEach(m=>m.material.wireframe=false);
 try{
  validate(model);
  const results=deviation(renderer,scene,refs,settings.scale,settings.tol);
  $('overlap').replaceChildren(...results.map(r=>r.cell));
  $('verdict').textContent='Sobreposição das áreas na pose neutra. '+(settings.hidden.length?'Há peças ocultas. ': '')+
   (results.some(r=>r.score<75)?'Revise recortes e profundidade.':'Confira também rosto e articulações.');
  $('audit').hidden=false;
 }finally{
  floor.visible=true;display.rotation.y=old;
  wires.forEach(m=>m.material.wireframe=wire);
  if(mixer&&!editing){mixer.clipAction(model.clip).play();mixer.setTime(at)}
  play(run);dirty=true;
 }
});
