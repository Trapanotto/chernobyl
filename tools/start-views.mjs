// Use the same scene selection as the renderer. Exclude dated variants
// that resolve to a different scene, such as the exterior turbine hall.
import {instrumentViews,openingArea,yard} from '../src/arrivals.js'
import {chapters,arrivalEra} from '../src/chapters.js'
import {files} from '../src/fieldbook.js'

const views=new Set(['',...yard,...Object.keys(instrumentViews),...chapters.map(c=>c.slug),
 ...files.flatMap(f=>f.places.map(([id])=>id))].map(id=>id.replace(/-(1986|2019)$/,'')))
export const hallViews=[...views].filter(id=>['','-1986','-2019'].every(suffix=>{
 const [outside,zone]=openingArea(id+suffix)
 return !outside&&zone===0
}))

// The list of plant-free block interiors is much shorter than the
// directory of rooms with windows. Outdoor scenes also need trees.
export const blockViews=[...views].filter(id=>openingArea(id)[1]===1)

// Date suffixes can change the scene. Keep only exact matches.
const routes=[...views].flatMap(id=>[id,id+'-1986',id+'-2019'])
const byZone=zone=>Object.fromEntries(routes.filter(slug=>{
 const [outside,area]=openingArea(slug)
 return outside&&area===zone
}).map(slug=>[slug,arrivalEra(slug)]))
export const cityViews=byZone(2),yardViews=byZone(0)
