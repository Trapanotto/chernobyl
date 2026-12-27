// Exercise the two animation frames before an offline comparison starts.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({viewport:{width:720,height:480}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.goto(new URL('../dist/Block-04-Kompakt.html?lab#unterreaktor',import.meta.url).href)
 await page.waitForSelector('#hud',{timeout:90000})
 const stats=await page.evaluate(async()=>{
   const modal=document.querySelector('#compare')
   const next=()=>new Promise(requestAnimationFrame)
   const open=()=>document.querySelector('#openCompare').click()
   let captures=0
   const render=lab.renderer.render
   lab.renderer.render=(...args)=>{
     if(modal.open)captures++
     return render(...args)
   }
   const p=lab.player()
   Object.assign(p,{vx:5,vz:4,vy:3,wish:.16})
   open()
   const motion=[p.vx,p.vz,p.vy,p.wish]
   document.querySelector('#cancelPair').click()
   const cancelled=!modal.open
   open()
   await next()
   lab.arrival('hotelzimmer')
   open()
   await next()
   await next()
   return {cancelled,captures,motion,ready:modal.open&&!modal.classList.contains('busy'),
     width:document.querySelector('#earlyView').width,caption:document.querySelector('#caption').textContent}
 })
 assert.ok(stats.cancelled&&stats.ready&&stats.width>0)
 assert.deepEqual(stats.motion,[0,0,0,0])
 assert.equal(stats.captures,8)
 assert.match(stats.caption,/Polissja/)
 await page.keyboard.press('Escape')
 await page.waitForSelector('#compare',{state:'hidden'})
 await page.keyboard.press('f')
 await page.waitForFunction(()=>lab.player().fly)
 for(const id of ['help','openLight','openNotes','openChapters','openPlan']){
   const motion=await page.evaluate(id=>{
     const p=lab.player()
     Object.assign(p,{vx:20,vy:-10,vz:15,wish:.16})
     document.getElementById(id).click()
     return [p.vx,p.vy,p.vz,p.wish]
   },id)
   assert.deepEqual(motion,[0,0,0,0],id)
   await page.keyboard.press('Escape')
 }
 assert.deepEqual(errors,[])
 console.log('Zeitvergleich nach Abbruch und schnellem Szenenwechsel offline geprüft.')
}finally{await browser.close()}
