import test from 'node:test'
import assert from 'node:assert/strict'
import {meshes,furnishings} from './src/geometry.js'
import {buildWorld} from './src/world.js'

test('The opening hall uses only core shapes and the two libraries restore every vertex',()=>{
 const core=meshes(false),extra=furnishings(),all=meshes()
 for(const key in buildWorld(0).batch.sets)assert.ok(key in core,key)
 for(const key in extra)assert.ok(!(key in core),key)
 assert.deepEqual({...core,...extra},all)
})

test('Transferred shapes preserve every triangle and reuse aliased buffers',async()=>{
 const {packShapes}=await import('./src/geometry.js')
 const group=meshes(),{list,transfer}=packShapes(group)
 const bytes=transfer.reduce((total,b)=>total+b.byteLength,0)
 const raw=[...new Set(Object.values(group))].reduce((total,p)=>total+4*p.length,0)
 assert.ok(bytes<raw*.6)
 const restored=structuredClone(list,{transfer})
 for(const [name,{vertices,indices}] of restored){
   const original=new Float32Array(group[name])
   if(!indices){assert.deepEqual(vertices,original,name);continue}
   assert.ok(indices instanceof Uint16Array)
   const expanded=new Float32Array(indices.length*11)
   for(let i=0;i<indices.length;i++)expanded.set(vertices.subarray(indices[i]*11,indices[i]*11+11),i*11)
   assert.deepEqual(expanded,original,name)
 }
})
