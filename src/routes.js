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

// Refine each leg inside its own room. Wall and furniture padding matches
// homeBlocked and blockWall. Doors are actionable, so leave openings clear.
const roomsByFloor=new WeakMap()
function geometry(data,room,home){
 let rooms=roomsByFloor.get(data)
 if(!rooms)roomsByFloor.set(data,rooms=new Map())
 if(rooms.has(room))return rooms.get(room)
 const boxes=[]
 function add([x,z,u,v],pad){
   const l=Math.min(x,u)-pad,r=Math.max(x,u)+pad,t=Math.min(z,v)-pad,b=Math.max(z,v)+pad
   if(l<=room.r&&r>=room.l&&t<=room.b&&b>=room.t)boxes.push({l,r,t,b})
 }
 for(const item of data.obstacles)add(item,home?.146:.19)
 for(const wall of data.walls)add(wall,home?.217:.31)
 const area={boxes,room}
 rooms.set(room,area)
 return area
}

// Clip the segment against both slabs. This also catches thin table edges
// and glancing contacts which a fixed number of samples would miss.
function clear(a,b,boxes){
 const dx=b.x-a.x,dz=b.z-a.z
 for(const q of boxes){
   let low=0,high=1
   if(!dx){if(a.x<q.l||a.x>q.r)continue}
   else{
     const u=(q.l-a.x)/dx,v=(q.r-a.x)/dx
     low=Math.max(low,Math.min(u,v));high=Math.min(high,Math.max(u,v))
     if(low>high)continue
   }
   if(!dz){if(a.z<q.t||a.z>q.b)continue}
   else{
     const u=(q.t-a.z)/dz,v=(q.b-a.z)/dz
     if(Math.max(low,Math.min(u,v))>Math.min(high,Math.max(u,v)))continue
   }
   return false
 }
 return true
}
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
function corners({boxes,room}){
 const points=[]
 for(const q of boxes){
   for(const x of [q.l-.035,q.r+.035])for(const z of [q.t-.035,q.b+.035]){
     if(x<=room.l||x>=room.r||z<=room.t||z>=room.b)continue
     const point={x,z}
     if(clear(point,point,boxes))points.push(point)
   }
 }
 return points
}
export function indoorLeg(start,end,area){
 const {boxes}=area
 if(clear(start,end,boxes))return [end]
 if(!clear(start,start,boxes)||!clear(end,end,boxes))return null
 // A* on visible corners. Build the corner list only in rooms where
 // someone actually needs a detour.
 area.corners??=corners(area)
 const nodes=[end,...area.corners].map(point=>({point,cost:Infinity,estimate:Infinity}))
 let current={point:start,cost:0}
 while(current){
   let best=null
   for(const n of nodes){
     if(n.done)continue
     const cost=current.cost+dist(current.point,n.point)
     if(cost<n.cost&&clear(current.point,n.point,boxes)){
       n.cost=cost;n.estimate=cost+dist(n.point,end);n.parent=current
     }
     if(n.estimate<(best?.estimate??Infinity))best=n
   }
   if(!best)return null
   if(best.point===end){
     const points=[]
     for(let n=best;n.parent;n=n.parent)points.push(n.point)
     return points.reverse()
   }
   best.done=true
   current=best
 }
}

// Preserve the original door objects for interaction hints and floor changes.
// If one leg has no usable solution, keep the existing door sequence as a
// labelled orientation aid instead of claiming a verified walking distance.
export function furnishRoute(route,p,plan,room,data){
 if(!route||!data?.obstacles||!data.walls||!room)return route
 const home=p.house!=null,rooms=home?plan.rooms:plan.cells
 // The outside door is part of the collision wall until it is opened.
 // Guide to the same clear point used when entering from the street.
 if(home&&route.end===plan.gate){
   const g=plan.gate
   route={...route,end:{x:g.x+.4*Math.sin(g.a),z:g.z+.4*Math.cos(g.a)}}
 }
 const points=[]
 let from=p,approximate=false,firstArea
 for(const end of [...route.doors,route.end]){
   const area=geometry(data,room,home)
   const leg=indoorLeg(from,end,area)
   if(from===p&&leg)firstArea=area
   if(!leg)approximate=true
   points.push(...(leg||[end]))
   if(end===route.end)break
   const id=home?room.i:room.idx
   room=rooms[end.u===id?end.v:end.u]
   from=end
 }
 return {...route,points,approximate,area:firstArea}
}

export function followRoom(p,route){
 const {area,points,first}=route
 if(!area)return true
 const skipped=points[0]!==first&&clear(p,points[1],area.boxes)
 if(skipped||!clear(p,points[0],area.boxes)){
   const leg=indoorLeg(p,first,area)
   if(!leg){route.approximate=true;route.area=null;route.metres=null;return false}
   points.splice(0,points.indexOf(first)+1,...leg)
   return false
 }
 return true
}
