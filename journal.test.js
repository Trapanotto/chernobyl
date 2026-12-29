import test from 'node:test'
import assert from 'node:assert/strict'
import {createJournal,encodeSpot,decodeSpot,spotLink} from './src/journal.js'
import {assign,keyMap,gamepad} from './src/controller.js'
import {houses} from './src/prypjat.js'
import {study} from './src/town-plans.js'
import {levels,roomAt} from './src/blueprints.js'
import {spawn} from './src/walk.js'

const start=encodeSpot(spawn(),1,false)
test('Links preserve rooms on the top floor of every building',()=>{
 for(const b of houses){
   const floor=b.n-1,{x,z}=study(b,floor).rooms[0]
   const spot=decodeSpot(encodeSpot({...spawn(),house:b.key,floor,x,z},2,true))
   assert.equal(spot.p.house,b.key)
   assert.equal(spot.p.floor,floor)
   assert.equal(spot.era,2)
   assert.equal(spot.day,true)
 }
})
test('Every accessible reactor floor can be linked',()=>{
 for(const [plan,level] of levels.entries()){
   const cell=level.cells.find(({x,z})=>roomAt({plan,x,z}))
   if(!cell)continue
   const {x,z}=cell
   assert.equal(decodeSpot(encodeSpot({...spawn(),plan,x,z},0,true)).p.plan,plan)
 }
})
test('Links omit private parameters, preserve flight and reject malformed poses',()=>{
 const value=encodeSpot({...spawn(),site:true,city:true,fly:true,y:90,speedMode:2},1,true)
 assert.equal(decodeSpot(value).p.speedMode,2)
 assert.equal(decodeSpot(value).p.fly,true)
 assert.equal(spotLink(value,'https://example.org/a/?lab#abc'),'https://example.org/a/#ort='+value)
 assert.ok(spotLink(start,'file:///private/a.html').startsWith('https://trapanotto.github.io/chernobyl/#ort='))
 for(const v of [null,'',start+',1',start.replace('r','X'),start.replace('r,0','h,999999999999'),start.replace('5.78','NaN'),start.replace('5.78','999999')])assert.equal(decodeSpot(v),null)
})
test('Journal saves signed door states, deduplicates and rejects corrupt entries',()=>{
 let data='{'
 const storage={getItem:()=>data,setItem:(_,v)=>{data=v}}
 const book=createJournal(storage)
 book.doors.set('house0-0',[-1,0,1])
 book.visited.add(houses[0].id)
 book.last={name:'Here',value:start}
 book.add('Here',start);book.add('New',start)
 book.add('Pin',encodeSpot({...spawn(),city:true},0,true),true)
 const saved=createJournal(storage)
 assert.deepEqual(saved.last,book.last)
 assert.deepEqual(saved.doors,book.doors)
 assert.deepEqual(saved.visited,book.visited)
 assert.equal(saved.saved.length,2)
 assert.equal(saved.saved[1].name,'New')
 assert.equal(saved.markers().length,1)
 data='{"last":{},"saved":[null,1],"visited":[-1]}'
 assert.equal(createJournal(storage).last,null)
 assert.deepEqual(createJournal(storage).saved,[])
})
test('Disabled storage leaves session favourites usable',()=>{
 const book=createJournal({getItem(){throw Error()},setItem(){throw Error()}})
 assert.ok(book.add('Here',start))
 assert.equal(book.available,false)
 assert.equal(book.saved.length,1)
})
test('Key swaps and free assignments survive restart without collisions',()=>{
 const map=keyMap()
 assert.ok(assign(map,'KeyW','KeyA'))
 assert.equal(map.get('KeyW'),'KeyA')
 assert.ok(assign(map,'KeyW','Digit7'))
 assert.equal(map.has('KeyA'),false)
 assert.equal(assign(map,'KeyE','Escape'),false)
 assert.deepEqual(keyMap(Object.fromEntries([...map].map(([k,v])=>[v,k]))),map)
 assert.deepEqual(keyMap({KeyW:'KeyA'}),keyMap())
})
test('Gamepad dead zone, edge detection and modal pause',()=>{
 const read=gamepad(),pad={mapping:'standard',axes:[.12,-1,0,0],buttons:[{pressed:true}]}
 assert.equal(read(pad,true).jump,true)
 assert.equal(read(pad,true).jump,false)
 assert.equal(read(pad,false),null)
 assert.equal(read(pad,true).move[0],0)
 assert.ok(read(pad,true).move[1]>.99)
 assert.equal(read(null,true),null)
})

test('Tour visits persist independently of building visits and discard stale entries',()=>{
 let data=JSON.stringify({tourVisits:['plantisch','removed','plantisch',null]})
 const storage={getItem:()=>data,setItem:(_,v)=>{data=v}}
 const stops=[{id:'plantisch'},{id:'filmtisch'}]
 const book=createJournal(storage,stops)
 assert.deepEqual([...book.tourVisits],['plantisch'])
 assert.equal(book.visited.size,0)
 book.tourVisits.add('filmtisch')
 book.save()
 assert.equal(createJournal(storage,stops).tourVisits.size,2)
 book.tourVisits.clear()
 book.save()
 assert.equal(createJournal(storage,stops).tourVisits.size,0)
})
