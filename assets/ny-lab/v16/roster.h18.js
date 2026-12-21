// Each frame gets an opaque set of choices. Database identifiers, access tokens,
// level records and the raw catalog stay in this authenticated window.
export function roster(client,uid,notify){
 const keys=new Map();
 let selection=null,inspected=null,closed=false,checking=false,listing=null;
 let listedAt=0;
 async function call(name,args){
  const {data,error}=await client.rpc(name,args).abortSignal(AbortSignal.timeout(7500));
  if(closed||client.previewBeta||error||data==null)throw Error('network');
  return data;
 }
 const persona=(op,item={})=>call('ny_lab_persona_v16',{op,item});
 const identity=who=>({sheet:who.sheet,revision:who.revision,avatar:who.model});
 function revoke(who){
  if(selection!==who||closed)return;
  selection=null;inspected=null;listing=null;
  notify();
 }
 async function confirm(who){
  const fresh=await persona('check',{sheet:who.sheet,revision:who.revision});
  if(fresh.error||fresh.label!==who.card.label){
   if(selection?.sheet===who.sheet&&selection.revision===who.revision)revoke(selection);
   throw Error('stale');
  }
 }
 async function list(force){
  if(!force&&listing&&performance.now()-listedAt<30000){
   return {choices:listing,current:selection?.card.key};
  }
  const rows=await persona('list');
  if(!Array.isArray(rows))throw Error('network');
  const choices=new Map();
  for(const row of rows){
   const key=keys.get(row.id)||crypto.randomUUID();
   choices.set(row.id,key);
  }
  keys.clear();for(const [sheet,key] of choices)keys.set(sheet,key);
  if(selection&&!keys.has(selection.sheet))revoke(selection);
  listing=rows.map(row=>({key:keys.get(row.id),label:row.label}));
  listedAt=performance.now();
  return {choices:listing,current:selection?.card.key};
 }
 async function view(key,force){
  if(!force&&selection?.card.key===key&&performance.now()-selection.loadedAt<30000){
   inspected=selection;
   return {card:selection.card,equipped:true,model:selection.model,variant:selection.variant};
  }
  const sheet=Array.from(keys).find(pair=>pair[1]===key)?.[0];
  if(!sheet)throw Error('stale');
  const [guard,rows,level,lib]=await Promise.all([
   persona('check',{sheet}),
   call('catalogo_fichas',{ficha_id:sheet}),
   call('nivel_jogador',{p_ficha:sheet}).catch(()=>null),
   import('./profile.h18.js?rev=84d0e7d')
  ]);
  const f=rows?.find(row=>row.ficha?.id===sheet&&row.ficha.owner_id===uid)?.ficha;
  if(!f||guard.error||!guard.revision)throw Error('stale');
  const {card,privateSlots}=lib.characterProfile(f,level);
  const same=selection?.sheet===sheet&&selection.revision===guard.revision;
  if(selection?.sheet===sheet&&!same)revoke(selection);
  card.key=key;card.label=guard.label;
  inspected={sheet,revision:guard.revision,card,privateSlots,loadedAt:performance.now()};
  return {card,equipped:same,model:same?selection.model:null,variant:same?selection.variant:0};
 }
 async function request(op,item,locked){
  if(op==='sheets')return list(item.force);
  if(op==='sheet')return view(item.key,item.force);
  if(op==='demo'){
   if(locked&&selection)throw Error('locked');
   selection=null;return {ok:true};
  }
  if(op==='equip'){
   const who=inspected;
   if(!who||who.card.key!==item.key||!who.card.models.includes(item.model)||
      !Number.isInteger(item.variant)||!who.card.variants[item.variant])throw Error('stale');
   if(locked&&selection&&selection.sheet!==who.sheet)throw Error('locked');
   await confirm(who);
   if(closed||who!==inspected)throw Error('stale');
   selection={...who,model:item.model,variant:item.variant};
   return {ok:true};
  }
  throw Error('denied');
 }
 function message(op,item){
  if(!selection)return op==='say'?item:null;
  const who=selection;
  if(op==='say')return {...item,...identity(who)};
  const ref=who.privateSlots[item.index];
  if(!ref||!Number.isInteger(item.index)||item.key!==who.card.key||inspected?.sheet!==who.sheet||inspected?.revision!==who.revision)return null;
  return {...identity(who),...ref};
 }
 async function recheck(){
  if(closed||!selection||checking)return;
  checking=true;const who=selection;
  try{await confirm(who)}catch{revoke(who)}finally{checking=false}
 }
 return {request,message,recheck,get equipped(){return !!selection},get identity(){return selection?.sheet||null},
  invalidate(){if(selection)revoke(selection)},
  close(){closed=true;keys.clear();listing=inspected=selection=null}};
}
