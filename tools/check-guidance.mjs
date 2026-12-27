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
 assert.deepEqual(errors,[])
 console.log(file+' · Raumziele, Aufzug, Treppe, Abbruch und Ankunft geprüft.')
}finally{await browser.close()}
