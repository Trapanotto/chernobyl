// Offline packaging. Data URLs keep ES modules intact and remove file:// cross-origin requests.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { panorama } from './src/sky.js'
import { materials } from './src/textures.js'
import { floraFiles } from './src/flora-gl.js'
import { soilFiles } from './src/ground.js'
import { cast, castFile, castLayers, layerFile } from './src/cast.js'
const text=path=>readFileSync(path,'utf8').replace(/^\uFEFF/,'')
const imports={},images={}
// tools/pack-textures.mjs writes smaller WebP copies. Textures without a copy go in unchanged.
function embed(file){
  const small='assets/offline/'+file.replace('.jpg','.webp'),packed=existsSync(small)
  images[file]='data:image/'+(packed?'webp':'jpeg')+';base64,'+readFileSync(packed?small:'assets/'+file).toString('base64')
}
for(const name of readdirSync('src').filter(name=>name.endsWith('.js'))){
  const js=text('src/'+name).replaceAll("from './","from 'block04/")
  imports['block04/'+name]='data:text/javascript;charset=utf-8;base64,'+Buffer.from(js).toString('base64')
}
for(const material of materials) for(const type of ['Diffuse','nor_gl','Rough']){
  embed(material+'_'+type+'.jpg')
}
for(const [,,name] of [...floraFiles,...soilFiles])embed(name+'.jpg')
embed('herringbone_parquet_Diffuse.jpg')
if(cast.shown)for(let i=0;i<castLayers;i++)images[layerFile(i)]='data:image/webp;base64,'+readFileSync('assets/'+layerFile(i)).toString('base64')
if(cast.shown)images[castFile]='data:application/gzip;base64,'+readFileSync('assets/'+castFile).toString('base64')
images[panorama]='data:application/gzip;base64,'+gzipSync(readFileSync('assets/'+panorama),{level:9}).toString('base64')
const html=text('index.html').replace(/\s*<!-- modules -->[\s\S]*?<!-- \/modules -->/,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+text('style.css')+'</style>')
  .replace(/<script type="module" src="src\/main.js"><\/script>[\s\S]*?<\/script>/,()=>
   '<script type="importmap">'+JSON.stringify({imports})+'</script>\n'+
   '<script>globalThis.embeddedTextures='+JSON.stringify(images)+'</script>\n'+
   '<script type="module">import "block04/main.js"</script>')
if(html.includes('src/main.js')||!html.includes('type="importmap"'))throw Error('Offline entry point missing')
mkdirSync('dist',{recursive:true})
const size=Buffer.byteLength(html)/1048576
writeFileSync('dist/Block-04.html',html)
console.log('dist/Block-04.html  '+size.toFixed(1)+' MiB')
if(size>=50)console.warn('Over 50 MiB: GitHub warns about files this large. Run tools/pack-textures.mjs.')
