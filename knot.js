// Original FIUDGIN art.mjs surface. Parametric frame adapted from
// Three.js TorusKnotGeometry r187 (MIT, assets/THREE-LICENSE.txt).
(() => {
const host=document.querySelector('.art')
if(!host)return
const still=host.querySelector('img'), control=document.querySelector('.pause')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const light=navigator.connection?.saveData||navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2||matchMedia('(pointer:coarse)').matches
if(reduce.matches||light)return
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
if(!gl)return
const program=gl.createProgram()
function shader(type,src){
 const sh=gl.createShader(type)
 gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src)
 gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))return false
 gl.attachShader(program,sh)
 return true
}
if(!shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in float phase;
out vec3 N;
out float W, T;
uniform vec3 rotation;
void main(){
 vec3 c=cos(rotation),s=sin(rotation);
 mat3 spin=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*
           mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*
           mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
 vec3 p=spin*point;
 N=spin*normal;
 W=p.z;
 T=phase;
 gl_Position=vec4(p.xy/2.12,-p.z*.32,1.);
}`)||!shader(gl.FRAGMENT_SHADER,`
in vec3 N;
in float W,T;
uniform vec2 source;
out vec4 pixel;
float sq(float v){return v*v;}
void main(){
 float m=sin(T),q=cos(T),z=N.z;
 float r=2.*z*(N.y*(.86+source.y)+N.x*(.39+source.x))+(2.*z*z-1.)*.28+.018*m;
 float light=.71+.22*sin(5.*r)+.12*cos(11.*r)-.48*exp(-sq(r+.31)*73.)+.36*exp(-sq(r-.66)*150.)-.43*exp(-sq(r-.88)*100.);
 float blue=exp(-sq(r+.64)*65.)+.68*exp(-sq(r-.94)*340.);
 float l=(light+.068*m+.04*q-.24*pow((1.-q)/2.,6.))*(.92+.16*W);
 pixel=vec4(clamp((vec3(l*250.)+vec3(0.,7.,18.)+blue*vec3(-135.,-72.,96.))/255.,.035,1.),1.);
}`))return
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
gl.useProgram(program)
const {sin,cos,PI,hypot}=Math
const pos=u=>[(2+cos(1.5*u))*.5*cos(u),(2+cos(1.5*u))*.5*sin(u),.5*sin(1.5*u)]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=v=>{const l=hypot(...v);return v.map(a=>a/l)}
// Z .48, X .16, Y -.28, same pivot as the original 2400 x 180 mesh.
const rotate=([x,y,z])=>[.832119856*x-.482848432*y-.272825836*z,.455881001*x+.875665588*y-.159318207*z,.315830743*x+.008195728*y+.94878015*z]
const pivot=[-.000452578,-.11647588,-.045080304]
const count=2400, sides=180
const points=new Float32Array((count+1)*(sides+1)*7)
const rings=Array.from({length:sides+1},(_,j)=>[-cos(j*2*PI/sides),sin(j*2*PI/sides)])
let at=0
for(let i=0;i<=count;i++){
 const u=i/count*4*PI,p=pos(u),p2=pos(u+.01),t=p2.map((x,k)=>x-p[k])
 const b=unit(cross(t,p2.map((x,k)=>x+p[k]))),n=rotate(unit(cross(b,t))),v=rotate(b)
 const origin=rotate(p).map((x,k)=>x-pivot[k])
 const phase=i/count*PI*368, radius=.395+.003*cos(phase)
 for(const [a,d] of rings){
  for(let k=0;k<3;k++){
   const normal=a*n[k]+d*v[k]
   points[at+k]=origin[k]+radius*normal
   points[at+k+3]=normal
  }
  points[at+6]=phase;at+=7
 }
}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i)}
// On slow GPUs draw fewer subdivisions of the same circular cross-section.
function topology(step){
 const ids=new Uint32Array(count*(2*(sides/step+1)+1))
 let offset=0
 for(let i=0;i<count;i++){
  for(let j=0;j<=sides;j+=step){
   const a=i*(sides+1)+j
   ids[offset++]=a;ids[offset++]=a+sides+1
  }
  ids[offset++]=0xffffffff
 }
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW)
 return ids.length
}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
let length=topology(1)
gl.enable(gl.DEPTH_TEST)
gl.enable(gl.CULL_FACE)
const spin=gl.getUniformLocation(program,'rotation'),lamp=gl.getUniformLocation(program,'source')
let lost=false,x=0,y=0,tx=0,ty=0,clock=0,last=0,id=0,shown=true,paused=false,slow=0,lite=false
function resize(){
 const size=Math.min(lite?620:1250,Math.ceil(host.clientWidth*Math.min(devicePixelRatio,1.6)))
 canvas.width=canvas.height=size
 gl.viewport(0,0,size,size)
}
function frame(now){
 if(lost||!shown||document.hidden||reduce.matches)return
 if(now-last<(lite?49:29)&&!paused){id=requestAnimationFrame(frame);return}
 const delta=Math.min(100,now-last)
 if(delta>75&&!lite&&last&&++slow>5){lite=true;length=topology(3);resize()}
 last=now
 if(!paused){
  clock+=delta*.001
  x+=(tx-x)*(1-Math.exp(-delta/170));y+=(ty-y)*(1-Math.exp(-delta/170))
 }
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform3f(spin,.095*sin(clock*.51)+y*.24,.14*sin(clock*.4)+x*.32,.04*sin(clock*.67)-x*.09)
 gl.uniform2f(lamp,x*.095+.035*sin(clock*.69),y*.055)
 gl.drawElements(gl.TRIANGLE_STRIP,length,gl.UNSIGNED_INT,0)
 host.classList.add('live')
 if(!paused)id=requestAnimationFrame(frame)
}
function sync(){
 cancelAnimationFrame(id)
 control.hidden=reduce.matches||lost
 if(reduce.matches){host.classList.remove('live');return}
 last=performance.now()-34;frame(performance.now())
}
host.append(canvas)
resize()
control.onclick=()=>{
 paused=!paused
 control.textContent=paused?'▶':'Ⅱ'
 control.setAttribute('aria-label',paused?'Запустить анимацию узла':'Приостановить анимацию узла')
 sync()
}
document.querySelector('.hero').addEventListener('pointermove',e=>{
 tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1
})
document.querySelector('.hero').addEventListener('pointerleave',()=>{tx=ty=0})
new IntersectionObserver(([e])=>{shown=e.isIntersecting;sync()}).observe(host)
new ResizeObserver(()=>{resize();sync()}).observe(host)
document.addEventListener('visibilitychange',sync)
reduce.addEventListener('change',sync)
canvas.addEventListener('webglcontextlost',()=>{lost=true;shown=false;cancelAnimationFrame(id);host.classList.remove('live');control.hidden=true})
})()

