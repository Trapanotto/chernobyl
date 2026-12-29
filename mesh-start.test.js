import test from 'node:test'
import assert from 'node:assert/strict'
import {meshes,furnishings} from './src/geometry.js'
import {buildWorld} from './src/world.js'

test('The opening hall uses only core shapes and the two libraries restore every vertex',()=>{
 const core=meshes(false),extra=furnishings(),all=meshes()
 for(const key in buildWorld(0).batch.sets)assert.ok(key in core,key)
 for(const key in extra)assert.ok(!(key in core),key)
 assert.deepEqual({...core,...extra},all)
})
