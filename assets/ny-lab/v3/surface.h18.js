import {models} from './catalog.h18.js?rev=afaed6b';
import {modeStyles,modeMarkup} from '../v15/view.js';
import {styles,markup} from '../v13/view.h18.js?rev=84d0e7d';
import {characterMarkup,characterStyles} from '../v16/view.h18.js?rev=84d0e7d';
import {dock,dockStyles} from '../v18/dock.h18.js?rev=84d0e7d';
export function surface(){
 const frame=document.createElement('iframe');
 frame.setAttribute('sandbox','allow-scripts');
 frame.referrerPolicy='no-referrer';
 frame.title='Nova York · Homologação 18';
 frame.style.cssText='display:block;width:100%;height:min(86dvh,calc(94dvh - 70px));border:0';
 const src=new URL('./game.h18.js?rev=afaed6b',import.meta.url);
 frame.srcdoc=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${src.origin}; img-src ${src.origin}; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
 <style>
 *{box-sizing:border-box}
 body{margin:0;background:#120f18;color:#fff3d8;overflow:hidden;font:14px/1.45 system-ui;user-select:none}
 canvas{display:block;width:100vw;height:100dvh;touch-action:none;cursor:crosshair;outline:0}
 header{position:fixed;inset:0 0 auto;padding:19px 24px 46px;pointer-events:none;background:linear-gradient(#100c19ec,transparent)}
 small{color:#f7c67b;font:600 10px/1.6 system-ui;letter-spacing:.21em;text-transform:uppercase}
 h1{font:normal clamp(25px,3.5vw,38px)/1.1 Georgia,serif;margin:4px 0;text-shadow:0 2px 8px #000}
 nav{position:fixed;right:16px;top:18px;display:grid;gap:6px}
 button{display:inline-grid;place-items:center;border:1px solid #ab875a;background:#16141ef0;color:#fff0cf;min-width:42px;height:42px;border-radius:50%;cursor:pointer;font:20px Georgia}
 button:hover,button:focus-visible,button[aria-pressed=true]{background:#ffdc9b;color:#20101e;outline:none}
 footer,aside,#helpbox{position:fixed;background:#15121df5;border:1px solid #a7895a;box-shadow:0 12px 35px #0006}
 footer{bottom:14px;left:50%;transform:translateX(-50%);padding:5px 13px;border-radius:32px;display:flex;align-items:center;gap:7px;max-width:96vw}
 footer button{background:none;border:0;white-space:nowrap;font:600 13px system-ui;border-radius:18px;height:36px;padding:0 13px}
 footer button.done{color:#87e9c9}footer button.done:hover{color:#15121d}
 footer button{min-width:0;overflow:hidden;text-overflow:ellipsis}
 #score{font:13px Georgia;color:#f5c580;white-space:nowrap}
 aside,#helpbox{bottom:78px;left:50%;transform:translateX(-50%);width:min(92vw,440px);padding:16px 48px 16px 20px;border-radius:10px}
 aside button,#helpbox button{position:absolute;top:5px;right:5px;background:none;border:0}
 h2{font:24px Georgia;margin:4px 0 8px}p{margin:4px 0}
 #msg{position:fixed;left:50%;transform:translateX(-50%);bottom:82px;padding:6px 14px;border-radius:16px;white-space:nowrap;background:#15121de6;color:#ffe0a4;pointer-events:none}
 #msg:empty,[hidden]{display:none!important}
 #info{position:fixed;left:12px;top:106px;background:#0c1422e8;padding:8px;font:12px/1.5 monospace;pointer-events:none}
 @media(max-width:540px){header{padding:15px 13px 33px}nav{right:8px;top:10px;gap:3px}footer{gap:1px;padding:4px 8px}footer button{font-size:12px;padding:0 7px}#msg{font-size:12px}small{letter-spacing:.15em}}
 @media(max-height:460px){nav{grid-template-columns:repeat(3,1fr)}header{padding:8px 11px 20px}footer{bottom:5px}aside,#helpbox{bottom:56px;max-height:70vh;overflow:auto}#msg{bottom:55px}#info{top:65px}}
 #avatars{position:fixed;left:16px;top:99px;background:#15121df5;border:1px solid #a7895a;border-radius:14px;padding:5px;box-shadow:0 8px 32px #0004;max-height:calc(100dvh - 169px);overflow:auto}
 #avatars button,#avatars select{font:600 13px system-ui;color:#ffedca;border-radius:9px;border:1px solid #846f54;background:#241e28;height:37px;padding:0 10px;cursor:pointer}
 #avatars button:is(:hover,:focus-visible,[aria-pressed=true]){color:#1a1520;background:#ffdc9b}
 #avatars select{width:128px}
 #avatars button:disabled{opacity:.5;cursor:wait}
 #studio{width:222px;text-align:center}
 #studio canvas{width:216px;height:164px;margin:0 auto;pointer-events:none;background:radial-gradient(ellipse at center,#544354,transparent 70%)}
 #studio div{display:grid;grid-template-columns:1fr 1fr;gap:4px}
 #studio .turn{grid-template-columns:auto 1fr auto;align-items:center;margin:0 0 6px}
 #studio output{text-wrap:balance;font:13px/1.3 system-ui;color:#ffdca1}
 #info{left:auto;top:auto;right:10px;bottom:68px;max-width:90vw}
 #msg{max-width:92vw;text-align:center;white-space:normal}
 @media(max-width:600px),(max-height:700px){
 header h1{font-size:24px}header{padding-top:11px}#avatars{left:8px;top:72px;max-height:calc(100dvh - 140px)}
 #studio{width:205px}#studio canvas{width:179px;height:136px}
 #avatars button,#avatars select{font-size:12px;height:34px;padding:0 6px}
 #avatars select{width:116px}
 }
 @media(max-height:460px){#avatars{top:6px;max-height:calc(100dvh - 62px)}header{display:none}}
 #districts{border-radius:12px;font:600 14px system-ui;padding:0 9px;position:fixed;right:15px;bottom:78px;box-shadow:0 4px 18px #0006}
 #atlas{background:#151321;color:#fff0cf;border:1px solid #ae955d;border-radius:16px;padding:20px;width:min(92vw,420px);max-height:92dvh;overflow:auto;box-shadow:0 16px 48px #0008}
 #atlas::backdrop{background:#0c0a16b8}
 #atlas button{font:600 14px system-ui;border-radius:10px;text-align:left;display:flex;justify-content:space-between;padding:7px 13px;gap:6px}
 #atlas button span{font-size:12px;font-weight:400}
 #atlas button:disabled{opacity:.6;color:#ded7cc;cursor:default;background:transparent;border-color:transparent}
 #atlas [aria-current]{opacity:1!important;color:#96f1dc!important;background:#1c333a!important}
 #atlas p{color:#e6d6bc;font:14px/1.4 system-ui}
 #atlas h2{font-size:27px}
 #atlas .close{float:right;justify-content:center}
 #stops{display:grid;gap:8px;position:relative;margin:19px 0;padding-left:29px;background:linear-gradient(#bd9956,#bd9956) 9px center/2px calc(100% - 38px) no-repeat}
 #stops{max-height:44dvh;overflow-y:auto;overscroll-behavior:contain;padding-right:5px}
 #stops button span{max-width:52%;text-align:right}
 #atlas #door[hidden]{display:none}
 #stops button{position:relative}
 #stops button::before{content:"";border:2px solid #edcc87;border-radius:50%;width:10px;height:10px;background:#151321;position:absolute;left:-27px;top:calc(50% - 7px)}
 #stops [aria-current]::before{background:#96f1dc}
 #stops button.ferry{background:#102d43;color:#def6ff;border-color:#609ebc;align-items:center}
 #stops button.ferry::before{background:#9cdeff;border-color:#102d43;box-shadow:0 0 0 1px #9cdeff}
 #stops button.ferry span{color:#b3e6ff}
 #stops button.ferry:is(:hover,:focus-visible){background:#194868}
 #door{width:100%}
 #veil{position:fixed;inset:0;display:grid;place-content:center;text-align:center;background:#100f1b;color:#ffe6b6;pointer-events:none;opacity:0;transition:opacity .19s;font:26px Georgia}
 body.travel #veil{opacity:1;pointer-events:auto}
 #veil.ferry{background:radial-gradient(ellipse at bottom,#164059,#091320 76%);padding:20px;color:#edfbff}
 #veil.ferry::before{content:"Balsa · East River";color:#9cdeff;font:600 12px system-ui;text-transform:uppercase;letter-spacing:.2em;margin-bottom:12px}
 #veil.ferry::after{content:"";background:#9cdeff;height:2px;margin:20px auto 0;width:min(235px,65vw);transform-origin:left}
 @media(prefers-reduced-motion:no-preference){body.travel #veil.ferry::after{animation:sailing .85s ease-out both}}
 @keyframes sailing{from{transform:scaleX(0)}to{transform:scaleX(1)}}
 @media(max-height:490px){#districts{bottom:65px;right:8px}#atlas{padding:10px 18px}#stops{margin:7px 0;gap:3px}}
 @media(max-width:370px){footer button{padding:0 4px}#atlas button{font-size:12px;padding:6px}}
 @media(prefers-reduced-motion:reduce){#veil{transition:none}}
 #chatButton,#conversation{position:fixed;left:14px;bottom:80px;background:#151321f7;border:1px solid #a7895a;color:#ffedca;border-radius:14px;font:600 14px system-ui}
 #chatButton{padding:0 14px;display:flex;gap:10px}
 #connection,#feedback,#length{font:12px system-ui;color:#91ebd2}
 #conversation{width:min(385px,94vw);bottom:70px;padding:10px;z-index:3;max-height:80dvh;overflow:auto}
 #conversation button,#speech,#words{font:14px system-ui;border:1px solid #806641;border-radius:9px;color:#fff0d0;background:#2b2232;padding:6px;height:34px}
 #conversation button[aria-pressed=true],#conversation button:hover{color:#151321;background:#ffdf9a}
 #conversation button:disabled{opacity:.52}
 #talk>div,#conversation>div.top{display:flex;align-items:center;gap:5px;margin:4px 0}
 #words{flex:1;min-width:0;background:#0d1019;user-select:text}
 #length,#hideChat{margin-left:auto}
 #lines{max-height:32dvh;overflow-y:auto;user-select:text}
 #balloons{position:fixed;left:50%;transform:translateX(-50%);top:12px;width:min(460px,50vw);display:flex;flex-direction:column;gap:6px;pointer-events:none;max-height:54dvh;overflow:hidden;mask-image:linear-gradient(to bottom,black 95%,transparent)}
 .ny-line{display:flex;align-items:center;gap:8px;background:#191729f5;color:#fff1ce;overflow-wrap:anywhere;border-radius:15px;border:1px solid #987c57;padding:7px 10px;font:14px/1.3 system-ui}
 .ny-line b{font:600 12px system-ui;color:#ffda90;display:block}
 .ny-line>div{min-width:0;flex:1}
 .ny-line canvas{flex:none;width:34px;height:34px;border:1px solid #a68654;border-radius:50%;background:#393345;pointer-events:none}
 .ny-line.acao{background:#164246f5}.ny-line.pensamento{border-style:dashed;background:#332643f5}.ny-line.off{background:#283443fa;color:#d0deef}
 .ny-slot{animation:rise5 .28s ease-out}
 @keyframes rise5{from{transform:translateY(14px);opacity:0}}
 @media(max-width:920px){#balloons{top:130px;width:calc(100vw - 100px);left:10px;transform:none;max-height:40dvh}}
 @media(max-width:590px){#chatButton,#conversation{left:7px}#connection{font-size:11px}#conversation{bottom:64px}.ny-line{font-size:13px}}
 @media(max-height:460px){#balloons{top:59px;max-height:41dvh}#chatButton{bottom:63px}#conversation{bottom:8px}}
 @media(prefers-reduced-motion:reduce){.ny-slot{animation:none}}
 #sky{position:fixed;inset:0 12px 0 auto;margin:auto 0;width:min(302px,94vw);max-height:94dvh;overflow:auto;padding:18px;border-radius:16px;color:#ffefce;border:1px solid #aa8755;background:#131320f7;box-shadow:0 14px 50px #0007}
 #sky fieldset{margin:14px 0 0;border:1px solid #705c48;border-radius:10px;padding:0 10px 10px;min-width:0}
 #sky legend{color:#ffc986;padding:0 6px;font:18px Georgia}
 #sky #rotateCast{width:100%;height:34px}
 #sky #portraits{width:100%;height:auto;background:linear-gradient(110deg,#333044,#231e2f);border-radius:8px;cursor:default;touch-action:pan-y}
 #sky::backdrop{background:transparent}
 #sky label{display:block;margin:10px 0;font-size:13px}
 #sky select,#sky input[type=range]{display:block;width:100%;margin:5px 0 0}
 #sky select,#sky button{border:1px solid #987651;border-radius:8px;padding:7px;font:600 14px system-ui;background:#292331;color:#fff0d0}
 #sky button:hover,#sky button:focus-visible{background:#ffdc9b;color:#171122}
 #sky input{accent-color:#f6be72;vertical-align:middle}
 #sky label:has(:disabled){opacity:.58}
 #sky output{float:right;color:#f4c990}
 #sky form{display:flex;justify-content:space-between;margin-top:14px}
 #sky p{font:12px/1.4 system-ui;color:#ded0bc}
 @media(max-width:540px){#sky{inset:auto 0 6px;margin:0 auto;max-height:65dvh;padding:12px 16px}#sky label{margin:6px 0}}
 @media(max-height:580px){nav{grid-template-columns:repeat(3,1fr)}}
 ${styles}
 ${modeStyles}
 ${characterStyles}
 ${dockStyles}
 </style></head><body>
 <canvas id="gameView" tabindex="0" aria-label="Mapa de Greenwich Village. Clique para andar ou use as setas."></canvas>
 <header><small>Manhattan &nbsp; / &nbsp; 17</small><h1>Greenwich Village</h1></header>
 <nav aria-label="Câmera e controles"><button id="modeButton" title="Modo de jogo (G)" aria-label="Modo de jogo" aria-haspopup="dialog" disabled>Modo</button><button id="plus" title="Aproximar">+</button><button id="minus" title="Afastar">−</button><button id="follow" title="Seguir o avatar">◎</button><button id="fit" title="Enquadrar mapa">⛶</button><button id="mesh" title="Ver colisões e escala">◇</button><button id="skyButton" aria-label="Ambiente" aria-haspopup="dialog" title="Ambiente">☀︎</button><button id="fxButton" title="Efeitos de cena (F)" aria-label="Efeitos de cena" aria-haspopup="dialog" aria-pressed="false">VFX</button><button id="help" title="Como jogar">?</button></nav>
 <dialog id="sky" aria-labelledby="skyTitle">
 <small id="skyStatus"></small><h2 id="skyTitle">Ambiente</h2>
 <p>Prévia ao ar livre. Compartilhe apenas o período, clima e intensidade. Som e movimento são individuais.</p>
 <label>Período<select id="period"></select></label>
 <label>Clima<select id="climate"></select></label>
 <label><output id="powerLabel" for="power"></output>Intensidade<input type="range" min="0" max="100" step="5" id="power"></label>
 <p id="roomWeather" role="status">Clima local</p>
 <button type="button" id="publishSky">Aplicar à sala</button>
 <button type="button" id="releaseSky" disabled>Retirar da sala</button>
 <label><input type="checkbox" id="life"> Aves, vaga-lumes e estrelas</label>
 <label><input type="checkbox" id="still"> Reduzir movimento</label>
 <label><input type="checkbox" id="thunder"> Som de trovão</label>
 <p id="audioNote" role="status"></p>
 <fieldset><legend>Civis</legend>
 <label>Pedestres por bairro<select id="residents"><option value="0">Desativados</option><option value="3">3 · Poucos</option><option value="5" selected>5 · Normal</option><option value="8">8 · Movimento</option><option value="12">12 · Cheio</option><option value="20">20 · Todos</option></select></label>
 <button id="rotateCast" type="button">Alternar moradores</button>
 <label>Ameaça simulada<select id="risk"><option value="0">Apenas ações visíveis</option><option value="1">Urbana</option><option value="2">Continental</option><option value="3">Planetária</option><option value="4">Cósmica</option><option value="5">Multiversal</option></select></label>
 <label><input type="checkbox" id="evacuate"> Simular perigo por destruição</label>
 <p>Simulação local em áreas externas. Não altera fichas nem danifica o mapa.</p>
 <label>Galeria de moradores<select id="portrait"></select></label>
 <canvas id="portraits" width="600" height="300" aria-label="Vistas de frente, costas e perfil"></canvas>
 </fieldset>
 <form method="dialog"><button type="button" id="resetSky">Restaurar</button><button>Fechar</button></form>
 </dialog>
 <section id="avatars" aria-label="Avatar Engine">
 <button id="persona" aria-haspopup="dialog" aria-controls="dossier" disabled>Ficha e poderes</button>
 <select id="model" aria-label="Modelo de ensaio" disabled>${Object.values(models).map(m=>'<option value="'+m.key+'">'+m.name+'</option>').join('')}</select>
 <button id="toggle" aria-expanded="false" aria-controls="studio">Ações ＋</button>
 <div id="studio" hidden>
 <canvas id="preview" width="432" height="328" aria-label="Detalhe da animação"></canvas>
 <div class="turn"><button id="prev" aria-label="Direção anterior">‹</button><output id="state"></output><button id="next" aria-label="Próxima direção">›</button></div>
 <div>
 <button id="tryOn" style="grid-column:1/-1" title="Só você vê o visual. Os demais veem Dr. Axio.">Testar JSON da Fábrica</button>
 <input type="file" accept=".json,application/json" hidden id="costumeFile">
 <button data-act="rehearse" aria-pressed="false" style="grid-column:1/-1">Passo de ensaio</button>
 <button data-act="run" aria-pressed="false">Correr</button><button data-act="flight">Decolar</button>
 <button data-act="sit">Sentar</button><button data-act="lie">Deitar</button>
 <button data-act="rise">Levantar</button><button data-act="wave">Acenar</button>
 <button data-act="aura" aria-pressed="false">Aura</button><button data-act="cast">Conjurar</button>
 <button data-act="hero">Pose heroica</button><button data-act="surprise">Surpresa</button>
 </div></div></section>
 <div id="msg" role="status">Carregando Greenwich Village…</div>
 <aside hidden><small>Arquivo de Bleecker Street</small><h2></h2><p></p><button aria-label="Fechar relato">×</button></aside>
 <div id="helpbox" hidden><h2>Explorar Nova York</h2><p>Em Modo (G), entre no Modo Livre ou abra Convites. Sessão aparece para inscritos no início. Equipe abre a base da afiliação após nove convites ou ao aceitar um convite. Em Bairros (M), escolha uma conexão ou um interior. Para ir a Greenpoint, pegue a balsa no Financial District ou em Midtown. Caminhe até o marcador ou use E junto à saída. Para atravessar, pouse antes.</p><p>Abra Ficha e poderes (P) para escolher uma ficha aprovada. Sem ficha ativa, o seletor troca o modelo de ensaio. Em Ações, use ‹ e › para girar. Ative Passo de ensaio para conferir os pés em baixa velocidade. Toque novamente para voltar ao ritmo normal. Sentar exibe um banco de teste até você levantar. Quando o voo estiver disponível, decole e toque no mapa para voar. Pouse em um trecho plano antes de examinar pistas.</p><p>Toque no chão ou use WASD e as setas. Escolha um local na barra para caminhar até ele. Use E perto de uma pista para examiná-la.</p><p>Arraste o mapa. Use a roda, dois dedos ou + e − para ampliar. ◎ segue o avatar, ⛶ mostra o mapa e ◇ revela a malha. Mestres autorizados podem usar Ambiente e VFX (F) para prévias locais. O Painel do Mestre controla a cena compartilhada. Esc cancela a marcação ou encerra a cinemática.</p><button aria-label="Fechar ajuda">×</button></div>
 <div id="info" hidden></div><footer><span id="score">0 / 3</span></footer>
 <button id="districts" aria-haspopup="dialog">Bairros</button>
 <dialog id="atlas" aria-label="Mapa de Nova York">
 <button class="close" aria-label="Fechar mapa">×</button>
 <small>Nova York &nbsp; / &nbsp; 17</small><h2>Manhattan</h2>
 <p id="guide"></p><div id="stops"></div><button id="door"></button>
 </dialog>
 ${dock}
 <div id="balloons" aria-live="polite"></div>
 <button id="chatButton">Histórico <span id="connection">Conectando…</span></button>
 <section id="conversation" aria-label="Conversa da sala" hidden>
 <div class="top"><button id="history">Histórico</button><button id="hideChat" aria-label="Fechar conversa">×</button></div>
 <div id="lines"></div></section>
 <span id="feedback" role="status"></span>
 <div id="talk"><div>
 <select id="speech" aria-label="Modo"><option value="fala">Fala</option><option value="pensamento">Pensamento</option><option value="acao">Ação</option><option value="off">Off</option></select>
 <button type="button" aria-label="Negrito" aria-pressed="false" data-bit="1"><b>N</b></button><button type="button" aria-label="Itálico" aria-pressed="false" data-bit="2"><i>I</i></button>
 <span id="length">0 / 200</span></div>
 <div><input id="words" placeholder="Fale aqui…"  aria-label="Mensagem" autocomplete="off" maxlength="400"><button id="submitChat" aria-label="Enviar" disabled>Enviar</button></div>
 </div>
 ${markup}
 ${modeMarkup}
 ${characterMarkup}
 <div id="veil" role="status"></div>
 <script type="module" src="${src.href}"></script></body></html>`;
 return frame;
}
