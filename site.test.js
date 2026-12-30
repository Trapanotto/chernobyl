import {indexRubble} from './src/geometry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {transfer,crossings} from './src/levels.js'
import {records} from './src/evidence.js'
import {buildSite,siteInParts,sitePlots} from './src/site.js'
import {heap} from './src/ruin.js'
import {buildWorld} from './src/world.js'
import {camera,spawn} from './src/walk.js'
import {fromPlan,stops,ground,west,east} from './src/survey.js'

function hasBox(batch,w,h,d,y){
 const a=batch.sets.box
 for(let i=0;i<a.length;i+=20){
   if(a[i]===w && a[i+5]===h && a[i+10]===d && Math.abs(a[i+13]-y)<1e-6)return true
 }
 return false
}
test('Map reference, turbine deck and scale of the modelled hall',()=>{
 assert.deepEqual(fromPlan(449,1182),[-124,53])
 assert.deepEqual(fromPlan(503,424),[626,104])
 // The schematic yields a visibly different length from the NRC dimensions.
 const pairLength=fromPlan(449,935)[0]-fromPlan(449,1114)[0]
 assert.ok(pairLength>176&&pairLength<178)
 assert.equal(east-west,750)
 assert.deepEqual([west,west+12,west+24,0,east-24,east-12,east].map(x=>ground(x,80)),[0,6,12,12,12,6,0])
 const {batch}=buildWorld(0)
 assert.ok(hasBox(batch,24,.4,80,-.22))
 assert.ok(hasBox(batch,3.98,.44,3.97,35.22))
})
test('Bodycam and eye view have different mounting heights and unit view vectors',()=>{
 const p=spawn()
 for(const body of [true,false]){
   const [[,y],dir]=camera(p,body)
   assert.ok(Math.abs(y-p.y-(body?1.49:1.65))<1e-6)
   assert.ok(Math.abs(Math.hypot(...dir)-1)<1e-6)
 }
})
for(const era of [0,1,2]){
 const {batch,barriers,plots}=buildSite(era)
 if(era===1)test('Compact plant batches preserve the uploaded transforms and draw order',()=>{
   const packed=buildSite(era,true).batch
   for(const [expected,actual,mesh] of [[batch,packed,'box'],[batch.inner,packed.inner,'pipe'],[batch.small,packed.small,'tube'],[batch.wreck,packed.wreck,'bit0']]){
     assert.ok(actual.sets[mesh] instanceof Float32Array)
     assert.deepEqual(Object.keys(actual.sets),Object.keys(expected.sets))
     for(const [key,data] of Object.entries(expected.sets)){
       assert.deepEqual(Float32Array.from(actual.sets[key]),Float32Array.from(data),key)
     }
   }
   for(const [key,vertices] of Object.entries(batch.wreck.baked)){
     const points=Float32Array.from(vertices)
     assert.deepEqual(packed.wreck.baked[key],points,key)
     const indexed=indexRubble(packed.wreck.baked[key])
     assert.ok(indexed.vertices.byteLength+indexed.indices.byteLength<points.byteLength)
     assert.equal(indexed.indices.length*11,points.length)
     for(let i=0;i<indexed.indices.length;i++){
       const offset=indexed.indices[i]*11
       for(let j=0;j<11;j++)assert.equal(indexed.vertices[offset+j],points[i*11+j])
     }
   }
   assert.deepEqual(packed.flora.data,batch.flora.data)
 })
 if(era===1)test('Rubble triangles reuse matching corners and follow the impact slope',()=>{
   const field=batch.wreck.baked.ruinHeap
   assert.ok(field.length>0)
   assert.equal(field.length%66,0)
   for(let i=0;i<field.length;i+=66){
     for(let k=0;k<11;k++){
       assert.equal(field[i+k],field[i+33+k])
       assert.equal(field[i+22+k],field[i+44+k])
     }
     if(i%(66*31)===0)for(const k of [0,11,22,55]){
       const j=i+k
       assert.equal(field[j+1],heap(field[j],field[j+2]))
     }
   }
 })
 if(era===2)test('The staged site keeps the turbine hall, landscape and trees in draw order',()=>{
   const work=siteInParts(era)
   let step,pauses=0
   while(!(step=work.next()).done){
     assert.equal(step.value,undefined)
     pauses++
   }
   assert.ok(pauses>1)
   const staged=step.value.batch
   for(const key of ['inner','small','wreck'])assert.deepEqual(staged[key]?.sets,batch[key]?.sets)
   assert.deepEqual(staged.sets,batch.sets)
   assert.deepEqual(staged.flora.data,batch.flora.data)
   assert.deepEqual(step.value.plots,plots)
 })
 const clear=(x,z)=>assert.ok(!barriers.blocked({x:-320,z:-421},x,z),'Blocked at '+x+', '+z)
 function path(points){
   let [u,v]=points[0]
   for(const [x,z] of points.slice(1)){
     const n=Math.ceil(Math.hypot(x-u,z-v)*4)
     for(let i=0;i<=n;i++)clear(u+(x-u)*i/n,v+(z-v)*i/n)
     u=x;v=z
   }
 }
 test('Reference layer outlines match modelled buildings, phase '+era,()=>{
   assert.deepEqual(sitePlots,plots)
   const refs=records(era)
   assert.equal(refs.length,era===2?40:39)
   assert.equal(refs.filter(r=>r[4]==='size').length,era===2?3:2)
   for(const [x,z,w,d,,name] of refs){
     if(name==='Neue Schutzhülle')continue
     assert.ok(plots.some(a=>a.x===x&&a.z===z&&a.w===w&&a.d===d),name)
   }
 })
 test('Finite exterior instances, turbine roof and stack height, phase '+era,()=>{
   for(const a of Object.values(batch.sets)){
     assert.equal(a.length%20,0)
     assert.ok(a.every(Number.isFinite))
   }
   // In April 1986 the roof is open where the fire burnt through beside Unit 4.
   if(era===1)assert.ok(hasBox(batch,6,.56,8.5,32.7-.28)&&!hasBox(batch,750,.56,51,32.7-.28))
   else assert.ok(hasBox(batch,750,.56,51,32.7-.28))
   const a=batch.sets.drum,top=era===2?125:150
   let stack=false
   for(let i=0;i<a.length;i+=20){
     if(a[i+12]===(era===2?81:51)&&a[i+14]===0&&Math.abs(a[i+13]+a[i+5]/2-top)<1e-5)stack=true
   }
   assert.ok(stack)
   if(era===2)assert.ok(hasBox(batch,162,2.42,2.85,1.21))
 })
 test('Site map stops and all three entrance transitions are accessible, phase '+era,()=>{
   assert.equal(stops.length,12)
   for(const s of stops)if(!s.inside)clear(s.x,s.z)
   path([[124,-49],[124,-38]])
   for(const [x,z,,dir,site] of Object.values(crossings)){
     if(!site)continue
     clear(x,z)
     assert.ok(transfer({x,z,site,yaw:dir}))
   }
   path([[780,74.8],[780,115]])
   path([[69,55.32],[69,68.2]])
 })
 test('Cross both bridges and stop at the banks away from bridges, phase '+era,()=>{
   path([[915,134],[1011,134]])
   path([[792,347],[792,453]])
   assert.ok(barriers.blocked({x:605,z:354},605,355))
   assert.ok(barriers.blocked({x:930,z:32},931,32))
 })
 test('Enter from west, climb stairs, walk the turbine aisle and leave east, phase '+era,()=>{
   path([[-132,78.5],[-99,78.5],[-99,92.5],[601,92.5],[601,78.5],[635,78.5]])
 })
}
