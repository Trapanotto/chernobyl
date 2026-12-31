// Account for live immutable WebGL 2D textures and shadow arrays, not physical GPU memory.
// Run with --compare OLD.html to check savings against a previous offline build.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
const compare=process.argv.indexOf('--compare')
const old=compare>=0?process.argv[compare+1]:null
async function measure(file,mobile){
 const viewport=mobile?{width:390,height:780}:{width:1366,height:768}
 const p=await browser.newPage({viewport,deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const proto=WebGL2RenderingContext.prototype
  const sizes=new Map(),storage=proto.texStorage2D,release=proto.deleteTexture
  proto.texStorage2D=function(target,levels,format,w,h){
   const bytes=format===this.RGBA16F?8:format===this.RGBA32UI?16:format===this.DEPTH_COMPONENT24||format===this.RG16F?4:0
   if(bytes&&target===this.TEXTURE_2D){
    let sum=0
    for(let i=0;i<levels;i++)sum+=Math.max(1,w>>i)*Math.max(1,h>>i)*bytes
    sizes.set(this.getParameter(this.TEXTURE_BINDING_2D),sum)
   }
   return storage.apply(this,arguments)
  }
  const array=proto.texStorage3D
  proto.texStorage3D=function(target,levels,format,w,h,d){
   if(format===this.DEPTH_COMPONENT24&&target===this.TEXTURE_2D_ARRAY)
    sizes.set(this.getParameter(this.TEXTURE_BINDING_2D_ARRAY),w*h*d*4)
   return array.apply(this,arguments)
  }
  proto.deleteTexture=function(t){sizes.delete(t);return release.call(this,t)}
  window.liveBytes=()=>[...sizes.values()].reduce((a,b)=>a+b,0)
 })
 const url=pathToFileURL(file)
 url.search='lab&compact';url.hash='schichttasse'
 await p.goto(url.href)
 await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length,null,{timeout:90000})
 const result=await p.evaluate(async()=>{
  const canvas=document.querySelector('#view'),gl=canvas.getContext('webgl2'),results=[]
  for(const tier of [2,0,3,0,2,4,5,4]){
   if(tier===5&&!document.querySelector('[data-tier="5"]'))continue
   Object.assign(lab.look,{tier,scale:1,blur:.5,bodycam:false,grain:0})
   for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)
   results.push({tier,width:canvas.width,height:canvas.height,bytes:window.liveBytes(),error:gl.getError(),lost:gl.isContextLost()})
  }
  return results
 })
 if(process.env.CAPTURE){
  for(const tier of [0,3]){
   await p.evaluate(t=>{lab.look.tier=t;lab.times.length=0},tier)
   await p.waitForFunction(()=>lab.times.length>8)
   await p.screenshot({path:process.env.CAPTURE+'-'+mobile+'-'+tier+'.png'})
  }
 }
 await p.close()
 assert.deepEqual(errors,[])
 for(const entry of result){assert.equal(entry.error,0);assert.equal(entry.lost,false)}
 assert.deepEqual(result[0],result[4])
 assert.deepEqual(result[1],result[3])
 assert.deepEqual(result[5],result.at(-1))
 console.log(file,viewport.width,result.filter((_,i)=>[0,1,2,5,6].includes(i)))
 return result
}
try{
 for(const mobile of [true,false]){
  const before=old&&await measure(old,mobile)
  const now=await measure('dist/Block-04'+(mobile?'-Kompakt':'')+'.html',mobile)
  assert.ok(now[1].bytes<now[0].bytes)
  if(before)for(const i of [0,2,5]){
   assert.equal(before[i].width,now[i].width)
   assert.equal(before[i].height,now[i].height)
   const saved=before[i].bytes-now[i].bytes
   assert.ok(saved>0)
   console.log('tier',now[i].tier,'saved MiB',(saved/1048576).toFixed(2))
  }
 }
}finally{await browser.close()}
