import {projector} from './cinema-rooms.js'
import {theatreSeat,housePlant} from './furniture.js'
import {sin,cos,PI,rot,rng} from './math.js'
import {surface as s,tint,lit} from './geometry.js'
import {ticketRows,palace,axis,pitch,rowDistance,stageCues} from './energetik.js'
import {birch} from './palace-exterior.js'
import {art,poster} from './murals.js'
const H=PI/2
const marble=s(0xd6cbbc,40,.32,.082,.31),white=s(0xe1d8bc,39,.7,.078,.32)
const black=s(0x282729,2,.45,.47,.42),bronze=s(0xb88a51,2,.26,.61,.37),steel=s(0x828c8a,2,.35,.65,.56)
const mint=s(0x94b9ad,39,.69,.073,.42),dark=s(0x344e47,3,.47,.12,.36),oxide=s(0x885336,22,.79,.23,.37)
const walnut=s(0x653724,27,.47,.1,.41),oak=s(0xbe8754,27,.38,.15,.26),red=s(0xa12d1f,3,.46,.11)
const dusty=s(0x94816d,7,.659,.09,.37),fabric=s(0x842323,42,.721,.029,.4),pane=s(0x879b9c,33,.16,.27,.35)
const oil=s(0x9fbfc6,51,.42,.02),planks=s(0xb08a55,52,.36,.02),bluePlanks=s(0x54727f,52,.36,.02),redPlanks=s(0x84504a,52,.36,.02),fascia=s(0x6b3127,3,.5,.04)
const lamp=lit(0xffdda2,3.6),faded=s(0x6d4a3f,28,.9,.02,.4),aged=s(0x7b6350,27,.7,.05,.41)
export function monumentalStair({B,L,S,h,f,late,lamps,obstacles},t,walls){
 const rail=late?oxide:bronze
 const steps=24
 for(const v of [t.t,t.b])walls.push([t.l,v,t.r,v])
 for(const dir of [1,-1]){
   if(dir>0&&f===2||dir<0&&!f)continue
   const base=dir===1?0:-h
   // The flight rests on a sloping slab.
   L([t.l,base-.16,t.z],[t.r,base+h-.16,t.z],.22,late?dusty:white,t.d-.06)
   for(let i=0;i<steps;i++){
     const u=t.l+t.w*(i+.5)/steps,y=base+h*(i+1)/steps
     B(u,y-.158,t.z,t.w/steps+.012,.316,t.d,marble)
     B(u-t.w/(2*steps)+.021,y-.006,t.z,.052,.024,t.d,late?dusty:bronze)
     for(const v of [t.t,t.b]){
       if(!late||i%6!==0)B(u,y+.455,v,.037,.94,.047,rail)
       if(i%3===0)B(u,y+.411,v,.074,.981,.075,rail)
     }
   }
   // Closed stringers cover the ends of the treads.
   for(const v of [-1,1])L([t.l-.05,base-.03,t.z+v*(t.d/2+.03)],[t.r,base+h-.03,t.z+v*(t.d/2+.03)],.46,late?dusty:marble,.07)
   // Plinths take up the feet of the stringers.
   if(!base)for(const v of [-1,1])B(t.l+.02,.2,t.z+v*(t.d/2+.03),.62,.4,.13,late?dusty:marble)
   for(const v of [t.t,t.b]){
     if(!late)L([t.l,base+1.083,v],[t.r,base+h+1.083,v],.093,walnut)
     else{
       // The wooden rail was carried off in part, the bare flat bar below it sags in places.
       const at=(q,sag=0)=>[t.l+t.w*q,base+h*q+.955-sag,v],n=v===t.t?[0,.2,.45,.72,1]:[.12,.4,.66,1]
       for(let i=0;i<n.length-1;i++)L(at(n[i],i%2*.04),at(n[i+1],(i+1)%2*.03),.036,rail,.062)
     }
     L([t.l,base+.34,v],[t.r,base+h+.34,v],.046,rail)
   }
   const x=dir===1?t.r+1.7:t.l-1.7
   B(x,base+(dir===1?h:0)-.112,t.z,3.4,.223,t.d,marble)
   B(x+(dir===1?1.7:-1.7),base+(dir===1?1.5:.5)*h,t.z,.147,h,t.d,white)
   for(const v of [t.t,t.b])B(x,base+(dir===1?1.5:.5)*h,v,3.4,h,.114,mint)
   B(t.x,base+2*h-.12,t.z,t.w+6.9,.23,t.d,white)
   for(const v of [t.t,t.b])B(t.x,base+(dir===1?1.5:.5)*h,v,t.w,h,.09,marble)
   // Seen from below, the storey above closes the well at its lower end too.
   if(dir===1)B(t.l-.07,h*1.5+.1,t.z,.1,h,t.d+.2,mint)
   S(x+(dir===1?1.59:-1.59),base+(dir===1?h:0)+1.66,t.z,.71,.79,64+(dir===1?f+2:f),rot(dir>0?-H:H),.28)
 }
 for(const sign of [-1,1]){
   // Two lines of luminaires along the foyer gallery.
   for(let j=-2;j<=2;j++){
     const u=t.x+j*5.45,v=t.z+sign*3.86
     B(u,h-.156,v,3.51,.196,.36,late?oxide:steel)
     B(u,h-.263,v,3.37,.056,.262,late?white:lamp)
     if(!late)lamps.push([u,h-.39,v])
   }
   for(const k of [-1,1]){
     const x=t.x+sign*9.39,z=t.z+k*3.89
     obstacles.push([x-.28,z-.29,x+.28,z+.29])
     B(x,h*.48,z,.56,h,.58,marble)
     B(x,.127,z,.658,.254,.672,dark)
     B(x,h-.364,z,.81,.37,.82,marble)
   }
 }
}
function glassWall({B,b,late,lamps},c,z,top,n,y=0){
 const R=rng(2997),dx=c.w/n,metal=late?oxide:steel,back=z===c.t?1:-1
 B(c.x,y+.236,z,c.w,.472,.31,marble)
 B(c.x,y+top-.254,z,c.w,.51,.322,white)
 for(let i=0;i<n;i++){
   const u=c.l+dx*(i+.5)
   B(u-dx*.5,y+top*.5,z,.247,top,.42,white)
   if(!late||i%3)B(u,y+top*.5,z,.064,top,.095,metal)
   for(let j=0;j<4;j++){
     const h=(top-.96)*.25,v=y+.471+h*(j+.5)
     if(!late||R()>.84)b.shape('pane',u,v,z,dx-.243,h,.001,pane,rot(back>0?0:PI))
     if(!late||R()>.57)B(u,v-h*.5,z,dx,.068,.105,metal)
     if(late&&j===0&&R()>.19)B(u,y+.573,z,dx-.256,.11,.086,metal,rot(0,0,.099))
   }
   if(i%2===0)lamps.windows.push({room:c,pos:[u,y+top*.413,z,19]})
 }
}
export function curtainWall(spec,w,k,Y){
 if(k==='dance'&&w.side===2||k==='court'&&w.side===0||k==='stand'&&w.side===0){
   if(k!=='stand')glassWall(spec,w.c,w.z,Y,k==='dance'?10:12)
   w.window=true
   return true
 }
 if(k==='dance'&&w.side!==2){
   spec.B(w.x,palace.h*1.5-.09,w.z,w.len,palace.h-.17,.19,white,rot(w.a))
 }
 if(k==='court'&&w.side===2)spec.B(w.x,palace.h*1.5-.09,w.z,w.len,palace.h-.17,.17,oil)
 if(k==='foyer'&&w.side===2){
   const {B,S,b,late,lamps}=spec
   for(let i=-5;i<5;i++){
     const x=axis+(i+.5)*pitch
     const door=Math.abs(i+.5)<2
     for(const j of [-1,1]){
       const u=x+pitch*.25*j
       B(u-.25*pitch,2.086,w.z,.106,4.17,.167,dark)
       B(u,.32,w.z,pitch*.5,.64,.108,door?dark:marble)
       B(u,2.679,w.z,pitch*.5,.152,.177,dark)
       if(door||!late)b.shape('pane',u,2.2,w.z,pitch*.5,3.25,.001,pane,rot(PI))
       if(door)B(u-.57*j,1.108,w.z-.156,.039,.58,.087,bronze)
     }
     if(i%2===0)lamps.windows.push({room:w.c,pos:[x,1.7,w.z,17]})
   }
   S(axis,2.99,w.z-.106,1.51,.39,4,rot(PI),.54)
   return true
 }
 return false
}
// Portable combo organ with a five-octave manual. The player's side is +Z.
function comboOrgan({b,B,C,L,late}){
 const metal=late?oxide:steel
 b.group(.08,0,3.95,rot(-2.36),()=>{
   for(const k of [-1,1]){
     const x=k*.46
     for(const q of [-1,1]){
       L([x,.676,q*.142],[x+k*.058,.035,q*.221],.027,metal)
       B(x+k*.058,.022,q*.221,.048,.04,.07,black)
     }
     B(x,.67,0,.031,.031,.39,metal)
     B(x+k*.04,.205,0,.025,.025,.408,metal)
   }
   B(0,.67,-.14,.94,.032,.034,metal)
   B(0,.67,.14,.94,.032,.034,metal)
   if(late)return
   // Walnut ends, enamel case and satin trim facing the audience.
   B(0,.739,0,1.128,.103,.416,black)
   B(0,.813,-.092,1.128,.145,.223,red)
   for(const k of [-1,1])B(k*.572,.789,0,.036,.212,.437,walnut)
   B(0,.777,-.209,1.11,.012,.012,steel)
   B(.335,.834,-.208,.27,.047,.012,bronze)
   for(let i=0;i<9;i++)B(-.48+i*.031,.834,-.208,.014,.054,.01,black)
   const ivory=s(0xf3ead1,3,.32,.04),step=.0235
   for(let i=0;i<36;i++){
     const x=(i-17.5)*step
     B(x,.806,.117,.022,.031,.184,ivory)
     if(i<35&&i%7!==2&&i%7!==6)B(x+step/2,.836,.083,.014,.03,.113,black)
   }
   for(let i=0;i<12;i++)B((i-5.5)*.048,.902,-.048,.043,.034,.069,i<4?ivory:i<8?black:oak,rot(0,i%3?.16:-.16))
   for(const k of [-1,1]){
     B(k*.489,.804,.115,.126,.028,.18,black)
     for(let j=0;j<3;j++)C(k*.49,.838,.063+j*.049,.017,.039,steel)
   }
   // Expression pedal and a low padded bench.
   B(.155,.025,.37,.118,.05,.232,black)
   B(.155,.065,.37,.103,.026,.219,dark,rot(0,.18))
   const lead=[[.155,.03,.26],[.21,.01,.18],[.44,.01,.19],[.45,.24,.17],[.45,.699,.144]]
   for(let i=1;i<lead.length;i++)L(lead[i-1],lead[i],.011,black)
   for(const k of [-1,1])for(const q of [-1,1])L([k*.209,.395,.61+q*.1],[k*.24,.009,.61+q*.128],.026,steel)
   B(0,.431,.61,.544,.084,.31,black)
 })
 if(late)return
 // Combo amplifier and a slack lead to the organ.
 b.group(.46,0,4.934,rot(-.26),()=>{
   B(0,.263,0,.324,.511,.526,black)
   B(.166,.232,0,.015,.394,.478,s(0x766649,28,.78,.09))
   for(const k of [-1,1])B(.177,.23,k*.239,.015,.41,.015,bronze)
   B(.166,.468,0,.014,.061,.472,steel)
   for(let i=0;i<6;i++)C(.188,.468,i*.055-.18,.018,.026,black,rot(0,0,H))
   B(.18,.468,.176,.015,.024,.027,lit(0xff7c33,1.6))
   B(0,.538,0,.048,.04,.208,black)
 })
 const cable=[[-.26,.716,4.31],[-.42,.1,4.53],[-.398,.014,4.673],[-.24,.014,4.824],[.027,.014,4.86],[.31,.178,4.95]]
 for(let i=1;i<cable.length;i++)L(cable[i-1],cable[i],.014,black)
}

