import {groupOf} from './surface-groups.js'

// Most instance materials are small integer IDs. Keep the general
// classification for fractional codes and custom surfaces.
const materialGroups=Uint8Array.from({length:57},(_,i)=>groupOf(i))
function materialGroup(value){const id=Math.fround(value);return materialGroups[id]??groupOf(id)}
const reaches=[42,105,Infinity]
// Match the precision of the GPU buffer even before conversion.
function squared(a,i){
 const x=Math.fround(a[i]),y=Math.fround(a[i+1]),z=Math.fround(a[i+2])
 return x*x+y*y+z*z
}
function materialBand(a,i){
 const size=Math.max(squared(a,i),squared(a,i+4),squared(a,i+8))
 return materialGroup(a[i+3])*3+(size<.0144?0:size<.16?1:2)
}
// One stable scatter in shader-major order avoids copying an intermediate
// array per shader before dividing outdoor batches into distance bands.
export function instanceBands(data,sized){
 if(!sized)return sortOut(data,(a,i)=>materialGroup(a[i+3])).map(([kind,list])=>[kind,list,Infinity])
 return sortOut(data,materialBand).map(([key,list])=>[Math.floor(key/3),list,reaches[key%3]])
}
/** How many squares of this size hold something. */
export function squares(data,side,stopAt=Infinity){
 const ids=new Set();let last=NaN
 for(let i=12;i<data.length;i+=20){
   const id=Math.floor(data[i]/side)+65536*Math.floor(data[i+2]/side)
   if(id===last)continue
   ids.add(last=id)
   if(ids.size>=stopAt)break
 }
 return ids.size
}
/** Stop counting as soon as the average vertex count is too low for this tile size. */
export function tileSize(data,side,vertices,minimum){
 const limit=Math.max(2,Math.floor(data.length/20*vertices/minimum)+1)
 while(side<300&&squares(data,side,limit)>=limit)side*=2
 return side
}
/** Sort instances into lists. choose(data,start) names the list of an instance with a small whole number. */
export function sortOut(data,choose){
 const n=data.length/20,at=new Uint8Array(n),sizes=[]
 for(let i=0;i<n;i++){const k=at[i]=choose(data,i*20);sizes[k]=(sizes[k]||0)+20}
 const keys=Object.keys(sizes)
 if(keys.length<2)return n?[[at[0],data instanceof Float32Array?data:new Float32Array(data)]]:[]
 // Scatter directly into one buffer so the copy loop only tracks offsets.
 const out=new Float32Array(data.length),lists=[]
 let start=0
 for(const key of keys){
   const end=start+sizes[key]
   lists.push([+key,out.subarray(start,end)])
   sizes[key]=start;start=end
 }
 for(let i=0,j=0;i<n;i++){
   const k=at[i],end=sizes[k]+20
   for(let h=sizes[k];h<end;)out[h++]=data[j++]
   sizes[k]=end
 }
 return lists
}
// Pack nearby instances together without changing any vertex positions. A
// group stays visible until its entire world-space box leaves one clip plane.
export function partition(data,side,scratch=null){
 const groups=new Map(),runs=[],starts=[];let last=NaN,g=null,ordered=true
 for(let i=0;i<data.length;i+=20){
   const x=data[i+12],z=data[i+14],id=Math.floor(x/side)+65536*Math.floor(z/side)
   if(id!==last){
     last=id;g=groups.get(id)
     if(g)ordered=false
     else{
       g={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],size:0,start:0,write:0}
       groups.set(id,g)
     }
     runs.push(g);starts.push(i)
   }
   for(let axis=0;axis<3;axis++){
     const r=.5*(Math.abs(data[i+axis])+Math.abs(data[i+axis+4])+Math.abs(data[i+axis+8]))+.02
     const pos=data[i+axis+12]
     if(pos-r<g.min[axis])g.min[axis]=pos-r
     if(pos+r>g.max[axis])g.max[axis]=pos+r
   }
   g.size++
 }
 let head=0
 for(const g of groups.values()){
    g.start=g.write=head;head+=g.size*20
 }
 // Already grouped batches can be uploaded directly, including single-tile rooms.
 if(ordered&&data instanceof Float32Array)return {data,groups:[...groups.values()]}
 // A caller can lend a consumed instance array as a temporary upload
 // buffer. A single material band can still alias its original storage.
 const out=scratch instanceof Float32Array&&scratch.length>=data.length&&scratch.buffer!==data.buffer
   ?scratch.subarray(0,data.length):new Float32Array(data.length)
 // Instances from a building often share one tile. Move contiguous runs
 // together and keep short runs free of temporary typed array views.
 starts.push(data.length)
 for(let k=0;k<runs.length;k++){
   const g=runs[k],start=starts[k],end=starts[k+1]
   if(end-start>=160&&data instanceof Float32Array)out.set(data.subarray(start,end),g.write)
   else for(let i=start,h=g.write;i<end;)out[h++]=data[i++]
   g.write+=end-start
 }
 return {data:out,groups:[...groups.values()]}
}
export function visible({min,max},vp){
 for(let axis=0;axis<3;axis++)for(let s=-1;s<=1;s+=2){
    const a=vp[3]+s*vp[axis],b=vp[7]+s*vp[4+axis],c=vp[11]+s*vp[8+axis]
    const far=a*(a<0?min:max)[0]+b*(b<0?min:max)[1]+c*(c<0?min:max)[2]
    if(far+vp[15]+s*vp[12+axis]<0)return false
 }
 return true
}

