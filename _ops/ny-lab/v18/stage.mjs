// Build an additive Pages preview and one atomic SQL migration. No remote calls.
// Run from the phase 18 checkout. Publish only the returned pages map after approval.
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8');
function change(text,a,b){
 assert.equal(text.split(a).length,2,'Source changed: '+a);
 return text.replace(a,()=>b);
}
export function preview(audience='omega'){
 assert.ok(['omega','pilot'].includes(audience));
 const ranks=audience==='omega'?['admin']:['admin','alpha','sigma'];
 const title=audience==='omega'?'Ômega':'Ômega, Alfa e Sigma';
 const gate="coalesce(ny_lab.role15() in ('"+ranks.join("','")+"'),false)";
 const path='_ops/ny-lab/';
 const sql=n=>read(path+'v'+n+'/install.sql').split('\nbegin;')[1].split('\ncommit;')[0];
 const persona=change(sql(16),'if ny_lab.role15() is null or who is null','if not '+gate+' or who is null');
 const sync=change(sql(17),'if who is null or ticket is null','if not '+gate+' or who is null or ticket is null');
 const migration="set local lock_timeout='2s';\n"+persona+'\n'+sync+'\n'+read(path+'v18/urban/scene.sql')+'\n'+
  change(read(path+'v18/social/avatar.sql'),"tier in ('admin')","tier in ('"+ranks.join("','")+"')")+'\n'+
  change(read(path+'v18/social/install.sql'),"tier in ('admin')","tier in ('"+ranks.join("','")+"')");
 for(const name of ['ny_lab_persona_v16','ny_lab_sync_v17','chat_delta17'])assert.ok(migration.includes(name));
 const pages=previewModules(ranks,title);
 let html=change(read('mundo-de-batalha.html'),'verify.js?v=17.0','verify.h18.js');
 html=change(html,'ACESSO ANTECIPADO','HOMOLOGAÇÃO 18');
 html=change(html,'<title>Mundo de Batalha','<title>Homologação 18');
 html=change(html,'<noscript>', '<p>Teste restrito a '+title+'. Esta versão usa as salas do piloto. Mensagens e convites são reais.</p><noscript>');
 pages.set('homologacao-18.html',html);
 return {pages,migration};
}

// Existing Omega social installation only. Keep existing tables, messages,
// ranks and scene state. Never run the full bootstrap on an installed pilot.
export function avatarUpgrade(){
 const path='_ops/ny-lab/v18/social/';
 const social=read(path+'install.sql');
 const start=social.indexOf('create function public.ny_lab_hub18(');
 assert.ok(start>0);
 const functions=social.slice(start).replaceAll('create function public.ny_lab_', 'create or replace function public.ny_lab_');
 assert.equal((functions.match(/create or replace function/g)||[]).length,2);
 assert.ok(functions.includes("tier in ('admin')")&&functions.includes('a.version as outfit'));
 return "set local lock_timeout='2s';\n"+read(path+'avatar.sql')+'\n'+functions;
}

// The isolated JS bundle can be prepared without rebuilding the database.
export function previewModules(ranks=['admin'],title='Ômega',includeCards=true){
 const modules=['v2/district','v2/movement','v3/verify','v3/entry','v3/surface','v3/game',
  'v3/catalog','v3/avatar','v3/gait','v3/support','v3/paint','v3/stride-frames',
  'v6/publish','v18/wardrobe','v6/figure','v6/studio','v6/storage','v6/world','v6/canvas',
  'v3/garden','v3/heading','v4/rooms','v5/social','v5/link','v5/peers','v12/residents',
  'v11/controls','v11/atmosphere','v11/ground','v12/portraits','v13/view',
  'v13/director','v13/optics','v13/calamity','v13/rumble','v15/modes','v16/panel','v16/profile','v16/roster','v16/view','v17/stream','v6/drag','v18/dock','v18/hub','v18/memories'];
 const files=new Set(['assets/cartas-ias-134a.js',...modules.map(m=>'assets/ny-lab/'+m+'.js')]);
 const pages=new Map();
 const rename=p=>p.replace(/\.js$/,'.h18.js');
 for(const f of files){
  if(!includeCards&&f==='assets/cartas-ias-134a.js')continue;
  let src=read(f);
  if(f.endsWith('/entry.js')){
   src=change(src,"['admin','alpha','sigma','player']",JSON.stringify(ranks));
   src=change(src,'N.A.M.E.S.  ·  MUNDO DE BATALHA','HOMOLOGAÇÃO 18  ·  MUNDO DE BATALHA');
  }
  if(f.endsWith('/verify.js'))src=change(src,'Acesso antecipado exclusivo para Ômega, Alfa e Sigma','Homologação restrita a '+title);
  if(f.endsWith('/surface.js'))src=change(src,'Nova York · Fase 17','Nova York · Homologação 18');
  // Keep all artwork and existing relative URLs in place. Every import of
  // mutable district state must use the same module instance within the game.
  if(f.startsWith('assets/ny-lab/'))src=src.replace(/(['"])(\.\.?\/[^'"\n ]+?\.js)(\?[^'"\n ]*)?\1/g,(match,q,p)=>{
   const target=posix.join(posix.dirname(f),p);
   return files.has(target)?q+rename(p)+q:match;
  });
  pages.set(rename(f),src);
 }
 return pages;
}
