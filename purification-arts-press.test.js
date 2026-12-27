import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 purification (504/4, 504/3), KCTK (706/4, 706/3) and drive motors (5002) keep era-identical obstacles',()=>{
 for(const lvl of [5,7,15]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Art school, square restaurant, textile house and print shop are featured and clear',()=>{
 assert.ok(featured.length>=68)
 assert.ok(chapters.length>=46)
 const checks=[
  [64,0,-1.6,-2.9],
  [65,0,-9.5,-2.0],
  [66,0,-2.8,-6.8],
  [67,0,-.4,3.2]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
