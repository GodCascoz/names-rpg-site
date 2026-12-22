// Compare binary data independently of the exporter's order of buffer views.
const assert=require('node:assert/strict');
const fs=require('node:fs');
function glb(path){
 const buffer=fs.readFileSync(path),n=buffer.readUInt32LE(12);
 const json=JSON.parse(buffer.subarray(20,20+n));
 const view=id=>{
  const b=json.bufferViews[id],start=28+n+(b.byteOffset||0);
  return buffer.subarray(start,start+b.byteLength);
 };
 const raw=id=>view(json.accessors[id].bufferView);
 function picture(p){
  const texture=json.materials[p.material].pbrMetallicRoughness.baseColorTexture;
  return texture?view(json.images[json.textures[texture.index].source].bufferView):null;
 }
 return {json,raw,picture};
}
module.exports=function verify(original,dressed){
 const a=glb(original),b=glb(dressed);
 const components=['Uniforme','Braços','Pernas','Botas'];
 const outfit=b.json.scenes[0].extras.outfit;
 assert.ok(outfit);assert.equal(outfit.version,1);
 assert.ok(fs.statSync(dressed).size<3*1024*1024);
 assert.deepEqual(a.json.nodes,b.json.nodes);
 assert.deepEqual(a.json.scenes[0].extras.meters,b.json.scenes[0].extras.meters);
 for(const node of a.json.nodes.filter(n=>n.mesh!==undefined)){
  const p=a.json.meshes[node.mesh].primitives[0],q=b.json.meshes[node.mesh].primitives[0];
  const changed=!!outfit.parts[components.indexOf(node.extras.component)];
  assert.deepEqual(a.raw(p.indices),b.raw(q.indices));
  for(const [k,id] of Object.entries(p.attributes)){
   const intact=a.raw(id).equals(b.raw(q.attributes[k]));
   assert.equal(intact,k!=='TEXCOORD_0'||!changed,node.name+' '+k);
  }
  if(!changed)assert.deepEqual(a.picture(p),b.picture(q));
  else assert.equal(b.json.materials[q.material].name,'Traje_Axio');
 }
 assert.equal(a.json.skins.length,b.json.skins.length);
 a.json.skins.forEach(({joints,inverseBindMatrices},i)=>{
  assert.deepEqual(joints,b.json.skins[i].joints);
  assert.deepEqual(a.raw(inverseBindMatrices),b.raw(b.json.skins[i].inverseBindMatrices));
 });
 const clip=a.json.animations[0],alt=b.json.animations[0];
 assert.deepEqual(clip.channels,alt.channels);
 clip.samplers.forEach((s,i)=>{
  assert.deepEqual(a.raw(s.input),b.raw(alt.samplers[i].input));
  assert.deepEqual(a.raw(s.output),b.raw(alt.samplers[i].output));
 });
 console.log('Look OK',outfit.parts);
};
