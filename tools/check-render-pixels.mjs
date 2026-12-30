// Compare the first and accumulated frames of two offline builds on the same GPU.
// Example: node tools/check-render-pixels.mjs --edge --compare path/to/Block-04-Kompakt.html
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(import.meta.url)('playwright')
const index=process.argv.indexOf('--compare')
assert.ok(index>=2&&process.argv[index+1],'Pass --compare with an offline HTML file')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
async function capture(file,tier,scene){
 const page=await browser.newPage({viewport:{width:390,height:780},deviceScaleFactor:2,isMobile:true,hasTouch:true,offline:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(tier=>{
   let fixed
   Object.defineProperty(window,'lab',{get:()=>fixed,set:lab=>{
    fixed=lab
    lab.hold=true
    lab.step=1/30
    Object.assign(lab.look,{tier,bodycam:false,grain:0,motion:0,blur:.5,scale:1})
   }})
   const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays
   window.captures=[]
   let frames=0
   proto.drawArrays=function(mode,start,count){
    const result=draw.apply(this,arguments)
    if(frames<8&&mode===this.TRIANGLES&&count===3&&this.canvas.id==='view'&&!this.getParameter(this.DRAW_FRAMEBUFFER_BINDING)){
      frames++
      if(location.hash==='#zentrum-2019'&&frames<8)fixed.player().yaw+=.14
      if(frames===1||frames===8)captures.push(this.canvas.toDataURL())
    }
    return result
   }
 },tier)
 const url=pathToFileURL(file)
 url.search='lab&compact'
 url.hash=scene
 await page.goto(url.href)
 await page.waitForFunction(()=>captures.length===2,null,{timeout:90000})
 const result=await page.evaluate(()=>({pictures:captures,error:document.querySelector('#view').getContext('webgl2').getError(),tier:lab.look.tier}))
 await page.close()
 assert.deepEqual(errors,[])
 assert.equal(result.error,0)
 assert.equal(result.tier,tier)
 return result.pictures.map(data=>{
   assert.ok(data.length>20000,'Unexpectedly small frame')
   return createHash('sha256').update(data).digest('hex')
 })
}
try{
 // Use the deserted square for exact comparisons. In 1986 the moving crowd
 // can change a few pixels even between two runs of the same build.
 for(const [tier,scene] of [[3,'schichttasse'],[0,'schichttasse'],[2,'schichttasse'],[3,'zentrum-2019'],[0,'zentrum-2019'],[0,'schutzhuelle'],[3,'ruine'],[0,'unfallnacht']]){
   const old=await capture(process.argv[index+1],tier,scene)
   const now=await capture('dist/Block-04-Kompakt.html',tier,scene)
   console.log(scene,tier,now.map((value,i)=>value===old[i]))
   assert.deepEqual(now,old)
 }
}finally{await browser.close()}
