// Survey frames of OSM ways 209878496 (Café Prypjat) and 531017927 (river landing
// pavilion) on the Prypjat embankment. Terrace furniture, landing pier and the 1986
// hydrofoil are illustrative model reconstructions.
import {surface as s,lit,tint} from './geometry.js'
import {art} from './murals.js'
import {PI,rng,rot,sin,cos} from './math.js'
const H=PI/2

export const cafe={
 id:209878496,x:629.3219144693109,z:-225.91812541546636,a:7.542757006609566,
 w:26.340646505361406,d:19.634326426130315,slabTop:-7.012259437903683,slabBot:7.012259437903683,h:3.45
}
export const riverPort={
 id:531017927,x:579.2,z:-245.55,a:-.314,w:21.5,d:12.0,h:3.45
}
// Pier anchored on shore at (612, -256); -v runs straight out over the Prypjat river.
export const cafePier={
 x:612,z:-256,a:.314,halfW:2.8,start:6,end:-22,deckY:.12
}
const pCos=cos(cafePier.a),pSin=sin(cafePier.a)
export const fromPier=(u,v)=>[cafePier.x+pCos*u+pSin*v,cafePier.z-pSin*u+pCos*v]
export const toPier=(X,Z)=>[(X-cafePier.x)*pCos-(Z-cafePier.z)*pSin,(X-cafePier.x)*pSin+(Z-cafePier.z)*pCos]
export const onCafePierDeck=(x,z)=>{
 const [u,v]=toPier(x,z)
 return Math.abs(u)<cafePier.halfW-.45&&v>cafePier.end+.55&&v<cafePier.start
}
export const inCafePier=(x,z)=>{
 const [u,v]=toPier(x,z)
 return Math.abs(u)<cafePier.halfW+.05&&v>=cafePier.end&&v<=cafePier.start
}
export const inCafeArea=(x,z)=>Math.hypot(x-622,z+238)<75

const lookAt=(x,z,tx,tz,pitch=.06)=>({site:true,city:true,x,z,y:0,yaw:Math.atan2(tx-x,z-tz),pitch})
const pierView=(u,v,tu,tv,pitch=.05)=>{
 const [x,z]=fromPier(u,v),[tx,tz]=fromPier(tu,tv)
 return {...lookAt(x,z,tx,tz,pitch),y:cafePier.deckY}
}
export const cafeViews={
 uferpromenade:lookAt(624,-248,632,-234,.09),
 bootsblick:pierView(2.14,-20.95,5.35,-15.6,-.145),
 anleger:pierView(-.4,-17.5,2.2,-11,.02),
 flusshafen:lookAt(576,-234,580,-246,.08)
}

const cCos=cos(cafe.a),cSin=sin(cafe.a)
export const fromCafe=(u,v)=>[cafe.x+cCos*u+cSin*v,cafe.z-cSin*u+cCos*v]
export const toCafe=(X,Z)=>[(X-cafe.x)*cCos-(Z-cafe.z)*cSin,(X-cafe.x)*cSin+(Z-cafe.z)*cCos]

// Terrace umbrellas and café tables positioned between the pavilion and embankment.
const terraceTables=[[-5.5,16.5],[-1.0,17.2],[3.5,16.6],[-4.2,20.8],[1.8,21.0]]
export function cafeBlock(x,z,era=0,hop=0){
 const [pu,pv]=toPier(x,z)
 // Guardrails along the pier sides and far end over water. Low rails can be vaulted.
 if(pv<=cafePier.start&&pv>=cafePier.end-.6&&Math.abs(pu)<=cafePier.halfW+.5){
  if(Math.abs(pu)>=cafePier.halfW-.45||pv<=cafePier.end+.55)return hop<.35
  return false
 }
 if(!inCafeArea(x,z))return false
 const [u,v]=toCafe(x,z)
 if(era!==2&&u>14.2&&u<22.8&&Math.abs(v)<7.2){
  for(const [tv,tu] of terraceTables)if(Math.hypot(u-tu,v-tv)<.95)return true
 }
 return false
}

