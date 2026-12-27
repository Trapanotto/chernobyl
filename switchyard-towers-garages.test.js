import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSite} from './src/site.js'
import {buildBlock} from './src/block.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {named,featured} from './src/town-plans.js'
import {fujiyamaIds} from './src/towers-garages.js'
import {chapters} from './src/chapters.js'

test('Switchyard 330/750 kV portal upgrades keep spawn clear and era invariants intact',()=>{
 const s0=buildSite(0),s2=buildSite(2)
 assert.ok(!s0.barriers.blocked({x:18,z:498},18,498))
 assert.ok(!s2.barriers.blocked({x:18,z:498},18,498))
 assert.ok(Object.keys(s0.batch.sets).length>0)
})

test('Block 4 Filter Station 7001 (+67 m) and Flux Hall 304/4 (+9 m) preserve era-identical obstacles',()=>{
 for(const lvl of [17,3]){
  const b0=buildBlock(lvl,0).barriers,b1=buildBlock(lvl,1).barriers,b2=buildBlock(lvl,2).barriers
  assert.deepEqual(b0.obstacles,b1.obstacles,'Level '+lvl+' obstacles differ 0 vs 1')
  assert.deepEqual(b0.obstacles,b2.obstacles,'Level '+lvl+' obstacles differ 0 vs 2')
 }
})

test('Fujiyama towers, Großgewächshaus and Garagenkooperative Energetik are featured and clear',()=>{
 assert.ok(featured.length>=48)
 assert.ok(chapters.length>=36)
 for(const id of fujiyamaIds){
  const b=named(id)
  assert.ok(b,'Missing Fujiyama '+id)
  assert.ok(b.title.includes('Fujiyama'),'Title missing Fujiyama for '+id)
 }
 const checks=[
  [45,0,3.6,.4],
  [45,15,-10.65,-4.1],
  [46,0,0,0],
  [47,0,-47.5,-47.6]
 ]
 for(const [fi,f,x,z] of checks){
  const b=named(featured[fi])
  const h0=buildHome(b.key,f,0).barriers,h1=buildHome(b.key,f,1).barriers,h2=buildHome(b.key,f,2).barriers
  assert.deepEqual(h0.obstacles,h1.obstacles,'Obstacles differ 0 vs 1 for '+fi+'/'+f)
  assert.deepEqual(h0.obstacles,h2.obstacles,'Obstacles differ 0 vs 2 for '+fi+'/'+f)
  assert.ok(!homeBlocked(h0,x,z,[],{floor:f,x,z}),'Spawn blocked for '+fi+'/'+f)
 }
})
