// Prypjat Sanitary-Epidemiological Station (СЕС, 84141779), Infectious Clinic
// (84141762) and Worker Dormitory on Lazareva 8 (84141224).
// Building outlines derive from OSM; room equipment and roof masts are model studies.
import {surface as s,lit} from './geometry.js'
import {art,poster} from './murals.js'
import {PI,TAU,sin,cos,rot} from './math.js'
const H=PI/2

export const ses={id:84141779}
export const infection={id:84141762}
export const dorm={id:84141224}

export function inHealthDormArea(x,z){
 return Math.hypot(x-986,z-126)<42||Math.hypot(x-1129,z+67)<44||Math.hypot(x+221,z+176)<62
}

const enamel=s(0xe2e0d4,3,.42,.08,.35)
const cream=s(0xdfd8c6,3,.58,.05,.32)
const steel=late=>s(late?0x715644:0x9ca4a6,late?4:2,.36,.68,.4)
const dark=s(0x282d30,9,.52,.2,.35)
const lead=s(0x565b60,2,.68,.45,.4)
const teal=s(0x4c7e7c,3,.48,.12,.34)
const rust=s(0x7a482e,22,.78,.32,.45)
const glass=s(0x8bb0b5,33,.18,.34,.42)
const wood=s(0x8c5e35,27,.48,.1,.45)
const bedWhite=s(0xdadfd9,3,.55,.08,.38)
const blanket=s(0x4c6e85,28,.86,.02,.52)
const red=s(0xb53226,3,.46,.08,.36)
const blue=s(0x2f688d,3,.46,.08,.36)
const yellow=s(0xdcae3b,3,.46,.08,.36)
const brass=s(0xc49c54,2,.32,.68,.4)
const stoveWhite=s(0xdcdbd2,3,.4,.18,.32)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function healthDormExterior(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 // 1) СЕС (84141779) rooftop aerosol/fallout sampling mast & weather vane.
 const roofY=3*3.05+.58
 b.group(986.0,roofY,126.3,rot(.606),()=>{
  B(0,.18,0,1.6,.36,1.6,s(0x8c8a82,0,.8,.05,.3))
  C(0,2.9,0,.07,5.4,steel(late),undefined,'pipe')
  for(const a of [0,TAU/3,TAU*2/3])L([.7*sin(a),.35,.7*cos(a)],[0,3.2,0],.025,steel(late))
  // Cross-arm aerosol filter sampler drums & anemometer vane.
  L([-.9,4.5,0],[.9,4.5,0],.035,steel(late))
  C(-.85,4.68,0,.16,.28,late?rust:enamel)
  C(.85,4.78,0,.11,.36,late?rust:red)
  B(.25,5.55,0,.62,.22,.025,late?rust:yellow)
  if(!late)b.shape('globe',0,5.66,0,.16,.16,.16,lit(0xff5a36,8))
 })
 // Facade clinical cross plaque clear of entry.out.
 b.group(986.0,4.6,126.3,rot(.606),()=>{
  B(0,0,6.68,2.6,.95,.14,late?s(0x9a9386,4,.75,.05,.4):enamel)
  B(-.85,0,6.77,.46,.14,.04,red)
  B(-.85,0,6.77,.14,.46,.04,red)
  B(.35,.06,6.77,1.2,.24,.04,teal)
 })
}

