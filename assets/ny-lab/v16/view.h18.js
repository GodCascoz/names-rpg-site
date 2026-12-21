export const characterMarkup=`
<dialog id="dossier" aria-labelledby="sheetTitle">
 <div class="sheetTop">
  <div><small>MUNDO DE BATALHA &nbsp; / &nbsp; PERSONAGEM</small><h2 id="sheetTitle">Ficha e poderes</h2></div>
  <button id="closeSheet" aria-label="Fechar ficha">Fechar ×</button>
 </div>
 <div id="sheetTools"></div>
 <div id="sheetStatus" role="status"></div>
 <div id="sheetContent"></div>
</dialog>`;
export const characterStyles=`
 #avatars #persona{display:block;width:100%;max-width:225px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  margin-bottom:4px;text-align:left;border-color:#76c5bc;color:#a6f4e1;background:linear-gradient(110deg,#164242,#1a1827)}
 #avatars #persona:is(:focus-visible,:hover){background:#28716b;color:white}
 #dossier{padding:0 20px 18px;background:radial-gradient(ellipse at top right,#253645,transparent 68%),#111421;
  width:min(780px,95vw);max-height:90dvh;border:1px solid #ba985c;border-radius:14px;
  color:#fff1da;overflow:auto;overscroll-behavior:contain;font:14px/1.45 system-ui;overflow-wrap:anywhere}
 #dossier::backdrop{background:#050815ce}
 #dossier h2,#dossier h3{font:normal 26px Georgia;margin:2px 0}
 #dossier h3{font-size:21px}
 #dossier small{font:600 11px/1.4 system-ui;letter-spacing:.08em;color:#8be1d4}
 #dossier .sheetTop,#sheetTools{display:flex;align-items:center;justify-content:space-between;gap:9px}
 #dossier .sheetTop{position:sticky;top:0;z-index:1;background:#141b28;padding:12px 20px;margin:0 -20px 14px;border-bottom:1px solid #43505d}
 #sheetTools{flex-wrap:wrap}
 #sheetTools select{flex:1;min-width:120px}
 #dossier button,#dossier select{max-width:100%;height:auto;min-height:36px;border:1px solid #676474;background:#201e30;
  color:#fff4e6;padding:7px 10px;border-radius:7px;font:600 13px system-ui;cursor:pointer}
 #dossier select{width:100%}
 #dossier button.primary,#dossier button:hover{background:#95e3d1;color:#131827;border-color:#99ffed}
 #dossier :focus-visible{outline:2px solid #ffdf8f;outline-offset:2px}
 #dossier button:disabled{opacity:.52;cursor:default}
 #dossier label{display:block;margin:8px 0;color:#f5cf8e;font-size:12px}
 #dossier label select{margin-top:4px}
 #dossier p{font:14px/1.5 system-ui;color:#d4dce4;margin:8px 0;white-space:pre-line}
 #dossier .hint{font-size:12px;color:#bfccd4}
 #sheetStatus{color:#ffcf97;margin:10px 0}
 #sheetContent{display:grid;grid-template-columns:minmax(190px,2fr) minmax(0,3fr);gap:18px;align-items:start}
 #sheetContent .identity{padding:13px;border:1px solid #425262;border-radius:12px;background:#0b1420}
 #sheetContent canvas{display:block;margin:0 auto;width:114px;height:136px;max-width:100%;object-fit:contain}
 #sheetContent .bars{margin:8px 0 14px}
 #sheetContent .stat{display:grid;grid-template-columns:9em 1fr 2em;align-items:center;gap:5px;font-size:12px;line-height:1.85}
 #sheetContent meter{width:100%;height:10px;accent-color:#86dccc}
 #sheetContent b{text-align:right;color:#ffe1a3}
 #sheetContent details{background:#141c2b;padding:10px;border:1px solid #435464;border-radius:8px;margin:7px 0}
 #sheetContent summary{cursor:pointer;font-weight:600}
 #sheetContent summary small{float:right;padding:2px 0 0 8px}
 #sheetContent .identity button{width:100%;margin-top:7px}
 @media(max-width:590px){#sheetContent{grid-template-columns:1fr}#dossier{padding:0 12px 14px}#dossier .sheetTop{padding:9px 12px;margin:0 -12px 10px}#sheetContent canvas{float:right;width:82px;height:106px}#sheetContent label{clear:both}}
 @media(max-height:475px){#dossier .sheetTop{position:static}#avatars #persona{height:29px}}
`;
