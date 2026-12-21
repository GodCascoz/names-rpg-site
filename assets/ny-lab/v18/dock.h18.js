const icon=(path)=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
export const dock=`
 <section id="residentMenu" class="float18" aria-label="Interações do avatar" hidden>
  <div class="handle"><strong></strong><button aria-label="Fechar menu">×</button></div><div id="choices18"></div>
 </section>
 <section id="mobile18" class="float18" aria-label="Social" hidden>
  <div class="handle"><strong></strong><button aria-label="Fechar painel">×</button></div>
  <div id="screen18"></div><p id="notice18" role="status"></p>
 </section>
 <div id="people18">
  <button id="phone18" aria-label="Abrir celular" title="Celular">${icon('M6 3h12q2 0 2 2v11q0 2-2 2h-5l-6 4v-4H5q-2 0-2-2V5q0-2 3-2 M7 9h9 M7 13h6')}</button>
  <button id="friends18" aria-label="Amigos online" title="Amigos online">${icon('M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 20c0-8 14-8 14 0 M16 5c5 0 5 7 0 7 M18 15q4 1 4 5')}</button>
  <div id="quick18"></div>
 </div>
 <label id="keep18" hidden><input type="checkbox"> Salvar em Memórias de Sessões</label>
 <button id="alert18" hidden></button>
`;
export const dockStyles=`
 :root{--ink18:#101626;--gold18:#f7ce85;--edge18:#877052}
 .float18,#conversation,#talk,#people18,#keep18,#alert18{
  position:fixed;box-shadow:0 8px 25px #04061160,0 1px 0 #ffffff15 inset;border:1px solid var(--edge18);background:#101727f5;color:#fff4db;
  border-radius:13px;font:14px/1.4 system-ui}
 #talk{bottom:12px;left:50%;transform:translateX(-50%);width:min(590px,54vw);display:flex;align-items:center;padding:5px;gap:4px;z-index:3}
 #talk>div{margin:0;gap:3px}#talk>div:last-child{flex:1;min-width:0}
 #talk #words{border:0;background:#fff5e5;color:#192033;font-weight:500;height:36px;border-radius:8px;padding-inline:10px;width:0}
 #talk #words::placeholder{color:#635966}
 #talk button,#talk select,#people18 button,.float18 button,.float18 select,.float18 input,#alert18{
  background:#202d43;color:#fff2d3;border:1px solid #46546a;border-radius:8px;font:600 13px system-ui;min-width:28px;min-height:34px;height:auto;padding:7px 9px;max-width:100%}
 #talk #speech{height:36px;background:#2a3548;padding:3px;width:113px;cursor:pointer}
 #talk #length{position:absolute;right:54px;bottom:49px;border-radius:6px;padding:2px 6px;background:#121629da;display:none}
 #talk:focus-within #length{display:block}
 #talk #submitChat,.float18 .main18{color:#151827;background:var(--gold18);border-color:#ffe3b6}
 #talk button[aria-pressed=true],#talk button:hover,#people18 button:hover,.float18 button:hover,#alert18:hover{background:#ffe4ae;color:#161725}
 #talk button:disabled,.float18 button:disabled{opacity:.5;cursor:default}
 #people18{left:12px;bottom:12px;padding:5px;display:flex;gap:4px;max-width:calc(23vw - 22px);z-index:3}
 #people18>button{min-width:37px;height:36px;padding:6px}
 #quick18{display:flex;gap:4px;min-width:0;overflow-x:auto;scrollbar-width:thin}
 #quick18 button{flex:none;max-width:120px;display:flex;align-items:center;gap:5px;overflow:hidden;white-space:nowrap}
 #quick18 button:before,.live18:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#71edb9;flex:none}
 #chatButton{bottom:12px;left:auto;right:12px;height:48px;align-items:center;font-size:13px;padding:0 10px;border-radius:12px;max-width:calc(23vw - 22px)}
 #connection{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 footer{bottom:68px;max-width:65vw;padding:2px 8px}#districts{bottom:68px}
 #msg{bottom:121px;max-width:95vw;white-space:normal;z-index:6}
 .float18,#conversation{z-index:7;overflow:auto;min-width:min(210px,90vw);max-width:96vw;max-height:79dvh;min-height:100px}
 #residentMenu{width:222px;padding:4px;background:linear-gradient(165deg,#22364b,#101625 80%)}
 .handle,#conversation .top{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;gap:8px}
 .handle{position:sticky;top:0;background:#192437;z-index:1;border-bottom:1px solid #45516a;color:#ffd692;overflow-wrap:anywhere}
 .handle button{padding:2px 7px;border:0;font-size:19px;min-height:27px}
 #choices18 button{display:flex;align-items:center;gap:8px;border:0;background:transparent;width:100%;text-align:left;padding:9px 12px;border-radius:7px}
 #choices18 button+button{border-top:1px solid #ffffff14}
 #choices18 button:before{content:'◆';font-size:9px;color:#f2c481}
 #choices18 button:hover{background:#f4ce89;color:#131e32}#choices18 button:hover:before{color:#334363}
 #mobile18{bottom:72px;left:14px;width:min(342px,92vw);height:min(490px,72dvh);border-radius:20px;padding:6px;display:flex;flex-direction:column}
 #screen18{overflow:auto;min-height:0;flex:1;padding:9px;overflow-wrap:anywhere;user-select:text;scrollbar-width:thin}
 #screen18 p{margin:5px 0 10px;white-space:pre-line}
 #screen18 h3{font:22px Georgia;margin:8px 0;color:#ffdb9e}
 #screen18 h4{font:600 11px system-ui;color:#93e3d6;text-transform:uppercase;letter-spacing:.1em;margin:13px 0 6px}
 #screen18 canvas{width:75px;height:100px;float:right;cursor:default;margin:0 0 6px 7px}
 #screen18 .row18{padding:8px;border:1px solid #465366;background:#212b40;border-radius:10px;margin-bottom:7px}
 #screen18 button,#screen18 select{margin:3px 4px 3px 0}
 #screen18 input{width:100%;user-select:text;font-weight:400;background:#f7f0e4;color:#171a29}
 #screen18 .thread18{overflow:auto;max-height:35dvh}#screen18 .mine18{margin-left:25px;background:#204844}
 #notice18,#feedback{color:#ffd79d;font-size:12px;padding:0 7px}
 #feedback:not(:empty){position:fixed;bottom:88px;left:50%;transform:translateX(-50%);background:#101727f7;padding:6px 12px;z-index:6;border-radius:8px;max-width:92vw;width:max-content}
 #keep18,#alert18{top:12px;left:50%;transform:translateX(-50%);padding:7px 12px;z-index:4}
 #keep18{font-size:12px;white-space:nowrap}#alert18{top:55px;color:#ffdf9e}
 #conversation{left:auto;right:14px;bottom:71px;width:min(420px,94vw);height:min(465px,70dvh);display:flex;flex-direction:column;background:#101728d9;backdrop-filter:blur(7px)}
 #conversation .top{margin:0;padding:2px 0 9px}#lines{max-height:none;flex:1;scrollbar-width:thin}
 #lines .ny-line{margin-bottom:5px;border-radius:9px;border:0;border-left:3px solid var(--tone);background:#0d1524c9}
 #lines .ny-line b{color:var(--tone)}
 .ny-line.fala{--tone:#92d9ff}.ny-line.acao{--tone:#ffcf70}.ny-line.pensamento{--tone:#e3b4ff}.ny-line.off{--tone:#a6e4cb}
 #balloons{inset:0;transform:none;width:100%;height:100%;max-height:none;display:block;mask-image:none;overflow:hidden}
 .ny-slot{position:absolute;width:max-content;max-width:min(340px,86vw);filter:drop-shadow(0 3px 2px #090a1466)}
 .ny-slot .ny-line{position:relative;color:#161b2e;border:2px solid #141724;border-radius:18px;background:#fffaf0;padding:7px 12px;gap:8px;font-size:14px}
 .ny-slot .ny-line b{color:#304368;font-size:11px}.ny-slot .ny-line canvas{background:#34465c;border-color:#16172d}
 .ny-slot .fala:after{content:'';position:absolute;bottom:-10px;left:var(--tip);height:14px;width:14px;background:#fffaf0;border:solid #141724;border-width:0 2px 2px 0;transform:skew(-20deg) rotate(45deg)}
 .ny-slot .acao{border-radius:3px;background:#ffdc80;border:3px double #38221a;transform:skewX(-5deg);box-shadow:4px 4px #2a1822;font-weight:700}
 .ny-slot .pensamento{background:#f4e5ff;border-radius:35px;font-style:italic;box-shadow:0 0 0 3px #f4e5ff,0 0 0 5px #261837}
 .ny-slot .pensamento:after{content:'';position:absolute;width:10px;height:10px;bottom:-11px;left:var(--tip);background:#f4e5ff;border:2px solid #261837;border-radius:50%;box-shadow:8px 8px 0 -3px #f4e5ff}
 .ny-slot .off{color:#e3f9ff;background:#13293bed;border-radius:5px;border:2px dashed #a6e4cb;font:13px/1.4 monospace}
 .ny-slot .off b{color:#a6e4cb}
 .window18{resize:both;overflow:auto;max-width:96vw;max-height:92dvh}
 .window18:not(dialog):focus-within{z-index:9}
 @media(max-width:920px){
  #talk{width:calc(100vw - 20px);bottom:8px}
  #people18{bottom:62px;left:9px;max-width:calc(100vw - 138px);padding:3px}
  #chatButton{bottom:62px;right:10px;max-width:115px;height:44px}
  #connection{display:none}footer{bottom:112px;max-width:70vw}#districts{bottom:113px;right:8px}
  #conversation,#mobile18{bottom:109px;max-height:calc(100dvh - 125px)}
  #msg,#feedback:not(:empty){bottom:164px}#keep18{top:75px}
 }
 @media(max-width:530px){
  #talk #speech{width:80px;font-size:12px}#talk button{padding:4px 5px;min-width:23px}
  #talk #words{font-size:16px;padding:3px 6px}#talk>div{gap:2px}#talk{gap:3px;padding:3px}
  #talk #submitChat{font-size:0;min-width:32px}#talk #submitChat:before{content:'➤';font-size:16px}
  #talk #length{right:5px}footer{left:8px;transform:none;max-width:calc(100vw - 90px)}
  #avatars{max-height:calc(100dvh - 270px)}#keep18{top:4px;left:6px;transform:none}
 }
 @media(prefers-reduced-motion:reduce){.ny-slot{animation:none}}
`;
