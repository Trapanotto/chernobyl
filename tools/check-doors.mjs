// Optional browser regression for switching floors during door movement.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({viewport:{width:800,height:520}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.goto(new URL('../dist/Block-04-Kompakt.html?lab#unterreaktor',import.meta.url).href)
 await page.waitForSelector('#hud',{timeout:90000})
 await page.evaluate(()=>{
   const draw=lab.renderer.doors
   lab.renderer.doors=(batch,settled)=>{
     lab.settled=settled
     return draw(batch,settled)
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
 await revisit()
 await checkDoor('Tür öffnen')
 assert.deepEqual(errors,[])
 console.log('Türstellungen nach Wechsel zwischen zwei Ebenen von Block 4 geprüft.')
}finally{await browser.close()}
