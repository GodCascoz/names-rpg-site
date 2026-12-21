// All times are in seconds. Map lighting uses world coordinates, precipitation uses the viewport.
export const climates=['Limpo','Garoa','Chuva','Tempestade','Ventania','Neve','Nevasca','Névoa','Tempestade de areia'];
export const periods=['Madrugada','Amanhecer','Dia','Meio-dia','Tarde','Entardecer','Noite','Ciclo automático'];
// Tint, opacity, horizontal shadow displacement in body lengths, sunlight, lamp power.
const keys=[
 [15,24,71,.54,-.16,0,.88],[255,146,89,.17,1.24,.82,.24],
 [255,238,192,0,.53,0,0],[255,251,221,.05,0,.22,0],
 [255,191,98,.11,-.72,.54,0],[202,80,74,.22,-1.24,.74,.42],
 [7,14,49,.61,-.18,0,1]
];
const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
export function environment(settings,seconds,indoor=false){
 const reduced=motion?.matches||settings.still;
 const phase=settings.period||'Dia',auto=phase==='Ciclo automático';
 const hour=auto?(2+seconds/30)%7:periods.indexOf(phase);
 const i=Math.floor(hour),fraction=hour-i,blend=fraction*fraction*(3-2*fraction);
 const [r,g,b,shade,dx,sun,lamps]=keys[i].map((v,j)=>v+(keys[(i+1)%7][j]-v)*blend);
 const climate=indoor?'Limpo':settings.climate;
 const strength=climate==='Limpo'?0:(settings.intensity??75)/100;
 const clear=1-strength,sky=indoor?0:1;
 return {climate,strength,t:reduced?0:seconds,reduced,period:periods[blend<.5?i:(i+1)%7],
  tint:'rgba('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+','+shade*sky+')',
  shade:shade*sky,dx:dx*clear*sky,sun:sun*clear*sky,lamps:lamps*sky,
  life:!!settings.life&&!!sky&&clear>.5};
}

export function castShadow(c,e,x,y,size,altitude=0){
 if(Math.abs(e.dx)<.05||!size)return;
 const dx=e.dx*size,dy=size*.21;
 c.save();c.translate(x,y);
 c.rotate(Math.atan2(dy,dx));
 const length=Math.hypot(dx,dy);
 c.fillStyle='rgba(26,17,41,'+(.12+e.sun*.19)/(1+altitude)+')';
 c.beginPath();c.ellipse(length*.48,0,length*.56,size*.115,0,0,Math.PI*2);c.fill();
 c.restore();
}

function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
const surfaces=new WeakMap();
function ground(key,polys){
 if(surfaces.has(key))return surfaces.get(key);
 const p=new Path2D();
 for(const poly of polys){
  p.moveTo(...poly[0]);
  for(let j=1;j<poly.length;j++)p.lineTo(...poly[j]);
  p.closePath();
 }
 surfaces.set(key,p);return p;
}
import {terrain} from './ground.h18.js?rev=84d0e7d';
export function groundLight(c,e,key,polygons,map,posts){
 terrain(c,e,map,ground(key,polygons),posts);
}

export function lighting(c,e,w,h,posts=[]){
 if(!e.shade&&!e.sun&&!e.lamps)return;
 c.save();
 if(e.shade){c.fillStyle=e.tint;c.fillRect(0,0,w,h)}
 if(e.sun){
  // Oblique shafts point away from the sun, in the direction of cast shadows.
  const start=e.dx>=0?w*.11:w*.89;
  const drift=e.reduced?0:Math.sin(e.t*.18)*w*.024;
  c.globalAlpha=e.sun;
  glow(c,start,0,h*.72,'#fff2b568');
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#ffeeb052');g.addColorStop(1,'#fff1c200');c.fillStyle=g;
  for(const f of [0,.055,.18]){
   const x=start+drift+(e.dx>=0?1:-1)*f*w,d=e.dx*h*.62;
   c.beginPath();c.moveTo(x,0);c.lineTo(x+w*.016,0);
   c.lineTo(x+d+w*.126,h);c.lineTo(x+d,h);c.fill();
  }
 }
 if(e.lamps){
  c.globalAlpha=e.lamps;
  for(const [x,y,scale] of posts){
   glow(c,x,y,79*scale,'#ffbd59aa');
   glow(c,x,y,19*scale,'#fff7c9');
   c.save();c.translate(x,y+169*scale);c.scale(1,.32);
   glow(c,0,0,106*scale,'#ffbd594f');c.restore();
  }
 }
 c.restore();
}

