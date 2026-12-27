import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,searchChapters} from './src/chapters.js'
import {searchHouses} from './src/house-map.js'
import {houses} from './src/prypjat.js'

test('Station search preserves room numbers and matches all words regardless of order',()=>{
 assert.deepEqual(searchChapters('  '),chapters)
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
