// GPU side of the terrain: maps of tree cover and shoreline, the top-down probe
// around the viewer and the instanced grass that grows on it.
import {rowCuts} from './woodland.js'
import {textureSize} from './device.js'
import {ortho,view,product} from './math.js'
import {visible} from './visibility.js'
import {INSTANCE} from './flora.js'
import * as shader from './ground-shaders.js'
import {vertex} from './shaders.js'
export const soilFiles=[['soil',0,'leaves_forest_ground_Diffuse'],['soil',1,'forrest_ground_01_Diffuse'],['soilNormals',0,'leaves_forest_ground_nor_gl'],['soilNormals',1,'forrest_ground_01_nor_gl']]
/** Exact signed distance to the banks near the edges, in metres. Positive over water. */
export function shoreField(polygons,size,frame,reach=46){
 const [l,t,w,h]=frame,data=new Float32Array(size*size).fill(reach),dx=w/size,dz=h/size
 const span=(a,b,o,d)=>[Math.max(0,Math.floor((Math.min(a,b)-reach-o)/d)),Math.min(size-1,Math.ceil((Math.max(a,b)+reach-o)/d))]
 for(const p of polygons)for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  const x=p[j],z=p[j+1],u=p[i]-x,v=p[i+1]-z,q=u*u+v*v||1,[a,b]=span(x,p[i],l,dx),[c,d]=span(z,p[i+1],t,dz)
  for(let n=c;n<=d;n++)for(let m=a;m<=b;m++){
   const X=l+(m+.5)*dx-x,Z=t+(n+.5)*dz-z,k=Math.max(0,Math.min(1,(X*u+Z*v)/q)),rx=X-k*u,rz=Z-k*v
   const r2=rx*rx+rz*rz,index=n*size+m,previous=data[index]
   if(r2<previous*previous)data[index]=Math.sqrt(r2)
  }
 }
 const rows=new Array(size)
 for(const p of polygons)rowCuts(rows,p,t,dz)
 for(let n=0;n<size;n++){
  const cuts=rows[n]??[]
  cuts.sort((a,b)=>a-b)
  for(let m=0,k=0;m<size;m++){const X=l+(m+.5)*dx;while(k<cuts.length&&cuts[k]<X)k++;if(!(k&1))data[n*size+m]*=-1}
 }
 return data
}
export function createGround(gl,program,quality,flora){
 const {TEXTURE_2D:D,TEXTURE_2D_ARRAY:A,FRAMEBUFFER:FB}=gl
 const programs={crowns:program(shader.crownVertex,shader.crownFragment),trails:program(shader.trailVertex,shader.trailFragment)}
 function prepareGrass(){
  if(quality.grass&&!programs.probe){
   programs.probe=program(vertex,shader.probe)
   programs.blades=program(shader.bladeVertex,shader.bladeFragment)
   programs.weeds=program(shader.weedVertex,shader.weedFragment)
  }
  return programs
 }
 const anis=gl.getExtension('EXT_texture_filter_anisotropic'),empty=gl.createVertexArray()
 const soil={}
 for(const k of ['soil','soilNormals']){
  soil[k]=gl.createTexture();gl.bindTexture(A,soil[k]);gl.texStorage3D(A,1+Math.log2(textureSize),gl.RGBA8,textureSize,textureSize,2);gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  if(anis)gl.texParameterf(A,anis.TEXTURE_MAX_ANISOTROPY_EXT,8)
 }
 async function load(picture,level=0,stagger=false){
  await Promise.all(soilFiles.map(async([set,layer,file])=>{const img=await picture(file+'.jpg');gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,soil[set]);gl.texSubImage3D(A,level,0,0,layer,img.width,img.height,1,gl.RGBA,gl.UNSIGNED_BYTE,img);img.close()}))
  // Switch the visible levels only after every layer has been uploaded.
  for(const t of Object.values(soil)){
   if(stagger){
    await new Promise(requestAnimationFrame)
    if(gl.isContextLost())return
    gl.activeTexture(gl.TEXTURE0)
   }
   gl.bindTexture(A,t);gl.texParameteri(A,gl.TEXTURE_BASE_LEVEL,level);gl.generateMipmap(A)
  }
 }
 function flat(format,w,h,filter=gl.LINEAR,levels=1){
  const t=gl.createTexture();gl.bindTexture(D,t);gl.texStorage2D(D,levels,format,w,h)
  gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,levels>1?gl.LINEAR_MIPMAP_LINEAR:filter);gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,filter)
  gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t
 }
 gl.activeTexture(gl.TEXTURE0)
 const none=flat(gl.RGBA8,1,1)
 // The power station and the city each keep their shoreline when changing
 // dates. Share the distance field and reflection cells while any scene uses them.
 const shores=new Set()
 function mapShore(banks,level){
  let l=1e9,r=-1e9,t=1e9,b=-1e9;for(const p of banks)for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1])}
  l-=50;t-=50;const w=r+50-l,h=b+50-t,size=1024
  const field=shoreField(banks,size,[l,t,w,h]),side=72
  // Coarse cells that contain open water decide whether a reflection is drawn.
  const water=[]
  for(let z=t;z<t+h;z+=side)for(let x=l;x<l+w;x+=side){
   let wet=false
   for(let k=0;k<16&&!wet;k++){const i=Math.floor((x+side*(k%4+.5)/4-l)/w*size),j=Math.floor((z+side*((k>>2)+.5)/4-t)/h*size);wet=i<size&&j<size&&field[j*size+i]>0}
   if(wet)water.push({min:[x,level-.1,z],max:[x+side,level+.1,z+side]})
  }
  const shore=flat(gl.R16F,size,size);gl.texSubImage2D(D,0,0,0,size,size,gl.RED,gl.FLOAT,field)
  return {banks,level,water,shore,shoreFrame:[l,t,1/w,1/h]}
 }
 /** Build the permanent maps of one world. */
 function survey(grove,land){
  const out={canopy:none,shore:none,canopyFrame:[0,0,0,0],shoreFrame:[0,0,0,0],level:land?.level??0,water:null}
  gl.activeTexture(gl.TEXTURE0)
  if(land?.water?.length){
   let entry
   for(const item of shores)if(item.map.banks===land.water&&item.map.level===out.level){entry=item;break}
   if(!entry){
    entry={map:mapShore(land.water,out.level),users:0}
    shores.add(entry)
   }
   entry.users++
   Object.assign(out,entry.map)
  }
  if(grove&&land?.frame){
   // Crowns and pine density use red and green. Only worn footpaths need
   // blue, which samples as zero on an RG texture for all other landscapes.
   const [l,t,w,h]=land.frame,size=2048,list=land.trails
   out.canopyFrame=[l,t,1/w,1/h]
   out.canopy=flat(list?.length?gl.RGBA8:gl.RG8,size,size,gl.LINEAR,12)
   const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb);gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,D,out.canopy,0);gl.viewport(0,0,size,size)
   gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
   const {program:p,loc:u}=programs.crowns;gl.useProgram(p);gl.uniform4fv(u.frame,out.canopyFrame);gl.uniform1fv(u.widths,flora.widths)
   flora.cover(grove)
   if(list?.length){
    // Six floats per path segment. Avoid a second, boxed copy of the map.
    const data=new Float32Array(list.length*6)
    for(let i=0;i<list.length;i++)data.set(list[i],i*6)
    const buffer=gl.createBuffer(),vao=gl.createVertexArray(),{program:q,loc:v}=programs.trails
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for(const [at,n,o] of [[4,4,0],[5,2,16]]){gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,n,gl.FLOAT,false,24,o);gl.vertexAttribDivisor(at,1)}
    gl.useProgram(q);gl.uniform4fv(v.frame,out.canopyFrame);gl.blendEquation(gl.MAX);gl.drawArraysInstanced(gl.TRIANGLES,0,6,list.length);gl.blendEquation(gl.FUNC_ADD);gl.bindVertexArray(null);gl.deleteVertexArray(vao);gl.deleteBuffer(buffer)
   }
   gl.disable(gl.BLEND);gl.bindFramebuffer(FB,null);gl.deleteFramebuffer(fb);gl.bindTexture(D,out.canopy);gl.generateMipmap(D)
  }
  return out
 }
 function release(o){
  if(!o)return
  if(o.canopy!==none){gl.deleteTexture(o.canopy);o.canopy=none}
  if(o.shore===none)return
  for(const entry of shores)if(entry.map.shore===o.shore){
   if(--entry.users===0){gl.deleteTexture(o.shore);shores.delete(entry)}
   o.shore=none
   break
  }
 }
 const SIZE=704,SPAN=176
 // Only grass and weeds read the top-down height and surface codes.
 // Allocate both attachments on the first frame that can use them.
 const needsProbe=eye=>quality.grass>0&&eye[1]<=45
 let centre=null,map,fb
 const reset=()=>{centre=null}
 function probe(eye,setup,drawScene){
  if(!needsProbe(eye))return
  if(!fb){
   gl.activeTexture(gl.TEXTURE0)
   map=flat(gl.RG16F,SIZE,SIZE,gl.NEAREST)
   const depth=gl.createRenderbuffer()
   fb=gl.createFramebuffer()
   gl.bindFramebuffer(FB,fb);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,SIZE,SIZE)
   gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,D,map,0);gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  }
  if(centre&&Math.max(Math.abs(centre[0]-eye[0]),Math.abs(centre[1]-eye[2]))<15)return
  centre=[Math.round(eye[0]/4)*4,Math.round(eye[2]/4)*4]
  const vp=product(ortho(SPAN/2,1,190),view([centre[0],140,centre[1]],[0,-1,0],[0,0,-1])),{l}=setup('probe')
  gl.uniformMatrix4fv(l.vp,false,vp);gl.bindFramebuffer(FB,fb);gl.viewport(0,0,SIZE,SIZE);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST);drawScene(vp)
 }
 function rings(vp,eye,size,from,to,fn){
  const n=Math.ceil(to/size),cx=Math.floor(eye[0]/size),cz=Math.floor(eye[2]/size)
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
   const x=(cx+i)*size,z=(cz+j)*size,dx=Math.max(x-eye[0],0,eye[0]-x-size),dz=Math.max(z-eye[2],0,eye[2]-z-size),d=Math.hypot(dx,dz)
   if(d>to||d<from)continue
   if(visible({min:[x-.6,-1.2,z-.6],max:[x+size+.6,1.7,z+size+.6]},vp))fn(x,z,d)
  }
 }
 function grass({vp,eye,setup,late,zoom=1}){
  if(!needsProbe(eye))return
  const q=quality.grass
  gl.disable(gl.CULL_FACE);gl.bindVertexArray(empty)
  const dress=name=>{
   const {l,sampler}=setup(name);gl.uniformMatrix4fv(l.vp,false,vp);sampler('probeMap',map);const unit=sampler.count()
   gl.uniform3f(l.probeFrame,centre[0],centre[1],SPAN);return {l,unit}
  }
  const {l}=dress('blades'),far=(late?[0,24,38,50]:[0,18,27,34])[q]*Math.min(1.5,zoom),close=far*.36
  for(const [reach,size,density,count] of [[close,4,late?[0,16,26,34][q]:[0,34,60,90][q],late?8:7],[far,8,late?[0,6,11,15][q]:[0,12,24,36][q],late?7:6]]){
   gl.uniform4f(l.reach,reach*.55,reach,0,0)
   rings(vp,eye,size,0,reach,(x,z,d)=>{
    const segments=d<9?3:2;gl.uniform3f(l.patchAt,x,z,size);gl.uniform1i(l.segments,segments)
    gl.drawArraysInstanced(gl.TRIANGLES,0,count*(segments*2-1)*3,Math.round(size*size*density))
   })
  }
  if(late){
   const {l,unit}=dress('weeds');flora.bindTextures(l,['leaves','leafDetail'],[flora.tex.leaves,flora.tex.detail],unit)
   const end=[0,52,76,86][q]
   gl.uniform4f(l.reach,0,0,end*.62,end)
   rings(vp,eye,16,0,end,(x,z)=>{gl.uniform3f(l.patchAt,x,z,16);gl.drawArraysInstanced(gl.TRIANGLES,0,12,Math.round(256*[0,.9,1.7,2.4][q]))})
  }
  gl.bindVertexArray(null);gl.enable(gl.CULL_FACE)
 }
 return {prepareGrass,load,survey,release,probe,reset,grass,soil,none}
}
