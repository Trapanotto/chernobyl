import {indexRubble} from './geometry.js'
import {indexSurfaces,proximity} from './near-textures.js'
import {createDoorUpload} from './door-buffers.js'
import {partition,gravelPatches,gravelDetail,visible,createFrustum,tileSize,instanceBands,createReachFilter,stationaryRange} from './visibility.js'
import * as hall from './survey.js'
import {skyForUpload,skyStrips,panorama} from './sky.js'
import {closestFloor} from './levels.js'
import {meshes,furnishings,packShapes} from './geometry.js'
import {materials,atlas,deferredColors} from './textures.js'
import {artwork,artLayers} from './paintings.js'
import {PI,view,perspective,ortho,product,mul,add,norm,cross,sub} from './math.js'
import * as shader from './shaders.js'
import * as post from './post.js'
import {createProbes,probeSky,probeFilter,FACES,gateVertex,gateView,gateCopy,unpackScene} from './light.js'
import {createFlora,floraFiles} from './flora-gl.js'
import {growModels,adoptModels} from './flora.js'
import {order} from './workshop.js'
import {createGround,soilFiles} from './ground.js'
import {tiers,ladder,pocket,createGovernor,renderScale} from './quality.js'
import {uploadBudget,preloadPack,previewDownloaded,releasePacks,picture,panoramaBytes,preview,firstPicture,firstSky} from './assets.js'
import {handheld,textureSize,materialSize as SIZE,profile} from './device.js'
import {groups,groupOf} from './surface-groups.js'
import {cast,loadCast,stance,rows,BONES,ROWS,castLayers,layerFile} from './cast.js'

