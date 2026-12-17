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
 if(user)mundoInicio(client,user);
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
 if(reads.has(name)||name==="moralidade_ficha"&&!args.p_escolha||["oficina","painel_rp"].includes(name)&&!args.p_gestao||name==="revelacoes_cartas"&&args.p_aviso)return client.rpc(name,args);
 return blocked();
 };
 const overrides={previewBeta:true,rpc,from:t=>readonly(client.from(t),["select"]),storage:{from:t=>readonly(client.storage.from(t),["getPublicUrl","createSignedUrl","createSignedUrls","download"])},functions:{invoke:async()=>blocked()}};
 return new Proxy(client,{get(obj,prop){if(Object.hasOwn(overrides,prop))return overrides[prop];const raw=obj[prop];return typeof raw==="function"?raw.bind(obj):raw}});
}
export async function openLab(client){
 if(client.previewBeta||document.querySelector("#lab-omega"))return;
 const layer=document.createElement("dialog"),status=document.createElement("div"),cancel=document.createElement("button");
 layer.id="lab-omega";layer.setAttribute("aria-label","Instituto Babilônia · Cena experimental");
 status.textContent="Abrindo a Biblioteca dos Mundos…";cancel.textContent="Voltar à Administração";cancel.onclick=()=>layer.close();status.append(cancel);layer.append(status);document.body.append(layer);
 const frame=document.createElement("iframe");
 frame.title="Instituto Babilônia · A página ausente";frame.sandbox="allow-scripts";frame.setAttribute("data-lenis-prevent","");
 const exit=e=>{if(e.source===frame.contentWindow&&e.data==="fechar-babilonia")layer.close()};
 addEventListener("message",exit);
 let tab=null;
 const avatars=async e=>{
  if(e.source!==frame.contentWindow||!layer.open||client.previewBeta||e.data?.channel!=="omega-avatares"||!e.ports[0])return;
  const port=e.ports[0],action=e.data.action;
  if(!["listar","criar","abrir","sync"].includes(action))return;
  if(action==="sync")tab=e.data.item?.tab;
  try{
   const {data,error}=action==="sync"?await client.rpc("sincronizar_ensaio",{p:e.data.item}):await client.rpc("biblioteca_avatares_omega",{p_acao:action,p_item:e.data.item||{}});
   if(error?.code==="42501"){port.postMessage({denied:true});return}if(error||!data)throw Error();
   port.postMessage({data})
  }catch{port.postMessage({error:true})}finally{port.close()}
 };
 addEventListener("message",avatars);
 layer.onclose=()=>{if(tab)Promise.resolve(client.rpc('sincronizar_ensaio',{p:{tab,leave:true}})).catch(()=>{});removeEventListener("message",avatars);removeEventListener("message",exit);layer.remove()};
 layer.showModal();
 try{
 const {data,error}=await client.rpc("abrir_laboratorio_omega");
 if(!layer.open)return;
 if(error||!data?.sala||!data?.sprites||!data?.bg)throw Error();
 frame.srcdoc=data.sala.replace("__BG__",data.bg).replace("__SPRITES__",data.sprites);
 layer.replaceChildren(frame);frame.focus()
 }catch{status.replaceChildren("Não foi possível abrir a cena. Confira a conexão e a permissão para a fase de testes.",cancel)}
}

