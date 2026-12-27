import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock,blockWall} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured,study} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 vent ducts (805/4, 805/3), electrical workshop (220/2) and telemetry (1006/8) keep era-identical obstacles and clear sightlines',()=>{
 const views=[
  [8,-15.2,-29.4,1.38],
  [2,16.2,9.8,-.38],
  [10,24.5,-19.2,-.42]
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

test('Building depot, city archive, shoe store and Rubin jewelry keep invariants, finite transforms and clear sightlines',()=>{
 assert.ok(featured.length>=76)
 assert.ok(chapters.length>=50)
 const checks=[
  [72,0,-3.0,-4.2,2.35],
  [73,0,0,7.6,.18],
  [74,0,-7.6,.74,1.62],
  [75,0,0,-4.4,3.08]
 ]
 for(const [fi,f,x,z,yaw] of checks){
  const b=named(featured[fi]),r0=study(b,f).rooms[0]
  assert.ok(x>r0.l+.4&&x<r0.r-.4&&z>r0.t+.4&&z<r0.b-.4,'Spawn outside room 0 for '+fi)
  const r0e0=buildHome(b.key,f,0),r0e1=buildHome(b.key,f,1),r0e2=buildHome(b.key,f,2)
  assert.deepEqual(r0e0.barriers.obstacles,r0e1.barriers.obstacles,'Obstacles differ 0 vs 1 for '+fi)
  assert.deepEqual(r0e0.barriers.obstacles,r0e2.barriers.obstacles,'Obstacles differ 0 vs 2 for '+fi)
  assert.ok(!homeBlocked(r0e0.barriers,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi)
  for(const dist of [.6,1.2,1.5]){
   const px=x+Math.sin(yaw)*dist,pz=z-Math.cos(yaw)*dist
   assert.ok(!homeBlocked(r0e0.barriers,px,pz,[],{floor:f,x:px,z:pz}),'Sightline blocked at '+dist+'m for '+fi)
  }
  for(const arr of Object.values(r0e0.batch.sets))assert.ok(arr.length%20===0&&arr.every(Number.isFinite),'Non-finite batch in '+fi)
 }
})
