// Doors between areas. Each area has its own coordinates and its own scene. A
// passage joins two doorways, so a visitor walks from one into the other without
// a cut. `a` is the direction into the area, `front` the face of the door leaves.
import {PI,sin,cos,rot} from './math.js'
import {Batch,surface as s} from './geometry.js'
import {controlY,datum,crossings} from './levels.js'
import {study,roomAt,named as studyById} from './town-plans.js'
import {hotel} from './polissya.js'
import {fronts,cityGround} from './prypjat.js'
import {palace} from './energetik.js'
import {hospital,reception} from './hospital.js'
import {levels,roomAt as cellAt} from './blueprints.js'
export const DEPTH=.9 // of the reveal between both door faces
const H=PI/2
const open=(x,y,z,r=45)=>[[x-r,y,z-r],[x+r,y+r,z+r]]
const pane=s(0x1a2326,3,.14,.1,.02)
const steel={leaf:s(0x8b9596,2,.42,.72,.2),trim:s(0x2c3230,3,.6,.5,.2)},green={leaf:s(0x3f7a52,3,.52,.2,.25),trim:s(0x27302c,3,.6,.5,.2)}
const route={site:false,city:false,house:null,plan:null},yard={...route,site:true}
const fixed={
 main:{out:{x:780,z:73.11,y:0,a:0,front:.12,w:2.98,h:3.1,clear:[3.96,3.87],area:yard,box:open(780,0,73)},in:{x:780,z:72.52,y:-datum,a:PI,front:0,w:2.98,h:3.1,area:route,box:[[777.9,-datum,49],[782.1,-19,72.6]]},paint:green},
 gate:{out:{x:124,z:-36.78,y:0,a:PI,front:.14,w:2.6,h:2.9,clear:[3.26,3.46],area:yard,box:open(124,0,-37)},in:{x:124,z:-35.78,y:-datum,a:0,front:.22,w:2.6,h:2.9,area:route,box:[[121.1,-datum,-36],[126.9,-datum+4.4,29]]},paint:steel},
 turbine:{out:{x:69,z:53.66,y:12,a:0,front:.22,w:2.6,h:2.9,area:yard,box:[[-118,12,53],[620,30,104]]},in:{x:69,z:53.01,y:controlY+2,a:PI,front:.22,w:2.6,h:2.9,area:route,box:[[67.2,controlY,46.7],[70.8,controlY+5.8,53.1]]},paint:steel}
}
/** The two doorways an action leads through, seen from the area of `p`. Null: no direct way. */
export function passageFor(action,p,near,era=0){
 if(action==='main'||action==='gate'||action==='turbine')return {from:fixed[action].out,to:fixed[action].in,paint:fixed[action].paint}
 const back={forecourt:'main',outside:'gate',machines:'turbine'}[action]
 if(back)return {from:fixed[back].in,to:fixed[back].out,paint:fixed[back].paint}
 const paint={leaf:s(0x407370,3,.53,.28,.27),trim:s(0x293736)}
 if(action==='toPlans'||action==='toHall'){
  const hall={x:-3.55,z:21.71,y:0,a:PI,front:.16,w:2.1,h:2.3,area:route,box:[[-11,0,-57],[11,30,21.8]]}
  const c=cellAt({plan:9,x:-19.5,z:-3.55}),h=5
  const plans={x:-18.21,z:-3.55,y:0,a:-H,front:.16,w:2.1,h:2.3,area:{...route,plan:9},box:[[c.l,0,c.t],[c.r,h,c.b]]}
  return action==='toPlans'?{from:hall,to:plans,paint}:{from:plans,to:hall,paint}
 }
 if(action==='toHospitalMain'||action==='toHospitalReception'){
  const recB=study(near?.id===reception.id?near:studyById(reception.id),0)
  const mainB=study(near?.id===hospital.id?near:studyById(hospital.id),0)
  const rc=recB.rooms.find(r=>r.k==='triage'),mc=mainB.rooms.find(r=>r.k==='hall')
  const rec={x:0,z:-reception.d/2,y:0,a:0,front:.16,w:1.7,h:2.2,area:{...route,house:recB.b.key,floor:0},box:[[rc.l,0,rc.t],[rc.r,recB.h,rc.b]]}
  const mainDoor={x:.65,z:hospital.slabLeft,y:0,a:0,front:.16,w:1.7,h:2.2,area:{...route,house:mainB.b.key,floor:0},box:[[mc.l,0,mc.t],[mc.r,mainB.h,mc.b]]}
  return action==='toHospitalMain'?{from:rec,to:mainDoor,paint}:{from:mainDoor,to:rec,paint}
 }
 if(action==='house'||action==='street'){
  const b=near,m=study(b,0),g=m.gate,e=b.entry,own=b.id===hotel.id||b.id===palace.id
  const w=Math.min(1.52,g.len*.91,own?1.52:Math.min(1.65,Math.max(.74,Math.min(b.r-b.l,b.b-b.t)*.66)))
  const c=g.c||roomAt(m,g),h=2.2,y=cityGround(e.x+sin(e.a)*1.5,e.z+cos(e.a)*1.5)
  const paint=b.id===hotel.id?{leaf:s(0xa8622f,1,.5,0,.2),trim:s(0x2c3230,3,.6,.5,.2)}:b.id===palace.id?{leaf:s(0x27493c,3,.5,.2,.2),trim:s(0x222e2a,3,.6,.5,.2)}:{leaf:era===2?s(0xcc8357,22,.66,.45,.46):s(0x36819a,9,.5,.32,.32),trim:s(0x596165,2,.47,.56,.71)}
  const street={x:e.x,z:e.z,y,a:e.a,front:own?.75:(fronts.has(b.id)?1.06:.39)+.28,w,h,area:{...route,city:true,site:true},box:open(e.x,y,e.z)}
  const inside={x:g.x,z:g.z,y:0,a:g.a,front:.38,w,h,area:{...route,house:b.key,floor:0},box:[[c.l,0,c.t],[c.r,Math.min(m.h*b.n,c.k==='pool'?10.5:m.h),c.b]]}
  return action==='house'?{from:street,to:inside,paint}:{from:inside,to:street,paint}
 }
 return null
}
export const local=(d,x,z)=>{const u=x-d.x,v=z-d.z;return [u*cos(d.a)-v*sin(d.a),u*sin(d.a)+v*cos(d.a)-d.front]}
export const place=(d,u,v)=>{v+=d.front;return [d.x+u*cos(d.a)+v*sin(d.a),d.z-u*sin(d.a)+v*cos(d.a)]}
/** The same spot, direction and speed, expressed in the area behind the door. */
export function carry({from,to},p){
 const [u,v]=local(from,p.x,p.z),[x,z]=place(to,-u,-v-DEPTH),t=to.a-from.a+PI
 const c=cos(t),n=sin(t),vx=p.vx||0,vz=p.vz||0
 return {x,z,y:p.y-from.y+to.y,yaw:p.yaw-t,vx:vx*c+vz*n,vz:vz*c-vx*n}
}
/** Column-major matrix and offset of the same move, for the view through the door. */
export function transferMatrix(pair){
 const o=carry(pair,{x:0,z:0,y:0,yaw:0}),t=pair.to.a-pair.from.a+PI,c=cos(t),n=sin(t)
 return {turn:[c,0,-n,0,1,0,n,0,c],offset:[o.x,o.y,o.z]}
}
/** Is a visitor free to stand here, within an open doorway? */
export function inDoorway(d,x,z){
 const [u,v]=local(d,x,z)
 return v<1.05&&v>-DEPTH-.1&&Math.abs(u)<d.w/2-.24
}
/** Leaves and reveal in the coordinates of the current side. The leaves hang at the
 * side they were opened from and swing away from the visitor. */
