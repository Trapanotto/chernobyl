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
  await p.goto(new URL('../dist/'+edition+'.html#plantisch',import.meta.url).href)
  await p.waitForFunction(()=>!document.querySelector('#loading').getClientRects().length)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  p.setDefaultTimeout(6000)
  for(const [slug,label] of [
   ['hotelfernseher','Fernseher einschalten'],['lichtbruecke','Warmweiß → Blau'],
   ['leuchtkasten','Leuchtkasten → Brustkorb'],['trainingsuhr','Trainingsuhr starten'],
   ['schichtbuch','Zur Tasse'],['reisewecker','Zur Hotelrezeption'],['filmtisch','Zum Projektor'],
   ['dienstzimmer','Ruf · Zimmer 106'],['sporttasche','Zum Rettungsring'],
   ['plantisch','Plantisch · Raumplan lesen']
  ]){
   if(mobile)await press('#openChapters')
   else await p.keyboard.press('0')
   await press('[data-era="interactive"]')
   assert.equal(await p.locator('[data-chapter]').count(),10)
   if(slug==='hotelfernseher'){
    assert.equal(await p.locator('.routeVisited').count(),1)
    assert.match(await p.textContent('.routeProgress'),/1 von 10/)
    assert.equal(await p.getAttribute('[data-resume]','data-resume'),'schichtbuch')
   }
   if(process.env.CAPTURE&&slug==='hotelfernseher')await p.screenshot({path:'/tmp/interactive-'+width+'.png'})
   if(slug==='schichtbuch'||slug==='sporttasche')await press('[data-resume]')
   else if(mobile)await press('[data-chapter="'+slug+'"]')
   else{
    await p.fill('#chapterSearch',slug)
    await p.press('#chapterSearch','Enter')
   }
   await p.waitForFunction(id=>location.hash==='#'+id&&!document.querySelector('#chapters').open,slug)
   await p.waitForFunction(text=>!document.querySelector('#use').hidden&&document.querySelector('#use span').textContent===text,label)
  }
  if(mobile)await press('#openChapters')
  else await p.keyboard.press('0')
  await press('[data-era="interactive"]')
  assert.ok(await p.isVisible('.routeDone'))
  assert.equal(await p.locator('[data-resume]').count(),0)
  await p.reload()
  await p.waitForFunction(()=>!document.querySelector('#loading').getClientRects().length,null,{timeout:60000})
  const route=['plantisch','schichtbuch','hotelfernseher','reisewecker','lichtbruecke','filmtisch','leuchtkasten','dienstzimmer','trainingsuhr','sporttasche']
  for(const i of [...route.keys(),0]){
   if(mobile)await press('#openChapters')
   else await p.keyboard.press('0')
   assert.equal(await p.locator('.routeVisited').count(),10)
   assert.match(await p.textContent('.routeProgress'),/10 von 10/)
   const nav=p.locator('.stopRoute')
   assert.ok(await nav.evaluate(n=>Array.from(n.children).every(c=>{
    const r=c.getBoundingClientRect()
    return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&c.scrollWidth<=c.clientWidth
   })),width+'px navigation fits')
   assert.ok((await nav.innerText()).includes((i+1)+'/10'))
   assert.deepEqual(await nav.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.stop)),[route[(i+9)%10],route[(i+1)%10]])
   assert.ok(await p.locator('#chapters').evaluate(d=>d.scrollWidth<=d.clientWidth))
   const next='[data-stop="'+route[(i+1)%10]+'"]'
   if(mobile)await press(next)
   else await p.press(next,'Enter')
   await p.waitForFunction(id=>location.hash==='#'+id&&!document.querySelector('#chapters').open,route[(i+1)%10])
  }
  await press('#openChapters')
  await press('[data-stop="plantisch"]')
  await p.waitForFunction(()=>location.hash==='#plantisch')
  await press('#openChapters')
  await press('[data-chapter="galerie"]')
  await press('#openChapters')
  assert.equal(await p.locator('.stopRoute').count(),0)
  assert.deepEqual(errors,[])
  console.log(edition,'10 interactive stations OK')
  await p.close()
 }
}finally{await browser.close()}
