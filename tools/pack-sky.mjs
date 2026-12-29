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
       // Red and blue usually track green. Subtract it before horizontal
       // differencing so gzip sees longer runs of small residuals.
       const value=row[c*w+x]-(c===0||c===2?row[w+x]:0)
       planes[start+x]=value-last
       last=value
     }
   }
 }
 return Buffer.concat([Buffer.from('#?BLOCK04-D2\n-Y '+h+' +X '+w+'\n'),planes])
}
