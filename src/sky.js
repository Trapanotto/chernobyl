// Radiance RGBE, standard per-channel run-length encoding.
export const panorama='evening_road_01_puresky_2k.hdr'
export function rgbeRows(bytes){
 const header=new TextDecoder().decode(bytes.subarray(0,512))
 const match=/-Y (\d+) \+X (\d+)\r?\n/.exec(header)
 if(!match)throw Error('HDR-Format')
 const h=Number(match[1]),w=Number(match[2]),green=header.startsWith("#?BLOCK04-D2\n")
 const delta=green||header.startsWith("#?BLOCK04-D1\n")
 let ptr=match.index+match[0].length
 if(delta&&bytes.length-ptr!==w*h*4)throw Error('HDR-Daten')
 const row=new Uint8Array(w*4)
 function read(y){
   if(green){
     // Restore all four planes in one pass. Uint8Array wraps both the
     // horizontal differences and the signed offsets from green.
     const start=ptr+y*w,n=w*h
     let r=0,g=0,b=0,e=0
     for(let x=0;x<w;x++){
       const i=start+x
       r+=bytes[i];g+=bytes[i+n];b+=bytes[i+2*n];e+=bytes[i+3*n]
       row[x]=r+g;row[x+w]=g;row[x+2*w]=b+g;row[x+3*w]=e
     }
     return row
   }
   if(delta){
     // The web pack stores each channel separately, restarting at every row.
     for(let c=0;c<4;c++){
       const start=ptr+(c*h+y)*w
       let value=0
       for(let x=0;x<w;x++)row[c*w+x]=value+=bytes[start+x]
     }
     return row
   }
   if(bytes[ptr++]!==2||bytes[ptr++]!==2||bytes[ptr++]*256+bytes[ptr++]!==w)throw Error('HDR-Zeile')
   for(let k=0;k<4; k++){
     let i=k*w
     while(i<(k+1)*w){
      const n=bytes[ptr++]
      if(!n)throw Error('HDR-Daten')
      if(n>128){row.fill(bytes[ptr++],i,i+n-128);i+=n-128}
      else{row.set(bytes.subarray(ptr,ptr+n),i);i+=n;ptr+=n}
     }
   }
   return row
 }
 return {w,h,read}
}
const scales=Float32Array.from({length:256},(_,e)=>2**(e-136))
// Read the panorama in order. The caller consumes each strip before the
// next one reuses the buffer, including the shorter final strip.
export function skyStrips(bytes,rows=24,Format=globalThis.Float16Array??Float32Array){
 const {w,h,read}=rgbeRows(bytes),pixels=new Format(w*Math.min(rows,h)*4)
 let y=0
 function next(){
  const top=y,end=Math.min(h,y+rows)
  for(;y<end;y++){
    const row=read(y)
    for(let x=0;x<w;x++){
     const f=scales[row[3*w+x]],i=4*((y-top)*w+x)
     pixels[i]=Math.min(30000,row[x]*f)
     pixels[i+1]=Math.min(30000,row[w+x]*f)
     pixels[i+2]=Math.min(30000,row[2*w+x]*f)
     pixels[i+3]=1
    }
  }
  return {top,height:y-top,pixels:pixels.subarray(0,(y-top)*w*4)}
 }
 return {w,h,next}
}
export function radiance(bytes,Format=Float32Array){
 const {w,h,next}=skyStrips(bytes,Infinity,Format)
 return {pixels:next().pixels,w,h}
}

// Decode directly at the precision of the RGBA16F sky texture. Asset tools
// keep the Float32 default, as do browsers without native half precision.
export const skyForUpload=bytes=>radiance(bytes,globalThis.Float16Array??Float32Array)
