// GPU side of the vegetation. Detail is chosen per tree and frame. Trees change
// between meshes and baked views through a dithered overlap, never by popping.
import {models,species,STRIDE,INSTANCE} from './flora.js'
import {createFrustum} from './visibility.js'
import * as shader from './nature-shaders.js'
import {textureSize} from './device.js'
export const floraFiles=[
 ...['twigs','plants'].flatMap((n,i)=>[['leaves',i,'flora_'+n+'_Color'],['detail',i,'flora_'+n+'_Detail']]),
 ['barks',0,'pine_bark_Diffuse'],['barks',1,'Bark012_Diffuse'],['barkNormals',0,'pine_bark_nor_gl'],['barkNormals',1,'Bark012_nor_gl']
]
const N=species.length,CELL=96,S=INSTANCE+1
export function groupPlants(grove,boxes){
 // Match the Float32 instance attributes and the shader's autumn cutoff.
 // Spring scenes need no yellow crowns. Later visits fill only missing layers.
 const needed=new Uint8Array(N*2)
 const cells=new Map(),src=grove.data
 // First count each cell and remember its index. One flat array replaces
 // thousands of growing lists and keeps each cell's insertion order stable.
 const membership=new Uint32Array(grove.count)
 for(let i=0,n=0;i<src.length;i+=INSTANCE,n++){
  needed[src[i+11]+(Math.fround(src[i+5])>.5?N:0)]=1
  const x=Math.floor(src[i]/CELL),z=Math.floor(src[i+2]/CELL),id=x*65536+z
  let c=cells.get(id)
  if(!c){
   // Keep the 8 × 8 neighbourhood ordering without stringifying each tree.
   const order=(Math.floor(z/8)+99)*1e6+(Math.floor(x/8)+99)*1e3+((z&7)<<3|x&7)
   c={order,index:cells.size,start:0,size:0,min:[1e9,1e9,1e9],max:[-1e9,-1e9,-1e9]}
   cells.set(id,c)
  }
  const {reach}=boxes[src[i+11]],s=src[i+3]*reach
  for(let k=0;k<3;k++){c.min[k]=Math.min(c.min[k],src[i+k]-(k===1?1:s));c.max[k]=Math.max(c.max[k],src[i+k]+s)}
  membership[n]=c.index;c.size++
 }
 // Neighbouring cells are stored together. Distant runs become one draw call.
 const sorted=[...cells.values()].sort((a,b)=>a.order-b.order)
 const data=new Float32Array(src.length),cursor=new Uint32Array(sorted.length)
 let start=0
 for(const c of sorted){
  c.start=start;cursor[c.index]=start*INSTANCE;start+=c.size
 }
 for(let n=0,i=0;n<membership.length;n++,i+=INSTANCE){
  const id=membership[n],head=cursor[id]
  for(let k=0;k<INSTANCE;k++)data[head+k]=src[i+k]
  cursor[id]=head+INSTANCE
 }
 return {data,needed,cells:sorted}
}
// The high digits of the sort key identify an 8 × 8 neighbourhood.
// Bound whole runs, including crowns extending across their cell edges.
export function plantRuns(cells){
 const runs=[]
 let run
 for(let i=0;i<cells.length;i++){
  const cell=cells[i],key=Math.floor(cell.order/1000)
  if(!run||run.key!==key){
   run={key,start:i,end:i+1,span:{start:cell.start,size:cell.size},min:cell.min.slice(),max:cell.max.slice()}
   runs.push(run)
  }else{
   run.end=i+1
   run.span.size+=cell.size
   for(let j=0;j<3;j++){
    run.min[j]=Math.min(run.min[j],cell.min[j])
    run.max[j]=Math.max(run.max[j],cell.max[j])
   }
  }
 }
 return runs
}
// A fully visible neighbourhood beyond the last mesh transition occupies
// one contiguous range in the instance buffer. Never bridge a clipped cell
// here: the draw loop still applies its original gap threshold.
export function selectPlantCells(g,inFrame,eye,limit,range){
 const near=[],far=[]
 for(const run of g.runs){
  const dx=Math.max(run.min[0]-eye[0],0,eye[0]-run.max[0])
  const dz=Math.max(run.min[2]-eye[2],0,eye[2]-run.max[2])
  if(range&&(dx>range||dz>range))continue
  if(!inFrame(run))continue
  const distant=dx>limit||dz>limit
  if(!range&&distant&&inFrame.contains(run)){
   far.push(run.span)
   continue
  }
  for(let index=run.start;index<run.end;index++){
   const c=g.cells[index]
   if(!inFrame(c))continue
   if(!range&&distant){far.push(c);continue}
   const x=Math.max(c.min[0]-eye[0],0,eye[0]-c.max[0])
   const z=Math.max(c.min[2]-eye[2],0,eye[2]-c.max[2])
   if(range&&(x>range||z>range||Math.hypot(x,z)>range))continue
   if(x>limit||z>limit||Math.hypot(x,z)>limit)far.push(c)
   else near.push(c)
  }
 }
 return {near,far}
}
export function createFlora(gl,program,quality){
 const {TEXTURE_2D:D,TEXTURE_2D_ARRAY:A,ARRAY_BUFFER:BUF,FRAMEBUFFER:FB}=gl
 const programs={
  flora:program(shader.floraVertex,shader.flora),floraDepth:program(shader.floraVertex,shader.floraDepth),
  capture:program(shader.floraVertex,shader.captureFrag),impostor:program(shader.impostorVertex,shader.impostor),
  impostorDepth:program(shader.impostorVertex,shader.impostorDepth)
 }
 const anis=gl.getExtension('EXT_texture_filter_anisotropic')
 function array(size,layers){
  const t=gl.createTexture();gl.bindTexture(A,t)
  gl.texStorage3D(A,1+Math.log2(size),gl.RGBA8,size,size,layers)
  gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  if(anis)gl.texParameterf(A,anis.TEXTURE_MAX_ANISOTROPY_EXT,4)
  return t
 }
 const FINE=textureSize*2,tex={leaves:array(FINE,2),detail:array(FINE,2),barks:array(FINE/2,2),barkNormals:array(FINE/2,2)}
 async function load(picture,level=0,parallel=floraFiles.length,stagger=false,files=floraFiles){
  // Limit decoded foliage waiting for a mobile upload slot. Each full
  // leaf image alone occupies four MiB before it reaches the GPU.
  let next=0
  async function upload(){
   while(next<files.length){
    const [set,layer,file]=files[next++]
    const img=await picture(file+'.jpg'),size=img.width
    try{
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,tex[set])
     gl.texSubImage3D(A,level,0,0,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,img)
    }finally{img.close()}
   }
  }
  await Promise.all(Array.from({length:parallel},upload))
  // Switch the visible levels only after every layer has been uploaded.
  for(const name of new Set(files.map(([set])=>set))){
   const t=tex[name]
   if(stagger){
    await new Promise(requestAnimationFrame)
    if(gl.isContextLost())return
    gl.activeTexture(gl.TEXTURE0)
   }
   gl.bindTexture(A,t);gl.texParameteri(A,gl.TEXTURE_BASE_LEVEL,level);gl.generateMipmap(A)
  }
 }
 const bounds=new Float32Array(24*4),widths=new Float32Array(24)
 let meshes,boxes
 function uploadModels(){
  const trees=models()
  meshes=trees.map(m=>['near','mid'].map(k=>{
   const vao=gl.createVertexArray(),buf=gl.createBuffer()
   const indices=m[k+'Indices'],type=indices instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
   gl.bindBuffer(BUF,buf);gl.bufferData(BUF,m[k],gl.STATIC_DRAW)
   for(const [i,n,o] of [[0,3,0],[1,3,3],[2,2,6],[3,4,8]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,STRIDE*4,o*4)}
   for(let i=4;i<8;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
   gl.bindVertexArray(null)
   const count=indices.length;m[k]=m[k+'Indices']=null
   return {vao,count,type}
  }))
  boxes=trees.map((m,i)=>{
   widths[i]=m.radius
   const half=Math.max(m.radius*1.04,m.top*.52),y=m.top*.5
   bounds.set([half,y,m.spec.height,i],i*4);return {half,y,reach:Math.hypot(m.radius,m.top)}
  })
 }
 // Quad with instance attributes only.
 const quad=gl.createVertexArray();gl.bindVertexArray(quad)
 for(let i=4;i<8;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null)
 const stream=gl.createBuffer();let capacity=0
 function point(offset,stride=S){
  for(let i=0;i<3;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,stride*4,offset*4+i*16)
  if(stride===S){gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,1,gl.FLOAT,false,stride*4,offset*4+48)}
  else{gl.disableVertexAttribArray(7);gl.vertexAttrib1f(7,1)}
 }
 let crowns,crownShape
 const tiles=8,baked=new Uint8Array(N*2)
 // Interior starts need neither the tree views nor their temporary render targets.
 // The renderer fixes the impostor resolution at creation, even in automatic mode.
 function bake(needed){
  const size=quality.impostor
  const W=size*tiles,H=size*2
  if(!crowns)[crowns,crownShape]=[0,1].map(()=>{
   const t=gl.createTexture();gl.bindTexture(A,t);gl.texStorage3D(A,5,gl.RGBA8,W,H,N*2)
   gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(A,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(A,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t
  })
  // Render larger than needed, then average down to retain thin branches.
  const level=size<=128?1:2,over=2**level,big=gl.createFramebuffer(),depth=gl.createRenderbuffer(),read=gl.createFramebuffer(),write=gl.createFramebuffer()
  const temp=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(D,t);gl.texStorage2D(D,level+1,gl.RGBA8,W*over/tiles*4,H*over);return t})
  const BW=size*over*4,BH=size*over*2
  gl.bindFramebuffer(FB,big);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,BW,BH)
  gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  temp.forEach((t,i)=>gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0+i,D,t,0));gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
  const {program:p,loc:l}=programs.capture;gl.useProgram(p)
  bindTextures(l,['leafDetail','leaves','barks','barkNormals'],[tex.detail,tex.leaves,tex.barks,tex.barkNormals],0)
  gl.uniform1f(l.time,0);gl.uniform1f(l.rainfall,0);gl.uniform1f(l.gust,0)
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0)
  for(let k=0;k<N;k++)for(let gold=0;gold<2;gold++){
   const layer=k+gold*N
   if(!needed[layer]||baked[layer])continue
   gl.uniform1f(l.height,species[k].height)
   // At 128 px the distant crowns follow the same mesh used just
   // before the transition. Keep full geometry for larger atlases.
   const model=meshes[k][size<=128?1:0]
   gl.bindVertexArray(model.vao);for(let i=4;i<8;i++)gl.disableVertexAttribArray(i)
   gl.vertexAttrib4f(4,0,0,0,1);gl.vertexAttrib4f(5,0,gold?.86:.04,1,.3);gl.vertexAttrib4f(6,1,1,1,k);gl.vertexAttrib1f(7,1)
   const {half,y}=boxes[k]
   for(let half8=0;half8<2;half8++){
    gl.bindFramebuffer(FB,big);gl.viewport(0,0,BW,BH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    for(let i=0;i<4;i++)for(let row=0;row<2;row++){
     const a=(half8*4+i)*Math.PI*2/tiles,e=row*.7,s=Math.sin(a),c=Math.cos(a),cs=Math.cos(e),sn=Math.sin(e),q=1/half,z=-.3/half
     const X=[c,0,-s],Z=[s*cs,sn,c*cs],Y=[-s*sn,cs,-c*sn]
     gl.uniformMatrix4fv(l.vp,false,[X[0]*q,Y[0]*q,Z[0]*z,0,X[1]*q,Y[1]*q,Z[1]*z,0,X[2]*q,Y[2]*q,Z[2]*z,0,-X[1]*y*q,-Y[1]*y*q,-Z[1]*y*z,1])
     gl.viewport(i*size*over,row*size*over,size*over,size*over);gl.drawElements(gl.TRIANGLES,model.count,model.type,0)
    }
    for(const [j,t] of temp.entries()){
     gl.activeTexture(gl.TEXTURE15);gl.bindTexture(D,t);gl.generateMipmap(D)
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read);gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,D,t,level)
     gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,write);gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,[crowns,crownShape][j],0,layer)
     gl.blitFramebuffer(0,0,size*4,size*2,half8*size*4,0,(half8+1)*size*4,size*2,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    }
   }
   baked[layer]=1
   for(let i=4;i<8;i++)gl.enableVertexAttribArray(i)
  }
  gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE15)
  for(const t of [crowns,crownShape]){gl.bindTexture(A,t);gl.generateMipmap(A)}
  gl.bindTexture(A,null);for(const t of temp)gl.deleteTexture(t)
  for(const f of [big,read,write])gl.deleteFramebuffer(f);gl.deleteRenderbuffer(depth)
  gl.bindFramebuffer(FB,null)
 }
 function bindTextures(l,names,list,unit){
  names.forEach((n,i)=>{if(l[n]===undefined||l[n]===null)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(A,list[i]);gl.uniform1i(l[n],unit++)})
  return unit
 }
 function upload(grove){
  const count=grove?.count||0;if(!count)return null
  if(!meshes)uploadModels()
  const {data,needed,cells}=groupPlants(grove,boxes)
  if(needed.some((used,i)=>used&&!baked[i]))bake(needed)
  const buf=gl.createBuffer();gl.bindBuffer(BUF,buf);gl.bufferData(BUF,data,gl.STATIC_DRAW)
  return {data,buf,cells,count,runs:plantRuns(cells)}
 }
 const release=g=>g&&gl.deleteBuffer(g.buf)
 const lists=Array.from({length:N*2+1},()=>({a:new Float32Array(S*64),n:0}))
 function push(list,d,i,fade){
  if(list.n+S>list.a.length){const b=new Float32Array(list.a.length*2);b.set(list.a);list.a=b}
  // Avoid creating a temporary typed-array view for each visible tree.
  const dst=list.a,at=list.n
  for(let k=0;k<INSTANCE;k++)dst[at+k]=d[i+k]
  dst[at+INSTANCE]=fade;list.n+=S
 }
 const stats={near:0,mid:0,far:0,calls:0}
 /** Sort visible trees into mesh lists and collect whole cells of distant ones. */
 function select(g,vp,eye,zoom,range,inFrame){
  for(const l of lists)l.n=0
  const q=quality,n0=q.near*zoom,n1=q.mid*zoom
  const {near,far}=selectPlantCells(g,inFrame,eye,n1*1.75,range)
  for(const c of near){
   for(let i=c.start*INSTANCE,e=i+c.size*INSTANCE;i<e;i+=INSTANCE){
    const d=g.data,k=d[i+11],s=d[i+3],size=.55+.45*s*species[k].height/12
    const X=d[i]-eye[0],Y=d[i+1]+boxes[k].y*s-eye[1],Z=d[i+2]-eye[2],r=boxes[k].reach*s*.62
    const w=vp[3]*d[i]+vp[7]*(d[i+1]+boxes[k].y*s)+vp[11]*d[i+2]+vp[15]
    if(!range&&w<-r)continue
    const t=Math.hypot(X,Y*.6,Z)/size,a=(n0*1.08-t)/(n0*.16),b=(n1*1.08-t)/(n1*.16)
    if(range){push(lists[t<n1*.8?N+k:N*2],d,i,1);continue}
    if(a>0)push(lists[k],d,i,Math.min(1,a))
    if(a<1&&b>0)push(lists[N+k],d,i,a>0?-a:Math.min(1,b))
    if(b<1)push(lists[N*2],d,i,b>0?-b:1)
   }
  }
  let total=0;for(const l of lists){l.at=total;total+=l.n}
  gl.bindBuffer(BUF,stream)
  if(total*4>capacity){capacity=Math.max(total*6,65536)}
  if(capacity)gl.bufferData(BUF,capacity,gl.STREAM_DRAW)
  for(const l of lists)if(l.n)gl.bufferSubData(BUF,l.at*4,l.a,0,l.n)
  return far
 }
 /** Draw trees. `setup` binds the common scene uniforms of a program. */
 const prepareView=createFrustum()
 function draw(g,{vp,eye,setup,zoom=1,depth=false,range=null,sun=null,distantOnly=false,extra}){
  if(!g)return
  const inFrame=prepareView(vp)
  const far=distantOnly?selectPlantCells(g,inFrame,eye,-1,null).far:select(g,vp,eye,zoom,range,inFrame)
  gl.disable(gl.CULL_FACE)
  if(!distantOnly){
   const {l,unit}=setup(depth?'floraDepth':'flora');bindTextures(l,['leafDetail','leaves','barks','barkNormals'],[tex.detail,tex.leaves,tex.barks,tex.barkNormals],unit)
   gl.uniform1f(l.gust,1);extra?.(l)
   for(let j=0;j<2;j++)for(let k=0;k<N;k++){
    const list=lists[j*N+k];if(!list.n)continue
    const {vao,count,type}=meshes[k][j]
    gl.bindVertexArray(vao);gl.bindBuffer(BUF,stream);point(list.at)
    gl.uniform1f(l.height,species[k].height);gl.drawElementsInstanced(gl.TRIANGLES,count,type,0,list.n/S)
    if(!depth)stats[j?'mid':'near']+=list.n/S
   }
  }
  const {l,unit}=setup(depth?'impostorDepth':'impostor');bindTextures(l,['crowns','crownShape'],[crowns,crownShape],unit)
  gl.uniform4fv(l.bounds,bounds);gl.uniform1f(l.tileViews,tiles);gl.uniform1f(l.gust,1);gl.uniform1i(l.casting,+depth);if(sun)gl.uniform3fv(l.castFrom,sun);extra?.(l)
  gl.bindVertexArray(quad)
  const list=lists[N*2]
  if(!distantOnly&&list.n){gl.bindBuffer(BUF,stream);point(list.at);gl.drawArraysInstanced(gl.TRIANGLES,0,6,list.n/S);if(!depth)stats.far+=list.n/S}
  if(far.length){
   gl.bindBuffer(BUF,g.buf)
   for(let i=0;i<far.length;){
    const {start}=far[i];let end=start+far[i].size
    // Bridging a small hidden gap is cheaper than another draw call.
    while(++i<far.length&&far[i].start-end<220)end=far[i].start+far[i].size
    point(start*INSTANCE,INSTANCE);gl.drawArraysInstanced(gl.TRIANGLES,0,6,end-start);stats.calls++
    if(!depth)stats.far+=end-start
   }
  }
  gl.bindVertexArray(null);gl.enable(gl.CULL_FACE)
 }
 // Every instance once, as a flat quad. Used for the map of crown density.
 function cover(g){
  gl.bindVertexArray(quad);gl.bindBuffer(BUF,g.buf);point(0,INSTANCE);gl.drawArraysInstanced(gl.TRIANGLES,0,6,g.count);gl.bindVertexArray(null)
 }
 return {cover,widths,programs,load,upload,release,draw,tex,stats,bindTextures}
}
