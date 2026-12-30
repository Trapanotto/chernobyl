// Transfer only the generated geometry. The main thread already knows the species.
import {models} from './flora.js'
self.postMessage('started')
const list=models().map(({spec,...rest})=>rest)
self.postMessage(list,list.flatMap(m=>[m.near.buffer,m.mid.buffer,m.nearIndices.buffer,m.midIndices.buffer]))
