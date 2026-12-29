// Optional browser regression check for mobile colour downloads.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(arg=>/^https?:/.test(arg))||'http://127.0.0.1:4173/_site/index.html'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const scene of ['zentrum','schichttasse'])for(const mode of ['saveData','delayed','truncated']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}})
   const errors=[]
   page.on('pageerror',error=>errors.push(error.message))
   let requests=0,release
   const gate=new Promise(resolve=>{release=resolve})
   await page.addInitScript(mode=>{
     if(mode==='saveData')Object.defineProperty(navigator,'connection',{value:{saveData:true}})
     new MutationObserver((_,observer)=>{
       if(document.querySelector('#hud:not([hidden])')){
         window.first=performance.now()
         observer.disconnect()
       }
     }).observe(document,{attributes:true,childList:true,subtree:true})
   },mode)
   await page.route('**/base-*.bin',async route=>{
     requests++
     if(mode==='delayed')await gate
     if(mode==='truncated')await route.fulfill({body:'truncated'})
     else await route.continue()
   })
   // A held response must never block the playable view.
   try{
     await page.goto(root+'#'+scene,{waitUntil:'domcontentloaded'})
     await page.waitForFunction(()=>window.first)
   }finally{release()}
   await page.waitForSelector('#view[data-detail=ready]',{timeout:60000})
   const result=await page.evaluate(()=>{
     const files=performance.getEntriesByType('resource')
     const base=files.find(file=>file.name.includes('/base-'))
     return {
       beforeHud:base.startTime<window.first,
       endedAfterHud:base.responseEnd>=window.first,
       singles:files.filter(file=>/\/mobile\/.*\.webp$/.test(file.name)).length,
       gl:document.querySelector('#view').getContext('webgl2').getError()
     }
   })
   assert.deepEqual(errors,[])
   assert.equal(requests,1)
   assert.equal(result.gl,0)
   assert.equal(result.beforeHud,mode!=='saveData')
   if(mode==='delayed')assert.ok(result.endedAfterHud)
   assert.equal(result.singles>0,mode==='truncated')
   console.log(scene,mode,result)
   await page.close()
 }
}finally{await browser.close()}
