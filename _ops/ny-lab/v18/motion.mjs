// Local test server only. Count game canvas clears independently of the HUD.
// Delay only game frame callbacks in the throttled sample, never input or SQL.
import assert from 'node:assert/strict';
export async function instrument(page,pages){
 const path='assets/ny-lab/v3/game.h18.js';
 assert.ok(pages.has(path));
 pages.set(path,pages.get(path)+`
window.readWalk=()=>({x:hero.pos[0],y:hero.pos[1],speed:actor.speed,model:selected,area:area.id});
window.peerTest=()=>({self:hero.pos,target:view(screen([hero.pos[0]+135,hero.pos[1]])),
 peers:others.map(o=>({pos:o.pos,model:o.key})),walking:!!hero.route.length});
`);
 await page.addInitScript(()=>{
  if(top===window)return;
  const raw=requestAnimationFrame.bind(window),clear=CanvasRenderingContext2D.prototype.clearRect;
  let last=0;
  const probe=window.walkProbe={gap:0,frames:[],draws:[]};
  window.requestAnimationFrame=fn=>{
   if(fn.name!=='frame')return raw(fn);
   return raw(function deliver(t){
    if(t-last<probe.gap)return raw(deliver);
    last=t;probe.frames.push(performance.now());fn(t);
   });
  };
  CanvasRenderingContext2D.prototype.clearRect=function(...args){
   if(this.canvas.id==='gameView')probe.draws.push(performance.now());
   return clear.apply(this,args);
  };
  for(const key of ['keydown','keyup'])addEventListener(key,e=>{
   if(!e.repeat&&e.code.startsWith('Arrow'))probe[key]={...window.readWalk(),ms:performance.now()};
  });
 });
}
export async function check(page,game){
 const canvas=game.locator('#gameView');
 await game.locator('#mesh').click();
 await canvas.focus();
 const summary=()=>game.locator('#info').textContent();
 const rate=ts=>Math.round(1000*(ts.length-1)/(ts.at(-1)-ts[0])*10)/10;
 async function walk(key,gap){
  await canvas.evaluate((_,gap)=>{
   Object.assign(window.walkProbe,{gap,frames:[],draws:[],keydown:null,keyup:null});
  },gap);
  await page.keyboard.down(key);
  try{await page.waitForTimeout(2650)}finally{await page.keyboard.up(key)}
  // The probe listener is registered before the game. Read the final position
  // after the game's keyup handler consumes the rest of the physics steps.
  const {frames,draws,keydown:a,keyup:b}=await canvas.evaluate(()=>({
   ...window.walkProbe,keyup:{...window.walkProbe.keyup,...window.readWalk()}
  }));
  const seconds=(b.ms-a.ms)/1000;
  const distance=Math.hypot(b.x-a.x,b.y-a.y)/50;
  const hz=rate(frames),fps=rate(draws);
  const hud=await summary();
  console.log({gap,hz,fps,seconds:+seconds.toFixed(3),distance:+distance.toFixed(3),speed:+(distance/seconds).toFixed(3),hud});
  assert.equal(b.model,'axio');assert.equal(b.area,1);
  assert.equal(a.speed,3.15);
  assert.ok(Math.abs(distance-3.15*seconds)<.08,'walk drift');
  assert.ok(draws.length>=3&&Math.abs(hz-fps)<3,'unexpected paint loss');
  if(gap){
   assert.ok(fps<=2.1);
   assert.match(hud,/\b2 FPS · rAF 2\/s/);
  }else{
   const m=hud.match(/(\d+) FPS · rAF (\d+)\/s/);
   assert.ok(m&&Math.abs(+m[1]-fps)<10&&Math.abs(+m[2]-hz)<10,'panel out of sync');
  }
 }
 await walk('ArrowRight',0);
 await walk('ArrowLeft',490);
 await canvas.evaluate(()=>{
  window.walkProbe.gap=0;
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
 });
 await page.waitForTimeout(1650);
 const resume=await canvas.evaluate(async()=>{
  const start=window.readWalk();
  delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
  await new Promise(ok=>setTimeout(ok,250));
  return {start,end:window.readWalk(),hud:document.querySelector('#info').textContent};
 });
 assert.deepEqual(resume.start,resume.end);
 assert.match(resume.hud,/Medindo…/);
 console.log('retomada',resume.hud);
 await page.waitForTimeout(1200);
 const idle=await summary();
 const match=idle.match(/(\d+) FPS · rAF (\d+)\/s/);
 assert.ok(match&&+match[1]>0&&+match[1]<=+match[2]);
 console.log('repouso',idle);
}

export async function pair(page,desktop,touch,origin){
 await touch.goto(origin+'homologacao-18.html#jogar');
 const phone=touch.frameLocator('iframe');
 await phone.getByText('Modo Livre',{exact:true}).tap();
 const count=(game,n)=>game.locator('#connection').filter({hasText:'Online · '+n}).waitFor();
 await count(phone,1);await count(desktop,1);
 await phone.locator('#districts').tap();
 await phone.locator('#stops [data-area="1"]').tap();
 await phone.locator('canvas[aria-label*="SoHo"]').waitFor({timeout:14000});
 await Promise.all([count(phone,2),count(desktop,2)]);
 const read=game=>game.locator('#gameView').evaluate(()=>window.peerTest());
 async function until(game,match){
  const deadline=Date.now()+6000;
  while(Date.now()<deadline){
   const state=await read(game);
   if(match(state))return state;
   await page.waitForTimeout(90);
  }
  assert.fail(JSON.stringify(await read(game)));
 }
 await until(phone,s=>s.peers[0]?.model==='axio');
 const first=await until(desktop,s=>s.peers.length===1);
 const {self,target:[x,y]}=await read(phone);
 await phone.locator('#gameView').tap({position:{x,y}});
 const moved=await until(phone,s=>!s.walking&&s.self[0]>self[0]+120);
 const remote=await until(desktop,s=>Math.abs(s.peers[0]?.pos[0]-moved.self[0])<.15);
 assert.ok(Math.abs(remote.peers[0].pos[1]-moved.self[1])<.15);
 assert.deepEqual(remote.self,first.self);
 await desktop.locator('#gameView').focus();
 await page.keyboard.down('ArrowRight');
 await page.waitForTimeout(770);
 await page.keyboard.up('ArrowRight');
 const final=await read(desktop);
 assert.ok(final.self[0]>first.self[0]+90);
 await until(phone,s=>Math.abs(s.peers[0]?.pos[0]-final.self[0])<.15);
 await touch.getByRole('button',{name:'Fechar ×'}).tap();
 await count(desktop,1);
 assert.equal((await read(desktop)).peers.length,0);
 console.log('OK · salas distintas, toque, teclado, duas sessões e saída');
}
