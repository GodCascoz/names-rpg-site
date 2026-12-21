import {movable} from '../v6/drag.h18.js?rev=84d0e7d';

export function memories(nav,client){
 if(nav.querySelector('[data-memory18]'))return;
 const trigger=document.createElement('button');
 trigger.className='celestial-button';trigger.type='button';trigger.dataset.memory18='';
 trigger.textContent='Memórias de Sessões';nav.append(trigger);
 trigger.onclick=()=>{
  const box=document.createElement('dialog'),life=new AbortController();
  box.setAttribute('aria-label',trigger.textContent);
  box.style.cssText='padding:18px;width:min(550px,94vw);height:min(610px,84dvh);max-width:95vw;max-height:90dvh;background:#111b2bf7;color:#fbe8c9;border:1px solid #b49665;border-radius:16px;font:15px/1.5 system-ui;overflow-wrap:anywhere';
  const title=document.createElement('div'),body=document.createElement('div');
  title.textContent=trigger.textContent;title.style.cssText='font:23px Georgia;padding-bottom:12px';
  box.append(title,body);document.body.append(box);box.showModal();movable(box,title,life.signal);
  const sub=client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')box.close()});
  box.onclose=()=>{sub.data.subscription.unsubscribe();life.abort();box.remove()};
  function button(parent,label,fn){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.style.cssText='background:#21334a;border:1px solid #81735c;padding:8px;border-radius:8px;color:#fff3d5;font:14px system-ui;cursor:pointer;margin:4px';
   b.onclick=fn;parent.append(b);return b;
  }
  button(title,'Fechar ×',()=>box.close()).style.float='right';
  let epoch=0;
  async function load(id=null,after=0){
   const run=++epoch;
   if(!after)body.replaceChildren();
   try{
    const {data,error}=await client.rpc('ny_lab_hub18',{op:'memories',ticket:null,place:null,item:{id,after}}).abortSignal(AbortSignal.timeout(9000));
    if(run!==epoch||!box.open)return;
    if(error||!data)throw Error();
    if(!id){
     if(!data.list.length)body.textContent='Nenhuma memória salva. Ative o registro ao entrar em uma sessão.';
     for(const s of data.list)button(body,s.title+' · '+s.total,()=>load(s.id));
     return;
    }
    if(!after)button(body,'← Sessões',()=>load());
    for(const m of data.lines){
     const line=document.createElement('p'),name=document.createElement('strong');
     name.style.color=({fala:'#92d9ff',acao:'#ffcf70',pensamento:'#e3b4ff',off:'#a6e4cb'})[m.mode];
     name.textContent=m.name+' · '+({fala:'Fala',acao:'Ação',pensamento:'Pensamento',off:'Off'})[m.mode]+' · '+new Date(m.sent).toLocaleString('pt-BR');
     line.append(name,document.createElement('br'),m.body);body.append(line);
    }
    if(data.lines.length===100)button(body,'Mais mensagens',e=>{e.currentTarget.remove();load(id,data.lines.at(-1).id)});
   }catch{if(run===epoch)body.textContent='Não foi possível abrir suas memórias.'}
  }
  load();
 };
}
