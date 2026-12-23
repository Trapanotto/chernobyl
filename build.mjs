// Offline packaging. Data URLs keep ES modules intact and remove file:// cross-origin requests.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { panorama } from './src/sky.js'
import { materials } from './src/textures.js'
import { floraFiles } from './src/flora-gl.js'
import { soilFiles } from './src/ground.js'
const text=path=>readFileSync(path,'utf8').replace(/^\uFEFF/,'')
const imports={},images={}
for(const name of readdirSync('src').filter(name=>name.endsWith('.js'))){
  const js=text('src/'+name).replaceAll("from './","from 'block04/")
  imports['block04/'+name]='data:text/javascript;charset=utf-8;base64,'+Buffer.from(js).toString('base64')
}
for(const material of materials) for(const type of ['Diffuse','nor_gl','Rough']){
  const file=material+'_'+type+'.jpg'
  images[file]='data:image/jpeg;base64,'+readFileSync('assets/'+file).toString('base64')
}
for(const [,,name] of [...floraFiles,...soilFiles])images[name+'.jpg']='data:image/jpeg;base64,'+readFileSync('assets/'+name+'.jpg').toString('base64')
// Lossless compression keeps the self-contained file well under GitHub's 100 MB limit.
images['herringbone_parquet_Diffuse.jpg']='data:image/jpeg;base64,'+readFileSync('assets/herringbone_parquet_Diffuse.jpg').toString('base64')
images[panorama]='data:application/gzip;base64,'+gzipSync(readFileSync('assets/'+panorama),{level:9}).toString('base64')
const html=text('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+text('style.css')+'</style>')
  .replace(/<script type="module" src="src\/main.js"><\/script>[\s\S]*?<\/script>/,()=>
   '<script type="importmap">'+JSON.stringify({imports})+'</script>\n'+
   '<script>globalThis.embeddedTextures='+JSON.stringify(images)+'</script>\n'+
   '<script type="module">import "block04/main.js"</script>')
if(html.includes('src/main.js')||!html.includes('type="importmap"'))throw Error('Offline entry point missing')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Block-04.html',html)
console.log('dist/Block-04.html  '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB')
