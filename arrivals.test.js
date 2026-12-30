import test from 'node:test'
import assert from 'node:assert/strict'
import {hallViews,blockViews,cityViews,yardViews} from './tools/start-views.mjs'
import {arrivalView,homes,instrumentViews,isDirectoryView,blockView,cityView,openingArea} from './src/arrivals.js'
import {files} from './src/fieldbook.js'
import {chapters,arrivalEra,recordDestination} from './src/chapters.js'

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

test('All 206 directory links reopen at their selected viewpoint and date',()=>{
 const ids=[...Object.keys(homes),...Object.keys(instrumentViews)].filter(isDirectoryView)
 assert.equal(ids.length,206)
 for(const id of ids)for(const era of [0,1,2]){
  const {slug,at}=recordDestination(id,era)
  assert.equal(at,era)
  assert.equal(arrivalEra(slug),era,slug)
  assert.equal(arrivalView(slug),id)
  assert.deepEqual(openingArea(slug),openingArea(id))
 }
 assert.equal(arrivalView('maschinenhalle-1986'),'maschinenhalle-1986')
 assert.equal(arrivalView('autowerkstatt-1986'),'autowerkstatt')
})

test('River excursion and musician views retain the chosen date on reload',()=>{
 for(const id of ['eintritt-1','eintritt-2','eintritt-3','lehrbecken','fliesenbild','abendsonne','samowar','restaurant','sporttasche','rettungsring','filmtisch','projektor','flussbild','reisewecker','zimmerschluessel','gaestebuch','hotelfernseher','bootsblick','buehnenorgel','schlagzeug','bandprobe'])for(const at of [0,1,2]){
  const {slug}=recordDestination(id,at)
  assert.equal(arrivalView(slug),id)
  assert.equal(arrivalEra(slug),at)
 }
})

test('Early mobile geometry matches every chapter, instrument and fieldbook destination',()=>{
 const links=new Set(['',...Object.keys(instrumentViews),...chapters.map(c=>c.slug),
   ...files.flatMap(f=>f.places.map(([id])=>id))])
 for(const slug of links){
   const [outside,zone]=openingArea(slug)
   const base=slug.replace(/-(1986|2019)$/,'')
   assert.equal(hallViews.includes(base),!outside&&zone===0,slug)
   assert.equal(blockViews.includes(base),zone===1,slug)
 }
})

test('Prebuilt city views match the opening zone and era across dates',()=>{
 assert.equal(cityViews.zentrum,0)
 assert.equal(cityViews['zentrum-2019'],2)
 assert.equal(cityViews['zentrum-1986'],undefined)
 for(const [slug,era] of Object.entries(cityViews)){
  assert.equal(era,arrivalEra(slug))
  assert.equal(openingArea(slug)[1],2)
 }
})

test('Early yard starts use exact dated routes and exclude saved positions',()=>{
 assert.equal(yardViews.schutzhuelle,2)
 assert.equal(yardViews.unfallnacht,1)
 assert.equal(yardViews.ruine,1)
 assert.equal(yardViews[''],undefined)
 for(const [slug,era] of Object.entries(yardViews)){
  assert.equal(arrivalEra(slug),era)
  assert.deepEqual(openingArea(slug),[true,0])
  assert.ok(!Object.hasOwn(cityViews,slug))
 }
})
