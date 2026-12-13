// Run with a public OSM map.json extract. No usernames, histories or IDs of contributors are copied.
// See SOURCES.md for bounds, provenance and limitations.
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(process.argv[2],'utf8'))
const nodes=new Map(),ways=new Map(),all=data.elements
for(const e of all){
 if(e.type==='node')nodes.set(e.id,[Math.round((e.lon-30.056)*69580*10)/10,Math.round((51.406-e.lat)*111250*10)/10])
 if(e.type==='way')ways.set(e.id,e.nodes)
}
function rings(e){
 if(e.type==='way')return [e.nodes]
 if(!e.members)return []
 const segments=e.members.filter(m=>m.role==='outer'&&ways.has(m.ref)).map(m=>ways.get(m.ref))
 const result=[]
 while(segments.length){
  let chain=segments.pop()
  while(chain.at(-1)!==chain[0]){
    const j=segments.findIndex(a=>a[0]===chain.at(-1)||a.at(-1)===chain.at(-1))
    if(j<0)break
    const part=segments.splice(j,1)[0]
    chain=chain.concat((part[0]===chain.at(-1)?part:part.slice().reverse()).slice(1))
  }
  if(chain[0]===chain.at(-1))result.push(chain)
 }
 return result
}
const buildings=[],roads=[],water=[],rail=[],paving=[],fields=[],woods=[]
const overrides={9198635:3,84141486:3,84141808:4,84141949:2,209878496:2,11578989:4}
const skips=new Set([205936308,205936759,776374098,279474455,357266680,357266683,776374100,776374101,9198641,779158615])
for(const e of all){
 if(!e.tags||e.type==='node'||skips.has(e.id))continue
 const t=e.tags
 if(!t.building&&!t.highway&&!t.railway&&!t.natural&&!t.leisure&&!t.landuse&&e.id!==9198637)continue
 for(const a of rings(e)){
  const closed=a[0]===a.at(-1)
  const p=a.map(n=>nodes.get(n)).filter((v,i,c)=>v&&(!i||String(v)!==String(c[i-1])))
  if(p.length<2)continue
  if(t.highway&&t.area!=='yes'){
   const width=Number(t.width)||({tertiary:10,living_street:6.4,residential:8.4,service:4.5,unclassified:7,track:2.9,footway:1.88,pedestrian:4.6,path:1.3,steps:2.1})[t.highway]||3
   roads.push([width,p.flat()]);continue
  }
  if(t.railway==='rail'){rail.push(p.flat());continue}
  if(!closed||p.length<4)continue
  p.pop()
  if(t.building&&t.building!=='no'&&t.building!=='ship'){
   const n=overrides[e.id]||Number(t['building:levels'])||Math.round(Number(t.height)/3)||(/apartments|dormitory/.test(t.building)?5:1)
   buildings.push([e.id,t.building,Math.max(1,Math.min(17,n)),p.flat()])
  }else if(t.natural==='water')water.push(p.flat())
  else if(t.leisure==='pitch'||t.leisure==='stadium')fields.push(p.flat())
  else if(e.id===9198637||t.highway)paving.push(p.flat())
  else if(t.natural==='wood'||t.landuse==='forest')woods.push(p.flat())
 }
}
const addresses=[]
const selected=new Set(buildings.map(b=>b[0]))
for(const {id,type,tags:t} of all){
 if(type==='node'||!selected.has(id)||!t?.['addr:housenumber']||!t['addr:street'])continue
 addresses.push([id,t['addr:street']+' '+t['addr:housenumber']])
}
const out={addresses,buildings,roads,rail,water,fields,paving,woods}
let js='// © OpenStreetMap contributors, ODbL 1.0. Local coordinates in metres. See SOURCES.md.\n'
for(const [name,a] of Object.entries(out)){
 console.log(name,a.length)
 js+='export const '+name+'=[\n'+a.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n'
}
writeFileSync('src/city-data.js',js)
