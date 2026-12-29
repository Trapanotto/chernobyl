import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,searchChapters} from './src/chapters.js'
import {searchBlock} from './src/atlas.js'
import {accessible,count,levels,roomAt,visit} from './src/blueprints.js'
import {roomSearch,searchHouses} from './src/house-map.js'
import {named,where} from './src/town-plans.js'
import {homeSpawn} from './src/homes.js'
import {houses} from './src/prypjat.js'

test('Station search preserves room numbers and matches all words regardless of order',()=>{
 assert.deepEqual(searchChapters('  '),chapters)
 assert.deepEqual(searchChapters('interaktiv').map(c=>c.slug),['plantisch','schichtbuch','hotelfernseher','reisewecker','lichtbruecke','filmtisch','leuchtkasten','dienstzimmer','trainingsuhr','sporttasche'])
 assert.deepEqual(searchChapters('interaktiv roentgen').map(c=>c.slug),['leuchtkasten'])
 assert.deepEqual(searchChapters('012/6').map(c=>c.id),['barboter-1986'])
 for(const query of ['2019 Möbelhaus',' MOEBELHAUS   2019 ','MOBELHAUS 2019','2019 Konzertflügel']){
  assert.deepEqual(searchChapters(query).map(c=>c.id),['moebelhaus-2019'])
 }
 assert.deepEqual(searchChapters('012/6 2019'),[])
})

test('Building search combines the catalogue number and name and preserves featured order',()=>{
 const all=searchHouses('')
 assert.equal(all.length,houses.length)
 assert.equal(new Set(all).size,houses.length)
 assert.deepEqual(searchHouses('Mebli 312').map(b=>b.key),[311])
 assert.deepEqual(searchHouses('cafe'),searchHouses('café'))
 assert.ok(searchHouses('cafe').length>0)
})

test('Cross-floor search resolves numbered rooms and special names to the matching HUD label',()=>{
 for(const [id,query,floor,name] of [
   [357266685,'301',3,'Gästezimmer 301'],
   [84141252,'Krisenstab',2,'Krisenstab'],
   [84141390,'panoramawohnung',15,'Panoramawohnung (15. OG)']
 ]){
   const b=named(id),search=roomSearch(b),results=search(query)
   assert.equal(results.length,1,query)
   const match=results[0]
   assert.equal(match.floor,floor)
   assert.equal(match.name,name)
   assert.ok(where(homeSpawn(b,match.floor,match.room)).endsWith(name))
   assert.deepEqual(search('unbekannter Raum'),[])
 }
})

test('Block search covers each walkable room once and resolves the correct floor',()=>{
 const all=searchBlock('')
 assert.equal(all.length,count)
 assert.equal(new Set(all.map(r=>r.cell)).size,count)
 for(const {plan,cell} of all){
   assert.ok(accessible(cell))
   assert.equal(roomAt(visit(plan,cell.idx)),cell)
 }
 for(const [query,id,h] of [['012/6','012/6',0],['Pumpen Nord 12,5','402/4',12.5],['305/2','305/2',9]]){
   const results=searchBlock(query)
   assert.equal(results.length,1,query)
   assert.equal(results[0].cell.id,id)
   assert.equal(levels[results[0].plan].h,h)
 }
})
