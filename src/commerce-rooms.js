// Period interiors for Busbahnhof (84141949), Postamt (84141435) and
// Kaufhaus (84141651). Obstacles MUST remain identical across era = 0, 1, 2.
import {surface as s} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot} from './math.js'
import {busStation,postOffice,departmentStore,gastronom,pharmacy,olympia} from './commerce.js'
import {canteenTable,diningChair,housePlant} from './furniture.js'
const H=PI/2

const steel=s(0xa2aaa8,2,.32,.74,.4),dark=s(0x232729,9,.56,.12,.32)
const rust=s(0x824c30,22,.78,.32,.4),enamel=s(0xe5e3da,31,.26,.08,.35)
const cream=s(0xe2dccb,3,.58,.06,.34),oak=s(0x9a6539,27,.42,.12,.45)
const teal=s(0x366970,3,.44,.1,.32),blue=s(0x285d7e,3,.46,.12,.36)
const glass=s(0x88abb4,33,.14,.32,.4),paper=s(0xe6dfc8,3,.8,0,.65)
const suitcase=s(0x6e472d,28,.75,.04,.45),red=s(0x9c3224,3,.48,.1,.32)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

function scatterPaper(b,c,R,n){
 const B=b.box.bind(b)
 for(let i=0;i<n;i++){
  const u=c.l+.8+R()*(c.w-1.6),v=c.t+.8+R()*(c.d-1.6)
  B(u,.008+i*.0006,v,.2,.003,.28,i%3?paper:cream,rot(R()*PI))
 }
}

