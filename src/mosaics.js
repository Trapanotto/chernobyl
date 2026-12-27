// Prospekt Lenina monumental ceramic mosaic attic friezes on six retail
// pavilions and custom period interiors for Buchhandlung „Druschba“ (231386602),
// Bäckerei „Kolosok“ (231386601) and Kaufhaus „Kinderwelt“ (84141649).
// Building outlines derive from OSM; mosaics, racks and displays are model studies.
import {surface as s,lit} from './geometry.js'
import {art,poster} from './murals.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
const H=PI/2

export const bookshop={id:231386602}
export const bakery={id:231386601}
export const kinderwelt={id:84141649}
export const leninaPavilions=[84141367,443441969,443441970,231386602,231386600,231386601]
const westSide=new Set([84141367,443441969,443441970])

export function inMosaicsArea(x,z){
 return Math.hypot(x-84,z-252)<42||Math.hypot(x-296,z-228)<34||Math.hypot(x-478,z-494)<34||Math.hypot(x+491,z+449)<48
}

export const mosaicsViews={
 mosaik:{site:true,city:true,x:98,z:224,y:0,yaw:Math.atan2(77-98,224-248),pitch:.11},
 kinderwelt:{site:true,city:true,x:-462,z:-418,y:0,yaw:Math.atan2(-487+462,-418+435),pitch:.09}
}

const concrete=s(0x9a988f,0,.8,.05,.25)
const travertine=s(0xcbc4b2,23,.74,.06,.32)
const spall=s(0x7d7b74,4,.88,.02,.4)
const oak=s(0x8d5f36,27,.46,.12,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const dark=s(0x232729,9,.56,.12,.32)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x606669,late?4:2,.42,.54,.45)
const brass=s(0xc49c54,2,.32,.68,.4)
const glass=s(0x8aa8ad,33,.16,.36,.42)
const teal=s(0x3a6c70,3,.46,.14,.34)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2f688d,3,.44,.08,.35)
const yellow=s(0xdcae3b,3,.44,.08,.35)
const bookCols=[0x8e2d24,0x2c5678,0x3f6b47,0xc79a3d,0xd6cbb2,0x6b3a58].map(c=>s(c,3,.72,.04,.5))
const crust=s(0xb97c3a,28,.78,.02,.5)
const crustDark=s(0x8e5928,28,.82,.02,.5)

