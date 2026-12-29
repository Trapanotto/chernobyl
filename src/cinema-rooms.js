// Period interiors for Kino Prometej (84141486) and the Music School (84141772).
// Obstacles MUST remain identical across era = 0, 1, 2 (verified by town.test.js).
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {rng,rot,PI} from './math.js'
import {cinema,musicSchool} from './cinema.js'
import {canteenTable,diningChair,stackingChair,housePlant} from './furniture.js'
const H=PI/2

const steel=s(0xa4aba9,2,.32,.72,.4),dark=s(0x222526,2,.54,.28,.45)
const rust=s(0x824d31,22,.78,.32,.4),enamel=s(0xe5e3da,31,.26,.08,.35)
const cream=s(0xe4dfd0,3,.56,.06,.4),oak=s(0x9a6539,27,.42,.12,.45)
const walnut=s(0x52311b,27,.44,.12,.42),ebony=s(0x161719,9,.16,.48,.48)
const brass=s(0xc59f56,2,.28,.78,.5),ivory=s(0xeeeade,3,.26,.08,.35)
const teal=s(0x3a6e74,3,.42,.1,.32),glass=s(0x87a9b2,33,.14,.32,.4)
const paper=s(0xe6dfc8,3,.8,0,.65),velvet=s(0x8c2824,28,.78,.04,.48)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

// Soviet 35mm cinema projector (КПТ-style pedestal, lamp house, lens & film spools).
export function projector(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),body=late?rust:s(0x3b494e,2,.38,.58,.42)
 // Cast-iron pedestal base.
 B(0,.42,0,.58,.84,.72,dark)
 B(0,.88,0,.46,.08,.56,steel)
 // Lamp house (rear) and mechanism head (front, facing -z toward screen).
 B(0,1.22,.28,.44,.58,.68,body)
 B(0,1.24,-.22,.32,.44,.32,late?rust:steel)
 // Ventilation dome on lamp house.
 C(0,1.58,.28,.13,.14,dark)
 // Objective lens barrel facing -z.
 C(0,1.28,-.46,.075,.24,brass,rot(0,H))
 // Upper and lower film reel magazines.
 for(const [y,z] of [[1.74,-.04],[.98,-.44]]){
  C(0,y,z,.23,.12,body,rot(0,0,H))
  for(const side of [-1,1]){
   const axis=rot(0,0,H)
   C(side*.068,y,z,.19,.015,late?dark:steel,axis)
   C(side*.086,y,z,.038,.026,late?rust:brass,axis)
   for(let i=0;i<6;i++){
    const a=i*PI/3
    C(side*.078,y+.121*Math.cos(a),z+.121*Math.sin(a),.04,.006,dark,axis)
   }
  }
 }
 for(const side of [-1,1])for(let i=0;i<6;i++)B(side*.222,1.12+i*.049,.317,.009,.016,.405,dark)
 // Glow inside viewing aperture in 1986.
 if(!late)C(0,1.28,-.585,.045,.01,lit(0xfff1c4,3.2),rot(0,H))
}

// Concert grand piano (Рояль): curved black rim, three legs, keyboard, brass pedals & harp.
function grandPiano(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),body=late?s(0x2a2521,4,.68,.12,.38):ebony
 // Three tapered legs (always placed identically).
 for(const [x,z] of [[-.68,.78],[.68,.78],[0,-.92]]){
  C(x,.38,z,.055,.76,body)
  C(x,.03,z,.04,.06,brass)
 }
 // Main rectangular front case & curved tail.
 B(0,.84,.36,1.54,.24,1.28,body)
 B(-.16,.84,-.46,1.22,.24,1.02,body)
 B(-.42,.84,-.94,.66,.24,.46,body)
 // Exposed gold-painted cast-iron harp/frame visible when lid is propped or broken.
 B(0,.97,.22,1.38,.03,1.04,late?s(0x887241,4,.58,.36,.4):brass)
 // Tensioned strings across the harp.
 for(let i=-5;i<=5;i++)B(i*.1,.995,-.12,.008,.01,1.32,steel)
 // Lid: propped cleanly in 1986, slumped/ajar on hinges in 2019.
 if(late){
  B(.12,1.06,.18,1.52,.04,1.65,body,rot(.04,-.12,-.16))
 }else{
  B(.38,1.34,.2,1.52,.04,1.65,body,rot(0,0,.52))
  C(.62,1.16,.58,.015,.62,brass,rot(0,0,-.2))
 }
 // Keyboard bed, white ivory keys & black sharps.
 B(0,.78,.98,1.42,.12,.32,body)
 B(0,.85,1.02,1.34,.025,.2,ivory)
 for(let i=-12;i<=12;i++){
  if([2,5].includes(Math.abs(i)%7))continue
  B(i*.052,.87,.97,.026,.024,.11,ebony)
 }
 // Lyre & brass pedals.
 B(0,.34,.68,.26,.68,.06,body)
 for(const x of [-.08,0,.08])B(x,.06,.76,.03,.02,.12,brass)
 // Music desk with sheet music.
 if(!late){
  B(0,1.08,.76,.74,.24,.02,walnut,rot(-.22))
  B(0,1.1,.78,.56,.19,.008,paper,rot(-.22))
 }
}