// Public account controls for the existing N.A.M.E.S page
addEventListener('message',event=>{
 if(event.data!=='reiniciar-mundo'||!event.source)return;
 const jogo=document.querySelector('dialog#lab-omega[open] iframe');
 if(jogo&&event.source===jogo.contentWindow)window.location.reload()
});
function mundoInicio(client,user){
 const player=document.querySelector('#player-area');
 if(!player||document.getElementById('mundo-inicio'))return;
 const css=document.createElement('style');css.textContent=`
 #mundo-inicio{--account-accent:#ffda93;background:linear-gradient(120deg,#422e1e,#24172a);color:#ffe4ac;border-color:#936c40}
 #mundo-inicio svg{width:21px;height:21px}
 .world-profile{width:min(420px,92vw);margin:auto;inset:0;padding:24px;background:#111c24;color:#f1f6ee;border:1px solid #bf985d;border-radius:16px;font:16px/1.45 system-ui;max-height:80dvh;overflow:auto}
 .world-profile h2{font:26px Georgia;color:#ffe2a6}.world-profile p{margin:12px 0}
 .world-profile label{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:12px 0}
 .world-profile input{color:inherit;background:#11262a;width:92px;border:1px solid #658884;border-radius:8px;padding:9px}
 .world-profile button{margin:8px 6px 0 0}
 .world-profile::backdrop{background:#01050bb8}
 #records.abrindo-mundo{opacity:0;pointer-events:none}
 body:has(#lab-omega) dialog.rede-shell:has(.rede-list){width:min(370px,94vw);border-radius:33px;border:6px solid #16222a;box-shadow:0 0 0 1px #677e81,0 20px 90px #000a;margin:auto 2vw auto auto}
 body:has(#lab-omega) .rede-shell:has(.rede-list) .rede-ui{padding:15px}
 .rede-shell:has(.rede-list) .rede-ui:before{display:block;content:'';background:#050c11;width:76px;height:8px;margin:0 auto 16px;border-radius:12px}
 body:has(#lab-omega) .rede-shell:has(.rede-list) h2{font-size:20px}
 .rede-shell.world-card{width:min(415px,94vw);max-height:76dvh;border-color:#997b51}
 .world-card .rede-cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 .world-card details{margin:12px 0;max-height:24dvh;overflow:auto}.world-card summary{cursor:pointer;color:#ffe4ac}
 .world-card img.face-mini{width:70px;height:70px;float:left;object-fit:cover;border-radius:16px;margin-right:14px}
 .world-card section{display:flow-root}.world-card section>a{display:block;clear:both;padding-top:12px}
 `;document.head.append(css);
 const node=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e};
 const action=(label,fn)=>{const b=node('button',label);b.type='button';b.className='account-button';b.onclick=fn;return b};
 const pop=(title,text)=>{const d=node('dialog');d.className='world-profile';d.append(node('h2',title),node('p',text));d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d};
 const home=action('Mundo de Batalha',start);home.id='mundo-inicio';home.setAttribute('aria-haspopup','dialog');home.hidden=true;
 home.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12H22M4 6Q12 10 20 6M4 18Q12 14 20 18"/></svg>');
 player.before(home);
 const records=document.querySelector('#records');
 let entering=false,timer;
 function finish(){entering=false;clearTimeout(timer);records.classList.remove('abrindo-mundo');home.disabled=false;home.lastChild.textContent='Mundo de Batalha'}

