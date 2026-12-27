import {levels,roomAt,liftRoute} from './blueprints.js'
import {roomAt as homeRoom,exitRoute} from './town-plans.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Follow a building across its storeys. Only the first leg changes while
// walking inside one room. Crossing a doorway can change the entire route.
export function createGuidance(reveal){
 let scope=null,enabled=false,previous
 function clear(){enabled=false;previous=null}
 return {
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
     if(previous?.plan!==plan||previous.floor!==floor||previous.room!==room){
       const route=home?exitRoute(plan,floor,p):liftRoute(plan,room)
       if(!route){previous=null;return null}
       const name=!home?'Aufzug':!floor?'Ausgang':plan.stairs?'Treppe':'Etagenwahl'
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
