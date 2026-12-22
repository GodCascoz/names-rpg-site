// This module runs in the authenticated editor only. Re-encode just the
// selected layers, stripping metadata, source names and the rest of the project.
function pack(hero,images){
 const {height,width,legs,head,pivot,build,views,gear}=hero;
 if(!views.every(Boolean)||views.length!==8)throw Error('Complete as oito vistas para publicar.');
 if(head+legs>=.96)throw Error('Ajuste as proporções da cabeça e das pernas.');
 const cv=document.createElement('canvas');cv.width=cv.height=768;
 const ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';
 const sizes=[...views,...gear.map(g=>g.file)].map((file,i)=>{
  if(!file)return [0,0];
  const img=images.get(file);
  if(!img?.width||!img.height)throw Error('Aguarde o carregamento das imagens.');
  const k=Math.min(1,192/Math.max(img.width,img.height));
  const w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k));
  const x=i%4*192,y=Math.floor(i/4)*192;
  ctx.drawImage(img,x,y,w,h);
  if(i<8&&!ctx.getImageData(x,y,w,h).data.some((v,j)=>j%4===3&&v>0))
   throw Error('Uma das vistas está vazia.');
  return [w,h];
 });
 const rig={body:[height,width,legs,head,pivot,build],sizes,gear:gear.map(g=>[g.x,g.y,g.size,g.front])};
 const png=cv.toDataURL('image/png').split(',')[1];
 if(!png||png.length>1398104)throw Error('A arte excede 1 MB. Reduza a resolução das vistas.');
 return {rig,png};
}
export function publisher(client,uid){
 async function call(op,item={}){
  const {data:auth}=await client.auth.getSession();
  if(client.previewBeta||auth?.session?.user?.id!==uid)throw Error('Abra a Fábrica novamente.');
  const {data,error}=await client.rpc('ny_lab_avatar18',{op,ticket:null,place:null,item}).abortSignal(AbortSignal.timeout(15000));
  if(data?.error==='stale')throw Error('O visual mudou. Atualize a lista antes de publicar.');
  if(error||!data)throw Error('Publicação indisponível. Confira o acesso e a aprovação da ficha.');
  return data;
 }
 return {list:()=>call('list'),publish:(row,hero,images)=>call('publish',{
  sheet:row.sheet,expected:row.version,...pack(hero,images)
 })};
}