// A fábrica usa apenas as fichas da sessão autenticada.
async function abrirFabrica(){
 if(document.getElementById('fabrica-pessoal')||client.previewBeta)return;
 const layer=node('dialog'),frame=node('iframe'),status=node('p','Abrindo a fábrica…');
 layer.id='fabrica-pessoal';layer.style.cssText='position:fixed;margin:auto;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#07191e;color:#dceeea;border:0;padding:0;overflow:hidden';
 frame.title='Fábrica de Avatares';frame.style.cssText='width:100%;height:100%;border:0';frame.setAttribute('sandbox','allow-scripts allow-downloads');
 const close=action('Voltar',()=>layer.close());layer.append(status,close);document.body.append(layer);layer.showModal();
 async function receive(e){
 if(e.source!==frame.contentWindow||!layer.open)return;
 if(e.data==='fechar-fabrica'){layer.close();return}
 if(e.data?.channel!=='fabrica'||!['fila','importar'].includes(e.data.op)||!e.ports[0])return;
 const port=e.ports[0];
 try{const {data,error}=await client.rpc('fabrica_personagem',{p:{...e.data.body,op:e.data.op}});
 if(error)throw error;port.postMessage(data)}
 catch{port.postMessage({problem:'Não foi possível conectar a fábrica. Verifique sua sessão e tente novamente.'})}
 finally{port.close()}
 }
 layer.onclose=()=>{removeEventListener('message',receive);layer.remove()};
 try{
 const {data,error}=await client.rpc('fabrica_personagem',{p:{op:'abrir'}});
 if(!layer.open)return;if(error||!data?.app)throw Error();
 addEventListener('message',receive);frame.srcdoc='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><script>'+data.app+'</script></body></html>';
 layer.replaceChildren(frame);frame.focus()
 }catch{status.textContent='Não foi possível abrir a fábrica. Confira o login e tente novamente.'}
}
async function editarCondicoes(){
 const d=pop('Condições e moralidade',''),status=d.querySelector('p'),top=node('div'),panel=node('div');
 d.style.width='min(670px,94vw)';d.style.maxHeight='91dvh';d.style.overscrollBehavior='contain';d.setAttribute('data-lenis-prevent','');
 const style=node('style');d.classList.add('omega-editor');
 style.textContent=`.omega-editor label{display:block;font:14px/1.45 system-ui;color:#a5e8d4}.omega-editor :is(input,select,textarea){display:block;box-sizing:border-box;margin-top:5px;width:100%;padding:10px;border:1px solid #40625e;border-radius:8px;color:#f2f4e7;background:#0c2027;font:16px/1.4 system-ui}.omega-editor textarea{resize:vertical;min-height:92px}.omega-editor .ed-actions{position:sticky;bottom:-24px;padding:9px 0;background:#111c24;border-top:1px solid #385354}.omega-editor button{white-space:normal;height:auto;min-height:40px}.omega-editor p{font:14px/1.45 system-ui}.omega-editor strong{color:#ffe3ae}.omega-editor .ed-split{display:grid;grid-template-columns:1fr 1fr;gap:14px}.omega-editor button:disabled{opacity:.55}`;
 const close=action('Fechar',()=>d.close());d.append(style,top,panel,close);status.setAttribute('role','status');status.textContent='Lendo fichas…';
 let dirty=false,loading=false;
 const discard=()=>!dirty||confirm('Descartar as alterações ainda não salvas?');
 d.oncancel=e=>{if(loading||!discard())e.preventDefault()};
 close.onclick=()=>{if(!loading&&discard())d.close()};
 function field(root,label,element){const l=node('label',label);l.append(element);root.append(l);return element}
 function list(root,label,options){const x=field(root,label,node('select'));for(const [v,t] of options)x.add(new Option(t,v));return x}
 const message=e=>e?.message||'Não foi possível concluir. Verifique a conexão.';
 try{
 const {data,error}=await client.rpc('editar_condicoes_omega',{p:{op:'menu'}});if(error)throw error;
 const {fichas,modelos}=data;
 if(!fichas.length){status.textContent='Nenhuma ficha encontrada.';return}
 status.textContent='Edite a condição individual. Os modelos gerais e os registros de RP são preservados.';
 const fichasBox=list(top,'Personagem',fichas.map(v=>[v.id,v.nome]));
 const slot=node('div');top.append(slot);let atual,registro;
 async function loadFicha(){
 const id=fichasBox.value;if(!discard()){fichasBox.value=atual;return}
 dirty=false;atual=id;loading=true;fichasBox.disabled=true;slot.replaceChildren();panel.textContent='Consultando condições…';
 try{const r=await client.rpc('condicoes_ficha',{p_ficha:id});if(r.error)throw r.error;show(r.data)}
 catch(e){panel.textContent=message(e);panel.append(action('Tentar novamente',loadFicha))}
 finally{fichasBox.disabled=false;loading=false}
 }
 function show(rows,focus){
 slot.replaceChildren();panel.replaceChildren();
 if(!rows.length){panel.textContent='Nenhuma condição nesta ficha. Use a aba Condições do personagem para criar a primeira.';return}
 const choose=list(slot,'Condição',rows.map(v=>[v.id,(v.moralidade?v.moralidade+' · ':'')+v.titulo+(v.resolvida?' • Resolvida':'')]));
 if(focus)choose.value=focus;
 function edit(){
 if(!discard()){choose.value=registro;return}
 dirty=false;registro=choose.value;const c=rows.find(v=>v.id===registro);panel.replaceChildren();
 const form=node('form'),controls={},note=node('p'),bar=node('div');panel.append(form);
 form.oninput=()=>dirty=true;form.onchange=()=>dirty=true;
 let moral;
 if(c.moralidade){
 moral=list(form,'Moralidade',modelos.map(m=>[m.moralidade,m.moralidade]));moral.value=c.moralidade;
 const hint=node('p','Trocar a moralidade mantém o texto atual. Para usar os efeitos da nova reputação, aplique o modelo antes de salvar.');
 const apply=action('Aplicar modelo de moralidade',()=>{
 if(!confirm('Substituir os textos e o símbolo pelo modelo escolhido? O acompanhamento será preservado.'))return;
 const m=modelos.find(v=>v.moralidade===moral.value);
 for(const k of ['titulo','acontecimento','positivo','negativo','resolucao','icone'])controls[k].value=m[k]||'';
 controls.duracao.value='Até o mestre reconhecer uma mudança de reputação';dirty=true
 });form.append(hint,apply)
 }
 const pair=node('div');pair.className='ed-split';form.append(pair);
 controls.icone=list(pair,'Símbolo',Object.entries({star:'Estrela',eternidade:'Eternidade',infinito:'Infinito',tribunal:'Tribunal',morte:'Morte',portal:'Portal',eclipse:'Eclipse',chama:'Chama',olho:'Olho',cristal:'Cristal',asas:'Asas',vinculo:'Vínculo'}));controls.icone.value=c.icone;
 const state=list(pair,'Estado',[['false','Ativa'],['true','Resolvida']]);state.value=String(c.resolvida);
 for(const [k,label,max] of [['titulo','Nome da condição',90],['acontecimento','Acontecimento e consequência',500],['positivo','Efeito positivo',1500],['negativo','Efeito negativo',1500],['duracao','Duração',120],['resolucao','Como resolver',1500],['acompanhamento','Acompanhamento do mestre',2000]]){
 const x=field(form,label,node(max>120?'textarea':'input'));controls[k]=x;x.value=c[k]||'';x.maxLength=max;x.required=!['positivo','negativo','acompanhamento'].includes(k)
 }
 form.append(node('p','Registros de RP aprovados · '+(c.aprovados||0)));
 bar.className='ed-actions';note.setAttribute('role','status');const save=node('button','Salvar na ficha');save.type='submit';save.className='account-button';
 const back=action('Fechar',()=>close.click());bar.append(note,save,back);form.append(bar);
 if(focus===c.id)note.textContent='Condição salva na ficha.';
 form.onsubmit=async e=>{
 e.preventDefault();if(loading)return;
 const payload=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value.trim()]));
 if(!payload.positivo&&!payload.negativo){note.textContent='Informe pelo menos um efeito.';return}
 if(moral&&moral.value!==c.moralidade&&!confirm('Alterar a moralidade de '+c.moralidade+' para '+moral.value+' nesta ficha?'))return;
 const inputs=[...d.querySelectorAll('button,input,select,textarea')];inputs.forEach(x=>x.disabled=true);loading=true;note.textContent='Salvando…';
 try{
 const r=await client.rpc('editar_condicoes_omega',{p:{...payload,op:'editar',id:c.id,ficha:atual,versao:c.versao,resolvida:state.value==='true',moralidade:moral?.value||null}});
 if(r.error)throw r.error;dirty=false;show(r.data,c.id);status.textContent='Condição salva em '+fichasBox.selectedOptions[0].textContent+'.';d.scrollTop=0
 }catch(e){note.textContent=message(e)}finally{loading=false;inputs.forEach(x=>x.disabled=false)}
 };
 }
 choose.onchange=edit;edit()
 }
 fichasBox.onchange=loadFicha;await loadFicha()
 }catch(e){status.textContent=message(e)}
}
async function conferirEscalas(){
 const d=pop('Escalas das fichas','Consultando os impactos por fonte…'),msg=d.querySelector('p'),box=node('div'),close=action('Fechar',()=>d.close()),save=action('Aplicar escalas revisadas',()=>run(true));
 d.style.width='min(610px,92vw)';d.setAttribute('data-lenis-prevent','');save.hidden=true;d.append(save,close,box);
 async function run(apply){
 save.disabled=true;
 try{
 const {data,error}=await client.rpc('revisar_escalas_fichas',{aplicar:apply});if(error)throw error;
 box.replaceChildren();let pending=data.filter(x=>x.pendente).length;
 msg.textContent=(apply?'Escalas salvas. ':'')+(pending?pending+' fichas com ajustes revisados. A aplicação preserva as descrições e os níveis dos personagens.':'Escalas registradas por fonte. A base da espécie é calculada na ficha.');
 save.hidden=!pending;
 for(const row of data){
 const card=node('details'),sum=node('summary',row.nome+' · '+(row.pendente?'Revisar':row.total+' impactos'));sum.style.cssText='cursor:pointer;color:#ffe2ae;padding:12px 0;border-top:1px solid #315052';
 card.append(sum);if(!row.total)card.append(node('p','Sem impactos individuais registrados.'));
 for(const item of row.fontes||[]){card.append(node('strong',item.titulo));for(const e of item.escalas||[])card.append(node('p',[e.categoria,['','I','II','III','IV','V','VI','VII','VIII'][e.nivel],e.modo,e.condicao,e.detalhe].filter(Boolean).join(' · ')))}
 box.append(card)
 }
 }catch(e){msg.textContent=e.message||'Não foi possível conferir as escalas.'}finally{save.disabled=false}
 }
 await run(false)
}
function factoryNav(){
 try{if(client.previewBeta||sessionStorage.getItem(key)===user)return}catch{return}
 const adm=records.querySelector('.records-administration .records-workspace-nav');
 if(adm&&!adm.querySelector('[data-editar-condicoes]')){
 const b=action('Condições e moralidade',editarCondicoes);b.className='celestial-button';b.dataset.editarCondicoes='1';const es=action('Escalas das fichas',conferirEscalas);es.className='celestial-button';adm.append(b,es)
 }
 const nav=records.querySelector('.records-player .records-workspace-nav');
 if(nav&&!nav.querySelector('[data-fabrica]')){
 const b=action('Fábrica de Avatares',abrirFabrica);b.className='celestial-button';b.dataset.fabrica='1';nav.append(b)
 }

}

 function redraw(){
 factoryNav();
 home.hidden=player.hidden;
 const nav=records.querySelector('.records-player .records-workspace-nav');
 const buttons=records.querySelectorAll('.records-workspace-nav button');
 for(const b of buttons)for(const t of b.childNodes)if(t.nodeType===3&&/^sala (de )?teste$/i.test(t.textContent.trim()))t.textContent='Mundo de Batalha';
 if(!entering||!nav)return;
 const b=[...nav.querySelectorAll('button.celestial-button')].find(x=>x.textContent.trim()==='Mundo de Batalha');
 finish();
 if(b){b.click();if(document.querySelector('#lab-omega'))records.close()}
 else{records.close();const d=pop('Mundo de Batalha','Nesta fase, o acesso está habilitado para os ranks Sigma, Alfa e Ômega.');d.append(action('Voltar',()=>d.close()))}
 }
 function start(){
 if(entering||records.open)return;entering=true;home.disabled=true;home.lastChild.textContent='Abrindo Jackson Square…';records.classList.add('abrindo-mundo');
 timer=setTimeout(finish,12000);player.click()
 }
 new MutationObserver(redraw).observe(records,{subtree:true,childList:true});
 new MutationObserver(redraw).observe(player,{attributes:true,attributeFilter:['hidden']});redraw();
 records.addEventListener('close',finish);factoryNav();
 async function altura(){
 if(!user||sessionStorage.getItem(key)===user)return;
 const {data,error}=await client.rpc('preferencias_ficha',{p:{}});
 if(error||!Array.isArray(data))return;
 const faltam=data.filter(f=>!f.cm);if(!faltam.length)return;
 function ready(){
 if(document.querySelector('dialog[open]')||player.hidden||document.querySelector('#loader')?.getClientRects().length){setTimeout(ready,1800);return}
 const d=pop('Complete sua ficha','Qual é a altura de cada personagem em centímetros?'),entries=[];
 for(const f of faltam){const row=node('label',f.alias+' · '+(f.minCm??151)+' a '+(f.maxCm??300)+' cm'),input=node('input');input.type='number';input.min=f.minCm??151;input.max=f.maxCm??300;input.placeholder='170';input.required=true;row.append(input);entries.push([f,input]);d.append(row)}
 const note=node('p'),save=action('Salvar',async()=>{if(entries.some(([,i])=>!i.reportValidity()))return;save.disabled=true;try{for(const [f,i] of entries){const r=await client.rpc('preferencias_ficha',{p:{id:f.id,cm:+i.value}});if(r.error)throw r.error}d.close()}catch{note.textContent='Não foi possível salvar. Confira os valores.'}finally{save.disabled=false}});
 d.append(note,save,action('Agora não',()=>d.close()))
 }
 ready()
 }
 altura().catch(()=>{})
}

