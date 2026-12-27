// Some shapes share one list of points under two names.
import {meshes} from './geometry.js'
const known=new Map(),list=Object.entries(meshes()).map(([name,points])=>{
 if(!known.has(points))known.set(points,new Float32Array(points))
 return [name,known.get(points)]
})
self.postMessage(list,[...known.values()].map(points=>points.buffer))
