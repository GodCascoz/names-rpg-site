import {extensions as lower,crossings as lowerRoutes} from '../v7/lower.js';
import {neighborhoods,avenues} from '../v8/manhattan.js';
import {uptown,routes} from '../v9/uptown.js';
import {greenpoint,ferries} from '../v10/brooklyn.js';
const extensions=[...lower,...neighborhoods,...uptown,greenpoint],crossings=[...lowerRoutes,...avenues,...routes,...ferries];
import {onSteps,path} from "../v2/district.h18.js?rev=84d0e7d";
// Each area uses the same 1536 x 1024 atlas coordinates as Greenwich.
// Walkable polygons are inset from the art edge. A doorway is a return pair.
export const names=['Greenwich Village','SoHo','Tribeca','Financial District'];
export const doors=['Livraria de Bleecker','Galeria Greene','Bistrô da Staple','Átrio da Bolsa'];
export const streets=['Houston Street','Canal Street','Chambers Street'];
export const areas=[
 {id:0,file:'../v2/village.webp',south:[1120,855],door:[265,716],geometry:null},
 {id:1,file:'soho.webp',north:[145,840],south:[1410,810],door:[820,734],
  geometry:{
   floors:[[[57,799],[132,759],[343,787],[1497,723],[1509,839],[118,956]],
    [[33,382],[75,379],[160,670],[199,818],[110,821]]],
   walks:[[[193,746],[264,737],[535,742],[620,722],[759,722],[789,709],[969,715],[1125,708],[1420,698],[1486,736],[334,800],[215,789]]],
   solids:[[202,734,32,20],[456,776,27,19],[575,766,37,22],[702,741,67,26],[918,713,69,27],[1067,711,80,30],[93,511,22,14]],
   masks:[[198,732,20,228],[94,511,18,196],[572,773,80,244],[455,778,17,45]]}},
 {id:2,file:'tribeca.webp',north:[115,885],south:[1415,890],door:[352,790],
  geometry:{
   floors:[[[39,808],[1493,808],[1478,977],[45,974]],[[620,819],[751,539],[798,539],[874,820]]],
   walks:[[[69,779],[621,772],[872,770],[1446,770],[1448,818],[71,818]]],
   solids:[[1460,795,28,22]],masks:[]}},
 {id:3,file:'financial.webp',north:[118,868],door:[1282,635],
  geometry:{
   floors:[[[39,756],[1490,756],[1490,955],[40,955]]],
   walks:[[[135,612],[1393,612],[1410,726],[1480,765],[64,765],[127,721]],
    [[503,616],[558,557],[975,557],[1034,616]]],
   stairs:{bottom:612,top:557,lift:1.12},
   solids:[[150,743,31,18],[1386,744,32,19]],masks:[[150,744,17,52],[1386,744,17,52]]}}
];
export const insideRoom={floorName:'Piso interno',floors:[[[201,653],[767,380],[1335,653],[768,929]]],solids:[],masks:[]};
areas.push(...extensions.map(a=>({...a,entry:crossings.find(r=>r[1]===a.id)[4]})));
names.push(...extensions.map(a=>a.name));
export const interior=id=>id>=4&&id<=7;
export function room(id){
 if(interior(id))return {id,parent:id-4,geometry:insideRoom,name:doors[id-4],links:[{id:id-4,place:[768,886],name:names[id-4],icon:'↩'}]};
 const a=areas.find(x=>x.id===id);
 if(!a)throw Error('Ambiente desconhecido');
 const links=[];
 if(a.north)links.push({id:id-1,place:a.north,name:names[id-1],icon:'↑',street:streets[id-1]});
 if(a.south)links.push({id:id+1,place:a.south,name:names[id+1],icon:'↓',street:streets[id]});
 for(const [from,to,street,start,end,forward,back,transport] of crossings){
  if(id!==from&&id!==to)continue;
  const dest=id===from?to:from;
  links.push({id:dest,street,transport,place:id===from?start:end,icon:id===from?forward:back,name:names[areas.findIndex(x=>x.id===dest)]});
 }
 if(a.door)links.push({id:id+4,place:a.door,name:doors[id],icon:'⌂'});
 return {...a,name:a.name||names[id],links};
}
export function release(el){
 if(!el)return;
 el.remove();
 if(el.tagName==='IMG')el.removeAttribute('src');
 else el.width=el.height=0;
}
// Begin decoding only on an explicit travel request. One speculative resource
// at most. A late resolution after cancellation must not replace the map.
export function prepare(id){
 const next=room(id);
 let timer,closed=false,texture;
 const ready=(async()=>{
  try{
   const load=async()=>{
    if(interior(id)){
     const {hall}=await import('./hall.js');
     if(!closed)texture=hall(id-4);
    }else{
     texture=new Image();
     texture.src=new URL(next.file,import.meta.url);
     await texture.decode();
     if(texture.naturalWidth!==1536||texture.naturalHeight!==1024)throw Error('atlas');
    }
   };
   await Promise.race([load(),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('timeout')),15000)})]);
   return closed?null:texture;
  }catch{release(texture);return null}
  finally{closed=true;clearTimeout(timer)}
 })();
 return {next,ready,cancel(){closed=true;clearTimeout(timer);release(texture)}};
}

// Leave the raised landing through the foot of the stairs. A diagonal
// shortcut past either railing can graze a gap at the edge of the pavement.
export function passage(from,to){
 if(!onSteps(from))return path(from,to);
 const base=[910,755],a=path(from,base),b=path(base,to);
 return a&&b?[...a,...b]:null;
}
