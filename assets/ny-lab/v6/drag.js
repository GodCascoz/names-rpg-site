// Adjust individual translate, retaining the existing responsive transforms.
export function movable(panel,grip,signal){
 let x=0,y=0,last;
 panel.classList.add('window18');
 panel.addEventListener('reanchor',()=>{x=y=0;panel.style.translate='0px 0px'},{signal});
 panel.style.resize='both';panel.style.overflow='auto';
 if(!panel.hasAttribute('tabindex'))panel.tabIndex=-1;
 panel.addEventListener('pointerdown',e=>{
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.right-22||e.clientY<r.bottom-22||e.pointerType==='mouse')return;
  const {pointerId:id,clientX:a,clientY:b}=e;
  panel.setPointerCapture(id);
  const resize=ev=>{
   if(ev.pointerId!==id)return;
   panel.style.width=Math.max(175,r.width+ev.clientX-a)+'px';
   panel.style.height=Math.max(96,r.height+ev.clientY-b)+'px';
  };
  panel.addEventListener('pointermove',resize);
  panel.addEventListener('lostpointercapture',()=>panel.removeEventListener('pointermove',resize),{once:true});
 },{signal});
 const move=(dx=0,dy=0)=>{
  const box=panel.getBoundingClientRect();
  if(!box.width)return;
  x+=Math.max(-box.left,Math.min(innerWidth-box.right,dx));
  y+=Math.max(-box.top,Math.min(innerHeight-box.bottom,dy));
  panel.style.translate=x+'px '+y+'px';
 };
 grip.style.cursor='grab';grip.style.touchAction='none';grip.title='Arrastar painel';
 grip.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,select,input,textarea'))return;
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
