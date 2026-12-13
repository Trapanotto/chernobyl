// The model axes follow the rotated envelope of OSM way 357266685.
// The same local coordinates are used for the street, windows and roof.
import {surface as s,lit,tint} from './geometry.js'
import {rng,rot,PI,cos,sin} from './math.js'
const H=PI/2
export const hotel={id:357266685,x:164.24773945,z:-118.04844273,a:-.967566474,w:51.1599522,d:13.5659152,h:3.05}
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
const brick=s(0xa26d5b,37,.65,.12,.25),gold=s(0xba985e,2,.33,.63,.36)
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
   const thick=.211,bay=w/16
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
             B(u+i*.522,y+1.653,-.235,1.034,1.76,.048,late&&random()<.48?dark:glass)
           }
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
export function plazaBlock(x,z){
 const X=x-hotel.x,Z=z-hotel.z,a=hotel.a
 const u=X*cos(a)-Z*sin(a),v=X*sin(a)+Z*cos(a)
 if(u< -24||u>73||v<51||v>177)return false
 return beds.some(([i,j])=>Math.abs(i-u)<1.822&&Math.abs(j-v)<4.38||
   Math.hypot(i+2.2-u,j+.21-v)<.38||Math.hypot(i+3.4-u,j-4.24-v)<1.292)
}
function poplar(b,u,v,height,late,random){
 const bark=s(0x62584a,27,.89,.07,.94)
 const L=b.link.bind(b),S=b.sign.bind(b)
 const width=height*(.157+random()*.073)
 const tilt=(random()-.5)*height*.071
 L([u,0,v],[u+tilt,height*.86,v],.023*height,bark,0,'trunk')
 for(let k=0;k<21;k++){
   const phase=k*2.4+random()*.48
   const up=(k+.28)/21,y=(.21+.72*up)*height
   const r=(.32+.26*random())*width*(1.-up*.602)
   const x=u+tilt*up+r*cos(phase),z=v+r*sin(phase)
   L([u+tilt*up,y-height*.156,v],[x,y,z],.047+.019*(1-up),bark,0,'twig')
   const size=(.714+random()*.48)*width*(1.-up*.39)
   S(x,y,z,size,1.37*size,28+(k%4),rot(phase+.13,.18*random()))
   S(x,y,z,size*.93,1.31*size,28+((k+1)%4),rot(phase+PI+.1,-.16))
   if(k%3===0||late){
     L([x,y,z],[x+.176,y+.637,z-.17],.026,bark,0,'twig')
     const leaf=s(late?(k%3?0x677333:0x98904c):(k%2?0x577238:0x778540),38,.83,.024,.52)
     b.shape('spray',x,y,z,size*.784,size*1.04,size*.818,leaf,rot(phase*.772))
   }
 }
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
     B(-4.65,.047,v+7.81,39,.029,.106,grey)
   }
   for(const [u,v] of beds){
     B(u,.108,v,3.24,.186,8.31,grey)
     B(u,.333,v,2.98,.34,8.07,late?travertine:s(0x566234,25,.981,.09,.86))
     for(const j of [-1,1]){
       B(u+j*1.553,.321,v,.115,.287,8.22,offwhite)
       B(u,.32,v+j*4.057,3.21,.288,.113,offwhite)
     }
     // Terraced concrete bowls and frosted street lamps.
     C(u+3.4,.19,v+4.24,.689,.28,grey)
     for(let k=0;k<5;k++)C(u+3.4,.31+k*.051,v+4.24,.72+k*.109,.062,offwhite)
     C(u+3.4,.571,v+4.24,1.09,.038,travertine)
     for(let i=0;i<(late?15:24);i++){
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
       for(let i=0;i<27;i++){
         const q=.421+random()*1.265
         S(u+random()*3-1.5,.447+q*.42,v+random()*8-4,q*1.4,q,96+i%4,rot(i))
       }
       poplar(b,u,v,9+random()*12,true,random)
     }else for(let j=0;j<4;j++)for(let k=0;k<8;k++){
       b.shape('spray',u+j*.743-1.115,.523,v+k-3.51,.973,.438,1.24,s((j+k)%3?0x445425:0x696e3f,38,.8,.036,.55),rot(k))
     }
   }
   for(let i=9;i<18;i++){
     const u=i<9?-19.67:66.177,v=82+i%9*10.95
     poplar(b,u,v,(late?13:5)+random()*(late?10:3.94),late,random)
   }
   if(late)for(let j=0;j<190;j++){
     const x=random()*83-18,z=random()*110+68
     const len=random()*1.8+.25
     B(x,.079,z,len,.014,.023,dark,rot(j))
     for(let i=0;i<4;i++){
       const t=(random()-.5)*len,h=.157+random()*.42
       S(x+t*cos(j),.065+h*.44,z-t*sin(j),h*1.78,h,96+i,rot(i*.96))
     }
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