// Simplified Soviet hydrofoil passenger boat ("Raketa"), ~22 m long along local z.
function hydrofoil(b,late){
 if(late)return
 const B=b.box.bind(b),C=b.cyl.bind(b)
 const white=s(0xecebe2,3,.26,.08,.3),navy=s(0x235a7e,3,.34,.12,.35)
 const deck=s(0x4b7485,3,.42,.08,.35),glass=s(0x243b44,9,.12,.52,.35)
 const steel=s(0xa8b0ae,2,.32,.75,.4),red=s(0xb53426,3,.42,.06,.35)
 // Lower hull & blue waterline stripe.
 B(0,.35,0,3.6,.7,16.8,navy)
 B(0,.78,0,3.5,.28,17.4,white)
 // Tapered bow and stern deck.
 B(0,.58,-10.2,2.6,.56,4.2,white)
 B(0,.52,-12.6,1.3,.46,1.8,navy)
 B(0,.62,9.8,2.9,.56,3.2,white)
 // Passenger cabin with wrap-around panoramic windows.
 B(0,1.45,.6,3.15,1.08,11.6,white)
 B(0,1.52,.6,3.2,.56,10.6,glass)
 B(0,2.04,.6,3.05,.16,11.2,white)
 for(let i=-4;i<=4;i++)for(const k of [-1,1])B(k*1.59,1.52,i*1.25,.08,.6,.08,white)
 // Raised forward wheelhouse.
 B(0,2.16,-5.6,2.3,.68,2.6,white)
 B(0,2.24,-5.95,2.34,.42,1.6,glass)
 B(0,2.54,-5.6,2.1,.12,2.4,deck)
 // Tail fin & mast with navigation light.
 B(0,1.55,10.4,.14,1.3,1.8,navy,rot(0,-.25))
 C(0,2.95,-5.3,.035,1.1,steel)
 C(0,3.52,-5.3,.07,.1,lit(0xffe6a6,2.2))
 // Lifebuoys on cabin sides.
 for(const k of [-1,1])for(const z of [-2.4,3.6])b.shape('ring',k*1.63,1.2,z,.52,.52,.08,red,rot(H))
 // Side boarding rail.
 for(const k of [-1,1])B(k*1.62,1.1,-8.4,.06,.06,4.4,steel)
}

const concrete=s(0x9a9990,0,.76,.08,.25),cream=s(0xded9c7,3,.58,.06,.34)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x3a525a,36,.18,.48,.42),dark=s(0x1f2526,9,.6,.1,.32)
const wood=s(0x7c5434,27,.52,.1,.48),rust=s(0x844d2e,22,.74,.32,.4)
const pavers=s(0xa2a49e,21,.68,.05,.3)

