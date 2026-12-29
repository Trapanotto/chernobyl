// The main renderer can compile and prepare the scene while this canvas paints.
import {atlas} from './textures.js'
import {artwork} from './paintings.js'
const makeCanvas=(w,h)=>new OffscreenCanvas(w,h)
const bitmap=canvas=>createImageBitmap(canvas,{premultiplyAlpha:'none'})
self.onmessage=async({data:{scale,size}})=>{
 self.postMessage('started')
 try{
  const sheet=await bitmap(atlas(scale,makeCanvas))
  // Keep large HD canvases out of the worker's peak allocation.
  const paintings=size<=512?await Promise.all(artwork(size,makeCanvas).map(bitmap)):[]
  self.postMessage({sheet,paintings},[sheet,...paintings])
 }catch{self.postMessage(null)}
}
