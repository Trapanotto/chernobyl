import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#lichtbruecke',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  if(mobile)await p.tap('#enter')
  else await p.click('#enter')
  for(const [i,name] of ['Blau','Sololicht','Warmweiß','Blau'].entries()){
   await p.waitForFunction(name=>document.querySelector('#use span').textContent.endsWith(name),name)
   await p.evaluate(()=>{lab.times.length=0})
   await p.waitForFunction(()=>lab.times.length>5)
   const button=await p.locator('#use').boundingBox()
   assert.ok(button.y>p.viewportSize().height*.72,'Lighting control clears the stage')
   assert.ok(button.height>=44)
   assert.equal(await p.locator('#use').getAttribute('data-cue'),String(-9-i%3))
   if(process.argv.includes('--shots'))await p.screenshot({path:'/tmp/cn-cue-'+mobile+i+'.png'})
   if(i<3){
    if(mobile)await p.tap('#use')
    else await p.keyboard.press('e')
   }
  }
  await p.keyboard.press('3')
  await p.waitForSelector('#use',{state:'hidden'})
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Tastatur','· Bühnenlicht und Stromausfall geprüft')
  await p.close()
 }
}finally{await browser.close()}
