import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const [width,height,edition] of [[390,780,'Block-04-Kompakt'],[1100,720,'Block-04']]){
  const mobile=width===390
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('../dist/'+edition+'.html?lab#schreiber',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=6&&!document.querySelector('#loading').getClientRects().length)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  p.setDefaultTimeout(9000)
  for(const era of [0,1,2]){
   if(era)await p.keyboard.press(String(era+1))
   if(mobile){await p.tap('#enter');await p.tap('#use')}
   else await p.keyboard.press('e')
   await p.waitForSelector('.stripViewer')
   const active=p.locator('[data-strip]:enabled')
   assert.equal(await active.count(),era===2?4:6)
   assert.ok(await p.locator('#archive').evaluate(d=>d.scrollWidth<=d.clientWidth))
   const plots=new Set()
   for(const button of await active.all()){
    if(mobile)await button.tap()
    else await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    const plot=await p.innerHTML('.stripViewer figure div')
    assert.equal(plot,await button.evaluate(b=>b.querySelector('svg').outerHTML))
    plots.add(plot)
   }
   assert.equal(plots.size,await active.count())
   if(process.argv.includes('--shots'))await p.screenshot({path:'/tmp/chart-'+width+'-'+era+'.png'})
   await press('#closeNotes')
  }
  assert.deepEqual(errors,[])
  console.log(edition,'all available strips match the enlarged view')
  await p.close()
 }
}finally{await browser.close()}
