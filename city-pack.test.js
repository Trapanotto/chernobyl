import test from 'node:test'
import assert from 'node:assert/strict'
import * as city from './src/city-data.js'
import {compactCity} from './tools/pack-city.mjs'
import {gzipSync} from 'node:zlib'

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
