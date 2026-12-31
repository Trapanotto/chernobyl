import {hallViews,blockViews,cityViews,yardViews} from './start-views.mjs'
import {icon} from "./icon.mjs"
// Build the public page separately. The development server and both offline
// editions keep their native ES modules and need no bundler.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {rmSync,unlinkSync,mkdirSync,readFileSync,readdirSync,writeFileSync,cpSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {deltaSky} from './pack-sky.mjs'
import {panorama} from '../src/sky.js'
import * as city from '../src/city-data.js'
import {compactCity} from './pack-city.mjs'
import {materials,deferredColors} from '../src/textures.js'
const root='_site',hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16)
const read=file=>readFileSync(file,'utf8')
const rev=hash(readdirSync('src').sort().filter(s=>s.endsWith('.js')).map(s=>read('src/'+s)).join('\n')+read('tools/site.mjs')+read('tools/pack-city.mjs')+read('tools/early.mjs')+read('tools/start-views.mjs')+JSON.stringify([hallViews,blockViews,cityViews,yardViews]))
const dir='app-'+rev
mkdirSync(root+'/'+dir,{recursive:true})
for(const name of ['assets','dist','README.md','SOURCES.md'])cpSync(name,root+'/'+name,{recursive:true})
const bundle=process.env.ESBUILD_BINARY_PATH||'esbuild'
if(execFileSync(bundle,['--version'],{encoding:'utf8'}).trim()!=='0.25.12')throw Error('Expected esbuild 0.25.12')
const css=execFileSync(bundle,['style.css','--minify','--charset=utf8'])
const stylesheet='style-'+hash(css)+'.css'
writeFileSync(root+'/'+stylesheet,css)
const metafile=root+'/bundle-meta.json'
// Bundle from an isolated copy to keep offline and development sources intact.
// Stable input paths let unchanged shared chunks keep their cache keys.
// The entry points stay together for worker URLs relative to main.js.
const stage=root+'/bundle-input'
mkdirSync(stage)
try{
 cpSync('src',stage,{recursive:true})
 // The city already lives in a shared chunk. Expose its generator only to
 // the waiting startup script, without a second copy or an extra request.
 const town=stage+'/prypjat.js'
 writeFileSync(town,read(town)+'\nglobalThis.offerScene?.(cityInParts,true)\n')
 // Keep both outdoor generators in the map chunk, already needed by main.
 const yard=stage+'/site.js',map=stage+'/map-dialog.js'
 writeFileSync(yard,read(yard)+'\nglobalThis.offerScene?.(siteInParts,false)\n')
 writeFileSync(map,read(map)+"\nimport './site.js'\n")
 writeFileSync(stage+'/city-data.js',compactCity(city))
 // The JS minifier treats shader templates as opaque text. Remove only
 // whole comment lines and indentation, preserving GLSL token boundaries.
 for(const file of ['shaders','nature-shaders','ground-shaders','light']){
   const path=stage+'/'+file+'.js'
   const source=read(path).replace(/^[ \t]*\/\/[^\r\n]*$/gm,'').replace(/^[ \t]+/gm,'')
   writeFileSync(path,source)
 }
 execFileSync(bundle,[stage+'/main.js',stage+'/forge.js',stage+'/plants-worker.js',stage+'/decals-worker.js','--bundle','--format=esm','--target=es2022','--charset=utf8','--minify','--splitting','--entry-names='+dir+'/[name]','--chunk-names=shared/[name]-[hash]','--outdir='+root,'--metafile='+metafile])
}finally{rmSync(stage,{recursive:true,force:true})}
const meta=JSON.parse(read(metafile))
unlinkSync(metafile)
const initial=new Set()
function preload(path){
 if(initial.has(path))return
 initial.add(path)
 for(const part of meta.outputs[path].imports)if(part.kind==='import-statement')preload(part.path)
}
// This dynamic chunk has no dependency on the walk or city. Queue it first
// and let the launch script start compilation before main.js is available.
const gpu=Object.keys(meta.outputs).find(file=>meta.outputs[file].entryPoint===stage+'/pipeline.js')
if(!gpu)throw Error('Missing GPU bootstrap')
preload(gpu)
preload(root+'/'+dir+'/main.js')
// The mobile renderer restores surface colours before vegetation. Keep them
// separate so the first sharp view doesn't wait for bark, leaves or terrain.
const late=new Set(materials.flatMap(name=>[name+'_nor_gl.webp',name+'_Rough.webp']))
const colors=new Set([...materials,'herringbone_parquet'].map(name=>name+'_Diffuse.webp'))
const webps=readdirSync('assets/mobile').filter(file=>file.endsWith('.webp')).sort()
const extra=new Set([...deferredColors].map(name=>name+'_Diffuse.webp'))
const group=file=>file.startsWith('flora_')?'foliage':late.has(file)?'details':extra.has(file)?'finish':colors.has(file)?'base':'nature'
const manifest={}
for(const sky of ['assets/mobile/'+panorama,'assets/'+panorama]){
 writeFileSync(root+'/'+sky+'.d2.gz',gzipSync(deltaSky(readFileSync(sky)),{level:9}))
}
for(const name of ['base','finish','foliage','nature','details']){
 const chunks=[],files={}
 let offset=0
 for(const file of webps){
   if(group(file)!==name)continue
   const bytes=readFileSync('assets/mobile/'+file)
   files[file]=[offset,bytes.length]
   chunks.push(bytes);offset+=bytes.length
 }
 const bytes=Buffer.concat(chunks),path='assets/'+name+'-'+hash(bytes)+'.bin'
 writeFileSync(root+'/'+path,bytes)
 manifest[path]={size:bytes.length,files}
}
const preview=readFileSync('assets/start.bin'),path='assets/start-'+hash(preview)+'.bin'
const files=JSON.parse(read('assets/start.json'))
const expected=[...webps.filter(file=>!late.has(file)),panorama]
let end=0
for(const file of expected){
 const [offset,length]=files[file]||[]
 if(offset!==end||!(length>0))throw Error('Refresh start pack: '+file)
 end+=length
}
if(end!==preview.length||end>128*1024)throw Error('Invalid mobile start pack')
writeFileSync(root+'/'+path,preview)
const start={[path]:{size:end,files}}
const cityModule=[...initial].find(path=>meta.outputs[path].inputs[stage+'/prypjat.js'])
if(!cityModule?.startsWith(root+'/shared/'))throw Error('Expected a shared city module')
// The small launch script schedules main.js after selecting the route.
if(!meta.outputs[cityModule].inputs[stage+'/site.js'])throw Error('Expected a shared outdoor module')
const links=[...initial].filter(path=>!path.endsWith('/main.js'))
 .map(path=>'<link rel="modulepreload" href="'+path.slice(root.length+1)+'">').join('\n  ')
