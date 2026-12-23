import {partition,visible} from './visibility.js'
import {radiance,panorama} from './sky.js'
import {closestFloor} from './levels.js'
import {meshes} from './geometry.js'
import {materials,atlas} from './textures.js'
import {PI,view,perspective,ortho,product,mul,add,norm,cross,sub} from './math.js'
import * as shader from './shaders.js'
import {temporal} from './nature-shaders.js'
import {createFlora,floraFiles} from './flora-gl.js'
import {createGround} from './ground.js'
import {tiers,ladder,createGovernor} from './quality.js'

export async function createRenderer(canvas,progress,look){
 const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',antialias:false,alpha:false,depth:false,stencil:false})
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 mit HDR-Unterstützung wird benötigt. Bitte Hardwarebeschleunigung aktivieren.')
 const {TEXTURE_2D:D,TEXTURE_2D_ARRAY:A,FRAMEBUFFER:FB,ARRAY_BUFFER:BUF,DEPTH_ATTACHMENT:DEP,COLOR_ATTACHMENT0:RGB}=gl
 const anis=gl.getExtension('EXT_texture_filter_anisotropic')
 // Queue the entire shader graph first. Waiting on each individual
 // compile here used to delay the first texture request.
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 const pending=[]
 function program(v,f){
   const program=gl.createProgram(),shaders=[],loc={}
   for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const sh=gl.createShader(type)
     gl.shaderSource(sh,src);gl.compileShader(sh)
     gl.attachShader(program,sh);shaders.push(sh)
   }
   gl.linkProgram(program)
   pending.push({program,shaders,loc})
   return {program,loc}
 }
 async function finishPrograms(){
   if(parallel){
     while(pending.some(({program})=>!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR))){
       if(gl.isContextLost())throw Error('Die Verbindung zur Grafikkarte wurde unterbrochen.')
       await new Promise(resolve=>setTimeout(resolve,12))
     }
   }
   for(const {program,shaders,loc} of pending){
     if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
       const details=shaders.map(sh=>gl.getShaderInfoLog(sh)).filter(Boolean)
       throw Error(details.join('\n')||gl.getProgramInfoLog(program))
     }
     for(const sh of shaders)gl.deleteShader(sh)
     const count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)
     for(let i=0;i<count;i++){
       const n=gl.getActiveUniform(program,i).name
       loc[n.replace('[0]','')]=gl.getUniformLocation(program,n)
     }
   }
   pending.length=0
 }
 const programs={}
 for(const name of ['depth','material','air','bloom','adapt','final','present'])programs[name]=program(['depth','material'].includes(name)?shader.vertex:shader.quad,shader[name])
 programs.rain=program(shader.rainVertex,shader.rainFrag)
 programs.specks=program(shader.speckVertex,shader.speckFrag)
 programs.temporal=program(shader.quad,temporal)
 const key='block04.level.v1'
 let remembered;try{remembered=JSON.parse(localStorage.getItem(key))}catch{}
 const governor=createGovernor(Number.isInteger(remembered)?remembered:5),quality={scale:1}
 function adopt(first){
  const [tier,scale]=look.tier<0?ladder[governor.level]:[look.tier,1],{impostor}=quality
  Object.assign(quality,tiers[tier],{scale})
  if(!first)quality.impostor=impostor
 }
 adopt(true)
 let tierSet=look.tier
 const flora=createFlora(gl,program,quality)
 const terrain=createGround(gl,program,quality,flora)
 Object.assign(programs,flora.programs,terrain.programs)
 const geo={}
 for(const [name,points] of Object.entries(meshes())){
  const buffer=gl.createBuffer()
  gl.bindBuffer(BUF,buffer);gl.bufferData(BUF,new Float32Array(points),gl.STATIC_DRAW)
  geo[name]={buffer,count:points.length/11}
 }
 function upload(batch,tile=0){
   const parts=[]
   for(const [name,arr] of Object.entries(batch.sets)){
     const buf=gl.createBuffer(),{buffer,count}=geo[name]
     // A few dozen swept shells may cost more vertices than thousands of boxes.
     const detailed=tile>48&&count>=288&&count*arr.length/20>92000
     const grouped=tile&&(arr.length>50000||detailed)&&name!=='patch'&&!name.startsWith('stone')
     const {data,groups}=grouped?partition(arr,detailed||name==='litter'?36:tile):{data:new Float32Array(arr),groups:[{start:0,size:arr.length/20}]}
     gl.bindBuffer(BUF,buf);gl.bufferData(BUF,data,gl.STATIC_DRAW)
     for(const g of groups){
       const vao=gl.createVertexArray()
       gl.bindVertexArray(vao)
       gl.bindBuffer(BUF,buffer)
       for(let j=0;j<4;j++){
         gl.enableVertexAttribArray(j)
         gl.vertexAttribPointer(j,j===3?2:3,gl.FLOAT,false,44,j*12)
       }
       gl.bindBuffer(BUF,buf)
       for(let j=4;j<9;j++){
         gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,80,g.start*4+(j-4)*16);gl.vertexAttribDivisor(j,1)
       }
       parts.push({glass:name==='pane',buf:g.start===0?buf:null,vao,count,instances:g.size,box:grouped?g:null})
     }
     gl.bindVertexArray(null)
   }
   return parts
 }
 function release(parts){
   for(const p of parts){if(p.buf)gl.deleteBuffer(p.buf);gl.deleteVertexArray(p.vao)}
 }
 function draw(parts,vp,glass=false){
  for(const {vao,count,instances,box,glass:pane} of parts){
   if(pane!==glass)continue
   if(box&&!visible(box,vp))continue
   gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLES,0,count,instances)
  }
  gl.bindVertexArray(null)
 }
 function texture(type=D,filter=gl.LINEAR,repeat=false){
  const tex=gl.createTexture()
  gl.bindTexture(type,tex)
  const wrap=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE
  gl.texParameteri(type,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(type,gl.TEXTURE_WRAP_T,wrap)
  gl.texParameteri(type,gl.TEXTURE_MAG_FILTER,filter===gl.NEAREST?filter:gl.LINEAR)
  gl.texParameteri(type,gl.TEXTURE_MIN_FILTER,filter)
  if(anis&&repeat)gl.texParameterf(type,anis.TEXTURE_MAX_ANISOTROPY_EXT,4)
  return tex
 }
 const sources=['Diffuse','nor_gl','Rough']
 const loaded=sources.map((key,i)=>{
   const tex=texture(A,gl.LINEAR_MIPMAP_LINEAR,true)
   gl.texStorage3D(A,11,i===2?gl.R8:gl.RGBA8,1024,1024,materials.length+1)
   return tex
 })
 let done=0,bytes
 const offline=!!globalThis.embeddedTextures
 const total=materials.length*(offline?3:1)+4
 let mapsReady=offline
 canvas.dataset.detail=offline?'ready':'loading'
 const skyRequest=fetch(globalThis.embeddedTextures?.[panorama]??'assets/'+panorama).then(async response=>{
   if(!response.ok)throw Error('HDR-Himmel konnte nicht geladen werden.')
   const hdr=globalThis.embeddedTextures?.[panorama]?.startsWith('data:application/gzip;')
     ?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))):response
   bytes=new Uint8Array(await hdr.arrayBuffer())
   progress(++done/total)
 })
 const parquet=new Image(),woodFile='herringbone_parquet_Diffuse.jpg'
 parquet.src=globalThis.embeddedTextures?.[woodFile]??'assets/'+woodFile
 const woodRequest=parquet.decode().then(()=>{
   gl.bindTexture(A,loaded[0])
   gl.texSubImage3D(A,0,0,0,materials.length,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,parquet)
   progress(++done/total)
 })
 async function layer(k,j){
   const img=new Image()
   const filename=materials[k]+'_'+sources[j]+'.jpg'
   img.src=globalThis.embeddedTextures?.[filename]??'assets/'+filename
   await img.decode()
   gl.activeTexture(gl.TEXTURE0)
   gl.bindTexture(A,loaded[j])
   gl.texSubImage3D(A,0,0,0,k,1024,1024,1,j===2?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,img)
   if(!j||offline)progress(++done/total)
 }
 const firstMaps=offline?[0,1,2]:[0]
 await Promise.all([Promise.all([flora,terrain].map(part=>part.load(file=>globalThis.embeddedTextures?.[file]??'assets/'+file))).then(()=>progress(++done/total)),woodRequest,skyRequest,finishPrograms().then(()=>progress(++done/total)),
   ...materials.flatMap((_,k)=>firstMaps.map(j=>layer(k,j)))])
 for(const i of firstMaps){gl.bindTexture(A,loaded[i]);gl.generateMipmap(A)}
 flora.bake(1)
 // Start with neutral micro-normals and scalar roughness. Limit simultaneous
 // decodes and publish both complete mip chains atomically.
 async function refine(){
   let next=0
   async function worker(){
     while(next<materials.length*2){
       const i=next++
       await layer(i>>1,1+i%2)
     }
   }
   try{
     await Promise.all(Array.from({length:3},worker))
     for(const tex of loaded.slice(1)){
       await new Promise(requestAnimationFrame)
       gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,tex);gl.generateMipmap(A)
     }
     mapsReady=true;samples=0;canvas.dataset.detail='ready'
   }catch(error){
     canvas.dataset.detail='reduced'
     console.warn('Feinstruktur nicht verfügbar',error)
   }
 }
 if(!offline)requestAnimationFrame(()=>requestAnimationFrame(refine))
 const signs=texture(D,gl.LINEAR_MIPMAP_LINEAR)
 gl.texImage2D(D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas());gl.generateMipmap(D)
 const horizon=texture(D,gl.LINEAR_MIPMAP_LINEAR)
 const skyData=radiance(bytes)
 gl.bindTexture(D,horizon)
 gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.REPEAT)
 gl.texImage2D(D,0,gl.RGBA16F,skyData.w,skyData.h,0,gl.RGBA,gl.FLOAT,skyData.pixels)
 gl.generateMipmap(D)
 const shadowSize=2048
 const maps=texture(A)
 gl.texStorage3D(A,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,5)
 gl.texParameteri(A,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 gl.texParameteri(A,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 const shadows=gl.createFramebuffer()
 gl.bindFramebuffer(FB,shadows);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 function target(w,h,z=false,mip=false){
   const tex=texture(D,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   gl.texStorage2D(D,mip?1+Math.floor(Math.log2(Math.max(w,h))):1,gl.RGBA16F,w,h)
   const fb=gl.createFramebuffer()
   gl.bindFramebuffer(FB,fb)
   gl.framebufferTexture2D(FB,RGB,D,tex,0)
   let depth
   if(z){
    depth=texture(D,gl.NEAREST)
    gl.texStorage2D(D,1,gl.DEPTH_COMPONENT24,w,h)
    gl.framebufferTexture2D(FB,DEP,D,depth,0)
   }
   if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer wird nicht unterstützt')
   return {w,h,tex,depth,fb}
 }
 function use(name){
  const prog=programs[name];gl.useProgram(prog.program)
  let unit=0
  const l=prog.loc
  function sampler(n,t,type=D){
   if(l[n]===undefined)return
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(type,t)
   gl.uniform1i(l[n],unit++)
  }
  return {l,sampler}
 }
 const firstTarget=target(1,1)
 const exposure=[target(1,1),target(1,1)]
 let samples=0,lastPose=[],lastEye=null,frameIndex=0,fresh=true,lastVP=null,grove=null,ground=terrain.survey(null,null)
 const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r-.5}
 let w=0,h=0,targets={},scene=[],dynamic=[],bake=true,first=true
 const levels=new Float32Array(5*16)
 levels.set(product(perspective(1.68,1,.45,64),view([-3.9,19.85,5],[.22,-1,-.22])),0)
 levels.set(product(perspective(2.16,1,.5,82),view([10.3,18.8,-11.7],[-.79,-1,.62])),16)
 let lastSun='',lastLamp=''
 const sun=norm([-.58,1,-.32]),yardSun=norm([-.91,.335,-.414]),westLight=norm([-1,1.065,-.718])
 levels.set(product(ortho(56,.4,205),view(add([0,0,21],mul(sun,97)),mul(sun,-1))),32)
 function resize(){
   const scale=Math.min(devicePixelRatio,Math.sqrt(2410000/(innerWidth*innerHeight)))*look.scale*(look.tier<0?quality.scale:1)
   const W=Math.max(16,Math.floor(innerWidth*scale)),H=Math.max(16,Math.floor(innerHeight*scale))
   if(W===w&&H===h)return
   for(const t of Object.values(targets)){
    gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tex);if(t.depth)gl.deleteTexture(t.depth)
   }
   fresh=true;samples=0;w=canvas.width=W;h=canvas.height=H
   targets={
    next:target(w,h),previous:target(w,h),current:target(w,h),frame:target(w,h,true,true),mirror:target(w>>1,h>>1,true,true),
    atmos:target(w>>2,h>>2),blur:target(w>>3,h>>3),soft:target(w>>3,h>>3,false,true)
   }
 }
 function bind(t){
   gl.bindFramebuffer(FB,t?.fb??null);gl.viewport(0,0,t?.w??w,t?.h??h)
 }
 function mipmap(t){gl.bindTexture(D,t.tex);gl.generateMipmap(D)}
 function full(){gl.drawArrays(gl.TRIANGLES,0,3)}
 function render(eye,front,era,torch,time,dt,bodycam=false,roll=0,site=false,day=false,zone=0,lights=null,rainfall=0,zoom=1){
  if(look.tier!==tierSet){tierSet=look.tier;adopt()}
  resize()
  const {frame,mirror,atmos,blur,soft}=targets
  const lens=bodycam?look.lens:0
  const wide=lens*.239+Math.min(1.50,Math.max(1.235,1.722/Math.sqrt(w/h)))
  const fovy=2*Math.atan(Math.tan(wide/2)/zoom)
  const fy=Math.tan(fovy/2),fx=fy*w/h,proj=site?perspective(fovy,w/h,.145,5100):perspective(fovy,w/h,.06,1080)
  // The temporal pass follows walking and turning. Only a cut to another place or light starts afresh.
  const pose=[era,+torch,+bodycam,roll,+site,+day,zone,...Object.values(look)]
  if(pose.some((v,i)=>v!==lastPose[i]))samples=0
  if(!lastEye||Math.hypot(...eye.map((v,i)=>v-lastEye[i]))>3){samples=0;fresh=true}
  lastPose=pose;lastEye=[...eye]
  const steady=proj.slice(),step=1+frameIndex++%16,jx=halton(step,2),jy=halton(step,3)
  proj[8]=jx*2/w;proj[9]=jy*2/h
  const up=[Math.sin(roll),Math.cos(roll),0]
  const lakeView=site&&ground.water&&eye[1]<60&&(()=>{const m=product(steady,view(eye,front,up)),far=eye[1]>12?420:700;return ground.water.some(c=>Math.hypot(Math.max(c.min[0]-eye[0],0,eye[0]-c.max[0]),Math.max(c.min[2]-eye[2],0,eye[2]-c.max[2]))<far&&visible(c,m))})(),mirrorsWater=lakeView&&quality.mirror>0&&eye[1]>ground.level
  const mirrorY=(site&&ground?.water?ground.level:null)??lights?.basin?.[1]??(site||zone?0:closestFloor(eye[1]-1.57).y)
  const x=norm(cross(front,up)),y=cross(x,front)
  const roomSun=zone===3?lights.sun:yardSun
  if(site||zone===3){
   const ix=Math.round(eye[0]/28),iz=Math.round(eye[2]/28),hash=ix+','+iz
   if(hash!==lastSun||bake){
    const center=[28*ix,0,28*iz]
    levels.set(product(ortho(61,.4,560),view(add(center,mul(roomSun,275)),mul(roomSun,-1))),16)
    levels.set(product(ortho(245,.4,760),view(add(center,mul(roomSun,365)),mul(roomSun,-1))),32)
    lastSun=hash;bake=true
   }
  }else{
   const name=era===0?'window':'roof'
   if(lastSun!==name||bake){
     levels.set(product(perspective(2.16,1,.5,82),view([10.3,18.8,-11.7],[-.79,-1,.62])),16)
     const dir=era===0?westLight:sun
     levels.set(product(ortho(48,.4,205),view(add([0,9,-11],mul(dir,97)),mul(dir,-1))),32)
     lastSun=name;bake=true
   }
  }
  // Cache one overhead shadow cone near the viewer. Only refresh it when
  // moving to another fixture or when a door changes the silhouettes.
  const [u,ey,v]=eye
  const grid=(q,offset)=>offset+4*Math.round((q-offset)/4)
  let lamp=null
  if(!site&&ey<.1){
    if(u>777&&v>49.9)lamp=null
    else if(v>23&&v<29&&u<3)lamp=[u< -4?-8.86:0,mirrorY+3.94,26]
    else if(mirrorY===-25.5&&v>46.3)lamp=[grid(u,0),-21.71,48.93]
    else if(mirrorY===-25.5&&u>80){
      const x=u<214?104:u<411?328:498
      lamp=[x+Math.max(-4,Math.min(4,grid(u,x)-x)),-21.33,grid(v,32.5)]
    }else if(mirrorY===-25.5&&u>3)lamp=[6.25+3.34*Math.round((u-6.25)/3.34),-20.82,32.66+3.34*Math.round((v-32.66)/3.34)]
    else if(mirrorY===-25.5&&u< -3)lamp=[-5-2.87*Math.round((-u-5)/2.87),-16.76,38]
    else if(mirrorY===-35.5)lamp=v<29?[124,-31.77,grid(v,-34)]:[grid(u,-.1),-31.77,32]
    else if(mirrorY<0)lamp=[mirrorY===-40.5?0:4.95*Math.round(u/4.95),mirrorY+3.68,grid(v,v<23?20.9:31.1)]
  }
  if(zone===1||zone===3){
    let dist=Infinity
    for(const a of lights){
      const d=(a[0]-u)**2+(a[2]-v)**2
      if(d<dist){dist=d;lamp=a}
    }
  }
  let windowLight=null
  if(zone===3){
    let best=Infinity
    for(const {room,pos} of lights.windows){
      if(u<room.l||u>room.r||v<room.t||v>room.b)continue
      const d=(pos[0]-u)**2+(pos[2]-v)**2
      if(d<best){windowLight=pos;best=d}
    }
  }
  const key=lamp?.join('/')??''
  const relight=lamp&&(bake||lastLamp!==key)
  if(relight)levels.set(product(perspective(2.54,1,.095,19),view(lamp,[0,-1,0],[0,0,-1])),64)
  lastLamp=key
  if(torch)levels.set(product(perspective(1.175,1,.065,55),view(eye,front)),48)
  const VP=product(steady,view(eye,front,up))
  function setup(name,cam=eye){
   const {l,sampler}=use(name)
   gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.frameIndex,frameIndex)
   gl.uniform1i(l.mapsReady,+mapsReady)
   gl.uniform1i(l.zone,zone);gl.uniform3fv(l.roomSun,roomSun)
   gl.uniform4fv(l.dayWindow,windowLight||[0,0,0,0])
   gl.uniform4fv(l.basin,lights?.basin||[0,0,0,0])
   gl.uniform4fv(l.tvSet,lights?.screen||[0,0,0,0])
   gl.uniform4fv(l.stage,lights?.stage||[0,0,0,0])
   gl.uniform4f(l.optics,lens,look.ev,look.sun,look.shafts)
   gl.uniform2f(l.lightMix,look.bounce,look.glow)
   gl.uniform3fv(l.localLamp,lamp||[0,-200,0]);gl.uniform1f(l.mirrorY,mirrorY);gl.uniform3fv(l.eye,cam);gl.uniform3fv(l.front,front);gl.uniform1f(l.time,time)
   gl.uniform1i(l.site,+site);gl.uniform1i(l.day,+day);gl.uniform1i(l.bodycam,+bodycam)
   gl.uniform1i(l.era,era);gl.uniform1i(l.torch,+torch)
   gl.uniformMatrix4fv(l.lightVP,false,levels)
   gl.uniform2f(l.screen,w,h);gl.uniform2f(l.fov,fx,fy)
   gl.uniformMatrix3fv(l.axes,false,[...x,...y,...front])
   gl.uniform4fv(l.canopyFrame,ground.canopyFrame);gl.uniform4fv(l.shoreFrame,ground.shoreFrame);gl.uniform1i(l.mirrored,+mirrorsWater)
   sampler('maps',maps,A);sampler('horizon',horizon);sampler('canopy',ground.canopy);sampler('shore',ground.shore)
   return {l,sampler}
  }
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
  if(bake||torch||relight){
   const {l,sampler}=use('depth')
   sampler('signs',signs);sampler('shore',ground.shore);gl.uniform4fv(l.shoreFrame,ground.shoreFrame)
   gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.time,time)
   gl.bindFramebuffer(FB,shadows);gl.viewport(0,0,shadowSize,shadowSize)
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2)
   for(let i=0;i<5;i++){
    if(i===4?!relight:i===3?!torch:!bake||((site||zone===3)&&i===0)||(zone===1&&i<3))continue
    gl.uniform1i(l.daylight,+(!site&&zone===0&&era===0&&i===2))
    gl.framebufferTextureLayer(FB,DEP,maps,0,i);gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(l.vp,false,levels.subarray(i*16,i*16+16))
    draw(scene,levels.subarray(i*16,i*16+16));draw(dynamic)
    if(grove&&(i===1||i===2||i===3)){
     const lvp=levels.slice(i*16,i*16+16),ix=Math.round(eye[0]/28)*28,iz=Math.round(eye[2]/28)*28
     flora.draw(grove,{vp:lvp,eye:i===3?eye:[ix,0,iz],depth:true,range:i===2?null:i===3?40:150,distantOnly:i===2,sun:roomSun,setup:name=>{
      const {l}=use(name);gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.time,time);gl.uniformMatrix4fv(l.vp,false,lvp)
      return {l,unit:0}
     }})
     use('depth')
    }
   }
   gl.disable(gl.POLYGON_OFFSET_FILL);bake=false
  }
  if(site)terrain.probe(eye,setup,vp=>draw(scene,vp))
  for(let i=site?+mirrorsWater:1;i>=0;i--){
   const cam=eye.slice(),direction=front.slice()
   if(i){cam[1]=mirrorY*2-cam[1];direction[1]*=-1}
   const mat=product(proj,view(cam,direction,i?[-up[0],up[1],0]:up))
   if(i)for(let j=1;j<16;j+=4)mat[j]*=-1
   bind(i?mirror:frame);gl.cullFace(i?gl.FRONT:gl.BACK)
   // Open sky stays empty in the mirror. The water adds it with its own ripples.
   if(i&&site)gl.clearColor(0,0,0,0);else gl.clearColor(.031,.046,.062,1)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const surfaces=()=>{
    const {l,sampler}=setup('material',cam)
    gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform1i(l.reflected,i)
    sampler('albedo',loaded[0],A);sampler('details',loaded[1],A);sampler('roughness',loaded[2],A);sampler('signs',signs)
    sampler('mirror',i?firstTarget.tex:mirror.tex);sampler('soil',terrain.soil.soil,A);sampler('soilNormals',terrain.soil.soilNormals,A)
   }
   surfaces()
   draw(scene,mat);draw(dynamic)
   if(grove){
    flora.draw(grove,{vp:mat,eye:cam,zoom:Math.min(1.25,zoom)*(i?.35:1),setup:name=>{
     const {l}=setup(name,cam);gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform1i(l.reflected,i)
     return {l,unit:5}
    }})
   }
   if(site&&!i)terrain.grass({vp:mat,eye,setup,late:era===2,zoom})
   if(zone===3){
    // The plants above switched to their own program and textures.
    if(grove)surfaces()
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false);draw(scene,mat,true)
    gl.depthMask(true);gl.disable(gl.BLEND)
   }
   if(!i&&site&&rainfall>.01){
    const fx=setup('rain')
    gl.uniformMatrix4fv(fx.l.vp,false,mat)
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false);gl.colorMask(true,true,true,false)
    gl.drawArrays(gl.LINES,0,2*Math.floor(5200*rainfall))
    gl.colorMask(true,true,true,true)
    gl.depthMask(true);gl.disable(gl.BLEND)
   }
   if(!site&&!zone&&!i&&eye[2]<22.5&&eye[1]>0.){
    const fx=setup('specks')
    gl.uniformMatrix4fv(fx.l.vp,false,mat)
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
    gl.depthMask(false)
    gl.drawArrays(gl.POINTS,0,3600)
    gl.depthMask(true);gl.disable(gl.BLEND)
   }
   mipmap(i?mirror:frame)
  }
  gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)
  bind(atmos)
  setup('air').sampler('ztex',frame.depth)
  full()
  for(const vertical of [false,true]){
    bind(vertical?soft:blur)
    const {l,sampler}=use('bloom')
    sampler('frame',vertical?blur.tex:frame.tex)
    gl.uniform1f(l.level,vertical?0:3)
    gl.uniform2f(l.axis,vertical?0:1/blur.w,vertical?1/blur.h:0)
    full()
  }
  mipmap(soft)
  bind(exposure[0])
  const ad=use('adapt')
  ad.sampler('frame',frame.tex);ad.sampler('previous',exposure[1].tex)
  gl.uniform1f(ad.l.dt,first?10:dt)
  full()
  first=false
  bind(targets.current)
  const {sampler,l}=setup('final')
  sampler('history',targets.previous.tex)
  gl.uniform1f(l.blend,0)
  sampler('frame',frame.tex);sampler('ztex',frame.depth);sampler('atmos',atmos.tex)
  sampler('soft',soft.tex);sampler('exposure',exposure[0].tex)
  full()
  bind(targets.next)
  const taa=setup('temporal')
  taa.sampler('current',targets.current.tex);taa.sampler('history',targets.previous.tex);taa.sampler('ztex',frame.depth)
  samples=Math.min(16,samples+1)
  gl.uniform1i(taa.l.fresh,+(fresh||!lastVP));gl.uniform1f(taa.l.blend,Math.max(1/samples,.1))
  gl.uniformMatrix4fv(taa.l.lastVP,false,lastVP||VP)
  full()
  lastVP=VP;fresh=false
  bind(null)
  const show=use('present')
  show.sampler('source',targets.next.tex)
  gl.uniform1i(show.l.bodycam,+bodycam);gl.uniform1f(show.l.noiseLevel,look.grain)
  gl.uniform2f(show.l.pixel,1/w,1/h)
  gl.uniform1f(show.l.time,time)
  full()
  ;[targets.next,targets.previous]=[targets.previous,targets.next]
  exposure.reverse()
 }
 // The city has two static variants. Retain only their GPU buffers, so a
 // return from any interior needs neither city generation nor another upload.
 const towns=new Map()
 let cached=false
 function world(build,city){
   if(!cached){release(scene);flora.release(grove);terrain.release(ground)}
   cached=city!=null
   let item=towns.get(city)
   if(!item){
     const {batch,barriers,plots}=build()
     item={parts:upload(batch,cached?320:24),flora:flora.upload(batch.flora),barriers,plots}
     item.ground=terrain.survey(item.flora,batch.land)
     if(cached)towns.set(city,item)
   }
   samples=0;fresh=true;scene=item.parts;grove=item.flora;ground=item.ground;terrain.reset();bake=true
   return item
 }
 /** Report the time since the last frame while someone walks outdoors. */
 function pace(dt){
  if(look.tier>=0||!grove||!governor.sample(dt))return
  adopt();try{localStorage.setItem(key,JSON.stringify(governor.level))}catch{}
 }
 return {render,world,pace,quality,programs,stats:flora.stats,resetExposure(){first=true;fresh=true;samples=0},doors(batch,settled){release(dynamic);dynamic=upload(batch);if(settled)bake=true}}
}