// Illustrative rehearsal setup within the existing raised stage footprint.
function rehearsal({b,B,C,L,late},front,z){
 const rim=late?oxide:steel,caseWood=late?aged:black
 b.group(front-1.72,1.024,z,rot(),()=>{
   comboOrgan({b,B,C,L,late})
   for(const k of [-1,1]){
     const v=k*5.87
     B(0,.61,v,.55,1.22,.754,caseWood)
     for(const y of [.35,.884]){
       C(.283,y,v,.246,.035,rim,rot(0,0,H))
       C(.303,y,v,.22,.019,black,rot(0,0,H))
       if(!late)C(.32,y,v,.082,.028,dark,rot(0,0,H))
     }
     for(const j of [-1,1])B(.278,.61,v+j*.35,.018,1.22,.032,rim)
     const x=.81,q=2.86*k
     C(x,.026,q,.217,.052,caseWood)
     C(x,.55,q,.019,1.07,rim)
     if(!late){
       C(x,1.306,q,.013,.563,steel)
       C(x,1.068,q,.032,.089,black)
       L([x+.07,1.57,q],[x-.16,1.636,q],.043,black)
       L([x-.16,1.636,q],[x-.246,1.66,q],.069,steel)
     }
   }
   if(late)return
   const enamel=s(0x24505b,2,.27,.38,.34)
   const wear=tint(white,.84)
   function pedal(x,z,length){
     B(x,.021,z,length,.026,.092,steel)
     B(x,.057,z,length-.028,.018,.075,black,rot(0,0,.2))
     for(let i=-2;i<=2;i++)B(x+i*.025,.067+i*.005,z,.006,.003,.061,steel,rot(0,0,.2))
   }
   C(0,.334,0,.32,.47,enamel,rot(0,0,H))
   C(-.261,.329,0,.072,.005,wear,rot(0,0,H))
   for(const k of [-1,1]){
     C(.236*k,.334,0,.33,.032,steel,rot(0,0,H))
     C(.255*k,.334,0,.304,.009,white,rot(0,0,H))
     C(-.12,.754,k*.216,.156,.269,enamel)
     for(const y of [.627,.89])C(-.12,y,k*.216,.163,.018,steel)
     C(-.12,.902,k*.216,.15,.008,white)
     // Tension rods along the rack tom shells.
     for(let i=0;i<6;i++){
       const angle=i*PI/3
       B(-.12+.158*cos(angle),.759,k*.216+.158*sin(angle),.012,.25,.012,steel)
     }
     const depth=k<0?.36:.143,radius=k<0?.208:.176,base=.611-depth
     C(-.464,base+depth/2,k*.507,radius,depth,k<0?enamel:steel)
     for(const y of [base,.611])C(-.464,y,k*.507,radius+.006,.018,steel)
     C(-.464,.622,k*.507,radius-.006,.006,white)
     for(let i=0;i<8;i++){
       const angle=i*PI/4,dx=cos(angle),dz=sin(angle)
       B(-.464+radius*dx,base+depth/2,k*.507+radius*dz,.015,depth,.015,steel)
       B(-.464+radius*dx,.62,k*.507+radius*dz,.022,.011,.022,steel)
     }
     for(let i=0;i<3;i++){
       const a=i*2*PI/3
       L([-.464+.16*cos(a),base,k*.507+.16*sin(a)],[-.464+.208*cos(a),.012,k*.507+.208*sin(a)],.022,steel)
     }
     const v=k*.864,x=-.312,h=k<0?1.24:1.09
     C(x,(h+.05)/2,v,.013,h+.05,steel)
     for(let i=0;i<3;i++){
       const a=i*2*PI/3
       L([x,.23,v],[x+.24*cos(a),.012,v+.24*sin(a)],.022,steel)
     }
     // Tilt the ride towards the drummer. Two opposed shells form the hi-hat.
     const ride=k<0,r=ride?.262:.184,rise=ride?.048:.032
     const alloy=s(0xdca345,2,.32,.68,.12)
     b.group(x,h,v,rot(0,ride?-.14:0),()=>{
       C(0,rise/2,0,r,rise,alloy,undefined,'cymbal')
       if(!ride)C(0,-.012-rise/2,0,r,rise,bronze,rot(0,PI),'cymbal')
       C(0,rise+.006,0,.021,.014,black)
       C(0,rise+.02,0,.008,.021,steel)
       for(const side of [-1,1])B(side*.013,rise+.023,0,.021,.009,.009,steel,rot(0,0,side*.44))
     })
   }
   for(const k of [-1,1])L([.18,.23,k*.283],[.28,.01,k*.38],.022,steel)
   C(-.12,.661,0,.019,.21,steel)
   B(-.12,.732,0,.032,.031,.23,steel)
   // Two sticks across the snare and the beater facing the kick drum.
   for(const offset of [-.026,.026]){
     L([-.625,.637,.389+offset],[-.312,.637,.607+offset],.015,oak)
     C(-.312,.637,.607+offset,.011,.018,oak,rot(0,0,H))
   }
   pedal(-.419,0,.292)
   pedal(-.45,.864,.278)
   L([-.33,.085,.864],[-.312,.164,.864],.011,steel)
   L([-.314,.089,0],[-.344,.329,0],.014,steel)
   C(-.344,.329,0,.043,.052,white,rot(0,0,H))
   C(-.908,.234,0,.029,.465,steel)
   C(-.908,.027,0,.21,.038,black)
   C(-.908,.487,0,.177,.082,black)
 })
}
// Suspended lighting bar. The five optical axes match the light sources in shaders.js.
function lightingBar({b,B,C,L,late},front,z,Y){
 const frame=late?oxide:black,x=front+4.33,y=9.78
 b.group(x,y,z,rot(),()=>{
  for(const h of [.61,1.04])B(0,h,0,.073,.073,18.24,frame)
  for(let i=0;i<24;i++){
   const v=-9.12+i*.76
   L([0,.61,v],[0,1.04,v+.38],.034,frame)
   L([0,1.04,v+.38],[0,.61,v+.76],.034,frame)
  }
  for(const v of [-8.36,-3.8,3.8,8.36])B(0,(Y-y+1.04)/2,v,.052,Y-y-1.04,.052,frame)
  for(const v of [-7,-4.52,0,4.52,7]){
   for(const side of [-1,1]){
    B(0,.294,v+side*.276,.068,.614,.043,frame)
    C(0,0,v+side*.274,.061,.093,steel,rot(0,H))
   }
   b.group(0,0,v,rot(0,0,PI-Math.atan(.83)),()=>{
    C(0,0,0,.245,.57,frame,undefined,'tube')
    C(0,-.284,0,.197,.083,late?oxide:steel)
    C(0,.285,0,.264,.078,frame,undefined,'tube')
    C(0,.327,0,.204,.013,late?black:lit(0xffdfac,3.2),undefined,'tube')
    for(const side of [-1,1]){
     B(.272*side,.425,0,.017,.225,.403,frame,rot(0,0,-side*.39))
     B(0,.425,.272*side,.403,.225,.017,frame,rot(0,side*.39))
    }
   })
  }
 })
}
function theatre({b,B,C,L,S,late,obstacles,lamps},c,Y){
 const R=rng(2504),front=c.l+6.7,z=c.z
 const velvet=late?s(0xba7974,28,.91,.015,.4):fabric
 const wood=late?s(0xc8ae91,27,.81,.025,.48):walnut,metal=late?oxide:bronze
 const dryOak=late?s(0xdbc099,27,.81,.025,.26):oak
 rehearsal({b,B,C,L,late},front,z)
 lightingBar({b,B,C,L,late},front,z,Y)
 lamps.stage=[front,0,z,stageCues[0][1]]
 obstacles.push([c.l+1.58,z-10.34,front,z+10.34])
 // Aisles run along X, with a cross-aisle between rows ten and eleven.
 B(front-2.49,.479,z,4.98,.957,20.68,wood)
 B(front-2.46,.984,z,5.2,.079,20.72,dryOak)
 B(front-4.94,5.34,z,.22,9.26,21.5,black)
 for(let j=-29;j<=29;j++){
   const y=late?1+R()*1.42:1.005
   const u=front-3.41+.15*cos(j*1.75),h=9.08-y
   const cloth=tint(velvet,.716+.266*cos(j*1.87))
   if(!late)C(u,y+h*.5,z+j*.314,.243,h,cloth,undefined,'pipe')
   else if(R()>.37){
     const width=.46+.12*cos(j*2.17),turn=j%2?H:-H
     b.shape('tornVelvet',u,y+h*.5,z+j*.314,width,h,.31,cloth,rot(turn+.23*sin(j),0,.042*sin(j*1.4)))
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<12;j++)C(front-1.029+.113*sin(j*2),5.29,z+side*(7.6+j*.216),.179,8.661,tint(velvet,.73+.21*cos(j)),undefined,'pipe')
   for(let j=0;j<6;j++)B(front-.2-j*.302,.081+j*.153,z+side*10.87,.321,.167,1.041,wood)
   B(front-.89,5.061,z+side*10.7,1.427,10.12,.648,white)
   for(let j=0;j<24;j++){
     const v=z+side*(c.d/2-.216),x=front+.46+j*1.236
     B(x,4.424,v,1.19,8.61,.186,wood,rot(side*.149))
     for(let k=0;k<4;k++)B(x-.548+.293*k,4.192,v-side*.152,.039,8.195,.072,dryOak)
     if(j%4===1){
       B(x,4.472,v-side*.521,.84,.072,.759,metal)
       C(x,4.695,v-side*.59,.262,.376,late?white:lamp)
       if(!late)lamps.push([x,4.792,v-side*.91])
     }
   }
 }
 for(let i=-5;i<=5;i++){
   B(front+.041,1.052,z+i*1.674,.181,.119,.644,metal)
   B(front+.078,1.115,z+i*1.674,.154,.038,.537,late?white:lamp)
 }
 // Mask the gap above the curtain and the rear work light from the stalls.
 B(front-2.92,9.89,z,.15,2.7,19.04,velvet)
 for(let i=0;i<5;i++)B(front-.884-i*.075,9.122+i*.257,z,.641,.231,21.91-i*.463,i%2?wood:velvet)
 for(let i=0;i<9;i++){
   const x=front+1.91+i*3.314
   B(x,Y-.482,z,.341,.964,c.d-.199,wood)
   for(let j=-4;j<=4;j++){
     const v=z+j*2.794
     // The beam supports the bracket. Both circular faces point down.
     B(x,Y-.981,v,.212,.044,.212,metal)
     C(x,Y-1.11,v,.253,.224,metal,rot(0,PI),'ceilingLamp')
     C(x,Y-1.241,v,.218,.064,late?marble:lamp,rot(0,PI),'ceilingLamp')
     if(!late&&j%2===0)lamps.push([x,Y-1.41,v])
   }
 }
 // The 800 positions illustrate the standard design's capacity.
 for(let i=0;i<20;i++){
   const x=front+rowDistance(i+1)
   for(const k of [-1,1]){
     const lo=z+k*1.07,hi=z+k*11.75
     obstacles.push([x-.358,Math.min(lo,hi),x+.348,Math.max(lo,hi)])
     for(let j=0;j<20;j++){
       const v=lo+k*(j+.5)*.534,tilt=R()
       const chair=tint(late?faded:velvet,.838+.209*R())
       if(late&&tilt<.79){
         B(x,.23,v,.227,.46,.063,oxide)
         B(x,.42,v,.062,.051,.518,oxide)
         if(tilt<.38)B(x,.149,v,.442,.048,.416,tilt<.19?dryOak:chair,rot(tilt*3,.41,k*.248))
         continue
       }
       b.group(x,0,v,rot(H),()=>theatreSeat(b,.534,chair,{late,wood,up:late,flatSeam:true,row:j===0||j===19?i+1:0,end:j===(k>0?0:19)}))
     }
   }
 }
 if(late)for(let j=0;j<320;j++)B(c.l+R()*c.w,.04,c.t+R()*c.d,.11+R()*.452,.034,.181,j%2?dusty:white,rot(j))
}

