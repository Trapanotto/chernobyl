// The model axes follow the rotated envelope of OSM way 357266685.
// The same local coordinates are used for the street, windows and roof.
import {surface as s,lit,tint} from './geometry.js'
import {rng,rot,PI,cos,sin} from './math.js'
import {furnishSquare,wares} from './kiosks.js'
import {wheeled} from './streetlife.js'
const H=PI/2
export const hotel={id:357266685,x:164.24773945,z:-118.04844273,a:-.967566474,w:51.1599522,d:13.5659152,h:3.05}
export function riverPrintView(c){
 const x=c.r-1.74,z=c.z-.86
 return {x,z,yaw:Math.atan2(c.r-.162-x,z-c.z-.701),pitch:.084}
}
export function facesRiverPrint(p,c){
 if(!c||p.x<c.l||p.x>c.r||p.z<c.t||p.z>c.b)return false
 const dx=c.r-.162-p.x,dz=c.z+.701-p.z,d=Math.hypot(dx,dz)
 return d<2.95&&dx*sin(p.yaw)-dz*cos(p.yaw)>.972*d&&Math.abs(p.pitch-.084)<.24
}
export const bedsideView=c=>({x:c.r-3.07,z:c.z+.736,yaw:3.02,pitch:-.982})
export function facesNightstand(p,c){
 if(!c||p.pitch>-.36||p.x<c.l||p.z<c.t||p.z>c.b)return false
 const dx=c.r-2.931-p.x,dz=c.z+1.29-p.z,d=Math.hypot(dx,dz)
 return d<1.55&&dx*sin(p.yaw)-dz*cos(p.yaw)>.87*d
}
export const hotelTVView=c=>({x:c.l+1.025,z:c.z-.384,yaw:-.31,pitch:-.12})
export const diningView=c=>({x:c.x,z:c.b-1.24,yaw:-.07,pitch:-.097})
export const teaView=(c,aspect=1)=>aspect<1
 ?{x:c.x+3.47,z:c.t+2.13,yaw:-.45,pitch:-.335}
 :{x:c.x+2.71,z:c.t+1.493,yaw:0,pitch:-.52}
