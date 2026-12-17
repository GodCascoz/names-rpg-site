// Documento sem scripts, conexão externa, credenciais ou acesso ao DOM do site.
export function surface(access, briefing) {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox','');
  frame.referrerPolicy='no-referrer';
  frame.title="Marvel's New York — Engine Lab";
  frame.style.cssText='display:block;width:100%;height:min(650px,calc(93dvh - 70px));border:0';
  const copy = document.createElement('p');
  copy.textContent = briefing;
  frame.srcdoc = `<!doctype html><html lang="pt-BR"><head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
  *{box-sizing:border-box}
  body{margin:0;background:#061519;color:#faf5df;font-family:system-ui,sans-serif}
  main{position:relative;isolation:isolate;overflow:hidden;min-height:100vh;display:grid;align-content:space-between;gap:42px;padding:clamp(24px,6vw,68px);background:radial-gradient(ellipse at 86% 34%,#165854,transparent 57%),linear-gradient(135deg,#071c20,#071218);border-top:1px solid #40605b}
  main:before,main:after{content:'';position:absolute;z-index:-1;top:36%;left:86%;width:38vw;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);border:1px solid #d5b77573;box-shadow:0 0 0 1vw #0b242738,0 0 0 calc(1vw + 1px) #d5b77542,0 0 0 7vw #0b24271f,0 0 0 calc(7vw + 1px) #d5b77530,0 0 0 14vw #0b24271c,0 0 0 calc(14vw + 1px) #d5b77529}
  main:after{width:10vw;background:#82ebcd12;box-shadow:0 0 70px #6de9d44d,0 0 0 3vw #89ffdf09;border-color:#9ae3c3}
  header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
  header,dt{font:600 12px/1.5 system-ui;letter-spacing:.17em;text-transform:uppercase;color:#e8c888}
  header span{display:flex;align-items:center;gap:10px;color:#99f3d7}
  header span:before{content:'';width:7px;height:7px;background:currentColor;box-shadow:0 0 14px currentColor;border-radius:50%}
  h1{font:normal clamp(40px,9.8vw,112px)/.96 Georgia,serif;letter-spacing:-.055em;margin:8px 0 18px;text-wrap:balance}
  h1 span{display:block;font:600 clamp(12px,1.7vw,20px)/1.4 system-ui;letter-spacing:.26em;color:#e9cc92;margin-bottom:6px}
  p{color:#c4dcd8;font-size:clamp(15px,1.65vw,18px);max-width:49ch;line-height:1.6;margin:0;overflow-wrap:anywhere}
  dl{margin:0;display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #77aba35e;gap:22px;padding-top:24px}
  dd{margin:5px 0 0;font:normal 21px/1.25 Georgia,serif}
  @media(max-width:600px){dl{grid-template-columns:1fr;gap:16px}main:before,main:after{top:16%;left:96%}header{font-size:10px}h1{font-size:13vw}dd{font-size:18px}}
  </style></head><body><main>
  <header>Fase 01 &nbsp; / &nbsp; Ambiente experimental <span>Acesso confirmado</span></header>
  <section><h1><span>MARVEL’S NEW YORK</span>Engine Lab</h1>${copy.outerHTML}</section>
  <dl><div><dt>Credencial</dt><dd>${access==='omega'?'Rank Ômega':'Testador autorizado'}</dd></div>
  <div><dt>Versão</dt><dd>Laboratório 01</dd></div>
  <div><dt>Integração</dt><dd>Ambiente isolado</dd></div></dl>
  </main></body></html>`;
  return frame;
}
