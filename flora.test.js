import {visible,createFrustum} from './src/visibility.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {species,models,grow,kinds,STRIDE,INSTANCE} from './src/flora.js'
import {floraFiles,groupPlants,plantRuns,selectPlantCells,createFlora} from './src/flora-gl.js'
import {Raster} from './src/woodland.js'
import {createGround,shoreField,soilFiles} from './src/ground.js'
import {tiers,ladder,createGovernor} from './src/quality.js'
import {buildCity,houses,inside} from './src/prypjat.js'
import {buildSite} from './src/site.js'
import {Batch,surface} from './src/geometry.js'
import {identity} from './src/math.js'

test('Tree storage grows without changing precision or exposing unused slots',()=>{
 const {flora}=new Batch()
 assert.equal(flora.data.length,0)
 flora.reserve(2)
 for(let i=0;i<65;i++)flora.add('shrub',i+.1,2,3,1,{seed:i})
 assert.equal(flora.count,65)
 const data=flora.data
 assert.equal(data.length,65*INSTANCE)
 for(let i=0;i<65;i++)assert.equal(data[i*INSTANCE],i+.1)
})

test('Forest and grouped trees share world coordinates, yaw and deterministic model selection',()=>{
 const direct=new Batch(),grouped=new Batch(),quarterTurn=[[0,0,-1],[0,1,0],[1,0,0]]
 const material=surface(0x957143)
 for(const kind of Object.keys(kinds)){
   for(const seed of [0,3,17]){
     direct.tree(kind,13,4,28,7,{seed,yaw:Math.PI/2})
     grouped.group(10,3,30,quarterTurn,()=>grouped.tree(kind,2,1,3,7,{seed,yaw:0}))
   }
 }
 assert.deepEqual(grouped.flora.data,direct.flora.data)
 grouped.group(10,3,30,quarterTurn,()=>grouped.box(2,1,3,4,5,6,material,identity))
 direct.box(13,4,28,4,5,6,material,quarterTurn)
 assert.deepEqual(grouped.sets,direct.sets)
})

function each({data},fn){for(let i=0;i<data.length;i+=INSTANCE)fn(data[i+11],data[i],data[i+1],data[i+2],data[i+3]*species[data[i+11]].height)}

