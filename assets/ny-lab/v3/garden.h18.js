import {pavement} from '../v2/district.h18.js?rev=84d0e7d';

// The lab's Garden route grazes a concave corner between collision samples.
// Trim only the final 0.18 pixel of the notch before building the grid.
// Keep the polygon identity and bounds used by the district's spatial index.
export function alignGardenPavement(){
 const edge=pavement[1];
 const i=edge.findIndex(([x,y])=>x===1246&&y===758);
 if(i<1||i===edge.length-1)return;
 const [x,y]=edge[i],cut=.18;
 const join=([u,v])=>[x+(u-x)*cut/(y-v),y-cut];
 edge.splice(i,1,join(edge[i-1]),join(edge[i+1]));
}
