import {swivelChair} from './furniture.js'
import {surface as s,lit,tint} from './geometry.js'
import {wings,controlY} from './levels.js'
import {PI,rot,rng,cos,sin} from './math.js'
const H=PI/2,flip=rot(PI),west=rot(-H),east=rot(H),ax=rot(0,0,H)
const ivory=s(0xe4e0cc,3,.57,.06,.38),paper=s(0xe1d7b7,3,.69,.02,.48),metal=s(0x9c9c90,2,.44,.31,.31)
const wood=s(0x855e36,3,.51,.09,.63),dark=s(0x333b3e,9,.41,.52,.54),black=s(0x202725,1,.63,.13,.71)
const green=s(0x528784,3,.47,.18,.44),teal=s(0x345757,9,.41,.32,.47),red=s(0xb43723,4,.45,.25,.38)
const gold=s(0xd6a757,16,.37,.31,1),tiles=s(0xb6a797,17,.27,.13,1)
const steel=s(0x8d8a80,0,.68,.13,.34),rail=s(0xb69a64,2,.42,.27,.53)
export function appendEast(b,barriers,era){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),G=b.group.bind(b),S=b.sign.bind(b),W=b.wire.bind(b)
 const late=era===2,rand=rng(4486)
 const lamp=era===0?lit(0xfff4d7,5.2):late?lit(0xd0efff,2.85):lit(0xff7944,4.7)
 const block=(x,z,w,d)=>barriers.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5,controlY])
 // The broad insulated links are broken up at the building joints.
 for(let x=-22;x<782;x+=12){
   B(x+6,-.118,48.93,12,.236,5.1,tiles)
   B(x+6,4.27,48.93,12,.25,5.14,ivory)
   for(let k of [-1,1]){
     if(k===1&&x+12>778)continue
     B(x+6,.013,48.93+k*1.84,12,.017,.091,teal)
     B(x+6,.011,48.93+k*1.73,12,.017,.035,wood)
     for(let j=0;j<4;j++)B(x+6,4.098,48.93+k*(1.24+j*.31),12,.143,.037,metal)
   }
 }
 for(const [k,z] of [[-1,46.4],[1,51.46]]){
   const holes=k===-1?[[0,1.36],...wings.map(w=>[w.x,1.36])]:[[69,1.92],[780,2.01]]
   let start=-22
   for(const [center,half] of [...holes,[782,0]]){
     const end=center-half
     if(end>start){
       B((end+start)/2,2.16,z,end-start,4.32,.17,gold)
       for(const h of [.069,3.99])B((end+start)/2,h,z-k*.1,end-start,.11,.062,rail)
     }
     start=center+half
     if(!half)continue
     if(k<0){
       B(center,3.881,z,half*2,.89,.19,gold)
       for(let j of [-1,1])B(center+j*1.45,1.75,z,.18,3.5,.37,dark)
       B(center,3.39,z,3,.184,.41,dark)
     }else if(center===69)B(center,3.72,z,3.86,.87,.23,gold)
   }
   for(let x=-16;x<779;x+=12){
    if(holes.some(([a])=>Math.abs(x-a)<4))continue
    G(x,0,z-.147*k,k>0?flip:rot(),()=>{
      if((x+16)%48===0&&k<0){
        B(0,1.34,0,1.16,1.77,.132,rail)
        B(0,1.33,.073,1.08,1.69,.036,gold)
        B(.39,1.52,.14,.054,.21,.094,dark)
        S(0,2.51,.021,.88,.53,53)
        W([-.44,1.34,.15],[-1.11,1.68,.11],.64,.066,black,10)
        B(-.47,1.33,.14,.37,.26,.23,red)
      }else{
        B(0,1.485,0,1.61,2.97,.113,wood)
        B(0,1.453,.059,1.45,2.83,.062,tint(gold,.91))
        B(.55,1.17,.14,.064,.245,.09,metal)
        S(0,1.81,.11,.52,.45,19)
        B(0,3.21,.04,.82,.31,.1,dark)
        S(0,3.21,.101,.755,.28,4,undefined,.65)
      }
    })
   }
 }
 for(let i=0;i<201;i++){
  const x=-20+4*i
  B(x,4.03,48.93,.068,.16,4.87,metal)
  B(x,4.04,48.93,1.94,.18,.81,dark)
  const glow=era===1&&i%3||late&&x<54&&i%2?dark:lamp
  B(x,3.927,48.93,1.81,.066,.71,glow)
  for(let k of [-1,1])B(x,3.879,48.93+k*.115,1.82,.039,.026,metal)
  if(i%8===5){
    B(x,3.26,48.93,.13,.72,1.75,dark)
    const id=x<42?9:x<88?51:x<197?46:x<408?45:x<610?44:4
    for(let k of [-1,1])S(x+k*.073,3.26,48.93,1.68,.66,id,k<0?west:east,.48)
    for(let k of [-1,1])C(x,3.71,48.93+k*.66,.025,.49,metal)
  }
  if(i%12===7){
    for(let k of [-1,1]){
      B(x,1.97,48.93+k*2.24,.64,3.94,.52,dark)
      B(x,1.93,48.93+k*2.11,.48,3.86,.4,metal)
    }
    B(x,3.85,48.93,.69,.54,4.91,dark)
    B(x,.013,48.93,.12,.024,4.97,metal)
  }
  if(late&&x<82&&i%4===0)W([x,4,47],[x+2,4,48.9],1.57,.034,black)
 }
 for(const x of [-22,782]){
  B(x,2.15,48.93,.25,4.3,5.32,teal)
  S(x+(x<0?.14:-.14),2.16,48.93,2.38,1.18,x<0?47:4,x<0?east:west,.32)
 }
 // Golden Corridor historical storytelling across eras (ZERO block() inside z in [47.3, 50.5]).
 if(era===1){
  // Snaking canvas fire hose along north baseboard toward Unit 4 + warning plaque stand.
  const hose=s(0xa79c80,28,.9,.02,2),brass=s(0xb99d56,2,.34,.68,.4)
  let px=32,pz=46.76
  for(let i=1;i<=28;i++){
   const nx=32-i*(46/28),nz=46.76+Math.sin(i*.7)*.14
   L([px,.065,pz],[nx,.065,nz],.075,hose)
   if(i%7===0)L([px,.065,pz],[nx,.065,nz],.095,brass)
   px=nx;pz=nz
  }
  C(43.5,.62,46.72,.03,1.24,metal)
  S(43.5,1.12,46.78,.44,.44,2)
 }else if(era===2){
  // Sarcophagus Concrete & Lead Shielding Bulkhead Portal at x = 46.0 (between Unit 4 & Unit 3).
  B(46,2.08,46.9,1.35,4.16,.96,steel)
  B(46,2.08,50.96,1.35,4.16,.96,steel)
  B(46,3.6,48.93,1.35,1.1,5.02,steel)
  for(const sz of [47.18,50.68]){
   L([45.32,2.1,sz],[46.68,2.1,sz],.12,dark)
   L([45.32,3.05,sz],[46.68,3.65,sz],.12,dark)
  }
  S(46.7,3.55,48.93,.52,.52,2,east,.2)
  S(45.3,3.55,48.93,.52,.52,2,west,.2)
  // Valery Khodemchuk Memorial Wall on north wall at x = 50.2, z = 46.5.
  B(50.2,1.72,46.5,1.85,1.24,.08,black)
  for(const by of [1.12,2.32])B(50.2,by,46.54,1.9,.04,.04,rail)
  for(const bx of [49.28,51.12])B(bx,1.72,46.54,.04,1.24,.04,rail)
  const bronze=s(0x6e5840,2,.38,.62,.4)
  b.shape('pillow',49.72,1.54,46.56,.46,.34,.09,bronze)
  b.shape('globe',49.72,1.84,46.57,.26,.31,.12,bronze)
  S(50.62,1.86,46.55,.68,.54,19)
  S(50.62,1.32,46.55,.3,.3,2)
  B(50.2,2.42,46.6,.72,.06,.16,lit(0xffd294,2.4))
  B(50.2,1.04,46.62,1.92,.06,.26,dark)
  const stem=s(0x3a6434,28,.85,0,.4)
  for(const [cx,tilt] of [[49.65,-.12],[49.95,.1],[50.5,-.08],[50.8,.14]]){
   L([cx,1.08,46.62],[cx+tilt*.45,1.24,46.64],.014,stem)
   b.shape('bedBlooms0',cx+tilt*.45,1.26,46.64,.16,.12,.16,red)
  }
 }
 // Stair down to the entrance, +10 to 0. The visual steps and continuous
 // collision surface share endpoints at the top and bottom of the run.
 for(let i=0;i<60;i++){
   B(780,-(i+1)/6,50+(i+.5)/3.3,3.97,.27,.307,steel)
   B(780,-(i+1)/6+.139,50+(i+.84)/3.3,3.97,.014,.067,metal)
 }
 for(const k of [-1,1]){
   B(780+2.09*k,-3.1,62,.25,14.84,21.45,ivory)
   const x=780+1.73*k
   L([x,1.05,50],[x,-8.95,50+10/.55],.097,rail)
   for(let j=0;j<16;j++)C(x,.51-j*2/3,50+j*4/3.3,.039,1.12,dark)
 }
 for(let i=0;i<5;i++){
   const z=52+3.6*i,y=3.37-i*1.98
   B(780,y,z,4.41,.22,4.34,ivory,rot(0,Math.atan(.55)))
   B(780,y-.29,z,1.79,.114,.35,lamp)
 }
 B(780,-10.14,70.5,4.1,.28,4.94,steel)
 B(780,-5.66,70.82,4.13,.22,4.53,ivory)
 B(780,-7.8,72.88,4.25,4.62,.3,teal)
 B(780,-8.4,72.69,3.2,3.2,.142,dark)
 for(const k of [-1,1])B(780+.78*k,-8.4,72.58,1.5,3.18,.12,green)
 S(780,-6.37,72.64,1.96,.71,4,flip,.91)

 for(const {x,unit} of wings)G(x,0,0,rot(),()=>{
   const wall=unit===2?paper:unit===1?ivory:green
   B(0,-.14,38.44,16,.28,16,unit===2?tiles:s(0x8c9691,1,.29,.19,.33))
   B(0,4.69,38.44,16,.22,16,ivory)
   B(0,2.31,30.46,16,4.62,.21,ivory)
   B(0,1.16,30.59,16,2.32,.068,wall)
   for(let k of [-1,1]){
    B(7.95*k,2.31,38.4,.19,4.62,16,ivory)
    B(7.84*k,1.1,38.4,.16,2.2,16,wall)
    B(4.68*k,4.38,46.4,6.64,.46,.19,ivory)
    S(3*k,2.25,46.54,2.5,2.08,43+unit)
    B(3*k,2.22,46.507,2.47,2.51,.043,paper)
    B(7.68*k,.11,38.4,.17,.22,16,dark)
   }
   for(let i=-3;i<=3;i++){
     B(i*2,4.52,38.4,.061,.16,16.04,metal)
     B(0,4.52,38.4+i*2,16,.16,.053,metal)
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
     B(i*4,4.46,32.5+j*4,2.18,.16,.92,metal)
     B(i*4,4.36,32.5+j*4,2.07,.052,.83,era===1&&j%3?dark:lamp)
   }
   function seat(u,z){
     G(u,0,z,rot(),()=>swivelChair(b,teal))
   }
   if(unit===3){
     // Curved instrument bank. Decorative dials and paper traces only.
     for(let i=-8;i<=8;i++){
       const a=-i*.161,u=-6.64*sin(a),z=38.39-6.64*cos(a)
       G(u,0,z,rot(a),()=>{
        B(0,1.78,0,1.11,3.56,.53,teal)
        B(0,1.84,.31,1.01,3.22,.12,green)
        for(let j=0;j<4;j++)S(0,1.31+.556*j,.381,.96,.529,[6,25,26,33][(i+j+8)%4])
        B(0,.57,.68,1.04,1.14,.87,ivory)
        B(0,1.17,.89,1.04,.087,1.22,dark,rot(0,.24))
        S(0,1.225,.89,.99,.91,27,rot(0,-H+.24))
        for(let t=-3;t<=3;t++){
          C(t*.13,1.13,1.28,.04,.093,t===2?red:black)
          const alertLamp=era===1&&i>=5&&t>=-1?lit(t%2?0xffa428:0xff3814,3.8):late||rand()<.76?dark:lit(0xffb64b,1.91)
          B(t*.132,3.24,.42,.09,.11,.068,alertLamp)
        }
       })
       block(x+u+.63*sin(a),z+.63*cos(a),1.61,1.74)
     }
     for(let i of [-1,1]){
       B(i*2.25,.91,38.84,3.05,.16,1.32,ivory)
       for(let j of [-1,1])B(i*2.25+j,.42,38.84,.48,.84,1.21,green)
       S(i*2.25,1.01,38.86,2.35,.96,6,rot(0,-H))
       if(era===0){
        B(i*2.25+.7,1.005,39.18,.42,.018,.3,paper,rot(.12))
        B(i*2.25-.6,1.005,38.34,.68,.02,.06,lit(0x5eea83,2.2))
       }else if(era===1&&i===-1){
        // 26 April 1986: Unit 3 chief operator desk with HF gov phone (ВЧ), ДП-5В dosimeter & open logs.
        B(-2.85,1.07,38.82,.26,.16,.24,red)
        B(-2.85,1.18,38.82,.28,.06,.07,red,rot(.22))
        B(-1.62,1.09,38.88,.32,.18,.22,s(0xd8a82e,3,.48,.12,.4))
        L([-1.46,1.09,38.88],[-1.12,1.02,38.68],.018,black)
        B(-2.22,1.005,39.18,.46,.016,.32,paper,rot(-.18))
        B(-1.95,1.01,39.26,.34,.014,.26,paper,rot(.25))
       }else if(era===2){
        // 2019 (Unit 3 shut down 15 Dec 2000): canvas dust covers & commemorative shutdown plaque.
        const tarp=s(0x8e8672,28,.92,0,.5)
        B(i*2.25,1.015,38.82,2.85,.035,1.12,tarp,rot(.02*i))
        if(i===-1){
         B(-2.25,.72,39.52,.94,.42,.05,black)
         B(-2.25,.72,39.54,.86,.34,.02,rail)
         S(-2.25,.72,39.56,.3,.3,2)
        }
       }
       seat(i*2.25,40.18)
       block(x+i*2.25,39.4,3.07,2.67)
     }
   }else if(unit===2){
     B(0,2.31,30.71,8,.2+2.32,.26,wood)
     B(0,2.31,30.88,7.73,2.27,.105,teal)
     S(0,2.31,30.94,3.22,1.97,14)
     S(-5.3,2.31,30.71,1.52,2.2,19);S(5.3,2.31,30.71,1.52,2.2,19)
     for(let j=0;j<4;j++)for(let i of [-2,-1,1,2]){
       const u=i*2.73,z=34.55+j*2.74
       B(u,.833,z,2.32,.103,.89,wood)
       for(let k of [-1,1]){
        B(u+.88*k,.41,z,.07,.82,.78,metal)
        seat(u+.54*k,z+.87)
        B(u+.56*k,.897,z,.33,.023,.43,paper,rot(rand()*.57))
       }
       block(x+u,z+.38,2.33,1.71)
     }
   }else{
     for(let i of [-1,1])for(let j=0;j<3;j++){
      const u=i*4.33,z=33.5+j*4.42
      B(u,.925,z,4.8,.15,1.35,ivory)
      block(x+u,z+.41,4.8,2.28)
      for(const k of [-1,1]){
       B(u+k*1.67,.434,z,.74,.868,1.28,teal)
       B(u+k*1.42,1.4,z-.27,1.11,.79,.73,green)
       S(u+k*1.42,1.43,z+.103,1.05,.72,6)
       B(u+k*1.48,1.96,z-.34,.89,.33,.51,dark)
       S(u+k*1.48,1.95,z-.076,.55,.31,35)
       B(u+k*1.42,1.06,z+.4,.85,.123,.33,metal)
      }
      B(u,1.39,z,.92,.79,.68,teal)
      B(u,1.39,z+.34,.74,.58,.044,black)
      for(let t=0;t<20;t++)L([u-.33+t*.033,1.39+.19*sin(t*.7),z+.37],[u-.297+t*.033,1.39+.19*sin((t+1)*.7),z+.37],.011,late?green:lit(0x5eea83,2))
      seat(u,z+1.07)
     }
   }
 })
}

