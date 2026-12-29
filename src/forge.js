// Some shapes share one list of points under two names.
import {meshes,furnishings} from './geometry.js'
self.postMessage('started')
const group=self.name==='furnishings'?furnishings():meshes(self.name!=='interior')
const known=new Map(),list=Object.entries(group).map(([name,points])=>{
 if(!known.has(points))known.set(points,new Float32Array(points))
 return [name,known.get(points)]
})
self.postMessage(list,[...known.values()].map(points=>points.buffer))
