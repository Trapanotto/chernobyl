import {surface as s,tint} from './geometry.js'
import {PI,cos,sin,rot,rng} from './math.js'
import {canopy,track,cars} from './park.js'
const H=PI/2,sides=[-1,1]
const enamel=(c,shine=.332,metal=.18)=>s(c,43,shine,metal)
const yellow=enamel(0xffca36),red=enamel(0xb53527),lime=enamel(0xacd343)
const strut=enamel(0x963526,.46,.39),cream=enamel(0xe6dbbc,.49,.2)
const nickel=enamel(0xc2b9a6,.251,.67),steel=enamel(0x5a4339,.55,.5)
const rubber=s(0x25272b,2,.74,.016,.51),tyre=s(0x222127,2,.61,.061,.51)
const leather=s(0x11716e,42,.498,.053),oxblood=s(0x883726,42,.558,.061)
const lamp=s(0xdde4df,9,.258,.29,.73),tail=s(0x922114,9,.29,.21,.73)
function car(b,{paint,i},late){
 const B=b.box.bind(b),C=b.cyl.bind(b),M=b.shape.bind(b),L=b.link.bind(b)
 const body=[yellow,red,lime][paint],seat=paint===2?oxblood:leather
 const axle=rot(0,H)
 M('tyre',0,.128,0,1.23,.211,1.94,rubber)
 M('trim',0,.118,0,1.234,.017,1.944,tyre)
 M('trim',0,.154,0,1.234,.014,1.944,tyre)
 M('coach',0,.426,0,1.081,.469,1.72,body)
 M('trim',0,.279,0,1.037,.036,1.663,nickel)
 M('trim',0,.394,0,1.081,.027,1.727,paint===1?yellow:red)
 M('trim',0,.507,0,1.079,.017,1.723,nickel)
 M('trim',0,.614,0,.969,.026,1.521,seat)
 M('pillow',0,.414,.281,.857,.118,.591,seat)
 M('seatBack',0,.63,.467,1.018,.421,1.189,body)
 M('seatBack',0,.638,.435,.928,.439,1.066,seat)
 M('seatBack',0,.842,.436,.954,.023,1.084,nickel)
 M('bonnet',0,.641,-.499,1.107,.359,.876,yellow)
 M('pillow',0,.59,-.798,.894,.245,.162,body)
 M('pillow',0,.591,.769,.782,.236,.124,body)
 M('pillow',0,.646,-.084,.877,.236,.096,tyre)
 C(.161,.685,-.028,.057,.019,nickel,axle)
 C(.161,.685,-.017,.047,.011,tyre,axle)
 B(.164,.692,-.009,.003,.041,.005,cream,rot(0,0,.61))
 for(let j=0;j<9;j++){
   const a=(j-4)*.483
   B(.161+.037*sin(a),.685+.037*cos(a),-.009,.002,.009,.003,cream,rot(0,0,-a))
 }
 for(const x of [.278,.347]){
   C(x,.682,-.034,.019,.023,nickel,axle)
   C(x,.682,-.016,.012,.024,red,axle)
 }
 M('trim',0,.566,-.443,1.067,.031,.805,nickel)
 B(0,.585,-.851,.792,.21,.035,nickel)
 B(0,.587,-.874,.765,.174,.019,steel)
 B(0,.604,.817,.646,.149,.053,nickel)
 for(let j=-5;j<=5;j++)for(const y of [.552,.622]){
   B(j*.023,y,-.887,.009,.048,.013,rubber)
   B(j*.017,y,.849,.008,.04,.011,rubber)
 }
 for(const u of sides){
   L([u*.19,.733,-.744],[u*.266,.788,-.239],.014,nickel)
   L([u*.244,.76,-.508],[u*.189,.721,-.748],.014,cream)
   for(let k=0;k<2;k++){
     const x=u*(.198+k*.135)
     C(x,.581,-.886,.069,.029,nickel,axle)
     C(x,.581,-.904,.056,.018,rubber,axle)
     if(!late||(i*5+u*3+k)%7!==0){
       C(x,.581,-.916,.051,.017,lamp,axle)
       C(x,.581,-.927,.037,.012,lamp,axle)
       C(x,.581,-.934,.024,.009,lamp,axle)
     }
     B(u*(.174+k*.105),.602,.847,.105,.091,.023,tyre)
     B(u*(.174+k*.105),.602,.861,.086,.078,.015,k?tail:lamp)
   }
   M('pillow',u*.49,.573,.295,.041,.072,.245,nickel,rot(.16*u))
   B(u*.191,.371,-.307,.106,.194,.121,rubber,rot(.45,.49))
 }
 L([-.115,.379,-.117],[-.115,.767,.091],.049,steel)
 C(-.115,.774,.092,.038,.071,tyre,rot(0,.783))
 if(!late||i%5!==3)b.group(-.115,.801,.106,rot(0,.87),()=>{
   M('wheelRim',0,0,0,.353,.033,.353,tyre)
   C(0,.018,0,.037,.053,steel)
   C(0,.05,0,.023,.013,red)
   for(let k=0;k<3;k++)L([0,0,0],[.17*sin(k*2.094),0,.17*cos(k*2.094)],.021,nickel)
 })
 B(0,.743,.71,.144,.153,.123,body)
 C(0,.768,.743,.056,.133,steel)
 const bend=late?.42*sin(12.78*i+1):0
 const top=late&&i%4===0?1.481:3.676
 L([0,.793,.743],[bend*.33,1.321,.806],.029,strut)
 L([bend*.33,1.321,.806],[bend,top,.777],.023,strut)
 if(top>3)L([bend-.159,top,.777],[bend+.159,top,.777],.036,nickel)
}
function rafters(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const roof=enamel(0x9d4935,.53,.33)
 for(let i=-3;i<=3;i++){
   const z=i*4.09
   for(const side of sides){
     const x=side*4.96
     B(x,2.123,z,.143,4.159,.162,strut)
     for(const v of sides){
       L([x+v*.161,.224,z],[x+v*.399,4.096,z],.061,cream,.063)
       L([x,.19,z+v*.068],[x,4.096,z+v*.491],.058,strut,.058)
     }
     B(x,.26,z,.533,.48,.457,steel)
     B(x,2.062,z,.288,3.702,.201,cream)
     L([x,3.074,z],[x-side*1.344,4.117,z],.064,strut)
     for(let j=0;j<6;j++){
       const a=side*j*.856,t=a+side*.856
       L([a,5.215-j*.137,z],[t,4.146,z],.053,strut,.054)
       L([a,4.118,z],[a,5.215-j*.137,z],.052,strut,.052)
     }
     L([0,5.215,z],[side*5.272,4.368,z],.106,strut,.098)
     if(i<3)for(const offset of [1.657,3.376,5.223]){
       B(side*offset,5.181-offset*.16,z+2.045,.078,.088,4.091,strut)
       if(!late)B(side*(offset-.823),5.388-offset*.16,z+2.045,1.794,.073,4.087,roof,rot(0,0,-side*.159))
     }
     if(i<3){
       L([x,4.112,z],[x,4.112,z+4.09],.119,strut,.121)
       L([x,4.102,z],[0,4.093,z+4.09],.031,steel)
       for(let k=0;k<10;k++){
         const t=z+k*.409
         L([x,4.106,t],[x,4.377,t+.204],.034,strut)
         L([x,4.377,t+.204],[x,4.106,t+.409],.034,strut)
       }
     }
     if(!late||i%2){
       C(x*.661,4.037,z,.096,.169,strut)
       C(x*.661,3.961,z,.194,.063,strut)
       b.shape('globe',x*.661,3.932,z,.158,.124,.158,lamp)
     }
   }
   B(0,4.118,z,10.51,.111,.126,strut)
 }
 B(0,5.208,0,.181,.139,25.251,strut)
 for(let j=-15;j<=15;j++){
   if(!late||j%4===3)B(j*.311,3.887,0,.012,.013,24.54,steel)
 }
 if(!late)for(let j=-39;j<=39;j++)B(0,3.882,j*.314,9.774,.013,.013,steel)
 for(const side of sides){
   B(5.424*side,4.474,0,.091,.827,4.309,cream)
   b.sign(5.474*side,4.474,0,4.115,.695,85,rot(H*side))
   for(const z of [-1.77,1.77])L([4.961*side,4.109,z],[5.459*side,4.491,z],.081,strut)
 }
}
export function autodrom(b,late){
 b.group(canopy.x,0,canopy.z,rot(canopy.a),()=>rafters(b,late))
 b.group(track.x,0,track.z,rot(track.a),()=>{
   const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
   B(0,.013,0,12.441,.084,27.36,s(0x717069,45,.76,.07))
   B(0,.118,0,track.w,.136,track.d,s(0x948b7f,44,.379,.412))
   function fence(a,d){
     const count=Math.ceil(d/1.24)
     for(let j=0;j<=count;j++)C(a+j*d/count,.628,0,.046,.907,strut)
     for(const y of [.509,1.082])L([a,y,0],[a+d,y,0],.049,cream)
     B(a+d/2,.284,0,d,.216,.126,steel)
     B(a+d/2,.365,0,d,.038,.143,nickel)
   }
   for(const u of sides){
     b.group(u*4.35,0,0,rot(H),()=>{fence(-12.075,10.825);fence(1.25,10.825)})
     b.group(0,0,u*12.075,rot(),()=>{
       if(u<0)fence(-4.35,8.7)
       else {fence(-4.35,3.15);fence(1.2,3.15)}
     })
   }
   for(const c of cars)b.group(c.x,.186,c.z,rot(c.a),()=>car(b,c,late))
   if(!late)return
   const rand=rng(428)
   const leaves=[0xb68642,0xc88e38,0xb59939,0xf2c64a,0x94623b].map(c=>s(c,27,.88,.03))
   for(let i=0;i<207;i++){
     const x=4.247*(rand()**.5)*(i%2?1:-1),z=22.65*rand()-11.25
     for(let k=0;k<8;k++){
       const w=.054+.063*rand()
       b.shape('litter',x+rand()-.5,.194+rand()*.009,z+rand()-.5,w*.72,.012,w,leaves[k%5],rot(rand()*PI,rand()*.227,.132))
     }
     if(i%3===1&&Math.abs(x)>2.5)for(let j=0;j<3;j++)b.sign(x,.353,z,.7,.435,96+(i+j)%4,rot(j*1.053+i))
   }
 })
}
