import test from 'node:test'
import assert from 'node:assert/strict'
import {viewing} from './src/atlas.js'

test('Two-finger map zoom preserves the anchor and switches to pan without clicking a room',t=>{
 const originalDocument=globalThis.document,originalPoint=globalThis.DOMPoint
 t.after(()=>{
   if(originalDocument)globalThis.document=originalDocument
   else delete globalThis.document
   if(originalPoint)globalThis.DOMPoint=originalPoint
   else delete globalThis.DOMPoint
 })
 globalThis.document={createElement:()=>({children:[{},{},{}]})}
 globalThis.DOMPoint=class{
   constructor(x,y){this.x=x;this.y=y}
   matrixTransform(m){return {x:this.x*m.a+m.e,y:this.y*m.a+m.f}}
 }
 const initial=[0,0,200,200],pin={style:{}}
 let box=initial,tools,visits=0
 const svg={
   querySelectorAll:()=>[pin],
   setAttribute(_,value){box=value.split(' ').map(Number)},
   getScreenCTM(){
     const [x,z,w]=box
     return {a:200/w,inverse:()=>({a:w/200,e:x,f:z})}
   },
   setPointerCapture(){},
   parentElement:{append(el){tools=el}}
 }
 const contact=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,buttons:1})
 viewing(null,svg,()=>visits++,initial.join(' '))
 svg.onpointerdown(contact(1,40,80))
 svg.onpointerdown(contact(2,80,80))
 svg.onpointermove(contact(2,200,80))
 assert.deepEqual(box,[30,60,50,50])
 assert.equal(pin.style.display,'none')
 svg.onpointerup(contact(2,200,80))
 svg.onpointermove(contact(1,60,100))
 assert.deepEqual(box,[25,55,50,50])
 svg.onpointerup(contact(1,60,100))
 svg.onclick(contact(1,60,100))
 assert.equal(visits,0)
 tools.children[2].onclick()
 assert.deepEqual(box,initial)
 assert.equal(pin.style.display,'')
 const tap=contact(3,120,120)
 svg.onpointerdown(tap);svg.onpointerup(tap);svg.onclick(tap)
 assert.equal(visits,1)
})

test('Map centering preserves close zoom and overview restores the full extent',t=>{
 const original=globalThis.document
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
 globalThis.document={createElement:()=>({children:[{},{},{},{}]})}
 let box,tools
 const svg={
   querySelectorAll:()=>[],
   setAttribute(_,value){box=value.split(' ').map(Number)},
   parentElement:{append(el){tools=el}}
 }
 const position={x:-10,z:30,zoom:6}
 viewing(null,svg,()=>assert.fail('Centering must not trigger travel'),'-300 -120 600 240',position)
 tools.children[2].onclick()
 assert.deepEqual(box,[-60,10,100,40])
 tools.children[0].onclick()
 const width=box[2]
 position.x=70
 tools.children[2].onclick()
 assert.equal(box[2],width)
 assert.equal(box[0]+box[2]/2,70)
 assert.equal(box[1]+box[3]/2,30)
 tools.children[3].onclick()
 assert.deepEqual(box,[-300,-120,600,240])
})
