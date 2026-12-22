import {movable} from '../v6/drag.h18.js?rev=84d0e7d';
import {memories} from '../v18/memories.h18.js?rev=84d0e7d';
import {connect} from '../v5/link.h18.js?rev=afaed6b';
// Integração unilateral. Somente o site tem acesso ao cliente autenticado.
const ID = 'names-ny-lab-v3';
let current;

async function grant(client, uid) {
  if (!uid || client.previewBeta) return null;
  const timer = AbortSignal.timeout(8000);
  try {
    const {data, error} = await client.rpc('ny_lab_access_v15').abortSignal(timer);
    if (error || client.previewBeta || data?.version !== 15 || data.uid !== uid ||
        !["admin"].includes(data.access) || !Number.isInteger(data.ttl) ||
        data.ttl < 1 || data.ttl > 60 || typeof data.briefing !== 'string' ||
        !data.briefing.trim() || data.briefing.length > 720) return null;
    return data;
  } catch { return null; }
}

export async function attach(nav, client, uid) {
  const initial=await grant(client,uid);
  if (!initial || !nav?.isConnected ||
      nav.querySelector('[data-ny-lab]')) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'celestial-button';
  trigger.dataset.nyLab = 'v1';
  trigger.setAttribute('aria-haspopup','dialog');
  const icon = document.createElement('span');
  icon.className = 'records-nav-icon';
  icon.setAttribute('aria-hidden','true');
  icon.textContent = '◎';
  trigger.append(icon, 'Jogar');
  nav.append(trigger);memories(nav,client);
  trigger.onclick = () => open(trigger, client, uid);
  if(initial.access!=='admin')return;
  for(const [mode,title] of [['world','World Editor'],['avatar','Fábrica de Avatares']]){
    const edit=document.createElement('button');
    edit.textContent=title;edit.type='button';edit.setAttribute('aria-haspopup','dialog');
    edit.onclick=()=>open(edit,client,uid,mode);nav.append(edit);
  }
}

function open(trigger, client, uid, mode) {
  if (current || !trigger.isConnected || client.previewBeta) return;
  const dialog = document.createElement('dialog');
  dialog.id = ID;
  dialog.setAttribute('aria-label', "Mundo de Batalha · Nova York");
  dialog.setAttribute('data-lenis-prevent','');
  dialog.style.cssText = 'padding:0;border:1px solid #b9a777;background:#061519;color:#f3ecdc;width:min(1440px,95vw);max-width:95vw;max-height:94dvh;overflow:auto;margin:auto;box-shadow:0 0 0 100vmax #01070be6';
  const header = document.createElement('div');
  header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;font:600 12px system-ui;letter-spacing:.14em';
  const label = document.createElement('span');
  label.textContent = 'HOMOLOGAÇÃO 18  ·  MUNDO DE BATALHA';
  const exit = document.createElement('button');
  exit.type='button';
  exit.textContent='Fechar ×';
  exit.style.cssText='white-space:nowrap;font:600 14px system-ui;background:transparent;border:1px solid #60847c;padding:9px 15px;color:inherit;cursor:pointer';
  if(mode)label.textContent='Ω  /  ESTÚDIO DE CRIAÇÃO';
  header.append(label,exit);
  const content = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role','status');
  status.style.cssText='padding:2rem;font:16px system-ui';
  status.textContent='Verificando acesso…';
  content.append(status);
  dialog.append(header,content);
  document.body.append(dialog);
  dialog.showModal();
  current = dialog;
  const life = new AbortController();
  const options = {signal:life.signal};
  movable(dialog,header,life.signal);
  let disconnect,subscription, refresh, expiry, sequence=0, rendered;
  const observer = new MutationObserver(() => {
    if (!trigger.isConnected || !dialog.isConnected) close();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  function close() {
    if (life.signal.aborted) return;
    life.abort();
    sequence++;
    observer.disconnect();
    clearTimeout(refresh);
    clearTimeout(expiry);
    subscription?.unsubscribe();
    disconnect?.();
    content.replaceChildren();
    dialog.close();
    dialog.remove();
    current = null;
    if (trigger.isConnected) trigger.focus({preventScroll:true});
  }
  function denied() {
    if (life.signal.aborted) return;
    sequence++;
    clearTimeout(refresh);
    clearTimeout(expiry);
    disconnect?.();disconnect=null;
    rendered = null;
    status.textContent='Acesso indisponível. Feche esta janela e tente novamente pela sua área.';
    content.style.visibility='';
    content.replaceChildren(status);
  }
  async function check() {
    const ticket = ++sequence;
    clearTimeout(refresh);
    const start = performance.now();
    const data = await grant(client,uid);
    if (ticket !== sequence) return;
    if (!data || (mode && data.access!=='admin')) return denied();
    try {
      const [ui,pub]=await Promise.all(mode?
        [import('../v6/studio.h18.js?rev=afaed6b'),import('../v6/publish.h18.js?rev=afaed6b')]:[import('./surface.h18.js?rev=afaed6b')]);
      if (ticket !== sequence) return;
      const remaining = data.ttl*1000 - (performance.now()-start);
      if (remaining <= 0 || !trigger.isConnected) return denied();
      clearTimeout(expiry);
      expiry=setTimeout(denied,remaining);
      content.style.visibility='';
      const key = JSON.stringify([data.access,data.briefing]);
      if (rendered !== key) {
        disconnect?.();
        if(mode){
          const host=document.createElement('div');
          content.replaceChildren(host);
          disconnect=ui.mount(host,mode,uid,pub.publisher(client,uid));
        }else{
          const frame=ui.surface();
          disconnect=connect(frame,client,data.access,uid);
          content.replaceChildren(frame);
        }
        rendered = key;
      } else disconnect?.recheck?.();
      if (remaining > 30000) refresh=setTimeout(check,30000);
    } catch { if (ticket === sequence) denied(); }
  }
  exit.onclick=close;
  dialog.addEventListener('close',close,options);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();},options);
  window.addEventListener('pagehide',close,options);
  window.addEventListener('hashchange',close,options);
  window.addEventListener('offline',close,options);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      sequence++;
      clearTimeout(refresh);
      content.style.visibility='hidden';
    } else check();
  },options);
  try {
    subscription=client.auth.onAuthStateChange((event,session)=>{
      if (event==='SIGNED_OUT' || session?.user?.id !== uid) close();
    }).data.subscription;
    if (life.signal.aborted) subscription.unsubscribe();
    else check();
  } catch { close(); }
}
