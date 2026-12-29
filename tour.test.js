import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes,surface} from './src/geometry.js'
import {norm,product,perspective,view,rot} from './src/math.js'
import {partition,visible} from './src/visibility.js'
import {photoSites,detailCrop,albumLayout,motif,stops,nextStop} from './src/comparison.js'
import {instrumentViews} from './src/arrivals.js'
import {keyView,teaView,riverPrintView} from './src/polissya.js'
import {ticketView,projectionView,musicianView} from './src/energetik.js'
import {callView,dutyView,procedureView} from './src/hospital.js'
import {mosaicView,kitView,coachView} from './src/azure.js'
import {places} from './src/prypjat.js'
import {spawn} from './src/walk.js'
import {controlY} from './src/levels.js'
import {featured,named,study} from './src/town-plans.js'
import {homeSpawn,receiverInView,buildHome} from './src/homes.js'
import {getSettings} from './src/optics.js'

test('Packed instance groups enclose all transformed box corners and preserve record offsets',()=>{
 const batch=new Batch()
 for(let j=0;j<200;j++)batch.box((j%30)-15,3,j-100,7,2,3,surface(0x777777),rot(j*.53,j*.12))
 const {groups,data}=partition(batch.sets.box,24)
 const seen=new Set()
 for(const g of groups){
  for(let i=g.start;i<g.start+g.size*20;i+=20){
   seen.add(data[i+14])
   for(const s of [-.5,.5])for(const t of [-.5,.5])for(const u of [-.5,.5])for(let j=0;j<3;j++){
     const x=data[i+12+j]+s*data[i+j]+t*data[i+4+j]+u*data[i+8+j]
     assert.ok(g.min[j]<=x&&g.max[j]>=x)
   }
  }
 }
 assert.equal(seen.size,200)
 const vp=product(perspective(1,1,.1,200),view([0,0,0],norm([0,0,-1])))
 assert.ok(visible({min:[-1,-1,-6],max:[1,1,-5]},vp))
 assert.ok(visible({min:[-1,-1,-2],max:[200,1,2]},vp))
 assert.ok(!visible({min:[-1,-1,1],max:[1,1,20]},vp))
 assert.ok(!visible({min:[6,1,-3],max:[15,4,-1]},vp))
})
test('Render scale remains bounded and added meshes have valid positions and normals',()=>{
 assert.equal(getSettings({scale:4}).scale,1.25)
 assert.equal(getSettings({scale:-1}).scale,.6)
 const g=meshes()
 for(const key of ['pillow','twig','trunk','pennant','gridPaper','dialScale','dialFace','dialRim','meterScale','tornVelvet']){
   const a=g[key]
   assert.equal(a.length%33,0)
   for(let i=0;i<a.length;i+=11){
      assert.ok(a.slice(i,i+3).every(x=>Math.abs(x)<=.500001))
      assert.ok(Math.abs(Math.hypot(...a.slice(i+3,i+6))-1)<1e-5)
   }
 }
})
test('Photographic route covers each motif once and respects the current room',()=>{
 const stamps=new Set()
 let item=motif(spawn())
 assert.equal(item.slug,'galerie')
 for(const p of [places[0],places[1],places[10]])assert.ok(motif(p))
 for(let i=0;i<stops.length;i++){
   stamps.add(item.slug)
   item=nextStop(item,stamps)
 }
 assert.equal(item,undefined)
 assert.equal(stamps.size,30)
 assert.equal(motif({x:7.2,y:controlY,z:38}).slug,'leitwarte')
 assert.equal(motif({x:54.4,y:controlY,z:49.4}),undefined)
 for(const [slug,f] of [['hotelzimmer',4],['station',1],['roentgen',0],['lehrbecken',0]]){
   const stop=stops.find(item=>item.slug===slug),building=named(featured[stop.building])
   const room=study(building,f).rooms.find(r=>r.k===stop.room)
   assert.equal(motif(homeSpawn(building,f,room)),stop)
 }
 const b=named(84141647),m=study(b,3)
 const at=k=>homeSpawn(b,3,m.rooms.find(r=>r.k===k))
 assert.equal(motif(at('flat')).slug,'wohnung')
 assert.equal(motif(at('kitchen')),undefined)
})
test('Television interaction checks sight direction, range and room',()=>{
 const b=named(84141647),c=study(b,3).rooms.filter(r=>r.k==='flat')[1]
 const p={...homeSpawn(b,3,c),yaw:-2.045,pitch:-.4}
 const receivers=buildHome(b.key,3,0).barriers.receivers
 assert.equal(receiverInView(p,receivers)?.room,c)
 assert.equal(receiverInView({...p,yaw:p.yaw+Math.PI},receivers),undefined)
 assert.equal(receiverInView({...p,x:c.r+1},receivers),undefined)
})
test('Album fits all 30 motifs and preserves narrow and wide frames without overlap',()=>{
 for(const n of [1,2,5,15,20,25,30]){
  const images=Array.from({length:n},(_,i)=>({width:320,height:[180,640,320][i%3]}))
  const {cells,width,height}=albumLayout(images)
  assert.equal(cells.length,n)
  for(const [i,c] of cells.entries()){
   assert.ok(c.x>=0&&c.x+320<=width&&c.y+c.rowHeight+42<=height)
   assert.ok(c.width<=320&&c.height<=c.rowHeight)
   assert.ok(Math.abs(c.height/c.width-images[i].height/320)<.01)
   for(const p of cells.slice(0,i))assert.ok(c.x>=p.x+320||c.y>=p.y+p.rowHeight+42)
  }
 }
})

