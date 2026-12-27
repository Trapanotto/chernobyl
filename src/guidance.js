import {levels,roomAt,liftRoute} from './blueprints.js'
import {routeTo} from './routes.js'
import {levelText} from './levels.js'
import {roomAt as homeRoom,exitRoute,storey} from './town-plans.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Outside, navigate to the building entrance. Keep the room separate from
// the street coordinates until the visitor crosses the correct threshold.
export function roomWaypoint(b,floor,room,name,end){
 const {x,z}=b.entry.out
 return {x,z,name:b.title+' · '+name,roomGoal:{house:b.key,floor,room,name,end}}
}

// A room on another storey needs a route to the lift or stairs first.
// Floor zero normally points to the street, so handle upward trips here too.
export function planRoute(p,plan,room,target){
 if(!room)return null
 const home=p.house!=null,floor=home?p.floor:p.plan
 if(target&&target.floor===floor){
   return home?routeTo(plan.doors,room.i,target.room.i,target.end)
     :routeTo(plan.openings,room.idx,target.room.idx,target.end)
 }
 if(!home)return liftRoute(plan,room)
 if(!target)return exitRoute(plan,floor,p)
 return routeTo(plan.doors,room.i,plan.axis.i,plan.stairs||plan.axis)
}
function nextLabel(home,plan,floor,target){
 if(target?.floor===floor)return target.name
 if(!home)return target?'Aufzug → '+levelText(levels[target.floor].h):'Aufzug'
 if(!floor&&!target)return 'Ausgang'
 const name=plan.stairs?'Treppe':'Etagenwahl'
 return target?name+(target.floor>floor?' ↑ ':' ↓ ')+storey(plan.b,target.floor):name
}

// Follow a building across its storeys. Only the first leg changes while
// walking inside one room. Crossing a doorway can change the entire route.
export function createGuidance(reveal,notify=()=>{}){
 let scope=null,enabled=false,previous,target=null
 function clear(){enabled=false;previous=null;target=null}
 return {
   picking:false,
   get target(){return target},
   choose(floor,room,name,end){
     target={floor,room,name,end}
     previous=null
     this.picking=false
     this.enabled=true
     notify('Ziel · '+name)
   },
   get enabled(){return enabled},
   set enabled(value){
     if(!value){clear();return}
     enabled=true
     reveal()
   },
   clear,
   enter(p){
     const next=p.house??(p.plan!=null?'block':null)
     if(next!==scope||next===null)clear()
     scope=next
     const goal=p.waypoint?.roomGoal
     if(goal&&!p.city){
       if(p.house===goal.house){
         p.waypoint=null
         this.choose(goal.floor,goal.room,goal.name,goal.end)
       }else if(p.house==null)p.waypoint=null
       else if(!enabled)this.enabled=true // Leave this building before routing outdoors.
     }
   },
   read(p,barriers){
     if(!enabled)return null
     const home=p.house!=null
     const plan=home?barriers.plan:levels[p.plan]
     if(!plan)return null
     const floor=home?p.floor:p.plan
     if(previous?.plan===plan&&previous.floor===floor&&previous.x===p.x&&previous.z===p.z)return previous
     const room=home?homeRoom(plan,p):roomAt(p)
     if(!room){previous=null;return null}
     if(target?.floor===floor&&room===target.room){
       const name=target.name
       clear()
       notify('Ziel erreicht · '+name)
       return null
     }
     if(previous?.plan!==plan||previous.floor!==floor||previous.room!==room){
       const route=planRoute(p,plan,room,target)
       if(!route){previous=null;return null}
       let name=nextLabel(home,plan,floor,target)
       if(home&&!target&&p.waypoint?.roomGoal){
         if(floor)name+=' ↓ '+storey(plan.b,0)
         name+=' · '+p.waypoint.name
       }
       const points=[...route.doors,route.end]
       let tail=0
       for(let i=1;i<points.length;i++)tail+=distance(points[i-1],points[i])
       previous={plan,floor,room,name,points,tail}
     }
     previous.x=p.x
     previous.z=p.z
     const metres=Math.round(distance(p,previous.points[0])+previous.tail)
     if(previous.metres!==metres){
       previous.metres=metres
       previous.label=metres<2&&previous.points.length===1?previous.name:'≈ '+metres+' m · '+previous.name
     }
     return previous
   }
 }
}
