// The main renderer can compile and prepare the scene while this canvas paints.
import {atlas} from './textures.js'
self.onmessage=async({data:scale})=>{
 self.postMessage('started')
 try{
  const canvas=atlas(scale,(w,h)=>new OffscreenCanvas(w,h))
  const image=await createImageBitmap(canvas,{premultiplyAlpha:'none'})
  self.postMessage(image,[image])
 }catch{self.postMessage(null)}
}
