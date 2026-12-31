import {renderScale} from './quality.js'

// Size-dependent HDR resources. Views borrow a texture from an earlier pass
// and own only their framebuffer. Recreate only when the layout changes.
export function createTargets(gl,texture,mobile){
 const {TEXTURE_2D:D,TEXTURE_2D_ARRAY:A,FRAMEBUFFER:FB,DEPTH_ATTACHMENT:DEP,COLOR_ATTACHMENT0:RGB}=gl
 const limit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
 let targets={},maps,shadowSize
 /** Colour target, optionally with depth, mip levels and further colour outputs. */
 function target(w,h,z=false,mip=false,more=[]){
   const tex=texture(D,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   gl.texStorage2D(D,mip?1+Math.floor(Math.log2(Math.max(w,h))):1,gl.RGBA16F,w,h)
   const fb=gl.createFramebuffer()
   gl.bindFramebuffer(FB,fb)
   gl.framebufferTexture2D(FB,RGB,D,tex,0)
   const extra=more.map((format,i)=>{
    if(!format)return null
    const t=texture(D,gl.NEAREST);gl.texStorage2D(D,1,format,w,h);gl.framebufferTexture2D(FB,RGB+1+i,D,t,0);return t
   })
   if(more.length)gl.drawBuffers([RGB,...more.map((format,i)=>format?RGB+1+i:gl.NONE)])
   let depth
   if(z){
    depth=texture(D,gl.NEAREST)
    gl.texStorage2D(D,1,gl.DEPTH_COMPONENT24,w,h)
    gl.framebufferTexture2D(FB,DEP,D,depth,0)
   }
   if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer wird nicht unterstützt')
   return {w,h,tex,depth,fb,extra}
 }
 /** Integer target for the packed scene outputs. */
 function rawTarget(w,h,depth){
  const tex=texture(D,gl.NEAREST);gl.texStorage2D(D,1,gl.RGBA32UI,w,h)
  let own;if(!depth){own=depth=texture(D,gl.NEAREST);gl.texStorage2D(D,1,gl.DEPTH_COMPONENT24,w,h)}
  const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb)
  gl.framebufferTexture2D(FB,RGB,D,tex,0);gl.framebufferTexture2D(FB,DEP,D,depth,0)
  return {w,h,tex,depth:own,z:depth,fb,extra:[]}
 }
 /** Single-output view of an existing colour texture, optionally with depth. */
 function colourView(t,depth=null){
  const fb=gl.createFramebuffer();gl.bindFramebuffer(FB,fb)
  gl.framebufferTexture2D(FB,RGB,D,t.tex,0)
  if(depth)gl.framebufferTexture2D(FB,DEP,D,depth,0)
  return {w:t.w,h:t.h,fb,tex:t.tex,borrowed:true,extra:[]}
 }

 function shadows(size){
   if(size===shadowSize)return
   if(maps)gl.deleteTexture(maps)
   maps=texture(A)
   gl.texStorage3D(A,1,gl.DEPTH_COMPONENT24,size,size,5)
   gl.texParameteri(A,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
   gl.texParameteri(A,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
   shadowSize=size
 }
 function resize(width,height,dpr,look,quality){
   const {tier,occlusion,mirror}=quality
   const blur=quality.blur&&look.blur>0
   const scale=Math.min(limit/Math.max(width,height),renderScale(mobile,tier,quality.scale,dpr,width*height)*look.scale)
   const w=Math.max(16,Math.floor(width*scale)),h=Math.max(16,Math.floor(height*scale))
   const mw=Math.max(2,Math.floor(w*mirror)),mh=Math.max(2,Math.floor(h*mirror))
   const size=Math.min(limit,mobile||!occlusion?1024:tier===5?3072:2048)
   if(size===shadowSize&&w===targets.frame.w&&h===targets.frame.h&&!!targets.blurred===blur&&
      !!targets.bounce===!!occlusion&&(mirror?targets.mirror?.w===mw&&targets.mirror.h===mh:!targets.mirror))return targets
   for(const t of Object.values(targets).flat()){
     gl.deleteFramebuffer(t.fb)
     if(!t.borrowed)for(const x of [t.tex,t.depth,...t.extra])if(x)gl.deleteTexture(x)
   }
   shadows(size)
   const F=gl.RGBA16F,hw=w>>1,hh=h>>1
   // The lean path needs only velocity, no normals, reflectance or HDR pyramid.
   // Keep location 2 for motion so all pipelines use the same unpack program.
   const frame=target(w,h,true,!!occlusion,occlusion?[F,F]:[null,gl.RG16F])
   gl.framebufferTexture2D(FB,DEP,D,null,0)
   const raw=rawTarget(w,h,frame.depth)
   const bounce=occlusion?target(hw,hh,false,false,[F]):null
   targets={
     frame,raw,light:colourView(frame,frame.depth),
     next:target(w,h),previous:target(w,h),current:target(w,h,false,false,[F]),
     ...(bounce?{bounce,bounceCalm:target(hw,hh,false,false,[F])}:{}),
     halo:[...(bounce?[colourView(bounce)]:[]),...(bounce?[2,3,4,5,6]:[2,3,4,5]).map(k=>target(Math.max(2,w>>k),Math.max(2,h>>k)))]
   }
   if(mirror){
     targets.mirror=target(mw,mh,false,true)
     targets.rawMirror=rawTarget(mw,mh)
     targets.mirrorLight=colourView(targets.mirror,targets.rawMirror.z)
   }
   if(blur){
     targets.tile=target(Math.ceil(w/20),Math.ceil(h/20))
     targets.tileWide=target(Math.ceil(w/20),Math.ceil(h/20))
     // Temporal AA is finished with current colour. Blur reads velocity only.
     targets.blurred=colourView(targets.current)
   }
   return targets
 }
 return {target,rawTarget,resize,get maps(){return maps},get shadowSize(){return shadowSize}}
}