export async function createRenderer(canvas,progress,look,opening=[false,0],meanwhile=()=>{}){
 const hallStart=!opening[0]&&opening[1]===0
 const early=globalThis.earlyWorkshop
 delete globalThis.earlyWorkshop
 // The visitor can follow another link while the scripts download.
 const kind=hallStart?'interior':'shapes'
 const shapes=early?.kind===kind?early.meshes:order(kind)
 // Keep only the plant job for a later visit outside. Capturing the whole
 // startup object in refine() would retain the original mesh arrays.
 const earlyPlants=early?.plants
 const plants=opening[0]||opening[1]===3?(earlyPlants??order('plants')):null
 const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',antialias:false,alpha:false,depth:false,stencil:false})
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 mit HDR-Unterstützung wird benötigt. Bitte Hardwarebeschleunigung aktivieren.')
 const signScale=look.tier===3||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096 ? .5 : 1
 const useEarly=early?.scale===signScale&&SIZE===512
 if(early?.decals&&!useEarly)early.decals.then(result=>{
   result?.sheet.close()
   for(const image of result?.paintings??[])image.close()
 })
 const signsJob=useEarly?early.decals:globalThis.OffscreenCanvas?order('decals',{scale:signScale,size:SIZE}):null
 // Request every file before the processor gets busy. Downloads and decoding run beside it.
 const arriving=new Map()
 let fetched=0
 const expect=(file,size=SIZE)=>{
  if(!arriving.has(file))arriving.set(file,firstPicture(file,size).then(image=>{progress.set('files',++fetched/files);return image}))
  return arriving.get(file)
 }
 const woodFile='herringbone_parquet_Diffuse.jpg',sources=['Diffuse','nor_gl','Rough']
 const mapFile=(k,j)=>materials[k]+'_'+sources[j]+'.jpg'
 const skyRequest=firstSky(panorama,skyForUpload);skyRequest.catch(()=>{})
 // The mobile preview fits directly in mip 2. Leave full-size levels
 // untouched until the detailed foliage and terrain arrive.
 const natureLevel=preview?2:0,natureSize=textureSize>>natureLevel
 for(const [set,,file] of floraFiles)expect(file+'.jpg',set==='leaves'||set==='detail'?natureSize*2:natureSize)
 for(const [,,file] of soilFiles)expect(file+'.jpg',natureSize)
 expect(woodFile);for(let k=0;k<materials.length;k++)expect(mapFile(k,0))
 // Geometry takes several frames. Once the preview has arrived, use
 // the idle connection for colour bytes only. Decoding and GPU uploads still
 // wait for the first interactive frame and share the normal upload budget.
 if(preview&&look.tier!==4&&!navigator.connection?.saveData){
   const ready=previewDownloaded()?Promise.resolve():expect(mapFile(0,0))
   ready.then(async()=>{
     if(gl.isContextLost())return
     const base=await preloadPack(mapFile(0,0))
     // The longer city and room builds leave time for a second download.
     if(base&&opening[1]>=2&&!gl.isContextLost())await preloadPack(woodFile)
   }).catch(()=>{}) // refine() handles missing packs through individual files.
 }
 const peopleLayers=cast.shown?castLayers:0;for(let i=0;i<peopleLayers;i++)expect(layerFile(i))
 const files=arriving.size
 for(const wait of arriving.values())wait.catch(()=>{})
 const people=cast.shown?loadCast():null;people?.catch(()=>{})
 const {TEXTURE_2D:D,TEXTURE_2D_ARRAY:A,FRAMEBUFFER:FB,ARRAY_BUFFER:BUF,DEPTH_ATTACHMENT:DEP,COLOR_ATTACHMENT0:RGB}=gl
 const anis=gl.getExtension('EXT_texture_filter_anisotropic')
 // Queue the entire shader graph first. Waiting on each individual
 // compile here used to delay the first texture request.
 const parallel=gl.getExtension('KHR_parallel_shader_compile')
 // Share vertex stages within this context, including late area variants.
 // Fragment stages are unique and can be released once linked.
 const pending=[],vertices=new Map()
 function compile(type,source){
   const stage=gl.createShader(type)
   gl.shaderSource(stage,source);gl.compileShader(stage)
   return stage
 }
 function program(v,f){
   if(!vertices.has(v))vertices.set(v,compile(gl.VERTEX_SHADER,v))
   const program=gl.createProgram(),shaders=[vertices.get(v),compile(gl.FRAGMENT_SHADER,f)],loc={}
   for(const sh of shaders)gl.attachShader(program,sh)
   gl.linkProgram(program)
   const entry={program,shaders,loc}
   pending.push(entry)
   return entry
 }
 /** Wait until programs are linked. Without a list, everything needed in any area. */
 async function finishPrograms(list=pending.filter(p=>!p.area),step){
   if(parallel){
     for(let left;left=list.filter(({program})=>!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)).length;){
       if(step)progress.set(step,1-left/list.length)
       if(gl.isContextLost())throw Error('Die Verbindung zur Grafikkarte wurde unterbrochen.')
       await new Promise(resolve=>setTimeout(resolve,12))
     }
   }
   list.forEach(settle);if(step)progress.set(step,1)
 }
 // Cache sampler bindings while enumerating uniforms, avoiding a second
 // driver query for every uniform during the first draw of each area.
 const warmUnits=new Map([[gl.SAMPLER_2D,12],[gl.SAMPLER_CUBE,13],[gl.SAMPLER_2D_ARRAY,14],[gl.SAMPLER_2D_ARRAY_SHADOW,15]])
 function settle(entry){
   const at=pending.indexOf(entry);if(at<0)return
   const {program,shaders,loc}=entry
   pending.splice(at,1)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
     const details=shaders.map(sh=>gl.getShaderInfoLog(sh)).filter(Boolean)
     throw Error(details.join('\n')||gl.getProgramInfoLog(program))
   }
   for(const sh of shaders)gl.detachShader(program,sh)
   gl.deleteShader(shaders[1]);entry.shaders=null
   const count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)
   if(entry.area)entry.samplers=[]
   for(let i=0;i<count;i++){
     const {name,type}=gl.getActiveUniform(program,i)
     const location=gl.getUniformLocation(program,name)
     loc[name.replace('[0]','')]=location
     if(entry.area&&warmUnits.has(type))entry.samplers.push(location,warmUnits.get(type))
   }
 }
 const programs={}
 for(const name of ['depth','air','adapt','present'])programs[name]=program(name==='depth'?shader.vertex:shader.quad,shader[name])
 programs.rain=program(shader.rainVertex,shader.rainFrag)
 programs.specks=program(shader.speckVertex,shader.speckFrag)
 for(const name of ['compose','temporal','shrink','widen','grade'])programs[name]=program(shader.quad,post[name])
 const steps=handheld?pocket:ladder,key=handheld?'block04.pocket.v2':'block04.level.v1'
 let remembered;try{remembered=JSON.parse(localStorage.getItem(key))}catch{}
 const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4
 const governor=createGovernor(Number.isInteger(remembered)?remembered:handheld?(constrained?2:3):constrained?2:5,steps),quality={scale:1}
 function adopt(first){
  const [tier,scale]=look.tier<0?steps[governor.level]:[look.tier,look.tier===3 ? .72 : 1],{impostor}=quality
  Object.assign(quality,tiers[tier],{scale})
  if(quality.occlusion&&!programs.occlusion){
   programs.occlusion=program(shader.quad,post.occlusion)
   programs.calm=program(shader.quad,post.calm)
  }
  // Compile optional passes only for tiers with matching render targets.
  // use() settles any new programs when the player changes quality later.
  if(quality.mirror&&!programs.pool)programs.pool=program(shader.poolVertex,shader.poolFrag)
  if(quality.reflections&&!programs.reflections)programs.reflections=program(shader.quad,post.reflections)
  if(quality.blur&&!programs.blur){
   programs.tiles=program(shader.quad,post.tiles)
   programs.blur=program(shader.quad,post.blur)
  }
  if(!first){
   quality.impostor=impostor
   if(quality.grass&&!programs.probe)Object.assign(programs,terrain.prepareGrass())
  }
 }
 adopt(true)
 let tierSet=look.tier
 programs.probeSky=program(shader.quad,probeSky(shader.common));programs.probeFilter=program(shader.quad,probeFilter(shader.common))
 programs.gate=program(gateVertex,gateView);programs.gateCopy=program(shader.quad,gateCopy(shader.common))
 // One large material shader takes long to compile. Each kind of area gets its own,
 // with everything that never occurs there left out.
 const areaOf=(site,zone,kind='')=>'material'+(+site)+zone+(kind&&'#'+kind),whole=groups.filter(kind=>kind!==56||cast.shown)
 programs.unpack=program(shader.quad,unpackScene)
 programs.glass=program(shader.vertex,shader.materialFor(false,3,true))
 // The area of the start comes first. The others follow one by one while people already look around.
 function areaShader(site,zone,kind=0){
  const name=areaOf(site,zone,kind||'')
  if(!programs[name])(programs[name]=program(kind===56?shader.posed:shader.vertex,shader.materialFor(site,zone,false,kind))).area=true
  return programs[name]
 }
 // Let constrained laptops use the same staggered compilation as phones.
 // The initial quality only affects scheduling. All groups remain available.
 const stagger=handheld||look.tier===4||constrained&&(look.tier<=0||look.tier===3)
 // Start only the common material groups while geometry is built.
 // ready() adds any others found in the actual scene before the first draw.
 const initialKinds=hallStart?[0,12,26,55]:opening[1]===3?[0,12,26,32,19]:[0,12,26,32,19,36,37,55]
 for(const kind of stagger?initialKinds:whole)areaShader(...opening,kind)
 // Exterior scenes and the view through town windows need vegetation on frame one.
 await progress.breathe();await meanwhile();await progress.breathe()
 if(plants){
   const grown=await plants;if(grown)adoptModels(grown)
   await growModels(share=>{progress.set('models',share*.75);return progress.breathe()})
 }
 const formed=await shapes??packShapes(meshes(!hallStart)).list
 const flora=createFlora(gl,program,quality)
 const terrain=createGround(gl,program,quality,flora)
 Object.assign(programs,flora.programs,terrain.prepareGrass())
 progress.set('models',.85);await progress.breathe()
 // Upload only the shapes used by a scene. A fast jump can request the
 // deferred group before the background worker has had time to return.
 const geo=Object.create(null),sourcesByName=new Map(formed),uploaded=new WeakMap()
 let complete=!hallStart
 function supply(list){
  if(complete||!list)return
  for(const [name,shape] of list)sourcesByName.set(name,shape)
  complete=true
 }
 function geometry(name){
  if(!name||geo[name])return geo[name]
  if(!complete&&!sourcesByName.has(name))supply(packShapes(furnishings()).list)
  const shape=sourcesByName.get(name)
  if(!shape)return
  sourcesByName.delete(name)
  if(uploaded.has(shape))return geo[name]=uploaded.get(shape)
  const {vertices,indices}=shape,buffer=gl.createBuffer(),shared=indices?gl.createBuffer():null
  gl.bindBuffer(BUF,buffer);gl.bufferData(BUF,vertices,gl.STATIC_DRAW)
  if(shared){
   gl.bindVertexArray(null)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,shared)
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null)
  }
  const mesh={buffer,shared,count:indices?.length??vertices.length/11,from:shared?0:-1}
  uploaded.set(shape,mesh)
  return geo[name]=mesh
 }
 // Far away, rounded shapes swap to plainer ones of the same outline.
 const plainer={hoop:'loop',gravel0:'scree0',gravel1:'scree1',gravel2:'scree2',pillow:'box',tube:'pipe',globe:'ball',curtain:'drape',ring:'band',pipe:'stick',drum:'tube',crag0:'bit0',crag1:'bit1',crag2:'bit2',crag3:'bit3',bit0:'grit0',bit1:'grit1',bit2:'grit2',bit3:'grit3'}
 /** A mesh in world coordinates that belongs to one batch only. */
 function baked(points,paint){
  // Compact wreck meshes are consumed by this upload. The remaining
  // high-precision arrays retain their original bounds and triangle layout.
  const count=points.length/11
  let elements=null,indexType
  const indexed=points instanceof Float32Array?indexRubble(points):null
  if(indexed)points=indexed.vertices
  const buffer=gl.createBuffer(),own=gl.createBuffer(),vao=gl.createVertexArray(),box={min:[1e9,1e9,1e9],max:[-1e9,-1e9,-1e9]}
  for(let i=0;i<points.length;i+=11)for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],points[i+k]);box.max[k]=Math.max(box.max[k],points[i+k])}
  gl.bindVertexArray(vao)
  if(indexed){
    elements=gl.createBuffer()
    indexType=indexed.indices instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indexed.indices,gl.STATIC_DRAW)
  }
  gl.bindBuffer(BUF,buffer);gl.bufferData(BUF,points instanceof Float32Array?points:new Float32Array(points),gl.STATIC_DRAW)
  for(let j=0;j<4;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===3?2:3,gl.FLOAT,false,44,j*12)}
  gl.bindBuffer(BUF,own);gl.bufferData(BUF,new Float32Array(paint),gl.STATIC_DRAW)
  for(let j=4;j<9;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,80,(j-4)*16);gl.vertexAttribDivisor(j,1)}
  gl.bindVertexArray(null)
  return {reach:Infinity,low:null,glass:groupOf(paint[3]),buf:own,mesh:buffer,vao,count,instances:1,box,elements,indexType,from:elements?0:-1}
 }
 // Later scene changes are synchronous. The initial city can yield between
 // material bands while the loading screen still owns the display.
 function finish(work){
   for(;;){
     const step=work.next()
     if(step.done)return step.value
   }
 }
 function upload(batch){return finish(uploadParts(batch))}
 function* uploadParts(batch,tile=0,sized=false,consume=false,{street=false}={}){
   const parts=[]
   for(const [name,points] of Object.entries(batch.baked??{})){parts.push(baked(points,batch.sets[name]));delete batch.sets[name];delete batch.baked[name]}
   for(const [name,all] of Object.entries(batch.sets))for(const [kind,arr,reach] of instanceBands(all,sized)){
     // Interior rubble is batched without distance bands. Reuse the same
     // instances with lighter fragments on the two economy settings.
     const fragments=!sized&&/^(bit[0-3]|gravel[0-2])$/.test(name)
     const buf=gl.createBuffer(),{buffer,count,shared,from}=geometry(sized&&reach<50&&name==='globe'?'ball':name)
     const low=(fragments||sized&&!(reach===Infinity&&(name==='globe'||name==='ring')))&&geometry(plainer[name])
     // A few dozen swept shells may cost more vertices than thousands of boxes.
     const detailed=tile>48&&count>=288&&count*arr.length/20>92000
     const grouped=tile&&(sized||arr.length>50000||detailed)&&name!=='patch'&&!name.startsWith('stone')
     // Few pieces share larger tiles: a draw call costs more than some hidden boxes.
     let cell=detailed||name==='litter'?36:tile
     if((sized||detailed)&&grouped)cell=tileSize(arr,cell,count,reach<50?3500:9000)
     const {data,groups}=grouped?partition(arr,cell,consume?all:null):{data:arr,groups:[{start:0,size:arr.length/20}]}
     const grit=street&&reach<1e3&&/^gravel[0-2]$/.test(name)
     if(grit)gravelPatches(data,groups)
     gl.bindBuffer(BUF,buf);gl.bufferData(BUF,data,gl.STATIC_DRAW)
     for(const g of groups){
       parts.push({name,fragments,street,grit,fine:sized&&reach<1e3,reach:/^(rebar|gravel)/.test(name)?Math.min(reach,65):reach,low:low?{vao:null,...low}:null,glass:name==='pane'?true:kind,buf:g.start===0?buf:null,vao:null,buffer,shared,from,instanceBuffer:buf,offset:g.start*4,count,instances:g.size,box:grouped?g:null})
     }
     yield
   }
   return parts
 }
 function release(parts){
   for(const p of parts){
    if(p.grit&&p.box.patches)for(const patch of p.box.patches){
     if(patch.draw?.vao)gl.deleteVertexArray(patch.draw.vao)
     if(patch.draw?.low.vao)gl.deleteVertexArray(patch.draw.low.vao)
    }
    if(p.buf)gl.deleteBuffer(p.buf)
    if(p.mesh)gl.deleteBuffer(p.mesh)
    if(p.elements)gl.deleteBuffer(p.elements)
    if(p.vao)gl.deleteVertexArray(p.vao)
    if(p.low?.vao)gl.deleteVertexArray(p.low.vao)
   }
 }
 // Bodies that move every frame: people, vehicles, birds. One growing buffer per mesh, refilled each frame.
 const troupe=new Map(),empty_=[];let company=empty_,shades=new Float32Array(96),shadeCount=0
 function crowd(sets,capsules){
  company=[];shadeCount=0
  if(!sets)return
  for(const [name,{data,size}] of sets){
   const mesh=name.replace(/^~\d*/,''),actor=mesh[0]==='@'?cast.pieces[mesh.slice(1,-1)]:null;if(!size||!actor&&!geometry(mesh))continue
   const lod=actor?.lods[+mesh.at(-1)]
   let t=troupe.get(name)
   if(!t||t.space<size){
    if(t){gl.deleteBuffer(t.buf);gl.deleteVertexArray(t.vao)}
    t={space:Math.max(23*16,size*2),buf:gl.createBuffer(),vao:gl.createVertexArray(),count:lod?lod[1]:geo[mesh].count,from:lod?lod[0]*2:geo[mesh].from,glass:groupOf(data[3])};troupe.set(name,t)
    gl.bindVertexArray(t.vao);gl.bindBuffer(BUF,actor?flesh:geo[mesh].buffer)
    if(!actor&&geo[mesh].shared)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,geo[mesh].shared)
    if(actor){const at=actor.first*24;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,joinery);for(const [j,n,type,unit,o] of [[0,3,gl.SHORT,false,0],[1,3,gl.BYTE,true,8],[3,2,gl.UNSIGNED_SHORT,false,12],[10,4,gl.UNSIGNED_BYTE,false,16],[11,4,gl.UNSIGNED_BYTE,true,20]]){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,n,type,unit,24,at+o)}}
    else for(let j=0;j<4;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===3?2:3,gl.FLOAT,false,44,j*12)}
    gl.bindBuffer(BUF,t.buf);gl.bufferData(BUF,t.space*4,gl.DYNAMIC_DRAW)
    for(let j=4;j<10;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===9?3:4,gl.FLOAT,false,92,(j-4)*16);gl.vertexAttribDivisor(j,1)}
    gl.bindVertexArray(null)
   }
   gl.bindBuffer(BUF,t.buf);gl.bufferData(BUF,t.space*4,gl.DYNAMIC_DRAW);gl.bufferSubData(BUF,0,data,0,size)
   t.instances=size/23;company.push(t)
  }
  if(rows.used){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(D,bonesTex);gl.texSubImage2D(D,0,0,0,BONES*3,rows.used,gl.RGBA,gl.FLOAT,stance)}
  shadeCount=Math.min(24,capsules.length);for(let i=0;i<shadeCount;i++)shades.set(capsules[i],i*4)
 }
 // The turbine hall is closed, so its contents are only drawn from inside or its gates.
 let inHall=false,shut=false,inView=null
 /** Limit drawing to some rooms of a storey. Null draws everything. */
 function limit(rooms){
  if(rooms===inView)return
  if(rooms?.size!==inView?.size)bake=true
  else for(const room of rooms)if(!inView.has(room)){bake=true;break}
  inView=rooms
 }
 let standing=[0,0,0]
 // Buses and luggage of the evacuation belong to one day only.
 let convoy=false
 function* uploadConvoy(batch){
   const parts=yield* uploadParts(batch,96,true)
   for(const p of parts){p.only=true;p.reach=Math.min(p.reach,520)}
   return parts
 }
 function* prepareConvoy(city,build){
   const parts=yield* uploadConvoy(yield* build())
   // Publish only complete geometry, preserving the surface index key.
   city.parts.unshift(...parts)
   city.pendingConvoy=null
 }
 // Generate surface details in bounded slices after input is live. Retain
 // the same scene array for the texture index and publish complete spans.
 function* streetParts(batch){
   const parts=yield* uploadParts(batch,96,true,true,{street:true})
   for(const p of parts){p.reach=Math.min(p.reach,p.name.startsWith('bed')?110:p.name.startsWith('car')?420:260);p.loose=p.reach<50}
   return parts
 }
 function* buildPavement(work){
   const batch=yield* work
   yield
   return yield* streetParts(batch)
 }
 async function finishPavement(){
   for(const city of towns.values()){
    if(!city.pavement)continue
    const work=buildPavement(city.pavement)
    while(!gl.isContextLost()){
     await nextDetail()
     if(gl.isContextLost())return
     const end=performance.now()+1.5
     let step
     do{step=work.next()}while(!step.done&&performance.now()<end)
     if(!step.done)continue
     city.parts.push(...step.value)
     found.delete(city.parts)
     city.pavement=null
     if(scene===city.parts){samples=0;bake=true}
     break
    }
   }
 }
 function warmConvoy(){
   const city=towns.get(false)
   if(!city?.pendingConvoy||!globalThis.requestIdleCallback)return
   function advance(deadline){
     if(gl.isContextLost()||!city.pendingConvoy)return
     const end=performance.now()+Math.min(3,deadline.timeRemaining()-1)
     while(performance.now()<end)if(city.pendingConvoy.next().done)return
     requestAnimationFrame(()=>requestIdleCallback(advance))
   }
   requestIdleCallback(advance)
 }
 function evacuate(on){
   const city=on&&towns.get(false)
   if(city?.pendingConvoy)finish(city.pendingConvoy)
   if(on!==convoy){convoy=on;bake=true;samples=0}
 }
 // glass: true draws panes, a number the parts with that shader, false everything opaque.
 // One view is drawn once per material. Which parts it shows is found out only the first time.
 // Material passes alternate between scenery, doors and moving objects.
 // Keep separate scratch lists so drawing doors cannot evict the scene.
 const scratch=()=>({parts:null,vp:null,coarse:null,list:[],plain:[],kinds:new Set()})
 const visibilityLists=Array.from({length:4},scratch)
 const range=scratch()
 let rangeState=stationaryRange()
 const byMaterial=new Map()
 const reachable=createReachFilter(),prepareView=createFrustum()
 function sift(parts,vp,coarse,sifted){
  if(sifted.parts===parts&&sifted.vp===vp&&sifted.coarse===coarse)return
  sifted.parts=parts;sifted.vp=vp;sifted.coarse=coarse;const {list,plain,kinds}=sifted;list.length=plain.length=0;kinds.clear()
  const fine=quality.rubble??1,near=standing
  // Unbounded dynamic draws have no view matrix. Small lists cost less directly.
  const inFrame=vp&&parts.length>=32?prepareView(vp):null
  // A pan changes the clipping planes but not distance or mesh choice.
  // Never reuse this list for shadows, reflections or room-limited views.
  if(parts===scene&&inFrame&&!coarse&&!inHall&&!inView&&parts.length>=1024){
   const state=rangeState(parts,near,fine,convoy)
   if(state!=='moving'){
    if(state==='build'){
     range.parts=null
     sift(parts,null,false,range)
    }
    for(let i=0;i<range.list.length;i++){
     const part=range.list[i]
     if(part.box&&!inFrame(part.box))continue
     list.push(part);plain.push(range.plain[i]);kinds.add(part.glass)
    }
    return
   }
  }
  for(const part of parts===scene?reachable(parts,near):parts){
   const {box,inner,reach,low,loose,room,only,soon}=part
   if(only&&!convoy)continue
   if(room!=null&&inView&&!inView.has(room))continue
   if(coarse&&loose)continue
   if(inner&&!inHall)continue
   // Nothing outside can be seen through the frosted panes of the closed hall.
   if(shut&&coarse!==true&&!inner&&box&&(box.max[2]<hall.front-1||box.min[2]>hall.back+1)&&Math.min(Math.abs(box.min[2]-near[2]),Math.abs(box.max[2]-near[2]))>9)continue
   // Centimetre-sized pavement chips: keep the original near meshes,
   // but avoid drawing a whole street when only its nearest corner matters.
   if(part.grit&&fine<=.5&&!coarse){
    if(inFrame&&!inFrame(box))continue
    for(const patch of box.patches??[box]){
     const detail=gravelDetail(patch,near,fine,loose)
     if(!detail||inFrame&&patch!==box&&!inFrame(patch))continue
     // Each child shares the parent's instance buffer. Only create its
     // vertex bindings on first use and never reuse a parent's VAO.
     if(patch!==box&&!patch.draw)patch.draw={
       ...part,box:patch,buf:null,vao:null,low:{...low,vao:null},offset:patch.start*4,instances:patch.size
     }
     list.push(patch.draw??part);plain.push(detail===1);kinds.add(part.glass)
    }
    continue
   }
   let simple=part.fragments&&fine<=.5
   if(box&&(reach<1e3||low&&!part.fragments)){
    const {min,max}=box,x=Math.max(min[0]-near[0],0,near[0]-max[0]),y=Math.max(min[1]-near[1],0,near[1]-max[1]),z=Math.max(min[2]-near[2],0,near[2]-max[2]),away=Math.sqrt(x*x+y*y+z*z)
    if(away>(loose&&fine<1?Math.min(reach,170)*fine:reach)*(coarse===2?.45:1))continue
    if(low&&!part.fragments&&away>(loose?15:soon?20:38)*fine*(coarse===2?.3:1))simple=true
   }
   if(box&&vp&&!(inFrame?inFrame(box):visible(box,vp)))continue
   list.push(part);plain.push(simple)
   if(coarse!==true)kinds.add(part.glass)
  }
 }
 // The surface groups found in a list of parts, looked up once.
 const found=new WeakMap()
 function kindsOf(list){let set=found.get(list);if(!set)found.set(list,set=new Set(list.map(p=>p.glass)));return set}
 const occurs=kind=>kindsOf(scene).has(kind)||kindsOf(dynamic).has(kind)||kindsOf(company).has(kind)
 function visibleParts(parts,vp,coarse=false){
  const sifted=visibilityLists[parts===scene?0:parts===dynamic?1:parts===company?2:3]
  const index=parts===scene&&coarse!==true&&
    (sifted.parts!==parts||sifted.vp!==vp||sifted.coarse!==coarse)
  sift(parts,vp,coarse,sifted)
  // Keep submission order inside each shader pass, including transparent
  // panes. Depth passes still walk the original unsplit list.
  if(index){
   for(const bucket of byMaterial.values())bucket.length=0
   for(let i=0;i<sifted.list.length;i++){
    const key=sifted.list[i].glass
    let bucket=byMaterial.get(key)
    if(!bucket)byMaterial.set(key,bucket=[])
    bucket.push(i)
   }
  }
  return sifted
 }
 // The city has thousands of tiles. Only configure a vertex array once
 // a tile actually passes culling, independently for each level of detail.
 function bindInstances(part,mesh){
   mesh.vao=gl.createVertexArray()
   gl.bindVertexArray(mesh.vao)
   if(mesh.shared)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.shared)
   gl.bindBuffer(BUF,mesh.buffer)
   for(let j=0;j<4;j++){
     gl.enableVertexAttribArray(j)
     gl.vertexAttribPointer(j,j===3?2:3,gl.FLOAT,false,44,j*12)
   }
   gl.bindBuffer(BUF,part.instanceBuffer)
   for(let j=4;j<9;j++){
     gl.enableVertexAttribArray(j)
     gl.vertexAttribPointer(j,4,gl.FLOAT,false,80,part.offset+(j-4)*16)
     gl.vertexAttribDivisor(j,1)
   }
 }
 function draw(parts,vp,glass=false,coarse=false,bulk=false){
  const {list,plain,kinds}=visibleParts(parts,vp,coarse)
  if(glass!==false&&!kinds.has(glass))return
  const bucket=parts===scene&&glass!==false&&coarse!==true?byMaterial.get(glass):null
  const length=bucket?bucket.length:list.length
  for(let j=0;j<length;j++){
   const i=bucket?bucket[j]:j
   const part=list[i],pane=part.glass
   if(glass===false?pane===true:pane!==glass)continue
   // Keep building depth for early rejection. On low tiers drawing street
   // furniture twice costs more than the few pixels it can hide.
   if(bulk&&(part.fine||!coarse&&part.street&&quality.rubble<=.5))continue
   // uploadParts owns one instance buffer per mesh and material band.
   // Merge adjacent visible spans only. A gap or LOD change ends the draw.
   let instances=part.instances
   if(part.instanceBuffer)while(j+1<length){
    const k=bucket?bucket[j+1]:j+1,next=list[k]
    if(next.instanceBuffer!==part.instanceBuffer||plain[k]!==plain[i]||
       next.offset!==part.offset+instances*80)break
    instances+=next.instances
    j++
   }
   const mesh=plain[i]?part.low:part
   if(mesh.vao)gl.bindVertexArray(mesh.vao)
   else bindInstances(part,mesh)
   const {count,from}=mesh
   if(from>=0)gl.drawElementsInstanced(gl.TRIANGLES,count,part.indexType??gl.UNSIGNED_SHORT,from,instances);else gl.drawArraysInstanced(gl.TRIANGLES,0,count,instances)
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
 const sizes=[SIZE,textureSize,textureSize]
 // Keep one blank layer after the materials. Higher colour-only indices
 // (murals and people) clamp to that layer when sampling a detail array.
 function materialArray(i){
   const size=sizes[i]
   const tex=texture(A,gl.LINEAR_MIPMAP_LINEAR,true)
   gl.texStorage3D(A,1+Math.log2(size),i===2?gl.R8:gl.RGBA8,size,size,materials.length+1+(i?0:artLayers+peopleLayers))
   return tex
 }
 const loaded=[materialArray(0)]
 const areas=new WeakMap()
 const sharpen=proximity(async k=>{
   const image=await picture(k===materials.length?woodFile:mapFile(k,0),SIZE,true)
   try{
     await nextDetail()
     if(gl.isContextLost()||look.tier===3)return
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,loaded[0])
     gl.texSubImage3D(A,0,0,0,k,SIZE,SIZE,1,gl.RGBA,gl.UNSIGNED_BYTE,image)
     await nextDetail()
     if(gl.isContextLost())return
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,loaded[0])
     gl.generateMipmap(A);samples=0
   }finally{image.close()}
 })
 canvas.dataset.textures=profile
 let mapsReady=false,detailMix=0,slowFrame=false
 canvas.dataset.detail='loading'
 progress.set('models',1)
 // Share a single queue between decoded images, geometry, mip chains and
 // the sky. Exclusive work takes one slot even on a fast connection.
 const paced=preview||handheld||constrained||look.tier===3||look.tier===4
 const reserve=paced&&uploadBudget(2*1024*1024,requestAnimationFrame,()=>slowFrame)
 const nextDetail=()=>reserve?reserve(Infinity):new Promise(requestAnimationFrame)
 async function detailPicture(file,size,channels=4){
   const image=await picture(file,size)
   if(reserve)await reserve(size*size*channels)
   return image
 }
 /** Hand one picture to the graphics card and free it. */
 async function layer(k,j,file,refresh=false){
   const size=sizes[j],image=await (j||refresh?detailPicture(file,size,j===2?1:4):expect(file))
   try{
     gl.activeTexture(gl.TEXTURE0)
     if(!loaded[j])loaded[j]=materialArray(j)
     gl.bindTexture(A,loaded[j])
     gl.texSubImage3D(A,0,0,0,k,size,size,1,j===2?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,image)
   }finally{image.close()}
 }
 progress.say('Texturen und Oberflächen')
 const [skyData]=await Promise.all([skyRequest,...[flora,terrain].map(part=>part.load(expect,natureLevel)),
   layer(materials.length,0,woodFile),finishPrograms(undefined,'shaders'),
   ...materials.map((_,k)=>layer(k,0,mapFile(k,0)))])
 const decals=SIZE<=512?await signsJob:null
 const paintings=decals?.paintings?.length===artLayers?decals.paintings:artwork(SIZE)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,loaded[0])
 try{
   for(const [i,canvas] of paintings.entries())gl.texSubImage3D(A,0,0,0,materials.length+1+i,SIZE,SIZE,1,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
 }finally{for(const canvas of paintings)canvas.close?.()}
 for(let i=0;i<peopleLayers;i++)await layer(materials.length+1+artLayers+i,0,layerFile(i))
 arriving.clear()
 if(preview)preview.clear()
 gl.bindTexture(A,loaded[0]);gl.generateMipmap(A)
 await people
 // All people share one list of points and one of triangles.
 const flesh=gl.createBuffer(),joinery=gl.createBuffer(),bonesTex=texture(D,gl.NEAREST);gl.bindVertexArray(null)
 if(cast.shown){
 gl.bindBuffer(BUF,flesh);gl.bufferData(BUF,cast.vertices,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,joinery);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,cast.index,gl.STATIC_DRAW);cast.vertices=cast.index=null}
 gl.bindTexture(D,bonesTex);gl.texStorage2D(D,1,gl.RGBA32F,BONES*3,cast.shown?ROWS:1)
 // Start with neutral micro-normals and scalar roughness. Limit simultaneous
 // decodes and publish both complete mip chains atomically.
 async function refine(){
   warmConvoy()
   let next=0,failed=false,stopMaps=false
   const pavement=finishPavement().catch(error=>{failed=true;console.warn('Straßendetails nicht verfügbar',error)})
   // An immediate trip outside can build synchronously. adoptModels keeps
   // that library if the background worker finishes after the trip.
   if(!complete)order('furnishings').then(supply)
   if(!plants)(earlyPlants??order('plants')).then(list=>{if(list)adoptModels(list)})
   async function worker(){
     while(!stopMaps&&next<materials.length*2&&!gl.isContextLost()){
       const i=next++
       await layer(i>>1,1+i%2,mapFile(i>>1,1+i%2))
     }
   }
   async function colors(deferred){
     // Limit decoded images awaiting a slot, especially on integrated GPUs.
     let index=0
     async function color(){
       while(index<=materials.length&&!gl.isContextLost()){
         const k=index++
         if(deferredColors.has(materials[k]??'herringbone_parquet')!==deferred)continue
         await layer(k,0,k===materials.length?woodFile:mapFile(k,0),true)
       }
     }
     await Promise.all(Array.from({length:paced?2:4},color))
     // Building a full colour pyramid can cost more than the last four
     // uploads together. Keep it out of their frame on mobile.
     await nextDetail()
     if(gl.isContextLost())return
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,loaded[0]);gl.generateMipmap(A)
   }
   const terrainFile=soilFiles[0][2]+'.jpg',detailFile=mapFile(0,1)
   // Keep colour and the cutout mask together. Their first full-resolution
   // mip chains can be ready while bark and soil are still downloading.
   const leaves=floraFiles.filter(([set])=>set==='leaves'||set==='detail')
   const bark=floraFiles.filter(entry=>!leaves.includes(entry))
   const leafFile=leaves[0][2]+'.jpg'
   async function foliage(){
     await preloadPack(leafFile)
     if(gl.isContextLost())return
     preloadPack(terrainFile)
     await flora.load(file=>detailPicture(file,textureSize*2),0,2,nextDetail,leaves)
   }
   async function vegetation(){
     await terrain.load(file=>detailPicture(file,textureSize),0,nextDetail)
     await flora.load(file=>detailPicture(file,textureSize),0,2,nextDetail,bark)
   }
   async function nature(){
     await attempt(foliage)
     // Start the sky as soon as the vegetation bytes arrive. Keep the
     // actual texture uploads sequential and within their frame budget.
     await preloadPack(terrainFile)
     const [sky]=await Promise.all([panoramaBytes(panorama),vegetation()])
     await streamSky(sky)
     samples=0;fresh=true;probes.forget()
   }
   async function surfaces(){
     await Promise.all(Array.from({length:3},worker))
     for(const tex of loaded.slice(1)){
       await nextDetail()
       if(gl.isContextLost())return
       gl.activeTexture(gl.TEXTURE0);gl.bindTexture(A,tex);gl.generateMipmap(A)
     }
     mapsReady=true;samples=0
   }
   // Choose after the colour download so a trip to town during startup counts.
   // A failed optional group must not prevent the others from getting sharper.
   async function attempt(load){
     if(gl.isContextLost())return
     try{await load()}catch(error){
       failed=true
       if(load===surfaces)stopMaps=true
       console.warn('Feinstruktur nicht verfügbar',error)
     }
   }
   // Download the next pack while decoding the current one. Keep the
   // colour pack first, even if the player changes areas while it loads.
   if(preview)await preloadPack(mapFile(0,0))
   const outside=!!grove
   if(preview&&!gl.isContextLost()){
     // Publish common surfaces while the larger colour maps are in flight.
     const remaining=preloadPack(woodFile)
     await attempt(()=>colors(false))
     await remaining
     if(!gl.isContextLost())preloadPack(outside?leafFile:detailFile)
     await attempt(()=>colors(true))
     if(outside)await attempt(nature)
     else{
       await preloadPack(detailFile)
       if(!gl.isContextLost())preloadPack(leafFile)
     }
   }
   await attempt(surfaces)
   if(preview&&!outside)await attempt(nature)
   await pavement
   releasePacks()
   if(look.tier<0)governor.detailReady()
   canvas.dataset.detail=failed?'reduced':'ready'
 }

 const sheet=(await signsJob)?.sheet??atlas(signScale)
 const signs=texture(D,gl.LINEAR_MIPMAP_LINEAR)
 try{gl.texImage2D(D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet)}finally{sheet.close?.()}
 gl.generateMipmap(D)
 let horizon=texture(D,gl.LINEAR_MIPMAP_LINEAR)
 async function streamSky(bytes){
   const {w,h,next}=skyStrips(bytes)
   await nextDetail()
   if(gl.isContextLost())return
   gl.activeTexture(gl.TEXTURE0)
   const fullSky=texture(D,gl.LINEAR_MIPMAP_LINEAR)
   try{
    gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.REPEAT)
    gl.texStorage2D(D,1+Math.floor(Math.log2(Math.max(w,h))),gl.RGBA16F,w,h)
    for(let y=0;y<h;){
     await nextDetail()
     if(gl.isContextLost())return
     const {top,height,pixels}=next(),half=pixels.BYTES_PER_ELEMENT===2
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(D,fullSky)
     gl.texSubImage2D(D,0,0,top,w,height,gl.RGBA,half?gl.HALF_FLOAT:gl.FLOAT,
       half?new Uint16Array(pixels.buffer,pixels.byteOffset,pixels.length):pixels)
     y+=height
    }
    await nextDetail()
    if(gl.isContextLost())return
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(D,fullSky);gl.generateMipmap(D)
    gl.deleteTexture(horizon);horizon=fullSky
   }finally{if(horizon!==fullSky)gl.deleteTexture(fullSky)}
 }
 function uploadSky(skyData){
   gl.activeTexture(gl.TEXTURE0)
   gl.bindTexture(D,horizon)
   gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.REPEAT)
   // WebGL accepts half-float samples as their unsigned 16-bit bit pattern.
   const {pixels,w,h}=skyData,half=pixels.BYTES_PER_ELEMENT===2
   gl.texImage2D(D,0,gl.RGBA16F,w,h,0,gl.RGBA,half?gl.HALF_FLOAT:gl.FLOAT,
     half?new Uint16Array(pixels.buffer,pixels.byteOffset,pixels.length):pixels)
   gl.generateMipmap(D)
 }
 uploadSky(skyData)
 const shadowSize=handheld?1024:2048
 const maps=texture(A)
 gl.texStorage3D(A,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,5)
 gl.texParameteri(A,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 gl.texParameteri(A,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 const shadows=gl.createFramebuffer()
 gl.bindFramebuffer(FB,shadows);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 /** Colour target, optionally with depth, mip levels and further colour outputs. */
 function target(w,h,z=false,mip=false,more=[]){
   const tex=texture(D,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   gl.texStorage2D(D,mip?1+Math.floor(Math.log2(Math.max(w,h))):1,gl.RGBA16F,w,h)
   const fb=gl.createFramebuffer()
   gl.bindFramebuffer(FB,fb)
   gl.framebufferTexture2D(FB,RGB,D,tex,0)
   const extra=more.map((format,i)=>{
    const t=texture(D,gl.NEAREST);gl.texStorage2D(D,1,format,w,h);gl.framebufferTexture2D(FB,RGB+1+i,D,t,0);return t
   })
   if(more.length)gl.drawBuffers([RGB,...more.map((_,i)=>RGB+1+i)])
   let depth
   if(z){
    depth=texture(D,gl.NEAREST)
    gl.texStorage2D(D,1,gl.DEPTH_COMPONENT24,w,h)
    gl.framebufferTexture2D(FB,DEP,D,depth,0)
   }
   if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer wird nicht unterstützt')
   return {w,h,tex,depth,fb,extra}
 }
 /** Integer target for the packed scene outputs. */
 function rawTarget(w,h,depth){
  const tex=texture(D,gl.NEAREST);gl.texStorage2D(D,1,gl.RGBA32UI,w,h)
  let own;if(!depth){own=depth=texture(D,gl.NEAREST);gl.texStorage2D(D,1,gl.DEPTH_COMPONENT24,w,h)}
  const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb)
  gl.framebufferTexture2D(FB,RGB,D,tex,0);gl.framebufferTexture2D(FB,DEP,D,depth,0)
  return {w,h,tex,depth:own,z:depth,fb,extra:[]}
 }
 /** Single-output view of an existing colour texture, optionally with depth. */
 function colourView(t,depth=null){
  const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb)
  gl.framebufferTexture2D(FB,RGB,D,t.tex,0)
  if(depth)gl.framebufferTexture2D(FB,DEP,D,depth,0)
  return {w:t.w,h:t.h,fb,tex:t.tex,borrowed:true,extra:[]}
 }
 function clearRaw(t){bind(t);gl.clearBufferuiv(gl.COLOR,0,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT)}
 /** Write packed outputs into the bound target. */
 function unpack(t,empty){
  const {l,sampler}=use('unpack');sampler('raw',t.tex);sampler('ztex',t.z);gl.uniform4fv(l.empty,empty)
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);full();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
 }
 // The compiler removes many settings from specialised material shaders.
 const noLight=[0,0,0,0],inactiveLight=[0,0,0,-1],noLamp=[0,-200,0]
 function setInt(location,value){if(location!=null)gl.uniform1i(location,value)}
 function use(name,bindings){
  // Area variants, effects and grass enabled after startup may still need linking.
  const prog=programs[name];if(prog.shaders)settle(prog)
  gl.useProgram(prog.program)
  let unit=0
  // Sampler uniforms live on the program. Material slots are fixed until
  // warmUp temporarily assigns the program its test units.
  const assign=!bindings||!prog.fixedUnits
  if(prog.area)prog.fixedUnits=!!bindings
  const l=prog.loc
  function sampler(n,t,type=D){
   // Consecutive material passes use the same 14 slots even if the
   // compiler eliminates some uniforms. Other passes still pack their units.
   if(l[n]===undefined){if(bindings)unit++;return}
   if(!bindings||bindings[unit]!==t){
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(type,t)
    if(bindings)bindings[unit]=t
   }
   if(assign)gl.uniform1i(l[n],unit)
   unit++
  }
  sampler.count=()=>unit
  return {l,sampler}
 }
 const CUBE=gl.TEXTURE_CUBE_MAP,blank=gl.createTexture()
 gl.bindTexture(CUBE,blank);gl.texStorage2D(CUBE,1,gl.RGBA16F,1,1)
 const firstTarget=target(1,1),probes=createProbes(gl),probeRaw=rawTarget(128,128)
 const exposure=[target(1,1),target(1,1)]
 // Pictures of the areas on both sides of an open door.
 const VIEW=handheld?512:1024,views=[null,null];let shot=null,gate=null,leaves=[]
 function viewOf(i){
  if(views[i])return views[i]
  const tex=gl.createTexture();gl.bindTexture(CUBE,tex);gl.texStorage2D(CUBE,1,gl.RGBA16F,VIEW,VIEW)
  gl.texParameteri(CUBE,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  const fbs=FACES.map((_,k)=>{const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb);gl.framebufferTexture2D(FB,RGB,gl.TEXTURE_CUBE_MAP_POSITIVE_X+k,tex,0);return fb})
  return views[i]={tex,fbs}
 }
 let idleFrames=0,lastDirection=null
 let samples=0,lastPose=[],lastEye=null,frameIndex=0,fresh=true,lastVP=null,grove=null,ground=terrain.survey(null,null)
 const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r-.5}
 let w=0,h=0,targets={},scene=[],dynamic=[],bake=true,first=true
 const levels=new Float32Array(5*16)
 levels.set(product(perspective(1.68,1,.45,64),view([-3.9,19.85,5],[.22,-1,-.22])),0)
 levels.set(product(perspective(2.16,1,.5,82),view([10.3,18.8,-11.7],[-.79,-1,.62])),16)
 const windowDir=norm([-.22,.3,1]),lampDir=norm([.13,1,.09])
 let lastSun='',lastLamp=''
 const roofSun=norm([-.58,1,-.32]),yardSun=norm([-.91,.335,-.414]),westLight=norm([-1,1.065,-.718])
 levels.set(product(ortho(56,.4,205),view(add([0,0,21],mul(roofSun,97)),mul(roofSun,-1))),32)
 function resize(){
   const scale=renderScale(handheld,look.tier,quality.scale,devicePixelRatio,innerWidth*innerHeight)*look.scale
   const W=Math.max(16,Math.floor(innerWidth*scale)),H=Math.max(16,Math.floor(innerHeight*scale))
   // Auto can switch tiers without changing resolution. Rebuild when the
   // required passes change too, so disabled passes own no GPU attachments.
   if(W===w&&H===h&&!!targets.mirror===!!quality.mirror&&
      !!targets.bounce===!!quality.occlusion&&!!targets.blurred===quality.blur)return
   for(const t of Object.values(targets).flat()){
    gl.deleteFramebuffer(t.fb)
    if(!t.borrowed)for(const x of [t.tex,t.depth,...t.extra])if(x)gl.deleteTexture(x)
   }
   fresh=true;samples=0;w=canvas.width=W;h=canvas.height=H
   const F=gl.RGBA16F,hw=w>>1,hh=h>>1
   // Once the indirect light has been filtered, its first attachment can
   // hold reflections, then bloom. Only the first pass writes both outputs.
   const bounce=quality.occlusion?target(hw,hh,false,false,[F]):null
   targets={
    next:target(w,h),previous:target(w,h),current:target(w,h,false,false,[F]),frame:target(w,h,true,true,[F,F]),
    ...(bounce?{bounce,bounceCalm:target(hw,hh,false,false,[F])}:{}),
    halo:[...(bounce?[colourView(bounce)]:[]),...[2,3,4,5,6].map(k=>target(Math.max(2,w>>k),Math.max(2,h>>k)))]
   }
   // The unpacking pass reads this depth, so it may not be attached at the same time.
   gl.bindFramebuffer(FB,targets.frame.fb);gl.framebufferTexture2D(FB,DEP,D,null,0)
   targets.raw=rawTarget(w,h,targets.frame.depth)
   targets.light=colourView(targets.frame,targets.frame.depth)
   if(quality.mirror){
    targets.mirror=target(hw,hh,false,true)
    targets.rawMirror=rawTarget(hw,hh)
    targets.mirrorLight=colourView(targets.mirror,targets.rawMirror.z)
   }
   if(quality.blur){
    targets.tile=target(Math.ceil(w/20),Math.ceil(h/20))
    targets.tileWide=target(Math.ceil(w/20),Math.ceil(h/20))
    targets.blurred=target(w,h)
   }
 }
 function bind(t){
   gl.bindFramebuffer(FB,t?.fb??null);gl.viewport(0,0,t?.w??w,t?.h??h)
 }
 function mipmap(t){gl.bindTexture(D,t.tex);gl.generateMipmap(D)}
 function full(){gl.drawArrays(gl.TRIANGLES,0,3)}
 function render(eye,front,era,torch,time,dt,bodycam=false,roll=0,site=false,day=false,zone=0,lights=null,rainfall=0,zoom=1,sky=null){
  // A queued frame can run before webglcontextlost opens the retry dialog.
  // Linking a deferred shader then reports a failed link with a null log.
  if(gl.isContextLost())return
  const {wind=.24,mist=0,wet=rainfall,light:solar=+day,drift=0}=sky||{}
  const sun=site||zone===3?solar:+day
  day=sun>.5
  function climate(l){
   if(l.airState)gl.uniform4f(l.airState,wind,mist,wet,sun)
   if(l.cloudShift)gl.uniform1f(l.cloudShift,drift)
  }
  slowFrame=dt>.038
  if(mapsReady&&!shot)detailMix=Math.min(1,detailMix+Math.min(dt,.05)*2)
  if(look.tier!==tierSet){tierSet=look.tier;adopt()}
  if(mapsReady&&!shot&&!gate&&look.tier!==3&&profile==='auto'&&!navigator.connection?.saveData)sharpen(areas.get(scene),eye,time)
  for(const cache of visibilityLists)cache.parts=null
  standing=eye;resize()
  // Speculative shader draws for other locations can stall the GPU even
  // after asynchronous linking. Only warm them while the view is idle.
  if(!shot&&cold.length){
   if(paced){
    const still=lastEye&&lastDirection&&eye.every((v,i)=>Math.abs(v-lastEye[i])<.0001)&&
      front.every((v,i)=>Math.abs(v-lastDirection[i])<.0001)
    idleFrames=still&&!slowFrame&&canvas.dataset.detail!=='loading'?idleFrames+1:0
    lastDirection=front
    if(idleFrames>=24&&idleFrames%8===0)warmUp()
   }else if(!(frameIndex&1)&&(!stagger||frameIndex>=6))warmUp()
  }
  const {frame,mirror,raw,rawMirror,light,mirrorLight}=targets
  inHall=site&&!zone&&eye[2]>hall.front-2&&eye[2]<hall.back+2&&eye[0]>hall.west-90&&eye[0]<hall.east+90&&eye[1]<33
  // Between closed walls no plant and no lake can be seen.
  const enclosed=inHall&&eye[2]>hall.front+.6&&eye[2]<hall.back-.6&&eye[0]>hall.west+1&&eye[0]<hall.east-1
  shut=enclosed&&era===0&&!shot
  const lens=bodycam?look.lens:0
  const wide=lens*.239+Math.min(1.50,Math.max(1.235,1.722/Math.sqrt(w/h)))
  const fovy=2*Math.atan(Math.tan(wide/2)/zoom)
  const fy=shot?1:Math.tan(fovy/2),fx=shot?1:fy*w/h,aspect=shot?1:w/h,angle=shot?PI/2:fovy,proj=site?perspective(angle,aspect,.145,5100):perspective(angle,aspect,.06,1080)
  // The temporal pass follows walking and turning. Only a cut to another place or light starts afresh.
  const pose=[era,+torch,+bodycam,+site,+day,zone,...Object.values(look)]
  if(shot)samples=0
  if(pose.some((v,i)=>v!==lastPose[i]))samples=0
  if(!lastEye||Math.hypot(...eye.map((v,i)=>v-lastEye[i]))>3){samples=0;fresh=true}
  lastPose=pose;lastEye=[...eye]
  const steady=proj.slice(),step=1+frameIndex++%16,jx=halton(step,2),jy=halton(step,3)
  if(!shot){proj[8]=jx*2/w;proj[9]=jy*2/h}
  const up=shot?FACES[shot.face][1]:[Math.sin(roll),Math.cos(roll),0]
  // Economy tiers sample the environment directly and never draw a water reflection.
  const lakeView=quality.mirror>0&&site&&!enclosed&&ground.water&&eye[1]<60&&(()=>{const m=product(steady,view(eye,front,up)),far=eye[1]>12?420:700;return ground.water.some(c=>Math.hypot(Math.max(c.min[0]-eye[0],0,eye[0]-c.max[0]),Math.max(c.min[2]-eye[2],0,eye[2]-c.max[2]))<far&&visible(c,m))})(),mirrorsWater=lakeView&&eye[1]>ground.level&&(!!shot||lookOut(lakeView))
  const mirrorY=(site&&ground?.water?ground.level:null)??lights?.basin?.[1]??(site||zone?0:closestFloor(eye[1]-1.57).y)
  const x=norm(cross(front,up)),y=cross(x,front)
  const roomSun=zone===3?lights.sun:yardSun
  // The far sun map spans 490 m. Tiny fittings are below a texel on
  // phones. Keep their geometry and shadows in the near cascade.
  const coarseSun=site&&!inHall&&quality.rubble<=.5
  if(site||zone===3){
   const ix=Math.round(eye[0]/28),iz=Math.round(eye[2]/28),hash=ix+','+iz+inHall+coarseSun
   if(hash!==lastSun||bake){
    const center=[28*ix,0,28*iz]
    levels.set(product(ortho(61,.4,560),view(add(center,mul(roomSun,275)),mul(roomSun,-1))),16)
    levels.set(product(ortho(245,.4,760),view(add(center,mul(roomSun,365)),mul(roomSun,-1))),32)
    if(inHall){
     // Inside the turbine hall: light from the window band, and from the lamps above.
     const at=[28*ix,14,(hall.front+hall.back)/2]
     levels.set(product(ortho(46,.4,260),view(add(at,mul(windowDir,130)),mul(windowDir,-1))),16)
     levels.set(product(ortho(110,.4,90),view(add(at,mul(lampDir,40)),mul(lampDir,-1))),32)
    }
    lastSun=hash;bake=true
   }
  }else{
   const name=era===0?'window':'roof'
   if(lastSun!==name||bake){
     levels.set(product(perspective(2.16,1,.5,82),view([10.3,18.8,-11.7],[-.79,-1,.62])),16)
     const dir=era===0?westLight:roofSun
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
  // Rubble covers the floor of the destroyed hall, nothing there could mirror.
  const planar=!site&&quality.mirror>0&&(zone>0||era===0)
  function cut(l,on=true){
   if(!l.doorway)return
   const d=on&&gate?.side
   gl.uniform4fv(l.doorway,d?[d.x,d.z,d.a,(d.clear?.[0]??d.w)/2]:[0,0,0,0]);if(d)gl.uniform3f(l.doorSize,d.y,d.clear?.[1]??d.h,d.front+.36)
  }
  const cameraAxes=[...x,...y,...front]
  function setup(name,cam=eye,bare=false,bindings){
   const {l,sampler}=use(name.startsWith?.('material')?(areaShader(site,zone,+name.slice(9)),areaOf(site,zone,+name.slice(9)||'')):name,bindings)
   climate(l)
   if(l.rainfall)gl.uniform1f(l.rainfall,rainfall)
   if(l.frameIndex)gl.uniform1f(l.frameIndex,frameIndex)
   if(l.timeStep)gl.uniform1f(l.timeStep,dt)
   setInt(l.hallView,+inHall);setInt(l.probing,0);setInt(l.planarMirror,+planar)
   if(l.detailMix)gl.uniform1f(l.detailMix,detailMix)
   cut(l)
   setInt(l.zone,zone)
   if(l.roomSun)gl.uniform3fv(l.roomSun,roomSun)
   if(l.dayWindow)gl.uniform4fv(l.dayWindow,windowLight||noLight)
   if(l.basin)gl.uniform4fv(l.basin,lights?.basin||noLight)
   if(l.paceDial)gl.uniform4fv(l.paceDial,lights?.timer?.dial||inactiveLight)
   if(l.surgical)gl.uniform4fv(l.surgical,lights?.surgical||inactiveLight)
   if(l.lightbox)gl.uniform4fv(l.lightbox,lights?.lightbox||inactiveLight)
   if(l.tvSet)gl.uniform4fv(l.tvSet,lights?.screen||noLight)
   if(l.stage)gl.uniform4fv(l.stage,lights?.stage||noLight)
   if(l.optics)gl.uniform4f(l.optics,lens,look.ev,look.sun,look.shafts)
   if(l.lightMix)gl.uniform2f(l.lightMix,look.bounce,look.glow)
   if(l.localLamp)gl.uniform3fv(l.localLamp,lamp||noLamp)
   if(l.mirrorY)gl.uniform1f(l.mirrorY,mirrorY)
   if(l.eye)gl.uniform3fv(l.eye,cam)
   if(l.front)gl.uniform3fv(l.front,front)
   if(l.time)gl.uniform1f(l.time,time)
   setInt(l.site,+site);setInt(l.day,+day);setInt(l.bodycam,+bodycam)
   setInt(l.era,era);setInt(l.torch,+torch)
   if(l.lightVP)gl.uniformMatrix4fv(l.lightVP,false,levels)
   if(l.screen)gl.uniform2f(l.screen,w,h)
   if(l.fov)gl.uniform2f(l.fov,fx,fy)
   if(l.axes)gl.uniformMatrix3fv(l.axes,false,cameraAxes)
   if(l.canopyFrame)gl.uniform4fv(l.canopyFrame,ground.canopyFrame)
   if(l.shoreFrame)gl.uniform4fv(l.shoreFrame,ground.shoreFrame)
   setInt(l.mirrored,+mirrorsWater)
   sampler('maps',maps,A);sampler('horizon',horizon);sampler('canopy',ground.canopy);sampler('shore',ground.shore)
   // While a probe is being written it cannot be read.
   sampler('skyProbe',bare?blank:probes.sky,CUBE);sampler('roomProbe',bare?blank:probes.room,CUBE)
   sampler('stance',bonesTex);setInt(l.walkers,shadeCount);if(shadeCount&&l.walker)gl.uniform4fv(l.walker,shades)
   return {l,sampler,unit:sampler.count()}
  }
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
  if(bake||torch||relight){
   const {l,sampler}=use('depth')
   sampler('signs',signs);sampler('shore',ground.shore);gl.uniform4fv(l.shoreFrame,ground.shoreFrame)
   climate(l);gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.time,time)
   gl.uniform1i(l.early,0)
   gl.bindFramebuffer(FB,shadows);gl.viewport(0,0,shadowSize,shadowSize)
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2)
   for(let i=0;i<5;i++){
    if(i===4?!relight:i===3?!torch:!bake||((site||zone===3)&&i===0)||(zone===1&&i<3))continue
    gl.uniform1i(l.daylight,+(!site&&zone===0&&era===0&&i===2))
    gl.framebufferTextureLayer(FB,DEP,maps,0,i);gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(l.vp,false,levels.subarray(i*16,i*16+16))
    gl.uniform1f(l.hallCut,inHall&&i===1?hall.back-1:0)
    draw(inHall&&i!==3?scene.filter(p=>p.inner):scene,levels.subarray(i*16,i*16+16),false,true,i===2&&coarseSun);draw(dynamic)
    if(grove&&!enclosed&&(i===1||i===2||i===3)){
     const lvp=levels.slice(i*16,i*16+16),ix=Math.round(eye[0]/28)*28,iz=Math.round(eye[2]/28)*28
     flora.draw(grove,{vp:lvp,eye:i===3?eye:[ix,0,iz],depth:true,range:i===2?null:i===3?40:150,distantOnly:i===2,sun:roomSun,setup:name=>{
      const {l}=use(name);climate(l);gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.time,time);gl.uniformMatrix4fv(l.vp,false,lvp)
      return {l,unit:0}
     }})
     use('depth')
    }
   }
   gl.disable(gl.POLYGON_OFFSET_FILL);bake=false
  }
  if(site&&!enclosed)terrain.probe(eye,setup,vp=>draw(scene,vp,false,true))
  const materialMaps=(sampler,reflection)=>{
   // WebGL requires complete textures even while mapsReady disables sampling.
   sampler('albedo',loaded[0],A);sampler('details',mapsReady?loaded[1]:loaded[0],A)
   sampler('roughness',mapsReady?loaded[2]:loaded[0],A);sampler('signs',signs)
   sampler('mirror',reflection);sampler('soil',terrain.soil.soil,A);sampler('soilNormals',terrain.soil.soilNormals,A)
  }
  gl.bindVertexArray(null)
  probes.updateSky([era,site,zone===3,day,Math.round(rainfall*12),Math.round(mist*8),Math.round(sun*24)].join(),setup)
  // The turbine hall belongs to the outdoor scene but is closed.
  if(!site||(zone===0&&eye[2]>50&&eye[2]<107&&eye[0]>-127&&eye[0]<629&&eye[1]<33))probes.updateRoom(eye,setup,mat=>{
   const bindings=[]
   const scenery=visibleParts(scene,mat).kinds,moving=visibleParts(dynamic,mat).kinds
   for(const kind of whole){
    if(!scenery.has(kind)&&!moving.has(kind))continue
    const {l,sampler}=setup('material#'+kind,eye,false,bindings);materialMaps(sampler,firstTarget.tex)
    gl.uniform1i(l.probing,1);gl.uniform1i(l.torch,0);gl.uniform1i(l.reflected,0);gl.uniformMatrix4fv(l.vp,false,mat)
    draw(scene,mat,kind);draw(dynamic,mat,kind)
   }
  },()=>clearRaw(probeRaw),()=>{
   // Empty pixels keep the sky behind them.
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);unpack(probeRaw,[0,0,0,0]);gl.disable(gl.BLEND)
  })
  for(let i=site?+mirrorsWater:+planar;i>=0;i--){
   const cam=eye.slice(),direction=front.slice()
   if(i){cam[1]=mirrorY*2-cam[1];direction[1]*=-1}
   const mat=product(proj,view(cam,direction,i?[-up[0],up[1],0]:up))
   if(i)for(let j=1;j<16;j+=4)mat[j]*=-1
   // The light probes above leave depth testing off.
   gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthMask(true)
   clearRaw(i?rawMirror:raw);gl.cullFace(i?gl.FRONT:gl.BACK)
   // A fresh cache per view. Glass follows other GL passes and must rebind.
   const bindings=[]
   const surfaces=name=>{
    const {l,sampler}=setup(name,cam,false,name==='glass'?null:bindings)
    gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform1i(l.reflected,i)
    materialMaps(sampler,i||!mirror?firstTarget.tex:mirror.tex)
   }
   const early=!i&&!gate&&quality.prepass&&(!site||inHall||zone===2)
   if(early){
    // Lay down depth first. The costly surface shader then runs once per pixel. Small things hide too little to be worth it.
    const {l,sampler}=use('depth')
    sampler('signs',signs);sampler('shore',ground.shore);gl.uniform4fv(l.shoreFrame,ground.shoreFrame)
    climate(l);gl.uniform1f(l.rainfall,rainfall);gl.uniform1f(l.time,time);gl.uniform1i(l.early,1);gl.uniform1i(l.daylight,0);gl.uniform1f(l.hallCut,0)
    gl.uniformMatrix4fv(l.vp,false,mat);gl.colorMask(false,false,false,false)
    draw(scene,mat,false,i?2:false,true);draw(dynamic);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL)
   }
   // Avoid setting up an entire shader and its textures for empty passes.
   // A reflected view can use a different level of detail from the main one.
   const scenery=visibleParts(scene,mat,i?2:false).kinds,moving=visibleParts(dynamic,mat).kinds
   const people=(!i||!site)&&visibleParts(company,mat).kinds
   for(const kind of whole)if(scenery.has(kind)||moving.has(kind)||people&&people.has(kind)){
    surfaces('material#'+kind)
    draw(scene,mat,kind,i?2:false);draw(dynamic,mat,kind);if(!i||!site)draw(company,mat,kind)
   }
   if(early)gl.depthFunc(gl.LESS)
   if(gate&&!shot){
    for(const kind of whole)if(leaves.some(p=>p.glass===kind)){
     surfaces('material#'+kind)
     const {loc}=programs[areaOf(site,zone,kind||'')]
     cut(loc,false);draw(leaves,mat,kind);cut(loc)
    }
    if(!i){
     const {l,sampler}=use('gate'),d=gate.side
     sampler('beyond',viewOf(gate.view).tex,CUBE)
     gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform3fv(l.eye,eye)
     gl.uniform4f(l.doorway,d.x,d.z,d.a,d.w/2);gl.uniform3f(l.doorSize,d.y,d.h,0);gl.uniform1f(l.reveal,gate.depth-d.front)
     gl.uniformMatrix3fv(l.turn,false,gate.turn);gl.uniform3fv(l.offset,gate.offset)
     gl.uniform3fv(l.centre,gate.centre)
     gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE)
    }
   }
   if(grove&&!enclosed){
    flora.draw(grove,{vp:mat,eye:cam,zoom:Math.min(1.25,zoom)*(i?.35:1),setup:name=>{
     const {l,unit}=setup(name,cam);gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform1i(l.reflected,i)
     return {l,unit}
    }})
   }
   if(site&&!i&&!enclosed)terrain.grass({vp:mat,eye,setup,late:era===2,zoom})
   if(!i&&lakeView&&!shot)askWater(mat)
   // Open sky stays empty in the mirror. The water adds it with its own ripples.
   bind(i?mirror:frame);unpack(i?rawMirror:raw,i&&site?[0,0,0,0]:[.031,.046,.062,1])
   // Glass, rain and dust only add colour. They leave the surface data alone.
   bind(i?mirrorLight:light)
   if(zone===3){
    surfaces('glass')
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
  if(shot){
   gl.bindFramebuffer(FB,shot.fbs[shot.face]);gl.viewport(0,0,VIEW,VIEW)
   const {sampler}=setup('gateCopy');sampler('frame',frame.tex);sampler('ztex',frame.depth);full()
   return
  }
  const {bounce,bounceCalm,current,tile,tileWide,blurred,halo}=targets
  // Composition consumes both images before the bloom pyramid is built.
  // Without indirect light the bloom chain starts at quarter size.
  const ssr=quality.reflections?halo[0]:null,atmos=halo[bounce?1:0]
  const scene3=(sampler)=>{sampler('ztex',frame.depth);sampler('surfaceTex',frame.extra[0]);sampler('motionTex',frame.extra[1])}
  let pass
  if(bounce){
   bind(bounce);pass=setup('occlusion');scene3(pass.sampler);pass.sampler('frame',frame.tex)
   gl.uniform2i(pass.l.effort,...quality.occlusion);full()
   bind(bounceCalm);pass=setup('calm');pass.sampler('source',bounce.tex);pass.sampler('nearTex',bounce.extra[0]);full()
  }
  if(ssr){
   bind(ssr);pass=setup('reflections');scene3(pass.sampler);pass.sampler('frame',frame.tex)
   gl.uniform1i(pass.l.steps,quality.reflections);full()
  }
  bind(atmos)
  setup('air').sampler('ztex',frame.depth)
  full()
  bind(exposure[0])
  pass=use('adapt');pass.sampler('frame',frame.tex);pass.sampler('previous',exposure[1].tex)
  gl.uniform1f(pass.l.dt,first?10:dt);full();first=false
  bind(current);pass=setup('compose');scene3(pass.sampler)
  pass.sampler('frame',frame.tex);pass.sampler('bounceTex',bounceCalm?.tex??firstTarget.tex);pass.sampler('nearTex',bounceCalm?.extra[0]??firstTarget.tex);pass.sampler('ssr',ssr?.tex??firstTarget.tex);pass.sampler('atmos',atmos.tex)
  gl.uniform1i(pass.l.hasBounce,+!!bounce)
  gl.uniform1i(pass.l.hasSSR,+!!ssr)
  gl.uniformMatrix4fv(pass.l.lastVP,false,lastVP||VP);full()
  bind(targets.next);pass=setup('temporal')
  pass.sampler('current',current.tex);pass.sampler('velocityTex',current.extra[0]);pass.sampler('history',targets.previous.tex)
  samples=Math.min(16,samples+1)
  gl.uniform1i(pass.l.fresh,+(fresh||!lastVP));gl.uniform1f(pass.l.blend,Math.max(1/samples,.1));full()
  let image=targets.next
  // Exposure time of the virtual camera, independent of the frame rate.
  const shutter=fresh?0:look.blur/70/Math.max(dt,.004)
  if(shutter>0&&quality.blur){
   for(const wide of [false,true]){
    bind(wide?tileWide:tile);pass=use('tiles');pass.sampler('source',wide?tile.tex:current.extra[0]);gl.uniform1i(pass.l.spread,+wide);full()
   }
   bind(blurred);pass=setup('blur');pass.sampler('current',image.tex);pass.sampler('velocityTex',current.extra[0]);pass.sampler('tileTex',tileWide.tex)
   gl.uniform1f(pass.l.shutter,Math.min(1.2,shutter));full();image=blurred
  }
  lastVP=VP;fresh=false
  halo.forEach((t,k)=>{bind(t);pass=use('shrink');pass.sampler('source',k?halo[k-1].tex:image.tex);gl.uniform1i(pass.l.initial,+!k);full()})
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  for(let k=halo.length-2;k>=0;k--){bind(halo[k]);pass=use('widen');pass.sampler('source',halo[k+1].tex);gl.uniform1f(pass.l.amount,.62);full()}
  gl.disable(gl.BLEND)
  // Temporal accumulation has finished reading the old history. Grade into
  // it now, then swap so the next frame overwrites it, keeping the new history.
  const graded=targets.previous
  bind(graded);pass=setup('grade');pass.sampler('source',image.tex);pass.sampler('haloTex',halo[0].tex);pass.sampler('exposure',exposure[0].tex);full()
  bind(null)
  const show=use('present')
  show.sampler('source',graded.tex)
  gl.uniform1i(show.l.bodycam,+bodycam);gl.uniform1f(show.l.noiseLevel,look.grain)
  gl.uniform2f(show.l.pixel,1/w,1/h)
  const sharp=(handheld?Math.min(.94,.38*devicePixelRatio*innerWidth/w):.26)*look.sharpness
  gl.uniform2f(show.l.sharpness,Math.min(.26,sharp),Math.max(0,sharp-.26))
  gl.uniform1f(show.l.time,time)
  full()
  ;[targets.next,targets.previous]=[targets.previous,targets.next]
  exposure.reverse()
 }
 // The city has two static variants. Retain only their GPU buffers, so a
 // return from any interior needs neither city generation nor another upload.
 const towns=new Map()
 let kept=false
 function* assemble({batch,barriers,plots},city){
     const inner=batch.inner?yield* uploadParts(batch.inner,30,true,profile==='compact'):[];// The aisles are 750 m long: tools and trays end after a few dozen metres, round parts become plain earlier.
     for(const p of inner){p.inner=true;if(p.reach<50)p.reach=26;else if(p.reach<1e3)p.reach=72;p.soon=true}
     const wreck=batch.wreck?yield* uploadParts(batch.wreck,16,true,true):[]
     // Bars and gravel are too fine for shadow maps and for reflections in the water.
     for(const p of wreck)p.loose=p.reach<1e3||/^(rebar|bit|gravel|bent)/.test(p.name)
     // Street furniture: many small parts, drawn only near the viewer.
     // The surface index never reads street furniture. Once sorted into
     // bands its original storage can be reused after each bufferData.
     const small=batch.small?yield* streetParts(batch.small):[]
     const rooms=[];for(const [room,sets] of batch.rooms??[])for(const p of upload({sets})){p.room=room;rooms.push(p)}
     const column=batch.convoy?yield* uploadConvoy(batch.convoy):[]
     // Out of doors small and round parts of the main batch step down with the distance as well.
     // Compact city scenes have no near-texture index. After sorting into
     // material bands the original instance buffers can stage tile uploads.
     const reuse=profile==='compact'&&(city!=null||!!batch.capacity)
     const open=yield* uploadParts(batch,city!=null?320:72,!!batch.land,reuse)
     if(batch.land)for(const p of open){if(p.reach<50)p.reach=140;else if(p.reach<1e3)p.reach=340}
     yield
     const item={parts:[...column,...rooms,...open,...small,...wreck,...inner],flora:flora.upload(batch.flora),barriers,plots}
     if(batch.pavement)item.pavement=batch.pavement
     if(batch.buildConvoy)item.pendingConvoy=prepareConvoy(item,batch.buildConvoy)
     if(profile==='auto')areas.set(item.parts,indexSurfaces(batch))
     yield
     item.ground=terrain.survey(item.flora,batch.land)
     return item
 }
 function* prepareScene(world,city,name){
   // Only publish complete items. A new hash during loading can still
   // select another scene without ever drawing a partial city.
   const item=yield* assemble(world,city)
   towns.set(city??name,item)
 }
 // Recently visited rooms stay in memory, so walking back through a door is immediate.
 function world(build,city,name){
   const id=city??name,keep=id!=null
   if(!kept){release(scene);flora.release(grove);terrain.release(ground)}
   kept=keep
   let item=towns.get(id)
   if(!item){
     item=finish(assemble(build(),city))
     if(keep)towns.set(id,item)
   }else if(city==null){towns.delete(id);towns.set(id,item)}
   const rooms=[...towns.keys()].filter(k=>typeof k==='string')
   for(const old of rooms.slice(0,handheld||look.tier===3?-3:-8)){const o=towns.get(old);towns.delete(old);release(o.parts);flora.release(o.flora);terrain.release(o.ground)}
   rangeState=stationaryRange()
   range.parts=null;range.list.length=range.plain.length=0
   probes.forget();samples=0;fresh=true;scene=item.parts;grove=item.flora;ground=item.ground;terrain.reset();bake=true
   return item
 }
 /** Report the time since the last frame while someone walks outdoors. */
 function pace(dt,turning){
  // A change of detail during a turn would look like a jump. Wait for a calm view.
  if(look.tier>=0||!governor.sample(dt,turning))return
  adopt();try{localStorage.setItem(key,JSON.stringify(governor.level))}catch{}
 }
 // The driver finishes a shader only when it is first drawn with, and skips drawing
 // until then. Draw nothing with every area shader early, so each door finds its
 // next area ready.
 const cold=[[false,0],[true,0],[true,2],[false,1],[false,3]].flatMap(a=>whole.map(kind=>[...a,kind])).sort((a,b)=>(areaOf(b[0],b[1])===areaOf(...opening))-(areaOf(a[0],a[1])===areaOf(...opening))),proof=gl.createQuery()
 // Houses hide the water most of the time. Its reflection is drawn only while some of it can be seen.
 let lookout,asking=false,inSight=true,watched=false
 function lookOut(on){
  if(!on||scene!==watched){watched=on&&scene;inSight=true}
  if(asking&&gl.getQueryParameter(lookout,gl.QUERY_RESULT_AVAILABLE)){asking=false;inSight=!!gl.getQueryParameter(lookout,gl.QUERY_RESULT)}
  return inSight
 }
 /** Ask the graphics card, with the finished depth of this frame. */
 function askWater(mat){
  if(asking)return
  lookout??=gl.createQuery()
  const {l}=use('pool');gl.uniformMatrix4fv(l.vp,false,mat);gl.uniform1f(l.y,ground.level+.03)
  gl.colorMask(false,false,false,false);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.bindVertexArray(null)
  gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,lookout)
  for(const cell of ground.water){const {min,max}=cell;if(Math.hypot(Math.max(min[0]-standing[0],0,standing[0]-max[0]),Math.max(min[2]-standing[2],0,standing[2]-max[2]))>700||!visible(cell,mat))continue;gl.uniform4f(l.area,min[0],min[2],max[0],max[2]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);asking=true
  gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.CULL_FACE)
 }
 let testing=null,turnOf=0
 const crew=Math.max(2,Math.min(8,(navigator.hardwareConcurrency||4)>>1))
 function warmUp(){
  if(testing&&!gl.getQueryParameter(proof,gl.QUERY_RESULT_AVAILABLE))return
  if(testing){if(gl.getQueryParameter(proof,gl.QUERY_RESULT))cold.splice(cold.indexOf(testing),1);else turnOf++;testing=null}
  if(!cold.length)return
  // Limit concurrent compiles on smaller devices.
  // A few at a time, so that walking stays smooth meanwhile.
  if(!stagger)for(const other of cold){if(pending.length>=crew)break;areaShader(...other)}
  const area=cold[turnOf%cold.length],prog=areaShader(...area)
  if(pending.includes(prog)){if(parallel&&!gl.getProgramParameter(prog.program,parallel.COMPLETION_STATUS_KHR)){turnOf+=+!stagger;return}settle(prog)}
  // One tiny box in the corner of the frame, painted over by the scene right after.
  const box=warm.parts??=upload({sets:{box:[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,0, .5,.5,.5,0]}})
  gl.useProgram(prog.program);bind(targets.raw);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
  gl.uniformMatrix4fv(prog.loc.vp,false,new Float32Array([.02,0,0,0,0,.02,0,0,0,0,.01,0,-.95,-.95,0,1]))
  // Give each sampler type its own unit, otherwise the draw is refused.
  prog.fixedUnits=false
  const bindings=prog.samplers
  for(let i=0;i<bindings.length;i+=2)gl.uniform1i(bindings[i],bindings[i+1])
  for(let k=12;k<16;k++){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(D,null);gl.bindTexture(A,null);gl.bindTexture(CUBE,null)}
  gl.beginQuery(gl.ANY_SAMPLES_PASSED,proof);draw(box,null);gl.endQuery(gl.ANY_SAMPLES_PASSED);testing=area
 }
 const warm={}
 /** Photograph the surroundings of a doorway. */
 function capture(slot,eye,side,args){
  const before=gate;gate={side};shot={face:0,fbs:viewOf(slot).fbs}
  try{for(let k=0;k<6;k++){shot.face=k;render(eye,FACES[k][2],...args)}}
  finally{shot=null;gate=before}
 }
 /** Do something with other scenes without disturbing the running picture. */
 function aside(fn){
  // Captures use another space or date. Never project the live doorway,
  // moving objects, their shadows or the evacuation convoy into those views.
  const state=[samples,fresh,lastVP,lastPose,lastEye,frameIndex,gate,company,shadeCount,convoy]
  gate=null;company=empty_;shadeCount=0;convoy=false
  try{return fn()}finally{
    [samples,fresh,lastVP,lastPose,lastEye,frameIndex,gate,company,shadeCount,convoy]=state
  }
 }
 function passage(next,batch){
  gate=next;if(batch||!next){release(leaves);leaves=batch?upload(batch):[]}
 }
 const uploadDoors=createDoorUpload(upload,release)
 function doors(batch,settled,moving,buildStill){
   probes.refresh()
   dynamic=uploadDoors(batch,moving,buildStill)
   if(settled)bake=true
 }
 return {refine,prepareScene,get cold(){return cold.length},crowd,evacuate,limit,capture,aside,passage,ready:(site,zone)=>finishPrograms(whole.filter(kind=>!kind||kind===56||occurs(kind)).map(kind=>areaShader(site,zone,kind)).filter(p=>pending.includes(p)),'area'),render,world,pace,quality,programs,stats:flora.stats,resetExposure(){first=true;fresh=true;samples=0},doors}
}
