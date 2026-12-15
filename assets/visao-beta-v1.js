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
