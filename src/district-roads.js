import {roads} from './city-data.js'
import {outlineLookup} from './spatial.js'

// Districts seen from windows share the same road layout. Build the index
// only on the first indoor visit and preserve the source order for drawing.
const range=430
let candidates
function indexRoads(){
 const parts=[]
 for(const [width,p] of roads)for(let i=2;i<p.length;i+=2){
   const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1],dx=u-x,dz=v-z
   parts.push({l:Math.min(x,u),t:Math.min(z,v),r:Math.max(x,u),b:Math.max(z,v),
     x,z,dx,dz,width,mx:(x+u)/2,mz:(z+v)/2,length:Math.hypot(dx,dz),angle:Math.atan2(-dz,dx)})
 }
 return outlineLookup(parts,range,512)
}
export function districtRoads(x,z){
 candidates??=indexRoads()
 const visible=[],near=[]
 for(const part of candidates(x,z)){
   if(part.length>.05&&Math.hypot(part.mx-x,part.mz-z)<range)visible.push(part)
   if(part.r>x-95&&part.l<x+95&&part.b>z-95&&part.t<z+95)near.push(part)
 }
 return {visible,near}
}
