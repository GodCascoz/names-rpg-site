// Optional background pass. It is never asked to sample the game canvas or the map.
const vertex=`#version 300 es
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(p,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 resolution,pan;
uniform float phase;
out vec4 pixel;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
 float s=0.,a=.5;
 for(int i=0;i<5;i++){
  s+=a*noise(p);p=mat2(1.62,1.21,-1.21,1.62)*p+4.71;a*=.51;
 }
 return s;
}
float stars(vec2 uv,float scale){
 vec2 cell=uv*scale;
 float k=hash(floor(cell));
 vec2 p=fract(cell)-.2-.6*vec2(k,hash(floor(cell)+.73));
 return smoothstep(.77,1.,k)*exp(-dot(p,p)*124.)*(.76+.24*sin(phase*.86+k*172.));
}
void main(){
 vec2 p=(gl_FragCoord.xy-resolution*.5)/resolution.y;
 vec2 uv=p+pan;
 float v=cloud(uv*3.6+vec2(.013*phase,0.));
 float fil=cloud(uv*5.8+v*2.5-vec2(0.,.009*phase));
 float band=exp(-3.0*abs(uv.y-.26*uv.x-.14+v*.36));
 vec3 col=vec3(.016,.022,.067)+mix(vec3(.12,.52,.82),vec3(.69,.16,.56),v)
  *band*pow(fil,2.)*2.6;
 col+=vec3(.7,.85,1.)*(stars(uv,83.)+stars(p+pan*1.9,37.));
 vec2 q=p+pan*.47-vec2(.35,-1.46);
 float rim=length(q)-1.21;
 col=mix(vec3(.013,.027,.077)+vec3(.035,.093,.16)*fil,col,smoothstep(-.003,.003,rim));
 col+=vec3(.18,.47,.98)*exp(-abs(rim)*45.)+vec3(.66,.84,1.)*exp(-abs(rim)*320.);
 pixel=vec4(col,1.);
}`;

function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,code);gl.compileShader(shader);
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null}
 const loc=name=>gl.getUniformLocation(program,name);
 const res=loc('resolution'),phase=loc('phase'),pan=loc('pan');
 gl.useProgram(program);
 return (t,camera)=>{
  const scale=Math.min(1,960/innerWidth,620/innerHeight);
  const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.uniform2f(res,w,h);gl.uniform1f(phase,t);
  gl.uniform2f(pan,(camera.x-768)/4200,(512-camera.y)/4200);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
export function starfield(box){
 let paint,last=-Infinity,canvas,width,height;
 return (enabled,t,camera,eco,power)=>{
  if(!enabled){if(!box.hidden)box.hidden=true;return}
  if(box.hidden){box.hidden=false;last=-Infinity}
  box.style.opacity=String(power);
  if(!eco&&paint===undefined){
   canvas=document.createElement('canvas');
   try{paint=renderer(canvas)}catch{paint=null}
   if(paint){
    box.append(canvas);
    canvas.addEventListener('webglcontextlost',()=>{canvas.remove();paint=null},{once:true});
   }
  }
  if(!paint)return; // The CSS sky and the foreground stars work without WebGL.
  if(canvas.hidden!==eco){canvas.hidden=eco;last=-Infinity}
  if(!eco&&(t<last||t-last>=1/24||width!==innerWidth||height!==innerHeight)){
   paint(t,camera);last=t;width=innerWidth;height=innerHeight;
  }
 };
}
