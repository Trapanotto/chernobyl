// Run after pack-textures.mjs with sharp installed. Site builds only need the output.
import {createRequire} from 'node:module'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {materials} from '../src/textures.js'
import {panorama} from '../src/sky.js'
import {halfSky} from './half-sky.mjs'
const sharp=createRequire(import.meta.url)('sharp')
const late=new Set(materials.flatMap(name=>[name+'_nor_gl.webp',name+'_Rough.webp']))
const root='assets/mobile/',chunks=[],files={}
let offset=0
function add(name,bytes){
 files[name]=[offset,bytes.length]
 chunks.push(bytes)
 offset+=bytes.length
}
for(const file of readdirSync(root).sort()){
 if(!file.endsWith('.webp')||late.has(file))continue
 const size=file.startsWith('flora_')?256:96
 add(file,await sharp(root+file).resize(size,size).webp({quality:62,effort:6}).toBuffer())
}
add(panorama,halfSky(halfSky(halfSky(readFileSync(root+panorama)))))
writeFileSync('assets/start.bin',Buffer.concat(chunks))
writeFileSync('assets/start.json',JSON.stringify(files,null,1)+'\n')
console.log(offset,'bytes')