// Upright practice piano (Пианино).
function uprightPiano(b,late){
 const B=b.box.bind(b),body=late?s(0x3a2b22,4,.7,.1,.35):walnut
 B(0,.66,-.14,1.46,1.32,.44,body)
 B(0,.76,.14,1.44,.14,.28,body)
 B(0,.84,.16,1.34,.025,.2,ivory)
 for(let i=-11;i<=11;i++)if(![2,5].includes(Math.abs(i)%7))B(i*.054,.86,.11,.026,.022,.1,ebony)
 for(const x of [-.58,.58])B(x,.34,.22,.08,.68,.08,body)
 for(const x of [-.07,.07])B(x,.06,.2,.03,.02,.1,brass)
}

function scatterSheets(b,c,R,n){
 const B=b.box.bind(b)
 for(let i=0;i<n;i++){
  const u=c.l+.6+R()*(c.w-1.2),v=c.t+.6+R()*(c.d-1.2)
  B(u,.008+i*.0006,v,.21,.003,.29,paper,rot(R()*PI))
 }
}

export function cinemaRoom(spec,c,k){
 const {b,B,C,S,R,m,f,late,obstacles}=spec
 const isCinema=m.b.id===cinema.id,isMusic=m.b.id===musicSchool.id
 if(!isCinema&&!isMusic)return false

 // Add projection portholes on the south wall inside the auditorium, then let
 // town-objects.js build the seating and projection screen.
 if(isCinema&&k==='cinema'){
  for(const x of [c.x-2.4,c.x+2.4]){
   B(x,5.25,c.b-.1,1.15,.85,.14,dark)
   B(x,5.25,c.b-.16,.95,.65,.04,late?s(0x3a4042,3,.5,.1,.3):glass)
  }
  return false
 }

 if(isCinema&&k==='foyer'){
  // Ticket booth ("КАССА") tucked along the west side (clear of street gate at c.r).
  const kx=c.l+1.35,kz=c.z+1.8
  b.group(kx,0,kz,rot(H),()=>{
   B(0,.58,0,2.6,1.16,1.25,late?rust:teal)
   B(0,1.76,0,2.52,1.2,1.18,late?s(0x3b4042,3,.5,.1,.3):glass)
   B(0,2.46,0,2.76,.22,1.38,cream)
   S(0,2.46,.71,1.65,.34,93,undefined,late?.12:.52)
  })
  addObs(obstacles,kx,kz,1.45,2.75)

  // Framed poster display cases along north wall.
  for(const [i,x] of [c.l+2.2,c.r-2.2].entries()){
   B(x,1.58,c.t+.12,1.35,1.65,.08,late?rust:dark)
   if(i===0)b.shape('sheet',x,1.58,c.t+.18,1.2,1.48,.001,poster('atom'))
   else S(x,1.58,c.t+.18,1.2,1.48,132,undefined,late?.12:.45)
  }
  // Waiting benches along east wall corners.
  for(const bz of [c.t+2.1,c.b-2.1]){
   B(c.r-1.05,.25,bz,.55,.5,2.1,oak)
   addObs(obstacles,c.r-1.05,bz,.75,2.25)
  }
  if(!late)housePlant(b,c.l+1.2,c.t+1.4,1.6,false)
  if(late)scatterSheets(b,c,R,20)
  return true
 }

 if(isCinema&&k==='projection'){
  // Twin 35mm КПТ projectors facing the north projection windows (c.t).
  for(const [i,px] of [c.x-2.4,c.x+2.4].entries()){
   const pz=c.t+1.95
   b.group(px,0,pz,rot(),()=>projector(b,late))
   addObs(obstacles,px,pz,.95,1.2)
   // Matching projection window in the north wall.
   B(px,1.36,c.t+.08,1.05,.72,.12,dark)
   B(px,1.36,c.t+.14,.86,.54,.04,late?s(0x3a4042,3,.5,.1,.3):glass)
  }
  // Rewind workbench & stacked 35mm film reels along the south wall.
  const wx=c.x+4.8,wz=c.b-1.05
  b.group(wx,0,wz,rot(),()=>{
   B(0,.44,0,3.2,.88,.82,late?rust:s(0x4b5c5b,3,.48,.12,.35))
   B(0,.9,0,3.34,.06,.92,oak)
   for(let i=-2;i<=2;i++)C(i*.58,.96,0,.22,.05,late?dark:steel)
  })
  addObs(obstacles,wx,wz,3.4,1.0)
  // Film canister storage rack along the west end.
  const rx=c.l+1.1,rz=c.z
  b.group(rx,0,rz,rot(H),()=>{
   for(const y of [.2,.75,1.3,1.85]){
    B(0,y,0,2.8,.05,.46,late?rust:steel)
    for(let i=-3;i<=3;i++)if(!late||i%2)C(i*.36,y+.12,0,.15,.16,late?rust:s(0x6c7a7c,2,.38,.5,.4))
   }
   for(const x of [-1.35,1.35])B(x,1.0,0,.06,2.0,.46,dark)
  })
  addObs(obstacles,rx,rz,.65,2.9)
  if(late){
   // Unspooled dark film strips curled on the floor near the projectors.
   for(let i=0;i<14;i++){
    const u=c.x-4+R()*9,v=c.t+1.4+R()*3.2
    B(u,.012+i*.0008,v,.045,.003,.9+.8*R(),dark,rot(R()*PI))
   }
  }
  return true
 }

 if(isMusic&&k==='rehearsal'){
  // Recital hall stage at the south end (c.b), grand piano facing the audience rows.
  const stZ=c.b-2.6
  B(c.x,.36,stZ,c.w-2.2,.72,4.8,late?s(0x62503e,27,.68,.06,.35):oak)
  addObs(obstacles,c.x,stZ,c.w-2.2,4.9)
  // Grand piano on the stage (placed cleanly above the 0.72 m deck).
  b.group(c.x-1.2,.72,stZ,rot(.35),()=>grandPiano(b,late))
  // Heavy stage curtain backdrop behind the piano.
  B(c.x,2.1,c.b-.14,c.w-2.6,3.2,.18,late?s(0x4b2422,28,.82,.02,.4):velvet)
  // Audience seating rows facing south toward the stage.
  for(let row=0;row<4;row++){
   const rz=c.t+2.4+row*1.85
   for(let j=-5;j<=5;j++){
    if(j===0)continue
    const ux=c.x+j*1.25
    b.group(ux,0,rz,rot(PI),()=>stackingChair(b,late?rust:oak,late))
   }
   addObs(obstacles,c.x-3.75,rz,5.8,.6)
   addObs(obstacles,c.x+3.75,rz,5.8,.6)
  }
  if(late)scatterSheets(b,c,R,34)
  return true
 }

 if(isMusic&&k==='music'){
  // Practice room: upright piano against the west wall, music stand & chairs.
  const px=c.l+.62,pz=c.z
  b.group(px,0,pz,rot(H),()=>uprightPiano(b,late))
  addObs(obstacles,px,pz,.95,1.65)
  // Piano stool & student table.
  B(px+.95,.25,pz,.48,.5,.48,late?rust:walnut)
  addObs(obstacles,px+.95,pz,.62,.62)
  const tx=c.r-1.8,tz=c.t+1.8
  b.group(tx,0,tz,rot(),()=>{
   canteenTable(b,1.2,.75,cream,late)
   b.group(0,0,.62,rot(PI),()=>diningChair(b,oak,velvet,late))
  })
  addObs(obstacles,tx,tz,1.35,1.2)
  if(late)scatterSheets(b,c,R,16)
  return true
 }

 if(isMusic&&k==='foyer'){
  // Welcome bench & bulletin board clear of entry at c.r.
  B(c.l+1.1,.25,c.z,.55,.5,2.4,oak)
  addObs(obstacles,c.l+1.1,c.z,.72,2.55)
  b.shape('sheet',c.l+.14,1.62,c.z,1.5,.95,.001,poster('notes'),rot(H))
  if(!late)housePlant(b,c.l+1.1,c.t+1.5,1.5,false)
  return true
 }

 return false
}
