import {appendEast} from './east.js'
import {surface as s,tint,lit} from './geometry.js'
import {floors,controlY,datum} from './levels.js'
import {PI,TAU,rot,rng,cos,sin} from './math.js'
const H=PI/2,flip=rot(PI),west=rot(-H),east=rot(H),ax=rot(0,0,H),az=rot(0,H),faceUp=rot(0,-H)
const iron=s(0x384446,9,.44,.6,.47),metal=s(0x9ea4a2,2,.36,.65,.62),coal=s(0x202526,2,.59,.38,.61)
const yellow=s(0xd59a35,4,.44,.25,.48),red=s(0xa03e2a,4,.55,.18,.64),ivory=s(0xd7d3bd,3,.54,.08,.59)
const stone=s(0x96948c,0,.72,.06,.32),tile=s(0x99988d,8,.32,.17,.46),navy=s(0x23565a,9,.37,.38,.62)
const rubber=s(0x1c2020,1,.63,.14,.61),glass=s(0x233f44,2,.25,.75,.27),brass=s(0xc19053,2,.34,.31,.37)
const rust=s(0x724334,4,.63,.35,.33),paper=s(0xd7c9a5,3,.83,.02,.53),granite=s(0x797b72,1,.25,.26,.36)
export function appendLevels(b,barriers,era){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),G=b.group.bind(b),S=b.sign.bind(b),W=b.wire.bind(b)
 const rand=rng(431),late=era===2,damage=era!==0
 const cream=late?s(0xb0a691,7,.79,.04,.28):s(0xe1ddc6,3,.62,.04,.31)
 const green=late?s(0x537e77,7,.78,.04,.37):s(0x4c918b,3,.52,.11,.34)
 const rail=late?rust:yellow
 const bulb=era===0?lit(0xe2f6ff,5.7):late?lit(0xafd2e4,1.2):lit(0xff6227,4.1)
 const warm=era===0?lit(0xffdaa1,5.7):bulb
 const exit=lit(0x71e4aa,2.2)
 function strip(x,y,z,turned=false,glow=bulb){
  G(x,y,z,turned?east:rot(),()=>{
   B(0,.035,0,1.73,.13,.41,iron)
   B(0,-.021,0,1.67,.049,.36,ivory)
   for(let j of [-1,1]){
    C(0,-.078,j*.089,.034,1.58,glow,ax)
    B(j*.808,-.059,0,.053,.096,.4,metal)
   }
  })
 }
 function opening(z,w,hole,id,wall=green){
  const edge=hole?1.36:0
  for(const k of [-1,1]){
    const mid=k*(w+edge)/2
    B(mid,2.26,z,w-edge,4.56,.22,cream)
    B(mid,.927,z,w-edge,1.87,.26,wall)
    B(mid,.105,z,w-edge,.21,.3,iron)
    B(mid,1.847,z,w-edge,.068,.29,ivory)
    if(hole){
     B(1.397*k,1.68,z,.112,3.37,.39,iron)
     B(1.57*k,1.44,z,.185,.34,.43,metal)
    }
  }
  if(!hole)return
  B(0,3.935,z,2.76,1.23,.23,cream)
  B(0,3.337,z,2.94,.149,.42,iron)
  B(0,3.94,z,1.73,.76,.33,iron)
  B(0,.012,z,2.7,.036,.52,metal)
  for(const k of [-1,1])S(0,3.94,z+k*.177,1.65,.69,id,k>0?undefined:flip,.36)
 }
 function steelDoor(x,z,orientation,id){
   G(x,0,z,orientation,()=>{
    B(0,1.573,0,2.93,3.15,.21,iron)
    for(let k of [-1,1]){
     B(.676*k,1.51,.117,1.323,2.97,.12,late?rust:metal)
     B(.676*k,2.21,.185,.59,.49,.03,iron)
     B(.676*k,2.21,.206,.52,.41,.026,glass)
     B(k*1.27,1.55,.192,.054,2.83,.029,ivory)
     B(.66*k,.27,.187,1.21,.25,.029,iron)
    }
    B(0,3.46,0,1.8,.59,.27,iron)
    S(0,3.46,.145,1.65,.53,id,undefined,.54)
    B(1.64,1.38,.087,.29,.57,.21,iron)
    C(1.64,1.36,.197,.081,.04,exit,az)
    B(0,.008,.54,2.77,.016,.071,rail)
   })
 }
 for(const [i,f] of floors.entries())G(0,f.y,0,rot(),()=>{
   const h=i===7?5.5:5
   B(0,-.125,26,5,.25,6,granite)
   for(let k of [-1,1]){
    const z=26+k*3.06,door=f.north===(k<0)
    if(!(k<0&&i===8))opening(z,2.5,door,f.id)
    B(-6.36,h/2,z,7.73,h,.21,cream)
    B(-6.36,1.02,z,7.73,2.04,.24,green)
    B(-6.36,2.04,z,7.73,.08,.25,iron)
    B(0,h-.27,z,5,.55,.21,cream)
    if(h>5)B(0,4.7,z,5,.54,.21,cream)
    if(!door){
     S(0,2.59,z-.125*k,2.25,1.13,f.id,k<0?undefined:flip,.31)
     for(let j=0;j<2;j++)C(0,.36+j*.31,z-.23*k,.073,4.86,metal,ax)
     for(let n of [-1,1])B(n*1.65,.49,z-.22*k,.064,.82,.31,iron)
    }
    for(let j=0;j<3;j++)C(-9.98+j*.19,h*.5,z-.38*k,.066,h,metal)
   }
   B(-10.25,h*.5,26,.23,h,6.1,stone)
   B(2.59,h*.5,26,.26,h,6.1,cream)
   B(2.48,.92,26,.12,1.84,6,green)
   steelDoor(2.39,26,west,43)
   S(2.402,2.49,23.96,.72,.47,f.id,west,.4)
   strip(0,4.28,26,false,i%2?warm:bulb)
   B(0,4.49,26,2.09,.33,.15,metal)
   if(i===floors.length-1){
     B(-3.8,4.91,26,12.97,.27,6.19,cream)
     B(-6.36,-.13,27.5,7.72,.26,3,granite)
   }
   if(!i){
    B(-6.36,-.13,24.5,7.72,.26,3,stone)
    return
   }
   const rise=(f.h-floors[i-1].h)/2,steps=Math.round(rise/.17),run=4.8/steps
   B(-8.8,-rise-.125,26,3,.25,6,granite)
   strip(-8.88,-rise+4.06,26,true,warm)
   S(-10.105,1.82-rise,26,2.27,1.14,floors[i-1].id,east,.39)
   for(const k of [-1,1]){
    const z=26+k*1.5,grade=t=>-rise+(t-1)*rise*k
    for(let j=0;j<steps;j++){
     const x=-2.5-run*(j+.5),y=grade((j+.5)/steps)
     B(x,y-.133,z,run+.006,.266,2.82,stone)
     B(x+k*(run*.5-.033),y+.003,z,.06,.013,2.81,j===0||j===steps-1?rail:metal)
    }
    for(let edge of [-1,1]){
     const v=z+edge*1.285
     L([-2.5,grade(0)-.2,v],[-7.3,grade(1)-.2,v],.18,iron,.29)
     for(let top of [.55,1.04])L([-2.5,grade(0)+top,v],[-7.3,grade(1)+top,v],top>.6?.074:.042,rail)
     for(let j=0;j<=6;j++)C(-2.5-.8*j,grade(j/6)+.45,v,.029,1.21,rail)
    }
   }
   L([-7.3,-rise+1.04,25.79],[-7.3,-rise+1.04,26.21],.076,rail)
 })
 // Guard the open ends where there is no flight on one side of a landing.
 for(const [y,z] of [[0,27.5],[-40.5,24.5]]){
   for(let i=-1;i<=1;i++)C(-2.41,y+.53,z+i*1.29,.039,1.06,rail)
   for(let dy of [.51,1.06])B(-2.41,y+dy,z,.075,.076,2.65,rail)
 }

 // Enclosed service rooms at the landings. The racks, benches and machines
 // are period scenery. Collision boxes follow the same local placement.
 for(const f of floors){
  if([0,10,35.5].includes(f.h))continue
  const dir=f.north?-1:1,origin=f.north?23:29
  const cellar=f.h===-5,w=cellar?3.6:7.6,d=cellar?53:19
  const block=(x,z,dx,dz)=>barriers.push([x*dir-dx/2,origin+z*dir-dz/2,x*dir+dx/2,origin+z*dir+dz/2,f.y])
  G(0,f.y,origin,f.north?flip:rot(),()=>{
   const floor=cellar?s(0x505d5e,1,.19,.35,.36):f.h===5?tile:granite
   B(0,-.122,d/2,w*2,.244,d,floor)
   B(0,4.56,d/2,w*2,.18,d,stone)
   B(0,2.24,d,w*2,4.48,.21,cream)
   B(0,.93,d-.06,w*2,1.86,.17,green)
   S(0,2.65,d-.126,2.15,1.06,f.id,flip,.25)
   for(const k of [-1,1]){
     B(k*(w+2.5)/2,2.22,0,w-2.5,4.46,.21,cream)
     B(k*w,2.24,d/2,.21,4.48,d,cellar?stone:cream)
     B(k*(w-.07),.96,d/2,.17,1.92,d,cellar?iron:green)
     B(k*(w-.15),.16,d/2,.13,.32,d,iron)
     B(k*1.41,.013,d/2,.065,.021,d-.46,rail)
     C(k*(w-.46),3.81,d/2,.152,d,metal,az)
   }
   for(let z=2.1,i=0;z<d;z+=4,i++){
     B(0,4.24,z,w*2,.46,.22,stone)
     for(let k of [-1,1]){
       B(k*(w-.26),2.14,z,.51,4.28,.37,stone)
       B(k*(w-.26),.83,z,.53,1.67,.39,green)
       B(k*(w-.54),1.11,z,.03,.39,.43,yellow)
       if(!cellar)strip(4.95*k,3.94,z,false,i%2?warm:bulb)
     }
     strip(0,3.9,z,false,damage&&i%3===1?iron:i%2?warm:bulb)
     if(late&&i%3===1)W([-.85,3.94,z],[1.38,4.02,z+.36],1.46,.039,rubber)
   }
   if(cellar||f.h===15){
    for(const k of [-1,1]){
     const depth=cellar?.52:1.29
     for(let j=0;j<5;j++){
      const y=.55+j*.66
      if(cellar){
       const radius=j===1?.32:j===4?.14:.205
       const x=k*(w-.84)
       C(x,y,d/2,radius,d-.47,j===3?red:j===2?navy:late?rust:metal,az,'tube')
       for(let z=1.2+j*.32;z<d;z+=4){
        C(x,y,z,radius+.061,.14,iron,az)
        C(x,y,z+.21,radius+.009,.11,j%2?yellow:ivory,az)
        if(j===1)for(let t=0;t<10;t++){
         const a=t*TAU/10
         C(x+.35*sin(a),y+.35*cos(a),z,.024,.21,metal,az)
        }
       }
      }else{
       for(let i=0;i<9;i++){
        const x=k*(3+.115*i),v=y+.13+.027*(i%2)
        C(x,v,d*.5,.058,d-.31,i===2?red:i%3===0?navy:rubber,az,'pipe')
       }
       B(k*3.5,y,d/2,1.25,.096,d-.43,metal)
       for(let z=1;z<d;z+=1.65)B(k*3.5,y+.12,z,1.33,.051,.092,iron)
       for(let z=1.6;z<d;z+=3.4)W([k*3,y+.13,z],[k*3,y+.13,z+2.4],.55,.046,rubber,6)
      }
     }
     for(let z=1;z<d;z+=2.8)B(k*(cellar?3.13:4.11),1.96,z,.194,3.91,.139,iron)
     block(k*(cellar?2.86:3.55),d/2,depth+.55,d-1)
     if(!cellar)for(let i=0;i<5;i++){
      B(k*6.84,1.28,2+i*3.5,.75,2.56,2.37,navy)
      S(k*6.453,1.58,2+i*3.5,1.31,.7,8,k<0?east:west)
      block(k*6.84,2+i*3.5,.75,2.37)
     }
    }
    if(cellar)for(let z=4;z<d;z+=6){
      for(let k of [-1,1]){
       B(k*2.52,1.17,z,.31,.31,.49,red)
       C(k*2.12,1.16,z,.044,.88,metal,ax)
       C(k*1.71,1.16,z,.278,.06,red,ax,'ring')
       for(let a=0;a<PI;a+=PI/3)L([k*1.71,1.16-sin(a)*.258,z-cos(a)*.258],[k*1.71,1.16+sin(a)*.258,z+cos(a)*.258],.033,red)
       block(k*2.12,z,.91,.64)
       S(k*1.8,2.87,z,.71,.37,11,flip)
       C(k*1.8,3.5,z,.026,1.05,iron)
      }
      B(0,.01,z,2.36,.019,.52,iron)
      for(let i=-11;i<=11;i++)B(i*.098,.026,z,.03,.02,.48,metal)
    }
   }
   if(f.h===5||f.h===20){
    const files=f.h===20
    for(let k of [-1,1])for(let row=0;row<4;row++){
      const z=2.21+4.28*row
      block(4.28*k,z,4.38,.84)
      for(let i=-3;i<=3;i++){
       const x=4.28*k+i*.622
       B(x,1.23,z,.614,2.34,.75,files?iron:late?rust:navy)
       if(!files){
        B(x,1.22,z-.385,.584,2.21,.062,tint(green,.83+.32*rand()))
        S(x,2.06,z-.425,.41,.16,8,flip)
        B(x-.17,1.23,z-.456,.042,.217,.062,metal)
        B(x,1.78,z-.424,.23,.114,.03,ivory)
        if(i%3===1)S(x,1.41,z-.437,.346,.246,19,flip)
       }else for(let j=0;j<5;j++){
        B(x,.16+j*.43,z-.431,.618,.052,.41,metal)
        for(let t=-2;t<=2;t++){
         if(rand()<(late?.55:.13))continue
         const u=x+.114*t,y=.36+j*.43
         B(u,y,z-.453,.106,.345,.31,[green,paper,navy,rust][Math.floor(rand()*4)])
         B(u,y+.047,z-.619,.071,.11,.016,paper)
        }
       }
      }
      if(!files){
       B(4.28*k,.51,z-1.12,3.51,.115,.54,brass)
       for(let j of [-1,1])B(4.28*k+j*1.37,.235,z-1.12,.12,.47,.45,iron)
       block(4.28*k,z-1.12,3.5,.54)
      }
    }
    if(!files)for(let k of [-1,1]){
     B(k*4.36,.85,18.09,4.45,.23,1.09,ivory)
     block(k*4.36,18.09,4.45,1.09)
     for(let i=-1;i<=1;i++){
      const x=k*4.36+i*1.41
      C(x,.969,18,.36,.044,metal)
      C(x,1.137,18.38,.041,.37,metal)
      C(x,1.3,18.24,.042,.34,metal,az)
      B(x,1.87,18.77,1.22,1.42,.041,glass)
     }
    }
   }
   if(f.h===25)for(const k of [-1,1])for(let j=0;j<3;j++){
    const x=4.57*k,z=3.48+5.74*j
    block(x,z,4.28,3.45)
    B(x,.2,z,4.24,.4,3.5,stone)
    C(x,1.81,z,1.373,2.44,late?rust:green,az,'tube')
    C(x,1.81,z-1.26,1.252,.17,coal,az,'tube')
    C(x,1.81,z-1.36,1.31,.18,metal,az,'ring')
    for(let j=0;j<14;j++){
     const a=j*TAU/14
     B(x+.676*sin(a),1.81+.676*cos(a),z-1.39,.36,1.03,.063,iron,rot(0,.24,-a))
    }
    for(let t=1;t<=5;t++)C(x,1.81,z-1.53,.224*t,.03,metal,az,'ring')
    C(x,1.81,z-1.56,.261,.21,red,az)
    B(x,3.47,z,1.69,1.92,1.42,metal)
    for(let t of [-1,1])B(x+t*1.19,.91,z,.31,1.16,1.37,navy)
   }
   if(f.h===30)for(const k of [-1,1])for(let j=0;j<3;j++){
    const x=4.53*k,z=3.64+j*5.64
    block(x,z,4.27,1.96)
    B(x,.96,z,4.26,.136,1.96,brass)
    for(const u of [-1,1]){
     B(x+u*1.43,.465,z,.96,.93,1.74,green)
     for(let m=0;m<4;m++){
       B(x+u*1.43,.16+m*.21,z-.89,.89,.181,.062,navy)
       B(x+u*1.43,.16+m*.21,z-.939,.35,.039,.046,metal)
     }
    }
    B(x,1.69,z+.93,4.12,1.47,.1,iron)
    S(x,1.82,z+.862,1.27,.77,19,flip)
    for(let t of [-1,1]){
     for(let n=0;n<7;n++)C(x+t*1.33,1.08+n*.071,z-.3,.32,.067,n%3?metal:iron,undefined,'ring')
     for(let n=0;n<5;n++)B(x+t*(1+.18*n),1.88,z+.82,.051,.46+n*.09,.043,metal)
    }
   }
   if(damage)for(let n=0;n<d*2.4;n++){
     const x=(rand()-.5)*w*1.78,z=.57+rand()*(d-1)
     B(x,.014,z,.09+.21*rand(),.022,.08+.23*rand(),f.h===20?paper:rand()>.5?stone:rust,rot(rand()*6))
   }
  })
 }

 // Gold-coloured panelling is a visual reference, not a dated survey.
 G(0,controlY,0,rot(),()=>{
   appendEast(b,barriers,era)
   for(let i=0;i<12;i++)B(69,(i+1)/12,49.45+(i+.5)*3.35/12,3.82,(i+1)/6,.29,stone)
   for(let k of [-1,1]){
    const x=69+1.799*k
    B(x,3,52.3,.19,6,1.88,green)
    L([x,1.04,49.45],[x,3.04,52.8],.092,rail)
    for(let i=0;i<6;i++)C(x,.47+i/6,49.45+i*3.35/12,.045,1.14,rail)
   }
   B(69,3.2,53.2,4,6.4,.27,cream)
   B(69,5.2,51.44,4,2.2,.2,cream)
   B(69,6.17,52.3,4,.32,1.95,stone)
   G(0,2,0,rot(),()=>steelDoor(69,53.01,flip,51))
   S(69,3.59,51.26,2.76,.66,51,flip,.54)
 })
 // Ground-floor passage and the north vestibule shared with Unit 3.
 G(0,-datum,0,rot(),()=>{
   B(62,-.114,32,130,.228,6,granite)
   B(124,-.114,-3.5,6,.228,65,granite)
   B(62,4.45,32,130,.18,6,cream)
   B(124,4.45,-3.5,6,.18,65,cream)
   for(let x of [-3,127])B(x,2.22,32,.26,4.44,6,stone)
   for(const [x,z,w,d] of [[62,35,130,.22],[61.75,29,118.5,.22],[121,-3.5,.22,65],[127,-3.5,.22,65],[124,-36,6,.22]]){
     B(x,2.22,z,w,4.44,d,cream)
     B(x,.91,z,w+.07,1.82,d+.07,green)
     B(x,.11,z,w+.13,.22,d+.13,navy)
   }
   steelDoor(124,-35.78,rot(),4)
   for(let j=0;j<=32;j++){
    const x=-.1+4*j
    strip(x,3.92,32,true,damage&&j%4?iron:bulb)
    B(x,4.17,32,.22,.41,5.94,stone)
    for(let k of [-1,1]){
     if(k===-1&&(!j||j>30))continue
     B(x,2.21,32+k*2.76,.46,4.42,.41,stone)
     if(j%3===0){
       S(x-1.31,2.46,32+k*2.846,1.38,.91,j%6?19:8,k>0?flip:undefined)
       B(x-1.31,.92,32+k*2.67,1.71,1.64,.33,metal)
       for(let t=-6;t<=6;t++)B(x-1.31+t*.12,.93,32+k*2.48,.05,1.44,.09,iron)
     }
    }
    if(j%4===0){
     S(x,3.38,32,1.62,.62,4,west,.43)
     S(x+.04,3.38,32,1.62,.62,32,east,.29)
     B(x+.02,3.38,32,.035,.64,1.64,iron)
     C(x,3.84,32,.043,.48,metal)
    }
   }
   for(let k of [-1,1]){
     B(62,.007,32+k*1.78,129,.014,.096,brass)
     for(let i=0;i<3;i++)C(62,3.51,32+k*(1.82+i*.32),.135,129,i===0?navy:metal,ax)
     for(let i=0;i<2;i++)C(124+k*(1.82+i*.42),3.55,-3.49,.163,64.77,metal,az)
   }
   for(let z=-34;z<29;z+=4){
    B(124,4.11,z,6,.37,.22,stone)
    strip(124,3.88,z)
    for(let k of [-1,1]){
     B(124+2.74*k,2.11,z,.39,4.22,.47,stone)
     S(124+2.846*k,2.25,z+1.5,1.37,1.04,z%8===-2?19:8,k>0?west:east)
    }
   }
   S(126.84,2.51,32,2.25,1.17,4,west,.45)
   S(124,2.67,34.836,2.58,1.39,32,flip,.39)
 })
}
