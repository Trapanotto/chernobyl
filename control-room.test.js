import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch} from './src/geometry.js'
import {controlRoom} from './src/control-room.js'

for(const era of [0,1,2])test('Nine control desk key fields face upwards in era '+era,()=>{
 const batch=new Batch()
 controlRoom(batch,era,()=>{})
 const boxes=batch.sets.box
 let panels=0
 for(let i=0;i<boxes.length;i+=20){
   const width=Math.hypot(...boxes.slice(i,i+3)),height=Math.hypot(...boxes.slice(i+4,i+7))
   if(Math.abs(width-.91)>1e-6||Math.abs(height-.56)>1e-6)continue
   panels++
   assert.ok(boxes[i+9]>.047,'Keys must point up from the sloping panel')
 }
 assert.equal(panels,9)
 assert.equal((batch.sets.mug?.length??0)/20,era===2?0:3)
})

test('Control room retains all 62 plotted grids with flat ink traces',()=>{
 const batch=new Batch()
 controlRoom(batch,0,()=>{})
 assert.equal(batch.sets.gridPaper.length/20,62)
 let strokes=0
 const sheets=batch.sets.sheet
 for(let i=0;i<sheets.length;i+=20){
  if(Math.abs(Math.hypot(...sheets.slice(i,i+3))-.0035)<1e-7)strokes++
 }
 assert.equal(strokes,62*11)
})
