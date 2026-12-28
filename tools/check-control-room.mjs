// Regression for the roof shadow camera during an era change.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
const root=process.argv.find(s=>/^(https?|file):/.test(s))||new URL('../dist/Block-04-Kompakt.html',import.meta.url).href
try{
 const page=await browser.newPage({viewport:{width:880,height:520}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 if(root.startsWith('file:'))await page.context().setOffline(true)
 await page.goto(root+'?lab&compact#leitwarte')
 await page.waitForSelector('#hud',{timeout:60000})
 for(const key of ['2','3','1']){
   await page.keyboard.press(key)
   await page.evaluate(()=>{lab.times.length=0})
   await page.waitForFunction(()=>lab.times.length>=5)
   assert.match(await page.textContent('#location'),/Leitwarte/)
   assert.match(await page.textContent('#date'),new RegExp(['25','26','2019'][+key-1]))
   assert.deepEqual(errors,[])
 }
 console.log('Leitwarte 4 · Alle Zeitwechsel mit laufender Darstellung geprüft.')
}finally{await browser.close()}
