// Optional browser regression for switching floors during door movement.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {searchHouses} from '../src/house-map.js'
import {evacuation} from '../src/prypjat.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:800,height:520}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.goto(new URL('../dist/Block-04-Kompakt.html?lab&desktop#unterreaktor',import.meta.url).href)
 await page.waitForSelector('#hud',{timeout:90000})
 await page.evaluate(()=>{
   const shaders=Object.keys(lab.renderer.programs)
   if(!shaders.includes('material01')||shaders.some(k=>/^material0(true|false)/.test(k))){
     throw Error('Falsche Startshader für den Unterreaktor')
   }
   const draw=lab.renderer.doors
   lab.renderer.doors=(batch,settled,...rest)=>{
     lab.settled=settled
     const count=Object.values(batch.sets).reduce((n,values)=>n+values.length/20,0)
     if(settled)lab.allDoors=count
     else lab.movingLeaves=count
     return draw(batch,settled,...rest)
   }
 })
 async function checkDoor(label){
   await page.evaluate(()=>Object.assign(lab.player(),{x:3,z:-15.5,yaw:0,pitch:0}))
   await page.waitForSelector('#use')
   await page.waitForFunction(label=>document.querySelector('#use span').textContent===label,label,{timeout:5000})
 }
 const revisit=()=>page.evaluate(()=>{
   lab.arrival('korium')
   lab.arrival('unterreaktor')
 })
 await checkDoor('Tür öffnen')
 // A steady prompt must not replace its text node or rewrite hidden each frame.
 const mutations=await page.evaluate(async()=>{
   let count=0
   const observer=new MutationObserver(records=>count+=records.length)
   observer.observe(document.querySelector('#use'),{attributes:true,childList:true,subtree:true})
   const end=lab.times.length+5
   while(lab.times.length<end)await new Promise(requestAnimationFrame)
   observer.disconnect()
   return count
 })
 assert.equal(mutations,0)
 await page.keyboard.press('e')
 await revisit()
 await checkDoor('Tür schließen')
 await page.keyboard.press('e')
 await page.waitForFunction(()=>lab.settled===false)
 await page.waitForFunction(()=>lab.settled===true)
 assert.ok(await page.evaluate(()=>lab.movingLeaves>0&&lab.movingLeaves<lab.allDoors))
 await revisit()
 await checkDoor('Tür öffnen')
 async function checkCenter(key){
   await page.keyboard.press(key)
   const sheet=page.locator('#plan .drawing svg')
   const extent=()=>sheet.evaluate(el=>el.getAttribute('viewBox').split(' ').map(Number))
   const before=await extent()
   if(key==='o'){
     const lift=page.getByRole('button',{name:'Zum Aufzug',exact:true})
     await page.setViewportSize({width:320,height:568})
     const button=await lift.boundingBox(),zoom=await page.locator('.drawing .zoom').boundingBox()
     assert.ok(button.x+button.width<=zoom.x,'Lift switch must not cover zoom controls')
     await lift.tap()
     await page.setViewportSize({width:800,height:520})
     assert.equal(await page.isVisible('#exitRoute polyline'),true)
     assert.deepEqual(await page.locator('#exitRoute circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]),[-24,-33])
   }
   const [x,z]=await page.evaluate(()=>[lab.player().x,lab.player().z])
   await page.tap('[aria-label="Standort zentrieren"]')
   const [l,t,w,h]=await extent()
   assert.ok(w<before[2]&&Math.abs(l+w/2-x)<1e-6&&Math.abs(t+h/2-z)<1e-6,key)
   await page.tap('.zoom [aria-label="Übersicht"]')
   assert.deepEqual(await extent(),before)
   if(key==='o'){
     assert.equal(await page.isVisible('#exitRoute polyline'),true)
     await page.click('[data-deck="0"]')
     assert.equal(await page.isVisible('#showExit'),false)
     assert.equal(await page.evaluate(()=>lab.player().plan),3)
   }
   await page.keyboard.press('Escape')
 }
 await page.keyboard.press('n')
 await checkCenter('o')
 await page.waitForSelector('#mini')
 await page.waitForSelector('#destination')
 assert.match(await page.innerText('#destination span'),/m · Aufzug$/)
 await page.keyboard.press('m')
 assert.equal(await page.getAttribute('#showExit','aria-pressed'),'true')
 await page.tap('#showExit')
 await page.keyboard.press('Escape')
 await page.waitForSelector('#destination',{state:'hidden'})
 await page.evaluate(()=>{lab.arrival('hotelzimmer')})
 await checkCenter('u')
 await page.keyboard.press('u')
 await page.waitForSelector('#catalogue')
 assert.equal(await page.isVisible('#markEntrance'),false)
 assert.equal(await page.textContent('#showExit'),'Zur Treppe')
 for(const visible of [true,false]){
   await page.click('#showExit')
   assert.equal(await page.isVisible('#exitRoute polyline'),visible)
   assert.equal(await page.getAttribute('#showExit','aria-pressed'),String(visible))
 }
 await page.tap('#showExit')
 await page.keyboard.press('Escape')
 await page.waitForSelector('#destination')
 assert.match(await page.innerText('#destination span'),/m · Treppe$/)
 await page.keyboard.press('u')
 assert.equal(await page.getAttribute('#showExit','aria-pressed'),'true')
 const scroll=await page.evaluate(async()=>{
   const list=document.querySelector('#catalogue')
   await new Promise(requestAnimationFrame)
   list.scrollTop=2500
   const before=list.scrollTop
   document.querySelector('[data-storey="1"]').click()
   return [before,document.querySelector('#catalogue').scrollTop]
 })
 assert.equal(await page.isVisible('#showExit'),false)
 assert.ok(scroll[0]>0)
 assert.equal(scroll[0],scroll[1])
 async function checkKeys(input,results,word){
   await page.fill(input,word)
   const buttons=page.locator(results+' button')
   assert.ok(await buttons.count()>1,input)
   const focused=el=>document.activeElement===el
   await page.keyboard.press('ArrowDown')
   await page.keyboard.press('ArrowDown')
   assert.ok(await buttons.nth(1).evaluate(focused),input)
   await page.keyboard.press('ArrowUp')
   assert.ok(await buttons.first().evaluate(focused),input)
   await page.keyboard.press('Escape')
   assert.ok(await page.locator(input).evaluate(focused),input)
   assert.equal(await page.inputValue(input),word)
   await page.keyboard.press('Escape')
   assert.equal(await page.inputValue(input),'')
 }
 await checkKeys('#houseSearch','#catalogue','haus')
 await page.fill('#houseSearch','hotel polissja')
 await page.keyboard.press('Enter')
 assert.equal(await page.inputValue('#houseSearch'),'hotel polissja')
 assert.equal(await page.locator('#catalogue .chosen').count(),1)
 assert.equal(await page.locator('#plan .atlas-nav').count(),1)
 await checkKeys('#roomSearch','#roomResults','zimmer')
 await page.fill('#roomSearch','301')
 await page.keyboard.press('ArrowDown')
 await page.keyboard.press('Enter')
 await page.waitForFunction(()=>lab.player().floor===3&&document.querySelector('#location').textContent.includes('Gästezimmer 301'))
 await page.waitForFunction(()=>document.querySelector('#destination:not([hidden])')?.textContent.includes('Treppe'))
 await page.keyboard.press('o')
 await checkKeys('#blockSearch','#blockResults','raum')
 await page.keyboard.press('Escape')
 await page.keyboard.press('0')
 await checkKeys('#chapterSearch','.chapterBody','2019')
 await page.evaluate(()=>{lab.arrival('zentrum')})
 await checkCenter('j')
 const footprint=await page.locator('svg.town [data-house]').first().elementHandle()
 await page.keyboard.press('j')
 assert.ok(await footprint.evaluate(el=>el.isConnected))
 assert.equal(await page.locator('svg.town [data-house]').count(),searchHouses('').length)
 await page.tap('#markGoal')
 const hover=()=>footprint.evaluate(el=>el.dispatchEvent(new MouseEvent('mouseover',{bubbles:true})))
 await hover()
 assert.match(await page.innerText('#cityHint'),/Eingang markieren/)
 await page.keyboard.press('Escape')
 await page.keyboard.press('j')
 await hover()
 assert.match(await page.innerText('#cityHint'),/Grundriss öffnen/)
 await page.tap('#markGoal')
 await page.tap('button[data-town="1"]')
 await page.keyboard.press('j')
 await page.waitForFunction(()=>document.querySelector('#cityRoute')?.points.numberOfItems>2)
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>document.querySelector('#destination:not([hidden])')?.textContent.startsWith('≈ '))
 await page.keyboard.press('f')
 await page.waitForFunction(()=>document.querySelector('#destination').textContent.startsWith('Luftlinie'))
 await page.keyboard.press('j')
 assert.equal(await page.locator('#cityRoute').evaluate(el=>el.points.numberOfItems),2)
 await page.tap('#clearGoal')
 const position=()=>page.evaluate(()=>[lab.player().x,lab.player().z,lab.player().fly])
 const start=await position()
 const [shop]=searchHouses('312 mebli')
 const {x,z}=shop.entry.out
 for(const marked of [false,true]){
   await page.keyboard.press('u')
   await page.fill('#houseSearch','312 mebli')
   await page.keyboard.press('Enter')
   assert.match(await page.innerText('#markEntrance'),marked?/Ziel löschen/:/Ziel markieren · [0-9]+ m/)
   await page.setViewportSize(marked?{width:812,height:375}:{width:320,height:568})
   await page.tap('#markEntrance')
   assert.deepEqual(await position(),start)
   assert.deepEqual(await page.evaluate(()=>lab.player().waypoint),marked?null:{x,z,name:shop.title})
   await page.waitForSelector('#destination',{state:marked?'hidden':'visible'})
 }
 // Switch dates and attempt landing within one animation frame. The bus
 // must block landing on April 27 and disappear on the night of April 26.
 const bus=evacuation().parked.find(q=>q.kind==='bus')
 const flight=await page.evaluate(({x,z})=>{
   const press=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key,code:'Key'+key.toUpperCase()}))
   lab.arrival('evakuierung')
   press('f')
   Object.assign(lab.player(),{x,z})
   press('f')
   const blocked=lab.player().fly
   press('l')
   press('f')
   return [blocked,lab.player().fly]
 },{x:bus.x,z:bus.z})
 assert.deepEqual(flight,[true,false])
 // Visiting a dated source from another era should stage just one scene.
 await page.evaluate(()=>{
   lab.arrival('unterreaktor')
   const world=lab.renderer.world
   lab.visits=0
   lab.renderer.world=(...args)=>{lab.visits++;return world(...args)}
 })
 for(const [slug,plan,date] of [['korium-2019',2,'2019'],['korium-2019',2,'2019'],['barboter-1986',0,'26. APR 1986'],['unterreaktor',3,'26. APR 1986']]){
   await page.keyboard.press('q')
   await page.click('[data-visit="'+slug+'"]')
   const result=await page.evaluate(()=>{
     const info=[lab.visits,lab.player().plan,document.querySelector('#date').textContent,location.hash]
     lab.visits=0
     return info
   })
   assert.deepEqual(result,[1,plan,date,'#'+slug])
 }
 assert.deepEqual(errors,[])
 console.log('Türstellungen in Block 4, Gebäudekatalog und Etagenwechsel im Hotel sowie Eingangsmarkierungen geprüft.')
}finally{await browser.close()}
