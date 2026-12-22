import {decode,analyze,layout,extract,inked,measureReference,canvas} from './core.js';
let cached,reference;
async function calibrate(blob){
 const b=analyze(await decode(blob)),r=layout(b,'axio');
 if(r.kind!=='Quatro vistas')throw Error('Confira a referência Dr. Axio.');
 reference=measureReference(extract(b,r.views[0]).cv);
 return {reference};
}
async function paint({id,blob,template,views,config}){
 if(cached?.id!==id){
  const cv=await decode(blob);
  const b=analyze(cv);
  cached={id,b,layout:layout(b,template)};
 }
 const {b,layout:detected}=cached;
 const frames=[],warnings=[];
 if(!b.clean)throw Error('Fundo complexo. Exporte a prancha com transparência ou fundo liso.');
 if(!b.alpha)warnings.push('Fundo removido por cor. Confira o contorno.');
 views=views||detected.views;
 if(new Set(views.map(v=>v.dir)).size!==views.length)throw Error('Cada direção só pode aparecer uma vez.');
 let area=0;
 for(const v of views){
  if((area+=v.w*v.h)>12e6||v.w>v.h*2.2)throw Error('Reduza os recortes e inclua uma figura por área.');
  const {cv:raw,coverage,feet}=extract(b,v);
  if(coverage>.96||raw.height<96||raw.width>raw.height*2.2)throw Error('Confira o fundo e inclua o corpo inteiro no recorte.');
  if(raw.height<320)warnings.push('Poucos pixels para detalhes.');
  if(!v.x||!v.y||v.x+v.w===b.w||v.y+v.h===b.h)warnings.push('Figura encostada na borda.');
  const {cv,rim}=inked(raw,config,840,reference);
  const x=((cv.width-Math.ceil(raw.width*(cv.height-2*rim)/raw.height))*.5+
     feet*Math.ceil(raw.width*(cv.height-2*rim)/raw.height))/cv.width;
  frames.push({width:cv.width,height:cv.height,pivot:[x,1-rim/cv.height],
   raw:await raw.convertToBlob(),ink:await cv.convertToBlob()});
 }
 const i=Math.max(0,views.findIndex(v=>v.dir===4));
 const face=canvas(100,106),ctx=face.getContext('2d'),im=await createImageBitmap(frames[i].ink);
 const side=Math.min(im.width,im.height*(template==='axio'?.48:.30));
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,(im.width-side)/2,0,side,side,0,1,100,100);im.close();
 return {frames,views,detected:detected.views,w:b.w,h:b.h,kind:detected.kind,
  warnings:[...new Set(warnings)],face:await face.convertToBlob()};
}
onmessage=async({data})=>{
 try{postMessage(data.calibrate?await calibrate(data.calibrate):await paint(data))}
 catch(e){postMessage({error:e.name==='InvalidStateError'?'Não foi possível ler a imagem.':e.message})}
};
