// Preserve the original RGBE bytes and group neighbouring differences for gzip.
import {rgbeRows} from '../src/sky.js'
export function deltaSky(bytes){
 const {w,h,read}=rgbeRows(bytes),planes=Buffer.alloc(w*h*4)
 for(let y=0;y<h;y++){
   const row=read(y)
   for(let c=0;c<4;c++){
     const start=(c*h+y)*w
     let last=0
     for(let x=0;x<w;x++){
       const value=row[c*w+x]
       planes[start+x]=value-last
       last=value
     }
   }
 }
 return Buffer.concat([Buffer.from('#?BLOCK04-D1\n-Y '+h+' +X '+w+'\n'),planes])
}
