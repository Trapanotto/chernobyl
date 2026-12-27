import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 deaerators (617/4, 617/3), relief valves (702/2) and АКРБ (302/3) keep era-identical obstacles',()=>{
 for(const lvl of [3,6,7]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Steam laundry, Okean fish store, hardware and florist are featured and clear',()=>{
 assert.ok(featured.length>=60)
 assert.ok(chapters.length>=42)
 const checks=[
  [56,0,1.2,11.6],
  [57,0,-7.35,9.2],
  [58,0,-.6,-3.4],
  [59,0,-.3,-3.1]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
