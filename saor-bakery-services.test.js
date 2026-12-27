import test from 'node:test'
import assert from 'node:assert/strict'
import {buildBlock} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {chapters} from './src/chapters.js'

test('Unit 4 САОР (018/2), crane-drive (1004/2) and 6 kV switchgear (1313/8) keep era-identical obstacles',()=>{
 for(const lvl of [0,10,13]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Bread factory, service house Pobut, physiotherapy and Berjoska are featured and clear',()=>{
 assert.ok(featured.length>=56)
 assert.ok(chapters.length>=40)
 const checks=[
  [52,0,7.2,17.6],
  [53,0,2.8,10.6],
  [54,0,-20.25,5.95],
  [55,0,-1.8,-3.2]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
