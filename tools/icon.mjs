import {crc32,deflateSync} from 'node:zlib'

// Generate the app mark at native resolution without an image dependency.
function uint(n){
 const bytes=Buffer.alloc(4)
 bytes.writeUInt32BE(n)
 return bytes
}
function chunk(type,data){
 const bytes=Buffer.concat([Buffer.from(type),data])
 return Buffer.concat([uint(data.length),bytes,uint(crc32(bytes))])
}
export function icon(size){
 const rows=Buffer.alloc((1+3*size)*size)
 let i=0
 for(let y=0;y<size;y++){
   i++
   for(let x=0;x<size;x++){
     const a=x*100/size,b=y*100/size,r=Math.hypot(a-50,b-50)
     const four=(a>=55&&a<64&&b>=24&&b<76)||(a>=27&&a<72&&b>=54&&b<63)||
       (b>=24&&b<55&&a+b*.77>=69&&a+b*.77<80)
     rows.set(four?[255,196,117]:r>39&&r<41?[116,225,200]:[13,25,29],i)
     i+=3
   }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
   chunk('IHDR',Buffer.concat([uint(size),uint(size),Buffer.from([8,2,0,0,0])])),
   chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))])
}
