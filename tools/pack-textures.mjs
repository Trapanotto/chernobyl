// Smaller copies of the textures (needs ffmpeg). The JPEG files in assets/ remain the source.
// Run again after changing a JPEG in assets/, then run build.mjs.
import {execFile} from 'node:child_process'
import {mkdirSync,readdirSync,readFileSync,statSync,rmSync,writeFileSync} from 'node:fs'
import {promisify} from 'node:util'
import {gzipSync} from 'node:zlib'
const run=promisify(execFile),from='assets/',to='assets/offline/'
mkdirSync(to,{recursive:true})
const files=readdirSync(from).filter(name=>name.endsWith('.jpg')&&!name.startsWith('flora_'))
let before=0,after=0,kept=0
async function pack(name){
  const {stdout}=await run('ffprobe',['-v','error','-show_entries','stream=pix_fmt','-of','csv=p=0',from+name])
  // WebP halves the colour resolution. Normal maps stored at full colour resolution would lose relief.
  if(stdout.includes('444')){kept++;return}
  const target=to+name.replace('.jpg','.webp')
  await run('ffmpeg',['-v','error','-y','-i',from+name,'-c:v','libwebp','-quality','96','-compression_level','6',target])
  const a=statSync(from+name).size,b=statSync(target).size
  if(b>=a){rmSync(target);kept++;return}
  before+=a;after+=b
}
await Promise.all(Array.from({length:4},async()=>{while(files.length)await pack(files.pop())}))
console.log((before/1048576).toFixed(1)+' MiB -> '+(after/1048576).toFixed(1)+' MiB, '+kept+' unchanged')
// The program reads from this list which textures have a packed copy.
const names=readdirSync(to).filter(name=>name.endsWith('.webp')).map(name=>name.replace('.webp','.jpg')).sort()
writeFileSync('src/compact.js','// Textures with a packed copy in assets/offline. Written by tools/pack-textures.mjs.\nexport const compact=new Set('+JSON.stringify(names).replaceAll('"',"'")+')\n')
writeFileSync(from+'evening_road_01_puresky_2k.hdr.gz',gzipSync(readFileSync(from+'evening_road_01_puresky_2k.hdr'),{level:9}))
// Phones get copies with half the edge length, also as WebP.
const small='assets/mobile/',queue=readdirSync(from).filter(name=>name.endsWith('.jpg'))
mkdirSync(small,{recursive:true})
await Promise.all(Array.from({length:4},async()=>{
  while(queue.length){
    const name=queue.pop(),edge=name.startsWith('flora_')?1024:512
    await run('ffmpeg',['-v','error','-y','-i',from+name,'-vf','scale='+edge+':'+edge+':flags=lanczos','-c:v','libwebp','-quality',name.includes('nor_gl')?'90':'84','-compression_level','6',small+name.replace('.jpg','.webp')])
  }
}))
// The sky with every second pixel in both directions, in the same format as the original.
const {radiance,panorama}=await import('../src/sky.js'),sky=radiance(readFileSync(from+panorama)),w=sky.w/2,h=sky.h/2,rows=[Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y '+h+' +X '+w+'\n')]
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
writeFileSync(small+panorama,Buffer.concat(rows))
const phone=readdirSync(small).reduce((s,n)=>s+statSync(small+n).size,0)
console.log('phones: '+(phone/1048576).toFixed(1)+' MiB')