function sport({b,B,L,C,S,late,h,lamps,obstacles,...ctx},c,k){
 const balcony=k==='stand'
 const floor=balcony?-h:0
 const court={...c,t:-35.18,z:-25.235,d:19.89}
 const {l,t,r,x,z,w,d,b:end}=court
 const R=rng(7181),metal=late?oxide:steel,slats=late?dusty:oak
 const top=h*2-.18
 b.group(0,floor,0,rot(),()=>{
   if(balcony){
     glassWall({B,b,late,lamps},court,t,top,12)
     B(x,-.09,z,w,.18,d,planks)
     B(x,top+.09,z,w,.18,d,late?s(0x948674,7,.76,.03,.3):s(0xd8d4c5,3,.71,.05,.16))
     B(x,h*.494,end,w,h,.284,oil)
     for(const u of [l,r]){
       B(u,h,z,.229,top,d,oil)
     }
   }else B(x,h-.114,end-1.455,w,.227,2.91,marble)
   B(x,h-.17,end-2.92,w,.6,.27,fascia)
   for(const k of [-1,1])b.shape('sheet',x+k*8.6,h-.17,end-3.063,8.2,.56,.001,art(0,0,(k>0?820:920)/1024,1,90/1024,late?0:.12),rot(PI))
   for(const k of [-1,1])b.box(x+k*w*.25,h-.482,end-2.93,w*.5,.03,.31,white)
   for(let j=0;j<=44;j++){
     const u=l+j*w/44
     B(u,h+.514,end-2.862,.043,1.028,.049,metal)
   }
   for(let j=0;j<3;j++)B(x,h+.32+j*.347,end-2.862,w,.046,.052,metal)
   for(let j=0;j<7;j++){
     const u=l+1+j*5.69
     if(!balcony)for(const v of [t+.38,end-3.06])obstacles.push([u-.17,v-.195,u+.17,v+.195])
     for(let v of [t+.38,end-3.06])B(u,top*.5,v,.34,top,.39,white)
     B(u,top-.886,z,.516,.254,d,white)
     B(u,top-.121,z,.456,.227,d,white)
     for(let i=0;i<14;i++){
       const v=t+.716+d*i/14
       B(u,top-.531,v,.392,.673,.324,white)
       for(let j of [-1,1])B(u,top-.524,v+j*.285,.388,.695,.148,white,rot(0,j*-.59))
     }
     for(const j of [-1,1]){
       const v=z+j*4.19
       C(u,top-1.099,v,.27,.207,metal)
       C(u,top-1.238,v,.235,.077,late?white:lamp)
       if(!late)lamps.push([u,top-1.48,v])
     }
   }
   // Secondary ribs between the main beams, lightened by round openings.
   for(let j=0;j<6;j++)for(let i=0;i<8;i++){
     const v=t+1.9+i*2.05,u=l+3.845+j*5.69
     B(u,top-.24,v,5.3,.48,.11,white)
     for(let q=0;q<7;q++)for(const q2 of [-1,1])C(u-2.1+q*.7,top-.25,v+q2*.056,.125,.004,late?dark:s(0x6d706a,3,.8,.02),rot(0,H),'tube')
   }
   const mid=z-1.14
   B(x,.004,mid,28.3,.012,14.8,bluePlanks);B(x,.009,mid,9,.012,9,redPlanks)
   for(let j=-1;j<=1;j++){
     B(x+j*14,.023,mid,.061,.019,14.5,white)
     C(x+j*9.36,.028,mid,1.817,.013,white,undefined,'rim')
   }
   C(x,.031,mid,2.116,.014,white,undefined,'rim')
   for(const k of [-1,1]){
     B(x,.027,mid+7.25*k,28.06,.018,.06,white)
     B(x+k*11.665,.02,mid,4.618,.015,3.621,redPlanks)
     const u=x+k*14.15
     for(const j of [-1,1]){
       L([x+k*17.81,4.13,mid+j*.861],[u,3.58,mid+j*.678],.079,metal)
       L([x+k*17.81,2.83,mid+j*.863],[u,3.58,mid+j*.678],.067,metal)
     }
     B(u,3.479,mid,.102,1.144,1.804,white)
     for(const j of [-1,1]){
       B(u-k*.064,3.479,mid+j*.871,.026,1.144,.059,dark)
       B(u-k*.064,3.479+j*.545,mid,.026,.056,1.804,dark)
     }
     for(const j of [-1,1]){
       B(u-k*.062,3.33,mid+.286*j,.027,.446,.043,dark)
       B(u-k*.062,3.33+.223*j,mid,.032,.043,.62,dark)
     }
     C(u-k*.324,3.05,mid,.237,.037,late?oxide:red,undefined,'ring')
     if(!late)for(let j=0;j<10;j++){
       const a=j*PI/5
       for(const i of [-1,1])L([u-k*.324+.21*sin(a),3.046,mid+.21*cos(a)],[u-k*.324+.134*sin(a+i),2.68,mid+.134*cos(a+i)],.008,white)
     }
     const bar=x+k*17.59
     for(let i=0;i<7;i++)B(bar,1.418,mid-3.96+i*1.32,.119,2.82,.108,slats)
     for(let i=0;i<13;i++)B(bar-k*.064,.214+i*.208,mid,.095,.049,8,slats)
   }
   if(late){
     for(let i=0;i<540;i++){
       const u=R()*31+l+2.4,v=R()*14.7+t+1.14
       const strip=i%3===0
       const tilt=R()*.152
       if(strip)B(u,.109,v,.5+1.5*R()**1.6,.021,.055+.03*(i%2),i%5?aged:oxide,rot(i*1.7,0,tilt))
       else{const q=.05+.3*R()**2;b.shape((i%4?'bit':'slab')+i%4,u,.02+q*.15,v,q*1.3,i%4?q*.45:.025,q,i%5?dusty:white,rot(i*2.3,.3*R(),.3*R()))}
     }
     for(let j=0;j<3;j++)birch(b,l+6.142+10.61*j,.046,t+.491,4.48+j,151+j)
   }else{
     const u=12.37,v=t+4.28
     b.shape('globe',u,.142,v,.246,.246,.246,s(0xc0692a,42))
     C(u,.142,v,.128,.011,black,rot(H,H),'rim')
   }
 })
 if(balcony)lamps.windows.push({room:c,pos:[c.x,.6,t,34]})
}
function readingRoom({B,S,C,b,m,obstacles,late},c){
 const R=rng(c.i+422)
 for(let i=0;i<7;i++){
   const x=c.l+2.1+2.46*i,z=c.t+3.562
   obstacles.push([x-.31,z-2.66,x+.31,z+2.66])
   for(let j=0;j<4;j++)B(x,1.24,z-2.64+1.76*j,.593,2.475,.058,late?dusty:walnut)
   for(let j=0;j<6;j++){
     const y=.148+.441*j
     B(x,y,z,.593,.052,5.28,late?dusty:oak)
     // Two rows back to back: editions of equal spines, single volumes, gaps and leaning books.
     if(j<5)for(const side of [-1,1])for(let k=z-2.57,run=0,h=.2,w=.03,colour;k<z+2.54;k+=w+.004){
       if((k-z+2.64)%1.76<.05){w=.03;continue}
       if(run--<=0){
         run=R()<.3?4+Math.floor(R()*9):Math.floor(R()*2);h=.17+R()*.1+(R()<.12?.05:0);w=.018+R()**2*.045
         colour=[0x6b3128,0x4b5145,0xa8977a,0x364f55,0x7f4a30,0x574343,0x2f3440,0x8b8674,0x5d5a3c,0x3c4a3a][Math.floor(R()*10)]
         if(R()<.09){w=.05+R()*.22;run=0;continue}
       }
       if(late&&R()>.13)continue
       const deep=.15+R()*.03,lean=run===0&&R()<.25?.16:0
       B(x+side*(.285-deep/2-R()*.015),y+h*.5+.026,k+w/2,deep,h,w,tint(s(colour,3,.72,.04),.8+.4*R()),rot(0,late?R()*.52:lean))
     }
   }
 }
 const lampFoot=s(0x2b2c2a,2,.35,.5,1),shade=late?s(0x33513d,3,.3,.1,1):lit(0x4f9a63,.55)
 const shown=[]
 // Card catalogue and plants along the wall opposite the windows.
 for(let i=0;i<2;i++){
  const z=c.b-.42,x=[3.2+9.9*i,4.6+9.9*i,6+9.9*i,7.6+8*i].map(q=>c.l+q).find(q=>m.doors.every(e=>(e.u!==c.i&&e.v!==c.i)||Math.hypot(Math.max(0,Math.abs(e.x-q-.4)-1.4),e.z-z)>1.1))
  if(x===undefined)continue
  obstacles.push([x-1.05,z-.3,x+1.05,z+.3])
  B(x,.3,z,2.02,.08,.44,late?dusty:walnut);for(const k of [-1,1])B(x+k*.94,.14,z,.06,.28,.4,late?dusty:walnut)
  B(x,.86,z,2.02,1.04,.44,late?dusty:oak)
  for(let j=0;j<6;j++)for(let k=0;k<10;k++){
   if(late&&R()<.4){B(x-.9+.2*k,.43+.165*j,z-.222,.176,.14,.006,s(0x241c15,3,.9,0,1));continue}
   const pull=late?R()*.16:0;B(x-.9+.2*k,.43+.165*j,z-.226-pull/2,.182,.15,.016+pull,late?dusty:oak);B(x-.9+.2*k,.45+.165*j,z-.238-pull,.07,.035,.006,white);C(x-.9+.2*k,.405+.165*j,z-.245-pull,.009,.016,bronze,rot(0,H))
  }
  if(!late)for(let k=0;k<4;k++)B(x-.7+.34*k,1.41,z,.2,.03+.02*(k%3),.27,tint(s([0x6b3128,0x364f55,0xa8977a,0x4b5145][k],3,.72,.04),1),rot(.2*k))
  housePlant(b,x+1.55,z-.05,1.6,late);obstacles.push([x+1.37,z-.23,x+1.73,z+.13])
  shown.push(x+2.9);b.shape('sheet',x+2.9,1.8,c.b-.12,.72,.956,.001,poster(i?'atom':'books'),rot(PI))
 }
 // The rest of that wall: writers in frames, newspapers on rods, journals face out, a clock and a motto.
 {const taken=obstacles.filter(o=>o[3]>c.b-.8).map(o=>[o[0],o[2]]),clear=(x,q)=>x-q>c.l+.3&&x+q<c.r-.3&&!taken.some(([a,e])=>x+q>a&&x-q<e)&&!m.doors.some(e=>(e.u===c.i||e.v===c.i)&&Math.abs(e.z-c.b)<1&&Math.abs(e.x-x)<e.half+q+.25)
  const cover=[0x9d3b30,0x3f6484,0xc7a24a,0x55734f,0xd9d0b8,0x7a5a72],sepia=[0xa8977c,0x9a8a72,0xb3a48a];let kind=0
  for(const x of shown)taken.push([x-.4,x+.4]);
  for(let x=c.l+1.3;x<c.r-1.2;x+=.55){
   if(!clear(x,.8)){if(clear(x,.32))b.group(x,0,c.b-.115,rot(PI),()=>author(0,2.42));continue}
   b.group(x,0,c.b-.115,rot(PI),()=>{const n=kind++%4;author(-.48,2.42);author(.48,2.42)
    if(n===0){B(0,1.25,.05,1.35,1.12,.03,late?dusty:walnut);for(let i=0;i<6;i++){const y=1.7-i*.17;C(0,y,.1+i*.012,.011,1.3,late?dusty:oak,rot(0,0,H));if(!late||R()<.3){B(0,y-.17,.105+i*.012,1.02,.33,.008,tint(white,.78+.05*i));B(-.18,y-.045,.111+i*.012,.5,.05,.002,s(i%2?0x8c2f28:0x2a2a2a,3,.8));for(let k=0;k<4;k++)B(-.36+k*.24,y-.1,.111+i*.012,.18,.02,.002,s(0x77736a,3,.9))}}}
    else if(n===1||n===3){for(let j=0;j<4;j++){const y=.62+j*.36;B(0,y,.12,1.42,.022,.2,late?dusty:oak,rot(0,.25));B(0,y+.03,.215,1.42,.05,.014,late?dusty:walnut);for(let i=0;i<6;i++)if(R()<(late?.18:.88))B(-.58+i*.232,y+.17,.13,.18,.26,.008,tint(s(cover[Math.floor(R()*6)],3,.5,.02,.6),.85+.3*R()),rot(0,-.25,late?R()*.5:0)),B(-.58+i*.232,y+.245,.147,.13,.035,.004,white,rot(0,-.25))}for(const k of [-1,1])B(k*.72,1.15,.11,.03,1.35,.22,late?dusty:walnut)}
    else{B(0,1.42,.02,1.3,.86,.03,late?dusty:walnut);B(0,1.42,.038,1.22,.78,.006,s(0x6a7d6b,28,.9,0,.6));for(let i=0;i<8;i++)if(!late||R()<.4)B(-.45+(i%4)*.3,1.6-(i>>2)*.36,.044,.2,.27,.003,tint(white,.85+.1*R()),rot(0,0,(R()-.5)*(late?.5:.06)))}
   });taken.push([x-.95,x+.95]);x+=.9
  }
  function author(x,y){if(late&&R()<.55)return;B(x,y,.02,.44,.58,.03,late?dusty:walnut);B(x,y,.037,.36,.5,.004,s(sepia[Math.floor(R()*3)],3,.7,0,.4));const far=s(0x8d8068,3,.8,0,.4),near=s(0x5f543f,3,.8,0,.4),pale=s(0xe0d3b4,3,.7,0,.4),n=Math.floor(R()*3)
   // Old views of town and river in sepia: sky, far bank, and a church, a mill or a steamer.
   B(x,y+.1,.04,.32,.26,.002,pale);B(x,y-.13,.04,.32,.2,.002,far);for(let i=0;i<7;i++){const h=.03+.05*R();B(x-.135+i*.045,y-.03+h/2,.042,.043,h,.002,i%2?near:far)}
   if(n===0){B(x+.03,y+.03,.044,.07,.12,.002,near);b.shape('globe',x+.03,y+.115,.045,.06,.075,.003,near);B(x+.03,y+.17,.045,.004,.05,.002,near)}
   else if(n===1){B(x-.04,y+.02,.044,.06,.11,.002,near);for(const q of [.4,1.97])B(x-.04,y+.08,.046,.2,.012,.002,near,rot(0,0,q))}
   else{B(x,y-.1,.044,.2,.035,.002,near);B(x+.01,y-.065,.044,.12,.03,.002,far);B(x+.01,y-.02,.045,.018,.07,.002,near)}
   for(let i=0;i<4;i++)B(x-.09+i*.06,y-.16-.012*(i%2),.043,.07,.004,.002,pale)}
 }
 const spots=[];for(let x=c.l+4.55;x<c.r-2.6;x+=5.53)spots.push(x)
 for(const x of spots){
   const z=c.b-2.97
   for(const k of [-.7,.7]){C(x+k*1.8,.79,z,.09,.02,lampFoot);C(x+k*1.8,.95,z,.012,.32,lampFoot);b.shape('drum',x+k*1.8,1.12,z,.3,.1,.17,shade)}
   B(x,.729,z,4.12,.096,1.219,late?dusty:oak)
   for(let j of [-1,1])for(let k of [-1,1])B(x+j*1.856,.356,z+k*.486,.062,.711,.072,walnut)
   obstacles.push([x-2.06,z-.61,x+2.06,z+.61])
   for(let j=-1;j<=1;j++){
     S(x+j*1.26,.788,z,.412,.492,134,rot(j*.24,-H))
     if(!late){
       const u=x+j*1.25
       b.group(u,0,z-1.0,rot(PI+.12*j),()=>{b.seat();B(0,.434,0,.447,.068,.427,oak);for(const k of [-1,1]){B(k*.18,.212,-.154,.036,.42,.046,walnut);B(k*.18,.418,.17,.036,.836,.046,walnut)}B(0,.786,.171,.413,.221,.045,oak)})
       if(j)for(let q=0;q<2+(j+1);q++)B(x+j*.6,.80+.034*q,z+.28*j,.17,.032,.24,tint(s([0x6b3128,0x364f55,0x7f4a30,0x4b5145][q%4],3,.72,.04),1),rot(q*.4+j))
       b.seat(u,0,z+.97);B(u,.434,z+.97,.447,.068,.427,oak)
       for(const k of [-1,1]){
         B(u+k*.18,.212,z+.816,.036,.42,.046,walnut)
         B(u+k*.18,.418,z+1.14,.036,.836,.046,walnut)
       }
       B(u,.786,z+1.141,.413,.221,.045,oak)
     }
   }
 }
}
function pool({B,S,b,C,late,obstacles},c){
 const water=s(0x49898c,3,.167,.336,.61),glaze=s(0x8faead,31,.33,.084,.329)
 const {x,z}=c
 obstacles.push([x-8.22,z-4.135,x+8.22,z+4.135])
 for(let k of [-1,1]){
   B(x,.379,z+k*3.965,16.42,.76,.34,glaze)
   B(x+k*8.04,.379,z,.329,.76,7.85,glaze)
   B(x,.817,z+k*3.965,16.58,.11,.419,white)
   B(x+k*8.04,.817,z,.41,.11,7.96,white)
   C(x+6.24+.324*k,.872,z-3.824,.033,1.364,steel)
 }
 B(x,.041,z,15.825,.073,7.67,late?dusty:glaze)
 for(let j=-1;j<=1;j++)B(x,.092,z+2.4*j,14.725,.031,.19,dark)
 if(!late){
   B(x,.678,z,15.81,.049,7.619,water)
   for(let k of [-1,1])for(let j=0;j<72;j++)C(x-7.697+.215*j,.73,z+1.19*k,.058,.205,j%6<3?red:white,rot(0,0,H),'pipe')
 }
}
// A tabletop film inspection station. Both spindles stay inside the bench.
function filmBench(B,C,late){
 const base=late?oxide:dark,metal=late?dusty:steel
 B(0,.985,0,1.62,.098,.68,base)
 B(0,1.039,0,1.58,.012,.65,metal)
 B(0,1.056,.14,.385,.022,.243,black)
 B(0,1.07,.14,.335,.007,.195,late?dusty:lamp)
 for(const k of [-1,1]){
   const x=k*.51
   C(x,1.061,0,.091,.032,base)
   C(x,1.116,0,.019,.11,metal)
   C(k*.224,1.083,.123,.029,.076,base)
   C(k*.224,1.125,.123,.036,.01,metal)
   if(late&&k>0)continue
   for(const y of [1.081,1.128])C(x,y,0,.211,.009,metal)
   C(x,1.104,0,.15,.038,black)
   for(let i=0;i<6;i++){
     const a=i*PI/3+k*.31
     C(x+.123*cos(a),1.133,.123*sin(a),.048,.003,black)
   }
   C(x,1.14,0,.057,.016,base)
   C(x,1.152,0,.022,.015,late?oxide:bronze)
 }
 if(late)return
 B(0,1.104,.15,1.02,.035,.003,black)
 for(let i=-11;i<=11;i++){
   B(i*.019,1.104,.152,.016,.022,.001,walnut)
   for(const y of [1.09,1.118])B(i*.019,y,.152,.004,.003,.001,white)
 }
 for(let i=0;i<4;i++)B(.038*i-.057,1.055,.286,.027,.02,.034,i===3?red:white)
}
// Illustrative twin projection station. Keep the centre aisle and both doors clear.
function projectionRoom({b,B,C,late,obstacles},c,Y){
 const metal=late?oxide:steel,wood=late?dusty:walnut
 for(const k of [-1,1]){
  const x=c.l+1.48,z=c.z+k*2.08
  b.group(x,0,z,rot(H),()=>{
   projector(b,late)
   // Operator side faces the approach from the inspection bench.
   const axle=rot(0,0,H)
   B(.165,1.245,-.221,.012,.363,.258,late?oxide:dark)
   for(const y of [1.09,1.395])for(const z of [-.326,-.114])C(.174,y,z,.01,.009,metal,axle)
   C(.181,1.25,-.22,.094,.022,black,axle)
   C(.202,1.25,-.22,.064,.034,metal,axle)
   if(!late){
     C(.224,1.25,-.22,.032,.012,bronze,axle)
     C(.25,1.21,-.195,.012,.067,black,axle)
   }
   B(.298,.645,0,.023,.214,.45,metal)
   B(.312,.645,0,.01,.178,.413,black)
   for(let j=0;j<3;j++){
     const z=(j-1)*.122
     C(.326,.642,z,.041,.022,metal,axle)
     if(!late)C(.344,.642,z,.03,.027,[red,white,dark][j],axle)
   }
   const top=Y-.12
   C(0,(top+1.64)/2,.28,.102,top-1.64,metal)
   for(const y of [1.68,2.42,top])C(0,y,.28,.121,.052,black)
   B(0,top+.052,.28,.48,.121,.48,metal)
   B(0,1.34,-1.33,1.12,.82,.12,wood)
   B(0,1.34,-1.259,.93,.626,.03,late?black:s(0x34414a,2,.15,.46,.32))
   B(0,.921,-1.23,1.2,.06,.33,metal)
  })
  obstacles.push([x-.7,z-.34,x+.65,z+.34])
 }
 for(const side of [-1,1]){
  const x=c.l+.69,z=c.z+side*7.36
  b.group(x,0,z,rot(H),()=>{
   for(const u of [-1.49,1.49])B(u,.44,0,.13,.88,.72,metal)
   B(0,.9,0,3.22,.072,.86,wood)
   B(0,.28,0,2.94,.045,.71,wood)
   if(side<0)filmBench(B,C,late)
   for(let n=-2;n<=2;n++){
    if(side<0&&Math.abs(n)<2)continue
    const u=n*.54
    for(let i=0;i<(late?1:2+(n+2)%3);i++){
     const y=.968+i*.071
     C(u,y,0,.208,.064,metal)
     C(u,y+.029,0,.214,.011,late?black:dark)
     if(!late)B(u,y+.036,0,.19,.003,.064,white)
    }
   }
   if(!late)for(const u of [-1,0,1])B(u,.462,0,.66,.32,.45,oak)
  })
  obstacles.push([x-.44,z-1.61,x+.44,z+1.61])
 }
}
// Three illustrative box-office windows, each with a clear opening at tray level.
// Local +Z faces the visitor. Keep every prop within the counter footprint.
function ticketWindow({b,B,C,S,late},number){
 const metal=late?oxide:bronze,wood=late?aged:walnut
 const stock=[s(0xdeb179,3,.8),white,s(0x8caeab,3,.8)][number-1]
 B(0,.579,.541,1.424,.898,.048,wood)
 for(let i=-6;i<=6;i++){
  if(late&&(i+number)%4===0)continue
  B(i*.105,.579,.577,.057,.792,.028,late?dusty:oak)
 }
 for(const y of [.138,1.018])B(0,y,.596,1.445,.036,.033,metal)
 B(0,1.536,.247,1.45,.042,.055,metal)
 for(let i=-3;i<=3;i++){
  if(late&&(i+number)%3===0)continue
  const low=Math.abs(i)<2?1.55:1.14
  B(i*.18,(low+3.4)/2,.247,.023,3.4-low,.023,metal)
 }
 B(0,1.872,.29,.752,.432,.056,dark)
 if(late){
  for(let j=0;j<5;j++)B(.37*sin(j+number),1.149+j*.002,.38+.13*cos(j),.098,.005,.062,dusty,rot(j))
  return
 }
 S(0,1.872,.325,.677,.355,93,undefined,.3)
 B(0,2.25,.278,.306,.294,.068,wood)
 C(0,2.25,.329,.128,.04,metal,rot(0,H))
 S(0,2.25,.352,.28,.167,64+number,undefined,.28)
 // Change tray and ticket booklets.
 B(0,1.151,.35,.392,.018,.43,metal)
 B(0,1.162,.35,.358,.005,.395,dark)
 for(const k of [-1,1])B(k*.19,1.167,.35,.014,.03,.43,metal)
 for(let i=0;i<2;i++){
  b.group(.384,1.142,.404+i*.134,rot(.12-i*.2),()=>{
   B(0,.018,0,.211,.035,.102,white)
   B(0,.037,0,.214,.004,.104,stock)
   B(-.062,.04,0,.003,.002,.102,red)
   for(let j=-1;j<=1;j++)B(.025,.04,j*.022,.116,.002,.004,dark)
  })
 }
 // Perforated admission ticket in the tray. The digits match the row
 // reached from this window, even with texture filtering disabled.
 b.group(.015,1.166,.489,rot(.075),()=>{
  B(0,0,0,.212,.002,.107,stock)
  for(const k of [-1,1])B(0,.0015,k*.046,.203,.001,.003,red)
  for(let j=-3;j<=3;j++)B(-.059,.0015,j*.012,.002,.001,.006,dark)
  for(let j=0;j<3;j++)B(-.018,.0015,.019*j-.02,.051-j*.006,.001,.004,dark)
  B(-.082,.0015,0,.022,.001,.059,red)
  const digits=String(ticketRows[number-1])
  for(let j=0;j<digits.length;j++){
   const u=.058+(j-(digits.length-1)/2)*.038
   const lines={1:'bc',3:'abcdg',6:'acdefg',8:'abcdefg'}[digits[j]]
   for(const [i,ch] of [...'agd'].entries())if(lines.includes(ch))B(u,.0015,(i-1)*.029,.03,.001,.005,red)
   for(const [i,ch] of [...'fbec'].entries())if(lines.includes(ch))B(u+(i%2?1:-1)*.0125,.0015,i<2?-.0145:.0145,.005,.001,.025,red)
  }
 })
 // Clerk's side of the counter.
 B(-.446,1.184,-.113,.366,.084,.31,dark)
 B(-.446,1.285,-.148,.326,.12,.232,mint)
 B(-.446,1.375,-.086,.282,.073,.072,dark)
 for(let i=-1;i<=1;i++)B(-.446+i*.071,1.376,-.047,.049,.044,.006,white)
 C(.04,1.172,.405,.023,.012,bronze)
 C(-.029,1.172,.375,.019,.012,steel)
}
export function palaceRoom(ctx,c,k,Y){
 const {b,B,S,C,L,f,lamps,late,obstacles,lamp,h}=ctx
 const {x,z,t,r,l,w,d,b:end}=c
 const wood=late?dusty:walnut,metal=late?oxide:bronze
 if(k==='cinema')theatre(ctx,c,Y)
 else if(k==='court'||k==='stand')sport(ctx,c,k)
 else if(k==='reading')readingRoom(ctx,c)
 else if(k==='plunge')pool(ctx,c)
 else if(k==='aisle'&&!f){
   // The painted wall faces everyone who enters through the foyer.
   const from=11.85,to=28.55,y=2.12,q=3.34
   B((from+to)/2,y,t+.105,to-from+.12,q+.12,.05,late?dusty:marble)
   for(let i=0;i<2;i++)b.shape('sheet',from+(to-from)*(i+.5)/2,y,t+.136,(to-from)/2,q,.001,art(0,0,i*400/1024,1,400/1024,late?0:.05))
   return false
 }else if(k==='stair'){
    for(const j of [-1,1]){
      B(x+j*10.23,1.673,t+.118,1.467,2.131,.051,wood)
      if(!late)S(x+j*10.23,1.673,t+.153,1.298,1.999,132,undefined,.34)
    }
 }else if(k==='tickets'){
   const u=x-1.055
   obstacles.push([u-.64,t+.467,u+.64,end-.467])
   B(u,.529,z,1.056,1.05,d-1.014,wood)
   B(u,1.096,z,1.28,.091,d-.934,marble)
   B(u+.257,3.541,z,.3,.301,d-.95,wood)
   for(const i of [-1.5,-.5,.5,1.5])B(u+.247,2.278,z+i*1.45,.067,2.296,.067,metal)
   for(let i=-1;i<=1;i++)b.group(u,0,z-i*1.45,rot(H),()=>ticketWindow(ctx,i+2))
   B(l+.178,1.82,z,.124,2.216,3.29,wood)
   S(l+.256,1.82,z,2.936,1.988,132,rot(H))
 }else if(k==='dance'||k==='foyer'){
   if(k==='dance'){
     B(x,h*1.5-.09,t,12.607,h-.17,.228,white)
     for(let j of [-1,1]){
       const u=x+j*10.21
       for(let i=-6;i<=6;i++){
         const v=u+i*.401
         B(v,1.936,t+.141,.351,3.34,.136,late?aged:walnut)
         B(v,3.82,t+.237,.262,3.07,.183,late?aged:bronze)
       }
       for(let i=-1;i<=1;i++){
         const v=u+i*1.66
         B(v,.28,t+.713,1.591,.5,.66,late?aged:walnut)
         b.shape('pad',v,.662,t+.431,1.591,.553,.199,late?faded:fabric)
         b.shape('pad',v,.57,t+.721,1.594,.15,.636,late?faded:fabric)
       }
       obstacles.push([u-2.47,t+.173,u+2.47,t+1.13])
     }
   }
   for(let i=-4;i<=4;i++){
     const u=x+i*pitch
     if(k==='dance'){
       C(u,Y-.79,z,.022,1.58,metal)
       if(!late||i%3===0)b.shape('globe',u,Y-1.635,z,.82,.82,.82,lamp)
       if(!late)lamps.push([u,Y-1.98,z])
       B(u,Y-.381,z,.33,.777,d,white)
       if(late&&i%4===0)birch(b,u,.015,end-.553,5.29+i*.216,441+i)
       if(i%2===0)B(u,.444,end-.52,2.32,.71,.258,late?oxide:marble)
     }else if(i%2===0&&i!==0){
       obstacles.push([u-.19,z-.19,u+.19,z+.19])
       B(u,1.943,z,.363,3.944,.384,marble)
       B(u,.175,z,.482,.35,.482,dark)
     }
   }
 }else if(k==='boxing'){
   for(const j of [-1,1])for(const i of [-1,1]){
     const u=x+j*3.1,v=z+i*3.1
     C(u,.823,v,.087,1.645,metal)
     for(let q=1;q<=3;q++){
       L([u,q*.395,v],[x,q*.395,v],.032,late?oxide:red)
       L([u,q*.395,v],[u,q*.395,z],.032,white)
     }
   }
   B(x,.049,z,6.16,.077,6.16,late?dusty:mint)
   obstacles.push([x-3.17,z-3.17,x+3.17,z+3.17])
   for(let j=0;j<3;j++){
     const u=x-3.78+j*3.78
     L([u,h-.201,t+2],[u,2.43,t+2],.032,metal)
     C(u,1.756,t+2,.241,1.355,late?dusty:fabric)
   }
 }else if(k==='projection')projectionRoom(ctx,c,Y)
 else if(k==='props'||k==='studio'||k==='rehearsal'){
   for(let j=0;j<4;j++){
     const v=t+2+j*(d-4)/3,u=l+1.049
     B(u,.491,v,.607,.974,1.126,wood)
     B(u,1.694,v,.109,1.469,1.311,wood)
     S(u+.062,1.694,v,1.218,1.398,103+j%3,rot(H),.137)
   }
   if(k==='studio'||k==='rehearsal')for(let i=0;i<4;i++){
     const u=r-3.4,v=t+2.093+i*2.62
     B(u,.446,v,1.167,.076,.546,wood)
     B(u,.67,v-.26,1.192,.43,.072,wood)
     for(let j of [-1,1])B(u+j*.525,.211,v,.054,.456,.411,metal)
   }
 }else return false
 return true
}
