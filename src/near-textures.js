// Material numbers in geometry.js and shaders.js, mapped to the colour array.
export function colourLayer(kind){
 if(kind>=0&&kind<=11)return kind
 if(kind>=21&&kind<=25)return kind-9
 if(kind===19||kind===20||kind===35)return 15
 if(kind===26)return 17
 return -1
}
// An 8 × 4 × 8 m cell retains a bit mask, never the mesh or the instance buffer.
// Include the extents of rotated walls. Ignore tiny trim and distant scenery.
const cell=x=>Math.floor(x/8),floor=y=>Math.floor(y/4)
const key=(x,y,z)=>x+4096*z+16777216*y
export function indexSurfaces(batch){
 const grid=new Map()
 function include(sets){
   for(const values of Object.values(sets))for(let i=0;i<values.length;i+=20){
     const layer=colourLayer(values[i+3])
     if(layer<0)continue
     const x=values[i+12],y=values[i+13],z=values[i+14]
     const w=Math.abs(values[i])+Math.abs(values[i+4])+Math.abs(values[i+8])
     const h=Math.abs(values[i+1])+Math.abs(values[i+5])+Math.abs(values[i+9])
     const d=Math.abs(values[i+2])+Math.abs(values[i+6])+Math.abs(values[i+10])
     if(w*h+w*d+h*d<1||Math.max(w,h,d)>120)continue
     for(let u=cell(x-w*.5);u<=cell(x+w*.5);u++)
       for(let v=floor(y-h*.5);v<=floor(y+h*.5);v++)
         for(let t=cell(z-d*.5);t<=cell(z+d*.5);t++){
           const id=key(u,v,t)
           grid.set(id,(grid.get(id)||0)|(1<<layer))
         }
   }
 }
 include(batch.sets)
 if(batch.inner)include(batch.inner.sets)
 for(const sets of batch.rooms?.values()||[])include(sets)
 return ([x,y,z])=>grid.get(key(cell(x),floor(y),cell(z)))||0
}

// Only one optional download at a time. Re-evaluate on every visit so a
// previous room cannot queue downloads while the visitor is elsewhere.
export function proximity(load){
 let busy=false,seen=0,after=0
 return (area,eye,time)=>{
   if(!area||busy||time<after)return
   after=time+.6
   const mask=area(eye)&~seen
   if(!mask)return
   const layer=31-Math.clz32(mask&-mask)
   seen|=1<<layer
   busy=true
   load(layer).catch(()=>{}).finally(()=>{busy=false})
 }
}