// Stable particle seeds avoid random allocation or particle state per frame.
const seeds=Array.from({length:220},(_,i)=>[(i*.61803399)%1,(i*.41421356+.13)%1,(i*.75487767+.25)%1]);
const wrap=n=>n-Math.floor(n);
function wildlife(c,e,w,h,u){
 const {t}=e;
 if(e.lamps>.45){
  for(let i=0;i<50;i++){
   const [a,b,k]=seeds[i],firefly=i<10;
   c.globalAlpha=e.lamps*(.53+.38*Math.sin(t*1.7+33*k));
   c.fillStyle=firefly?'#ffea85':'#eefbff';
   const r=u*(firefly?2.6:1.5);
   c.fillRect(w*a+(firefly?Math.sin(t*.65+i)*u*30:0),
    firefly?h*(.58+b*.33)+Math.cos(i*3+t)*u*15:h*b*.26,r,r);
  }
 }else if(!e.reduced){
  c.strokeStyle='#211f31aa';c.lineWidth=1.6*u;c.beginPath();
  const x=wrap(t/44)*w*1.6-w*.3;
  for(let i=0;i<5;i++){
   const y=h*.15+u*(Math.abs(2-i)*14+Math.sin(.5*t+i)*7);
   const X=x+i*21*u,bend=Math.sin(t*6+i)*5*u;
   c.moveTo(X-8*u,y-bend);c.quadraticCurveTo(X-3*u,y-4*u,X,y);
   c.quadraticCurveTo(X+3*u,y-4*u,X+8*u,y-bend);
  }
  c.stroke();
 }
}
export function weather(c,e,w,h,u=1){
 if(!e.life&&!e.strength)return;
 c.save();
 if(e.life){wildlife(c,e,w,h,u);c.globalAlpha=1}
 const {climate:mode,strength:s,t}=e;
 const sand=mode==='Tempestade de areia',storm=mode==='Tempestade';
 const fog=mode==='Névoa',snow=mode==='Inverno'||mode==='Neve'||mode==='Nevasca';
 const gale=mode==='Ventania',drizzle=mode==='Garoa',heavy=storm||sand||mode==='Nevasca';
 if(s){
  c.globalAlpha=s;
  if(!gale){
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,sand?'#d78439b0':fog||snow?'#bfd7ef48':storm?'#11234796':'#344f7538');
   g.addColorStop(1,sand?'#e8ae5b61':fog?'#d4e5f684':snow?'#e3f4ff26':'#7595b708');
   c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  if(fog||sand||mode==='Nevasca'){
   c.save();c.scale(1,.27);
   for(let j=0;j<4;j++)glow(c,w*(wrap(t*(heavy? .085:.017)+j*.29)*1.8-.4),
    h*(1.05+j*.72),w*.48,sand?'#ffcb7d65':'#edf7ff75');
   c.restore();
  }
  if(!fog){
   const count=Math.floor(Math.min(heavy?220:drizzle?62:gale?33:124,45+w*h/(u*u*7200))*s*(e.reduced? .28:1));
   const drift=heavy?320:gale?440:snow?28:83;
   const wind=drift*(1+.24*Math.sin(t*.95));
   const fall=gale?7:sand?27:snow?heavy?175:67:drizzle?243:510;
   c.strokeStyle=sand?'#ffd994bd':gale?'#e7edfc8a':drizzle?'#ddeefa76':'#d1edffac';
   c.fillStyle='#f7fcffda';c.lineWidth=u*(drizzle? .8:1.35);c.beginPath();
   for(let i=0;i<count;i++){
    const [a,b,k]=seeds[i],speed=u*(.62+.7*k);
    const x=wrap(a+speed*(drift*t-12*Math.cos(t+i))/w)*(w+42*u)-21*u;
    const y=wrap(b+speed*fall*t/h)*(h+36*u)-18*u;
    if(snow){
     const r=speed*1.8;
     c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2);
    }else{
     const length=speed*(gale? .077:sand? .018:.024);
     c.moveTo(x,y);c.lineTo(x+wind*length,y+fall*length);
    }
   }
   if(snow)c.fill();else c.stroke();
  }
  if(storm&&!e.reduced){
   const age=t%13;
   if(age>.46&&age<.85){
    c.save();c.globalAlpha=s*Math.sin((age-.46)*Math.PI/.39);
    c.strokeStyle='#e4f4ff';c.shadowColor='#91c7ff';c.shadowBlur=10;c.lineWidth=2.4;
    const x=w*(.25+.5*wrap(Math.floor(t/13)*.73+.9));
    c.beginPath();c.moveTo(x,0);
    for(let j=1;j<=14;j++){
     const a=x-j*6+Math.sin(j*4)*18,b=h*j*.032;
     c.lineTo(a,b);
     if(j%5===0){c.lineTo(a+33,b+17);c.lineTo(a+28,b+23);c.lineTo(a+62,b+41);c.moveTo(a,b)}
    }
    c.stroke();c.restore();
   }
   if(age<1.5)glow(c,w*.74,0,h*.85,'rgba(204,222,255,'+(.48*Math.sin(age*Math.PI/1.5))+')');
  }
 }
 c.restore();
}
