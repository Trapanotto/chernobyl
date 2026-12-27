import {hallHeap} from './ruin.js'
import {homeBlocked,homeDoor,homeHeight} from './homes.js'
import {where,roomAt as homeRoom} from './town-plans.js'
import {blockWall,passage} from './block.js'
import {roomAt,title,levels} from './blueprints.js'
import {cityName,cityGround} from './prypjat.js'
import {lid,canWalkFloor,isTower,interiorHeight,floorName} from './levels.js'
import {ground,zone} from './survey.js'
import {doors} from './world.js'
import {inDoorway} from './passages.js'
import {PI,sin,cos,rot,clamp,mix} from './math.js'
const box=(x,z,l,t,r,b)=>x>=l&&x<=r&&z>=t&&z<=b
const onStairs=(x,z)=>box(x,z,8.67,.99,10.63,13.31)
export const atDoor=(p,{x,z,a})=>{
 const dx=p.x-x,dz=p.z-z
 return [dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)]
}
export function nearest(p){
 if(p.house!=null)return homeDoor(p)
 if(p.plan!=null)return passage(levels[p.plan],p)
 if(p.site)return -1
 return doors.findIndex(d=>{
  const [x,z]=atDoor(p,d)
  return Math.abs(p.y-d.y)<.95&&Math.abs(x)<(d.z===29||d.z===23?1.66:2.24)&&Math.abs(z)<2.57
 })
}
export function spawn(){return {x:5.78,z:13.27,y:6.4,yaw:-.412,pitch:-.282,pace:0,vx:0,vz:0,vy:0,bob:0,fly:false,hop:0,rise:0,wish:0,dip:0}}
export function locationName(p,era=0){
 if(p.house!=null)return where(p)
 if(p.plan!=null){
   const c=roomAt(p)
   return (c?title(c):'Durchgang')+' · '+levels[p.plan].h.toFixed(2).replace('.',',')+' m'
 }
 if(p.city)return cityName(p)
 if(p.site)return zone(p.x,p.z,era)
 if(p.y< -1||p.z>=22.86)return floorName(p)
 if(p.y>5.95&&p.z>12)return 'Reaktorhalle · Galerie'
 if(onStairs(p.x,p.z))return 'Galerietreppe'
 return 'Reaktorhalle'
}
export function blocked(p,x,z,barriers,open){
 if(p.fly)return false
 const jumping=(p.hop||0)>=.35
 if(p.gate&&inDoorway(p.gate,x,z))return false
 if(p.house!=null)return homeBlocked(barriers,x,z,open,p)
 if(p.plan!=null)return blockWall(barriers,x,z,open,p.hop||0)
 if(p.site)return barriers.blocked(p,x,z)
 const below=p.y< -1||isTower(x,z)||isTower(p.x,p.z)
 if(!below){
   if((p.y>5.9&&p.z>=13.24)||onStairs(p.x,p.z)){
     if(box(x,z,-9.15,13.26,10.94,16.28)||onStairs(x,z))return false
     if(jumping&&box(x,z,-10.8,-56.5,10.8,16.28))return false
     if(!(onStairs(p.x,p.z)&&z<=1&&p.z<1.6))return true
   }
   if(onStairs(x,z))return p.z>1.1
   if(box(x,z,8.21,1.06,11.07,13))return true
 }
 for(const [i,d] of doors.entries()){
   if(Math.abs(p.y-d.y)>1.)continue
   const [u,v]=atDoor({x,z},d)
   if(Math.abs(v)>.98||Math.abs(u)>1.75)continue
   if(Math.abs(u)>1.02||Math.abs(open[i]||0)<.85)return true
 }
 const walkable=below?canWalkFloor(p,x,z):box(x,z,-11,-57,11,21.2)||box(x,z,-1.01,21,1.01,23.36)
 if(!walkable)return true
 for(const [l,t,r,b,y] of barriers)if(Math.abs(p.y-y)<1.4&&box(x,z,l-.23,t-.23,r+.23,b+.23)){
   // An era change can put a moved machine at the viewer's coordinates.
   // Let the viewer step out without snapping the camera to another room.
   if(p.landing||!box(p.x,p.z,l-.23,t-.23,r+.23,b+.23))return true
 }
 return false
}
// In the damaged hall, the ground follows the rubble.
export function height(p,era){
 if(p.gate&&inDoorway(p.gate,p.x,p.z))return p.gate.y
 if(p.house!=null)return homeHeight(p)
 if(p.city)return cityGround(p.x,p.z)
 if(p.plan!=null)return 0
 if(p.site)return ground(p.x,p.z)
 if(p.y< -1||isTower(p.x,p.z))return interiorHeight(p.x,p.z,p.y)
 if(onStairs(p.x,p.z))return clamp((p.z-1)*6.4/12+.07,0,6.4)
 if(p.y>5.9&&p.z>12.96&&p.z<16.51)return 6.4
 if(!era||!lid(p.x,p.z))return lid(p.x,p.z)
 return .1+.5*Math.max(0,hallHeap(p.x,p.z))
}
const GRAVITY=9.81,JUMP=4.85 // ~1.20 m peak: clears 1.0–1.1 m railings cleanly
/** Hop height above the ground. Low railings are cleared when airborne. */
export function hop(p,dt){
 p.wish=Math.max(0,(p.wish||0)-dt)
 if(!p.hop&&p.wish>0){p.rise=JUMP;p.wish=0;p.hop=1e-4}
 p.dip=(p.dip||0)*Math.exp(-dt*11)
 if(!p.hop)return false
 p.hop+=p.rise*dt-GRAVITY*dt*dt/2;p.rise-=GRAVITY*dt
 if(p.hop>0)return false
 p.hop=p.rise=0;p.dip=.028
 return true
}
export const flightModes=['Präzise','Normal','Schnell']
export function flightSpeed(p){
 const outside=p.city||p.site
 return p.speedMode===0?(outside?6:2):p.speedMode===2?(outside?60:15):(outside?22:7.5)
}
export function takeOff(p){
 p.y+=p.hop||0
 p.fly=true
 p.flight=p.wish=p.hop=p.rise=p.vx=p.vz=p.vy=p.bob=p.dip=0
}
export function land(p,barriers,open,era){
 // Probe as a grounded walker. A failed attempt leaves flight and momentum intact.
 const probe={...p,fly:false,landing:true,hop:0}
 if(p.plan!=null&&!roomAt(probe))return false
 if(p.house!=null&&!homeRoom(barriers.plan,probe))return false
 probe.y=height(probe,era)
 if(blocked(probe,p.x,p.z,barriers,open))return false
 p.fly=false
 p.hop=Math.max(0,p.y-probe.y)
 p.y=probe.y
 p.wish=p.rise=p.vx=p.vz=p.vy=0
 return true
}
export function advance(p,keys,dt,barriers,open,era,footstep){
 const [sx,sy]=keys.stick||[0,0],ax=+keys.has('KeyD')-keys.has('KeyA')+sx,az=+keys.has('KeyW')-keys.has('KeyS')+sy
 if(p.fly){
  const ay=+(keys.has('Space')||keys.has('TouchUp'))-(keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('TouchDown'))
  // Bound combined strafe, climb and forward input, including pitched flight.
  const vertical=az*sin(p.pitch)+ay,forward=az*cos(p.pitch)
  const flySpeed=flightSpeed(p)/Math.max(1,Math.hypot(ax,forward,vertical))
  const k=1-Math.exp(-dt*12)
  const tx=(ax*cos(p.yaw)+forward*sin(p.yaw))*flySpeed
  const tz=(ax*sin(p.yaw)-forward*cos(p.yaw))*flySpeed
  const ty=vertical*flySpeed
  p.vx=mix(p.vx||0,tx,k);p.vy=mix(p.vy||0,ty,k);p.vz=mix(p.vz||0,tz,k)
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  p.y=clamp(p.y,-45,260)
  if(p.city){p.x=clamp(p.x,-2250,2250);p.z=clamp(p.z,-2190,2210)}
  else if(p.site){p.x=clamp(p.x,-320,2320);p.z=clamp(p.z,-420,735)}
  else{p.x=clamp(p.x,-180,880);p.z=clamp(p.z,-140,140)}
  p.hop=p.rise=p.bob=p.dip=0
  return
 }
 const speed=(keys.has('TouchRun')||keys.has('ShiftLeft')||keys.has('ShiftRight')?(p.city?8:4.9):2.83)/Math.max(1,Math.hypot(ax,az))
 if(hop(p,dt))footstep(false)
 // In the air the step keeps its direction.
 const k=1-Math.exp(-dt*(p.hop?2.5:17))
 p.vx=mix(p.vx,(ax*cos(p.yaw)+az*sin(p.yaw))*speed,k)
 p.vz=mix(p.vz,(ax*sin(p.yaw)-az*cos(p.yaw))*speed,k)
 const dx=p.vx*dt,dz=p.vz*dt,ox=p.x,oz=p.z
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.055))
 for(let i=0;i<steps;i++){
   const x=p.x+dx/steps,z=p.z+dz/steps
   if(x!==p.x&&!blocked(p,x,p.z,barriers,open))p.x=x
   if(z!==p.z&&!blocked(p,p.x,z,barriers,open))p.z=z
 }
 const groundY=height(p,era)
 if(p.hop>0||p.y-groundY>.55){
   const worldY=p.y+(p.hop||0)
   if(worldY>groundY+.001){
     p.y=groundY
     p.hop=worldY-groundY
     if(!p.rise)p.rise=-.01
   }else{
     p.y=mix(p.y,groundY,1-Math.exp(-dt*24))
   }
 }else{
   p.y=mix(p.y,groundY,1-Math.exp(-dt*24))
 }
 const moved=Math.hypot(p.x-ox,p.z-oz)
 // Steps get longer with speed, not much faster, and the view stays calm:
 // a slight sway while walking, almost none while running.
 const pace=moved/dt/2.83
 p.bob=mix(p.bob,p.hop?0:clamp(pace,0,1)*(pace>1.15?.12:.4),1-Math.exp(-dt*7))
 const before=Math.floor(p.pace/PI)
 if(!p.hop)p.pace+=moved*PI/(.84*Math.max(1,pace)**.8)
 if(Math.floor(p.pace/PI)!==before)footstep(p.y>.11||p.y< -1&&isTower(p.x,p.z))
}
export const eyeHeight=bodycam=>bodycam?1.49:1.65
export function camera(p,bodycam=false,motion=.28){
 const lift=(p.hop||0)-(p.dip||0)
 if(bodycam){
   const gait=Math.sin(p.pace)*p.bob*motion,impact=Math.cos(2*p.pace)*p.bob*motion
   const pitch=clamp(p.pitch+.007*impact,-1.51,1.51),yaw=p.yaw+.009*gait
   const side=.044*gait
   return [[p.x+cos(yaw)*side,p.y+lift+eyeHeight(bodycam)-.047*impact,p.z+sin(yaw)*side],
    [sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],.012*gait+(p.lean||0)*motion]
 }
 const side=sin(p.pace)*.014*p.bob*motion,y=p.y+lift+eyeHeight(bodycam)-.019*cos(2*p.pace)*p.bob*motion
 return [[p.x+cos(p.yaw)*side,y,p.z+sin(p.yaw)*side],[sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)]]
}
