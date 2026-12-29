import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes} from './src/geometry.js'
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

test('Active panel lamps retain their side faces and go dark in 2019',()=>{
 const counts=[0,1,2].map(era=>{
  const batch=new Batch()
  controlRoom(batch,era,()=>{})
  const lit=mesh=>mesh.filter((v,i)=>i%20===11&&mesh[i-8]===12&&v>0).length
  assert.equal(lit(batch.sets.sheet),0)
  return lit(batch.sets.box)
 })
 assert.ok(counts[0]>0&&counts[1]>counts[0])
 assert.equal(counts[2],0)
})

test('Panel buttons keep the exposed cap and omit the hidden back',()=>{
 const {panelButton,pipe}=meshes()
 assert.ok(panelButton.length<pipe.length)
 let front=0
 for(let i=0;i<panelButton.length;i+=11){
  const ny=panelButton[i+4]
  assert.ok(ny>=0)
  if(ny===1){
   assert.equal(panelButton[i+1],.5)
   front++
  }
 }
 assert.equal(front,8*3)
})

test('Rectangular gauges share a printed scale of thirteen ticks',()=>{
 const scale=meshes().meterScale
 assert.equal(scale.length,13*6*11)
 for(const era of [0,1,2]){
  const batch=new Batch()
  controlRoom(batch,era,()=>{})
  assert.equal(batch.sets.meterScale.length/20,era===2?132:188)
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

test('Recorder viewer follows the printed pen paths and omits empty slots',()=>{
 for(const era of [0,1,2]){
  const batch=new Batch()
  const strips=controlRoom(batch,era,()=>{})
  assert.equal(strips.length,6)
  assert.equal(strips.filter(Boolean).length,era===2?4:6)
  const sheets=batch.sets.sheet
  // Transform the centre of each stroke back to its position on the curved board.
  const angle=-2.5*Math.PI/16
  for(const [slot,points] of strips.entries()){
   if(!points)continue
   assert.equal(points.length,12)
   const col=slot%3,row=Math.floor(slot/3)
   const strokes=[]
   for(let i=0;i<sheets.length;i+=20){
    if(Math.abs(Math.hypot(...sheets.slice(i,i+3))-.0035)>1e-6)continue
    const dx=sheets[i+12]-13.1,dz=sheets[i+14]-31
    if(Math.abs(dx*Math.cos(angle)+dz*Math.sin(angle)-(6.95-.061))>.0001)continue
    const x=-dx*Math.sin(angle)+dz*Math.cos(angle)-(col-1)*.37+.32*.06
    if(Math.abs(x)<.116&&Math.abs(sheets[i+13]-(1.86-row*.43))<.144)strokes.push(x)
   }
   assert.equal(strokes.length,11)
   strokes.forEach((x,i)=>assert.ok(Math.abs(x-(points[i]+points[i+1])*.16)<.0001))
  }
 }
})
