export const modeStyles=`
 #modeButton{font:700 12px system-ui}
 #modeButton[data-kind="chapter"]{border-color:#efbf79;color:#efbf79}
 #modeButton[data-kind="event"]{border-color:#ffa585;color:#ffa585}
 #modeButton:is(:focus-visible,:hover){color:#191421}
 #modes{--accent:#96e8d5;padding:clamp(16px,4vw,34px);width:min(720px,95vw);max-height:92dvh;background:radial-gradient(ellipse at 4% 0,#283142,transparent 68%),#10121e;color:#f7f0de;border:1px solid #988268;border-radius:18px;box-shadow:0 18px 90px #0009;overscroll-behavior:contain}
 #modes::backdrop{background:#070714b5}
 #modes[data-kind="chapter"]{--accent:#f4c276}
 #modes[data-kind="event"]{--accent:#ffa68f}
 #modes h2{font:normal clamp(27px,4vw,39px)/1.14 Georgia;margin:7px 0 18px}
 #modes small{color:var(--accent)}
 #modes button{font:600 14px system-ui;border-radius:9px;padding:0 16px;border:1px solid #706557}
 #modes :is(button,select,input,textarea):focus-visible{outline:2px solid var(--accent);outline-offset:3px}
 #modes :disabled{opacity:.6;cursor:wait}
 #modes .choices{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
 #modes .choices button{display:flex;align-items:start;flex-direction:column;text-align:left;min-height:178px;height:auto;padding:18px 14px;gap:8px;border-color:var(--tone);border-top-width:3px;background:#171b2b;color:#fff3dc}
 #modes .choices button:is(:focus-visible,:hover){background:#283040}
 #modes .choices b{color:var(--tone);font:600 12px system-ui;letter-spacing:.18em}
 #modes .choices strong{font:25px Georgia}
 #modes .choices span,#modes p{font:normal 13px/1.5 system-ui;color:#d3ced2;overflow-wrap:anywhere}
 #modes .actions{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:16px}
 #modes .primary{background:var(--accent);color:#121421}
 #modes .fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;border:0;padding:0;margin:0;min-width:0}
 #modes .wide{grid-column:1/-1}
 #modes label{display:block;color:#faedcc;font:600 13px system-ui;min-width:0}
 #modes :is(input,textarea,select){display:block;width:100%;margin-top:6px;border:1px solid #6a6272;border-radius:7px;padding:9px;background:#0e101b;color:#f8f3ea;font:14px system-ui;user-select:text}
 #modes textarea{min-height:68px;resize:vertical}
 #modes output{float:right;font-weight:400}
 #modes .note{margin:14px 0 0;color:#b8b3be;font-size:12px}
 #modeProblem{color:#ffbaa0!important}
 #modeProblem:empty,#modeStatus:empty{display:none}
 #modeStatus{margin:0 0 15px!important;color:var(--accent)!important}
 #stops button.toward{border-color:#ffe0a3;box-shadow:inset 3px 0 #ffe0a3}
 #cinema[data-kind] h2{overflow-wrap:anywhere}
 #cinema[data-kind="chapter"] small{color:#ffe1ad}
 #cinema[data-kind="chapter"] h2::after{content:"";display:block;margin:18px auto;width:90px;height:1px;background:linear-gradient(90deg,transparent,#ffd993,transparent)}
 #cinema[data-kind="event"]{background:linear-gradient(0deg,#060815ed,transparent 75%),radial-gradient(ellipse at 50% 140%,var(--mode-color),#07091442 72%)}
 #cinema[data-kind="event"] small{font-weight:800}
 #veil.cue[data-kind="event"]::before{border-radius:14%;transform:rotate(45deg);box-shadow:0 0 0 3vmin #ffffff12,0 0 0 10vmin #ffffff09,0 0 100px var(--accent)}
 #veil.cue[data-kind="chapter"] small,#veil.cue[data-kind="event"] small{overflow-wrap:anywhere;letter-spacing:.12em}
 @media(max-width:575px){
  #modes .choices{grid-template-columns:1fr;gap:9px}
  #modes .choices button{display:grid;grid-template-columns:28px 1fr;min-height:0;padding:12px;gap:4px 10px}
  #modes .choices span{grid-column:2}
  #modes .choices strong{font-size:22px}
  #modes .fields{grid-template-columns:1fr}
  #modes :is(select,input,textarea){font-size:16px}
 }
`;

export const modeMarkup=`
 <dialog id="modes" aria-labelledby="modeTitle">
  <small id="modeKicker">Laboratório Ômega · Nova York</small>
  <h2 id="modeTitle">Escolha o modo de jogo</h2>
  <div id="modeChoices">
   <p id="modeStatus"></p>
   <div class="choices">
    <button id="chooseFree" style="--tone:#96e8d5" autofocus><b>01</b><strong>Livre</strong><span>Explore a cidade, converse e investigue no seu ritmo.</span></button>
    <button id="chooseChapter" style="--tone:#f4c276"><b>02</b><strong>Capítulo</strong><span>Prepare a abertura e escolha onde a próxima cena acontece.</span></button>
    <button id="chooseEvent" style="--tone:#ffa68f"><b>03</b><strong>Evento</strong><span>Escolha uma crise com efeitos e travessias temáticas.</span></button>
   </div>
   <div class="actions" id="resumeActions" hidden>
    <button id="replayMode">Rever abertura</button>
    <button id="resumeMode" class="primary">Continuar</button>
   </div>
  </div>
  <form id="modeSetup" hidden>
   <fieldset class="fields">
    <label class="wide">Título<input id="modeName" required maxlength="60" autocomplete="off"></label>
    <label>Bairro inicial<select id="modeStart"></select></label>
    <label id="themeLabel">Tema do evento<select id="modeTheme">
     <option value="cosmic">Convergência cósmica</option>
     <option value="space">Órbita perdida</option>
     <option value="hex">Ruptura HEX</option>
     <option value="damage">Colapso urbano</option>
    </select></label>
    <label id="sceneLabel">Próximo bairro<select id="modeNext"><option value="">Sem destino definido</option></select></label>
    <label>Período<select id="modePeriod"></select></label>
    <label>Clima<select id="modeClimate"></select></label>
    <label class="wide"><output id="introCount"></output>Narração de abertura<textarea id="modeIntro" maxlength="200" required rows="2"></textarea></label>
    <label class="wide" id="secondLabel" hidden><output id="secondCount"></output>Narração na chegada<textarea id="modeSecond" maxlength="200" rows="2"></textarea></label>
    <p id="modeHint" class="wide"></p>
   </fieldset>
   <div class="actions"><button type="button" id="modeBack">Voltar</button><button class="primary" id="modeBegin">Iniciar</button></div>
  </form>
  <p id="modeProblem" role="status"></p>
  <p class="note">Prévia local. Os ajustes valem até fechar o laboratório. A conversa continua vinculada ao bairro.</p>
 </dialog>
`;
