import {extra} from './catalog.js';
import {build} from 'esbuild';
import {readFileSync as read,writeFileSync,mkdirSync,existsSync} from 'node:fs';
const data=path=>read(path).toString('base64');
const chars=['verbena','noctis','apostelwein','promethea','wanda','axio',...Object.keys(extra),'library'];
const assets={};
for(const key of chars){
 const file='private/'+key+'.webp';
 if(existsSync(file))assets[key]='data:image/webp;base64,'+data(file);
}
const compile=async entry=>(await build({entryPoints:[entry],write:false,bundle:true,minify:true,format:'iife'})).outputFiles[0].text;
const code=await compile('app.js');
const worker=await compile('worker.js');
let css=read('design.css','utf8');
for(const [id,f,w] of [['barlow-condensed','Barlow',600],['manrope','Manrope',500],['manrope','Manrope',700]]){
 const file='../node_modules/@fontsource/'+id+'/files/'+id+'-latin-'+w+'-normal.woff2';
 css+='@font-face{font-family:'+f+';font-weight:'+w+';src:url(data:font/woff2;base64,'+data(file)+')}';
}
const notices=read('../node_modules/three/LICENSE','utf8')+'\n'+['manrope','barlow-condensed'].map(n=>read('../node_modules/@fontsource/'+n+'/LICENSE','utf8')).join('\n');
const html=read('index.html','utf8').replace('/*STYLE*/',()=>css)
 .replace('/*JS*/',()=>code).replace('/*JOB*/',()=>worker).replace('/*ART*/',()=>JSON.stringify(assets));
mkdirSync('dist',{recursive:true});
writeFileSync('dist/Fabrica-NAMES-HQ-v1.7.html',html+'\n<!--\n'+notices.replaceAll('-->','-- >')+'\n-->');
