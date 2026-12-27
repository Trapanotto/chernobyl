// Walk the graph backwards once per destination. Breadth-first order gives
// the fewest door crossings even on floors with several connected corridors.
const paths=new WeakMap()
export function routeTo(openings,start,goal,end){
 let route=paths.get(openings)
 if(route?.goal!==goal){
   const links=new Map([[goal,[]]])
   for(const e of openings){
     for(const i of [e.u,e.v]){
       if(!links.has(i))links.set(i,[])
       links.get(i).push(e)
     }
   }
   const next=new Map([[goal,null]])
   for(const i of next.keys()){
     for(const e of links.get(i)){
       const j=e.u===i?e.v:e.u
       if(!next.has(j))next.set(j,{door:e,to:i})
     }
   }
   route={goal,next}
   paths.set(openings,route)
 }
 if(!route.next.has(start))return null
 const doors=[]
 for(let step=route.next.get(start);step;step=route.next.get(step.to))doors.push(step.door)
 return {doors,end}
}
