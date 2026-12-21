import assert from 'node:assert/strict';
import {room,passage} from '../../../assets/ny-lab/v4/rooms.js';
import {useRoom,allowed,clear,height,screen,pick,spawn,clues,dist,cells} from '../../../assets/ny-lab/v2/district.js';
import {alignGardenPavement} from '../../../assets/ny-lab/v3/garden.js';
import {AvatarWalker} from '../../../assets/ny-lab/v3/heading.js';
alignGardenPavement();
let routes=0,steps=0;
for(let id=0;id<25;id++){
 const r=room(id);
 useRoom(r.geometry);
 const starts=r.links.map(a=>a.place);
 if(r.entry&&!starts.some(p=>dist(p,r.entry)<.001))starts.push(r.entry);
 for(const c of r.notes||[])starts.push(c.place);
 if(id===0)starts.push(spawn,...clues.map(c=>c.place));
 if(id===3)for(let y=560;y<=612;y++){
  const q=[765,y];
  assert.ok(allowed(q)&&dist(pick(screen(q)),q)<1e-6);
  assert.ok(height(q)>=height([765,y+1]));
 }
 for(const s of r.geometry?.solids||[])assert.ok(!allowed(s));
 for(const l of [...r.links,...(r.notes||[])]){
  if(l.id!=null)assert.ok(room(l.id).links.some(a=>a.id===id));
  assert.ok(allowed(l.place),r.name+' blocked '+l.name);
  assert.ok(dist(pick(screen(l.place)),l.place)<1e-5,r.name+' projection '+l.place);
  for(const start of starts){
   const w=new AvatarWalker();w.pos=start;
   w.route=passage(start,l.place);assert.ok(w.route,r.name+' route '+start+' to '+l.place);
   let n=0;
   while(w.route.length){
    const old=w.pos;w.tick(1/60);steps++;
    assert.ok(++n<3600&&allowed(w.pos)&&clear(old,w.pos),r.name+' invalid '+w.pos);
   }
   assert.ok(dist(w.pos,l.place)<.001);
   routes++;
  }
 }
 console.log(id,r.name,cells.size);
}
useRoom(null);assert.equal(cells.size,14414);
console.log({routes,steps});