test('Every plant model is finite, reaches its stated height and grows the same way twice',()=>{
 models().forEach((m,i)=>{
  for(const mesh of [m.near,m.mid]){
   assert.equal(mesh.length%STRIDE,0)
   assert.ok(mesh.every(Number.isFinite),species[i].name)
  }
  assert.ok(m.mid.length<m.near.length*.75,species[i].name+' needs a lighter mesh for the middle distance')
  if(!species[i].reeds){
   let top=0;for(let k=1;k<m.near.length;k+=STRIDE)top=Math.max(top,m.near[k])
   assert.ok(Math.abs(top-species[i].height)<.01,species[i].name+' '+top)
  }
 })
 assert.deepEqual(grow(species[0]).near,models()[0].near)
 for(const list of Object.values(kinds))for(const k of list)assert.ok(species[k])
})
test('All scanned and baked plant textures are present',()=>{
 for(const [,,name] of [...floraFiles,...soilFiles])assert.ok(existsSync('assets/'+name+'.jpg'),name)
})
test('Long and short shoreline polygons agree at clipped edges, holes and row centres',()=>{
 const outline=[-3,2.5,7,2.5,7,8.5,5,8.5,5,5.5,3,5.5,3,8.5,-3,8.5]
 const dense=[]
 for(let i=0;i<outline.length;i+=2){
   const j=(i+2)%outline.length
   dense.push(outline[i],outline[i+1],(outline[i]+outline[j])/2,(outline[i+1]+outline[j+1])/2)
 }
 const draw=p=>{const r=new Raster(0,0,8,9,1);r.polygon(p,4);return r.data}
 const data=draw(dense)
 assert.deepEqual(data,draw(outline))
 assert.equal(data[2*8],4)
 assert.equal(data[5*8+4],0)
 assert.equal(data[8*8],0)
 const hole=[1,3,2,3,2,5,1,5],frame=[0,0,9,9]
 const field=shoreField([dense,hole],9,frame)
 assert.deepEqual(field,shoreField([outline,hole],9,frame))
 assert.equal(field[3*9+1],-.5)
 assert.equal(field[3*9+2],.5)
})
test('The shore distance is positive over water, negative on land and exact in metres',()=>{
 const f=shoreField([[20,20,80,20,80,80,20,80]],100,[0,0,100,100]),at=(x,z)=>f[z*100+x]
 assert.ok(Math.abs(at(30,50)-10.5)<1e-4)
 assert.ok(Math.abs(at(10,50)+9.5)<1e-4)
 assert.ok(at(50,50)>29&&at(2,2)<-20)
})
for(const era of [0,2])test('Trees keep clear of houses and of the river, phase '+era,()=>{
 const {batch}=buildCity(era),late=era===2,field=shoreField(batch.land.water,600,batch.land.frame),[l,t,w,h]=batch.land.frame
 for(const name of ['box','patch','pipe','tube','sheet','pad']){
  const instances=batch.sets[name]
  assert.ok(instances instanceof Float32Array,name)
  assert.ok(instances.length>0&&instances.length%20===0,name)
 }
 let trees=0,wet=0,indoors=0
 const cells=new Map(),key=(x,z)=>Math.floor(x/60)+','+Math.floor(z/60)
 for(const b of houses)for(let x=b.l-60;x<b.r+60;x+=60)for(let z=b.t-60;z<b.b+60;z+=60){const k=key(x,z);(cells.get(k)||cells.set(k,new Set()).get(k)).add(b)}
 each(batch.flora,(kind,x,y,z,height)=>{
  assert.ok([x,y,z,height].every(Number.isFinite)&&height>0)
  if(kinds.reed.includes(kind))return
  trees++
  const i=Math.floor((x-l)/w*600),j=Math.floor((z-t)/h*600)
  if(i>=0&&j>=0&&i<600&&j<600&&field[j*600+i]>4)wet++
  for(const b of cells.get(key(x,z))||[])if(inside(b,x,z)){indoors++;break}
 })
 assert.equal(wet,0);assert.equal(indoors,0)
 assert.ok(late?trees>120000:trees>40000&&trees<90000,String(trees))
})
test('The plant grounds have woods on the horizon but none on the open yards',()=>{
 const {batch}=buildSite(2);let far=0,yard=0
 each(batch.flora,(kind,x,y,z)=>{if(Math.hypot(x-600,z-150)>1500)far++;if(x>-100&&x<760&&z>-60&&z<60)yard++})
 assert.ok(far>5000,String(far));assert.equal(yard,0)
})
test('Sustained overload during a turn drops detail early, brief stalls do not',()=>{
 const slow=createGovernor(2),steady=createGovernor(2)
 for(let i=0;i<16;i++){
  slow.sample(.055,true)
  steady.sample(i<3?.11:.016,true)
 }
 assert.equal(slow.level,0)
 assert.equal(tiers[ladder[slow.level][0]].reflections,0)
 assert.equal(steady.level,2)
 for(let i=0;i<50;i++)steady.sample(.034,true)
 assert.equal(steady.level,1)
})

test('The governor lowers detail when slow, recovers when fast and never flips back and forth',()=>{
 const run=(g,ms,seconds)=>{let changes=0;for(let t=0;t<seconds;t+=ms/1000)if(g.sample(ms/1000))changes++;return changes}
 const slow=createGovernor(6);run(slow,30,60);assert.equal(slow.level,0)
 const fast=createGovernor(2);run(fast,16.7,60);assert.equal(fast.level,ladder.length-1)
 const mixed=createGovernor(5);let last=mixed.level,ups=0
 for(let i=0;i<12000;i++){mixed.sample(mixed.level>4?.03:.0167);if(mixed.level>last)ups++;last=mixed.level}
 assert.equal(mixed.level,4);assert.ok(ups<=1)
 const paused=createGovernor(6);assert.equal(run(paused,2000,200),0)
 for(const [tier,scale] of ladder)assert.ok(tiers[tier]&&scale>.5&&scale<=1)
})

