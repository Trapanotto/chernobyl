import * as shader from './shaders.js'
import * as post from './post.js'
import {probeSky,probeFilter,gateVertex,gateView,gateCopy,unpackScene} from './light.js'

// Web startup can link the common passes while the scene code is in flight.
// Reuse the same context, vertex stages and programs regardless of import order.
const instances=new WeakMap()
export function pipeline(canvas){
 if(instances.has(canvas))return instances.get(canvas)
 const gl=canvas.getContext('webgl2',{powerPreference:'high-performance',antialias:false,alpha:false,depth:false,stencil:false})
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 mit HDR-Unterstützung wird benötigt. Bitte Hardwarebeschleunigung aktivieren.')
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
 async function finishPrograms(progress,step,list=pending.filter(p=>!p.area)){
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
 for(const name of ['compose','temporal','shrink','widen','grade'])programs[name]=program(shader.quad,post[name])
 programs.probeSky=program(shader.quad,probeSky(shader.common));programs.probeFilter=program(shader.quad,probeFilter(shader.common))

 // One large material shader takes long to compile. Each kind of area gets its own,
 // with everything that never occurs there left out.
 const areaOf=(site,zone,kind='')=>'material'+(+site)+zone+(kind&&'#'+kind)
 programs.unpack=program(shader.quad,unpackScene)

 // The area of the start comes first. The others follow one by one while people already look around.
 function areaShader(site,zone,kind=0){
  const name=areaOf(site,zone,kind||'')
  if(!programs[name])(programs[name]=program(kind===56?shader.posed:shader.vertex,shader.materialFor(site,zone,false,kind))).area=true
  return programs[name]
 }

 // Only pay for special views when they can actually be drawn.
 const optional={
  glass:()=>program(shader.vertex,shader.materialFor(false,3,true)),
  rain:()=>program(shader.rainVertex,shader.rainFrag),
  specks:()=>program(shader.speckVertex,shader.speckFrag),
  gate:()=>program(gateVertex,gateView),
  gateCopy:()=>program(shader.quad,gateCopy(shader.common))
 }
 function prepare(site,zone){
   const hallStart=!site&&zone===0
   if(hallStart)programs.specks??=optional.specks()
   if(zone===3)programs.glass??=optional.glass()
   const kinds=hallStart?[0,12,26,55]:zone===3?[0,12,26,32,19]:[0,12,26,32,19,36,37,55]
   for(const kind of kinds)areaShader(site,zone,kind)
 }
 function enable(quality){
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
 }
 function use(name,bindings){
  // Area variants, effects and grass enabled after startup may still need linking.
  const prog=programs[name]??=optional[name]();if(prog.shaders)settle(prog)
  gl.useProgram(prog.program)
  let unit=0
  // Sampler uniforms live on the program. Material slots are fixed until
  // warmUp temporarily assigns the program its test units.
  const assign=!bindings||!prog.fixedUnits
  if(prog.area)prog.fixedUnits=!!bindings
  const l=prog.loc
  function sampler(n,t,type=gl.TEXTURE_2D){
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
 const api={gl,programs,program,finishPrograms,areaOf,areaShader,enable,settle,pending,parallel,use,prepare}
 instances.set(canvas,api)
 return api
}
