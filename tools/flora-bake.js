// Composes the twig and undergrowth atlases from CC0 leaf scans (see SOURCES.md).
// Runs in a browser page: bake(load) receives a function that returns the image
// of a scan by name and map type, and resolves to four canvases. Every sprite is a small 3D
// arrangement of bent leaves, rendered from the front into colour, normal and
// coverage. Overlap, foreshortening and the darker interior come from depth.
const scans=['LeafSet006','LeafSet007','LeafSet014','LeafSet023','LeafSet010','LeafSet021','LeafSet024','LeafSet019','Foliage001','Foliage002','Foliage003','LeafSet020']
// Crop boxes in the scan (left, top, right, bottom) and the side of the stem.
const boxes={
 LeafSet006:['l',[.03,.10,.505,.33],[.51,.10,.95,.33],[.03,.41,.505,.62],[.53,.42,.945,.64],[.03,.71,.475,.93],[.51,.715,.96,.93]],
 LeafSet007:['l',[.025,.105,.503,.3],[.503,.09,.97,.3],[.025,.43,.485,.63],[.52,.425,.94,.61],[.07,.735,.51,.9],[.525,.735,.96,.91]],
 LeafSet014:['b',[.05,.05,.27,.5],[.38,.02,.63,.47],[.72,.04,.95,.46],[.05,.53,.31,.96],[.4,.52,.65,.97],[.71,.52,.95,.97]],
 LeafSet023:['l',[.02,.02,.47,.3],[.52,.02,.99,.33],[.02,.36,.47,.65],[.5,.36,.99,.65],[.02,.68,.47,.97],[.53,.68,.97,.97]],
 LeafSet010:['b',[.05,.03,.48,.47],[.55,.03,.92,.46],[.06,.49,.46,.99],[.58,.49,.92,.98]],
 LeafSet021:['b',[.0,.0,.2,.48],[.27,.02,.42,.5],[.51,.03,.69,.51],[.74,.0,.97,.48],[.0,.5,.17,1],[.21,.53,.4,1],[.49,.51,.7,1],[.75,.5,.97,1]],
 LeafSet024:['b',[.04,.0,.3,.33],[.38,.01,.62,.33],[.7,.0,.96,.33],[.04,.34,.29,.66],[.38,.35,.62,.67],[.71,.34,.96,.67],[.04,.67,.29,.99],[.37,.68,.63,.99],[.71,.67,.97,.99]],
 LeafSet019:['r',[.28,.06,.72,.3],[.07,.31,.905,.61],[.03,.64,.935,.99]],
 Foliage001:['b',[.03,.09,.1,.91],[.14,.05,.19,.91],[.2,.07,.3,.91],[.33,.09,.38,.91],[.42,.1,.5,.91],[.53,.11,.58,.91],[.62,.13,.7,.91],[.73,.1,.79,.91]],
 Foliage002:['b',[.07,.13,.22,.98],[.37,.09,.46,.97],[.58,.11,.75,.95],[.82,.07,.91,.96]],
 Foliage003:['b',[.03,.11,.18,.81],[.2,.1,.52,.81],[.52,.14,.75,.81],[.73,.16,.96,.83]],
 LeafSet020:['b',[.0,.0,1,1]]
}
// This scan is twice as wide as high.
const ratio={LeafSet021:2}
const TAU=Math.PI*2,{sin,cos,sqrt,hypot,PI,min,max}=Math
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>mul(a,1/(hypot(...a)||1)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
let seed=1
const R=(a=0,b=1)=>{seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
let out=[]
function put(p,n,t,u,v,layer,c){out.push(...p,...n,...t,u,v,layer,...c)}
// One leaf, folded along the midrib and curling towards the tip.
function leaf(scan,p,dir,face,len,tint=[1,1,1],{fold=.22,curl=.25,k=-1,wide=1,grey=false}={}){
 const [side,...list]=boxes[scan],[l,t,r,b]=list[k<0?Math.floor(R()*list.length):k%list.length]
 const q=ratio[scan]||1,aspect=side==='b'?(r-l)*q/(b-t):(b-t)/(r-l)/q,w=len*aspect*.5*wide
 const d=norm(dir),s=norm(cross(d,face)),n=cross(s,d),layer=scans.indexOf(scan)+(grey?100:0)
 const at=(x,y)=>add(p,add(add(mul(d,len*y*(1-curl*y*.3)),mul(s,w*x)),mul(n,len*(fold*Math.abs(x)*aspect*.5-curl*y*y*.5))))
 const uv=(x,y)=>side==='b'?[l+(r-l)*(x*.5+.5),b-(b-t)*y]:side==='l'?[l+(r-l)*y,t+(b-t)*(x*.5+.5)]:[r-(r-l)*y,b-(b-t)*(x*.5+.5)]
 const X=[-1,-.5,0,.5,1],N=6
 for(let j=0;j<N;j++)for(let i=0;i<4;i++){
  const v=(a,c)=>{const y=(j+c)/N,x=X[i+a],e=.02,q=at(x,y),nx=norm(cross(add(at(x+e*(x<1?1:-1),y),mul(q,-1)).map(z=>z*(x<1?1:-1)),add(at(x,y+e),mul(q,-1))))
   // Orient the shaded side to the viewer. The scan covers the upper face.
   const m=nx[2]<0?mul(nx,-1):nx;put(q,m,s,...uv(x,y),layer,tint)}
  v(0,0);v(1,0);v(1,1);v(0,0);v(1,1);v(0,1)
 }
}
function stick(p,q,r0,r1,c){
 const d=norm(add(q,mul(p,-1))),s=norm(cross(d,[0,0,1])),n=cross(s,d)
 for(let i=0;i<5;i++){
  const v=(j,e)=>{const a=j/5*TAU,m=add(mul(s,cos(a)),mul(n,sin(a)));put(add(e?q:p,mul(m,e?r1:r0)),m,s,0,0,-1,c)}
  v(i,0);v(i+1,0);v(i+1,1);v(i,0);v(i+1,1);v(i,1)
 }
}
// A wandering shoot. Calls back at regular distances along its length.
function shoot(p,dir,len,r,c,steps,bend,each){
 let d=norm(dir)
 for(let i=0;i<steps;i++){
  const q=add(p,mul(d,len/steps)),t=(i+1)/steps
  stick(p,q,r*(1-.75*i/steps),r*(1-.75*t),c);each?.(q,d,t,i)
  p=q;d=norm(add(d,[bend[0]+R(-.11,.11),bend[1]+R(-.07,.07),R(-.12,.12)]))
 }
 return p
}
const facing=(z=.9)=>norm([R(-.75,.75),R(-.5,.75),z])
const spread=(d,side,a)=>norm([d[0]*cos(a)-side*d[1]*sin(a),d[1]*cos(a)+side*d[0]*sin(a),d[2]+R(-.4,.4)])
const brown=[.23,.165,.12]
function deciduous({scans:pool,size,twig=brown,shoots=9,len=1.72,droop=0,gap=.1,tint=()=>[1,1,1],angle=.85,span=.86,opposite=false,double=.6}){
 const pick=()=>{let q=R();for(const [s,w] of pool){if((q-=w)<=0)return s}return pool[0][0]}
 const leafy=(p,d,t,i)=>{
  for(const side of opposite?[-1,1]:[i%2?1:-1]){
   if(R()<.07)continue
   const f=size*R(.68,1.12)*(1-.22*t),dir=spread(d,side,angle*R(.7,1.25));dir[1]-=droop*.5
   leaf(pick(),p,dir,facing(),f,tint())
   // Short shoots carry two or three leaves at the same node.
   if(R()<double){const e=spread(d,-side,angle*R(.4,1.35));e[1]-=droop*.6;e[2]+=R(-.8,.8);leaf(pick(),p,e,facing(.7),f*R(.7,1),mul(tint(),.93))}
  }
 }
 const n=Math.round(len/gap)
 shoot([0,-1,0],[R(-.05,.05),1,0],len,.013,twig,n,[R(-.012,.012),-droop*.01],(p,d,t,i)=>{
  const every=max(1,Math.round(n/shoots))
  if(i%every===0&&t<.9){
   const side=(i/every)%2?1:-1,L=span*(1-.6*t)*R(.75,1.1),m=max(3,Math.round(L/gap))
   const start=spread(d,side,R(.62,1.08));start[2]+=(i/every)%3-1>0?.32:-.22
   const end=shoot(p,start,L,.008,twig,m,[-side*.02,droop?-droop*.14:.03],leafy)
   leaf(pick(),end,[side*.4,droop?-1:.6,0],facing(),size*.8,tint())
   // A side twig half way along the larger ones.
   if(L>.45)shoot(add(p,mul(start,L*.45)),spread(start,-side,R(.5,.9)),L*.52,.006,twig,max(3,Math.round(L*.52/gap)),[0,droop?-droop*.12:.02],leafy)
  }
  if(t>.25)leafy(p,d,t,i)
 })
}
// Paired needles around the current year's shoot, denser at the bud.
function pine(){
 const green=()=>mix([.19,.27,.15],[.38,.46,.24],R()),bark=[.3,.21,.14]
 const brush=(p,dir,len)=>shoot(p,dir,len,.014,bark,24,[0,.035],(q,d,t)=>{
  // Needles stay two years. The inner shoot is bare and the tip ends in a tuft.
  if(t<.3)return
  for(let k=0;k<(t>.8?8:4);k++){
   const a=R()*TAU,u=norm(cross(d,[0,0,1])),v=cross(u,d),open=R(.45,1.25)*(1.15-.45*t)
   const m=norm(add(mul(d,cos(open)),mul(add(mul(u,cos(a)),mul(v,sin(a))),sin(open)))),L=R(.24,.42),c=green()
   const e=add(q,mul(m,L));e[1]-=L*.09;stick(q,e,.0036,.0014,c)
  }
 })
 shoot([0,-1,0],[0,1,0],1.02,.028,bark,8,[R(-.02,.02),0],(p,d,t,i)=>{
  if(i===7)brush(p,[R(-.1,.1),1,.1],.62)
  else if(i>0)brush(p,spread(d,i%2?1:-1,R(.7,1)),R(.5,.68)*(1-.25*t))
 })
}
function spruce(){
 shoot([0,-1,0],[0,1,0],1.5,.02,[.28,.2,.13],8,[0,0])
 for(const [k,p,d,L] of [[1,[0,-.98,-.05],[-.62,1,0],1.5],[2,[0,-.95,-.03],[.66,1,0],1.5],[2,[0,-.85,.05],[-.05,1,0],1.8],[1,[0,-.6,.1],[.42,1,0],1.25],[1,[0,-.55,.12],[-.4,1,0],1.25]])leaf('LeafSet019',p,d,[R(-.2,.2),0,1],L,mul([.86,.95,.88],R(.8,1.05)),{fold:.1,curl:.12,k})
}
function bare(){
 const c=[.3,.235,.185]
 const fork=(p,d,L,r,n)=>{const e=shoot(p,d,L,r,c,5,[0,.02],(q,m,t,i)=>{if(n&&i>0)fork(q,spread(m,i%2?1:-1,R(.45,.8)),L*R(.4,.62),r*.6,n-1)});return e}
 fork([0,-1,0],[0,1,0],1.22,.017,3)
}
// Withered blades keep the structure of the scan but not its pigment.
const straw=()=>mul(mix([1.62,1.4,.98],[1.12,.92,.6],R()),R(.72,1.12))
const dull=()=>warm([1.05,.98,.8],[1.35,1.15,.85])()
function grass(count,h,tint,heads=0,width=1,withered=0){
 for(let i=0;i<count;i++){
  const x=R(-1,1)*.8,l=R(.4,1)*h*(1-.4*Math.abs(x)),lean=R(-.5,.5)+x*.22
  const old=R()<withered
  leaf('Foliage001',[x*.72,-1,R(-.3,.3)],[lean,1,R(-.3,.3)],norm([R(-.7,.7),.1,1]),l,old?straw():tint(),{grey:old,fold:.1,curl:R(.1,1.15),wide:width*R(.38,.72)})
 }
 for(let i=0;i<heads;i++){const x=R(-.5,.5);leaf('Foliage002',[x*.55,-1,R(.1,.3)],[x*.55+R(-.2,.2),1,0],[R(-.3,.3),0,1],R(.78,1)*h,warm([.92,.85,.76],[1.12,1,.84])(),{fold:0,curl:.1})}
}
function herb(scan,size,tint,stems=1,top=null){
 for(let k=0;k<stems;k++){
  const x=(k-(stems-1)/2)*.3+R(-.08,.08)
  shoot([x*.8,-1,R(-.25,.25)],[x*.5+R(-.12,.12),1,R(-.15,.15)],R(1.15,1.8),.012,[.33,.36,.18],17,[R(-.004,.004)-x*.006,0],(p,d,t,i)=>{
   if(i<1)return
   for(const s of [-1,1])leaf(scan,p,spread(d,s,R(.75,1.6)),facing(.6),size*(1.06-.68*t)*R(.55,1.15),mul(tint(),R(.8,1.12)),{curl:R(.2,1),wide:R(.7,1)})
   if(i%2)leaf(scan,p,[R(-.3,.3),.35,.9],[0,1,.35],size*(1-.65*t),tint(),{curl:.5})
   if(top&&t>.82)for(let j=0;j<16;j++)stick(p,add(p,[R(-.09,.09),R(.01,.13),R(0,.1)]),.007,.003,mul(top,R(.7,1.35)))
  })
 }
}
function reed(dryness){
 const c=()=>mix([.62,.86,.6],[1.5,1.25,.8],min(1,max(0,dryness+R(-.2,.2))))
 for(let i=0;i<17;i++){
  const x=R(-.33,.33),h=R(1.9,3.25),lean=R(-.05,.05),stem=mul(mix([.3,.36,.17],[.55,.45,.27],dryness),R(.8,1.15))
  let p=[x,-2,R(-.3,.3)]
  shoot(p,[lean,1,0],h,.012,stem,14,[.002,0],(q,d,t,j)=>{
   if(t>.18&&t<.93){const old=R()<dryness;leaf('Foliage001',q,spread(d,j%2?1:-1,R(.3,.65)),facing(.8),R(.55,.95)*(1.15-.4*t),old?straw():c(),{grey:old,curl:R(.4,1.1),fold:.1,wide:1.05})}
   if(t>=1&&R()<.85)for(let k=0;k<52;k++){const s=R(),a=R(-1,1);stick(add(q,[0,-.05+s*.36,0]),add(q,[a*.07*(1-s*.65)+.13*s,s*.4-.02,R(-.06,.06)]),.0065,.003,mul(mix([.5,.36,.27],[.72,.6,.44],R()),R(.75,1.1)))}
  })
 }
}
const warm=(a,b)=>()=>mul(mix(a,b,R()),R(.86,1.1)),one=warm([1,1,1],[1,1,1])
const birch=(gold,s)=>{seed=s;deciduous({scans:gold?[['LeafSet007',.68],['LeafSet006',.32]]:[['LeafSet014',.62],['LeafSet006',.38]],size:.135,gap:.058,shoots:11,droop:.75,span:.98,double:.62,tint:gold?warm([.86,.84,.82],[.84,.76,.66]):warm([.74,.76,.6],[.92,.88,.68])})}
const poplar=(aut,s)=>{seed=s;deciduous({scans:aut?[['LeafSet023',.82],['LeafSet007',.18]]:[['LeafSet023',1]],size:.175,gap:.075,shoots:10,span:.9,angle:.85,tint:aut?warm([.8,.74,.66],[.86,.82,.7]):warm([.72,.76,.72],[.88,.86,.8])})}
// Column, row, width and height in cells of 512 pixels, then the arrangement.
export const sheets=[[
 [0,0,1,1,()=>birch(0,11)],[1,0,1,1,()=>birch(0,29)],[2,0,1,1,()=>birch(1,37)],[3,0,1,1,()=>birch(1,53)],
 [0,1,1,1,()=>poplar(0,61)],[1,1,1,1,()=>poplar(0,83)],[2,1,1,1,()=>poplar(1,97)],[3,1,1,1,()=>poplar(1,101)],
 [0,2,1,1,()=>{seed=5;pine()}],[1,2,1,1,()=>{seed=77;pine()}],[2,2,1,1,()=>{seed=9;spruce()}],[3,2,1,1,()=>{seed=21;bare()}],
 [0,3,1,1,()=>{seed=13;deciduous({scans:[['LeafSet010',1]],size:.3,gap:.125,shoots:7,span:.84,opposite:true,double:.25,angle:1,tint:warm([.78,.82,.8],[.96,.94,.95])})}],
 [1,3,1,1,()=>{seed=41;deciduous({scans:[['LeafSet021',.8],['LeafSet010',.2]],size:.3,gap:.125,shoots:7,span:.84,double:.25,opposite:true,angle:1,tint:warm([.72,.74,.7],[.84,.74,.62])})}],
 [2,3,1,1,()=>{seed=19;deciduous({scans:[['LeafSet024',1]],size:.165,gap:.075,shoots:10,span:.94,tint:warm([.72,.74,.7],[.94,.9,.8])})}],
 [3,3,1,1,()=>{seed=23;deciduous({scans:[['LeafSet024',.6],['LeafSet006',.4]],size:.165,gap:.075,shoots:10,span:.94,tint:warm([1,.8,.6],[.94,.88,.72])})}]
],[
 [0,0,1,1,()=>{seed=3;grass(150,1.62,warm([.8,1,.72],[1.15,1.1,.75]))}],[1,0,1,1,()=>{seed=8;grass(150,1.75,warm([.85,.96,.75],[1.25,1.08,.8]),4,1,.22)}],
 [2,0,1,1,()=>{seed=15;grass(150,1.7,dull,5,1,.68)}],[3,0,1,1,()=>{seed=33;grass(130,1.85,dull,9,.9,.93)}],
 [0,1,1,1,()=>{seed=6;herb('LeafSet014',.36,warm([.5,.64,.45],[.68,.78,.52]),5)}],[1,1,1,1,()=>{seed=12;herb('LeafSet014',.19,warm([.66,.66,.56],[.86,.8,.64]),6,[.66,.53,.38])}],
 [2,1,1,1,()=>{seed=26;for(let i=0;i<34;i++){const a=R(-1.5,1.5);leaf('LeafSet014',[R(-.42,.42),-.98,R(-.3,.3)],[sin(a),cos(a)*.8+.05,R(-.2,.5)],[R(-.5,.5),.4,1],R(.35,.95),warm([.6,.75,.45],[.82,.92,.55])(),{curl:R(.4,1.1),wide:.8})}}],
 [3,1,1,1,()=>{seed=44;for(let i=0;i<7;i++){const a=(i-3)*.33;shoot([0,-1,0],[sin(a),cos(a),R(-.2,.3)],R(1.2,1.7),.012,[.36,.3,.14],20,[-a*.004,-.045],(p,d,t)=>{for(const s of [-1,1])leaf('LeafSet014',p,spread(d,s,1.2),facing(1.3),.34*sin(PI*min(1,t*.9+.12)),warm([.62,.72,.4],[1.05,.86,.5])(),{wide:.45,curl:.35})})}}],
 [0,2,1,2,()=>{seed=7;reed(.12)}],[1,2,1,2,()=>{seed=17;reed(.32)}],[2,2,1,2,()=>{seed=27;reed(.95)}],[3,2,1,2,()=>{seed=47;reed(.75)}]
]]
const vs=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 t;layout(location=3) in vec3 st;layout(location=4) in vec3 c;
uniform float tall;out vec3 N,T,C;out vec3 S;out float z;
void main(){N=n;T=t;C=c;S=st;z=p.z;gl_Position=vec4(p.x*.93,p.y/tall*.985,-p.z*.4,1.);}`
const fs=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 N,T,C,S;in float z;
uniform sampler2DArray colour,normals,mask;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){vec3 n=normalize(N),c=C;
 if(S.z>-.5){bool grey=S.z>99.;vec3 S=vec3(S.xy,mod(S.z+.01,100.));if(texture(mask,S).r<.5)discard;vec3 m=texture(normals,S).xyz*2.-1.;vec3 t=normalize(T-n*dot(T,n));n=normalize(n*m.z+(t*m.x+cross(n,t)*m.y)*.8);c=texture(colour,S).rgb;if(grey)c=vec3(dot(c,vec3(.34,.56,.1))*1.05);c*=C;}
 // Leaves deeper inside the sprite receive less light.
 c*=mix(.56,1.04,smoothstep(-.42,.26,z));
 a=vec4(min(c,vec3(1.)),1.);b=vec4(n*.5+.5,1.);}`
export async function bake(load,cell=512,over=4){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:false})
 const prog=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(prog,h)}
 gl.linkProgram(prog);gl.useProgram(prog)
 const units=['Color','NormalGL','Opacity']
 for(const [j,kind] of units.entries()){
  gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,1024,1024,scans.length)
  const pics=await Promise.all(scans.map(s=>load(s,kind)))
  for(const [k,img] of pics.entries())gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.uniform1i(gl.getUniformLocation(prog,['colour','normals','mask'][j]),j)
 }
 gl.activeTexture(gl.TEXTURE7)
 const results=[]
 for(const sheet of sheets){
  const size=cell*4,rgb=new Uint8ClampedArray(size*size*4),aux=new Uint8ClampedArray(size*size*4)
  for(const [col,row,w,h,build] of sheet){
   out=[];build()
   const W=cell*w,H=cell*h,data=new Float32Array(out),buf=gl.createBuffer(),vao=gl.createVertexArray()
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
   for(let i=0;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,60,i*12)}
   const fb=gl.createFramebuffer(),depth=gl.createRenderbuffer(),tex=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1+Math.log2(over),gl.RGBA8,W*over,H*over);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);return t})
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W*over,H*over)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   tex.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
   gl.viewport(0,0,W*over,H*over);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
   gl.uniform1f(gl.getUniformLocation(prog,'tall'),h);gl.drawArrays(gl.TRIANGLES,0,data.length/15)
   for(const [i,t] of tex.entries()){
    gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D)
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,Math.log2(over))
    const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.deleteFramebuffer(f)
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const s=(y*W+x)*4,d=((row*cell+H-1-y)*size+col*cell+x)*4,a=px[s+3]
     // Undo the premultiplied average along the silhouette.
     const g=a?255/a:0;if(i===0){for(let c=0;c<3;c++)rgb[d+c]=px[s+c]*g;rgb[d+3]=a}
     else{aux[d]=a?px[s]*g:128;aux[d+1]=a?px[s+1]*g:128;aux[d+2]=a;aux[d+3]=255}
    }
    gl.deleteTexture(t)
   }
   gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(depth);gl.deleteBuffer(buf);gl.deleteVertexArray(vao)
  }
  // Bleed foliage colour into empty texels by a push-pull pyramid, so that
  // distant mip levels keep the hue of the leaves.
  const levels=[{n:size,d:Float32Array.from(rgb,(v,i)=>i%4===3?v/255:v)}]
  for(let i=0;i<levels[0].d.length;i+=4)for(let c=0;c<3;c++)levels[0].d[i+c]*=levels[0].d[i+3]
  while(levels.at(-1).n>cell/256){const {n,d}=levels.at(-1),m=n/2,q=new Float32Array(m*m*4);for(let y=0;y<m;y++)for(let x=0;x<m;x++)for(let c=0;c<4;c++)q[(y*m+x)*4+c]=.25*(d[(2*y*n+2*x)*4+c]+d[(2*y*n+2*x+1)*4+c]+d[((2*y+1)*n+2*x)*4+c]+d[((2*y+1)*n+2*x+1)*4+c]);levels.push({n:m,d:q})}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4;if(rgb[i+3]>127){rgb[i+3]=255;continue}
   for(let k=1;k<levels.length;k++){const {n,d}=levels[k],j=((y>>k)*n+(x>>k))*4;if(d[j+3]>.02){for(let c=0;c<3;c++)rgb[i+c]=d[j+c]/d[j+3];break}}
   rgb[i+3]=255
  }
  for(const d of [rgb,aux]){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(new ImageData(d,size,size),0,0);results.push(c)}
 }
 return results
}
