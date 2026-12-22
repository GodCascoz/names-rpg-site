import {createHash} from "node:crypto";
import {build} from 'esbuild';
import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
const data=path=>read(path).toString('base64');
if(process.argv[2] && createHash("sha256").update(read(process.argv[2])).digest("hex")!=="a9c55d77d6f8009a2928c06f4c92678ef393e683077b19c64f33e49c852297a4")throw Error("A calibração exige a prancha original do Dr. Axio. Para outras referências, use o importador.");
const asset=process.argv[2]?'data:image/webp;base64,'+data(process.argv[2]):'';
function local(i,expected){
 if(!process.argv[i])return '';
 if(createHash('sha256').update(read(process.argv[i])).digest('hex')!==expected)throw Error('Referência diferente da calibração.');
 return 'data:image/webp;base64,'+data(process.argv[i]);
}
const wanda=local(3,'6315ac9aca8a8f67b552272ab5c493d33c745ed4a22ee09f2835d1637bfa3e46');
const library=local(4,'043520aecc2522e8f15f552dac6d84c8517d4af157e6e64a84bafb52f010dfbd');
const js=await build({entryPoints:['app.js'],bundle:true,minify:true,format:'iife',write:false,
 legalComments:'inline',define:{__WANDA__:JSON.stringify(wanda),__LIBRARY__:JSON.stringify(library),__PILOT__:JSON.stringify(asset)}});
let css=read('ui.css','utf8');
for(const [id,f,w] of [['barlow-condensed','Barlow',600],['manrope','Manrope',500],['manrope','Manrope',700]]){
 const path='node_modules/@fontsource/'+id+'/files/'+id+'-latin-'+w+'-normal.woff2';
 css+='@font-face{font-family:'+f+';font-weight:'+w+';src:url(data:font/woff2;base64,'+data(path)+')}';
}
const notices=['three','@fontsource/manrope','@fontsource/barlow-condensed'].map(n=>read('node_modules/'+n+'/LICENSE','utf8')).join('\n');
const html=read('index.html','utf8').replace('/*STYLE*/',()=>css).replace('/*JS*/',()=>js.outputFiles[0].text);
mkdirSync('dist',{recursive:true});
writeFileSync('dist/Fabrica-NAMES-3D.html',html+'\n<!--\n'+notices.replaceAll('-->','-- >')+'\n-->');
