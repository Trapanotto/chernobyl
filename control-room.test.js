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
 const cups=batch.sets.mug||[]
 assert.equal(cups.length/20,era===2?0:3)
 for(let i=0;i<cups.length;i+=20){
  const tipped=era===1&&i===20
  assert.ok(Math.abs(cups[i+5]-(tipped?0:.085))<1e-6)
  assert.ok(Math.abs(cups[i+13]-(tipped?.831:.838))<1e-6)
 }
})

test('Control room retains all 62 plotted grids with flat ink traces',()=>{
 const batch=new Batch()
 controlRoom(batch,0,()=>{})
 assert.equal(batch.sets.gridPaper.length/20,62)
 let strokes=0,deskStrokes=0
 const sheets=batch.sets.sheet
 for(let i=0;i<sheets.length;i+=20){
  const width=Math.hypot(...sheets.slice(i,i+3))
  if(Math.abs(width-.0035)<1e-7)strokes++
  if(Math.abs(width-.0024)<1e-7){
   deskStrokes++
   assert.ok(sheets[i+9]>0,'Ink faces up on the two desk charts')
  }
 }
 assert.equal(strokes,62*11)
 assert.equal(deskStrokes,2*16)
})
