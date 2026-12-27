// Keep still leaves on the GPU while the moving subset changes every frame.
// A full upload (scene, era, capture or final pose) resets both subsets.
export function createDoorUpload(upload,release){
 let still=[],animated=[],previous=null
 return (batch,moving,buildStill)=>{
   if(!moving||previous?.size!==moving.size||[...moving].some(i=>!previous.has(i))){
     release(still)
     still=moving?upload(buildStill()):[]
     previous=moving?new Set(moving):null
   }
   release(animated)
   animated=upload(batch)
   return still.length?still.concat(animated):animated
 }
}
