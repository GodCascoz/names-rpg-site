export function surface(){
 const frame=document.createElement('iframe');
 frame.setAttribute('sandbox','allow-scripts');
 frame.referrerPolicy='no-referrer';
 frame.title='Greenwich Village · Fase 2';
 frame.style.cssText='display:block;width:100%;height:min(86dvh,calc(94dvh - 70px));border:0';
 const src=new URL('./game.js',import.meta.url);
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
 #score{font:13px Georgia;color:#f5c580;white-space:nowrap}
 aside,#helpbox{bottom:78px;left:50%;transform:translateX(-50%);width:min(92vw,440px);padding:16px 48px 16px 20px;border-radius:10px}
 aside button,#helpbox button{position:absolute;top:5px;right:5px;background:none;border:0}
 h2{font:24px Georgia;margin:4px 0 8px}p{margin:4px 0}
 #msg{position:fixed;left:50%;transform:translateX(-50%);bottom:82px;padding:6px 14px;border-radius:16px;white-space:nowrap;background:#15121de6;color:#ffe0a4;pointer-events:none}
 #msg:empty,[hidden]{display:none!important}
 #info{position:fixed;left:12px;top:106px;background:#0c1422e8;padding:8px;font:12px/1.5 monospace;pointer-events:none}
 @media(max-width:540px){header{padding:15px 13px 33px}nav{right:8px;top:10px;gap:3px}footer{gap:1px;padding:4px 8px}footer button{font-size:12px;padding:0 7px}#msg{font-size:12px}small{letter-spacing:.15em}}
 @media(max-height:460px){nav{grid-template-columns:repeat(3,1fr)}header{padding:8px 11px 20px}footer{bottom:5px}aside,#helpbox{bottom:56px;max-height:70vh;overflow:auto}#msg{bottom:55px}#info{top:65px}}
 </style></head><body>
 <canvas tabindex="0" aria-label="Mapa de Greenwich Village. Clique para andar ou use as setas."></canvas>
 <header><small>Manhattan &nbsp; / &nbsp; 02</small><h1>Greenwich Village</h1></header>
 <nav aria-label="Câmera e controles"><button id="plus" title="Aproximar">+</button><button id="minus" title="Afastar">−</button><button id="follow" title="Seguir Nexus">◎</button><button id="fit" title="Enquadrar mapa">⛶</button><button id="mesh" title="Ver colisões e escala">◇</button><button id="help" title="Como jogar">?</button></nav>
 <div id="msg" role="status">Carregando Greenwich Village…</div>
 <aside hidden><small>Arquivo de Bleecker Street</small><h2></h2><p></p><button aria-label="Fechar relato">×</button></aside>
 <div id="helpbox" hidden><h2>As três pistas</h2><p>Toque no chão ou use WASD e as setas. Escolha um local na barra para caminhar até ele. Use E perto de uma pista para examiná-la.</p><p>Arraste o mapa. Use a roda, dois dedos ou + e − para ampliar. ◎ segue Nexus, ⛶ mostra o mapa e ◇ revela a malha.</p><button aria-label="Fechar ajuda">×</button></div>
 <div id="info" hidden></div><footer><span id="score">0 / 3</span></footer>
 <script type="module" src="${src.href}"></script></body></html>`;
 return frame;
}
