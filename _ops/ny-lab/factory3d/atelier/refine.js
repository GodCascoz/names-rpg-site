import {curve} from '../hq/contours.js';
import {clamp} from '../hq/mesh.js';

// Match the butterfly's folded profile. Wing roots remain on the shoulder
// blades. The train spreads laterally and curves back behind the legs.
export function refine(m){
 if(m.cfg.id!=='madona')return;
 for(const mesh of m.meshes){
  const g=mesh.geometry,p=g.attributes.position;
  if(mesh.name==='Pétalas'){
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),y=493-p.getY(j),t=clamp((y-206)/100);
    const width=curve([206,1,245,1.19,285,1.28,325,1.47,362,1.42,390,1.28],y);
    p.setXYZ(j,x*width,493-(206+(y-206)*1.16),z*(1-t*.27)+t*6);
   }
  }else if(mesh.name==='Asa borboleta'){
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=493-p.getY(j);
    const tip=clamp((Math.abs(x)-20)/80),lift=clamp((147-y)/95);
    p.setZ(j,p.getZ(j)-tip*(18+28*lift));
    // Keep the lower lobe out of the forearm drawn below the wing.
    if(y>152){
     const mapped=152+Math.min(8,(y-152)*.25);
     p.setY(j,493-mapped);g.attributes.uv.setY(j,1-mapped/500);
    }
   }
  }else continue;
  g.computeVertexNormals();
 }
}
