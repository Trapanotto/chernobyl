import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 drainage (105/2), workshop (412) and filter gallery (2016/2) keep era-identical obstacles',()=>{
 for(const lvl of [1,4,12]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Civil defense depot, heating substation, tea room and Melodija are featured and clear',()=>{
 assert.ok(featured.length>=72)
 assert.ok(chapters.length>=48)
 const checks=[
  [68,0,-16.8,-10.8],
  [69,0,-7.2,.2],
  [70,0,-2.7,4.6],
  [71,0,-3.0,10.2]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
