import test from 'node:test';
import assert from 'node:assert/strict';
import {compass,angle,azimuthIndex,toGame,toCompass,projectInfo} from './contract.js';
test('Oito direções a 45 graus e volta completa',()=>{
 assert.deepEqual(compass,['N','NE','L','SE','S','SO','O','NO']);
 for(let i=0;i<8;i++)for(const r of [-2,0,1]){
  const a=angle(i)+r*2*Math.PI;
  assert.equal(azimuthIndex(a),i);
  assert.equal(azimuthIndex(a+.38),i);
  assert.equal(azimuthIndex(a-.38),i);
 }
});
test('Conversão de azimute para AvatarWalker no plano do chão',()=>{
 for(let i=0;i<8;i++){
  const west=-Math.sin(angle(i)),south=Math.cos(angle(i));
  assert.equal(toGame(i),(Math.round(Math.atan2(west,south)*4/Math.PI)+8)%8);
  assert.equal(toCompass(toGame(i)),i);
 }
});
test('Contrato local de estudo preserva metros e não aprova publicação',()=>{
 const meta=projectInfo('Dr. Axio',1.2,'loft-4v');
 assert.equal(meta.approved,false);assert.equal(meta.meters,1.2);
 assert.deepEqual(meta.gameIndices,[4,5,6,7,0,1,2,3]);
});