test('Road and building margins match polygon coverage, including clipped and degenerate lines',()=>{
 for(const cell of [1,2,4])for(const [x,z,u,v,half] of [
   [1,2,9,2,1.5],[7,9,7,1,2.6],[-4,-8,20,16,3],[9,3,2,8,1.3],
   [2.5,2.5,2.5,2.5,3],[3,3,4,9,0],[-4,-1,0,20,1.5],[21,1,21,6,1]
 ]){
   const expected=new Raster(-1,-1,11,11,cell),actual=new Raster(-1,-1,11,11,cell)
   expected.data.fill(4);actual.data.fill(4)
   const len=Math.hypot(u-x,v-z)||1,a=(u-x)/len,b=(v-z)/len
   expected.polygon([x-b*half-a*half,z+a*half-b*half,u-b*half+a*half,v+a*half+b*half,
     u+b*half+a*half,v-a*half+b*half,x+b*half-a*half,z-a*half-b*half],2)
   actual.line(x,z,u,v,half,2)
   assert.deepEqual(actual.data,expected.data)
 }
})

test('Plant cells preserve source order, double precision boundaries and autumn layers',()=>{
 const boxes=species.map(()=>({reach:2}))
 const records=[
  [96,2,4,1,0,.5,1,0,1,1,1,0],
  [96-1e-8,1,3,2,0,.5+1e-9,1,0,1,1,1,1],
  [-1,0,-1,3,0,.51,1,0,1,1,1,0],
  [97,4,5,1,0,.3,1,0,1,1,1,0]
 ]
 const grove={count:records.length,data:new Float64Array(records.flat())}
 const {cells,data,needed}=groupPlants(grove,boxes)
 assert.deepEqual(cells.map(c=>[c.start,c.size]),[[0,1],[1,1],[2,2]])
 assert.deepEqual(data,new Float32Array([2,1,0,3].flatMap(i=>records[i])))
 assert.deepEqual(cells[2].min,[94,1,2])
 assert.deepEqual(cells[2].max,[99,6,7])
 assert.equal(needed[0],1)
 assert.equal(needed[1],1)
 assert.equal(needed[species.length],1)
 assert.equal(needed[species.length+1],0)
})

test('Shore maps survive a date change until the last scene is released',()=>{
 const deleted=[],noop=()=>{}
 let uploads=0
 const gl={getExtension:noop,createVertexArray:noop,createTexture:()=>({}),bindTexture:noop,
  texStorage2D:noop,texStorage3D:noop,texParameteri:noop,activeTexture:noop,
  texSubImage2D:()=>uploads++,deleteTexture:t=>deleted.push(t)}
 const terrain=createGround(gl,noop,{},null)
 const water=[[0,0,160,0,160,180,0,180]],land={water,level:-1}
 const a=terrain.survey(null,land),b=terrain.survey(null,land)
 const shore=a.shore
 assert.equal(uploads,1)
 assert.equal(shore,b.shore)
 assert.equal(a.water,b.water)
 assert.ok(a.water.length>0)
 const higher=terrain.survey(null,{water,level:0})
 assert.notEqual(higher.shore,shore)
 assert.notEqual(higher.water[0].min[1],b.water[0].min[1])
 const other=terrain.survey(null,{water:water.slice(),level:-1})
 assert.notEqual(other.shore,shore)
 terrain.release(a)
 terrain.release(a)
 assert.deepEqual(deleted,[])
 assert.equal(b.shore,shore)
 terrain.release(b)
 assert.equal(deleted.length,1)
 assert.equal(deleted[0],shore)
 const next=terrain.survey(null,land)
 assert.notEqual(next.shore,shore)
 assert.equal(uploads,4)
 for(const item of [next,higher,other])terrain.release(item)
 assert.equal(new Set(deleted).size,4)
})

test('Plant meshes retain complete triangles and share card edges at both distances',()=>{
 for(const model of models())for(const key of ['near','mid']){
   const n=model[key].length/STRIDE,indices=model[key+'Indices']
   assert.equal(indices.length%3,0)
   assert.ok(indices.every(i=>i<n))
   assert.ok(n<indices.length)
   const base=model[key+'Wood']
   assert.deepEqual([...indices.slice(-12)].map(i=>i-(n-6)),[0,1,3,0,3,2,2,3,5,2,5,4])
   assert.equal((n-base)%6,0)
 }
})

