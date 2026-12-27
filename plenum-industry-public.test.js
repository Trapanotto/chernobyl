import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock,blockWall} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured,study} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 air heaters (2001/4, 2001/2), feedwater post (609/2) and decon shop (819/2) keep invariants and clear sightlines',()=>{
 const views=[
  [11,-15.2,-29.4,1.38],
  [6,22.4,0,Math.PI/2],
  [8,22.8,-8.2,1.45]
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

test('Guest house, loco workshop, precast plant and water rescue keep invariants, finite transforms and clear sightlines',()=>{
 assert.ok(featured.length>=80)
 assert.ok(chapters.length>=52)
 const checks=[
  [76,0,6,0,3.0,Math.PI],
  [77,0,0,-3.0,-3.4,2.45],
  [78,0,0,-3.0,-4.0,2.35],
  [79,0,0,-2.6,5.8,-.42]
 ]
 for(const [fi,f,ri,x,z,yaw] of checks){
  const b=named(featured[fi]),r=study(b,f).rooms[ri]
  assert.ok(x>r.l+.4&&x<r.r-.4&&z>r.t+.4&&z<r.b-.4,'Spawn outside room '+ri+' for '+fi)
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
