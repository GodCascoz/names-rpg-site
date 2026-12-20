export const layout=`
<style>
:host{display:block;background:#07161e;color:#eae7d8;font:14px/1.4 system-ui;--edge:#25404b;--gold:#efcf8b;--mint:#97ebd6}
*{box-sizing:border-box}
button,input,select{background:#102933;color:#e9f3ef;font:inherit;padding:8px 10px;min-width:0;border:1px solid #345361;border-radius:6px;max-width:100%}
button,select{cursor:pointer}button:hover,button:focus-visible,select:focus-visible,input:focus-visible{border-color:var(--gold);outline:1px solid var(--gold)}
button:disabled{opacity:.42;cursor:default}
button[aria-pressed=true],button.primary{background:var(--mint);color:#031a1b;border-color:transparent;font-weight:700}
button.gold{background:var(--gold);color:#101f26;font-weight:650}
header,.row,nav,footer{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
header,footer{padding:10px 16px;background:#0b2029;border-block:1px solid var(--edge)}
header{justify-content:space-between}
nav{gap:5px}
h2{font:normal 24px Georgia;color:#fff0d2;margin:0 0 12px}
h3{font:600 11px system-ui;letter-spacing:.16em;text-transform:uppercase;margin:16px 0 8px;color:var(--gold)}
small{display:block;color:#aec4c7;font-size:12px;line-height:1.5;margin:6px 0}
main{height:clamp(360px,calc(90dvh - 190px),880px);display:grid;grid-template-columns:minmax(190px,20%) minmax(0,1fr) minmax(210px,22%)}
aside{padding:14px;overflow:auto;scrollbar-color:#406374 #0e2028}
aside>button{width:100%;margin:3px 0}
label{display:grid;gap:4px;color:#bdd6d7;font-size:13px;margin:8px 0}
label input,label select{width:100%}
input[type=color]{height:40px;padding:4px}
input[type=checkbox]{width:18px;height:18px}
input[type=file]{font-size:12px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:6px;min-width:0}
.pair>*{min-width:0}
#stage{background:radial-gradient(ellipse at center,#15323f,#050e1b 85%);display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:0;border-inline:1px solid var(--edge)}
#bar,#read{padding:9px;justify-content:center;min-height:38px}
#read{color:var(--mint);text-align:center;font-size:13px}
#board{display:grid;place-items:center;min-height:0;overflow:auto;background-image:radial-gradient(#b2ede725 .8px,transparent .8px);background-size:22px 22px}
canvas{width:100%;height:100%;object-fit:contain;min-width:0;min-height:0;cursor:crosshair;touch-action:none}
footer output{flex:1;min-width:150px;color:var(--gold);overflow-wrap:anywhere}
#versions{max-width:145px}
#tools{position:relative}
[hidden]{display:none!important}
@media(max-width:880px){
 main{height:auto;grid-template-columns:1fr 1fr}
 #stage{grid-column:1/-1;grid-row:1;height:45dvh;min-height:300px}
 aside{max-height:48dvh;padding:9px}
 header,footer{padding:7px}
 button,select,input{font-size:13px;padding:8px}
 .pair{grid-template-columns:1fr}
 h2{font-size:20px}
 input{font-size:16px}
}
</style>
<header><nav aria-label="Oficinas"><button id="world">World Editor</button><button id="avatar">Fábrica de Avatares</button><button id="play">▷ Jogar</button></nav>
<div class="row"><button id="undo" title="Desfazer">↶ Desfazer</button><button id="redo">↷ Refazer</button><button id="save">Salvar</button><button id="publish" class="gold">Publicar localmente</button></div></header>
<main>
<aside id="left"></aside>
<section id="stage">
<div id="bar" class="row"></div>
<div id="board"><canvas aria-label="Área de edição e prévia"></canvas></div>
<div id="read"></div>
</section>
<aside id="right"></aside>
</main>
<footer><output role="status" id="status">Preparando o projeto…</output><select aria-label="Versões locais" id="versions"></select><button id="restore">Abrir</button><button id="import">Importar JSON</button><button id="export">Exportar JSON</button><input type="file" accept=".json" hidden id="source"></footer>
`;
