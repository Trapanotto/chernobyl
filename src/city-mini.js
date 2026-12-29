import {rideOutlines,promenade} from './park.js'
import {blocks} from './prypjat.js'
import {roads,water} from './city-data.js'

function miniShape(q,width=0){
 const xs=q.filter((_,i)=>!(i%2)),zs=q.filter((_,i)=>i%2)
 return {width,q,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...zs),b:Math.max(...zs)}
}
const miniRoads=roads.map(([width,q])=>miniShape(q,width))
const miniWater=water.map(q=>miniShape(q))
// Keep a margin around the radar. Reuse candidates during turns and short
// movements, then apply the original per-frame bounds in drawing order.
const nearby=(a,p,r)=>a.l<p.x+r&&a.r>p.x-r&&a.t<p.z+r&&a.b>p.z-r
const margin=64
let vicinity
function miniLayers(p){
 if(!vicinity||Math.abs(p.x-vicinity.x)>margin||Math.abs(p.z-vicinity.z)>margin){
   vicinity={x:p.x,z:p.z,
     water:miniWater.filter(a=>nearby(a,p,156+margin)),
     roads:miniRoads.filter(a=>nearby(a,p,156+margin)),
     blocks:blocks.filter(a=>nearby(a,p,215+margin))}
 }
 return vicinity
}
export function cityMini(g,p){
 const draw=(q,fill,line,w=1)=>{
   g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1])
   if(fill){g.fillStyle=fill;g.fill()}
   if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
 }
 draw(promenade,'#314342')
 for(const ring of rideOutlines)draw(ring,'#a57646','#f6c588',1.4)
 const layers=miniLayers(p)
 for(const a of layers.water)if(nearby(a,p,156))draw(a.q,'#265062')
 for(const a of layers.roads)if(nearby(a,p,156))draw(a.q,null,'#6e817e',Math.max(a.width,2))
 for(const a of layers.blocks)if(nearby(a,p,215)){
   draw(a.p,'#879893','#afbfb5')
   if(a.entry){
     const {x,z}=a.entry
     g.fillStyle='#ffbe58';g.fillRect(x-3,z-3,6,6)
   }
 }
}