test('Foliage and bark leave each other’s preview levels intact until both layers arrive',async()=>{
 const noop=()=>{},levels=new Map(),built=[]
 let bound,closed=0
 const gl={getExtension:noop,createVertexArray:noop,bindVertexArray:noop,createBuffer:noop,
   enableVertexAttribArray:noop,vertexAttribDivisor:noop,texStorage3D:noop,activeTexture:noop,
   createTexture:()=>({}),bindTexture:(target,texture)=>{bound=texture},
   TEXTURE_BASE_LEVEL:1,texParameteri:(target,key,value)=>{if(key===1)levels.set(bound,value)},
   texSubImage3D:noop,generateMipmap:()=>built.push(bound)}
 const {tex,load}=createFlora(gl,noop,{})
 const picture=async()=>({width:256,close:()=>closed++})
 await load(picture,2)
 assert.equal(levels.size,4)
 built.length=0
 const leaves=floraFiles.filter(([key])=>key==='leaves'||key==='detail')
 const bark=floraFiles.filter(file=>!leaves.includes(file))
 await load(picture,0,2,false,leaves)
 assert.deepEqual(built,[tex.leaves,tex.detail])
 assert.equal(levels.get(tex.barks),2)
 assert.equal(levels.get(tex.barkNormals),2)
 await assert.rejects(load(async()=>{throw Error('broken texture')},0,1,false,bark),/broken texture/)
 assert.equal(levels.get(tex.barks),2)
 await load(picture,0,2,false,bark)
 assert.equal(built.length,4)
 assert.ok([...levels.values()].every(level=>level===0))
 assert.equal(closed,2*floraFiles.length)
})

test('Neighbourhood culling preserves plant cell visibility and order across views',()=>{
 const grove=new Batch().flora
 for(let i=-22;i<22;i++)for(let j=-19;j<19;j++)grove.add('shrub',i*96,Math.sin(i),j*96,2,{seed:7})
 const {cells}=groupPlants(grove,species.map(()=>({reach:4})))
 const runs=plantRuns(cells)
 assert.ok(runs.length<cells.length/10)
 for(let j=0;j<36;j++){
  const vp=new Float64Array(16)
  vp[0]=Math.cos(j);vp[8]=Math.sin(j);vp[5]=0;vp[10]=0;vp[15]=200
  const direct=cells.filter(c=>visible(c,vp))
  const kept=runs.filter(r=>visible(r,vp)).flatMap(r=>cells.slice(r.start,r.end)).filter(c=>visible(c,vp))
  assert.deepEqual(kept,direct)
 }
})

test('Packed tree spans preserve distant, near and shadow instance order',()=>{
 const grove=new Batch().flora
 for(let x=-25;x<25;x++)for(let z=-20;z<20;z++)for(let k=0;k<1+(x&3);k++)
  grove.add('shrub',x*96+k,0,z*96,2,{seed:7})
 const {cells}=groupPlants(grove,species.map(()=>({reach:4})))
 const g={cells,runs:plantRuns(cells)},prepare=createFrustum()
 const expand=list=>list.flatMap(c=>Array.from({length:c.size},(_,i)=>c.start+i))
 let merged=false
 for(let j=0;j<24;j++){
  const vp=new Float64Array(16),eye=[j*47-480,4,-270]
  vp[0]=Math.cos(j);vp[8]=Math.sin(j);vp[15]=1240
  for(const [limit,range] of [[-1,null],[200,null],[120,150],[230,40]]){
   const near=[],far=[]
   for(const c of cells){
    const dist=Math.hypot(...[0,2].map(i=>Math.max(c.min[i]-eye[i],0,eye[i]-c.max[i])))
    if((!range||dist<=range)&&visible(c,vp))(dist>limit?far:near).push(c)
   }
   const selected=selectPlantCells(g,prepare(vp),eye,limit,range)
   assert.deepEqual(selected.near,near)
   assert.deepEqual(expand(selected.far),expand(far))
   if(selected.far.length<far.length)merged=true
  }
 }
 assert.ok(merged)
})
