// Keep the verified 01.0 sources and the 01.8 target reproducible.
import {readFileSync} from 'node:fs';
const text=f=>readFileSync('atelier/'+f,'utf8');
export function extend(source){
 function change(from,to){
  if(!source.includes(from))throw Error('Ponto de integração ausente em 01.0 · '+from);
  source=source.replace(from,()=>to);
 }
 change("const target=pilot?reconstruct","const target=!pilot&&next.rig?rigged(images,next):pilot?reconstruct");
 change("if(!pilot){target.root.scale","prepare(target,next);if(!pilot&&!target.clips){target.root.scale");
 change('play(run);','initTools(action);play(run);');
 change('if(mixer)mixer.clipAction(model.clip).play();',`if(model.clips&&action!=='new')model.clip=model.clips[+$('cycle').value]||model.clips[0];
 if(mixer)mixer.clipAction(model.clip).play();`);
 change('if(mixer){mixer.clipAction(model.clip).play();mixer.setTime(t)}','if(mixer&&!editing){mixer.clipAction(model.clip).play();mixer.setTime(t)}');
 change("isPilot?'Repouso':'Girar'","model?.clips?model.clip.name:isPilot?'Repouso':'Girar'");
 change("controls();resize();","describe();controls();resize();");
 change("const resources=new Set();","if(model.release){model.release();return}const resources=new Set();");
 change("if(!compare||!isPilot)return;","if(!compare)return;");
 change('const thumb=$(\'sources\').querySelectorAll(\'img\')[which];',"const thumb=$('sources').children[isPilot?which:which===3?2:which===2?0:which]?.querySelector('img');");
 change('if(dirty){renderer.render(scene,camera);dirty=false}',"if(dirty){renderStudio();dirty=false}");
 change('input.onchange=()=>{remember();',"input.onchange=()=>{$('audit').hidden=true;remember();");
 change("build(isPilot,refs,defaults(),'edit')","build(isPilot,refs,{...defaults(),actorName:settings.actorName,sourceId:settings.sourceId,rig:settings.rig,scale:settings.originalCM||120,originalCM:settings.originalCM},'edit')");
 change('index<0?defaults():settings','index<0?defaults():{...defaults(),scale:settings.scale,tol:settings.tol}');
 change('output.children=isPilot?', 'validate(model);output.children=(isPilot||model.clips)?');
 change('animations:model.clip?', 'animations:model.clips|| (model.clip?');
 change('[model.clip]:[],maxTextureSize','[model.clip]:[]),maxTextureSize');
 change("isPilot?'Dr-Axio.glb':'Estudo.glb'","isPilot?'Dr-Axio.glb':(settings.actorName||'Estudo').replace(/[^a-zA-ZÀ-ÿ0-9_-]/g,'-')+'.glb'");
 change('build(false,views,{...defaults(),scale:payload.cm,actorName:payload.name});',`const input={...defaults(),scale:payload.cm,originalCM:payload.cm,actorName:payload.name,sourceId:payload.id};
   if(known(payload.id)){
    try{build(false,views,{...input,rig:true})}
    catch(e){build(false,views,input);notice(e.message)}
   }else build(false,views,input);`);
 change("$('state').textContent='Volume estimado · 3 vistas · Sem esqueleto';",'');
 return source+'\n'+text('editor.js');
}
export const design=s=>s.replace('<div class="row"><label for="camera">',()=>text('tools.html')+'<div class="row"><label for="camera">')
 .replace('</style>',()=>text('tools.css')+'</style>')
 .replace('01.8 · BASE 01.0','01.9 · ATELIÊ')
 .replace('<main>','<div id="cursor" hidden></div><main>');