export function diningAction(p,c){
 if(!c)return
 if(Math.hypot(p.x-c.x,p.z-c.b+1.24)<1.3&&cos(p.yaw)>.75)return 'toTea'
 const dx=c.x+2.71-p.x,dz=c.t+.55-p.z,d=Math.hypot(dx,dz)
 if(d<2.15&&dx*sin(p.yaw)-dz*cos(p.yaw)>.87*d&&p.pitch<-.08)return 'toDining'
}
export const keyView=c=>({x:c.x-.29,z:c.t+3.36,yaw:0,pitch:-.51})
export function facesKey(p,c){
 if(!c||p.pitch>-.26||p.pitch<-.82)return false
 const v=keyView(c)
 return Math.hypot(p.x-v.x,p.z-v.z)<.51&&cos(p.yaw)>.92
}
export const receptionView=c=>({x:c.x-1.97,z:c.t+3.8,yaw:.33,pitch:-.16})
const {w,d,h}=hotel
export function fromHotel(x,z){
 const a=hotel.a
 return [hotel.x+cos(a)*x+sin(a)*z,hotel.z-sin(a)*x+cos(a)*z]
}
export function postcard(x,z,yaw,pitch){
 const [u,v]=fromHotel(x,z)
 return {x:u,z:v,city:true,site:true,yaw:yaw-hotel.a,pitch,y:0}
}
const offwhite=s(0xded9c7,35,.71,.04,.37),grey=s(0xa4a5a2,0,.67,.16,.348)
const travertine=s(0xbeb7a6,23,.771,.071,.268),steel=s(0x555653,2,.4,.47,.59)
const verdigris=s(0x50665f,4,.54,.34,.45),rust=s(0x844d2e,22,.71,.27,.41)
const dark=s(0x252828,9,.49,.12,.31),glass=s(0x445056,36,.21,.52,.41)
const brown=s(0x795134,27,.45,.26,.66)
const brick=s(0x9d9389,37,.65,.12,.25),gold=s(0xba985e,2,.33,.63,.36)
const routes='ГОТЕЛЬ ПОЛІССЯ'
const strokes={
 Г:['000888'],О:['200206286886826020'],Т:['0888','4840'],Е:['88080080','0464'],Л:['00188880'],
 Ь:['08006082836404'],П:['00088880'],І:['4840','2868','2060'],
 С:['8668280602206082'],Я:['0044','808828062484']
}
function lettering(b,late){
 const B=b.box.bind(b),mat=late?rust:s(0x632e22,4,.44,.31,.28)
 for(let k=0;k<routes.length;k++){
   const x=3.16+1.35*k,z=5.52
   B(x,3.956,z,1.356,.064,.093,steel)
   if(k%2===0){
     B(x,3.68,z,.082,.83,.081,steel)
     b.link([x,4.04,z],[x,3.34,z-1.17],.074,steel)
   }
   for(const path of strokes[routes[k]]||[]){
     const point=j=>[x+(Number(path[j])-4)*.108,4.087+Number(path[j+1])*.161,z+.088]
     for(let j=2;j<path.length;j+=2)b.link(point(j-2),point(j),.164,mat,.144)
   }
 }
}
export function rooftop(b,late,obstacles=null){
 const B=b.box.bind(b),frame=late?rust:steel
 function solid(x,y,z,u,v,l,m){
   B(x,y,z,u,v,l,m)
   if(obstacles)obstacles.push([x-u/2,z-l/2,x+u/2,z+l/2])
 }
 for(const k of [-1,1]){
   B(0,.523,k*(d/2-.102),w,1.046,.204,offwhite)
   B(0,1.059,k*(d/2-.102),w,.057,.29,frame)
   B(k*(w/2-.102),.523,0,.204,1.046,d,offwhite)
   B(k*(w/2-.102),1.059,0,.29,.057,d,frame)
 }
 // Stair head, maintenance shed, canopy and open viewing bays.
 solid(-16,1.367,-1.817,6.71,2.73,8.9,offwhite)
 B(-16,2.79,-1.817,7.11,.181,9.16,grey)
 B(-15.165,1.18,2.674,1.05,2.36,.109,frame)
 for(let i=0;i<9;i++)B(-15.165,1.58+i*.045,2.742,.761,.018,.049,dark)
 B(.17,3.145,0,8.15,.25,6.43,grey)
 for(let k of [-1,1])for(let j of [-1,1])solid(k*3.78,1.52,j*2.87,.306,3.04,.314,offwhite)
 B(10.52,3.165,0,21.21,.334,d+.13,offwhite)
 B(23.16,3.414,0,5.32,.321,d+.13,offwhite,rot(0,0,.102))
 for(const x of [.16,6.68,12.94,18.74,25.32]){
   for(const k of [-1,1]){
     const high=x>22?3.71:3.14
     solid(x,high/2,k*(d/2-.23),.394,high,.458,offwhite)
     if(x<18)for(let j=1;j<=4;j++){
        const u=x+j*1.475
        solid(u,2.04,k*(d/2-.272),.087,1.97,.082,frame)
        if(!late&&obstacles)b.shape('pane',u-.711,2.043,k*(d/2-.246),1.42,1.969,.001,s(0x889093,33),rot(k<0?0:PI))
        if(!obstacles&&k<0)B(u-.71,2.043,k*(d/2-.286),1.39,1.94,.041,late&&j===3?dark:glass)
     }
   }
 }
 for(const k of [-1,1])B(9.54,2.522,k*(d/2-.26),18.761,.081,.117,frame)
 B(25.36,2.11,0,.256,2.21,1.4,offwhite)
 for(let i=0;i<4;i++){
   const x=-11+i*2.4
   solid(x,.456,-4.47,.59,.92,.526,frame)
   B(x,1.01,-4.47,.72,.18,.671,steel)
 }
 B(11.11,5.567,0,.064,4.671,.061,frame)
 for(let i=0;i<9;i++)B(11.11,6.18+i*.2,0,2.119-i*.132,.034,.038,frame)
 lettering(b,late)
}
export function hotelExterior(b,late){
 const B=b.box.bind(b),S=b.sign.bind(b),random=rng(357266),metal=late?rust:steel
 b.group(hotel.x,0,hotel.z,rot(hotel.a),()=>{
   const thick=.211,bay=w/16,shut=s(0x1b2024,3,.1,.12,5),veil=s(0x8f9189,28,.7,.02,.5),seam=s(0x77736a,0,.95,0,.6),stain=s(late?0x8f887a:0xbab3a2,0,.95,0,.8),drape=[0x9a7a62,0x8f856a,0x7d6058,0x6f7a68,0xa89c84,0x6c7680].map(c=>s(c,28,.85,0,.7))
   B(0,h*3,0,w-.46,h*6-.04,d-.71,dark)
   for(const k of [-1,1]){
     B(k*(w/2-.117),h*3.5,0,.23,h*7,d,offwhite)
     B(k*w/2,h*3.5,0,.157,h*7,1.29,grey)
     for(const j of [-1,1])B(k*(w/2+.14),h*3.5,j*.724,.141,h*7,.176,metal)
     b.group(0,0,k*d/2,rot(k===1?0:PI),()=>{
       for(let j=0;j<16;j++){
         const u=bay*(j-7.5)
         const service=k===1?(j===2||j===3):(j===12||j===13)
         const finish=tint(offwhite,.962+.042*random())
         B(u,h*.5,-.125,bay+.001,h,.25,service?finish:glass)
         B(u-bay*.5,h*.5,.063,.234,h,.324,offwhite)
         B(u,h*6.5,-.081,bay,h,.17,finish)
         if(j%2===0)B(u,6*h+1,.037,.157,.599,.074,dark)
         if(service){
           B(u,3.5*h,.07,bay,5*h,.494,finish)
           if(j%2===0)for(let f=1;f<=5;f++)B(u-.375,(f+.5)*h,.334,.654,1.61,.067,glass)
           continue
         }
         for(let f=1;f<=5;f++){
           const y=f*h
           B(u,y+.387,-.086,bay,.774,thick,finish)
           B(u,y+2.791,-.086,bay,.518,thick,finish)
           for(const i of [-1,1]){
             B(u+i*(bay/2-.236),y+1.653,-.086,.472,1.76,thick,finish)
             B(u+i*1.104,y+1.653,-.164,.065,1.76,.085,metal)
             {
               // Dark rooms behind clear panes, half drawn net curtains, and empty frames in 2019.
               const v=random(),open=late&&v<.62,q=(v*7.31)%1
               B(u+i*.522,y+1.653,open?-.33:-.235,1.034,1.76,.048,open?dark:shut)
               if(!late&&v<.55)B(u+i*(.522+.14*v),y+1.653,-.206,.42+v*.7,1.72,.006,veil)
               // Curtains in the colour of the room, now and then a lamp, a flower pot or an open vent.
               if(!late&&q<.72){const m=drape[(v*41|0)%drape.length];for(let e=0;e<4;e++)B(u+i*(1.0-e*.085),y+1.653,-.2+.014*(e%2),.086,1.72,.02,e%2?m:tint(m,.8))}
               if(!late&&q>.9)b.shape('globe',u+i*.5,y+2.22,-.2,.24,.24,.05,lit(0xffd9a0,1.6))
               if(!late&&q>.55&&q<.68){b.cyl(u+i*.35,y+.9,.0,.07,.14,s(0x9a4b30,3,.7,.02,.4));b.shape('globe',u+i*.35,y+1.05,0,.26,.24,.2,s(0x47703a,38,.8,0,.5))}
               if(!late&&q>.8&&q<.9)B(u+i*.8,y+2.3,.02,.5,.42,.03,metal,rot(.5*i))
               if(late&&q<.3)for(let e=0;e<3;e++)B(u+i*(.95-e*.16),y+1.9-.1*e,-.2,.12,1.1+.2*e,.012,tint(veil,.6),rot(0,0,.06*(e-1)))
             }
           }
           // Deep reveals, a drip edge with streaks below it and the joints between the cast panels.
           B(u,y+.722,.06,2.42,.028,.16,metal);B(u,y+2.548,.03,2.36,.05,.12,grey)
           for(const i of [-1,1])B(u+i*1.17,y+1.653,.035,.05,1.8,.1,grey)
           B(u,y+.012,.023,bay,.022,.012,seam)
           {const g=random();if(g<.75)B(u+(g-.4)*2.6,y+.42,.0215,.05+.12*g,.5+.3*g,.003,stain);if(g>.4)B(u-(g-.7)*3,y+.36,.0215,.04+.09*g,.62,.003,stain)}
           B(u,y+1.653,-.165,.081,1.76,.14,metal)
           B(u,y+2.063,-.159,2.207,.067,.085,metal)
           B(u,y+.769,.039,2.362,.079,.222,grey)
         }
       }
       B(0,3.07,.094,w,.127,.46,grey)
       B(0,18.31,.069,w,.083,.31,grey)
       B(0,21.281,.061,w,.107,.212,metal)
     })
   }
   // Blind gables: panel joints, stains, plinth and apron, fire ladder, lightning conductor, a service door with its lamp.
   for(const f of [-1,1])b.group(f*w/2,0,0,rot(f*H),()=>{const v=.03,top=21.2,tar=s(0x4c4943,6,.9,.02,.3),slab=s(0x6d6c68,6,.8,.05,.2)
    for(let i=1;i<=7;i++){B(0,i*h-.05,v,d,.03,.012,seam);for(let u=-d/2+1.2;u<d/2-.4;u+=3.1){const g=random();if(g<.4)B(u,i*h-.4-.3*g,v+.002,.06+.3*g,.7+g,.003,stain);if(g>.72)B(u+1.2,i*h-.05,v+.004,1.6,.12,.006,tar)}}
    for(let u=-d/2+3;u<d/2-1;u+=3){B(u,top/2,v,.03,top-.4,.012,seam);if(random()<.4)B(u,3+random()*14,v+.004,.13,2+random()*2,.006,tar)}
    B(0,.4,.06,d,.8,.12,grey);B(0,.83,.1,d,.05,.2,grey);B(0,-.02,.8,d+1,.1,1.5,slab)
    const L=d/2-1.3;for(const k of [-.23,.23])B(L+k,12.2,.3,.045,19,.045,metal);for(let y=3;y<21.6;y+=.32)b.cyl(L,y,.3,.013,.46,metal,rot(0,0,H));for(let y=5;y<21.4;y+=1.3)b.shape('hoop',L,y,.62,.72,.05,.72,metal);for(const k of [-.33,0,.33])B(L+k,13.3,.95-Math.abs(k)*.4,.03,16.6,.012,metal);for(let y=3.5;y<21;y+=3)for(const k of [-.23,.23])B(L+k,y,.16,.04,.04,.3,metal)
    b.cyl(-d/2+.5,10.8,.1,.011,21.4,metal);for(let y=1;y<21;y+=1.6)B(-d/2+.5,y,.06,.06,.03,.1,metal)
    b.cyl(-d/2+1,10.6,.2,.065,20.6,metal);for(let y=1.6;y<21;y+=3.05)b.cyl(-d/2+1,y,.2,.08,.06,brown)
    B(-1.6,1.12,.1,1.3,2.3,.16,brown);B(-1.6,1.1,.19,1.08,2.1,.04,metal);B(-1.6,2.5,.6,1.8,.1,1.1,grey);b.shape('globe',-1.6,2.72,.16,.2,.26,.2,late?grey:lit(0xffe3b0,1.4));B(-1.6,.06,.8,1.7,.14,1.3,grey)
    B(1.2,1.5,.14,.8,1.1,.24,metal);b.cyl(1.05,.5,.14,.03,1,brown);b.cyl(1.35,6,.08,.02,8,brown)
    B(d/4,3.6,.1,.9,.6,.1,brown);for(let i=0;i<6;i++)B(d/4,3.36+i*.095,.17,.84,.02,.06,metal,rot(0,.6))})
   b.group(-10.78,0,d/2,rot(),()=>{
      B(0,2.81,1.73,9.01,.284,3.87,offwhite)
      for(const k of [-1,1]){
        B(k*4.02,1.33,3.12,.305,2.66,.344,offwhite)
        B(k*.544,1.196,.127,1.07,2.4,.194,brown)
        B(k*.54,1.398,.246,.893,1.683,.067,glass)
        B(k*.136,1.056,.32,.061,.539,.084,gold)
      }
      S(0,2.801,3.674,1.079,.263,95,undefined,late?0:.38)
   })
   // Match the local flight in homes.js at the transition to the roof.
   for(const k of [-1,1]){
     B(0,7*h-.117,k*(d/4+.296),w,.23,d/2-.592,grey)
     B(k*(w/4+1.085),7*h-.117,0,w/2-2.17,.23,1.184,grey)
     B(0,6.5*h,k*.662,4.38,h,.123,offwhite)
     b.link([-2.17,6*h+.916,k*.561],[2.17,h*7+.916,k*.561],.064,metal)
   }
   for(let j=0;j<17;j++){
     const x=-2.17+4.34*(j+.5)/17,level=h*(6+(j+1)/17)
     B(x,level-.106,0,.262,.212,1.144,grey)
     for(const k of [-1,1])B(x,level+.426,k*.556,.045,.915,.049,metal)
   }
   b.group(0,7*h,0,rot(),()=>rooftop(b,late))
 })
}

