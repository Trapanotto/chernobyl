// Period interiors for Café Prypjat (209878496) and the river landing pavilion
// (531017927). Furniture layouts, bar dispensers and 2019 damage are illustrative.
import {surface as s,lit} from './geometry.js'
import {rng,rot,PI} from './math.js'
import {canteenTable,diningChair,placeSetting,housePlant} from './furniture.js'
import {cafe,riverPort} from './cafe.js'
const H=PI/2

const steel=s(0xa7afad,2,.3,.78,.4),dark=s(0x252829,2,.55,.28,.45)
const rust=s(0x834e30,22,.78,.32,.4),enamel=s(0xe6e4da,31,.26,.08,.35)
const cream=s(0xe4dfd0,3,.54,.06,.4),oak=s(0xad7344,27,.4,.12,.45)
const walnut=s(0x6b4328,27,.48,.1,.5),teal=s(0x3a6f75,3,.42,.1,.32)
const glass=s(0x95b8be,33,.14,.32,.4),juice=[0xe28d28,0xb8382c,0xd6b846].map(c=>s(c,3,.18,.15,.2))
const cloth=s(0x8e3a32,28,.75,.04,.5),paper=s(0xe6dfc8,3,.8,0,.65)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

// Long Soviet café bar with espresso machine, pastry display & three conical juice dispensers.
function cafeBar(b,len,late,era){
 const B=b.box.bind(b),C=b.cyl.bind(b),m=late?rust:teal
 B(0,.52,0,len,1.04,.74,m)
 B(0,1.06,0,len+.14,.05,.86,late?s(0x8b8473,4,.7,.1,.4):enamel)
 // Vertical tile flutes on guest-facing front.
 for(let x=-len/2+.2;x<len/2-.1;x+=.35)B(x,.52,-.385,.04,.94,.02,late?dark:cream)
 // Pastry glass case.
 B(-len*.24,1.3,0,1.25,.42,.52,late?s(0x3b3f3f,3,.5,.1,.3):glass)
 B(-len*.24,1.11,0,1.28,.04,.55,steel)
 // Three iconic Soviet conical juice dispensers (Конусы с соком).
 for(let i=0;i<3;i++){
  const x=.3+i*.32
  C(x,1.14,.06,.09,.12,steel)
  C(x,1.38,.06,.11,.36,late?glass:juice[i])
  C(x,1.58,.06,.04,.06,steel)
 }
 // Chrome espresso machine & cash register.
 B(len*.26,1.28,.04,.64,.42,.42,late?rust:steel)
 B(len*.26,1.52,.04,.58,.06,.38,late?dark:enamel)
 B(-len*.42,1.22,0,.36,.3,.34,dark)
 if(!late&&era===0)C(-len*.42,1.4,.05,.09,.06,lit(0xffe7a8,1.2))
}

function scatterDebris(b,c,R,n){
 const B=b.box.bind(b)
 for(let i=0;i<n;i++){
  const u=c.l+.6+R()*(c.w-1.2),v=c.t+.6+R()*(c.d-1.2)
  B(u,.008+i*.0006,v,.12+.14*R(),.004,.1+.14*R(),i%3?glass:paper,rot(R()*PI))
 }
}

export function cafeRoom(spec,c,k){
 const {b,B,C,S,R,m,f,era,late,obstacles}=spec
 const isCafe=m.b.id===cafe.id,isPort=m.b.id===riverPort.id
 if(!isCafe&&!isPort)return false

 if(isCafe&&k==='cafe'){
  // Long bar counter tucked along the SE inner wall (c.b), away from stained glass (c.t) & center spawn.
  const barLen=Math.min(5.2,c.w*.34),bx=c.x+2.6,bz=c.b-1.15
  b.group(bx,0,bz,rot(),()=>cafeBar(b,barLen,late,era))
  addObs(obstacles,bx,bz,barLen+.2,.95)

  // Window tables along the stained-glass wall (v = c.t) and river wall (u = c.r).
  const tableXs=[]
  for(let x=c.l+2.2;x<=c.r-2.2;x+=4.1){
   if(Math.hypot(x-c.x,c.t+1.45-c.z)<1.9)continue
   tableXs.push(x)
  }
  for(const [i,tx] of tableXs.entries()){
   const tz=c.t+1.45
   b.group(tx,0,tz,rot(late?(R()-.5)*.22:0),()=>{
    canteenTable(b,1.25,.8,late?s(0x887f6e,4,.7,.1,.4):cream,late)
    for(const sx of [-.68,.68]){
     b.group(sx,0,0,rot(sx<0?H:-H),()=>diningChair(b,late?rust:oak,cloth,late))
    }
    if(era===0)b.group(0,.76,0,rot(),()=>placeSetting(b,R,i%2===0))
   })
   addObs(obstacles,tx,tz,1.95,.95)
  }
  // Extra row of tables in the east corner overlooking the Prypjat river.
  for(const tz of [c.z+1.4]){
   const tx=c.r-2.1
   if(Math.hypot(tx-c.x,tz-c.z)<2.2)continue
   b.group(tx,0,tz,rot(),()=>{
    canteenTable(b,1.2,.8,cream,late)
    b.group(0,0,.68,rot(PI),()=>diningChair(b,late?rust:oak,cloth,late))
    if(era===0)b.group(0,.76,0,rot(),()=>placeSetting(b,R,false))
   })
   addObs(obstacles,tx,tz,1.35,1.65)
  }
  // Hanging pendant lamps & potted plants.
  if(!late)for(let x=c.l+3.2;x<c.r-2;x+=5.2){
   housePlant(b,x,c.b-.8,1.5,false)
  }
  if(late)scatterDebris(b,c,R,26)
  return true
 }

 if(isCafe&&k==='foyer'){
  // Coat rack & welcome sign along north edge (clear of street entry at c.l and cafe door).
  b.group(c.x,0,c.t+.5,rot(),()=>{
   B(0,1.0,0,2.4,2.0,.42,late?rust:walnut)
   S(0,2.2,.24,1.8,.34,115,undefined,late?0:.35)
  })
  addObs(obstacles,c.x,c.t+.5,2.48,.52)
  return true
 }

 if(isCafe&&k==='kitchen'){
  // Steel range & prep counter along outer wall (c.b).
  const kx=c.x,kz=c.b-.65
  b.group(kx,0,kz,rot(PI),()=>{
   B(0,.46,0,Math.min(4.8,c.w-1.6),.92,.72,late?rust:steel)
   for(let i=-1;i<=1;i++)B(i*1.1,.94,0,.6,.04,.54,dark)
   B(0,2.15,0,Math.min(4.6,c.w-1.8),.45,.78,late?rust:steel)
  })
  addObs(obstacles,kx,kz,Math.min(4.8,c.w-1.6)+.1,.85)
  return true
 }

 if(isPort&&k==='station'){
  b.group(c.x,0,c.t+.6,rot(),()=>{
   B(0,.52,0,3.2,1.04,.64,late?rust:teal)
   B(0,1.06,0,3.3,.05,.72,enamel)
   S(0,2.05,-.12,1.8,1.05,130)
   S(0,2.75,-.12,2.2,.38,102,undefined,late?0:.35)
  })
  addObs(obstacles,c.x,c.t+.6,3.38,.78)
  return true
 }

 return false
}