export function healthDormRoom(spec,c,k){
 const {b,B,C,L,m,f,late,obstacles}=spec
 const id=m.b.id

 // --- 1) Gesundheitsamt / СЕС (84141779) ---
 if(id===ses.id&&f===0){
  if(c.i===11){
   // Radiological Monitoring Lab: lead-brick gamma counting castles & scaler racks.
   const bx=-2.25,bz=-4.65
   B(bx,.44,bz,.68,.88,2.6,late?rust:wood)
   // Two stacked lead-brick gamma counting shields (Свинцевий будиночок).
   for(const oz of [-.75,.55]){
    B(bx,.98,bz+oz,.52,.22,.56,lead)
    for(const sx of [-.18,.18])B(bx+sx,1.22,bz+oz,.14,.28,.52,lead)
    B(bx,1.42,bz+oz,.52,.14,.52,lead)
    C(bx,1.22,bz+oz,.08,.24,brass)
   }
   addObs(obstacles,bx,bz,.74,2.68)

   // East scaler/radiometer bench with indicator lights.
   const ex=2.25,ez=-4.65
   B(ex,.44,ez,.68,.88,2.6,late?rust:enamel)
   for(const oz of [-.72,.45]){
    B(ex,1.16,ez+oz,.48,.52,.64,dark)
    B(ex-.25,1.24,ez+oz,.02,.22,.36,late?s(0x3a403d,3,.5,.1,.3):s(0x7da896,9,.28,.3,.4))
    if(!late)for(const dy of [.14,-.08])b.shape('globe',ex-.26,1.16+dy,ez+oz-.2,.035,.035,.035,lit(dy>0?0x76e885:0xffb83d,7))
   }
   addObs(obstacles,ex,ez,.74,2.68)

   // North air-filter sample dryer cabinet.
   B(0,.88,-5.98,2.4,1.76,.62,late?rust:enamel)
   for(const ox of [-.65,.65])B(ox,1.1,-5.66,.88,.72,.04,glass)
   addObs(obstacles,0,-5.98,2.48,.7)

   b.shape('sheet',c.l+.14,1.95,-4.2,1.25,.88,.001,poster('map'),rot(H))
   b.shape('sheet',c.r-.14,1.95,-4.2,1.1,.85,.001,poster('atom'),rot(-H))
   return true
  }
  if(c.i===13){
   // Water & Bacteriology Lab: glazed chemical fume hood & centrifuge shelves.
   B(3.35,.48,-4.9,.84,.96,1.85,late?rust:enamel)
   B(3.35,1.52,-4.9,.82,1.12,1.8,late?s(0x5d5b54,4,.7,.1,.4):enamel)
   B(3.78,1.5,-4.9,.03,.92,1.62,glass)
   C(3.35,2.48,-4.9,.14,.85,steel(late))
   addObs(obstacles,3.35,-4.9,.92,1.95)

   B(7.75,.95,-4.65,.62,1.9,2.4,late?rust:steel(late))
   B(7.75,1.05,-4.65,.58,.05,2.32,cream)
   C(7.72,1.22,-4.2,.18,.28,late?rust:bedWhite)
   if(!late)for(let i=0;i<5;i++)C(7.72,1.16,-5.45+i*.18,.045,.18,[blue,red,enamel][i%3])
   addObs(obstacles,7.75,-4.65,.7,2.48)
   return true
  }
 }

 // --- 2) Krankenhaus · Infektionsabteilung (84141762) ---
 if(id===infection.id&&f===0){
  if(c.i===11){
   // Meltzer Isolation Box Ward (Ізоляційний бокс).
   // Observation glazed partition stub on west side leaving >2.2 m clear corridor to door & center.
   B(-4.65,.52,-4.85,1.85,1.04,.22,late?rust:enamel)
   B(-4.65,1.64,-4.85,1.85,1.2,.04,glass)
   B(-4.65,2.32,-4.85,1.88,.16,.22,late?rust:enamel)
   B(-3.72,1.2,-4.85,.12,2.4,.22,steel(late))
   addObs(obstacles,-4.65,-4.85,1.92,.32)

   // Two enameled isolation beds with grounded tubular legs.
   for(const [bx,bz] of [[-4.65,-9.6],[-1.05,-9.6]]){
    B(bx,.34,bz,1.08,.12,1.98,steel(late))
    for(const lx of [-.49,.49])for(const lz of [-.95,.95])C(bx+lx,.17,bz+lz,.032,.34,steel(late))
    for(const sz of [-.95,.95])B(bx,.66,bz+sz,1.08,.62,.06,bedWhite)
    B(bx,.48,bz,1.02,.18,1.88,late?s(0x888173,28,.9,.02,.5):bedWhite)
    if(!late)B(bx,.58,bz+.22,1.0,.08,1.25,blanket)
    B(bx,.6,bz-.72,.78,.14,.38,late?s(0x7c7568,28,.9):cream)
    addObs(obstacles,bx,bz,1.16,2.08)
   }
   // Stainless double-door pass-through hatch & washbasin on east wall.
   B(-.48,.82,-5.2,.56,.82,1.2,steel(late))
   B(-.76,.88,-5.2,.04,.64,.52,late?rust:enamel)
   addObs(obstacles,-.48,-5.2,.64,1.28)
   // Wall-mounted UV bactericidal quartz tube on solid interior east wall (active in 1986).
   b.group(-.12,2.45,-7.6,rot(-H),()=>{
    B(0,0,0,1.24,.12,.12,dark)
    C(0,0,.09,.035,1.1,late?s(0x525759,3,.4,.2):lit(0x9ad8ff,3.5),rot(0,0,H))
   })
   return true
  }
  if(c.i===13){
   // Autoclave Sterilization Room (ВК-75 horizontal stainless pressure autoclaves).
   const st=steel(late)
   for(const vz of [-9.2,-5.8]){
    B(.92,.44,vz,1.12,.88,1.38,dark)
    C(.96,1.18,vz,.52,1.18,st,rot(0,0,H))
    C(1.56,1.18,vz,.54,.08,dark,rot(0,0,H))
    b.shape('ring',1.63,1.18,vz,.34,.04,.34,red,rot(0,0,H))
    C(1.54,1.76,vz+.22,.08,.06,brass,rot(0,0,H))
    addObs(obstacles,.92,vz,1.42,1.58)
   }
   // Sterile drum shelving along east wall.
   B(4.98,.95,-7.6,.68,1.9,3.7,st)
   for(let j=0;j<4;j++)B(4.98,.42+j*.42,-7.6,.64,.04,3.62,cream)
   for(let i=-2;i<=2;i++)for(const sy of [.6,.98,1.42]){
    C(4.98,sy,-7.6+i*.66,.21,.28,st)
   }
   addObs(obstacles,4.98,-7.6,.76,3.8)
   return true
  }
 }

 // --- 3) Arbeiterwohnheim · Lasarewa 8 (84141224) ---
 if(id===dorm.id&&f===0){
  if(c.i===25){
   // Communal Kitchen (Общая кухня): 3 Soviet gas stoves (ПГ-4) & prep counter.
   const stove=(sx,sz,a)=>{
    b.group(sx,0,sz,rot(a),()=>{
     B(0,.44,0,.64,.88,.64,late?rust:stoveWhite)
     B(0,.44,.325,.52,.42,.02,dark)
     B(0,.89,0,.66,.04,.66,dark)
     for(const [bx,bz] of [[-.15,-.14],[.15,-.14],[-.15,.14],[.15,.14]]){
      b.shape('ring',bx,.92,bz,.16,.02,.16,dark)
     }
     if(!late){
      C(-.15,1.02,-.14,.1,.18,steel(false))
      C(.15,1.03,.14,.11,.16,red)
     }
    })
    addObs(obstacles,sx,sz,.72,.72)
   }
   stove(-3.72,-5.65,H)
   stove(-3.72,-4.45,H)
   stove(-2.65,-5.92,0)
   // Twin stainless washbasins & shared dining/prep counter along east wall.
   B(-.55,.44,-4.95,.68,.88,2.16,late?rust:wood)
   B(-.55,.9,-4.95,.72,.05,2.22,cream)
   for(const vz of [-5.5,-4.4])B(-.55,.91,vz,.44,.04,.46,steel(late))
   addObs(obstacles,-.55,-4.95,.76,2.26)
   return true
  }
  if(c.i===27){
   // Young Shift-Worker Twin Room.
   for(const [bx,bz] of [[.62,-4.45],[3.61,-4.45]]){
    B(bx,.32,bz,.88,.14,1.94,wood)
    for(const sz of [-.94,.94])B(bx,.54,bz+sz,.88,.68,.06,wood)
    B(bx,.46,bz,.84,.18,1.86,late?s(0x7c7466,28,.9):bedWhite)
    if(!late)B(bx,.56,bz+.2,.82,.07,1.25,bx<2?blanket:s(0x824c48,28,.88))
    B(bx,.58,bz-.68,.64,.14,.36,late?s(0x787063,28,.9):cream)
    addObs(obstacles,bx,bz,.94,2.02)
   }
   // Patterned Soviet wall rug on solid west partition above bed.
   b.shape('sheet',c.l+.14,1.52,-4.45,1.68,1.08,.001,art(0,.02,.02,.46,.36,late?.55:.96,.38),rot(H))
   // Study desk under north window with textbooks, cassette recorder & leaning acoustic guitar.
   B(2.12,.38,-5.92,1.38,.76,.62,late?rust:wood)
   if(!late){
    B(1.85,.79,-5.92,.24,.06,.32,blue,rot(.15))
    B(2.18,.82,-5.88,.34,.14,.18,dark)
    // Acoustic guitar leaning beside desk.
    b.group(1.3,-0,-5.52,rot(.35,-.22),()=>{
     b.shape('globe',0,.32,0,.32,.36,.1,s(0xa86f36,27,.45,.12,.4))
     b.shape('globe',0,.56,0,.22,.24,.1,s(0xa86f36,27,.45,.12,.4))
     C(0,.46,.05,.045,.02,dark,rot(0,H))
     B(0,.88,0,.06,.56,.03,wood)
    })
   }
   addObs(obstacles,2.12,-5.92,1.44,.68)
   return true
  }
  if(c.i===29){
   // Dormitory „Red Corner“ lounge (Червоний куток): chess table, TV stand & periodical rack.
   B(5.08,.38,-4.95,.84,.76,.84,late?rust:wood)
   for(let r=0;r<4;r++)for(let q=0;q<4;q++){
    B(4.84+r*.16,.77,-5.19+q*.16,.155,.018,.155,(r+q)%2?dark:cream)
   }
   for(const oz of [-.68,.68]){
    B(5.08,.24,-4.95+oz,.36,.48,.36,wood)
   }
   addObs(obstacles,5.08,-4.95,.92,1.8)
   // Corner TV stand.
   B(7.72,.38,-5.65,.88,.76,.68,late?rust:wood)
   B(7.72,.96,-5.65,.62,.46,.42,wood)
   B(7.42,.96,-5.45,.46,.34,.04,s(0x2d3f42,9,.18,.4,.35),rot(-H))
   addObs(obstacles,7.72,-5.65,.96,.78)
   // Newspaper & periodical rack along east wall.
   B(8.02,.88,-4.05,.32,1.76,1.35,late?rust:wood)
   for(let j=0;j<3;j++)B(7.88,.55+j*.38,-4.05,.04,.24,1.22,cream)
   addObs(obstacles,8.02,-4.05,.4,1.42)
   return true
  }
 }

 return false
}
