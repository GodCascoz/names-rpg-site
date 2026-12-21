import {modeStyles as base} from '../v14/view.js';
export const modeStyles=base+`
 aside:has([data-puzzle]){max-height:66dvh;overflow:auto}
 aside [data-puzzle] button{position:static;margin:4px 6px 0 0;padding:6px 10px;border:1px solid #ab986b;border-radius:7px;color:#ffdfad}
 aside [data-puzzle] button:disabled{opacity:.5}
 #modes .cardlist{display:grid;gap:9px;margin:12px 0}
 #modes .row{padding:12px;background:#161b2a;border:1px solid #45525d;border-radius:10px;overflow-wrap:anywhere}
 #modes .row strong{display:block;font:20px Georgia}
 #modes button{height:auto;min-height:38px;padding:8px 13px}
 #modes .tools{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
 #modes .choices{grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr))}
 #modes .choices button{min-height:128px}
 #modes [type=checkbox]{width:auto;display:inline;margin-right:9px;accent-color:var(--accent)}
 #modes .checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:5px;max-height:38dvh;overflow:auto}
 #modes .checks label{padding:7px;background:#181927;border-radius:6px;overflow-wrap:anywhere}
 #modes [aria-busy=true]{pointer-events:none;opacity:.65}
 #modes .notice{color:#ffdfad;margin-top:10px}
 #modes .warn{border-color:#cb856a;color:#ffc6aa}
 #modes .warn:hover{color:#1e1622}
 #modes .foot{position:sticky;bottom:0;padding:6px 0;background:#10121ef7}
 #modeButton.hasCall{border-color:#7af1cc;color:#7af1cc;box-shadow:0 0 15px #70edc866}
 #modeButton.hasCall:hover{color:#10121e}
 #modes .tag{display:block;color:var(--accent);letter-spacing:.06em;font-size:12px;margin:3px 0 8px}
 #modes .bar{display:flex;align-items:center;justify-content:space-between;gap:8px}
 body[data-paused] #gameView{cursor:wait}
 #pauseNote{position:fixed;top:10px;left:50%;transform:translateX(-50%);pointer-events:none;border-radius:18px;background:#221729ed;padding:8px 15px;color:#ffe9bc}
 body.rolling #pauseNote{display:none}
 @media(max-width:575px){#modes .choices{grid-template-columns:1fr}#modes .choices button{min-height:0}}
`;
export const modeMarkup=`
 <div id="pauseNote" hidden role="status">Sessão pausada</div>
 <dialog id="modes" aria-labelledby="modeTitle">
 <div class="bar"><small id="modeKicker">Nova York</small><button id="resumeMode" hidden>Continuar</button></div>
 <h2 id="modeTitle">Modo de jogo</h2>
 <div id="modeContent"></div>
 <div class="foot"><p id="modeProblem" role="status"></p><button id="modeBack" hidden>Voltar ao menu</button></div>
 </dialog>`;

