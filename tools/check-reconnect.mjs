// Force a real offline/online transition after the first playable frame.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:4173/_site/index.html'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   // Save-Data postpones the first optional request until the HUD is visible.
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('block04.optics.v1',JSON.stringify({tier:0,sharpness:1.25}))
 })
 let requests=0
 const base=/\/base-[\da-f]+\.bin$/
 await page.route(base,async route=>{
   if(++requests>1)return route.continue()
   await page.context().setOffline(true)
   await route.abort('internetdisconnected')
 })
 const interrupted=page.waitForEvent('requestfailed',req=>base.test(req.url()))
 await page.goto(root+'?lab#schutzhuelle',{waitUntil:'domcontentloaded'})
 await interrupted
 await page.waitForSelector('#loading',{state:'hidden'})
 assert.equal(await page.evaluate(()=>navigator.onLine),false)
 await page.tap('#touchSound')
 await page.tap('#enter')
 await page.waitForSelector('#touch')
 await page.tap('[data-do=menu]')
 await page.waitForSelector('#enter')
 assert.equal(requests,1)
 await page.context().setOffline(false)
 await page.waitForSelector('#view[data-detail=ready]')
 assert.equal(requests,2)
 assert.deepEqual(await page.evaluate(()=>{
   const gl=document.querySelector('#view').getContext('webgl2')
   return [lab.look.tier,lab.look.sharpness,gl.getError(),gl.isContextLost()]
 }),[0,1.25,0,false])
 assert.deepEqual(errors,[])
 console.log('Touch controls stayed usable and the interrupted colour pack resumed once.')
}finally{await browser.close()}
