const key="names:previa-beta:v1";
export function switchView(user,enable){
 try{if(enable)sessionStorage.setItem(key,user);else sessionStorage.removeItem(key)}
 catch{alert("O navegador bloqueou a troca de visão nesta aba. Abra o site diretamente para continuar.");return}
 history.replaceState(history.state,"",enable?"#area-jogador":"#administracao");location.reload();
}
export function clearView(){try{sessionStorage.removeItem(key)}catch{}}
let timer;
export function blocked(){
 const scope=[...document.querySelectorAll("dialog[open]")].pop()||document.body;
 let note=document.getElementById("beta-notice")||document.createElement("div");
 note.id="beta-notice";note.setAttribute("role","status");scope.append(note);
 note.textContent="Visão do jogador em modo de leitura. Volte à Administração para fazer alterações.";
 clearTimeout(timer);timer=setTimeout(()=>note.remove(),4200);
 return {data:null,error:{code:"23514",message:note.textContent}};
}
export function showReturn(canLeave){
 for(const host of [document.body,document.querySelector("#records .records-scroll")]){
 const bar=document.createElement("div"),label=document.createElement("span"),exit=document.createElement("button");
 bar.className="beta-bar";label.textContent="Visão do jogador · Somente leitura";
 exit.type="button";exit.textContent="Voltar ao site";
 exit.onclick=()=>{if(canLeave())switchView(null,false)};
 bar.append(label,exit);host.prepend(bar);
 }
}
const reads=new Set(["regras_de_ficha","catalogo_fichas","catalogo_fichas_por_aba","titulos_fichas","fichas_para_relacao","nivel_jogador","condicoes_ficha","meus_registros_operacionais","prompts_de_imagem","sessoes_painel","biblioteca_jogador","avisos_acesso"]);
function readonly(source,allowed){
 return new Proxy(source,{get(t,k){
 const fn=t[k];if(typeof fn!=="function")return fn;
 if(allowed.includes(k))return fn.bind(t);
 return ()=>{throw blocked().error};
 }});
}
export async function previewClient(client,user){
 try{if(!user||sessionStorage.getItem(key)!==user)return client}catch{return client}
 const {data,error}=await client.from("profiles").select("rank").eq("id",user).single();
 if(error)throw error;
 if(data?.rank!=="admin"){clearView();return client}
 const rpc=async(name,args={})=>{
 if(name==="colecao_celestial"){
 const response=await client.rpc(name,args);if(response.error)return response;
 return {...response,data:response.data.map(c=>!c.nome||!c.tipo||c.tipo==="Rank Ω"?{numero:c.numero}:{...c,omega:false})};
 }
 if(name==="revelacoes_cartas"&&(args.p_vista||!args.p_aviso))return {data:[],error:null};
 if(["guia_jogador","novidades_biblioteca","aviso_vilao"].includes(name))return {data:true===args.p_ocultar,error:null};
 if((name==="rede_babilonia"&&args.p?.op==="cartas")||reads.has(name)||name==="moralidade_ficha"&&!args.p_escolha||["oficina","painel_rp"].includes(name)&&!args.p_gestao||name==="revelacoes_cartas"&&args.p_aviso)return client.rpc(name,args);
 return blocked();
 };
 const overrides={previewBeta:true,rpc,from:t=>readonly(client.from(t),["select"]),storage:{from:t=>readonly(client.storage.from(t),["getPublicUrl","createSignedUrl","createSignedUrls","download"])},functions:{invoke:async()=>blocked()}};
 return new Proxy(client,{get(obj,prop){if(Object.hasOwn(overrides,prop))return overrides[prop];const raw=obj[prop];return typeof raw==="function"?raw.bind(obj):raw}});
}
export async function openLab(client,trade,art,startTrade=false){
 if(client.previewBeta||document.querySelector("#lab-omega"))return;
 const layer=document.createElement("dialog"),status=document.createElement("div"),cancel=document.createElement("button");
 layer.id="lab-omega";layer.setAttribute("aria-label","N.A.M.E.S · Modo jogador");
 status.textContent="Abrindo Jackson Square · Nova Orleans…";cancel.textContent="Voltar ao site";cancel.onclick=()=>layer.close();status.append(cancel);layer.append(status);document.body.append(layer);
 const frame=document.createElement("iframe");
 frame.title="Nova Orleans · Modo jogador";frame.sandbox="allow-scripts";frame.setAttribute("data-lenis-prevent","");
 const exit=e=>{
  if(!layer.open||!e.source||e.source!==frame.contentWindow)return;
  if(e.data==="fechar-babilonia")layer.close();
  if(e.data==="consultar-reinicio")frame.contentWindow.postMessage("reinicio-habilitado","*");
  if(e.data==="recarregar-babilonia")window.location.reload()
 };
 addEventListener("message",exit);
 let tab=null;
 const avatars=async e=>{
  if(e.source!==frame.contentWindow||!layer.open||client.previewBeta||e.data?.channel!=="omega-avatares"||!e.ports[0])return;
  const port=e.ports[0],action=e.data.action;
  if(!["listar","criar","abrir","sync"].includes(action))return;
  if(action==="sync"&&e.data.item?.tab)tab=e.data.item.tab;
  try{
   const {data,error}=action==="sync"?await client.rpc("sincronizar_ensaio",{p:e.data.item}):await client.rpc("biblioteca_avatares_omega",{p_acao:action,p_item:e.data.item||{}});
   if(error?.code==="42501"){port.postMessage({denied:true});return}if(error||!data)throw Error();
   port.postMessage({data})
  }catch{port.postMessage({error:true})}finally{port.close()}
 };
 addEventListener("message",avatars);
 const mobileWindow=matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1100px), (max-height:500px) and (max-width:980px)'),viewport=window.visualViewport;
 let viewFrame=0,lastSize='';
 function resizeWindow(){
  viewFrame=0;
  if(!mobileWindow.matches||!viewport){
   if(lastSize){for(const property of ['inset','margin','width','height','max-width','max-height','min-height','transform'])layer.style.removeProperty(property);frame.style.removeProperty('height');lastSize=''}
   return
  }
  if(viewport.scale>1.02)return;
  const x=Math.round(viewport.offsetLeft),y=Math.round(viewport.offsetTop),w=Math.round(viewport.width),h=Math.round(viewport.height);
  const size=[x,y,w,h].join();if(h<140||size===lastSize)return;lastSize=size;
  for(const [key,val] of Object.entries({inset:y+'px auto auto '+x+'px',margin:'0',transform:'none','max-width':'none','max-height':'none','min-height':'0',height:h+'px',width:w+'px'}))layer.style.setProperty(key,val,'important');
  frame.style.setProperty('height','100%','important')
 }
 const queueView=()=>{if(!viewFrame)viewFrame=requestAnimationFrame(resizeWindow)};
 const watch=[[window,'resize'],[viewport,'resize'],[viewport,'scroll'],[mobileWindow,'change']];
 for(const [target,type] of watch)target?.addEventListener(type,queueView);
 resizeWindow();
 layer.onclose=()=>{cancelAnimationFrame(viewFrame);for(const [target,type] of watch)target?.removeEventListener(type,queueView);if(tab)Promise.resolve(client.rpc('sincronizar_ensaio',{p:{tab,leave:true}})).catch(()=>{});removeEventListener("message",avatars);removeEventListener("message",exit);layer.remove()};
 layer.showModal();
 try{
 const {data,error}=await client.rpc("abrir_laboratorio_omega");
 if(!layer.open)return;
 if(error||!data?.sala||!data?.sprites||!data?.bg)throw Error();
 frame.srcdoc=data.sala.replace("__BG__",data.bg).replace("__SPRITES__",data.sprites);
 layer.replaceChildren(frame);frame.focus();connect(client,frame,layer,trade,art);if(startTrade)social(client,null,{op:"trocas"},trade)
 }catch{status.replaceChildren("Não foi possível abrir a cena. Confira a conexão e a permissão para a fase de testes.",cancel)}
}