export function commerceRoom(spec,c,k){
 const {b,B,C,S,R,m,f,era,late,obstacles}=spec
 const id=m.b.id

 // Busbahnhof (84141949)
 if(id===busStation.id){
  if(k==='station'){
   // Signs on north rear wall.
   S(c.x-4.2,2.55,c.t+.14,3.8,.62,122,undefined,late?.14:.45)
   S(c.x+4.2,1.85,c.t+.14,2.8,1.8,130,undefined,late?.18:.5)
   if(era===1)S(c.x,1.85,c.t+.14,2.1,1.3,107,undefined,.55)
   // Waiting bench rows flanking center lane (|x - c.x| >= 2.2 clear for spawn & gate!).
   for(const sx of [-5.8,5.8]){
    for(const bz of [c.t+3.6,c.t+7.4]){
     const bx=c.x+sx
     B(bx,.24,bz,4.4,.48,.58,late?rust:oak)
     B(bx,.62,bz-.24,4.4,.42,.08,late?rust:teal)
     addObs(obstacles,bx,bz,4.55,.78)
     // Evacuation suitcases tucked beside benches on 26/27 April (no extra obstacle!).
     if(era===1){
      B(bx+1.4,.22,bz+.52,.58,.44,.24,suitcase)
      B(bx+.7,.18,bz+.48,.46,.36,.2,red)
     }
    }
   }
   // Coin luggage lockers along east wall.
   B(c.r-.45,.95,c.z,.62,1.9,6.2,late?rust:s(0x52696c,2,.45,.32,.4))
   addObs(obstacles,c.r-.45,c.z,.85,6.4)
   if(late)scatterPaper(b,c,R,26)
   return true
  }
  if(k==='tickets'){
   const kx=c.l+1.25,kz=c.z
   B(kx,.55,kz,1.1,1.1,4.8,late?rust:teal)
   B(kx,1.68,kz,1.02,1.15,4.6,late?s(0x3a4042,3,.5,.1,.3):glass)
   S(kx+.58,2.45,kz,2.4,.42,115,rot(H),late?.12:.5)
   addObs(obstacles,kx,kz,1.3,5.0)
   return true
  }
  return false
 }

 // Postamt (84141435)
 if(id===postOffice.id){
  if(k==='post'){
   // Long service counter along north wall (c.t + 1.25), clear of south gate and center spawn.
   const cx=c.x-2.0,cz=c.t+1.35
   B(cx,.52,cz,18.0,1.04,.86,late?rust:blue)
   B(cx,1.06,cz,18.2,.05,.96,enamel)
   for(let x=cx-7.5;x<=cx+7.5;x+=3.0){
    B(x,1.52,cz-.24,.08,.86,.52,steel)
    if(!late)B(x+1.5,1.52,cz-.24,2.85,.78,.04,glass)
    // Brass/enamel parcel scales.
    B(x+1.2,1.16,cz+.1,.38,.16,.38,late?rust:steel)
   }
   S(cx,2.55,c.t+.14,3.4,.58,118,undefined,late?.12:.46)
   addObs(obstacles,cx,cz,18.3,1.1)
   // Subscriber P.O. box wall on west corner.
   S(c.l+1.4,1.68,c.z+3.2,2.4,1.4,109,rot(H),late?.16:.38)
   // Four intercity telephone booths along west side of south wall (clear of east door & center gate).
   for(let i=0;i<4;i++){
    const tx=c.l+2.4+i*1.65,tz=c.b-.85
    B(tx,1.15,tz,1.05,2.3,1.05,late?rust:oak)
    B(tx,1.25,tz-.52,.82,1.9,.05,late?s(0x3a4042,3,.5,.1,.3):glass)
    S(tx,2.18,tz-.56,.72,.24,48,rot(PI),late?.1:.48)
    addObs(obstacles,tx,tz,1.25,1.25)
   }
   // Customer writing desk on the east side (clear of center lane x = c.x and east door).
   const dx=c.x+7.5,dz=c.b-1.5
   B(dx,.5,dz,2.4,1.0,.68,late?rust:oak)
   addObs(obstacles,dx,dz,2.6,.85)
   if(late)scatterPaper(b,c,R,28)
   return true
  }
  if(k==='work'&&f===1){
   // АТС telephone exchange relay cabinet rows (flanking clear central walkway at c.x).
   for(const sx of [-8.0,-4.4,4.4,8.0]){
    const rx=c.x+sx
    for(const dz of [-3.2,3.2]){
     if(c.d<12&&Math.abs(dz)>2.5)continue
     B(rx,1.15,c.z+dz,.82,2.3,3.8,late?rust:s(0x5c686a,2,.45,.32,.4))
     addObs(obstacles,rx,c.z+dz,1.0,4.0)
    }
   }
   // Overhead steel cable tray.
   B(c.x,2.75,c.z,Math.min(18.0,c.w-2),.14,.62,dark)
   if(late)scatterPaper(b,c,R,20)
   return true
  }
  return false
 }

 // Kaufhaus / Універмаг (84141651)
 if(id===departmentStore.id){
  if(k==='shop'){
   // Main display hall: glass counters & checkout desk flanking clear center lane.
   if(c.w>24){
    for(const sx of [-10.0,-5.0,5.0,10.0]){
     for(const dz of [-3.2,3.2]){
      const dx=c.x+sx,dz2=c.z+dz
      if(dx<c.l+2.2||dx>c.r-2.2||Math.abs(dz2-c.z)<1.2)continue
      B(dx,.48,dz2,3.4,.96,.85,late?rust:enamel)
      B(dx,1.18,dz2,3.3,.46,.8,late?s(0x3a4042,3,.5,.1,.3):glass)
      if(!late)B(dx-.7,1.06,dz2,.42,.26,.3,dark) // radio/TV box on shelf
      addObs(obstacles,dx,dz2,3.55,1.05)
     }
    }
    // Checkout counter tucked near SE corner.
    B(c.r-2.4,.5,c.b-2.0,3.2,1.0,.9,late?rust:teal)
    S(c.r-2.4,1.95,c.b-2.0,1.4,.35,93,undefined,late?.1:.48)
    addObs(obstacles,c.r-2.4,c.b-2.0,3.4,1.1)
    if(late)scatterPaper(b,c,R,32)
   }else{
    // Smaller front department bay.
    b.group(c.x-3.0,0,c.z,rot(),()=>canteenTable(b,2.8,.85,enamel,late))
    addObs(obstacles,c.x-3.0,c.z,3.0,1.05)
    b.shape('sheet',c.l+.14,1.68,c.z,1.8,1.1,.001,poster('map'),rot(H))
    if(!late)housePlant(b,c.r-1.6,c.t+1.6,1.5,false)
   }
   return true
  }
  if(k==='foyer'){
   if(!late)housePlant(b,c.l+1.6,c.t+1.6,1.5,false)
   if(!late)housePlant(b,c.r-1.6,c.t+1.6,1.5,false)
   return true
  }
  return false
 }

 // Handelszentrum & Gastronom am Zentralplatz (4122139)
 if(id===gastronom.id&&c.i===0){
  // Keep |u - c.x| < 6.5 && |v - c.z| < 4.0 (central stair) and 3.6 m perimeter clear!
  if(f===0){
   S(c.x-14,2.6,c.t+.14,6.4,1.0,78,undefined,late?.12:.46)
   S(c.x+14,2.6,c.t+.14,3.4,.65,93,undefined,late?.12:.48)
   // Four refrigerated dairy/meat display cases.
   for(const sx of [-14,14])for(const sz of [-7.5,7.5]){
    const dx=c.x+sx,dz=c.z+sz
    B(dx,.52,dz,8.0,1.04,1.18,late?rust:enamel)
    B(dx,1.16,dz,7.8,.32,1.08,late?s(0x3a4042,3,.5,.1,.3):glass)
    addObs(obstacles,dx,dz,8.2,1.35)
   }
   // Two checkout counters flanking central stair clear zone.
   for(const sx of [-14,14]){
    B(c.x+sx,.48,c.z,3.6,.96,.88,late?rust:teal)
    addObs(obstacles,c.x+sx,c.z,3.8,1.05)
   }
   // Four wire supermarket shopping carts (тележки).
   for(const sx of [-9.5,9.5])for(const sz of [-7.5,7.5]){
    const cx=c.x+sx,cz=c.z+sz,cm=late?rust:steel
    B(cx,.56,cz,.62,.42,.92,cm)
    B(cx,.16,cz,.52,.06,.82,dark)
    B(cx,.84,cz-.48,.62,.06,.06,late?dark:red)
    for(const kx of [-.26,.26])for(const kz of [-.38,.38])C(cx+kx,.1,cz+kz,.06,.05,dark,rot(0,0,H))
    addObs(obstacles,cx,cz,.9,1.2)
   }
   if(late)scatterPaper(b,c,R,34)
  }else{
   S(c.x,2.6,c.t+.14,6.4,1.0,79,undefined,late?.12:.46)
   b.shape('sheet',c.l+.14,1.72,c.z,1.8,1.2,.001,poster('books'),rot(H))
   for(const sx of [-14,14])for(const sz of [-7.5,7.5]){
    B(c.x+sx,.75,c.z+sz,8.0,1.5,.92,late?rust:oak)
    addObs(obstacles,c.x+sx,c.z+sz,8.2,1.1)
   }
   for(const sx of [-14,14]){
    B(c.x+sx,.48,c.z,3.6,.96,.88,late?rust:enamel)
    addObs(obstacles,c.x+sx,c.z,3.8,1.05)
   }
   if(late)scatterPaper(b,c,R,24)
  }
  return true
 }

 // Stadtapotheke (279251230)
 if(id===pharmacy.id&&c.i===0){
  // Keep |v - c.z| < 3.6 (stair) and 2.8 m perimeter walls clear!
  if(f===0){
   S(c.x,2.55,c.t+.14,4.2,.85,88,undefined,late?.12:.48)
   // Green medical cross emblem on north wall.
   const crossM=late?s(0x4c6858,4,.68,.06,.3):s(0x2f7d57,3,.42,.08,.35)
   B(c.x+3.2,1.85,c.t+.16,.9,.28,.06,crossM)
   B(c.x+3.2,1.85,c.t+.16,.28,.9,.06,crossM)
   // Prescription counter & apothecary drawer cabinet.
   B(c.x,.5,c.t+4.2,4.4,1.0,.85,late?rust:enamel)
   B(c.x,1.18,c.t+4.2,4.3,.38,.78,late?s(0x3a4042,3,.5,.1,.3):glass)
   addObs(obstacles,c.x,c.t+4.2,4.6,1.05)
   B(c.x,.95,c.b-4.2,4.4,1.9,.75,late?rust:cream)
   if(!late)for(let i=-3;i<=3;i++)C(c.x+i*.52,1.2,c.b-3.78,.06,.18,i%2?s(0x3f7b58,3,.2,.2,.3):s(0x9a6228,3,.2,.2,.3))
   addObs(obstacles,c.x,c.b-4.2,4.6,.95)
   b.shape('sheet',c.l+.14,1.68,c.z-2.2,1.2,1.5,.001,poster('hands'),rot(H))
   b.shape('sheet',c.l+.14,1.68,c.z+2.2,1.2,1.5,.001,poster('eyes'),rot(H))
  }else{
   for(const dz of [c.t+4.2,c.b-4.2]){
    B(c.x,.95,dz,4.4,1.9,.72,late?rust:steel)
    addObs(obstacles,c.x,dz,4.6,.92)
   }
  }
  if(late)scatterPaper(b,c,R,16)
  return true
 }

 // Café Olympia (84141584)
 if(id===olympia.id&&c.i===0){
  // Keep |u - c.x| < 3.0 && |v - c.z| < 2.5 and 3.0 m perimeter clear!
  B(c.x-9.0,.52,c.z,4.2,1.04,.85,late?rust:teal)
  B(c.x-9.0,1.06,c.z,4.3,.05,.92,enamel)
  addObs(obstacles,c.x-9.0,c.z,4.4,1.05)
  S(c.x-9.0,2.45,c.t+.14,2.8,.55,114,undefined,late?.12:.48)
  S(c.x,2.45,c.t+.14,2.8,.55,87,undefined,late?.12:.48)
  S(c.x+8.5,2.45,c.t+.14,5.4,.62,131,undefined,late?.12:.42)
  for(const tx of [c.x+6.0,c.x+11.0])for(const tz of [c.z-3.0,c.z+3.0]){
   b.group(tx,0,tz,rot(),()=>{
    canteenTable(b,1.2,.8,cream,late)
    b.group(0,0,.62,rot(PI),()=>diningChair(b,oak,s(0x567a74,3,.5,.06,.3),late))
   })
   addObs(obstacles,tx,tz,1.35,1.35)
  }
  if(late)scatterPaper(b,c,R,20)
  return true
 }

 return false
}
