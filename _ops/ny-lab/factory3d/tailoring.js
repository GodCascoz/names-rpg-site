// All dimensions are local to each piece. The back and front have separate
// panels, with a continuous collar, waist, cuffs and soles at the seam.
export function paintAtlas(c,panels,{parts,colors}){
 const [base,shell,trim]=colors,ink='#11131f',shine='#fff8eb',shadow='#06091969';
 c.fillStyle=base;c.fillRect(0,0,1024,1024);
 function path(d,fill,stroke=ink,w=3){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
 }
 function rect(x,y,w,h,fill,edge=ink,t=3){
  c.fillStyle=fill;c.fillRect(x,y,w,h);
  if(edge){c.lineWidth=t;c.strokeStyle=edge;c.strokeRect(x,y,w,h)}
 }
 function band(y,h,col,edge=ink){rect(-30,y,1060,h,col,edge)}
 function disc(x,y,r,fill,stroke=ink,w=4){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 function mirror(fn){
  for(const sign of [-1,1]){c.save();c.scale(sign,1);fn();c.restore()}
 }
 function frontBack(fn){
  for(const back of [false,true]){
   c.save();c.translate(back?750:250,0);fn(back);c.restore();
  }
 }
 function emblem(id,y,r){
  c.save();c.translate(0,y);c.scale(r/50,r/50);
  if(id===1){
   path('M0 -56 L47 -30 40 19 0 55 -40 19 -47 -30Z',base,trim,5);
   path('M0 -39 L12 -14 6 -17 6 7 24 -8 19 -12 31 -22 30 1 0 32 -30 1 -31 -22 -19 -12 -24 -8 -6 7 -6 -17 -12 -14Z',trim,null);
  }else if(id===2){
   disc(0,0,49,base,trim,6);disc(0,0,28,trim);
   c.rotate(-.43);c.beginPath();c.ellipse(0,0,63,13,0,0,Math.PI*2);
   c.strokeStyle=shine;c.lineWidth=6;c.stroke();disc(45,-9,6,shine,null);
  }else{
   path('M0 -60 L36 -4 0 50 -36 -4Z',ink,trim,5);
   path('M0 -43 L8 -11 24 -5 7 2 0 31 -7 2 -24 -5 -8 -11Z',trim,null);
  }
  c.restore();
 }
 function creases(x,y,w,n){
  c.save();c.translate(x,y);c.scale(w/90,1);
  for(let i=0;i<n;i++){
   c.translate(2,11);
   path('M0 0 Q31 17 90 -5 Q40 22 0 7Z',shadow,null);
   path('M6 8 Q46 18 77 3',null,'#ffffed54',2);
  }
  c.restore();
 }
 function torso(id){
  band(0,350,shell,null);
  frontBack(back=>{
   if(id===1){
    mirror(()=>{
     path('M0 231 Q78 156 147 63 L250 76 250 375 110 359 57 254Z',base);
     path('M0 222 Q92 149 150 65 L172 71 Q93 172 0 246Z',trim);
     path('M58 256 Q133 231 166 170 L154 275 122 334 91 321Z',shell);
     for(let i=0;i<3;i++)path('M100 '+(263+i*17)+' l37 -21',null,ink,6);
    });
    for(let y=119;y<221;y+=17)for(let x=-94;x<105;x+=22)
     if(Math.abs(x)<210-y)path('M'+x+' '+y+' q11 14 22 0',null,'#0b122842',2);
   }else if(id===2){
    mirror(()=>{
     path('M0 226 L62 224 111 187 149 85 253 84 253 378 137 366 98 282 0 261Z',base);
     path('M0 247 L92 225 131 172 169 89 250 90 250 125 183 128 149 193 100 243 0 267Z',trim);
     path('M18 273 L81 265 117 341 10 341Z',shell);
     for(let i=0;i<3;i++)path('M26 '+(286+i*16)+' l52 -6',null,'#17203598',4);
     path('M0 96 L73 100 132 71 97 129 59 141 0 138Z',trim);
    });
   }else{
    bandLocal(0,365,base);
    mirror(()=>{
     path('M0 281 L73 144 146 63 249 91 249 163 158 128 97 197 56 301Z',shell);
     path('M0 271 L86 168 161 108 95 192 0 317Z',trim);
     path('M59 316 L146 205 191 187 118 306 106 352 71 352Z',shell);
     path('M91 163 L142 90 157 91',null,trim,6);
    });
   }
   if(back){
    rect(-36,92,72,230,base);rect(-6,103,12,204,trim,null);
    for(let i=0;i<5;i++)rect(-24,145+i*29,48,12,shell);
   }else emblem(id,id===1?173:id===2?185:201,id===1?48:53);
  });
  frontBack(back=>mirror(()=>{
   creases(59,273,68,3);
   path('M24 403 L31 473 93 498',null,ink,3);
   path('M29 406 L37 471 96 495',null,'#fff6cd4d',2);
   path('M38 404 L114 414 177 475 160 482 86 446Z',shadow);
   for(let i=0;i<4;i++)path('M141 '+(193+i*13)+' l38 -17',null,'#ffffff38',2);
  }));
  band(0,65,base);band(38,10,trim);band(63,6,ink);
  band(335,62,ink);band(345,37,'#393744');
  for(let x=50;x<970;x+=100){
   if(x===250||x===750)continue;
   rect(x-28,337,56,60,base);rect(x-23,342,46,22,'#54505b');rect(x-6,356,12,9,trim);
  }
  rect(208,335,84,59,shell);rect(217,343,66,43,base);rect(232,357,36,13,trim);
  frontBack(()=>mirror(()=>path('M32 398 L146 398 215 478 180 498Z',shell)));
 }
 function bandLocal(y,h,fill){rect(-251,y,502,h,fill,null)}
 function sleeve(id){
  band(0,500,id===2?shell:base,null);
  band(0,118,id===1?shell:base);
  if(id===3){band(48,17,trim);band(80,7,trim)}
  else {band(56,40,id===2?trim:base);band(110,15,trim)}
  frontBack(back=>{
   if(id!==2)path('M-184 138 L0 167 184 138 127 253 0 269 -127 253Z',shell);
   mirror(()=>path('M58 143 L82 143 127 232 105 239Z',id===2?base:trim));
   if(back)path('M-119 208 L0 175 119 208 92 273 0 291 -92 273Z',ink);
   path('M-147 310 L0 265 147 310 98 403 -98 403Z',id===2?base:shell);
   for(let i=0;i<3;i++)rect(-56,315+i*21,112,9,base,ink,2);
   mirror(()=>{creases(9,210,130,3);disc(114,325,7,trim);disc(94,379,6,ink)});
  });
  band(399,105,ink);band(407,15,trim);band(434,42,base);band(479,8,trim);
 }
 function legs(id){
  band(0,500,id===2?shell:base,null);
  for(const x of [0,500,1000]){
   rect(x-81,0,162,480,id===2?base:shell);
   rect(x-17,50,34,390,trim);
   if(id===1){rect(x-70,92,140,128,ink);rect(x-60,98,120,72,base);rect(x-18,147,36,19,trim)}
  }
  frontBack(()=>mirror(()=>{
   creases(12,81,160,3);creases(40,205,127,2);creases(77,393,95,3);
   path('M158 15 L148 234 114 278',null,ink,5);
   path('M153 15 L143 232 109 277',null,'#fff8d84a',3);
  }));
  if(id===2)band(154,26,trim);
  if(id===3){band(164,8,trim);band(184,8,trim)}
  band(289,118,ink);band(311,68,base);
  path('M115 315 L158 252 342 252 385 315 349 395 250 421 151 395Z',id===2?base:shell,ink,7);
  path('M138 319 L168 268 332 268 362 319 333 374 250 393 167 374Z',shadow);
  path('M160 313 L250 333 340 313 332 339 250 359 168 339Z',trim);
  band(450,51,base);band(459,12,trim);
 }
 function boots(id){
  band(0,500,base,null);band(22,22,ink);band(45,14,trim);
  frontBack(back=>{
   path('M-140 61 L140 61 95 226 0 261 -95 226Z',back?base:shell);
   if(!back)path(id===2?'M-78 72 L78 72 30 215 0 235 -30 215Z':'M-21 63 L21 63 15 217 0 234 -15 217Z',id===2?base:trim);
  });
  band(239,39,ink);band(253,11,trim);
  frontBack(back=>{if(!back)path('M-210 429 Q0 309 210 429 L212 465 -212 465Z',shell)});
  band(314,23,id===3?trim:shell);band(344,8,trim);
  frontBack(()=>mirror(()=>{
   path('M86 72 L71 200 0 239',null,'#fffbef85',3);
   for(let i=0;i<4;i++)path('M94 '+(121+i*13)+' l86 -14',null,ink,6);
   disc(130,282,18,base);disc(130,282,10,trim);
  }));
  band(439,63,ink);band(443,9,trim);band(459,17,'#373643');
  for(let i=0;i<1000;i+=28)rect(i,468,8,32,ink,null);
 }
 c.lineJoin='round';
 panels.forEach(([x,y,w,h],i)=>{
  if(!parts[i])return;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+5,y+5);c.scale((w-10)/1000,(h-10)/500);
  [torso,sleeve,legs,boots][i](parts[i]);
  // Edge shading, highlight and fine diagonal ink grain follow the UV wrap.
  const g=c.createLinearGradient(0,0,1000,0);
  [shadow,'#ffffff22',shadow,'#ffffff13',shadow].forEach((col,j)=>g.addColorStop(j/4,col));
  c.fillStyle=g;c.fillRect(-25,-15,1050,530);
  c.beginPath();for(let k=-170;k<1050;k+=7){c.moveTo(k,-5);c.lineTo(k+157,515)}
  c.strokeStyle='#0b071b27';c.lineWidth=1.4;c.stroke();c.restore();
 });
}