// The GPU bootstrap splits the renderer into three extra modules. Measure
// their transfer cost as well as the number of requests in the critical path.
const jsBytes=[...initial].reduce((sum,file)=>sum+gzipSync(readFileSync(file)).length,0)
console.log('Initial JS (gzip) + preview',jsBytes+end,'bytes in',initial.size+1,'files')
if(initial.size>13||jsBytes+end>660*1024)throw Error('Public startup budget exceeded')
if(Object.values(manifest).reduce((n,p)=>n+p.size,0)>5*1024*1024)throw Error('Texture budget exceeded')
// The worker dependencies are already in the entry module's preload graph.
const dependencies=name=>meta.outputs[root+'/'+dir+'/'+name+'.js'].imports
 .filter(part=>initial.has(part.path)).map(part=>'./'+part.path.slice(root.length+1))
// The generated worker entry points contain only imports and a small
// message handler. Share the preloaded modules, skip a network round trip.
const entry=name=>{
 const source=read(root+'/'+dir+'/'+name+'.js')
 if(source.length>2048||!source.includes('../shared/'))throw Error('Check worker entry: '+name)
 return JSON.stringify(source)
}
const early=execFileSync(bundle,['tools/early.mjs','--bundle','--format=esm','--target=es2022','--minify',
 '--define:GPU_MODULE='+JSON.stringify('./'+gpu.slice(root.length+1)),
 '--define:YARD_VIEWS='+JSON.stringify(yardViews),'--define:CITY_MODULE='+JSON.stringify('./'+cityModule.slice(root.length+1)),'--define:CITY_VIEWS='+JSON.stringify(cityViews),
 '--define:MESH_ENTRY='+entry('forge'),'--define:PLANT_ENTRY='+entry('plants-worker'),'--define:ART_ENTRY='+entry('decals-worker'),
 '--define:BLOCK_VIEWS='+JSON.stringify(blockViews),'--define:PLANT_FILES='+JSON.stringify(dependencies('plants-worker')),
 '--define:HALL_VIEWS='+JSON.stringify(hallViews),'--define:APP_DIR='+JSON.stringify(dir+'/'),'--define:MESH_FILES='+JSON.stringify(dependencies('forge')),
 '--define:ART_FILES='+JSON.stringify(dependencies('decals-worker'))])
const page=read('index.html').replace(/<!-- modules -->[\s\S]*?<!-- \/modules -->/,links+
 '\n  <script type="module">'+early+'</script>'+
 '\n  <link rel="preload" as="fetch" crossorigin="anonymous" href="'+path+'">'+
 '\n  <script id="previewPack" type="application/json">'+JSON.stringify(start)+'</script>'+
 '\n  <script id="texturePacks" type="application/json">'+JSON.stringify(manifest)+'</script>')
 .replace('href="style.css"','href="'+stylesheet+'"')
 .replace('<script type="module" src="src/main.js"></script>','')
 .replace("</head>",'<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><script type="module" src="install.js"></script></head>')
writeFileSync(root+'/index.html',page)
for(const name of ['sw.js','install.js'])cpSync('tools/'+name,root+'/'+name)
const icons=[192,512].map(size=>{
 const src='icon-'+size+'.png'
 writeFileSync(root+'/'+src,icon(size))
 return {src,sizes:size+'x'+size,type:'image/png'}
})
writeFileSync(root+'/app.webmanifest',JSON.stringify({name:'Block 4 und Prypjat',short_name:'Block 4',
 lang:'de',start_url:'./',scope:'./',display:'standalone',background_color:'#0d191d',theme_color:'#0d191d',icons}))
