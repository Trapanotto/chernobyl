// Short, interruptible steps keep long journeys off the critical rendering path.
// Use the same collision probes as the city map, including date-specific props.
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const directions=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]
function clear(a,b,blocked,precise=true){
 const length=distance(a,b)
 if(!length)return true
 const n=Math.ceil(length/.24),dx=b.x-a.x,dz=b.z-a.z
 // Keep a narrow margin on both sides, tapering at the visitor and doorway.
 const u=-dz*.22/length,v=dx*.22/length
 for(let i=1;i<=n;i++){
   const x=a.x+dx*i/n,z=a.z+dz*i/n
   if(blocked(x,z)||i<n&&(blocked(x+u,z+v)||blocked(x-u,z-v)))return false
 }
 // Verify the final centre line at the simulation stride, including
 // diagonals that can just clip corners between coarse grid samples.
 if(precise){
   const count=Math.ceil(length/.055)
   for(let i=1;i<count;i++)if(blocked(a.x+dx*i/count,a.z+dz*i/count))return false
 }
 return true
}
function push(heap,item){
 let i=heap.length
 while(i){
   const parent=(i-1)>>1
   if(heap[parent].rank<=item.rank)break
   heap[i]=heap[parent];i=parent
 }
 heap[i]=item
}
function pop(heap){
 const first=heap[0],last=heap.pop()
 if(heap.length){
   let i=0
   while(i*2+1<heap.length){
     let j=i*2+1
     if(j+1<heap.length&&heap[j+1].rank<heap[j].rank)j++
     if(heap[j].rank>=last.rank)break
     heap[i]=heap[j];i=j
   }
   heap[i]=last
 }
 return first
}
function* simplify(node,goal,blocked){
 const chain=[goal]
 for(;node;node=node.parent)chain.push(node)
 const points=[]
 for(let i=chain.length-1;i>0;){
   let j=i-1
   // Try increasing strides, checking every proposed shortcut for collisions.
   for(let stride=2;stride<=32;stride*=2){
     const k=Math.max(0,i-stride)
     if(distance(chain[i],chain[k])>65||!clear(chain[i],chain[k],blocked))break
     j=k
     if(!j)break
   }
   if(j===i-1&&!clear(chain[i],chain[j],blocked))return null
   points.push({x:chain[j].x,z:chain[j].z})
   i=j
   yield
 }
 return points
}
export function* walkingPath(start,goal,blocked){
 if(blocked(goal.x,goal.z))return null
 // Weighted A* favours forward progress. Retry narrow approaches at finer spacing.
 // Anchoring the grid at the destination finds alternative approaches
 // when a facade or a narrow alley is unreachable on the original grid.
 for(const [step,reverse] of [[3,false],[3,true],[1,false],[1,true]]){
   const from=reverse?goal:start,to=reverse?start:goal
   const heap=[],seen=new Map()
   const root={x:from.x,z:from.z,i:0,j:0,cost:0,rank:0}
   push(heap,root);seen.set(0,root)
   for(let budget=6500;heap.length&&budget>0;){
     const node=pop(heap)
     if(node.closed)continue
     node.closed=true
     const remaining=distance(node,to)
     if(remaining<step*4&&clear(node,to,blocked)){
       const path=yield* simplify(node,to,blocked)
       if(!path)break
       if(!reverse)return path
       path.pop()
       path.reverse()
       path.push({x:goal.x,z:goal.z})
       let valid=true
       for(const [i,q] of path.entries()){
         if(!clear(i?path[i-1]:start,q,blocked)){valid=false;break}
         yield
       }
       if(valid)return path
       break
     }
     for(const [di,dj] of directions){
       const i=node.i+di,j=node.j+dj,key=i*65536+j
       const cost=node.cost+step*(di&&dj?Math.SQRT2:1)
       const old=seen.get(key)
       if(old?.closed||old&&old.cost<=cost)continue
       const next={i,j,x:root.x+i*step,z:root.z+j*step,cost,parent:node}
       if(!clear(node,next,blocked,false))continue
       if(old)old.closed=true
       next.rank=cost+1.35*distance(next,to)
       seen.set(key,next)
       push(heap,next)
     }
     budget--
     yield
   }
 }
 return null
}

export function createWalkingRoute(isBlocked,clock=()=>performance.now()){
 let goal,era,day,work,path,origin,checked,blocked
 function begin(p){
   origin={x:p.x,z:p.z}
   checked=origin
   path=null
   work=walkingPath(origin,goal,blocked)
 }
 function matches(p,n,light){
   return !!(goal&&p.city&&!p.fly&&goal===p.waypoint&&era===n&&day===light)
 }
 return {
   get searching(){return !!work},
   current(p,n,light){return matches(p,n,light)?path:null},
   update(p,n,light){
     if(!p.city||p.fly||!p.waypoint){
       goal=work=path=null
       return null
     }
     if(!matches(p,n,light)){
       goal=p.waypoint;era=n;day=light
       blocked=(x,z)=>isBlocked(x,z,n,light)
       begin(p)
     }
     if(work){
       const end=clock()+1.5
       do{
         const result=work.next()
         if(result.done){
           work=null
           if(result.value)path={points:result.value}
           break
         }
       }while(clock()<end)
     }
     if(!path){
       if(!work&&distance(origin,p)>10)begin(p)
       return null
     }
     if(distance(checked,p)>.75||path.points.length>1&&distance(p,path.points[0])<.35){
       checked={x:p.x,z:p.z}
       const points=path.points
       // Cut a corner only once the next leg is clear from the new position.
       while(points.length>1&&distance(p,points[0])<6&&clear(p,points[1],blocked)){
         points.shift()
         origin=checked
       }
       const first=points[0]
       if(distance(p,first)>75||distance(p,origin)+distance(p,first)>distance(origin,first)+5||!clear(p,first,blocked)){
         begin(p)
         return null
       }
     }
     if(path.x!==p.x||path.z!==p.z){
       path.x=p.x;path.z=p.z
       let metres=distance(p,path.points[0])
       for(let i=1;i<path.points.length;i++)metres+=distance(path.points[i-1],path.points[i])
       path.metres=metres
     }
     return path
   }
 }
}
