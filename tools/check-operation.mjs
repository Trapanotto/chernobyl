import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const phones=process.argv.includes('--phones')
 for(const [width,height,compact] of phones?[[320,568,true],[740,360,false]]:[[390,780,true],[960,560,false]]){
  const mobile=phones||compact
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(compact?'-Kompakt':'')+'.html?lab#behandlung',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  if(mobile)await p.tap('#enter')
  else await p.click('#enter')
  p.setDefaultTimeout(10000)
  for(const era of [0,1]){
   if(era)await p.keyboard.press('2')
   const samples=[]
   for(const i of [0,1,2]){
    await p.waitForFunction(label=>document.querySelector('#use span').textContent===label,i===1?'OP-Leuchte einschalten':'OP-Leuchte ausschalten')
    await p.evaluate(()=>{lab.times.length=0})
    await p.waitForFunction(()=>lab.times.length>7)
    if(mobile)assert.ok(await p.locator('#use').evaluate(button=>{
     const r=button.getBoundingClientRect()
     return r.height>=44&&r.y>=innerHeight*.66&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth
    }))
    const image=await p.screenshot(process.argv.includes('--shots')?{path:'/tmp/cn-op-'+width+'-'+era+i+'.png'}:{})
    const sample=await p.evaluate(async data=>{
     const img=new Image()
     img.src='data:image/png;base64,'+data
     await img.decode()
     const canvas=document.createElement('canvas')
     const w=canvas.width=img.width,h=canvas.height=img.height
     const ctx=canvas.getContext('2d')
     ctx.drawImage(img,0,0)
     const pixels=ctx.getImageData(w*.46,h*(w<h?.545:.555),Math.floor(.04*w),Math.floor(.017*h)).data
     let sum=0
     for(let j=1;j<pixels.length;j+=4)sum+=pixels[j]
     return Math.round(sum*4/pixels.length)
    },image.toString('base64'))
    samples.push(sample)
    if(i<2)mobile?await p.tap('#use'):await p.keyboard.press('e')
   }
   console.log(mobile?'Touch':'Keyboard',era,samples)
   assert.ok(Math.min(samples[0],samples[2])>samples[1]+10)
  }
  await p.keyboard.press('3')
  await p.waitForSelector('#use',{state:'hidden'})
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
