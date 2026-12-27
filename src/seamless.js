// Seamless flight-mode transitions connecting Reactor Hall (route), Unit 4 blueprints
// (plan), all 702 Prypjat building interiors (house), ChNPP outdoor site (yard) and
// Prypjat city (city) into one continuous navigable world while flying (F).
import {eyeHeight} from './walk.js'
import {datum} from './levels.js'
import {levels} from './blueprints.js'
import {blocks} from './prypjat.js'
import {study} from './town-plans.js'
import {sin,cos,PI} from './math.js'

const within=(x,y,z,xl,xh,yl,yh,zl,zh,pad)=>
 x>=xl-pad&&x<=xh+pad&&y>=yl-pad&&y<=yh+pad&&z>=zl-pad&&z<=zh+pad

/** True when (x, y, z) in `route` (world.js) coordinates lies inside any interior volume. */
export function inRouteInterior(x,y,z,pad=0){
 return within(x,y,z,-12.5,12.5,-2,35.5,-57.5,22.8,pad)        // Reactor Hall + gallery
  ||within(x,y,z,-11,11,-41.5,1,4,52,pad)                      // Stair tower & service wings
  ||within(x,y,z,-4.5,4.5,-41.5,-37.5,22,83,pad)               // Basement pipe tunnel (-5 m)
  ||within(x,y,z,-3.5,127.5,-36.5,-31.5,-36.5,35.5,pad)        // Block 3 ground passage (0 m)
  ||within(x,y,z,-22.5,782.5,-27.5,-20.5,29.5,53.5,pad)        // Golden Corridor & Block 1–3 wings (+10 m)
  ||within(x,y,z,776.5,783.5,-37,-23,49,73,pad)                // Main entrance stair (780)
}

const planBoxes=new Map()
function planBounds(plan){
 if(planBoxes.has(plan))return planBoxes.get(plan)
 const f=levels[plan]
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(const c of f.cells){
  if(c.l<l)l=c.l;if(c.r>r)r=c.r
  if(c.t<t)t=c.t;if(c.b>b)b=c.b
 }
 const out={l,r,t,b,topY:f.Y||5,h:f.h}
 planBoxes.set(plan,out)
 return out
}

/** When flying across a scene boundary, return `{player, label}` for the connected scene. */
export function seamlessTransition(p,era=0,bodycam=false){
 if(!p.fly)return null

 // C) Prypjat interiors share a horizontal frame, but each storey has its own vertical origin.
 if(p.house!=null){
  const b=blocks[p.house],m=study(b,p.floor)
  const hw=m.E.w/2,hd=m.E.d/2
  const worldY=p.floor*m.h+p.y,eye=worldY+eyeHeight(bodycam)
  if(Math.abs(p.x)>hw+1.2||Math.abs(p.z)>hd+1.2||worldY< -1.5||eye>b.n*m.h+.2){
   const [cx,cz]=m.E.world(p.x,p.z)
   const cy=Math.max(1.2,worldY)
   const ca=cos(m.E.a),sa=sin(m.E.a),vx=p.vx||0,vz=p.vz||0
   return {
    player:{
     site:true,city:true,house:null,floor:0,flight:0,plan:null,
     x:cx,y:cy,z:cz,yaw:p.yaw-m.E.a,
     vx:vx*ca+vz*sa,vz:vz*ca-vx*sa,fly:true
    },
    label:'Prypjat · Luftraum'
   }
  }
  // Switch after the camera clears the slab. The overlap prevents bouncing
  // between floors when hovering or changing between the two camera heights.
  const level=eye-p.floor*m.h
  if(level>m.h||level<-.18){
   const floor=Math.max(0,Math.min(b.n-1,Math.floor(eye/m.h)))
   if(floor!==p.floor)return {player:{floor,y:worldY-floor*m.h,flight:0}}
  }
  return null
 }

 // B) Unit 4 Blueprints -> ChNPP Outdoor Site
 if(p.plan!=null){
  const b=planBounds(p.plan)
  if(p.x<b.l-1.8||p.x>b.r+1.8||p.z<b.t-1.8||p.z>b.b+1.8||p.y<-1.8||p.y>b.topY+1.8){
   let sx=p.z,sz=4.08-p.x,sy=Math.max(2,b.h+p.y)
   if(sx>-30&&sx<132&&sz>-37&&sz<37&&sy<51){
    if(p.y>b.topY+1.8)sy=Math.max(sy,52)
    else if(sx<0)sx=-32
    else if(sz<0)sz=-39
    else sz=39
   }
   return {
    player:{
     site:true,city:false,house:null,floor:0,plan:null,
     x:sx,y:sy,z:sz,yaw:p.yaw-PI/2,
     vx:p.vz||0,vz:-(p.vx||0),fly:true
    },
    label:'Außengelände · Block 4'
   }
  }
  return null
 }

 // E) Prypjat City -> ChNPP Outdoor Site (fly southeast past town entrance)
 if(p.city){
  // Leave only through the south-east approach. Buildings extend east of x=1475.
  if(p.x>1320&&p.z>1830&&(p.x>1475||p.z>2015)){
   return {
    player:{
     site:true,city:false,house:null,floor:0,plan:null,
     x:-250,y:Math.max(4,p.y),z:3,yaw:PI/2,vx:0,vz:0,fly:true
    },
    label:'Kraftwerk Tschernobyl · Block 4'
   }
  }
  return null
 }

 // D) ChNPP Outdoor Site -> Prypjat City (west past Red Forest) OR re-enter Reactor Hall
 if(p.site){
  if(p.x<-280){
   return {
    player:{
     site:true,city:true,house:null,floor:0,plan:null,
     x:1415,y:Math.max(4,p.y),z:1935,yaw:-.65,vx:0,vz:0,fly:true
    },
    label:'Prypjat · Stadtgebiet'
   }
  }
  if(p.x>-10.5&&p.x<10.5&&p.z>-12&&p.z<12&&p.y>37&&p.y<67){
   return {
    player:{
     site:false,city:false,house:null,floor:0,plan:null,
     x:p.x,y:p.y-datum,z:p.z,fly:true
    },
    label:'Block 4 · Reaktorhalle'
   }
  }
  return null
 }

 // A) Reactor Hall / Corridor (route) -> ChNPP Outdoor Site
 if(!inRouteInterior(p.x,p.y,p.z,.8)){
  let sx=p.x,sz=p.z,sy=Math.max(1.5,p.y+datum)
  if(p.y>-2){
   if(p.y>35.5)sy=Math.max(sy,72.5)
   else if(p.x<-12.5)sx=Math.min(sx,-32)
   else if(p.x>12.5)sy=Math.max(sy,51.5)
   else if(p.z>22.8)sz=Math.max(sz,38)
  }
  return {
   player:{
    site:true,city:false,house:null,floor:0,plan:null,
    x:sx,y:sy,z:sz,fly:true
   },
   label:'Außengelände · Kraftwerk Tschernobyl'
  }
 }

 return null
}
