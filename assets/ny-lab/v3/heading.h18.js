import {Walker} from '../v2/movement.h18.js?rev=84d0e7d';
import {S} from '../v2/district.h18.js?rev=84d0e7d';

// Keep v2 pathfinding and collisions. Face the actual ground displacement
// of each physics step, even when several steps run before the next paint.
export class AvatarWalker extends Walker {
 tick(dt,dx,dy){
  const from=this.pos;
  super.tick(dt,dx,dy);
  if(!this.moving)return;
  // Undo ground foreshortening only. Z belongs to the camera projection.
  const west=from[0]-this.pos[0],south=(this.pos[1]-from[1])/S;
  this.direction=(Math.round(Math.atan2(west,south)*4/Math.PI)+8)%8;
 }
}
