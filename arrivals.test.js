import test from 'node:test'
import assert from 'node:assert/strict'
import {arrivalView,homes,blockView,cityView,openingArea} from './src/arrivals.js'
import {files} from './src/fieldbook.js'
import {chapters} from './src/chapters.js'

test('Opening shader keys use numeric zones for the floor, city, roof and yard',()=>{
 for(const [key,slugs] of [
   [[false,0],['','galerie','leitwarte3-1986','korridor-2019']],
   [[false,1],['unterreaktor','pumpensaal-2019','barboter-1986','abluft55','schlotgalerie-1986']],
   [[true,0],['schutzhuelle','schaltanlage','unfallnacht','roter-wald','maschinenhalle-1986','kuehlturm-2019']],
   [[true,2],['dachterrasse','dachterrasse-2019','evakuierung','hotelplatz','wachschicht','notaufnahme']],
   [[false,3],['hotelzimmer','bandprobe','bandprobe-2019','autowerkstatt-1986','schule','krisenstab']]
 ])for(const slug of slugs)assert.deepEqual(openingArea(slug),key,slug)
})

test('Block and city addresses share their lookup with shader warmup',()=>{
 const slugs=new Set([...chapters.map(c=>c.slug),...files.flatMap(f=>f.places.map(([id])=>id))])
 for(const slug of slugs){
   const view=arrivalView(slug),pose=blockView(view)
   if(pose){
     assert.ok(Number.isInteger(pose.plan)&&pose.plan>=0&&pose.plan<18)
     assert.deepEqual(openingArea(slug),[false,1],slug)
     assert.deepEqual(blockView(view.replace(/-1986$/,'')),pose)
   }
   if(!Object.hasOwn(homes,view)&&cityView(view))assert.deepEqual(openingArea(slug),[true,2],slug)
 }
 assert.equal(blockView('constructor'),null)
 assert.equal(cityView('__proto__'),null)
})
