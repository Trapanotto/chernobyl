// Smaller copies of the textures for the offline file (needs ffmpeg). The online version keeps the originals.
// Run again after changing a JPEG in assets/, then run build.mjs.
import {execFile} from 'node:child_process'
import {mkdirSync,readdirSync,statSync,rmSync} from 'node:fs'
import {promisify} from 'node:util'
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
