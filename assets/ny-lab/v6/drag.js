// Adjust individual translate, retaining the existing responsive transforms.
export function movable(panel,grip,signal){
 let x=0,y=0,last;
 const move=(dx=0,dy=0)=>{
  const box=panel.getBoundingClientRect();
  if(!box.width)return;
  x+=Math.max(-box.left,Math.min(innerWidth-box.right,dx));
  y+=Math.max(-box.top,Math.min(innerHeight-box.bottom,dy));
  panel.style.translate=x+'px '+y+'px';
 };
 grip.style.cursor='grab';grip.style.touchAction='none';grip.title='Arrastar painel';
 grip.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,select,input'))return;
  grip.setPointerCapture(e.pointerId);last=e;
 },{signal});
 grip.addEventListener('pointermove',e=>{
  if(!last||last.pointerId!==e.pointerId)return;
  move(e.clientX-last.clientX,e.clientY-last.clientY);last=e;
 },{signal});
 grip.addEventListener('lostpointercapture',()=>last=null,{signal});
 const fit=()=>move();
 const observer=new ResizeObserver(fit);observer.observe(panel);
 window.addEventListener('resize',fit,{signal});
 signal?.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
