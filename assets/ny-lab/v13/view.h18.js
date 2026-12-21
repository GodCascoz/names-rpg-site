// Static content for the isolated laboratory frame. Narrative copy is set with textContent.
export const styles=`
 #fxButton{font:700 12px system-ui;letter-spacing:.06em}
 body.rolling>:is(header,nav,aside,footer,#avatars,#districts,#helpbox,#balloons,#msg,#chatButton,#conversation,#info){visibility:hidden}
 #universe,#universe canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
 #universe{z-index:-1;background:radial-gradient(ellipse at 45% 150%,#130e3a 0 36%,#4784cf 36.5%,transparent 39%),radial-gradient(ellipse at 25% 28%,#52458c,transparent 48%),radial-gradient(ellipse at 86% 64%,#06345f,#060819 70%)}
 #fx,#cinema{color:#f8ead1;border:0;overscroll-behavior:contain}
 #fx{padding:20px;background:radial-gradient(ellipse at top left,#2c2336,transparent 62%),#10121f;border:1px solid #977851;width:min(470px,95vw);max-height:94dvh;border-radius:16px;box-shadow:0 16px 70px #0008}
 #fx::backdrop{background:#08091896}
 #fx h2{font-size:28px}
 #fx .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 #fx :is(select,textarea){display:block;border:1px solid #926f52;border-radius:8px;background:#12141f;color:#ffeed6;font:14px system-ui;width:100%;padding:8px;margin:5px 0}
 #fx label{display:block;min-width:0;font-size:13px;margin-top:6px}
 #fx input{accent-color:#ffc376}
 #fx input[type=range]{width:100%;margin:12px 0}
 #fx output{float:right;color:#ffdc9b}
 #fx textarea{resize:vertical;min-height:4.6em;user-select:text}
 #fx button,#cinema button,#markFx button,#veil button{border-radius:8px;padding:0 11px;height:38px;font:600 13px system-ui}
 #fx .gold{background:#ffdc9b;color:#191525}
 #fx button:focus-visible{outline:2px solid #a9eaff}
 #fx .close{float:right;font:22px Georgia;height:34px}
 #fx .line{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
 #fx .line button{flex:1 0 auto}
 #fx fieldset{border:0;border-top:1px solid #655039;padding:4px 0 0;margin:16px 0 0;min-width:0}
 #fx legend{font:19px Georgia;padding:0 10px 0 0}
 #fx p{color:#ddceb7;font-size:12px}
 #markFx{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);border:1px solid #ceae75;background:#0f1423;padding:6px 10px;border-radius:10px;width:max-content;max-width:95vw}
 #cinema{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;margin:0;background:radial-gradient(ellipse at 50% 30%,#05132926,#050614b8 82%),linear-gradient(0deg,#060815d9,transparent 67%);padding:0;text-align:center}
 #cinema::backdrop{background:#08061135}
 #cinema[open]{display:grid;align-items:center;justify-items:center;border-block:clamp(10px,5dvh,55px) solid #06060d}
 #cinema article{max-width:min(87vw,920px);max-height:calc(90dvh - 75px);overflow:auto;margin:12px auto 49px;padding:4px 12px}
 #cinema h2{font:normal clamp(26px,5.5vw,78px)/1 Georgia;letter-spacing:.025em;margin:12px 0;text-wrap:balance;text-shadow:0 2px 18px #05050b}
 #cinema p{font:clamp(17px,2.35vw,34px)/1.37 Georgia;text-wrap:balance;white-space:pre-line;overflow-wrap:anywhere;text-shadow:0 2px 8px #000}
 #cinema small,#veil.cue small{color:#ffe0a8;letter-spacing:.29em}
 #cinema small::before,#cinema small::after{content:"";display:inline-block;width:4vw;height:1px;vertical-align:middle;margin:0 10px;background:#ebc383}
 #cinema canvas{width:auto;height:min(37dvh,290px);margin:auto;pointer-events:none;filter:drop-shadow(0 6px 14px #0009)}
 #cinema button,#veil.cue button{position:absolute;right:16px;bottom:12px}
 #cinema::after{content:"";position:absolute;left:0;bottom:0;width:100%;height:2px;background:#e9c487;transform-origin:left}
 #veil.cue{padding:20px;background:radial-gradient(ellipse at 50% 125%,var(--accent),transparent 60%),#060b1a}
 #veil.cue b{display:block;margin:10px auto;font:normal clamp(24px,5vw,62px) Georgia;text-wrap:balance}
 #veil.cue div{display:grid;justify-items:center;position:relative}
 #veil.cue::before{content:"";position:absolute;inset:0;margin:auto;width:60vmin;height:60vmin;border:1px solid var(--accent);border-radius:50%;opacity:.24;box-shadow:0 0 0 6vmin #ffffff0a,0 0 0 16vmin #ffffff07}
 #veil.cue[data-way="river"]::before{width:85vw;height:23vmin;border-radius:50%;transform:rotate(-12deg)}
 #veil.cue[data-way="door"]::before{width:32vmin;height:54vmin;border-radius:45% 45% 0 0}
 #veil.cue span{height:1px;width:60%;background:var(--accent);margin-top:12px}
 #veil:not(.cue) button,body:not(.travel) #veil button{display:none}
 @media(prefers-reduced-motion:no-preference){
  #cinema[open]:not(.quiet) article,body.travel #veil.cue:not(.quiet) div{animation:scene-in .64s ease-out both}
  #cinema[open]:not(.quiet)::after{animation:duration-line var(--length) linear both}
  body.travel #veil.cue:not(.quiet)::before{animation:threshold 1.72s ease-out both}
 }
 @keyframes threshold{from{scale:.36;opacity:0}50%{opacity:.38}to{scale:1.6;opacity:.06}}
 @keyframes scene-in{from{opacity:0;transform:translateY(12px) scale(.978)}to{opacity:1;transform:none}}
 @keyframes duration-line{to{transform:scaleX(0)}}
 @media(max-width:390px){#fx{padding:13px}#fx .grid{grid-template-columns:1fr}#fx .line{margin:6px 0}}
 @media(max-height:640px){nav{grid-template-columns:repeat(3,1fr)}}
`;

