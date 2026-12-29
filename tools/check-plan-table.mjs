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
  await p.goto(new URL('../dist/'+edition+'.html?lab#plantisch',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=6&&!document.querySelector('#loading').getClientRects().length)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  if(mobile){await p.tap('#enter');await p.tap('#use')}
  else await p.keyboard.press('e')
  const notes=new Set()
  for(const key of ['zeigertafel','schreiber','kanaltafel','pult-rechts','pult-mitte','pult-links']){
   await press('[data-desk="'+key+'"]')
   notes.add(await p.textContent('.deskNote'))
   assert.equal(await p.locator('.deskActions [data-visit]').getAttribute('data-visit'),key)
  }
  assert.equal(notes.size,6)
  await press('[data-date="2"]')
  await press('#toArchive')
  if(process.argv.includes('--shots'))await p.screenshot({path:'/tmp/cn-table-menu-'+width+'.png'})
  await press('#readTable')
  assert.equal(await p.getAttribute('[data-date="2"]','aria-pressed'),'true')
  assert.equal(await p.getAttribute('[data-desk="pult-links"]','aria-pressed'),'true')
  if(mobile)await press('.deskActions [data-visit]')
  else await p.locator('.deskActions [data-visit]').press('Enter')
  await p.waitForFunction(()=>location.hash==='#pult-links-2019')
  assert.match(await p.textContent('#date'),/2019/)
  assert.deepEqual(errors,[])
  console.log(edition,'· Plantisch, sechs Ziele und Zeitwahl geprüft')
  await p.close()
 }
}finally{await browser.close()}
