import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#leuchtkasten',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  if(mobile)await p.tap('#enter')
  else await p.click('#enter')
  for(const [i,name] of ['Brustkorb','Hand','Aus','Beide','Brustkorb'].entries()){
   await p.waitForFunction(name=>document.querySelector('#use span').textContent.endsWith(name),name)
   await p.evaluate(()=>{lab.times.length=0})
   await p.waitForFunction(()=>lab.times.length>5)
   const button=await p.locator('#use').boundingBox()
   assert.ok(button.y>p.viewportSize().height*.72,'The button leaves both films visible')
   assert.ok(button.height>=44)
   const image=await p.screenshot(process.argv.includes('--shots')?{path:'/tmp/cn-films-'+mobile+i+'.png'}:{})
   // Sample the bright margin above each film rather than relying on the button text.
   const levels=await p.evaluate(async data=>{
    const img=new Image()
    img.src='data:image/png;base64,'+data
    await img.decode()
    const canvas=document.createElement('canvas')
    const w=canvas.width=img.width,h=canvas.height=img.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(img,0,0)
    return [-1,1].map(k=>{
     const pixels=ctx.getImageData(w/2+k*w*.11-15,h*.27,30,h*.40).data
     let lit=0
     for(let j=0;j<pixels.length;j+=4)if(pixels[j+1]>185&&pixels[j+2]>185)lit++
     return lit
    })
   },image.toString('base64'))
   assert.deepEqual(levels.map(n=>n>30),[[true,true],[true,false],[false,true],[false,false],[true,true]][i],JSON.stringify(levels))
   if(i<4){
    if(mobile)await p.tap('#use')
    else await p.keyboard.press('e')
   }
  }
  await p.keyboard.press('3')
  await p.waitForSelector('#use',{state:'hidden'})
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Tastatur','· Leuchtkasten und Stromausfall geprüft')
  await p.close()
 }
}finally{await browser.close()}
