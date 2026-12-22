import {suit,cuts,generate,readSuit} from './wardrobe.js';

const $=id=>document.getElementById(id);
const labels=['Tronco','Mangas','Calça','Botas'];
const key='looks:axio:v1';
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
function jersey(id){
 const [base,shell,trim]=suit(id).colors;
 const device=[
  '<path d="M29 7v11L20 23l2 24M18 38h24" fill="none" stroke="'+base+'" stroke-width="3"/><circle cx="36" cy="21" r="3" fill="'+base+'"/>',
  '<path d="M11 12L30 32 49 12 42 34 42 48H18V32Z" fill="'+base+'"/><path d="M14 15L30 30 46 15" stroke="'+trim+'" stroke-width="3" fill="none"/>',
  '<path d="M11 13L22 30H38L49 13 43 35H17Z" fill="'+trim+'"/><circle cx="30" cy="21" r="6" fill="'+base+'" stroke="'+trim+'" stroke-width="2"/>',
  '<path d="M14 11L30 29 46 11 41 48H19Z" fill="'+base+'"/><path d="M17 22L30 32 43 22 30 38Z" fill="'+trim+'"/>'
 ];
 return '<svg viewBox="0 0 60 52" aria-hidden="true"><defs><clipPath id="shape'+id+'"><path d="M21 4Q30 14 39 4L51 8 59 25 47 31 43 21 43 48H17V21L13 31 1 25 9 8Z"/></clipPath></defs><g clip-path="url(#shape'+id+')"><rect width="60" height="52" fill="'+shell+'"/><path d="M0 25L15 31M45 31L60 25M5 5L21 9M39 9L55 5" stroke="'+base+'" stroke-width="7"/>'+device[id]+'<path d="M15 41h30" stroke="#15161e" stroke-width="4"/><rect x="27" y="39" width="6" height="4" fill="'+trim+'"/></g></svg>';
}

export function dressing({get,apply,store,notice}){
 let saved=[],ready=false,active=false;
 const items=[],selectors=[],dyes=[];
 const setPressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
 function tab(show){
  $('sections').hidden=!active;
  $('looks').hidden=!active||!show;$('refsPanel').hidden=!$('looks').hidden;
  setPressed($('looksTab'),show);setPressed($('refsTab'),!show);
 }
 $('looksTab').onclick=()=>tab(true);$('refsTab').onclick=()=>tab(false);
 cuts.forEach((name,i)=>{
  const b=document.createElement('button');b.type='button';b.innerHTML=jersey(i)+name;
  b.onclick=()=>apply(suit(i));items.push(b);$('styles').append(b);
 });
 labels.forEach((name,i)=>{
  const label=document.createElement('label'),s=document.createElement('select');
  label.textContent=name;s.id='piece'+i;cuts.forEach((cut,j)=>s.add(new Option(cut,j)));
  s.onchange=()=>{
   const next=readSuit(get());
   if(!next.parts.some(Boolean))next.colors=suit(+s.value).colors;
   next.parts[i]=+s.value;apply(next.parts.some(Boolean)?next:suit());
  };
  label.append(s);$('partSelectors').append(label);selectors.push(s);
 });
 for(let i=0;i<3;i++){
  const el=$('color'+i);dyes.push(el);
  el.onchange=()=>{const next=readSuit(get());next.colors[i]=el.value;apply(next)};
 }
 $('generate').onclick=()=>apply(generate(get()));
 $('revert').onclick=()=>apply(suit());
 function sync(){
  if(!active){$('lookBadge').hidden=true;return}
  const current=get(),original=!current.parts.some(Boolean);
  const preset=cuts.findIndex((_,i)=>same(current,suit(i)));
  const favorite=saved.find(x=>same(current,x.look));
  selectors.forEach((s,i)=>{s.value=current.parts[i];setPressed(items[i],preset===i)});
  dyes.forEach((d,i)=>{d.disabled=original;d.value=current.colors[i]});
  $('revert').disabled=original;$('keep').disabled=original||!ready||!!favorite;
  $('lookName').disabled=original||!!favorite||!ready;
  $('lookName').placeholder=favorite?favorite.name:'Nome do visual';
  $('lookBadge').hidden=original;
  $('lookBadge').textContent=favorite?.name??cuts[preset]??'Sob medida';
  $('fitNote').textContent=original?'Escolha um traje ou gere uma combinação. O corpo e as articulações são preservados.':'As cores afetam só as peças alternativas. Use o teste de articulação para conferir o caimento.';
  [...$('collection').children].forEach((b,i)=>setPressed(b,saved[i]===favorite));
 }
 function list(){
  $('collection').replaceChildren();
  for(const item of saved){
   const button=document.createElement('button'),swatch=document.createElement('span');
   const [a,b,c]=item.look.colors;
   swatch.style.background='linear-gradient(115deg,'+a+' 38%,'+b+' 38% 72%,'+c+' 72%)';
   button.append(swatch,item.name);button.onclick=()=>apply(readSuit(item.look));
   $('collection').append(button);
  }
  sync();
 }
 async function load(){
  try{
   const data=await store(undefined,key);
   saved=Array.isArray(data)?data.filter(x=>x&&typeof x.name==='string').map(x=>({name:x.name,look:readSuit(x.look)})):[];
   ready=true;list();
  }catch{$('collection').textContent='Armazenamento indisponível. Você ainda pode exportar o GLB.'}
 }
 $('lookForm').onsubmit=async e=>{
  e.preventDefault();
  if(!ready||!active||$('keep').disabled)return;
  const name=$('lookName').value.trim();
  if(!name||saved.some(x=>x.name.toLocaleLowerCase()===name.toLocaleLowerCase()))return notice('Use um nome novo para este visual.');
  const look=readSuit(get());
  ready=false;sync();
  try{
   const next=[{name,look},...saved];await store(next,key);saved=next;
   $('lookName').value='';notice('Visual guardado no navegador.');
  }catch{notice('Não foi possível guardar. Exporte o GLB para conservar o visual.')}
  finally{ready=true;list()}
 };
 let started=false;
 return {sync,mount(pilot){
  active=pilot;tab(pilot);
  if(active&&!started){started=true;load()}
  sync();
 }};
}
