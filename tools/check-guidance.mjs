// Exercise the opt-in room picker and transfer between floors without a network.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 page.setDefaultTimeout(10000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 const file=process.argv.includes('--compact')?'Block-04-Kompakt.html':'Block-04.html'
 await page.goto(new URL('../dist/'+file+'?lab&mobile#unterreaktor',import.meta.url).href)
 await page.waitForSelector('#hud',{timeout:90000})
 await page.waitForSelector('#view[data-detail="ready"]')
 const position=()=>page.evaluate(()=>{
   const {house,plan,floor,x,z}=lab.player()
   return [house,plan,floor,x,z]
 })
 const destination=text=>page.waitForFunction(t=>document.querySelector('#destination:not([hidden])')?.textContent.includes(t),text)
 async function choose(input,query){
   const before=await position()
   await page.tap('#openPlan')
   await page.tap('#pickRoom')
   assert.equal(await page.getAttribute('#pickRoom','aria-pressed'),'true')
   await page.fill(input,query)
   await page.keyboard.press('Enter')
   await page.waitForSelector('#plan',{state:'hidden'})
   assert.deepEqual(await position(),before)
 }
 await choose('#blockSearch','402/4')
 await destination('Aufzug → +12,50 m')
 await page.tap('#openPlan')
 await page.tap('[data-deck="4"].routeGoal')
 assert.equal(await page.locator('#floorRooms .routeGoal').count(),1)
 await page.tap('#arrive')
 await destination('402/4')
 await page.tap('#openPlan')
 assert.equal(await page.isVisible('#exitRoute polyline'),true)
 await page.tap('#showExit')
 assert.equal(await page.textContent('#showExit'),'Zum Aufzug')
 await page.tap('#closeMap')
 await page.waitForSelector('#destination',{state:'hidden'})
 await page.evaluate(()=>lab.arrival('hotelzimmer'))
 await choose('#roomSearch','301')
 await destination('Treppe ↓ 3. OG')
 await page.tap('#openPlan')
 await page.tap('[data-storey="3"].routeGoal')
 await page.tap('#enterHome')
 await destination('Gästezimmer 301')
 await page.tap('#openPlan')
 await page.tap('#roomList .routeGoal')
 await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Ziel erreicht · Gästezimmer 301'))
 await page.waitForSelector('#destination',{state:'hidden'})
 async function palace(){
   // Opening the directory stops residual movement after walking through
   // the portal. Measure from that instant through the entire selection.
   await page.keyboard.press('u')
   const before=await position()
   await page.fill('#houseSearch','kulturpalast energetik')
   await page.keyboard.press('Enter')
   assert.equal(await page.locator('.routeGoal').count(),0)
   await page.tap('#pickRoom')
   await page.fill('#roomSearch','Lesesaal')
   await page.keyboard.press('Enter')
   await destination('Lesesaal')
   assert.deepEqual(await position(),before)
 }
 // Start in room 301 and carry the destination through the hotel floors.
 await palace()
 await destination('Treppe ↓ EG')
 await page.tap('#openPlan')
 await page.tap('[data-storey="0"]')
 await page.tap('#enterHome')
 await destination('Ausgang · Kulturpalast')
 await page.tap('#openPlan')
 await page.tap('#showExit')
 assert.equal(await page.evaluate(()=>lab.player().waypoint),null)
 await page.tap('#closeMap')
 await page.waitForSelector('#destination',{state:'hidden'})
 // Select a room from the city, visit the street entrance and actually
 // walk across the open portal. The eight-metre city threshold must not
 // consume a destination that is still three floors away.
 await page.evaluate(()=>lab.arrival('zentrum'))
 const cityStart=await position()
 await page.keyboard.press('u')
 await page.fill('#houseSearch','hotel polissja')
 await page.keyboard.press('Enter')
 await page.tap('#pickRoom')
 await page.fill('#roomSearch','301')
 await page.keyboard.press('Enter')
 await destination('Gästezimmer 301')
 assert.deepEqual(await position(),cityStart)
 await page.keyboard.press('u')
 assert.equal(await page.locator('#roomList .routeGoal').count(),1)
 assert.equal(await page.textContent('#markEntrance'),'Ziel löschen')
 await page.tap('#street')
 await destination('Eingang · Gästezimmer 301')
 await page.tap('#enter')
 await page.waitForSelector('#use')
 await page.tap('#use')
 await page.waitForFunction(()=>lab.player().gate)
 await page.keyboard.down('w')
 try{
   await page.waitForFunction(()=>lab.player().house!=null)
 }finally{
   await page.keyboard.up('w')
 }
 await destination('Treppe ↑ 3. OG')
 assert.equal(await page.evaluate(()=>lab.player().waypoint),null)
 // Replace the hotel destination and back out through the same portal.
 await palace()
 await destination('Ausgang · Kulturpalast')
 await page.keyboard.down('s')
 try{
   await page.waitForFunction(()=>lab.player().city)
 }finally{
   await page.keyboard.up('s')
 }
 await destination('Lesesaal')
 await page.keyboard.press('u')
 assert.equal(await page.locator('#roomList .routeGoal').count(),1)
 assert.deepEqual(errors,[])
 console.log(file+' · Raumziele, Aufzug, Treppe, Abbruch und Ankunft geprüft.')
}finally{await browser.close()}
