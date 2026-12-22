function describeTransfer(actor){
 $('transfer').textContent=actor.id==='axio'?'Abrir Dr. Axio original · 25 ossos':'Abrir no 3D original · Sem esqueleto';
}
$('return3d').onclick=()=>parent.returnToStudio(window).catch(fail);
$('transfer').onclick=async()=>{
 const actor=selected,button=$('transfer');
 if(actor?.id==='axio')return parent.returnToStudio(window,{original:true}).catch(fail);
 if(!actor?.result||actor.busy||!actor.checked)return tell('Confira os recortes e aguarde a preparação das vistas.');
 button.disabled=true;
 try{
  const {views,frames}=actor.result;
  const images=[4,0,2].map(dir=>frames[views.findIndex(v=>v.dir===dir)]?.raw);
  if(images.some(v=>!v))throw Error('Confira a frente, as costas e o perfil direito em Revisar recortes.');
  await parent.returnToStudio(window,{original:false,name:actor.name,
   cm:actor.scale16?.cm||models[actor.id]?.cm||175,frames:images});
 }catch(error){fail(error)}
 finally{button.disabled=false}
};