export function cafeExterior(b,late=false){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),L=b.link.bind(b),R=rng(209878)
 const frame=metal(late),H2=2*cafe.h+.55

 // 1) Café Prypjat two-storey modernist riverside pavilion (209878496)
 b.group(cafe.x,0,cafe.z,rot(cafe.a),()=>{
  const w=cafe.w,d=cafe.d-5.6 // Main glazed volume width/depth
  B(0,H2/2,0,w-.4,H2-.3,d-.5,dark)
  // Floor slabs, projecting modernist eaves & flat roof.
  B(0,.16,0,w+.8,.32,d+.8,concrete)
  B(0,cafe.h+.05,0,w+1.8,.28,d+1.6,cream)
  B(0,H2+.1,0,w+2.4,.34,d+2.2,cream)
  B(0,H2+.32,0,w+2.1,.14,d+1.9,concrete)
  // Roof parapet vent & service stack.
  B(-8,H2+.85,4,4.2,1.1,3.2,concrete)
  // Corner and bay columns.
  for(const u of [-w/2,-w/4,0,w/4,w/2])for(const v of [-d/2,d/2])B(u,H2/2,v,.34,H2,.34,cream)
  // Street facade (u = -w/2): double entry & fascia sign "ПРИП’ЯТЬ".
  b.group(-w/2,0,0,rot(-H),()=>{
   for(const f of [0,1]){
    const y=f*cafe.h
    B(0,y+cafe.h*.5,-.06,d-.5,cafe.h-.35,.08,f===0?glass:late&&R()<.4?dark:glass)
    for(let i=-2;i<=2;i++)B(i*2.6,y+cafe.h*.5,.02,.08,cafe.h-.2,.14,frame)
   }
   B(0,2.85,1.4,6.4,.22,2.8,cream)
   for(const k of [-1,1])C(k*2.8,1.4,2.55,.075,2.8,frame)
   S(0,H2+.22,1.15,7.4,1.15,77,undefined,late?0:.48)
  })
  // River-facing panorama facade (u = +w/2).
  b.group(w/2,0,0,rot(H),()=>{
   for(const f of [0,1]){
    const y=f*cafe.h
    for(let i=0;i<6;i++){
     const x=-d/2+(i+.5)*(d/6),empty=late&&R()<.42
     B(x,y+cafe.h*.5,-.08,d/6-.18,cafe.h-.36,.06,empty?dark:glass)
     B(x-d/12,y+cafe.h*.5,0,.1,cafe.h-.2,.16,frame)
    }
    B(0,y+.38,.02,d,.56,.18,cream)
   }
  })
  // NW iconic stained-glass wall (v = -d/2) visible from both outside and inside.
  for(let i=0;i<4;i++){
   const u=-w/2+(i+.5)*(w/4),segW=w/4-.35
   for(const f of [0,1]){
    const y=f*cafe.h+1.72
    if(f===0){
     const row=i>=2?1:0,uu=(i%2)*.5
     b.shape('sheet',u,y,-d/2-.06,segW,cafe.h-.5,.001,art(1,uu,row*400/1024,.49,400/1024,late?.48:1.1,.25),rot(PI))
    }else if(!late||i%2===0){
     b.shape('sheet',u,y,-d/2-.06,segW,cafe.h-.5,.001,art(1,i*.24,0,.24,400/1024,late?.35:.95,.18),rot(PI))
    }
    B(u,y-cafe.h*.5+.26,-d/2,.08+segW,.1,.22,frame)
   }
  }
  // SE service flank (v = +d/2).
  B(0,H2/2,d/2,w,H2,.24,cream)
  for(let i=0;i<5;i++){
   const u=-w/2+(i+.5)*(w/5)
   B(u,cafe.h+1.8,d/2+.05,2.2,1.4,.1,late&&i%2?dark:glass)
  }

  // 2) Riverside terrace slab, balustrade, lamps, tables and parasols (+u side toward water).
  const tw=12.0,td=21.0,tu=w/2+tw/2
  B(tu,-.02,0,tw,.24,td,pavers)
  B(tu+.1,-.32,0,tw+.4,.42,td+.4,concrete)
  // Low balustrade along river & side edges.
  for(const k of [-1,1]){
   B(tu,.48,k*(td/2-.15),tw,.96,.18,concrete)
   B(tu,1.0,k*(td/2-.15),tw,.07,.24,frame)
  }
  // Open gap in north balustrade for steps to the promenade/pier.
  B(tu+tw/2-.15,.48,3.2,.18,.96,13.8,concrete)
  B(tu+tw/2-.15,1.0,3.2,.24,.07,13.8,frame)
  for(const vz of [-8.8,-2.8,3.2,8.8]){
   C(tu+tw/2-.4,1.9,vz,.06,3.8,frame)
   b.shape('globe',tu+tw/2-.4,3.95,vz,.42,.42,.42,late?frame:lit(0xffe6b3,1.8))
  }
  // Café tables & colourful parasols in 1986; bare rusting frames & saplings in 2019.
  const parasolCols=[0xc44836,0x2e6f8c,0xd6a043,0x3c7554,0xa8523e]
  terraceTables.forEach(([tv,px],idx)=>{
   C(px,.36,tv,.06,.72,frame)
   C(px,.74,tv,.58,.05,late?rust:cream)
   C(px,1.42,tv,.03,2.05,frame)
   if(!late){
    C(px,2.38,tv,1.35,.2,s(parasolCols[idx%parasolCols.length],28,.75,.02,.4))
    for(const a of [0,H,PI,-H])B(px+cos(a)*.85,.24,tv+sin(a)*.85,.42,.46,.42,s(0x896143,27,.5,.1,.5))
   }
  })
  if(late){
   for(const [bu,bv,bh] of [[w/2+2.5,-8.5,8.5],[w/2+8.2,7.2,10.2],[w/2+6.5,-2.5,5.5]]){
    b.tree('birch',bu,.08,bv,bh,{seed:bu*7+bv,autumn:.4,full:.75})
   }
  }
 })

 // 3) River landing pavilion (531017927).
 b.group(riverPort.x,0,riverPort.z,rot(riverPort.a),()=>{
  const pw=riverPort.w,pd=riverPort.d,ph=3.9
  B(0,ph/2,0,pw,ph,pd,cream)
  B(0,ph+.14,0,pw+2.2,.28,pd+2.4,concrete)
  B(0,.12,0,pw+.4,.24,pd+.4,pavers)
  // Glazed south-east front with ticket window & timetable.
  B(0,1.9,pd/2+.06,pw-4,2.2,.08,glass)
  S(-3.2,2.1,pd/2+.16,1.6,.65,93,undefined,late?0:.4)
  S(2.6,1.8,pd/2+.16,1.8,1.1,130)
  S(0,ph+.42,pd/2+.95,5.8,.85,102,undefined,late?0:.35)
  for(const k of [-1,1])C(k*7.5,ph/2,pd/2+.85,.09,ph,frame)
 })

 // 4) Walkable river landing pier extending straight out over water + 1986 Raketa hydrofoil.
 b.group(cafePier.x,0,cafePier.z,rot(cafePier.a),()=>{
  const hw=cafePier.halfW,len=cafePier.start-cafePier.end,mid=(cafePier.start+cafePier.end)/2
  const deckCol=late?s(0x6d695e,22,.82,.1,.4):s(0x8a7d69,27,.62,.06,.36)
  // Pier deck at y = cafePier.deckY (0.12 m).
  B(0,cafePier.deckY-.12,mid,hw*2,.24,len,deckCol)
  // Plank grooves.
  for(let v=cafePier.end+.8;v<cafePier.start;v+=.9)B(0,cafePier.deckY+.005,v,hw*2-.1,.015,.08,concrete)
  // Concrete support pilings descending into the river bed.
  for(let v=cafePier.end+1;v<=cafePier.start-2;v+=5.5)for(const k of [-1,1]){
   C(k*(hw-.32),-.75,v,.26,1.8,concrete)
  }
  // Guardrails along both sides and far end (shore side at v = cafePier.start stays open!).
  const rail=late?rust:s(0x4b6a73,3,.42,.2,.4)
  for(const k of [-1,1]){
   L([k*(hw-.12),cafePier.deckY+1.0,cafePier.end],[k*(hw-.12),cafePier.deckY+1.0,cafePier.start],.08,rail)
   L([k*(hw-.12),cafePier.deckY+.5,cafePier.end],[k*(hw-.12),cafePier.deckY+.5,cafePier.start],.05,rail)
   for(let v=cafePier.end;v<=cafePier.start;v+=2.8)B(k*(hw-.12),cafePier.deckY+.5,v,.07,1.02,.07,rail)
   // Mooring bollards on east side.
   if(k>0)for(const v of [-18,-10,-2]){
    C(hw-.35,cafePier.deckY+.24,v,.16,.48,late?rust:dark)
    C(hw-.35,cafePier.deckY+.48,v,.22,.08,late?rust:dark)
   }
  }
  // Far end rail.
  L([-hw+.12,cafePier.deckY+1.0,cafePier.end],[hw-.12,cafePier.deckY+1.0,cafePier.end],.08,rail)
  L([-hw+.12,cafePier.deckY+.5,cafePier.end],[hw-.12,cafePier.deckY+.5,cafePier.end],.05,rail)
  for(let u=-hw+.12;u<=hw-.12;u+=1.35)B(u,cafePier.deckY+.5,cafePier.end,.07,1.02,.07,rail)
  // Pier lamp posts.
  for(const v of [-19,-7]){
   C(-hw+.28,cafePier.deckY+1.8,v,.055,3.6,rail)
   b.shape('globe',-hw+.28,cafePier.deckY+3.72,v,.38,.38,.38,late?frame:lit(0xffe6b3,2.0))
  }
  // Moored Soviet "Raketa" hydrofoil on the east side in 1986.
  if(!late)b.group(hw+2.4,-1.05,-14,rot(),()=>hydrofoil(b,false))
 })
}

// Floor plan of Café Prypjat (209878496, n = 2).
// Local u: -13.17 (street side) .. +13.17 (river side); v: -7.01 (NW stained-glass) .. +7.01 (SE).
export function cafePlan(add,f){
 const l=-cafe.w/2,r=cafe.w/2,t=cafe.slabTop,m=cafe.slabBot
 const mid=-5.2,aisleV=2.2
 if(f===0){
  add(l,t,-7.2,aisleV,'foyer')
  add(l,aisleV,mid,m,'stair')
  add(-7.2,t,r,aisleV,'cafe')
  add(mid,aisleV,4.5,m,'kitchen')
  add(4.5,aisleV,r,m,'store')
  return
 }
 add(l,aisleV,mid,m,'stair')
 add(l,t,mid,aisleV,'lounge')
 add(mid,t,r,aisleV,'cafe')
 add(mid,aisleV,r,m,'office')
}