const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node};
const btn=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b};
const style=el('style',`
dialog.rede-shell{background:#08181c;color:#ecf7f3;position:fixed;inset:0;margin:auto;width:min(680px,95vw);max-height:90dvh;padding:0;border:1px solid #54736d;border-radius:18px;overflow:auto;overscroll-behavior:contain}
dialog.rede-shell::backdrop{background:#02080bbe;backdrop-filter:blur(5px)}
.rede-ui{box-sizing:border-box;padding:clamp(14px,3vw,24px);color:#eef9f3;background:radial-gradient(ellipse at 100% 0,#153c3d,transparent 60%),#08181c;font:400 16px/1.45 system-ui;overflow-wrap:anywhere;min-width:0}
.rede-ui *{box-sizing:border-box}
.rede-ui :is(h2,h3,h4,p){margin:0 0 12px;color:inherit;text-align:left}
.rede-ui h2{font:500 28px/1.2 Georgia,serif;margin:0}
.rede-ui h3{color:#a2dfcb;font:600 14px/1.5 system-ui;text-transform:uppercase;letter-spacing:.08em;margin-top:18px}
.rede-ui :is(button,input,select,textarea){font:inherit;color:inherit;background:#102c30;border:1px solid #44625d;border-radius:9px;padding:9px 12px;min-width:0;max-width:100%}
.rede-ui button{font-size:14px;cursor:pointer}
.rede-ui button:hover,.rede-ui button:focus-visible{background:#25534c;border-color:#93e2c6}
.rede-ui button:disabled{opacity:.55}
.rede-ui textarea{flex:1;resize:vertical}
.rede-ui small,.rede-ui p{color:#b8cfc8;font-size:14px}
.rede-row,.rede-ui article,.rede-ui form{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:9px 0}
.rede-row>:first-child,.rede-ui article>strong{flex:1;min-width:100px}
.rede-ui article{border-bottom:1px solid #32504b}
.rede-ui label{display:block;padding:6px 0}
.rede-ui input[type=checkbox]{margin-right:10px;accent-color:#81e4b9}
.rede-ui [role=status]{color:#f2cf88}
.rede-list{display:flex;flex-direction:column;gap:10px;height:min(44dvh,400px);overflow:auto;padding:10px 6px;overscroll-behavior:contain}
.rede-list>div{max-width:88%;padding:10px 14px;background:#153236;border-radius:14px 14px 14px 2px;align-self:flex-start;white-space:pre-wrap}
.rede-list>div.mine{align-self:flex-end;background:#184a3e;border-radius:14px 14px 2px 14px}
.rede-list small{display:block;color:#b8dcd1;margin-bottom:4px}
.rede-list.is-whisper>div{border:1px solid #917da9;background:#29223c}
.rede-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(135px,100%),1fr));gap:14px}
.rede-cards figure{margin:0;position:relative;display:flex;flex-direction:column;overflow:hidden;background:#09191d;border:1px solid #907b51;border-radius:12px}
.rede-cards .arc-art{display:grid;position:relative;inset:auto;width:100%;height:auto;aspect-ratio:3/4;overflow:hidden;place-items:center}
.rede-cards .arc-art>*{width:100%;height:100%;object-fit:cover}
.rede-cards figcaption{padding:10px 4px;text-align:center;color:#f6e2ad;font:500 16px Georgia,serif}
`);document.head.append(style);
async function call(client,p){
 const {data,error}=await client.rpc('rede_babilonia',{p});
 if(error)throw Error(error.code==='P0001'?error.message:'Não foi possível conectar. Tente novamente.');
 return data
}
export function cards(client,box,dst,art){
 const grid=el('div','Carregando cartas…','rede-cards');box.append(grid);
 call(client,{op:'cartas',dst}).then(rows=>{
 grid.replaceChildren();if(!rows.length)grid.textContent='Nenhuma carta na coleção.';
 for(const card of rows){const fig=el('figure');fig.dataset.tab=card.aba;fig.append(art(client,card),el('figcaption',card.nome));grid.append(fig)}
 }).catch(e=>grid.replaceChildren(btn('Tentar novamente',()=>{grid.remove();cards(client,box,dst,art)})))
}
function modal(){
 const d=el('dialog',null,'rede-shell');d.setAttribute('data-lenis-prevent','');d.setAttribute('aria-label','Biblioteca dos Mundos');document.body.append(d);
 d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return d
}
export function social(client,host,request={},trade,seen=()=>{}){
 if(client.previewBeta){if(host)host.textContent='Conversas indisponíveis na prévia.';return}
 const d=host?null:modal(),root=el('div',null,'rede-ui'),head=el('div',null,'rede-row'),h=el('h2'),main=el('div'),note=el('p');
 (host||d).replaceChildren(root);root.setAttribute('data-lenis-prevent','');head.append(h);if(d)head.append(btn('Fechar',()=>d.close()));
 note.setAttribute('role','status');root.append(head,note,main);
 let rev=0,timer,state,locked=false;
 function view(name,back=true){
 clearTimeout(timer);rev++;h.textContent=name;note.textContent='';main.replaceChildren();
 if(back)main.append(btn('Todas as conversas',()=>home()));return rev
 }
 function fail(e){note.textContent=e.message||'Tente novamente.'}
 async function act(p,done=()=>home()){
 if(locked)return;locked=true;const id=rev;
 try{const out=await call(client,p);if(id===rev)await done(out)}catch(e){fail(e)}finally{locked=false}
 }
 function section(name){main.append(el('h3',name))}
 function line(name,...actions){const row=el('article');row.append(el('strong',name),...actions);main.append(row)}
 function relation(src,dst,name,current){
 view('Atribuir relação');section(name);main.append(el('p','Esta escolha registra como seu personagem vê o outro. Só você vê essa relação.'));
 for(const text of ['Amigo','Inimigo','Indiferente','Casal','Rivais'])main.append(btn((current===text?'✓ ':'')+text,()=>act({op:'relacao',src,dst,text},()=>home('Relação salva.'))))
 }
 function createGroup(){
 view('Novo grupo');section('Nome do canal');const input=el('input');input.maxLength=56;input.placeholder='Ex. Equipe do Átrio';main.append(input);section('Escolha seus amigos');
 const choices=[];
 for(const x of state.lacos.filter(x=>x.aceito)){const label=el('label'),check=el('input');check.type='checkbox';check.value=x.id;label.append(check,document.createTextNode(x.nome));main.append(label);choices.push(check)}
 main.append(btn('Criar canal',()=>{const text=input.value.trim();if(!text){note.textContent='Escolha um nome para o grupo.';return}act({op:'criar',text,members:choices.filter(c=>c.checked).map(c=>c.value)},res=>chat('grupo',{id:res.id,nome:text}))}))
 }
 function chat(type,x){
 const id=view((type==='sussurro'?'Sussurro · ':'')+x.nome),filter=type==='grupo'?{group:x.id,type}:type==='moderacao'?{type}:{to:x.id,type};
 const log=el('div',null,'rede-list'+(type==='sussurro'||type==='moderacao'?' is-whisper':''));log.setAttribute('role','log');
 if(type==='sussurro')main.append(el('p','Visível para vocês dois e a Administração Ômega. Para enviar, estejam na mesma sala.'));
 if(type==='grupo'){if(x.pessoas)main.append(el('p',x.pessoas));main.append(btn('Sair do grupo',()=>{if(confirm('Sair de '+x.nome+'?'))act({op:'sair',group:x.id})}))}
 main.append(log);let last=-1,version=0;
 function draw(rows){
 if(id!==rev)return;const end=rows.at(-1)?.id||0;if(end===last)return;
 const bottom=last<0||log.scrollHeight-log.scrollTop-log.clientHeight<65||rows.at(-1)?.minha;
 last=end;log.replaceChildren();if(!rows.length)log.append(el('p','Ainda não há mensagens.'));
 for(const m of rows){const item=el('div',null,m.minha?'mine':'');item.append(el('small',m.nome+(type==='moderacao'?' para '+m.destino:'')+' · '+new Date(m.criado).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})),document.createTextNode(m.corpo));log.append(item)}
 if(bottom)log.scrollTop=log.scrollHeight
 }
 async function poll(){
 if(!root.isConnected||id!==rev||d&&!d.open)return;
 const n=++version;try{if(!document.hidden){const rows=await call(client,{op:'ler',...filter});if(n===version&&id===rev)draw(rows)}}catch(e){if(id===rev)fail(e)}
 if(id===rev&&root.isConnected)timer=setTimeout(poll,3500)
 }
 if(type!=='moderacao'){
 const form=el('form'),input=el('textarea'),send=el('button','Enviar');input.maxLength=type==='sussurro'?300:1200;input.rows=2;input.placeholder=type==='sussurro'?'Escreva um sussurro…':'Mensagem…';input.setAttribute('aria-label',input.placeholder);form.append(input,send);main.append(form);
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}};
 let nonce,previous;form.onsubmit=async e=>{e.preventDefault();const text=input.value.trim();if(!text||send.disabled)return;send.disabled=true;input.readOnly=true;
 try{if(!nonce||previous!==text){nonce=crypto.randomUUID();previous=text}const rows=await call(client,{...filter,op:'enviar',text,key:nonce});nonce=null;if(id===rev){version++;draw(rows);input.value='';note.textContent=''}}catch(e){if(id===rev)fail(e)}finally{send.disabled=false;input.readOnly=false;input.focus()}}
 input.focus()
 }
 poll()
 }
 async function home(message=''){
 const id=view('Conversas',false);note.textContent='Carregando…';
 try{const data=await call(client,{op:'inicio'});if(id!==rev)return;state=data;seen(data.ultima);note.textContent=message;
 const friends=data.lacos.filter(x=>x.aceito);
 main.append(btn('Atualizar',()=>home()));if(friends.length)main.append(btn('Novo grupo',createGroup));
 if(trade)main.append(btn('Trocar cartas',()=>trades()));
 const invites=data.lacos.filter(x=>!x.aceito);if(invites.length)section('Convites');
 for(const x of invites)line(x.nome,...(x.enviei?[]:[btn('Aceitar',()=>act({op:'aceitar',to:x.id}))]),btn(x.enviei?'Cancelar convite':'Recusar',()=>act({op:'remover',to:x.id})));
 section('Amigos');if(!friends.length)main.append(el('p','Clique em outro jogador na sala e escolha Adicionar amizade. Depois do aceite, vocês podem conversar e criar grupos.'));
 for(const x of friends)line(x.nome,btn('Mensagem',()=>chat('direta',x)),btn('Desfazer amizade',()=>{if(confirm('Desfazer amizade com '+x.nome+'?'))act({op:'remover',to:x.id})}));
 if(data.grupos.length)section('Grupos');for(const x of data.grupos)line(x.nome,btn('Abrir canal',()=>chat('grupo',x)));
 if(data.sussurros.length||data.admin)section('Sussurros');
 for(const x of data.sussurros)line(x.nome,btn('Abrir sussurro',()=>chat('sussurro',x)));
 if(data.admin)main.append(btn('Moderação de sussurros',()=>chat('moderacao',{nome:'Moderação · Sussurros'})));
 if(data.relacoes.length)section('Relações dos personagens');for(const r of data.relacoes)line(r.origem+' e '+r.destino,btn(r.tipo,()=>relation(r.src,r.dst,r.destino,r.tipo)))
 }catch(e){fail(e);main.append(btn('Tentar novamente',()=>home()))}
 }
 function trades(to){const id=view('Negociação de cartas');const body=el('div'),aside=el('div');main.append(body,aside);trade(client,body,aside,'trocas',()=>root.isConnected&&rev===id,to)}
 if(request.op==='direta')chat('direta',{id:request.to,nome:request.name});else if(request.op==='sussurro')chat('sussurro',{id:request.to,nome:request.name});
 else if(request.op==='relacao')relation(request.src,request.dst,request.name);
 else if(request.op==='pedir'){view('Adicionar amizade');line(request.name,btn('Enviar convite',()=>act({op:'pedir',to:request.to},()=>home('Convite enviado.'))))}
 else if(request.op==='trocas'&&trade)trades(request.to);
 else home();
 return d
}

