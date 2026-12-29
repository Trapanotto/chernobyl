import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:320,height:568}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#schichtbuch',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  for(const pair of [[['schichtbuch','Tasse'],['schichttasse','Schichtbuch']],[['wandtelefon','Feuerlöscher'],['feuerloescher','Aktenregal'],['aktenregal','telefon']]])
  for(const [index,suffix] of ['','-1986','-2019'].entries()){
   if(mobile){
    if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
    await p.tap('#openNotes')
   }else await p.keyboard.press('q')
   await press('[data-date="'+index+'"]')
   if(process.env.CAPTURE&&pair.length===3&&!index){
    await p.locator('.threeStops').scrollIntoViewIfNeeded()
    await p.screenshot({path:'/tmp/three-'+mobile+'.png'})
   }
   assert.ok(await p.locator('#archive').evaluate(d=>d.scrollWidth<=d.clientWidth))
   await press('[data-visit="'+pair[0][0]+'"]')
   if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
   for(const [id,target] of pair){
    await p.waitForFunction(([hash,target])=>location.hash===hash&&document.querySelector('#use span').textContent.toLowerCase().includes(target.toLowerCase()),['#'+id+suffix,target])
    if(process.env.CAPTURE){
     await p.waitForTimeout(350)
     await p.screenshot({path:'/tmp/'+id+'-'+mobile+index+'.png'})
    }
    if(mobile)await p.tap('#use')
    else await p.keyboard.press('e')
   }
   await p.waitForFunction(hash=>location.hash===hash,'#'+pair[0][0]+suffix)
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','shift journal and entrance round trips OK')
  await p.close()
 }
}finally{await browser.close()}