export function mosaicsExterior(b,late,{houses,inside,segments}){
 const B=b.box.bind(b)
 // 1) Monumental ceramic mosaic attic friezes on all 6 Prospekt Lenina pavilions.
 for(const [idx,id] of leninaPavilions.entries()){
  const h=houses.find(q=>q.id===id)
  if(!h)continue
  const E=h.n*3.05+.58
  const west=westSide.has(id)
  let best=null
  segments(h.p,(x,z,u,v,len,a)=>{
   if(len<12.5)return
   const mx=(x+u)/2,mz=(z+v)/2
   let out=a
   if(inside(h,mx+sin(out)*.6,mz+cos(out)*.6))out+=PI
   const score=(west?1:-1)*(.83*sin(out)-.55*cos(out))
   if(!best||score>best.score)best={mx,mz,out,len,score}
  },true)
  if(!best)continue
  const fw=Math.min(16.4,best.len*.9)
  const row=idx%2,u0=Math.floor(idx/2)*.33+.01
  b.group(best.mx,E,best.mz,rot(best.out),()=>{
   B(0,1.05,-.14,fw+.5,2.1,.34,concrete)
   // Projecting travertine frame border.
   for(const fy of [.08,2.02])B(0,fy,.02,fw+.66,.16,.14,travertine)
   for(const fx of [-fw/2-.22,fw/2+.22])B(fx,1.05,.02,.18,2.1,.14,travertine)
   b.shape('sheet',0,1.05,.045,fw,1.76,.001,art(0,u0,row*400/1024,.31,400/1024,late?.58:1.06,.32))
   if(late){
    // Frost-spall gray mortar patches near corners.
    B(-fw*.36,1.62,.052,1.15,.52,.015,spall,rot(0,0,.06))
    B(fw*.34,.52,.052,1.35,.46,.015,spall,rot(0,0,-.05))
   }
  })
 }
 // 2) Kaufhaus „Kinderwelt“ (84141649) rooftop sign & playful relief blocks.
 b.group(-487,6.68,-431.2,rot(.582),()=>{
  B(0,.85,-.1,14.5,1.7,.28,concrete)
  b.sign(0,.9,.08,11.2,1.35,121,undefined,late?.14:.45)
  const cols=[red,yellow,blue,teal]
  for(let i=-4;i<=4;i++){
   if(late&&i===2)continue
   B(i*2.3,-1.25,.14,1.2,1.2,.18,cols[(i+4)%4])
  }
 })
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function mosaicsRoom(spec,c,k){
 const {b,B,C,L,m,f,late,obstacles}=spec
 // --- 1) Buchhandlung „Druschba“ (231386602) ---
 if(m.b.id===bookshop.id&&c.i===0){
  const R=rng(231386)
  const fillCase=(len,seed)=>{
   B(0,1.07,0,len,2.14,.46,late?s(0x5d4f40,4,.78,.06,.4):oak)
   for(let j=0;j<5;j++){
    const y=.28+j*.38
    B(0,y,.08,len-.1,.035,.36,cream)
    let u=-len/2+.16
    while(u<len/2-.16){
     const bw=.055+R()*.065
     if(!(late&&R()<.45)){
      B(u+bw/2,y+.15,.16,bw*.9,.26,.22,bookCols[(Math.floor(u*10)+j+seed+60)%bookCols.length])
     }
     u+=bw+.01
    }
   }
  }
  // 4 tall oak bookcases along door-free east wall (u = 9.29).
  for(const [idx,vz] of [-6.2,-2.1,2.0,6.1].entries()){
   const ux=c.r-.42
   b.group(ux,0,vz,rot(-H),()=>fillCase(3.2,idx))
   addObs(obstacles,ux,vz,.58,3.26)
  }
  // 2 bookcases along door-free north wall (v = -8.96).
  for(const [idx,ux] of [1.4,5.8].entries()){
   const vz=c.t+.42
   b.group(ux,0,vz,rot(),()=>fillCase(3.1,idx+10))
   addObs(obstacles,ux,vz,3.16,.58)
  }
  // 2 central double-sided angled book-display tables (>1.8 m clear of (3.74,0)).
  for(const vz of [-3.6,3.2]){
   const ux=5.6
   B(ux,.44,vz,1.4,.88,2.4,late?rust:oak)
   B(ux,.91,vz,1.46,.05,2.46,cream)
   for(const sx of [-.32,.32])B(ux+sx,1.06,vz,.24,.28,2.1,late?s(0x5d4f40,4,.8,.05,.4):bookCols[sx<0?0:1],rot(0,0,sx<0?.35:-.35))
   addObs(obstacles,ux,vz,1.52,2.52)
  }
  // Cashier desk at (0.4, 4.8).
  B(.4,.46,4.8,1.8,.92,.76,late?rust:teal)
  B(.4,.94,4.8,1.9,.05,.84,cream)
  if(!late)B(.65,1.09,4.8,.36,.24,.3,dark)
  addObs(obstacles,.4,4.8,1.95,.88)
  b.shape('sheet',c.r-.14,2.0,-4.2,1.1,.85,.001,poster('books'),rot(-H))
  b.shape('sheet',c.l+.14,2.0,.8,1.4,.95,.001,poster('map'),rot(H))
  b.shape('sheet',c.l+.14,2.0,3.2,1.3,.9,.001,poster('alphabet'),rot(H))
  if(late){
   for(let i=0;i<26;i++){
    const ux=c.l+1.4+R()*(c.w-2.8),uz=c.t+1.6+R()*(c.d-3.2)
    B(ux,.025,uz,.18,.04,.24,bookCols[i%bookCols.length],rot(R()*TAU))
   }
  }
  return true
 }

 // --- 2) Bäckerei „Kolosok“ (231386601) ---
 if(m.b.id===bakery.id&&c.i===0){
  // 3 slanted wooden bread-tray racks (хлібні лотки) along door-free west wall.
  for(const vz of [-4.2,0,4.2]){
   const ux=c.l+.55
   b.group(ux,0,vz,rot(H),()=>{
    for(const sx of [-1.45,1.45])B(sx,.92,-.25,.08,1.85,.08,late?rust:oak)
    for(let j=0;j<4;j++){
     const y=.42+j*.36
     B(0,y,.05,3.1,.05,.62,late?s(0x635547,4,.8,.05,.4):oak,rot(0,.22))
     if(!late){
      for(let i=-4;i<=4;i++){
       if((i+j)%2===0)b.shape('pillow',i*.31,y+.08,.05,.24,.11,.17,j%2?crust:crustDark)
       else b.shape('globe',i*.31,y+.09,.05,.21,.13,.21,crust)
      }
     }
    }
   })
   addObs(obstacles,ux,vz,.82,3.18)
  }
  // Glazed pastry & бублики display vitrine along south side.
  const cx=-3.2,cz=4.6
  B(cx,.44,cz,4.4,.88,.82,late?rust:teal)
  B(cx,.9,cz,4.5,.05,.9,cream)
  // Thin transparent vitrine panes framed by slim steel bars.
  const vtFrame=steel(late)
  const vtPane=late?s(0x3a4042,3,.45,.15,.4):glass
  B(cx,1.15,cz+.36,4.28,.44,.02,vtPane)
  B(cx,1.38,cz+.18,4.3,.02,.38,vtPane)
  for(const sx of [-2.14,2.14]){
   B(cx+sx,1.15,cz+.18,.02,.44,.38,vtPane)
   B(cx+sx,1.15,cz+.36,.03,.46,.03,vtFrame)
   B(cx+sx,1.15,cz,.03,.46,.03,vtFrame)
  }
  B(cx,1.38,cz+.36,4.32,.03,.03,vtFrame)
  B(cx,1.38,cz,4.32,.03,.03,vtFrame)
  // Internal metal pastry shelves stocked with бублики & пиріжки.
  for(const sy of [.98,1.16]){
   B(cx,sy,cz+.18,4.16,.02,.32,vtFrame)
   if(!late){
    for(let i=-5;i<=5;i++){
     const px=cx+i*.34
     if((i+Math.round(sy*10))%2===0){
      b.shape('ring',px,sy+.03,cz+.18,.13,.035,.13,crust)
     }else{
      b.shape('pillow',px,sy+.04,cz+.18,.14,.06,.09,crustDark)
     }
    }
   }
  }
  if(!late){
   B(cx-1.3,1.02,cz-.15,.3,.22,.24,brass)
   B(cx+1.3,1.08,cz-.15,.38,.28,.32,dark)
  }
  addObs(obstacles,cx,cz,4.56,.96)
  // 2 round stand-up juice/coffee tables.
  for(const vz of [1.8,4.8]){
   C(.8,.54,vz,.04,1.06,steel(late))
   C(.8,.03,vz,.24,.05,dark)
   C(.8,1.08,vz,.4,.04,late?rust:cream)
   addObs(obstacles,.8,vz,.88,.88)
  }
  return true
 }

 // --- 3) Kaufhaus „Kinderwelt“ (84141649), EG main hall ---
 if(m.b.id===kinderwelt.id&&f===0&&c.i===0){
  // 2 circular two-tier toy display podiums.
  for(const [px,pz,hasRocket] of [[-12.2,-7.5,true],[.4,-7.5,false]]){
   C(px,.22,pz,1.6,.44,late?rust:teal,undefined,'tube')
   C(px,.58,pz,1.0,.32,late?s(0x635547,4,.75,.05,.4):cream,undefined,'tube')
   if(!late){
    if(hasRocket){
     // Miniature red/white Soviet toy rocket lifted cleanly above cream podium.
     C(px,1.31,pz,.2,.85,cream)
     b.shape('globe',px,1.82,pz,.36,.52,.36,red)
     for(let i=0;i<3;i++){
      const a=i*TAU/3
      B(px+.24*sin(a),.99,pz+.24*cos(a),.04,.34,.18,red,rot(a))
     }
    }else{
     // Plush bear & colorful building blocks.
     b.shape('pillow',px,.88,pz,.28,.32,.24,s(0xb57c48,28,.85,.02,.5))
     b.shape('globe',px,1.12,pz,.22,.22,.22,s(0xb57c48,28,.85,.02,.5))
     for(const [bx,bz,col] of [[-.42,.25,red],[.38,-.22,blue],[.24,.36,yellow]]){
      B(px+bx,.82,pz+bz,.18,.18,.18,col)
     }
    }
    // Small child tricycle parked cleanly outside the 1.6 m podium rim.
    b.group(px+1.58,0,pz+1.38,rot(.7),()=>{
     b.shape('ring',0,.2,.24,.36,.04,.36,dark,rot(0,0,H))
     for(const sx of [-.2,.2])b.shape('ring',sx,.16,-.22,.28,.04,.28,dark,rot(0,0,H))
     L([0,.2,.24],[0,.42,-.2],.03,red)
     L([0,.2,.24],[0,.58,.24],.03,red)
     L([-.18,.58,.24],[.18,.58,.24],.025,dark)
    })
   }
   addObs(obstacles,px,pz,3.3,3.3)
  }
  // 4 long toy & board-game gondola shelves.
  for(const ux of [-12.2,.4])for(const vz of [1.5,8.5]){
   B(ux,.74,vz,4.2,1.48,.76,late?rust:oak)
   if(!late)for(let i=-3;i<=3;i++){
    B(ux+i*.52,1.58,vz,.34,.22,.42,[red,blue,yellow,teal][(i+7)%4])
   }
   addObs(obstacles,ux,vz,4.36,.88)
  }
  // Checkout counter near south-east.
  B(1.5,.46,13.5,3.2,.92,.82,late?rust:teal)
  B(1.5,.94,13.5,3.3,.05,.9,cream)
  addObs(obstacles,1.5,13.5,3.36,.95)
  return true
 }

 return false
}
