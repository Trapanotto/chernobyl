import test from 'node:test'
import assert from 'node:assert/strict'
import * as city from './src/city-data.js'
import {compactCity} from './tools/pack-city.mjs'
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

test('Both standalone import maps expose packed city data and lazy modules as local scripts',async()=>{
 for(const edition of ['Block-04','Block-04-Kompakt']){
   const html=readFileSync('dist/'+edition+'.html','utf8')
   const source=html.match(/<script>(\{\s*const imports=.*?)<\/script>/s)?.[1]
   assert.ok(source)
   const blobs=new Map()
   let map
   runInNewContext(source,{
     Blob,URL:{createObjectURL(blob){
       const url='blob:local/'+blobs.size
       blobs.set(url,blob)
       return url
     }},
     document:{createElement:name=>({name}),head:{appendChild:element=>{map=element}}}
   })
   assert.equal(map.name,'script')
   assert.equal(map.type,'importmap')
   const {imports}=JSON.parse(map.textContent)
   for(const name of ['main','map-dialog','photo-dialog','city-data']){
     const blob=blobs.get(imports['block04/'+name+'.js'])
     assert.equal(blob.type,'text/javascript')
     if(name==='city-data')assert.equal(await blob.text(),compactCity(city))
   }
 }
})

test('Published city coordinates, addresses, identifiers and order match editable data',async()=>{
 const code=compactCity(city)
 const actual=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
 assert.deepEqual({...actual},{...city})
 assert.ok(gzipSync(code).length<gzipSync(JSON.stringify(city)).length*.8)
})

test('City packing rejects incomplete pairs or loss of precision',()=>{
 assert.throws(()=>compactCity({woods:[[0]]}),/coordinate/)
 assert.throws(()=>compactCity({woods:[[1.23,0]]}),/decimetres/)
})
