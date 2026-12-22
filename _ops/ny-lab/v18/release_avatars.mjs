// Build only from the tested social Omega snapshot. All writes are local.
// Run at the repo root with the prior Pages checkout as the first argument.
import {previewModules,avatarUpgrade} from './stage.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {dirname,join,posix,resolve} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const [base,output]=process.argv.slice(2);
assert.ok(base&&output&&resolve(base)!==resolve(output)&&!existsSync(output),'Use an existing Omega checkout and a new output folder.');
const before=p=>readFileSync(join(base,p),'utf8');
const revision='afaed6b',prior='84d0e7d',html='homologacao-18.html';
const digest=s=>createHash('sha256').update(s).digest('hex');
assert.equal(digest(before(html)),'82295ec8fdcc30ac4f07210848db671a36248308f111a05d6ebe615bdab6ebdd','Recheck the deployed Omega page before rebuilding.');
const modules=previewModules(['admin'],'Ômega',false),changed=new Set();
function versioned(path){
 return modules.get(path).replace(/(['"])(\.\.?\/[^'"\n ]+?\.h18\.js)\1/g,(m,q,p)=>{
  const target=posix.join(posix.dirname(path),p);
  assert.ok(modules.has(target)||target==='assets/cartas-ias-134a.h18.js',target);
  return q+p+'?rev='+(changed.has(target)?revision:prior)+q;
 });
}
// Propagate cache invalidation to importers while keeping one URL per module.
let n;
do{
 n=changed.size;
 for(const path of modules.keys()){
  if(!existsSync(join(base,path))||versioned(path)!==before(path))changed.add(path);
 }
}while(n!==changed.size);
assert.equal(n,28,'Unexpected dependency changes. Review the new baseline.');
const pages=new Map();
for(const path of changed){
 assert.match(path,/^assets\/ny-lab\/v\d+\/[a-z0-9-]+\.h18\.js$/);
 pages.set(path,versioned(path));
}
assert.ok(pages.get('assets/ny-lab/v3/entry.h18.js').includes('["admin"].includes(data.access)'));
assert.ok(pages.has('assets/ny-lab/v3/verify.h18.js'));
pages.set(html,before(html).replace('?rev='+prior,'?rev='+revision).replace('SOCIAL E AMBIENTE','AVATARES E MULTIPLAYER'));
const sql=avatarUpgrade();
assert.equal((sql.match(/create table /gi)||[]).length,1);
assert.ok(!/drop\s|truncate\s|alter table (?!ny_lab.avatar18)/i.test(sql));
for(const [path,body] of pages){
 const file=join(output,'pages',path);
 mkdirSync(dirname(file),{recursive:true});writeFileSync(file,body);
}
writeFileSync(join(output,'incremental.sql'),sql);
writeFileSync(join(output,'files.json'),JSON.stringify([...pages.keys()].sort()));
console.log('Omega',pages.size,'files. SQL SHA256',digest(sql));