export function doorway(d,paint,amount,opener){
 const b=new Batch(),{w,h}=d,half=w/2,ease=amount*amount*(3-2*amount)
 b.group(d.x,d.y,d.z,rot(d.a),()=>b.group(0,0,d.front,rot(0),()=>{
  for(const k of [-1,1])b.box(k*(half+.03),h/2,-DEPTH/2,.06,h,DEPTH,paint.trim)
  if(d.clear){
   const [W,T]=d.clear,side=(W-w)/2
   for(const k of [-1,1])b.box(k*(half+side/2),T/2,-.09,side,T,.14,paint.leaf)
   b.box(0,(h+T)/2,-.09,w,T-h,.14,paint.leaf)
  }
  b.box(0,h+.03,-DEPTH/2,w+.12,.06,DEPTH,paint.trim)
  b.box(0,.004,-DEPTH/2,w,.012,DEPTH,paint.trim)
  const z=opener?-.05:-DEPTH+.05,turn=opener?1:-1
  for(const k of [-1,1])b.group(k*(half-.01),0,z,rot(turn*k*ease*1.52),()=>{
   const L=half-.015
   b.box(-k*L/2,h/2,0,L,h-.02,.055,paint.leaf)
   for(const f of [-1,1]){
    b.box(-k*L/2,h*.69,f*.03,L*.62,h*.24,.018,pane)
    b.box(-k*L/2,.17,f*.031,L-.06,.24,.01,paint.trim)
    b.box(-k*(L-.09),h*.47,f*.075,.034,.32,.03,steel.leaf)
    for(const q of [-.13,.13])b.box(-k*(L-.09),h*.47+q,f*.05,.026,.026,.05,steel.leaf)
   }
  })
 }))
 return b
}
export const titleOf=action=>crossings[action]?.[5]
