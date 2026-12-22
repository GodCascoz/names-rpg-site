// Compass in the editor, existing movement indices in ny-lab.
export const compass=['N','NE','L','SE','S','SO','O','NO'];
export const toGame=i=>(i+4)%8;
export const toCompass=toGame;
export const angle=i=>(4-i)*Math.PI/4;
export const azimuthIndex=a=>((4-Math.round(a*4/Math.PI))%8+8)%8;
export const axio={key:'axio',height:1.2,feet:886,top:130,columns:[0,390,790,1140,1536]};
export function projectInfo(name,height,mode){
 return {schema:'names.avatar.poc/1',name,mode,meters:height,up:'Y',front:'+Z',
  compass,gameIndices:compass.map((_,i)=>toGame(i)),previewAngle:35,approved:false};
}
