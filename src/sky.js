// Radiance RGBE, standard per-channel run-length encoding.
export const panorama='evening_road_01_puresky_2k.hdr'
export function radiance(bytes){
 const header=new TextDecoder().decode(bytes.subarray(0,512))
 const match=/-Y (\d+) \+X (\d+)\r?\n/.exec(header)
 if(!match)throw Error('HDR-Format')
 const h=Number(match[1]),w=Number(match[2]),pixels=new Float32Array(w*h*4),row=new Uint8Array(w*4)
 let ptr=match.index+match[0].length
 for(let y=0;y<h;y++){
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
   for(let x=0;x<w;x++){
    const f=2**(row[3*w+x]-136),i=4*(y*w+x)
    for(let c=0;c<3;c++)pixels[i+c]=Math.min(30000,row[c*w+x]*f)
    pixels[i+3]=1
   }
 }
 return {pixels,w,h}
}