// Large outdoor scenes contain thousands of short-range tiles. Keep a
// conservative list for a 32 m square around the viewer. The renderer still
// tests exact distances and the frustum separately for each pass.
export function createReachFilter(){
 const cache=new WeakMap(),margin=16
 return (parts,eye)=>{
  if(parts.length<1024)return parts
  const x=eye[0],z=eye[2]
  let entry=cache.get(parts)
  if(!entry){
   entry={list:[]}
   cache.set(parts,entry)
  }
  // Deferred convoy geometry is prepended to the same array after loading.
  if(entry.count===parts.length&&Math.abs(entry.x-x)<=margin&&Math.abs(entry.z-z)<=margin)return entry.list
  entry.x=x;entry.z=z;entry.count=parts.length
  const list=entry.list
  list.length=0
  for(const part of parts){
   if(part.box&&part.reach<1e3){
    const {min,max}=part.box,r=part.reach+margin
    if(min[0]-x>r||x-max[0]>r||min[2]-z>r||z-max[2]>r)continue
   }
   list.push(part)
  }
  return list
 }
}

// Prepare all six clipping planes once for a synchronous pass over many boxes.
// Keep the last two terms separate so boundary rounding matches visible().
// The returned test uses this pass's coefficients until the next prepare call.
export function createFrustum(){
 const p=new Float64Array(30)
 function test({min,max}){
  for(let i=0;i<30;i+=5){
   const a=p[i],b=p[i+1],c=p[i+2]
   if(a*(a<0?min:max)[0]+b*(b<0?min:max)[1]+c*(c<0?min:max)[2]+p[i+3]+p[i+4]<0)return false
  }
  return true
 }
 // The opposite corner gives the minimum signed distance. If it passes
 // every plane, every box nested inside also passes the visibility test.
 test.contains=({min,max})=>{
  for(let i=0;i<30;i+=5){
   const a=p[i],b=p[i+1],c=p[i+2]
   if(a*(a<0?max:min)[0]+b*(b<0?max:min)[1]+c*(c<0?max:min)[2]+p[i+3]+p[i+4]<0)return false
  }
  return true
 }
 return vp=>{
  let i=0
  for(let axis=0;axis<3;axis++)for(let s=-1;s<=1;s+=2){
    p[i++]=vp[3]+s*vp[axis];p[i++]=vp[7]+s*vp[4+axis];p[i++]=vp[11]+s*vp[8+axis]
    p[i++]=vp[15];p[i++]=s*vp[12+axis]
  }
  return test
 }
}

// Subdivide dense pavement within its original upload. Full-detail passes
// still draw the entire parent span. Child offsets are in floats, like start.
export function gravelPatches(data,groups){
 for(const g of groups){
  if(g.size<16)continue
  const block=data.subarray(g.start,g.start+g.size*20)
  const patches=partition(block,9)
  if(patches.groups.length===1)continue
  if(patches.data!==block)block.set(patches.data)
  for(const patch of patches.groups)patch.start+=g.start
  g.patches=patches.groups
 }
}

// Only for small pavement chips on the two economy tiers. Use the nearest
// edge, including height, so a patch touching the camera always stays sharp.
// 2 = full mesh, 1 = sparse mesh, 0 = outside the pavement detail radius.
export function gravelDetail({min,max},eye,fine,loose){
 const x=Math.max(min[0]-eye[0],0,eye[0]-max[0])
 const y=Math.max(min[1]-eye[1],0,eye[1]-max[1])
 const z=Math.max(min[2]-eye[2],0,eye[2]-max[2])
 const distance=x*x+y*y+z*z
 if(distance>(40*fine)**2)return 0
 return distance>((loose?15:38)*fine)**2?1:2
}

// Only cache range decisions at a stationary viewpoint. Movement goes straight
// through the ordinary path, without building a second list on every step.
export function stationaryRange(){
 let source,count,x,y,z,detail,column,ready=false
 return (parts,eye,fine,convoy)=>{
  if(source!==parts||count!==parts.length||x!==eye[0]||y!==eye[1]||z!==eye[2]||detail!==fine||column!==convoy){
   source=parts;count=parts.length;[x,y,z]=eye;detail=fine;column=convoy;ready=false
   return 'moving'
  }
  if(ready)return 'reuse'
  ready=true
  return 'build'
 }
}
