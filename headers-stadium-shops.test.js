import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock} from './src/block.js'
import {buildWorld,doors} from './src/world.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {chapters} from './src/chapters.js'
import {controlY} from './src/levels.js'
import {blocked} from './src/walk.js'

test('Block 4 РГК header halls (404/4, 404/3) and exhaust blower hall 5004 keep era-identical obstacles',()=>{
 for(const lvl of [4,15]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Unit 3 control room БЩУ-3 spawn stays clear across all 3 eras',()=>{
 const p={x:104,z:43.2,y:controlY,yaw:0,pitch:-.04}
 for(const era of [0,1,2]){
  const {barriers}=buildWorld(era)
  assert.ok(!blocked(p,p.x,p.z,barriers,doors.map(()=>1)),'БЩУ-3 blocked in era '+era)
 }
})

test('Stadium grandstand, appliances store, dental clinic and milk bar are featured and clear',()=>{
 assert.ok(featured.length>=52)
 assert.ok(chapters.length>=38)
 const checks=[
  [48,0,-33.0,4.2],
  [48,1,-1.5,5.8],
  [49,0,-2.0,15.8],
  [50,0,-21.07,5.65],
  [51,0,-1.2,-3.4]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
