// Some shapes share one list of points under two names.
import {meshes,furnishings,packShapes} from './geometry.js'
self.postMessage('started')
const group=self.name==='furnishings'?furnishings():meshes(self.name!=='interior')
const {list,transfer}=packShapes(group)
self.postMessage(list,transfer)