const beds=[]
for(let i=0;i<5;i++)for(const u of [-8,17,54]){
 const z=71+i*21.5
 beds.push([u,z])
}
export function plazaBlock(x,z,late=false){
 const X=x-hotel.x,Z=z-hotel.z,a=hotel.a
 const u=X*cos(a)-Z*sin(a),v=X*sin(a)+Z*cos(a)
 if(u< -24||u>73||v<51||v>177)return false
 if(!late&&wares.some(([,i,j,,p,q])=>Math.abs(i-u)<p+.25&&Math.abs(j-v)<q+.25))return true
 return beds.some(([i,j])=>Math.abs(i-u)<1.822&&Math.abs(j-v)<4.38||
   Math.hypot(i+2.2-u,j+.21-v)<.38||Math.hypot(i+3.4-u,j-4.24-v)<1.292)
}
function poplar(b,u,v,height,late,random){
 const seed=random()*97
 b.tree(height<7?'young':'poplar',u,0,v,height,{seed,autumn:late?.12+.55*random():0,full:late?.85:.4,tint:late?[.9,.79,.86]:[.88,1.12,.82]})
}
export function square(b,late,view=false){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),random=rng(7546)
 const lamp=lit(0xfdf3c9,late?.008:2.2),metal=late?rust:verdigris
 // Window sightlines, street furniture, square and arcade use a common grid.
 b.group(hotel.x,0,hotel.z,rot(hotel.a),()=>{
   B(34,-.014,128.88,78,.113,135.74,brick)
   for(let i=0;i<7;i++){
     const v=66.7+i*16.6
     B(-4.65,.035,v,39,.026,15.72,brick)
     B(-4.65,.037,v+7.81,39,.026,.3,s(0x6f6d68,0,.86,.05,.6))
   }
   for(const [u,v] of beds){
     B(u,.108,v,3.24,.186,8.31,grey)
     B(u,.333,v,2.98,.34,8.07,s(0x566234,25,.981,.09,.86))
     for(const j of [-1,1]){
       B(u+j*1.553,.321,v,.115,.287,8.22,offwhite)
       B(u,.32,v+j*4.057,3.21,.288,.113,offwhite)
     }
     // Terraced concrete bowls and frosted street lamps.
     C(u+3.4,.19,v+4.24,.689,.28,grey)
     for(let k=0;k<5;k++)C(u+3.4,.31+k*.051,v+4.24,.72+k*.109,.062,offwhite)
     C(u+3.4,.571,v+4.24,1.09,.038,travertine)
     // Thirty years on, seedlings have taken over the bowls.
     if(late){C(u+3.4,.6,v+4.24,1.02,.03,s(0x4d4a33,28,.95,0,.8));for(let i=0;i<5;i++){const a=i*2.4;b.tree('shrub',u+3.4+.55*cos(a),.56,v+4.24+.55*sin(a),.28+.3*random(),{seed:i*7+u,autumn:.25+.5*random(),full:.6})}}
     for(let i=0;i<(late?0:24);i++){
       const a=i*2.4,r=.93*Math.sqrt(random())
       const x=u+3.4+r*cos(a),z=v+4.24+r*sin(a)
       S(x,.769,z,.477,.49,96+i%4,rot(a))
       if(!late&&i%3)b.shape('spray',x,.806+random()*.067,z,.26,.14,.27,s(i%4?0xae3021:0xe6b14c,38,.81,.015,.55),rot(a))
     }
     const x=u+2.2,z=v-.21
     C(x,2.412,z,.068,4.73,metal)
     C(x,.577,z,.11,1.04,metal)
     C(x,.211,z,.17,.29,grey)
     C(x,4.8,z,.243,.131,metal)
     if(!late||random()<.25)b.shape('globe',x,5.082,z,.71,.71,.71,lamp)
     if(late){
       for(let i=0;i<5;i++)b.tree('shrub',u+random()*2.4-1.2,.44,v+random()*7-3.5,.7+random()*1.5,{seed:i+u,autumn:.4,full:.7})
       poplar(b,u,v,9+random()*12,true,random)
     }else for(let j=0;j<4;j++)for(let k=0;k<8;k++){
       b.shape('spray',u+j*.743-1.115,.523,v+k-3.51,.973,.438,1.24,s((j+k)%3?0x445425:0x696e3f,38,.8,.036,.55),rot(k))
     }
   }
   for(let i=9;i<18;i++){
     const u=i<9?-19.67:66.177,v=82+i%9*10.95
     poplar(b,u,v,(late?13:5)+random()*(late?10:3.94),late,random)
   }
   if(!late)furnishSquare(b,wheeled())
   // Ground of the square: strips between the fields, gullies, covers, spills, chalk drawings, small litter.
   {const own=rng(1905),at=()=>[own()*80-22,own()*118+66],free=(u,v,r)=>!beds.some(([p,q])=>Math.abs(u-p)<1.9+r&&Math.abs(v-q)<4.4+r||Math.hypot(u-p-3.4,v-q-4.24)<1.3+r),strip=s(late?0x77756d:0x86817a,0,.85,.03,.6),iron=s(0x3b3a38,late?4:2,.6,.6,1),pit=s(0x141414,3,.9,0,1),Y=.052
    for(let v=66;v<194;v+=15.6)B(24,Y-.006,v,96,.014,.42,strip);for(let u=-18;u<73;u+=15.1)B(u,Y-.007,130,.42,.014,132,strip)
    for(let i=0;i<34;i++){const [u,v]=at();if(!free(u,v,.6))continue;if(i%3){B(u,Y+.002,v,.62,.012,.42,iron);for(let k=0;k<7;k++)B(u-.24+k*.08,Y+.006,v,.035,.008,.32,pit)}else{C(u,Y,v,.43,.014,strip);C(u,Y+.005,v,.35,.016,iron);for(let k=0;k<6;k++)B(u,Y+.0138,v-.25+k*.1,.03+.6*Math.sqrt(.12-(k*.1-.25)**2),.003,.025,pit)}}
    for(let i=0;i<150;i++){const [u,v]=at(),r=.25+own()**2*1.5;if(free(u,v,r*.4))b.shape('spill'+i%3,u,Y+.001+own()*.002,v,r,1,r*(.6+.5*own()),s([0x45413a,0x524c40,0x3b3935][i%3],3,.62+.3*own(),.02,.6),rot(own()*6))}
    for(let i=0;i<(late?900:420);i++){const [u,v]=at(),q=late?.05+own()*.1:.02+own()*.045;b.shape(i%3?'spill'+i%3:'box',u,Y+.006,v,q,i%3?1:.004,q*(.5+own()*.6),s(late?[0x7d5b2c,0x5d4a28,0x8c7433][i%3]:[0xd8d2c0,0x7b7347,0xa99b72][i%3],3,.9,0,1),rot(own()*6,(own()-.5)*.2))}
    if(!late){
     // Hopscotch, a sun, a house and a flower by the children of the square.
     const chalk=[0xe9e6dc,0xdba9a4,0xa9c3d6,0xe0d08f].map(c=>s(c,3,.95,0,1)),line=(p,q,m)=>{const du=q[0]-p[0],dv=q[1]-p[1],l=Math.hypot(du,dv);B((p[0]+q[0])/2,Y+.009,(p[1]+q[1])/2,l,.002,.035,m,rot(-Math.atan2(dv,du)))},poly=(c,m)=>c.forEach((p,i)=>i&&line(c[i-1],p,m)),round=(u,v,r,m,n=14)=>poly(Array.from({length:n+1},(_,i)=>[u+r*cos(i*Math.PI*2/n),v+r*sin(i*Math.PI*2/n)]),m)
     for(const [u,v,k] of [[12.5,104,0],[43,143,2]]){let q=v;for(const n of [1,1,2,1,2,1]){for(let i=0;i<n;i++){const l=u-n*.25+i*.5;poly([[l,q],[l+.5,q],[l+.5,q+.5],[l,q+.5],[l,q]],chalk[k])}q+=.5}round(u,q+.32,.36,chalk[(k+1)%4])}
     for(const [u,v] of [[14.6,106],[40.7,141.5]]){round(u,v,.3,chalk[3]);for(let i=0;i<9;i++){const a=i*.698;line([u+.38*cos(a),v+.38*sin(a)],[u+.6*cos(a),v+.6*sin(a)],chalk[3])}poly([[u+1,v+.6],[u+1,v-.1],[u+1.4,v-.5],[u+1.8,v-.1],[u+1.8,v+.6],[u+1,v+.6]],chalk[0]);poly([[u+1.3,v+.6],[u+1.3,v+.25],[u+1.5,v+.25],[u+1.5,v+.6]],chalk[1]);line([u+2.4,v+.6],[u+2.4,v-.1],chalk[2]);for(let i=0;i<5;i++)round(u+2.4+.17*cos(i*1.257),v-.2+.17*sin(i*1.257),.1,chalk[1],7)}
    }}
   // Flags for the first of May are already up. Decoration assumed.
   for(const [i,[u,v]] of beds.entries())for(const f of [i%2?1:-1]){const x=u-.4,z=v+f*2.9,m=s([0xb3201c,0xa81d1a][i%2],28,.72,0,.5)
    C(x,3.6,z,.034,7,metal);C(x,.7,z,.06,.6,metal);b.shape('globe',x,7.13,z,.1,.1,.1,late?metal:s(0xc79f45,3,.3,.8,1))
    if(!late)b.shape('flag'+(i+(f>0?1:0))%3,x+.03,6.35,z,1.9-.16*(i%3),1.05,1.2-.5*(i%2),m,rot(.5+.23*Math.sin(i*2.3)+f*.06))}
   if(late)for(let j=0;j<190;j++){
     const x=random()*83-18,z=random()*110+68
     const len=random()*1.8+.25
     B(x,.079,z,len,.014,.023,dark,rot(j))
   }
   // Raised roof of the low annex adjoining the curved arcade.
   B(13.46,4.34,41.2,16.55,.306,8.09,offwhite)
   B(13.46,2.14,45.29,16.56,4.31,.18,travertine)
   for(let i=0;i<5;i++){
     const x=6.93+i*3.22
     B(x,2.217,45.471,2.97,2.746,.226,glass)
     B(x,2.562,45.61,2.981,.089,.147,metal)
     B(x,1.65,45.609,.076,2.981,.129,metal)
   }
   if(view){
     B(13.45,2.064,25.87,16.19,4.144,38,offwhite)
     B(-28.7,3.964,121.21,5.43,.362,56.429,offwhite)
     for(let i=0;i<10;i++)B(-26.3,1.94,94.2+5.99*i,.42,3.866,.422,offwhite)
     S(-25.56,13.06,120.91,44,5.51,92,rot(H),late?.046:.34)
   }
 })
}
