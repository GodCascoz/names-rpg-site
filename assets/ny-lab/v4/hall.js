// A small walk-in foyer per district. Draw once at entry; no texture atlas.
export function hall(id){
 const el=document.createElement('canvas');el.width=1536;el.height=1024;
 const c=el.getContext('2d');
 const [base,wall,trim,light,floor]=[
  ['#352332','#703b31','#cc9254','#ffe5a0','#a26342'],
  ['#203745','#dfcfae','#b85438','#ffe6b3','#b8a891'],
  ['#301d29','#913f30','#dd8649','#ffcb68','#794435'],
  ['#101e32','#214256','#a58b54','#a5ebff','#667684']
 ][id];
 function box(x,y,w,h,col,line=0){
  c.fillStyle=col;c.fillRect(x,y,w,h);
  if(line){c.strokeStyle='#191527';c.lineWidth=line;c.strokeRect(x,y,w,h)}
 }
 function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const k=.48;
 c.setTransform(1,k,-1,k,768,350);
 box(0,0,640,640,base,9);
 const tile=id===3?80:40;
 for(let x=0;x<640;x+=tile)for(let y=0;y<640;y+=tile){
  box(x,y,tile,tile,floor,1);
  if((x+y)%(tile*2))box(x,y,tile,tile,'#25122422');
 }
 if(id===3){
  for(const r of [208,193,180,92,83])disc(320,320,r,r===208||r===180||r===92?trim:base);
  c.save();c.translate(320,320);
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-13,0);c.lineTo(0,168);c.lineTo(13,0);c.fillStyle=light;c.fill()}c.restore();
 }else{
  const rug=['#7b2636','#23515e','#193f39'][id];
  for(const [m,col] of [[100,base],[106,trim],[111,rug],[134,trim],[137,rug]])box(m,m,640-2*m,640-2*m,col);
  for(let i=124;i<520;i+=16)for(const j of [122,518]){disc(i,j,3,light);disc(j,i,3,light)}
 }
 for(const side of [-1,1]){
  c.setTransform(side,k,0,1,768,350);
  box(0,-304,640,304,wall,6);
  if(id===2)for(let y=-295;y<-20;y+=16)for(let x=0;x<600;x+=56)box(x+(y%32===-7?25:0),y,54,14,'#2d152848');
  for(const x of [0,208,416,624]){box(x,-306,16,306,base,2);box(x+2,-300,3,299,trim)}
  for(const y of [-310,-284,-26,-6])box(0,y,640,10,base,2);
  for(const y of [-295,-267,-16])box(0,y,640,4,trim);
  for(let n=0;n<3;n++){
   const u=30+208*n;
   box(u,-241,164,192,base,4);box(u+5,-236,154,182,trim);box(u+10,-231,144,172,'#211e2a');
   if(id===0||id===2&&side<0){
    for(let j=0;j<4;j++){
     const y=-193+j*42;
     for(let b=0;b<12;b++){
      const h=23+(b*7+j*5+n*11)%15;
      const x=u+12+b*11.6;
      if(id===2){box(x+1,y-h+9,8,h-9,'#3d7762');box(x+3,y-h,4,15,'#416351');box(x+2,y-16,6,9,light)}
      else{box(x,y-h,10,h,[wall,trim,'#53685c','#944234','#735548'][(b*7+j+n)%5]);box(x,y-8,10,2,light)}
     }
     box(u+9,y,146,4,trim,1)
    }
   }else if(id===1){
    box(u+10,-231,144,172,'#f9edcf');
    disc(u+82,-154,57,['#d54427','#274755','#b99144'][(n+side+3)%3]);
    box(u+40+n*12,-206,18,136,'#181d33');box(u+25,-98-n*26,108,12,'#f8c042');
   }else{
    box(u+10,-231,144,172,'#132332');
    if(id===3){
     for(let j=0;j<19;j++)box(u+17+j*7,-95,4,-24-83*Math.abs(Math.sin((j+n)*.43)),j%4?light:trim);
     for(let j=0;j<5;j++)box(u+16,-219+j*30,132,1,'#e2c7867a');
    }else{
     for(let j=0;j<8;j++){box(u+11+j*18,-83-(j*31+n*17)%99,16,22+(j*31+n*17)%99,'#623441');box(u+15+j*18,-79,6,9,light)}
     box(u+76,-231,9,171,base);box(u+10,-164,144,9,base)
    }
   }
   const glow=c.createRadialGradient(u+80,-247,4,u+80,-247,148);
   glow.addColorStop(0,light+'aa');glow.addColorStop(1,light+'00');box(u-26,-280,211,256,glow);
   box(u+48,-257,67,7,light);
  }
 }
 c.resetTransform();
 const g=c.createRadialGradient(768,598,70,768,598,650);
 g.addColorStop(0,'#ffdf961c');g.addColorStop(1,'#08041479');c.globalCompositeOperation='source-atop';box(0,0,1536,1024,g);
 return el;
}
