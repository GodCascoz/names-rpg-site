// The two sheets use four columns, then front, back and right-facing rows.
// Each view has its own crown, sole and centre. The profile faces left by reflection.
export const people=[
 // name, age, stature (m), pace (m/s), walking radius, vigilance, umbrella
 ['Janaína',32,1.70,1.39,6.5,1.0,'#ca553c'],
 ['Otávio',74,1.64,.89,4.2,1.1,'#456657'],
 ['Mei',10,1.34,1.26,3.7,1.25,'#c54042'],
 ['Davi',23,1.82,1.57,7.6,.83,'#3b6595'],
 ['Celina',69,1.56,.97,4.8,1.08,'#8150a0'],
 ['Caio',9,1.28,1.31,3.5,1.3,'#289889'],
 ['Rui',48,1.88,1.20,5.5,.92,'#ac582f'],
 ['Lia',19,1.66,1.47,7,1.17,'#487c60']
].map(([name,age,meters,pace,radius,vigilance,color],id)=>({name,age,meters,pace,radius,vigilance,color,id}));
const views=[
 [[19,504,137],[15,506,134],[25,498,125,128,341]],
 [[46,504,129],[45,508,130],[48,497,120,118,349]],
 [[81,505,123],[79,508,121],[80,497,111,109,355]],
 [[16,506,113],[17,510,114],[30,500,104,105,345]],
 [[21,500,128],[17,503,126],[31,492,116,116,351]],
 [[60,497,128],[53,499,127],[55,490,108,107,349]],
 [[20,501,124],[11,502,122],[16,492,101,102,336]],
 [[12,500,137],[11,500,138],[19,495,124,124,337]]
];
const sheets=[];
export async function loadPeople(){
 await Promise.all([0,1].map(async i=>{
  const img=new Image();
  img.src=new URL('moradores-'+(i+1)+'.webp',import.meta.url);
  await img.decode();sheets[i]=img;
 }));
}
function umbrella(c,size,color,wind){
 c.save();c.scale(size,size);c.translate(.22,-.51);c.rotate(wind);
 c.lineCap='round';c.lineWidth=.021;c.strokeStyle='#25202c';
 c.beginPath();c.moveTo(0,.07);c.lineTo(0,-.59);c.lineTo(-.18,-.59);c.lineTo(-.18,-.83);c.stroke();
 c.translate(-.18,-.59);
 c.beginPath();c.moveTo(-.52,0);c.bezierCurveTo(-.44,-.31,.44,-.31,.52,0);
 for(let i=2;i>=-1;i--)c.quadraticCurveTo((i-.5)*.26,-.066,(i-1)*.26,0);
 c.fillStyle=color;c.fill();c.stroke();
 c.lineWidth=.012;
 for(const x of [-.26,0,.26]){
  c.beginPath();c.moveTo(0,-.23);c.quadraticCurveTo(x*.84,-.2,x,0);c.stroke();
 }
 c.restore();
}
export function paintPerson(c,n,x,y,size,t,still=false){
 const {id,color}=n.profile,img=sheets[id>>2];
 if(!img)return;
 const side=n.direction===2||n.direction===6;
 const row=side?2:n.direction===4?1:0;
 const [top,sole,center,split=center,joint=sole-143]=views[id][row];
 const left=id%4*256,base=row*512;
 const stride=still||!n.moving?0:Math.sin(n.phase);
 const step=Math.abs(stride),k=size/(sole-top);
 c.save();c.translate(x,y);
 if(n.direction===2)c.scale(-1,1);
 if(n.fleeing&&side)c.transform(1,0,-.105,1,0,0);
 c.scale(k,k);c.translate(-center,-sole);
 // Flex the supporting and swinging legs separately. The phase advances
 // with distance travelled, including while running away from danger.
 const lift=step*5;
 for(const sign of [-1,1]){
  const x0=sign<0?2:split,x1=sign<0?split:254;
  const swing=Math.max(0,stride*sign);
  const hip=split+sign*(side?19:31);
  const knee=joint+(sole-joint)*.47;
  c.save();c.translate(hip,joint-lift);
  if(side)c.rotate(sign*step*.32);
  c.translate(-hip,-joint);
  function leg(a,b){
   c.drawImage(img,left+x0,base+a,x1-x0,b-a,x0,a,x1-x0,b-a);
  }
  leg(joint-5,knee+4);
  const pivot=hip+sign*(side?23:0);
  c.translate(pivot,knee);
  if(side)c.rotate(swing*.29);
  else c.scale(1,1-swing*.15);
  c.translate(-pivot,-knee);
  leg(knee-5,sole+2);
  c.restore();
 }
 c.drawImage(img,left+2,base+top-2,252,joint-top+6,2,top-2-lift,252,joint-top+6);
 c.restore();
 if(n.rain)umbrella(c,size,color,still?0:Math.sin(t*.003+id)*.04);
 if(n.alert>0){
  c.save();c.translate(x,y-size*(n.rain?1.48:1.12));
  c.fillStyle='#ffdf86';c.strokeStyle='#28191a';c.lineWidth=3;
  c.font='bold 18px system-ui';c.textAlign='center';
  c.strokeText('!',0,0);c.fillText('!',0,0);c.restore();
 }
}
