// Youth & Ice-Cream Café (245757483), Sport Café (84141912),
// Central Supply Depot (209650390) and Sporting Goods Store (84141664).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const youthCafe={id:245757483}
export const sportCafe={id:84141912}
export const supplyDepot={id:209650390}
export const sportGoods={id:84141664}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x563922,27,.52,.1,.4)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const green=s(0x2e6d48,3,.64,.06,.38)
const olive=s(0x636e4c,28,.82,.04,.44)
const ivory=s(0xede9dc,3,.48,.04,.32)
const crate=s(0xb08b5a,27,.72,.04,.48)
const velvet=s(0x782524,28,.86,.02,.45)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function cafesWarehousesRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Jugend- & Eiscafé (245757483) ---
 if(id===youthCafe.id&&f===0&&c.i===0){
  // Open-framed ice-cream & espresso bar at (4.2, -3.6), facing west (-x) with NO opaque front glass.
  B(4.2,.44,-3.6,1.8,.88,5.6,late?rust:red)
  B(4.2,.91,-3.6,1.92,.06,5.72,cream)
  // Open chrome rail canopy & fascia sign БУФЕТ (114) facing west.
  for(const pz of [-6.1,-3.6,-1.1]){
   B(3.46,1.25,pz,.04,.64,.04,chrome)
   B(4.2,1.25,pz,.04,.64,.04,chrome)
  }
  B(3.83,1.57,-3.6,.8,.04,5.2,chrome)
  for(const pz of [-6.0,-1.2])C(3.42,1.56,pz,.04,1.38,chrome)
  B(3.42,2.25,-3.6,.08,.44,5.2,late?rust:red)
  S(3.36,2.25,-3.6,2.4,.34,114,rot(-H),late?.2:.9)
  if(!late){
   // Stainless ice-cream tub wells & espresso machine on bar top.
   for(let i=-2;i<=1;i++){
    C(3.82,.96,-3.6+i*.68,.16,.08,chrome)
    b.shape('globe',3.82,1.02,-3.6+i*.68,.24,.12,.24,i%2?ivory:s(0xdc8ca4,3,.52))
   }
   B(4.45,1.16,-2.1,.46,.46,.68,st)
   for(const dz of [-.14,.14])C(4.18,1.09,-2.1+dz,.04,.09,ivory)
   // Cash register & stacked sundae cups.
   B(4.5,1.08,-5.4,.42,.28,.38,dark)
   for(let i=0;i<3;i++)C(3.9,1.01+i*.09,-4.9,.08,.09,ivory)
  }
  addObs(obstacles,4.2,-3.6,2.1,5.9)

  // 6 tulip tables + bucket chairs in west seating zone.
  for(const tx of [-11.5,-8.2])for(const tz of [-4.5,1.5,6.2]){
   C(tx,.04,tz,.28,.06,chrome)
   C(tx,.38,tz,.05,.68,chrome)
   C(tx,.73,tz,.52,.05,late?rust:cream)
   if(!late){
    C(tx-.12,.81,tz,.07,.12,ivory)
    C(tx+.12,.82,tz,.06,.14,s(0xd87a38,3,.42))
   }
   for(const side of [-1,1]){
    const cz=tz+side*.68
    C(tx,.22,cz,.04,.44,chrome)
    B(tx,.44,cz,.4,.05,.4,late?rust:side<0?blue:yellow)
    B(tx,.64,cz+side*.17,.4,.36,.05,late?rust:side<0?blue:yellow)
   }
   addObs(obstacles,tx,tz,1.05,1.8)
  }

  // Acoustic kleinkunst stage at (3.8, 6.4) — leaves east aisle clear for door at (9.8, 6.58).
  B(3.8,.18,6.4,6.4,.36,4.2,late?s(0x5d4c3e,27,.8):oak)
  B(3.8,1.72,8.42,6.2,2.72,.12,late?s(0x4b2f2d,28,.9):velvet)
  // Upright mic stand & guitar amp.
  C(3.2,.41,5.5,.16,.06,dark)
  C(3.2,1.16,5.5,.02,1.5,chrome)
  B(3.2,1.92,5.42,.08,.08,.18,dark)
  B(5.8,.68,7.3,.74,.64,.44,dark)
  C(5.8,.68,7.06,.24,.03,s(0x3a3e40,28,.8),rot(0,H))
  if(!late){
   // Acoustic guitar resting on stand.
   B(1.8,.78,6.9,.38,.52,.12,oak,rot(.18,-.15))
   B(1.8,1.28,6.9,.07,.54,.05,darkWood,rot(.18,-.15))
  }
  addObs(obstacles,3.8,6.4,6.6,4.4)
  return true
 }

 // --- 2) Sportcafé · Billard & Schach (84141912) ---
 if(id===sportCafe.id&&f===0&&c.i===0){
  // Kvass & draft bar at (0.4, 6.4), facing north (-z) with БУФЕТ (114) fascia.
  B(.4,.44,6.4,5.4,.88,1.55,late?rust:oak)
  B(.4,.91,6.4,5.52,.06,1.67,cream)
  for(const px of [-2.1,2.9])C(px,1.56,5.72,.04,1.38,chrome)
  B(.4,2.25,5.72,5.2,.44,.08,late?rust:red)
  S(.4,2.25,5.66,2.4,.34,114,rot(PI),late?.2:.9)
  // Yellow КВАС draft barrel & stainless tap tower on counter.
  C(-1.2,1.34,6.4,.36,.82,late?rust:yellow,rot(0,0,H))
  C(-1.62,1.34,6.4,.38,.06,dark,rot(0,0,H))
  C(-.78,1.34,6.4,.38,.06,dark,rot(0,0,H))
  C(.8,1.18,6.1,.06,.48,chrome)
  C(.8,1.38,6.0,.03,.18,chrome,rot(0,H))
  if(!late){
   for(let i=0;i<3;i++)C(1.5+i*.22,.99,6.05,.04,.12,s(0xd8a038,3,.3))
   B(2.4,1.08,6.4,.4,.28,.34,dark)
  }
  addObs(obstacles,.4,6.4,5.65,1.8)

  // Russian pyramid billiard table at (-7.2, -3.8).
  for(const lx of [-8.1,-6.3])for(const lz of [-5.5,-2.1])B(lx,.4,-3.8+lz+3.8,.16,.8,.16,darkWood)
  B(-7.2,.8, -3.8,2.16,.16,3.96,darkWood)
  B(-7.2,.9,-3.8,1.92,.06,3.72,late?s(0x495b42,28,.9):green)
  for(const sx of [-1.04,1.04])B(-7.2+sx,.94,-3.8,.16,.14,4.08,darkWood)
  for(const sz of [-1.96,1.96])B(-7.2,.94,-3.8+sz,2.24,.14,.16,darkWood)
  // Suspended dark green lampshade above table.
  L([-7.2,3.35,-3.8],[-7.2,2.25,-3.8],.015,chrome)
  C(-7.2,2.18,-3.8,.42,.22,late?rust:green)
  if(!late){
   for(const [bx,bz] of [[-7.2,-4.7],[-7.1,-4.85],[-7.3,-4.85],[-7.2,-2.9]]){
    b.shape('globe',bx,.96,bz,.075,.075,.075,ivory)
   }
   L([-7.9,.98,-3.2],[-6.6,.98,-4.5],.016,oak)
  }
  addObs(obstacles,-7.2,-3.8,2.45,4.25)

  // 2 chess tables at (-7.2, 3.2) and (-7.2, 5.4).
  for(const cz of [3.2,5.4]){
   C(-7.2,.04,cz,.24,.06,dark)
   C(-7.2,.38,cz,.05,.68,dark)
   B(-7.2,.74,cz,.82,.05,.82,oak)
   // Checkered chessboard.
   B(-7.2,.775,cz,.44,.02,.44,darkWood)
   for(let r=0;r<4;r++)for(let q=0;q<4;q++)if((r+q)%2===0){
    B(-7.365+r*.11,.788,cz-.165+q*.11,.1,.008,.1,ivory)
   }
   for(const sx of [-.66,.66]){
    C(-7.2+sx,.22,cz,.04,.44,dark)
    B(-7.2+sx,.44,cz,.38,.05,.38,late?rust:red)
   }
   addObs(obstacles,-7.2,cz,1.75,.95)
  }
  return true
 }

 // --- 3) Zentrales Versorgungs- & Materiallager (209650390) ---
 if(id===supplyDepot.id&&f===0&&c.i===0){
  // 4 three-tier heavy pallet racks: rx in [9.5, 16.5], rz in [-13.8, -8.2].
  const rackMat=late?rust:blue
  for(const rx of [9.5,16.5])for(const rz of [-13.8,-8.2]){
   for(const ux of [-2.1,0,2.1])for(const uz of [-.68,.68]){
    B(rx+ux,1.55,rz+uz,.09,3.1,.09,rackMat)
   }
   for(const ty of [.12,1.15,2.22]){
    B(rx,ty,rz,4.3,.07,1.44,late?rust:yellow)
    for(let i=-1;i<=1;i++){
     const px=rx+i*1.32
     B(px,ty+.07,rz,1.14,.08,1.18,crate)
     B(px,ty+.42,rz,1.0,.62,1.02,i===0?oak:(rx+rz>0?s(0x3a6484,3,.58):crate))
    }
   }
   addObs(obstacles,rx,rz,4.55,1.65)
  }

  // Yellow ЕП-103 electric battery forklift at (-4.8, -10.8) facing east (+x).
  const fx=-4.8,fz=-10.8,fy=late?rust:yellow
  B(fx,.56,fz,1.68,.58,1.04,fy)
  B(fx-.48,.96,fz,.62,.42,.98,fy)
  B(fx-.15,1.02,fz,.4,.14,.42,dark)
  // Overhead safety cage.
  for(const cx of [-.75,.65])for(const cz of [-.48,.48])B(fx+cx,1.46,fz+cz,.05,1.25,.05,dark)
  B(fx-.05,2.08,fz,1.48,.05,1.02,dark)
  // Twin vertical lift mast & steel forks holding wooden pallet.
  for(const mz of [-.34,.34])B(fx+.92,1.38,fz+mz,.09,2.2,.09,dark)
  B(fx+.92,2.42,fz,.09,.09,.78,dark)
  for(const mz of [-.28,.28])B(fx+1.52,.18,fz+mz,1.18,.06,.12,st)
  B(fx+1.56,.26,fz,1.12,.1,1.16,crate)
  B(fx+1.56,.68,fz,.94,.72,.96,late?s(0x6d5c48,27,.85):oak)
  // 4 solid rubber wheels.
  for(const [wx,r] of [[fx-.58,.24],[fx+.58,.3]])for(const wz of [-.54,.54]){
   C(wx,r,fz+wz,r,.18,dark,rot(0,H))
  }
  addObs(obstacles,fx+.35,fz,3.35,1.4)

  // Flush steel weighbridge platform & warehouse clerk desk at (-10.5, -14.2).
  B(-8.2,.025,-14.2,2.8,.05,2.4,st)
  C(-8.2,.82,-15.5,.08,1.56,dark)
  C(-8.2,1.62,-15.42,.26,.1,cream,rot(0,H))
  B(-10.5,.42,-14.2,1.45,.84,.82,oak)
  if(!late){
   B(-10.3,.87,-14.18,.48,.04,.34,ivory)
   C(-11.0,.96,-14.35,.08,.24,green)
  }
  addObs(obstacles,-10.5,-14.2,1.65,1.0)
  return true
 }

 // --- 4) Sport- & Touristikwaren (84141664) ---
 if(id===sportGoods.id&&f===0&&c.i===0){
  // Solid east interior wall (x=11.18) bike & upright ski display (NO door on x=11.18!).
  B(10.98,1.42,-1.0,.1,2.6,12.8,late?rust:oak)
  for(let i=0;i<6;i++){
   const sz=-6.8+i*1.05
   for(const dz of [-.09,.09]){
    B(10.72,1.18,sz+dz,.06,2.1,.1,late?rust:(i%3===0?red:i%3===1?blue:yellow))
   }
   C(10.66,.95,sz+.24,.014,1.65,chrome)
  }
  // 3 "Україна" touring bicycles standing in floor racks beside east wall.
  for(const [bz,col] of [[-2.8,blue],[.4,red],[3.6,green]]){
   const bx=9.85,bc=late?rust:col
   for(const dz of [-.52,.52]){
    b.shape('ring',bx,.38,bz+dz,.72,.05,.72,dark,rot(0,0,H))
   }
   L([bx,.38,bz-.52],[bx,.72,bz-.05],.022,bc)
   L([bx,.38,bz+.52],[bx,.72,bz-.05],.022,bc)
   L([bx,.72,bz-.05],[bx,.72,bz+.35],.022,bc)
   L([bx,.72,bz+.35],[bx,.38,bz+.52],.022,bc)
   B(bx,.8,bz-.08,.12,.06,.24,darkWood)
   L([bx-.22,.92,bz+.35],[bx+.22,.92,bz+.35],.022,chrome)
  }
  addObs(obstacles,10.2,-1.0,1.9,13.2)

  // Pitched A-frame canvas ridge tent at (2.5, -2.5).
  const tx=2.5,tz=-2.5,tc=late?s(0x6b6755,28,.9):olive
  B(tx,.03,tz,2.8,.06,3.4,dark)
  for(const pz of [-1.62,1.62])C(tx,.84,tz+pz,.03,1.68,chrome)
  L([tx,1.66,tz-1.66],[tx,1.66,tz+1.66],.03,chrome)
  // Two sloping canvas roof panels.
  B(tx-.74,.88,tz,1.96,.04,3.36,tc,rot(0,0,.78))
  B(tx+.74,.88,tz,1.96,.04,3.36,tc,rot(0,0,-.78))
  // Rolled sleeping mat beside tent door.
  C(tx,.16,tz-1.95,.14,.85,late?rust:blue,rot(0,0,H))
  addObs(obstacles,tx,tz,3.1,4.0)

  // Folding kayak "Байдарка «Салют»" on twin wooden sawhorses at (2.5, 6.2).
  const kx=2.5,kz=6.2
  for(const sx of [-1.2,1.2])B(kx+sx,.38,kz,.16,.76,.92,oak)
  b.shape('pillow',kx,.92,kz,4.6,.42,.88,late?s(0x7c483c,28,.88):red)
  B(kx,1.12,kz,1.5,.12,.56,dark)
  L([kx-.85,1.18,kz-.28],[kx+.85,1.18,kz+.28],.018,oak)
  for(const end of [-1,1])B(kx+end*.92,1.18,kz+end*.3,.36,.03,.16,yellow)
  addObs(obstacles,kx,kz,4.9,1.25)

  // Cashier & ball display counter at (-10.5, 8.2) with МАГАЗИН (121) facing north (-z).
  B(-10.5,.44,8.2,4.8,.88,.98,late?rust:oak)
  B(-10.5,.91,8.2,4.92,.06,1.1,cream)
  if(!late){
   for(const [ox,col] of [[-1.6,ivory],[-1.1,s(0xd87a28,3,.42)],[-.6,blue]]){
    b.shape('globe',-10.5+ox,1.08,8.2,.24,.24,.24,col)
   }
   B(-8.7,1.08,8.2,.42,.28,.34,dark)
  }
  for(const px of [-12.6,-8.4])C(px,1.56,7.78,.04,1.38,chrome)
  B(-10.5,2.25,7.78,4.4,.44,.08,late?rust:red)
  S(-10.5,2.25,7.72,2.4,.34,121,rot(PI),late?.2:.9)
  addObs(obstacles,-10.5,8.2,5.0,1.2)
  return true
 }

 return false
}
