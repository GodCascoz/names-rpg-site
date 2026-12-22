import {bases,reference} from '../v3/catalog.h18.js?rev=afaed6b';
// Loaded by the authenticated parent only, on the first sheet inspection.
import {impactosAvatar, pontuarEscala, d as originPowers, baseDaEscala,
 gridEfeitos, calcularEscala, formaPrincipalGrid} from '../../cartas-ias-134a.h18.js?rev=84d0e7d';

const clean=(s,n=100)=>String(s??'').trim().slice(0,n);
const norm=s=>clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const scale=n=>Number.isInteger(n)&&n>=0&&n<=10?n:0;
const kinds={poder:'Poder',habilidade:'Habilidade',item:'Parafernália'};
function appearance(f){
 const names=[norm(f.nome),norm(f.titulo)];
 if(names.includes('axoloteu')||names.includes('doutoraxio')||names.includes('draxio'))
  return {models:[reference],temporary:false};
 if(names.includes('morrigan'))return {models:['morrigan'],temporary:false};
 return {models:bases,temporary:true};
}

// Show one conditional scenario at a time. Conditional boosts never stack
// across alternatives. Do not infer flight from the prose or from teleportation.
function variants(f){
 const base=baseDaEscala(f),effects=gridEfeitos(f,impactosAvatar(f));
 const principal=formaPrincipalGrid(base,effects);
 const groups=new Map([['','Base']]);
 function key(e){
  if(!e.condicao)return '';
  if(principal?.(e))return 'astral';
  return JSON.stringify([e.grupo||'',e.condicao]);
 }
 for(const e of effects)if(e.condicao)groups.set(key(e),principal?.(e)?'Forma astral':clean(e.condicao,160));
 const options=[];
 for(const [id,label] of groups){
  const applicable=effects.filter(e=>!e.condicao||key(e)===id);
  const bars=calcularEscala(base,applicable,'corrida').bars;
  const values=Object.fromEntries(bars.map(b=>[b.category,scale(b.total)]));
  for(const kind of ['voo','nado']){
   values[kind]=scale(calcularEscala(base,applicable,kind).bars.find(b=>b.category==='velocidade')?.total);
  }
  options.push({label,values});
 }
 if(principal)options.sort((a,b)=>Number(b.label==='Forma astral')-Number(a.label==='Forma astral'));
 return options;
}

export function characterProfile(f,level){
 const techniques=[],privateSlots=[];
 function add(group,name,description,ref){
  if(!name)return;
  const index=privateSlots.length;
  privateSlots.push(ref);
  techniques.push({index,group,name:clean(name,170),description:clean([description].flat().join('\n'),6000),canShare:!!ref});
 }
 for(const [slot,entry] of (f.expositor||[]).entries()){
  if(!Object.hasOwn(kinds,entry?.categoria))continue;
  add(kinds[entry.categoria],entry.titulo,entry.descricao,{slot,source:'expositor',title:entry.titulo});
 }
 for(const [slot,entry] of (f.habilidades_especie||[]).entries()){
  if(entry?.titulo)add('Origem',entry.titulo,entry.descricao,{slot,source:'habilidades_especie',title:entry.titulo});
 }
 for(const p of Object.values(originPowers(f)||{})){
  if(!techniques.some(t=>t.name===clean(p.nome,170)))add('Origem',p.nome,p.descricao,null);
 }
 if(f.poder_especie?.nome&&!techniques.some(t=>t.name===f.poder_especie.nome))
  add('Origem',f.poder_especie.nome,f.poder_especie.descricao,null);
 const threat=Number.isInteger(f.ameaca_fixa)&&f.ameaca_fixa>=1&&f.ameaca_fixa<=5
  ?f.ameaca_fixa:pontuarEscala(f)?.grau;
 const card={...appearance(f),species:clean(f.especie_customizada||f.especie),
  faction:clean(f.faccao?.nome),variants:variants(f),techniques,
  threat:threat>=1&&threat<=5?threat:0,
  level:Number.isInteger(level?.nivel)?level.nivel:null,
  points:Number.isFinite(level?.pontos)?level.pontos*(level.pp_por_sessao===3?1:3):null};
 return {card,privateSlots};
}