import {disasters} from './calamity.h18.js?rev=84d0e7d';
export const markup=`
 <div id="universe" hidden></div>
 <div id="markFx" hidden role="status">Toque no cenário para marcar o foco. <button>Cancelar</button></div>
 <dialog id="fx" aria-labelledby="fxTitle">
 <button class="close" aria-label="Fechar efeitos">×</button>
 <small>Laboratório Ômega · VFX</small><h2 id="fxTitle">Efeitos de cena</h2>
 <p id="fxPlace"></p>
 <div class="grid">
 <label>Efeito<select id="look"><option value="cosmic">Luz cósmica</option><option value="space">Espaço orbital</option><option value="hex">HEX · Distorção</option><option value="damage">Destruição</option><optgroup label="Catástrofes">${Object.entries(disasters).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}</optgroup></select></label>
 <label>Qualidade<select id="detail"><option value="auto">Automática</option><option value="eco">Econômica</option><option value="full">Completa</option></select></label>
 <label>Intensidade<output id="powerFX"></output><input type="range" id="mix" min="10" max="100" step="5" value="80"></label>
 <label>Duração<select id="spanFX"><option value="0">Até remover</option><option value="5">5 segundos</option><option value="12">12 segundos</option><option value="30">30 segundos</option></select></label>
 </div>
 <div class="line"><button id="applyFX" class="gold">No avatar</button><button id="pointFX">Marcar no mapa</button><button id="clearFX">Remover</button></div>
 <label><input id="soundFX" type="checkbox"> Sons de destruição e catástrofes</label>
 <p id="soundStatus" role="status"></p>
 <fieldset><legend>Direção da sala</legend>
 <p id="roomEffect" role="status">Nenhum efeito compartilhado</p>
 <div class="line"><button id="publishFX">Aplicar à sala</button><button id="markRoomFX">Marcar para a sala</button><button id="releaseFX" disabled>Remover da sala</button></div>
 <p>Compartilhe destruição ou uma catástrofe com quem está nesta sala. Os controles acima desta seção são locais. O som e a qualidade são individuais.</p>
 </fieldset>
 <label><input id="magicFX" type="checkbox"> Usar o efeito ao conjurar</label>
 <label><input id="travelFX" type="checkbox"> Transições cinematográficas nas viagens</label>
 <label><input id="cameoFX" type="checkbox"> Apresentar um morador ao chegar ao bairro</label>
 <fieldset><legend>Cinemática local</legend>
 <label>Formato<select id="storyType"><option value="intro">Abertura do local</option><option value="story">Narração em tela cheia</option><option value="card">Apresentação de civil</option></select></label>
 <label id="whoLabel" hidden>Morador<select id="whoFX"></select></label>
 <label>Texto<output id="countFX">0 / 200</output><textarea id="copyFX" rows="3" maxlength="200" placeholder="Escreva a narração da cena…"></textarea></label>
 <div class="line"><button id="showFX" class="gold">Reproduzir</button><button id="resetFX">Restaurar tudo</button></div>
 <p>Prévia apenas neste dispositivo. Nada é enviado à sala.</p>
 </fieldset>
 </dialog>
 <dialog id="cinema" aria-label="Cinemática">
 <article><canvas id="cameo" hidden width="260" height="460"></canvas><small></small><h2></h2><p></p></article>
 <button id="skipFX" autofocus>Pular</button>
 </dialog>
`;