test('Close-ups and room views keep separate album slots',()=>{
 const writer={...instrumentViews.schreiber,y:controlY}
 assert.equal(motif(writer).slug,'schreiber')
 assert.equal(motif({...writer,yaw:writer.yaw+Math.PI}).slug,'leitwarte')
 for(const [index,f,kind,view,id,wide] of [
  [2,4,'hotel',riverPrintView,'flussbild','hotelzimmer'],
  [1,0,'cinema',c=>musicianView(c,'schlagzeug',.5),'schlagzeug','energetik'],
  [6,0,'surgery',procedureView,'behandlung','behandlung'],
  [0,0,'pool',c=>coachView(c,.5),'trainertisch','schwimmbad']
 ]){
  const building=named(featured[index])
  const room=study(building,f).rooms.find(c=>c.k===kind&&(kind!=='hotel'||c.guest===14))
  const spawn=homeSpawn(building,f,room)
  assert.equal(motif({...spawn,...view(room)}).slug,id)
  assert.equal(motif(spawn).slug,wide)
 }
})

test('Loupe crops match the moved viewport and clamp at the source edge',()=>{
 const image={left:-120,top:-240,width:800,height:1200}
 const frame={left:0,top:0,width:400,height:300}
 assert.deepEqual(detailCrop(image,frame,400,600),[60,120,200,150])
 assert.deepEqual(detailCrop({...image,left:-410,top:1},frame,400,600),[200,0,200,150])
})

test('Detail photographs require the correct viewing direction in both layouts',()=>{
 for(const aspect of [.5,1.8]){
  for(const [index,f,kind,view,id] of [
   [2,0,'foyer',keyView,'zimmerschluessel'],
   [1,0,'tickets',c=>ticketView(c,1),'eintritt-2'],
   [6,1,'ward',callView,'ruftaster-1'],
   [0,0,'learner',c=>mosaicView(c,1.26),'abendsonne'],
   [2,0,'cafe',teaView,'samowar'],
   [1,1,'projection',(c,a)=>projectionView(c,'filmtisch',a),'filmtisch'],
   [6,1,'duty',dutyView,'dienstzimmer'],
   [0,0,'pool',kitView,'sporttasche']
  ]){
   const b=named(featured[index]),c=study(b,f).rooms.find(c=>c.k===kind&&(kind!=='ward'||c.ward===6))
   const p={...homeSpawn(b,f,c),...view(c,aspect)}
   assert.equal(motif(p)?.slug,id)
   assert.notEqual(motif({...p,yaw:p.yaw+Math.PI})?.slug,id)
  }
 }
 const phone={...instrumentViews.wandtelefon,y:controlY}
 assert.equal(motif(phone).slug,'wandtelefon')
 assert.equal(motif({...phone,yaw:0}).slug,'leitwarte')
 const book={...instrumentViews.schichtbuch,y:controlY}
 assert.equal(motif(book).slug,'schichtbuch')
 assert.equal(motif({...book,pitch:0}).slug,'leitwarte')
})

test('Every photo appears once in the place filter',()=>{
 assert.deepEqual([...photoSites.values()].flat().sort(),stops.map(s=>s.slug).sort())
})
