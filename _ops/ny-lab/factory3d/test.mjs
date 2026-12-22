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

import {suit,readSuit,generate,tailorUV} from './wardrobe.js';
test('Combinações não guardam medidas corporais nem aceitam cores inválidas',()=>{
 const a=suit(1),b=generate(a,()=>.5);
 assert.notEqual(b.parts[0],a.parts[0]);
 assert.deepEqual(readSuit({...b,scale:210,depth:72}),b);
 assert.deepEqual(readSuit({...a,colors:['x','y','z']}),suit());
 assert.deepEqual(readSuit({...a,parts:[0,5,2,3]}),suit());
});
test('Costuras das mangas usam o limite da projeção lateral',()=>{
 const p=tailorUV(1,20,24,1,.5),q=tailorUV(1,20,24,2,.5);
 assert.equal(p[0],5/1024);assert.equal(q[0],507/1024);
 assert.equal(p[1],q[1]);
});

import {simulate} from './secondary.js';
test('Wanda • molas independentes, limites e fechamento de ciclo',()=>{
 const live=simulate({wind:100}),hairOff=simulate({wind:100,hair:false}),trainOff=simulate({wind:100,cloth:false});
 assert.equal(live.length,121);assert.deepEqual(live[0],live.at(-1));
 for(const [i,pose] of live.entries()){
  for(const k of Object.keys(pose)){
   assert.ok(pose[k].every(Number.isFinite));
   if(!k.startsWith('Cacho'))assert.deepEqual(pose[k],hairOff[i][k]);
   if(!k.startsWith('Manto'))assert.deepEqual(pose[k],trainOff[i][k]);
  }
  assert.ok(Math.abs(pose.Cacho_2[2])<=.18);
  assert.ok(Math.abs(pose.Manto_3[2])<=.105);
 }
 assert.ok(live.some(p=>Math.abs(p.Cacho_2[2])>.01));
 assert.ok(live.some(p=>Math.abs(p.Manto_3[2])>.01));
});