export function connect(client,frame,layer,trade,art){
 let last=null,active,polling=false;
 function mark(n){last=n;frame.contentWindow?.postMessage({channel:'rede-aviso',new:false},'*')}
 const handler=async event=>{
 if(event.source!==frame.contentWindow||!layer.open||active?.open||event.data?.channel!=='rede-babilonia'||client.previewBeta)return;
 const req=event.data;
 if(req.op==='ficha'){
 if(!/^[0-9a-f-]{36}$/i.test(req.dst))return;
 const d=active=modal(),root=el('div',null,'rede-ui'),head=el('div',null,'rede-row'),h=el('h2','Ficha'),box=el('section','Carregando…');
 head.append(h,btn('Fechar',()=>d.close()));root.append(head,box);d.append(root);
 const {data,error}=await client.rpc('catalogo_fichas',{ficha_id:req.dst});
 const f=data?.[0]?.ficha;if(error||!f){box.textContent='Ficha indisponível.';return}
 h.textContent=f.titulo||f.nome;box.replaceChildren(el('p',[f.nome,f.sobrenome].filter(Boolean).join(' ')+' · '+(f.especie_customizada||f.especie||'')));
 d.classList.add('world-card');
 if(f.icone_path||f.retrato_path){const photo=el('img',null,'face-mini');photo.alt='';photo.src=client.storage.from('fichas').getPublicUrl(f.icone_path||f.retrato_path).data.publicUrl;box.prepend(photo)}
 if(f.historia){const story=el('details');story.append(el('summary','História'),el('p',f.historia));box.append(story)}
 const link=el('a','Abrir ficha completa em outra aba');link.href='#ficha/'+req.dst;link.target='_blank';link.rel='noopener';link.style.color='#96e6ca';const gallery=el('details');gallery.append(el('summary','Cartas'));box.append(link,gallery);gallery.ontoggle=()=>{if(gallery.open&&gallery.children.length===1)cards(client,gallery,req.dst,art)}
 }else if(['inicio','pedir','sussurro','relacao','trocas','direta'].includes(req.op))active=social(client,null,req,trade,mark)
 };
 async function check(){
 if(document.hidden||!layer.open||polling)return;polling=true;
 try{const r=await call(client,{op:'novas'});if(last===null)last=r.ultima;
 if(r.ultima>last||r.convites>0)frame.contentWindow?.postMessage({channel:'rede-aviso',new:true},'*')}catch{}finally{polling=false}
 }
 window.addEventListener('message',handler);const tick=setInterval(check,6000);check();
 layer.addEventListener('close',()=>{clearInterval(tick);active?.close();window.removeEventListener('message',handler)},{once:true})
}