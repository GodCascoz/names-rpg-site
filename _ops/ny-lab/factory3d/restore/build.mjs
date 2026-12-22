// Run from factory3d after building hq. Resolve the historic source from
// a complete Git checkout, or point CLASSIC_DIR at the same verified tree.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const base='aa6856a4e7fc4223e6ca09d2943b5f51835f1339';
const read=f=>readFileSync(f,'utf8');
const atelier=process.env.ATELIER==='1'?await import('../atelier/extend.mjs'):null;
const original=f=>process.env.CLASSIC_DIR?read(resolve(process.env.CLASSIC_DIR,f)):
 execFileSync('git',['show',base+':_ops/ny-lab/factory3d/'+f],{encoding:'utf8'});
const binary=f=>readFileSync(f).toString('base64');
const board=process.argv[2]||'original.webp';
if(createHash('sha256').update(readFileSync(board)).digest('hex')!=='a9c55d77d6f8009a2928c06f4c92678ef393e683077b19c64f33e49c852297a4')
 throw Error('Prancha do piloto divergente. Confira o original antes de montar.');
let css=original('ui.css');
for(const [id,f,w] of [['barlow-condensed','Barlow',600],['manrope','Manrope',500],['manrope','Manrope',700]]){
 const path='node_modules/@fontsource/'+id+'/files/'+id+'-latin-'+w+'-normal.woff2';
 css+='@font-face{font-family:'+f+';font-weight:'+w+';src:url(data:font/woff2;base64,'+binary(path)+')}';
}
const notices=['three','@fontsource/manrope','@fontsource/barlow-condensed'].map(n=>read('node_modules/'+n+'/LICENSE')).join('\n');
const shell=original('index.html').replace('/*STYLE*/',()=>css)+'\n<!--\n'+notices.replaceAll('-->','-- >')+'\n-->';
const conf={write:false,format:'iife',minify:true,bundle:true};
const classic=async enhanced=>{
 const app=original('app.js');
 const contents=enhanced?app
  .replace('if(document.hidden||locked)',"if(document.hidden||locked||document.getElementById('gallery').open)")
  .replace("pilot?'Dr. Axio':'Estudo de volume'","pilot?'Dr. Axio':next.actorName||'Estudo de volume'")
  +'\n'+read('restore/link.js'):app;
 const result=await build({...conf,stdin:{contents:enhanced&&atelier?atelier.extend(contents):contents,resolveDir:process.cwd()},legalComments:'inline',
  define:{__PILOT__:JSON.stringify('data:image/webp;base64,'+binary(board))},
  plugins:[{name:'classic',setup(b){
   b.onLoad({filter:/[\\/](axio|volume|contract)\.js$/},a=>({contents:original(a.path.split(/[\\/]/).at(-1)),resolveDir:process.cwd()}));
  }}]});
 return result.outputFiles[0].text;
};
mkdirSync('dist',{recursive:true});
const baseline=await classic(false);
const exact=shell.replace("/*JS*/",()=>baseline);
if(createHash('sha256').update(exact).digest('hex')!=='a9c038a0792e7b557005c4b75344089529dc354a1794a49e1d52fa9f872a7ca3')
 throw Error('A compilação diverge da 01.0. Confira fontes, dependências e quebras de linha.');
writeFileSync('dist/Fabrica-NAMES-3D-Original.html',exact);
const hq=read('hq/dist/Fabrica-NAMES-HQ-v1.7.html');
const start=hq.lastIndexOf('<script>'),end=hq.lastIndexOf('</script>');
if(start<0||end<start)throw Error('Compile primeiro a edição 1.7 do estúdio HQ.');
const catalog=read('hq/app.js').replace('selected=o;index=',"selected=o;describeTransfer(o);index=");
const bridge=read('restore/gallery.js');
const js=(await build({...conf,stdin:{contents:catalog+'\n'+(atelier?bridge.replace('original:false','original:false,id:actor.id')
 .replace("'Abrir no 3D original · Sem esqueleto'","(Object.hasOwn(models,actor.id)?'Abrir no ateliê · Articulado':'Abrir no ateliê · Volume livre')"):bridge),resolveDir:resolve('hq')}})).outputFiles[0].text;
const gallery=(hq.slice(0,start+8)+js+hq.slice(end))
 .replace('<button id="studio"', '<button class="gold" id="transfer">Abrir no 3D original</button><button id="studio"')
 .replace('id="studio" class="gold"','id="studio"')
 .replace('Testar 2,5D e 3D','Ensaio articulado · 1.7')
 .replace('<span class="badge">HQ &nbsp; / &nbsp; 3D</span>','<button id="return3d">← Voltar ao 3D</button>')
 .replace('</style>','#transfer{width:100%;margin-bottom:8px}@media(max-width:680px){header{flex-wrap:wrap}#return3d{margin-left:auto}} </style>');
const code=await classic(true);
const html=shell.replace("connect-src 'none'","connect-src 'none'; frame-src 'self'; worker-src blob:")
 .replace('<span class="tag">LAB 3D</span>','<button id="collection">Elenco HQ</button>')
 .replace('</style>',()=>read('restore/layout.css')+'</style>')
 .replace('01.0</span>','01.8 · BASE 01.0</span>')
 .replace('/*JS*/',()=>code)
 .replace('<script>',()=>'<dialog id="gallery"><iframe title="Elenco e ensaios HQ"></iframe></dialog><script type="application/json" id="payload">'+JSON.stringify(gallery).replaceAll('<','\\u003c')+'</script><script>');
if(atelier)writeFileSync('dist/Fabrica-NAMES-3D-v1.9.html',atelier.design(html));
else writeFileSync('dist/Fabrica-NAMES-3D-v1.8.html',html);
