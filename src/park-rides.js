import {surface as s,tint} from './geometry.js'
import {PI,TAU,sin,cos,rot,rng} from './math.js'
import {birch} from './palace-exterior.js'
import {wheel,cabin,boat,swing,trees,track} from './park.js'
import {autodrom} from './dodgems.js'

const H=PI/2,axis=rot(0,H)
const red=s(0x983e2e,43,.485,.38),stays=s(0x503c32,43,.55,.41)
const ivory=s(0xe1d6b4,43,.47,.29),nickel=s(0xb09773,43,.31,.63)
const lemon=s(0xffcb19,43,.36,.124),slab=s(0x9f9786,23,.89,.06,.21)
const sides=[-1,1]
function ferris(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),M=b.shape.bind(b)
 const rand=rng(146),plank=s(late?0x72634b:0xa3794a,27,.73,.05)
 const cable=late?stays:nickel,bar=late?stays:red
 const {hub,radius,count}=wheel
 // Paired flanges, spoke lugs, crossing ties and the outer connecting pins
 C(0,hub,0,.261,4.41,stays,axis)
 for(const side of sides){
   const z=side*1.175
   for(const [offset,r,d,paint] of [[.08,.663,.226,bar],[.238,.578,.108,stays],[.514,.436,.49,bar],[.839,.379,.17,stays],[.969,.247,.09,red]])C(0,hub,z+offset*side,r,d,paint,axis)
   for(let i=0;i<count;i++){
     const a=i*TAU/count,t=TAU/count
     const p=(r,theta=0,dz=0)=>[r*sin(a+theta),hub-r*cos(a+theta),z+dz*side]
     L(p(.43),p(radius),.071,bar)
     L(p(.6,-t*1.55),p(radius),.031,stays)
     L(p(radius),p(radius,t),.051,bar)
     L(p(10.88),p(radius,t),.024,cable)
     L(p(3.67),p(3.67,t),.104,red,.16)
     L(p(4.078),p(4.078,t),.079,bar,.143)
     L(p(3.67),p(4.078,t),.051,bar)
     L(p(3.64),p(4.13),.087,red,.38)
     L(p(.44,0,1.05),p(4.1),.044,stays)
     C(...p(.516,0,.299),.048,.058,nickel,axis,'twig')
     for(const r of [3.87,11.59]){
       C(...p(r,0,.191),.119,.144,stays,axis)
       C(...p(r,0,.279),.086,.048,ivory,axis)
     }
     if(side>0){
       L(p(3.85),p(3.85,0,-2.35),.101,stays)
       L(p(3.85),p(3.85,t,-2.35),.037,stays)
       L(p(radius),p(radius,0,-2.35),.088,red)
     }
   }
   for(const foot of sides){
     const x=4.81*foot,z0=side*3.27
     B(x,.423,z0,1.37,.837,1.38,slab)
     B(x,.876,z0,1.16,.124,1.09,bar)
     const leg=(d,t=0)=>[x*(1-d)+t,.91+(hub-.91)*d,z0-side*1.497*d]
     L(leg(0),leg(1),.542,bar,.417)
     for(const edge of sides){
       L(leg(0,.25*edge),leg(1,.25*edge),.062,red,.529)
       for(const j of sides)C(x+edge*.466,.959,z0+j*.423,.056,.094,nickel,rot(),'twig')
     }
     for(let i=0;i<=5;i++)L(leg(i*.197),leg(i*.197+.009),.685,stays,.583)
     if(foot<0){
       for(const t of [.48,.951])L(leg(.002,t),leg(.935,t),.054,bar)
       for(let i=0;i<42;i++)L(leg(i*.022+.012,.48),leg(i*.022+.012,.951),.039,cable)
     }
   }
   L([-3.31,5.13,side*2.79],[3.31,5.13,side*2.79],.15,bar,.156)
   B(-4.29,1.28,side*3.48,1.09,.714,.79,red)
 }
 for(let i=0;i<count;i++){
   const [x,y]=cabin(i),gold=tint(lemon,late?.884+.174*rand():1)
   b.group(x,y,0,rot(),()=>{
     if(!late||i!==0)M('cabShade',0,-.018,0,1.945,.546,1.945,gold)
     M('hoop',0,-.247,0,1.806,.024,1.806,bar)
     M('hoop',0,-.934,0,1.774,.026,1.774,bar)
     C(0,0,0,.075,1.94,stays,axis)
     C(0,-1.888,0,.761,.072,gold)
     C(0,-1.825,0,.758,.052,plank)
     for(const side of sides){
       M('cabSkirt',0,-1.547,0,1.864,.71,1.864,gold,rot(side<0?PI:0))
       const v=side*.762
       L([0,-1.829,v],[0,-.122,side*.911],.036,cable)
       L([0,-.122,side*.911],[0,0,side*.803],.038,cable)
       L([-.736,-.21,side*.455],[.736,-.21,side*.455],.022,bar)
       for(const j of sides){
         const t=side*.244
         L([j*.518,-1.818,t],[j*.751,-.935,t],.032,bar)
         L([j*.339,-1.497,side*.755],[j*.339,-.937,side*.819],.026,bar)
         L([j*.354,-1.163,side*.801],[j*.354,-.964,side*.801],.036,cable)
         L([j*.296,-1.804,t],[j*.296,-1.437,t],.033,stays)
       }
       M('pillow',side*.446,-1.422,0,.486,.069,.816,gold)
       M('pillow',side*.666,-1.194,0,.065,.521,.767,late?ivory:gold,rot(0,0,-side*.172))
       L([-.346,-1.113,side*.805],[.346,-1.113,side*.805],.024,bar)
     }
   })
 }
 // Boarded landing, projecting steps, handrails and the lower arc of the wheel
 for(let i=-5;i<=5;i++){
   B(i,.563,0,.084,.13,9.13,bar)
   for(const side of sides)C(i,.294,side*4.29,.079,.592,bar)
 }
 for(let i=0;i<58;i++){
   const z=i*.157-4.474
   for(const k of [-1,0,1]){
     if(late&&k&&i%19===4)continue
     B(k*3.67,.649,z,3.659,.05,.148,tint(plank,.81+.32*rand()),rot(0,late?rand()*.085:0))
   }
 }
 for(let i=0;i<6;i++)B(0,.139+.1003*i,6.148-.297*i,3.1,.065,.296,plank)
 for(const j of sides){
   for(const [v,y] of [[6.18,1.08],[4.49,1.62],[1.64,1.62]])C(j*1.55,y-.47,v,.032,.972,red)
   for(const h of [0,-.44]){
     L([j*1.55,1.08+h,6.18],[j*1.55,1.62+h,4.49],.045,red)
     L([j*1.55,1.62+h,4.49],[j*1.55,1.62+h,1.64],.045,red)
   }
   for(const side of sides){
     const a=j>0?1.55:0
     for(let k=0;k<=4;k++)C(side*(a+(5.46-a)*k/4),1.159,4.49*j,.026,.97,red)
     for(const h of [1.61,1.21])L([side*a,h,4.49*j],[side*5.46,h,4.49*j],.039,red)
     for(let k=0;k<10;k++){
       const x=side*(1.53+1.195*k)
       C(x,.54,j*1.74,.031,1.056,bar)
       if(k)for(const h of [.38,1.059])L([x,h,j*1.74],[x-side*1.195,h,j*1.74],.042,bar)
     }
   }
 }
 b.sign(2.61,1.365,4.521,1.091,.407,95)
}

