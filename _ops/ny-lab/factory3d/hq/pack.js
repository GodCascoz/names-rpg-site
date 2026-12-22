// Store pre-compressed images without a second compression pass.
const table=Uint32Array.from({length:256},(_,n)=>{
 for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;
 return n>>>0;
});
function crc(bytes){
 let c=0xffffffff;
 for(const b of bytes)c=(c>>>8)^table[(c^b)&255];
 return (c^0xffffffff)>>>0;
}
function fields(...values){
 const data=new Uint8Array(values.reduce((s,[width])=>s+width,0)),v=new DataView(data.buffer);
 let i=0;
 for(const [width,value] of values){
  if(width===2)v.setUint16(i,value,true);
  else v.setUint32(i,value,true);
  i+=width;
 }
 return data;
}
const u=n=>[2,n],d=n=>[4,n];
export async function zip(files){
 const data=[],dir=[];let offset=0,size=0;
 for(const [name,blob] of files){
  const path=new TextEncoder().encode(name),bytes=new Uint8Array(await blob.arrayBuffer());
  const common=[u(20),u(2048),u(0),u(0),u(33),d(crc(bytes)),d(bytes.length),d(bytes.length),u(path.length),u(0)];
  const local=fields(d(0x04034b50),...common);
  const central=fields(d(0x02014b50),u(20),...common,u(0),u(0),u(0),d(0),d(offset));
  data.push(local,path,bytes);dir.push(central,path);
  offset+=local.length+path.length+bytes.length;size+=central.length+path.length;
 }
 return new Blob([...data,...dir,fields(d(0x06054b50),u(0),u(0),u(files.length),u(files.length),d(size),d(offset),u(0))],{type:'application/zip'});
}
export async function pack(o,compass){
 const {frames,views}=o.result,files=[],records=[];
 for(const [i,f] of frames.entries()){
  const dir=views[i].dir,label=dir===null?'arte':compass[dir];
  const image=await createImageBitmap(f.ink);
  const c=document.createElement('canvas');c.height=Math.min(image.height,384);c.width=Math.round(image.width*c.height/image.height);
  const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,c.width,c.height);image.close();
  const lite=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.96));
  if(!lite)throw Error('Falha na compactação.');
  const original='HQ/'+label+'.png',file='leve/'+label+(lite.type==='image/webp'?'.webp':'.png');
  files.push([original,f.ink],[file,lite]);
  records.push({label,dir,gameIndex:dir===null?null:(dir+4)%8,pivot:f.pivot,original,file,width:c.width,height:c.height});
 }
 const manifest={format:'names-hq-1.4',name:o.name,config:o.config,animated:false,published:false,
  missing:compass.filter((_,i)=>!views.some(v=>v.dir===i)),views:records};
 files.push(['avatar.json',new Blob([JSON.stringify(manifest,null,2)])]);
 return zip(files);
}
