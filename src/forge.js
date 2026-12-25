// Runs beside the main program: shapes the meshes and grows the plants while the scene is being built.
// The name given to the worker says which of the two it makes.
import {meshes} from './geometry.js'
import {models} from './flora.js'
if(self.name==='plants'){
 const list=models().map(({spec,...rest})=>rest)
 self.postMessage(list,list.flatMap(m=>[m.near.buffer,m.mid.buffer]))
}else{
 // Some shapes share one list of points under two names.
 const known=new Map(),list=Object.entries(meshes()).map(([name,points])=>{if(!known.has(points))known.set(points,new Float32Array(points));return [name,known.get(points)]})
 self.postMessage(list,[...known.values()].map(points=>points.buffer))
}