function chamomile(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const wood=s(late?0x594332:0xa55c34,27,.68,.06)
 C(0,2.17,0,.266,3.31,red)
 C(0,3.572,0,.781,1.113,red)
 C(0,2.97,0,.652,.228,stays)
 for(let i=-38;i<=38;i++){
   const x=i*.18,w=2*Math.sqrt(swing.r**2-x*x)
   if(!late||i%13!==5)B(x,.855,0,.172,.067,w,tint(wood,.92+.13*cos(i*13)))
 }
 for(let i=0;i<8;i++)b.group(0,0,0,rot(i*PI/4),()=>{
   for(const u of sides){
     C(u*1.16,.419,6.52,.063,.815,red)
     L([0,.79,4],[1.64*u,.785,6.72],.105,stays)
     L([1.16*u,.719,6.61],[1.16*u,.024,8.56],.104,red,.092)
     C(u*1.201,1.43,2.88,.031,1.104,red)
     B(u*.607,1.37,2.88,1.195,.619,.037,late?stays:ivory)
     for(const y of [3.26,3.798]){
       L([0,y,0],[1.637*u,y+1.064,4.51],.083,red)
       L([1.637*u,y+1.064,4.51],[.908*u,y+1.398,5.611],.064,red)
     }
     for(let j=0;j<5;j++)L([.328*j*u,3.261+j*.213,.902*j],[.328*(j+1)*u,4.011+j*.213,.902*(j+1)],.048,red)
   }
   for(let j=0;j<6;j++)if(!late||j!==2)B(0,.811-j*.139,7.091+j*.267,2.31,.053,.254,wood)
   for(const h of [1.94,4.641,5.14])B(0,h,h<2?2.88:5.61,h<2?2.396:1.953,.061,.061,red)
   b.group(0,4.66,5.61,rot(0,late?.059*sin(i*17):0),()=>{
     for(const u of sides){
       for(const z of sides){
         L([u*.729,0,0],[u*.729,-2.83,z*.591],.039,red)
         L([u*.729,-2.83,0],[u*.729,-2.83,z*.597],.044,red)
         L([u*.729,-2.51,z*.074],[u*.729,-2.51,z*.533],.035,red)
         L([u*.729,-2.83,z*.591],[u*.729,-2.51,z*.533],.042,red)
       }
       for(let j=0;j<5;j++){
         if(!late||(i+j)%6)B(0,-2.81,u*(.108+j*.108),1.481,.044,.093,wood)
         B(0,-2.709+.094*j,u*.059,1.466,.078,.046,wood)
       }
     }
   })
 })
}
function boats(b,late){
 const B=b.box.bind(b),L=b.link.bind(b),C=b.cyl.bind(b)
 for(let i=-3;i<=3;i++){
   const x=i*boat.w/6
   for(const side of sides){
     L([x,.14,side*2.817],[x,5.141,side*.071],.119,red)
     B(x,.206,side*2.8,.186,.38,.248,slab)
   }
   if(i===3)continue
   b.group(x+boat.w/12,0,0,rot(),()=>{
     B(0,5.119,0,2.366,.143,.132,red)
     for(let j=0;j<6;j++){
       const a=TAU*j/6
       b.shape('hoop',sin(a)*.337,5.758+cos(a)*.337,0,.602,.069,.602,red,axis)
     }
     C(0,5.758,0,.235,.087,lemon,axis)
     for(const v of sides){
       B(0,.235,v*2.795,2.353,.319,.106,slab)
       for(const u of sides)L([u*.159,5.068,0],[u*.617,1.061,v*1.309],.046,red)
     }
     b.group(0,late&&i%2?.626:1.117,0,rot(0,late?.154*sin(i*3.77):0,late?.129*cos(i*1.37):0),()=>{
       B(0,-.264,0,1.125,.079,2.708,stays)
       for(const side of sides){
         b.shape('pillow',0,.068,side*1.434,1.253,.734,.931,lemon,rot(0,-side*.614))
         for(const u of sides){
           L([u*.62,-.246,0],[u*.62,-.246,side*1.39],.056,red)
           L([u*.62,-.246,side*1.39],[u*.62,.401,side*1.936],.047,red)
           L([u*.481,.108,side*.866],[u*.481,.69,side*1.121],.046,red)
         }
         B(0,.064,side*.916,.995,.089,.548,red)
         B(0,.393,side*1.202,.879,.633,.067,red,rot(0,side*.337))
         B(0,.412,side*.562,1.164,.065,.069,nickel)
       }
     })
   })
 }
}
export function amusementPark(b,late){
 for(const [m,render] of [[wheel,ferris],[boat,boats],[swing,chamomile]]){
   b.group(m.x,0,m.z,rot(m.a),()=>render(b,late))
 }
 autodrom(b,late)
 const rand=rng(887)
 for(const [x,z,h,i] of trees){
   if(late)birch(b,x,-.06,z,h,i)
   else b.tree('young',x,-.06,z,h*.323,{seed:i,full:.85})
   if(!late)continue
   // Young growth & taller saplings underneath the broad canopy.
   for(let j=0;j<4;j++){
     const x1=x+rand()*4-2,z1=z+rand()*4-2,up=.497+rand()**2*3.375
     if(up>.8)b.tree(up>2.4?'young':'shrub',x1,-.04,z1,up,{seed:i+j,autumn:rand()*.8,full:.7})
   }
 }
 if(late){
   const litter=[0x785128,0xc3a259,0x9d772d,0x403220].map(c=>s(c,27,.92,.043))
   for(let i=0;i<258;i++){
     const x=-47+rand()*60,z=-279+rand()*103
     for(let j=0;j<10;j++){
       const w=.038+rand()*.108
       b.shape('litter',x+rand()*3,.069+rand()*.006,z+rand()*3,w*.671,.011,w,litter[j%4],rot(rand()*TAU,.12))
     }
   }
 }
 for(const m of [wheel,boat,swing,track])b.group(m.x,0,m.z,rot(m.a),()=>{
   for(let i=0;i<(late?118:21);i++){
     const a=TAU*rand(),r=1+rand()**2*1.75
     const x=sin(a)*r*(m===wheel?13:m===track?6:8),z=cos(a)*r*(m===track?13:9)
     if(!late&&z>0||m===wheel&&Math.abs(x)<3&&z>0)continue
     const h=.106+rand()**3*(late?.827:.177)
     if(!late)for(let j=0;j<3;j++)b.sign(x,.05+h*.462,z,h*1.98,h,96+(i+j)%4,rot(a+1.04*j))
   }
 })
}
