import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildBlock,blockWall} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured,study} from './src/town-plans.js'
import {chapters} from './src/chapters.js'
import {fieldbook,files} from './src/fieldbook.js'

test('Unit 4 sanitary lock (815/4), south flux hall (304/3) and crane shop (1007/4) keep invariants and clear sightlines',()=>{
 const views=[
  [8,22.4,14.0,Math.PI/2],
  [3,-9.5,15.2,1.19],
  [10,24.5,17.5,0]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('Stationery, boiler house, cold storage and blood pavilion keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [80,0,2.1,-6.8,2.85],
  [81,0,-3.0,-5.4,3.85],
  [82,0,-2.7,6.2,-.22],
  [83,0,0,-1.25,Math.PI]
 ]
 for(const [fi,f,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[0]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room 0 for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})

test('Global integrity audit: 104 unique featured buildings, 75 unique chapters, no opaque showcase glass',()=>{
 assert.equal(featured.length,104)
 const fIds=new Set(featured)
 assert.equal(fIds.size,104,'Duplicate featured ID')
 for(const id of featured){
  const b=named(id)
  assert.ok(b,'Missing featured building '+id)
  assert.ok(!/^(Nebengebäude|Wohnhaus) · \d+$/.test(b.title),'Fallback title on featured building '+id+': '+b.title)
 }
 assert.equal(chapters.length,75)
 const cIds=new Set()
 for(const c of chapters){
  assert.ok(!cIds.has(c.id),'Duplicate chapter '+c.id)
  cIds.add(c.id)
  assert.ok([0,1,2].includes(c.era),c.id)
 }
 // Verify modern showcase interior modules never emit opaque surface group 33 (which blocks vitrines).
 const modules=[
  'src/laundry-lenina.js',
  'src/cafes-warehouses.js',
  'src/arts-press.js',
  'src/civic-shops.js',
  'src/workshops-retail.js',
  'src/industry-public.js',
  'src/everyday-services.js',
  'src/civic-annexes.js',
  'src/commerce-sport.js',
  'src/passages-plants.js',
  'src/milestone-civic.js',
  'src/civic-courts.js'
 ]
 for(const m of modules){
  const src=readFileSync(m,'utf8')
  assert.ok(!/,\s*33\s*[,)]/.test(src),'Opaque surface group 33 found in '+m)
 }
 assert.equal(typeof fieldbook,'function')
 assert.equal(files.length,17)
 for(const tab of files){
  assert.ok(tab.title&&tab.places.length>0&&tab.links.length>0,'Incomplete fieldbook tab: '+tab.title)
 }
})

test('Unit 4 south supply (915/3), exhaust (5001) and shift control (431) keep invariants and clear sightlines',()=>{
 const views=[
  [9,-15.2,29.4,1.76],
  [15,58.2,33.5,-1.42],
  [4,25.8,-17.6,.12]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('Supply base, dry cleaner, repair shop and water works keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [84,0,-3.0,-7.2,3.32],
  [85,0,0,3.2,.25],
  [86,0,-3.0,3.6,-.45],
  [87,0,-2.3,3.8,-.18]
 ]
 for(const [fi,f,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[0]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room 0 for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})

test('Unit 4 valve workshop (246/4), auxiliary control (612/4) and aerosol filter (4003/2) keep invariants and clear sightlines',()=>{
 const views=[
  [2,22.4,-30.0,Math.PI/2],
  [6,22.4,-15.0,Math.PI/2],
  [14,52.4,-15.0,-Math.PI/2]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('City library, rose house, rowing hall and trafo station keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [88,0,-.4,-5.6,3.25],
  [89,0,0,-4.8,3.08],
  [90,0,0,1.8,.35],
  [91,0,-3.2,0,1.45]
 ]
 for(const [fi,f,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[0]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room 0 for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})

test('Unit 4 switchgear (2002/4), exhaust drive (4002/2) and bubbler gallery (106/6) keep invariants and clear sightlines',()=>{
 const views=[
  [11,25.0,-19.2,-.38],
  [14,52.4,-5.0,-Math.PI/2],
  [1,-16.4,3.0,1.15]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('Shopping passage, palm house, savings bank and steel plant keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [92,0,0,10.8,-1.8,-1.78],
  [93,0,0,0,3.8,.18],
  [94,0,1,1.6,0,1.57],
  [95,0,0,-3.0,-7.8,2.45]
 ]
 for(const [fi,f,ri,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[ri]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room '+ri+' for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})

test('Unit 4 exhaust scrubber (014/2), cooling pumps (211/2) and roof monitoring (1312/2) keep invariants and clear sightlines',()=>{
 const views=[
  [0,16.0,23.5,-.42],
  [2,16.2,28.0,-1.05],
  [13,10.0,21.4,0]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('Electronics plant, pipe combine, river dorm and Sputnik bureau keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [96,0,0,-3.0,-7.2,2.42],
  [97,0,0,-3.0,2.2,1.12],
  [98,0,6,-8.4,2.2,.22],
  [99,0,1,-16.8,-1.8,2.92]
 ]
 for(const [fi,f,ri,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[ri]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room '+ri+' for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})

test('Unit 4 cable room (502/6), reagent tanks (2008/1) and stack gallery (6004) keep invariants and clear sightlines',()=>{
 const views=[
  [5,-22.6,-13.5,-1.18],
  [12,43.4,-21.0,Math.PI/2],
  [16,39.5,-15.0,-.42]
 ]
 for(const [lvl,x,z,yaw] of views){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
  assert.ok(!blockWall(b0,x,z,[]),'Spawn blocked on level '+lvl)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!blockWall(b0,px,pz,[]),'Sightline blocked at '+dist+'m on level '+lvl)
  }
 }
})

test('Diagnostics wing, youth club, court and construction HQ keep invariants, finite transforms and clear sightlines',()=>{
 const checks=[
  [100,0,9,0,-6.2,3.0],
  [101,0,0,-3.0,-4.2,-2.25],
  [102,0,2,-11.69,-1.15,Math.PI],
  [103,0,5,0,-11.2,2.96]
 ]
 for(const [fi,f,ri,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[ri]
  assert.ok(x>r.l+.3&&x<r.r-.3&&z>r.t+.3&&z<r.b-.3,'Spawn outside room '+ri+' for '+fi)
  const e0=buildHome(b.key,f,0),e1=buildHome(b.key,f,1),e2=buildHome(b.key,f,2)
  assert.deepEqual(e0.barriers.obstacles,e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(e0.barriers.obstacles,e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})
