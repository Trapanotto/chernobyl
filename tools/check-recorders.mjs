import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const phones=process.argv.includes('--phones')
 for(const [width,height,edition] of phones
  ?[[320,568,'Block-04-Kompakt'],[740,360,'Block-04']]
  :[[390,780,'Block-04-Kompakt'],[1100,720,'Block-04']]){
  const mobile=phones||width===390
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('../dist/'+edition+'.html?lab'+(phones?'#plantisch':'#schreiber'),import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=6&&!document.querySelector('#loading').getClientRects().length)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  p.setDefaultTimeout(9000)
  for(const era of [0,1,2]){
   if(phones){
    await press('#openNotes')
    await press('#readTable')
    await press('[data-desk="schreiber"]')
    await press('[data-date="'+era+'"]')
    await press('.deskActions [data-visit]')
    await p.waitForFunction(hash=>location.hash===hash,'#schreiber'+['','-1986','-2019'][era])
   }else if(era)await p.keyboard.press(String(era+1))
   if(mobile){await p.tap('#enter');await p.tap('#use')}
   else await p.keyboard.press('e')
   await p.waitForSelector('.stripViewer')
   assert.match(await p.textContent('#archive .title'),[/25\.04/,/26\.04/,/2019/][era])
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
   assert.ok(await p.locator('.stripViewer').evaluate(view=>{
    const dialog=view.closest('dialog').getBoundingClientRect()
    return [...view.querySelectorAll('button,figure svg,figcaption')].every(el=>{
     const r=el.getBoundingClientRect()
     return r.left>=dialog.left&&r.right<=dialog.right&&r.top>=dialog.top&&r.bottom<=dialog.bottom&&
      (el.tagName!=='BUTTON'||r.height>=44)
    })
   }),'All six controls and the enlarged paper fit at '+width+'px')
   if(process.argv.includes('--shots'))await p.screenshot({path:'/tmp/chart-'+width+'-'+era+'.png'})
   await press('#closeNotes')
  }
  assert.deepEqual(errors,[])
  console.log(edition,'all available strips match the enlarged view')
  await p.close()
 }
}finally{await browser.close()}
