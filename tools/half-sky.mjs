import {radiance} from '../src/sky.js'
export function halfSky(bytes){
const sky=radiance(bytes),w=sky.w/2,h=sky.h/2,rows=[Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y '+h+' +X '+w+'\n')]
for(let y=0;y<h;y++){
  const row=[Buffer.alloc(w),Buffer.alloc(w),Buffer.alloc(w),Buffer.alloc(w)]
  for(let x=0;x<w;x++){
    const c=[0,1,2].map(k=>[0,1].reduce((s,j)=>s+[0,1].reduce((t,i)=>t+sky.pixels[((2*y+j)*sky.w+2*x+i)*4+k],0),0)/4),m=Math.max(...c)
    if(m<1e-32)continue
    const e=Math.floor(Math.log2(m))+1;for(let k=0;k<3;k++)row[k][x]=Math.min(255,c[k]*2**(8-e));row[3][x]=e+128
  }
  const out=[2,2,w>>8,w&255]
  for(const line of row)for(let x=0;x<w;){
    let n=1;while(n<127&&x+n<w&&line[x+n]===line[x])n++
    if(n>2){out.push(128+n,line[x]);x+=n;continue}
    const start=x;x++;while(x<w&&x-start<128&&!(line[x]===line[x+1]&&line[x]===line[x+2]))x++
    out.push(x-start,...line.subarray(start,x))
  }
  rows.push(Buffer.from(out))
}
return Buffer.concat(rows)
}
