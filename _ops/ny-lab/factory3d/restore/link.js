// Share only reviewed source views. Keep the pilot and generic volume paths
// in the original renderer, including lighting, camera and scale.
const gallery=$('gallery'),frame=gallery.querySelector('iframe');
$('collection').onclick=()=>{
 if(locked)return;
 gallery.showModal();
 if(!frame.hasAttribute('srcdoc')){
  frame.srcdoc=JSON.parse($('payload').textContent);
  $('payload').remove();
 }
};
gallery.onclose=()=>{previous=performance.now();resize()};
gallery.oncancel=e=>{if(frame.contentDocument?.querySelector('dialog[open]'))e.preventDefault()};
window.returnToStudio=async function(source,payload){
 if(source!==frame.contentWindow||!gallery.open||locked)throw Error('Aguarde o estúdio.');
 if(payload){
  if(payload.original){
   if(!board)throw Error('O piloto ainda está carregando.');
   build(true,pilot());
  }else{
   const views=await Promise.all(payload.frames.map(v=>decode(v)));
   if(!gallery.open)return;
   build(false,views,{...defaults(),scale:payload.cm,actorName:payload.name});
   $('state').textContent='Volume estimado · 3 vistas · Sem esqueleto';
  }
 }
 gallery.close();
};
