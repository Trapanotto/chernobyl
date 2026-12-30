// Offline packaging. Blob URLs keep ES modules intact without file:// requests.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { deltaSky } from './tools/pack-sky.mjs'
import { compactCity } from './tools/pack-city.mjs'
import * as city from './src/city-data.js'
import { panorama } from './src/sky.js'
import { materials } from './src/textures.js'
import { floraFiles } from './src/flora-gl.js'
import { soilFiles } from './src/ground.js'
import { cast, castFile, castLayers, layerFile } from './src/cast.js'
const text=path=>readFileSync(path,'utf8').replace(/^\uFEFF/,'')
// Worker modules cannot see the document's import map. Embed their
// small dependency trees as absolute URLs, including under file://.
const moduleURL=js=>'data:text/javascript;charset=utf-8;base64,'+Buffer.from(js).toString('base64')
function workerModule(name,parents=[]){
 if(parents.includes(name))throw Error('Circular offline worker dependency: '+name)
 return moduleURL(text('src/'+name).replace(/(from\s+)(['"])\.\/([\w-]+\.js)\2/g,
   (_,prefix,quote,file)=>prefix+quote+workerModule(file,[...parents,name])+quote))
}
const plantWorker=workerModule('plants-worker.js')
const decalsWorker=workerModule('decals-worker.js')
const imports={}
for(const name of readdirSync('src').sort().filter(name=>name.endsWith('.js'))){
  if(name.endsWith('-worker.js'))continue
  const js=name==='city-data.js'?compactCity(city):text('src/'+name)
  imports['block04/'+name]=js.replace(/(from\s+|import\()(['"])\.\//g,'$1$2block04/')
}
const template=text('index.html').replace(/\s*<!-- modules -->[\s\S]*?<!-- \/modules -->/,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+text('style.css')+'</style>')
// Link the offline mesh worker from the same blobs as the game. Emit its
// dependencies first so that the worker needs no document import map.
const linked=new Set()
function linkMesh(name,parents=[]){
 if(linked.has(name))return
 if(parents.includes(name))throw Error('Circular mesh import: '+name)
 for(const [,dependency] of imports[name].matchAll(/from\s+['"](block04\/[\w-]+\.js)['"]/g)){
   linkMesh(dependency,[...parents,name])
 }
 linked.add(name)
}
linkMesh('block04/forge.js')
// File pages cannot always start blob workers. Let the data-URL worker
// own the module blobs it imports. They expire when the worker terminates.
function meshLoader(){
 self.onmessage=({data})=>load(data).catch(()=>self.postMessage(null))
 async function load(data){
  const imports={}
  for(const [name,source] of data){
    const js=source.replace(/(from\s+)(['"])(block04\/[\w-]+\.js)\2/g,(_,prefix,q,key)=>prefix+q+imports[key]+q)
    imports[name]=URL.createObjectURL(new Blob([js],{type:'text/javascript'}))
  }
  await import(imports['block04/forge.js'])
 }
}
// Keep the URLs short even for modules imported by many other modules.
// The page owns the blobs until unload, including for later dynamic imports.
const importMap=`<script>{
 const imports=${JSON.stringify(imports).replaceAll('<','\\u003c')}
 globalThis.embeddedMeshSources=${JSON.stringify([...linked])}.map(name=>[name,imports[name]])
 globalThis.embeddedMeshWorker=${JSON.stringify(moduleURL('('+meshLoader.toString()+')()'))}
 for(const name in imports)imports[name]=URL.createObjectURL(new Blob([imports[name]],{type:'text/javascript'}))
 const map=document.createElement('script')
 map.type="importmap"
 map.textContent=JSON.stringify({imports})
 document.head.appendChild(map)
}</script>\n`
const files=['herringbone_parquet_Diffuse.jpg']
for(const material of materials)for(const type of ['Diffuse','nor_gl','Rough'])files.push(material+'_'+type+'.jpg')
for(const [,,name] of [...floraFiles,...soilFiles])files.push(name+'.jpg')

function bundle(compact){
  const images={},folder=compact?'assets/mobile/':'assets/offline/'
  for(const file of files){
    const small=folder+file.replace('.jpg','.webp')
    // Full-resolution maps without a smaller copy retain the original JPEG.
    // The compact bundle must use the matching half-size maps throughout.
    const packed=compact||existsSync(small)
    images[file]='data:image/'+(packed?'webp':'jpeg')+';base64,'+readFileSync(packed?small:'assets/'+file).toString('base64')
  }
  if(cast.shown){
    for(let i=0;i<castLayers;i++)images[layerFile(i)]='data:image/webp;base64,'+readFileSync('assets/'+layerFile(i)).toString('base64')
    images[castFile]='data:application/gzip;base64,'+readFileSync('assets/'+castFile).toString('base64')
  }
  const sky=readFileSync((compact?folder:'assets/')+panorama)
  const packedSky=gzipSync(deltaSky(sky),{level:9})
  packedSky[9]=255 // RFC 1952 OS = unknown, identical header on macOS and Linux.
  images[panorama]='data:application/gzip;base64,'+packedSky.toString('base64')
  const page=compact?template.replace('<html lang="de">','<html lang="de" data-textures="compact">')
    .replace('</title>',' · Kompakt</title>'):template
  const html=page.replace(/<script type="module" src="src\/main.js"><\/script>[\s\S]*?<\/script>/,()=>
    importMap+'<script>globalThis.embeddedPlantsWorker='+JSON.stringify(plantWorker)+'</script>\n'+
    '<script>globalThis.embeddedDecalsWorker='+JSON.stringify(decalsWorker)+'</script>\n'+
    '<script>globalThis.embeddedAudio='+JSON.stringify(readFileSync('assets/sound-v1.mp3').toString('base64'))+'</script>\n'+
    '<script>globalThis.embeddedTextures='+JSON.stringify(images)+'</script>\n'+
    '<script type="module">import "block04/main.js"</script>')
  if(html.includes('src/main.js')||!html.includes('type="importmap"'))throw Error('Offline entry point missing')
  const file=compact?'dist/Block-04-Kompakt.html':'dist/Block-04.html'
  const size=Buffer.byteLength(html)/1048576
  writeFileSync(file,html)
  console.log(file+'  '+size.toFixed(1)+' MiB')
  if(size>=50)console.warn('Over 50 MiB: GitHub warns about files this large. Run tools/pack-textures.mjs.')
}
mkdirSync('dist',{recursive:true})
bundle(false)
bundle(true)
