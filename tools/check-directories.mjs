// Exercise real keyboard prompts and touch destinations with the network disabled.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
const stops=[
 ['leitwarte','pult-mitte',null,/Leitwarte/],
 ['gaestebuch','zimmer-516',5,/516/],
 ['kasse','saal-20-rechts',20,/Saal|Kino|Energetik/],
 ['empfang','station-409',4,/409/],
 ['bahn-3-uhr','turmprofil',null,/Schwimmhalle/]
]
try{
 for(const [edition,width,height] of [['Block-04-Kompakt',390,780],['Block-04',1100,720]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const root=new URL('../dist/'+edition+'.html?lab',import.meta.url)
  for(const [entry,slug,option,label] of stops){
   root.hash=entry
   await page.goto(root.href)
   await page.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
   await page.keyboard.press('e')
   const archive=page.locator('#archive[open]')
   const date=archive.locator('[data-date="1"]')
   await date.tap()
   assert.equal(await date.getAttribute('aria-pressed'),'true')
   if(option)await archive.locator('select').selectOption(String(option))
   const target=archive.locator('[data-visit="'+slug+'"]')
   await target.tap()
   await page.waitForFunction(s=>location.hash==='#'+s+'-1986',slug)
   assert.match(await page.textContent('#date'),/26/)
   await page.reload()
   await page.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
   assert.match(await page.textContent('#date'),/26/)
   await page.evaluate(()=>{lab.times.length=0})
   await page.waitForFunction(()=>lab.times.length>=5)
   assert.match(await page.textContent('#location'),label)
   assert.deepEqual(errors,[])
   console.log(edition,slug,'OK')
   // Reset the renderer before the next direct link, as on a fresh offline launch.
   await page.goto('about:blank')
  }
  await page.close()
 }
}finally{await browser.close()}
