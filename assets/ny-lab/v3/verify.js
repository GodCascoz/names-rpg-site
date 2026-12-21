import {createRecordsClient,isDiscord} from '../../supabase-client-CC04ShdM.js';
import {attach} from './entry.js?v=15.0';

const login = document.querySelector('#login');
const status = document.querySelector('#status');
const nav = document.querySelector('nav');
const client = createRecordsClient();
let serial = 0;
let checking = false;
async function verify() {
  if (document.querySelector('#names-ny-lab-v3') || checking) return;
  checking = true;
  const id = ++serial;
  nav.replaceChildren(login);
  login.hidden = true;
  status.textContent = 'Verificando sua sessão…';
  try {
    const {data:{session},error} = await client.auth.getSession();
    if (id !== serial) return;
    if (error) throw error;
    if (!session || !isDiscord(session)) {
      login.hidden = false;
      status.textContent = 'Entre pelo site oficial na nova aba e volte aqui para abrir o laboratório.';
      return;
    }
    const {data:{user},error:invalid} = await client.auth.getUser();
    if (id !== serial) return;
    if (invalid || !user || user.id !== session.user.id) throw Error();
    await attach(nav,client,user.id);
    if (id !== serial) {nav.replaceChildren(login);return;}
    status.textContent = nav.querySelector('[data-ny-lab]')
      ? 'Acesso confirmado. Abra o Engine Lab e consulte o menu Modo.'
      : 'O servidor não liberou a entrada para este perfil. Confira o acesso ao laboratório.';
  } catch {
    login.hidden = false;
    status.textContent = 'Não foi possível confirmar a sessão. Entre novamente pelo site ou verifique sua conexão.';
  } finally {checking = false;}
}
client.auth.onAuthStateChange(event=>{
  if (event==='SIGNED_OUT') {
    serial++;
    nav.replaceChildren(login);
    login.hidden=false;
    status.textContent='Sessão encerrada. Entre novamente pelo Discord.';
  } else if(event==='SIGNED_IN') setTimeout(verify,0);
});
document.querySelector('#retry').onclick = verify;
document.addEventListener('visibilitychange',()=>{if (!document.hidden) verify()});
window.addEventListener('pageshow',verify);
verify();
