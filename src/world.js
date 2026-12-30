import {controlY,shift,floors,wings} from './levels.js'
import {fitter} from './fittings.js'
import {controlRoom} from './control-room.js'
import {appendLevels} from './rooms.js'
import {dimensions} from './survey.js'
import {Batch,surface as s,tint,lit} from './geometry.js'
import {hallRuin,shield} from './ruin.js'
import {rng,rot,PI,TAU,sin,cos,mul,add} from './math.js'
const H=PI/2,up=rot(0,-H),side=rot(H),flip=rot(PI),right=rot(-H)
const sunGlass=s(0xffedd1,18,.26,.07,.45)
const metal=s(0x8a9390,3,.38,.68,.4),iron=s(0x434b4c,3,.48,.5,.5),black=s(0x202525,3,.56,.3,.5),chrome=s(0xc3c9c5,3,.3,.78,.4)
const dullRed=s(0x7d3a2e,3,.52,.3,.45),dullGold=s(0x9c7f3c,3,.5,.3,.5)
const ochre=s(0xcf9238,3,.46,.14,.4),gold=s(0xdba937,3,.44,.12,.4),red=s(0xa83527,3,.46,.12,.4)
const white=s(0xdad6bf,3,.56,.08,.68),green=s(0x477c73,3,.54,.12,.6),navy=s(0x2e5458,3,.46,.3,.4)
const conc=s(0x928e82,0,.78,.03,.26),dark=s(0x373b39,0,.8,.04,.23),glass=s(0x263d43,9,.17,.6,.45),rubber=s(0x171b1b,1,.77,.05,1)
const steel=s(0x737977,1,.294,.61,.39),deck=s(0x697576,9,.36,.54,.5),rock=s(0x655f54,5,.92,.06,.37),rust=s(0x7d432b,4,.74,.47,.38)
const paint=s(0xd5c493,3,.5,.03,.5),line=s(0xf0ad32,3,.51,.04,.7)
const shifted=(c,t)=>tint(c,.78+t*.37)
export const doors=[
 {x:0,z:22,y:0,a:0,sign:12},{x:3,z:38,y:controlY,a:-H,sign:9},
 {x:0,z:46,y:controlY,a:0,sign:63},{x:-3,z:38,y:controlY,a:H,sign:37},
 ...floors.filter(f=>f.h!==35.5&&f.h!==10).map(f=>({x:0,y:f.y,z:f.north?23:29,a:0,sign:f.id})),
 ...wings.map(w=>({x:w.x,y:controlY,z:46.42,a:0,sign:w.unit+43}))
]
export function doorLeaves(open,epoch,include){
 const b=new Batch(),B=b.box.bind(b),C=b.cyl.bind(b)
 doors.forEach(({x,z,a,sign,y},i)=>{
  if(include&&!include(i))return
  b.group(x,y,z,rot(a),()=>{
   for(const k of [-1,1])b.group(k*1.36,0,0,rot(-k*(open[i]||0)*H),()=>{
    B(-k*.68,1.61,0,1.35,3.22,.14,epoch===2?rust:navy)
    for(const f of [-1,1]){
     B(-k*.7,1.62,.074*f,1.15,2.97,.025,epoch===2?iron:green)
     for(let j=0;j<3;j++)B(-k*.7,.3+j*.3,.094*f,1.03,.054,.04,navy)
     B(-k*.69,2.28,.093*f,.74,.61,.08,iron)
     B(-k*.69,2.28,.137*f,.63,.49,.02,glass)
     for(let j=-1;j<=1;j++)B(-k*.69+j*.17,2.28,.152*f,.022,.51,.02,iron)
     b.sign(-k*.69,1.67,.099*f,.76,.36,k===1?sign:13,f<0?flip:undefined)
     C(-k*1.15,1.2,.19*f,.036,.45,chrome)
     for(const t of [1,1.4])C(-k*1.15,t,.13*f,.03,.14,chrome,up)
    }
   })
  })
 })
 return b
}
export function buildWorld(epoch,packed=false){
 const parts=worldInParts(epoch,packed)
 for(;;){
  const step=parts.next()
  if(step.done)return step.value
 }
}

// Stop only between complete groups so their coordinate frames stay local.
export function* worldInParts(epoch,packed=false){
 // Reserve the large sets per date, including the denser intact control room.
 const capacity=packed?{box:epoch===0?35840:epoch===1?27136:24576,pipe:epoch===0?9728:11776,sheet:4864,tube:2048,panelButton:1536}:null
 const b=new Batch(capacity),B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),S=b.sign.bind(b),G=b.group.bind(b),W=b.wire.bind(b)
 const rnd=rng(2804),rand=(a,d)=>a+rnd()*(d-a),pick=list=>list[Math.floor(rnd()*list.length)]
 const late=epoch===2,broken=epoch!==0
 const teal=late?s(0x5d7367,7,.87,.06,.25):s(0x60918a,3,.61,.07,.27)
 const wall=late?s(0x918879,7,.86,.01,.3):s(0xd1cebb,0,.68,.02,.21)
 const orange=late?rust:ochre
 const light=(power,warm=false,on=true)=>!on||late?iron:broken?iron:lit(warm?0xffc279:0xd5f2ff,power)
 const barriers=[]
 const fit=fitter(b,epoch,rng(77120))
 let inWing=false
 function block(x,z,w,d){
   if(inWing)z+=shift
   barriers.push([x-w/2,z-d/2,x+w/2,z+d/2,inWing?controlY:0])
 }
 function rail(x,y,z,x2,z2,m=orange,h=1.05){
   const len=Math.hypot(x-x2,z-z2),n=Math.ceil(len/1.75)
   for(let j=0;j<=n;j++) C(x+(x2-x)*j/n,y+h/2,z+(z2-z)*j/n,.033,h,m)
   for(let q of [.48,h])L([x,y+q,z],[x2,y+q,z2],q===h?.076:.052,m)
   L([x,y+.08,z],[x2,y+.08,z2],.12,iron,.12)
 }
 function girder(x,y,z,len,h,w,m,axis=0){
   G(x,y,z,rot(axis),()=>{
    B(0,0,0,len,h,.16*w,m)
    for(const k of [-1,1]) B(0,k*h*.47,0,len,.065*h,w,m)
   })
 }
 function cabinet(x,z,ang,count=1,cables=0){
   // Inside the reactor hall the blast crushed and toppled the switchgear.
   if(broken&&z<21&&z>-57){G(x,0,z,rot(ang),()=>{for(let j=0;j<count;j++){const u=Math.abs(Math.sin(j*12.9898+x*78.233+z)*43758.5453)%1,fell=u<.34;G((j-(count-1)/2)*.94+(u-.5)*.3,fell?.42:u*-.12,fell?.55+u:-.4,rot((u-.5)*(fell?1.6:.5),fell?1.38:(u-.6)*.24,(u*7%1-.5)*(fell?.3:.22)),()=>fit.cabinet('e',0))
    for(let i=0;i<7;i++){const q=rand(.08,.5);b.shape(i%2?'torn'+i%3:'bit'+i%4,(j-(count-1)/2)*.94+rand(-.6,.6),.05+rand(0,.12),rand(.1,1.6),q*1.5,q*.5,q,i%2?rust:iron,rot(rnd()*6,rand(-.4,.4)))}
    if(u>.5)for(let i=0;i<4;i++){const L=rand(.5,1.5);b.shape('bent'+i%3,(j-(count-1)/2)*.94+rand(-.3,.3),1.9+L*.25,-.35,L*.35,L,L*.35,black,rot(rnd()*6,rand(-.7,.7),rand(-.7,.7)))}}});return}
   G(x,0,z,rot(ang),()=>{for(let j=0;j<count;j++)G((j-(count-1)/2)*.94,0,-.4,rot(),()=>fit.cabinet('e',cables))})
   block(x,z,Math.abs(ang)===H?.94:.94*count,Math.abs(ang)===H?.94*count:.94)
 }
 function portal(x,z,a,id){
   G(x,0,z,rot(a),()=>{
    for(const f of [-1,1]){
     B(f*1.45,1.7,0,.18,3.4,1.05,iron)
     B(0,3.47,f*.44,3.06,.22,.22,iron)
     B(0,3.96,f*.54,1.5,.6,.09,black)
     S(0,3.96,f*.594,1.44,.54,id,f===1?undefined:flip,late?0:.26)
     B(f*1.77,1.44,f*.51,.22,.32,.14,black)
     C(f*1.77,1.51,f*.61,.059,.06,light(5,true),up)
     B(0,4.38,f*.6,1.56,.07,.15,light(6,true))
     B(0,.012,f*.76,3.3,.021,.12,line)
    }
   })
 }
 function lamp(x,y,z,warm=false,on=true){
   C(x,y+.41,z,.04,.83,black)
   C(x,y+.05,z,.18,.27,iron)
   C(x,y-.1,z,.35,.14,iron)
   C(x,y-.18,z,.29,.06,light(16,warm,on))
 }
 function strip(x,y,z,a=0,warm=false,on=true){
   G(x,y,z,rot(a),()=>{
    B(0,0,0,2.28,.15,.37,iron)
    for(const f of [-1,1])C(0,-.108,.082*f,.04,2.16,light(8,warm,on),rot(0,0,H))
    for(const f of [-1,1])B(f*1.11,-.08,0,.065,.17,.35,white)
   })
 }
 function ladder(x,y,z,h,a=0){
   G(x,y,z,rot(a),()=>{
    for(const f of [-1,1])B(f*.33,h/2,0,.05,h,.084,orange)
    for(let j=.24;j<h;j+=.335)C(0,j,0,.022,.66,metal,rot(0,0,H))
   })
 }
 function valve(x,y,z,r){
   C(x,y,z,r,.05,red,up,'ring')
   for(let j=0;j<3;j++)B(x,y,z,.036,r*1.91,.032,red,rot(0,0,j*PI/3))
   C(x,y,z-.14,.052,.39,metal,up)
 }
 function beamWall(x,z,a,len,hole){
   G(x,0,z,rot(a),()=>{
    if(hole){
     for(const f of [-1,1])B(f*(len/4+.68),2.45,0,len/2-1.36,4.9,.9,teal)
     B(0,4.14,0,2.72,1.52,.9,teal)
    }else B(0,2.45,0,len,4.9,.9,teal)
    if(!broken)B(0,19.95,0,len,30.1,.9,wall)
    else{
     // Upper wall panels are blown out around the shaft. The frame stays.
     B(0,11.9,0,len,14,.9,wall)
     const count=Math.round(len/2.85),W=len/count
     for(let i=0;i<count;i++){
      const u=(i+.5)*W-len/2,away=Math.hypot(x+u*cos(a),z-u*sin(a)-1)
      for(let j=0;j<5;j++){
       const y=20.52+j*3.24,gone=1.25-away*.036+j*.05
       if(rnd()<gone){
        if(rnd()<.3)b.shape('slab'+(i+j)%5,u,y-.9,rand(-.2,.35),W*rand(.5,.95),rand(1,2.2),.32,wall,rot(rand(-.12,.12),rand(-.3,.3),rand(-.35,.35)))
        for(let k=0;k<2;k++){const l=rand(.6,1.8);b.shape('rebar'+(i+k)%4,u+rand(-1.2,1.2),y-1.4,.2,l,l,l,rust,rot(rnd()*6,rand(-.7,.7),rand(-.7,.7)))}
       }else B(u,y,0,W-.02,3.22,.9-.2*(j%2?rnd():0),wall)
      }
     }
    }
    if(!hole)B(0,.24,.462,len,.46,.065,navy)
    if(hole) for(const f of [-1,1])B(f*(len/4+.7),.24,.5,len/2-1.4,.46,.09,navy)
    for(let y of [4.91,11.8,18.1,22.5,26.2,31.9]) B(0,y,.51,len,.145,.19,y===4.91?white:conc)
    const n=Math.round(len/5.7),step=len/n
    for(let i=0;i<n;i++){
     const dx=(i+.5)*step-len/2
     if(!hole||Math.abs(dx)>1.8){
      B(dx,17.5,.59,.65,35,.68,conc)
      B(dx,2.46,.93,.7,4.92,.15,green)
      for(let k of [5.27,11.9,17.6])B(dx,k,.87,.77,.49,1.15,conc)
      for(let k of [-1,1])C(dx+k*.38,9.1,.94,.046,18.2,iron)
     }
     const shift=dx+step*.5
     if(i===n-1)continue
     for(let j=0;j<4;j++)B(shift,6.56+j*3.1,.456,step,.036,.01,dark)
     B(shift,15.3,.47,step-1.27,3.1,.13,iron)
     for(let j=0;j<7;j++){
      const w=(step-1.49)/7
      const pane=broken?glass:shifted(navy,rnd())
      B(shift+w*(j-3),15.3,.56,w-.046,2.89,.051,!broken&&x< -12?sunGlass:pane)
      if(!broken&&x< -12){
        B(shift+w*(j-3),21.72,.565,w-.046,4.74,.071,sunGlass)
        if(j===0)for(let k of [-1,1])B(shift+k*2.154,21.72,.631,.104,4.89,.147,iron)
      }
     }
     for(let k of [-1,1])B(shift,15.3+k*.63,.64,step-1.26,.04,.13,iron)
     if(!broken&&x< -12)for(let y of [19.35,20.53,21.72,22.91,24.09])B(shift,y,.64,step-1.26,.066,.13,iron)
     if(i%2===0)S(shift,10.1,.47,step-1.35,1.03,8)
     for(const y of broken?[5.5,12.25]:[5.5,12.25,18.45,26.2]){
       B(shift,y,.74,1.76,.42,.49,iron)
       B(shift,y-.083,1.01,1.54,.16,.14,light(9,y<6&&i%2===0,i%4!==2||y<9))
       B(shift,y+.16,1.02,1.88,.072,.26,metal)
     }
     if(!hole||Math.abs(shift)>4)G(0,0,.36,rot(),()=>fit.dress(dx+.42,dx+step-.42,4.7,'p',[],()=>{},true))
     W([dx,6,1.08],[dx+step,6,1.08],rand(.18,.78),.035,black)
    }
    for(let j=0;j<5;j++)L([-len/2,7+j*.27,1.06],[len/2,7+j*.27,1.06],j===2?.24:.126,[iron,metal,chrome,navy,red][j])
    for(let j=0;j<len;j+=2.65)B(-len/2+j,7.5,1.08,.091,1.46,.42,iron)
    // Cable tray and drooping service bundles along the upper wall.
    for(let dx=-len/2+1;dx<len/2-2;dx+=4.2){
      B(dx,13.23,.97,.08,.42,.96,metal)
      for(let k=0;k<3;k++)W([dx,13.36-.14*k,1.08],[dx+4.2,13.36-.14*k,1.08],.09+.072*k,.053,black,5)
    }
    if(!broken)for(let y of [21.4,24.7,28.2,31.5]){
      B(0,y,.462,len,.07,.024,iron)
      for(let j=-len/2+1;j<len/2;j+=2)B(j,y+.74,.468,.034,3.3,.034,metal)
    }
    B(0,17.98,1.25,len,.37,1.73,iron)
    rail(-len/2,18.18,2.02,len/2,2.02,metal)
   })
 }
 // NUREG-1250 §2.1.3, inner clear size approximately 24 × 80 × 35 m.
 const {width,length,clear}=dimensions.centralHall
 B(0,-.22,22-length*.5,width,.4,length,steel)
 for(let x=-11;x<=11;x+=2)for(let z=-57;z<22;z+=2){
   if(x*x+(z-1)**2<33)continue
   B(x,-.021,z,1.991,.044,1.991,shifted(broken?dark:steel,rnd()))
 }
 for(let f of [-1,1]){
   for(let dx of [8.85,10.51]){
    B(f*dx,.023,-18,.12,.024,79,dx>10?paint:line)
    B(f*(dx+.16),.023,-18,.033,.025,79,paint)
   }
   for(const z of [-9,11])B(f*4.4,.018,z,8.8,.03,.11,line)
   beamWall(f*12.45,-18,-f*H,80,false)
 }
 beamWall(0,-58.45,0,24,false)
 beamWall(0,22.45,PI,24,true)
 portal(0,22,0,12)
 b.hallDoor(-3.55,21.71,PI,100)
 // Large painted bay identification
 for(const [x,z,a] of [[6,-57.92,0],[-6,21.93,PI],[10.97,-14.3,-H]]){
   G(x,0,z,rot(a),()=>{
    B(0,10.8,.018,5.28,5.45,.06,wall)
    S(0,10.55,.067,3.95,3.38,0)
    S(0,8.81,.069,4.86,1.26,5)
   })
 }
 for(const f of [-1,1]){
   G(f*11.25,0,f>0?-18:0,rot(-f*H),()=>{
    for(let j=0;j<4;j++){
     const x=-13+j*1.85
     C(x,8.7,.6,.48,17.4,j===0?navy:metal)
     for(let y=.36;y<17;y+=2.13){
      C(x,y,.6,.515,.092,iron)
      C(x,y+.096,.6,.505,.05,chrome)
     }
     for(let y of [2.6,5.7,13.9])C(x,y,.6,.49,.23,j%2?red:orange)
     valve(x,1.44,1.36,.35)
     C(x,2.24,1.17,.166,.24,iron,up)
     S(x,2.24,1.301,.613,.314,35)
     for(let f of [-1,1]) C(x+f*.347,2.18,1.09,.031,4.31,chrome)
     for(let y of [3.23,9.31,12.85])S(x,y,1.093,.54,.29,11)
    }
    ladder(1.32,0,.56,18.9)
    for(let i=0;i<9;i++){
     const dx=3+i*.42
     C(dx,9.05,.57,.13,17.6,i%4?chrome:navy)
     for(let y of [1,4,8,12,16])C(dx,y,.57,.163,.15,iron)
    }
   })
   // Stair landing on east side is kept clear.
   block(f*10.64,(f>0?-18:0)-10.25*f,2,7.6)
   block(f*10.64,(f>0?-18:0)+4.6*f,1.32,4.2)
 }
 yield
 // Lower observation booths
 function booth(x,y,z,a){
   G(x,y,z,rot(a),()=>{
    B(0,0,0,8.1,3.32,1.32,green)
    for(const h of [-1,1])B(0,h*1.7,0,8.6,.19,1.74,iron)
    for(let i=0;i<7;i++){
     let u=(i-3)*1.11
     B(u,.21,.682,1.1,1.47,.16,black)
     B(u,.21,.773,.99,1.32,.032,glass)
     B(u,.74,.792,.91,.042,.013,light(.7,i%4===0))
     B(u,.54,.804,1.03,.054,.053,metal)
    }
    for(const k of [-1,1])S(k*2.6,-1,.68,1.76,.44,8)
    S(0,-1,.68,1.22,.48,12)
    for(let i of [-1,1]){
      L([3.14*i,-1.71,.72],[3.14*i,-2.99,-.58],.13,navy,.21)
      C(3.22*i,-.85,.76,.098,.26,light(3.9,true))
    }
    strip(0,1.57,1.02,0,true)
   })
 }
 booth(11.2,10,-2,-H);booth(-11.2,10.1,-3,H);booth(0,2.7,-57.23,0)
 block(0,-57,8.4,1.5)
 cabinet(-7,-56.23,0,5);cabinet(7,-56.23,0,5);cabinet(-10.75,1.7,H,5)
 cabinet(6,20.7,PI,6);cabinet(-7.3,20.7,PI,5)
 yield
 // Storage bays at the long end and a clear walking lane down the centre.
 for(const f of [-1,1]){
  for(let j=0;j<4;j++){
   const x=5.38*f,z=-29.6-j*6.23
   B(x,.14,z,5.24,.29,5.86,iron)
   // Dark recessed spent-fuel cooling pool water visible down the central inspection slot.
   B(x,.27,z,.42,.03,5.4,s(0x143542,15,.14,.55,.4))
   if(!broken)B(x,.25,z,.28,.02,5.2,lit(0x2d8fb8,.85))
   for(let k=-5;k<=5;k++){
    if(k===0)continue
    const heave=broken&&j<2?rot(0,(k%2?.14:-.1),(j===0?.18:.08)*f):rot()
    B(x+k*.459,.31+(broken&&j<2?(k%2?.04:-.02):0),z,.446,.061,5.61,shifted(steel,rnd()),heave)
    for(let t of [-1,1]){
     B(x+k*.459,.343,z+t*2.54,.19,.012,.046,black)
     if(Math.abs(k)<=4)C(x+k*.459,.37,z+t*1.4,.055,.09,chrome)
    }
   }
   rail(x-2.48*f,.36,z-2.82,x-2.48*f,z+2.82)
   block(x,z,5.3,5.95)
  }
  // Vertical spent-fuel transfer cask (контейнер КТ) on bay j===3, f===1.
  if(f===1){
   const cx=5.38,cz=-29.6-3*6.23
   C(cx,2.35,cz,.62,3.9,late?rust:orange)
   for(let ry=.8;ry<=3.8;ry+=.45)C(cx,ry,cz,.7,.08,late?rust:iron)
   C(cx,4.35,cz,.66,.18,iron)
   for(const sx of [-1,1])C(cx+sx*.72,3.6,cz,.12,.22,steel,rot(0,0,H))
   S(cx,2.4,cz+.66,.52,.52,2)
  }
  // Upper wall cantilever beam suspending the fresh fuel assemblies.
  B(f*10.85,16.85,-45.4,1.3,.26,14.2,iron)
  for(let i=0;i<22;i++){
   const z=-52+i*.63
   const tilt=broken&&i>15?rot(0,.05*(i-15),f*.04*(i-15)):rot()
   G(f*10.31,8.48,z,tilt,()=>{
    C(0,0,0,.16,16.46,i%5?chrome:orange)
    for(let y of [-7.48,-.48,6.52])C(0,y,0,.213,.21,navy)
    B(f*.28,8.3,0,.56,.14,.16,iron)
   })
  }
  block(f*10.31,-45.4,1.17,14.32)
  girder(f*10.23,24.42,-18,80,.87,1.02,iron,H)
 }
 yield
 // Roof blocks and 6 m deep steel trusses.
 const wreckRng=rng(260486)
 for(let j=0;j<20;j++){
   const z=-56+j*4
   const blastZone=broken&&z>-38&&z<15
   for(let k=0;k<6;k++){
    const x=-10+k*4
    if(broken&&(x*x+(z-1)**2<rand(90,180)||(blastZone&&Math.abs(x)<10&&wreckRng()<.82)))continue
    B(x,clear+.22,z,3.98,.44,3.97,shifted(dark,rnd()))
    for(let t of [-1,1])B(x+t*1.66,34.73,z,.18,.55,3.98,conc)
   }
   if(broken&&z>-34&&z<14){
    // Broken truss stubs hanging along the walls at the edge of the open roof.
    for(const f of [-1,1])if(wreckRng()<.72){
     const len=2.4+wreckRng()*4.8,tilt=(wreckRng()*.5+.28)*f
     G(f*(12-len*.45),30.6-wreckRng()*2.2,z,rot(0,wreckRng()*.12-.06,tilt),()=>{
      girder(0,0,0,len,.42,.48,late?rust:iron)
      for(let s0=-len*.35;s0<len*.35;s0+=1.4)B(s0,-1.1,0,.12,2.2,.12,late?rust:metal,rot(0,0,.4*f))
     })
    }
    if(wreckRng()<.42){
     const side=wreckRng()<.5?-1:1
     B(side*(9.4+wreckRng()*1.2),33.2,z,3.6,.34,3.4,shifted(dark,wreckRng()),rot(wreckRng()*.15,0,side*(.35+wreckRng()*.55)))
    }
    continue
   }
   for(let y of [29.22,34.73])girder(0,y,z,24,.39,.47,iron)
   for(let k=-12;k<12;k+=3){
    L([k,k%6?29.2:34.73,z],[k+3,k%6?34.73:29.2,z],.18,metal,.21)
    B(k,32,z,.13,5.61,.14,iron)
   }
   if(j%2)for(let x of [-8,-2,5])lamp(x,28.4,z,x===-2&&j%3===0)
 }
 for(const f of [-1,1]){
   girder(10*f,15.48,-18,80,.51,.89,metal,H)
   for(let x of [5,9,11]){
    if(!broken)C(x*f,30.34,-18,.15,80,iron,up)
    else{
     // Pipes stop cleanly at the open blast gap with short bent ends.
     C(x*f,30.34,-47,.15,22,late?rust:iron,up)
     C(x*f,30.34,18.5,.15,7,late?rust:iron,up)
     L([x*f,30.34,-36],[x*f+(wreckRng()-.5)*.9,28.6-wreckRng()*1.8,-34.2],.3,late?rust:iron)
     L([x*f,30.34,15],[x*f+(wreckRng()-.5)*.9,29.1-wreckRng()*1.4,13.6],.3,late?rust:iron)
    }
   }
 }
 yield
 // New Safe Confinement inner arch & lattice ribs visible overhead in 2019.
 if(late){
  const shellCol=s(0x889396,2,.48,.48,.34),ribCol=s(0x4b5559,2,.46,.62,.42)
  const segs=12,spanX=22,crownY=61,springY=36
  for(let i=0;i<segs;i++){
   const t0=(i/segs-.5)*PI*.58,t1=((i+1)/segs-.5)*PI*.58
   const x0=sin(t0)*spanX,y0=springY+cos(t0)*(crownY-springY)
   const x1=sin(t1)*spanX,y1=springY+cos(t1)*(crownY-springY)
   const midX=(x0+x1)/2,midY=(y0+y1)/2,segLen=Math.hypot(x1-x0,y1-y0),ang=Math.atan2(y1-y0,x1-x0)
   B(midX,midY,-12,segLen+.4,.35,96,shellCol,rot(0,0,ang))
   for(let rz=-48;rz<=24;rz+=12)L([x0,y0-1.1,rz],[x1,y1-1.1,rz],.65,ribCol,.75)
  }
  for(let rz=-48;rz<=24;rz+=12)for(const rx of [-11,0,11])L([rx,52,rz],[rx,52,rz+12],.28,ribCol,.28)
 }
 // Main overhead travelling crane
 function crane(z,y,col){
  G(0,y,z,rot(0,0,broken?.054:0),()=>{
   for(let f of [-1,1]){
    B(0,0,f*1.47,21.8,1.56,.9,col)
    for(let h of [-1,1])B(0,h*.8,f*1.47,22,.11,1.09,col)
    for(let i=-10;i<=10;i++)B(i,0,f*1.94,.08,1.56,.14,col)
    rail(-10,.85,f*1.94,10,f*1.94,col)
    for(let x of [-8,8]) S(x,-.04,f*2.05,4,.62,3,f<0?flip:undefined)
   }
   B(3,.99,0,5.76,.42,5,iron)
   for(let i=0;i<4;i++)C(1.2+i*1.18,1.61,0,.43,2.5,metal,up)
   B(8,-1.72,1.2,2.4,2.32,2.5,col)
   for(let i=-1;i<=1;i++)B(8+i*.72,-1.42,2.47,.64,1.06,.08,glass)
   for(let i=0;i<6;i++)C(3+i*.18,-2.62,0,.026,6.92,black)
   B(3.45,-6.25,0,1.4,.68,.58,col)
   S(3.45,-6.24,.3,1.4,.65,3)
   C(3.45,-6.88,0,.42,.12,iron,up,'ring')
   for(let x of [-10,0,10])strip(x,-.94,1.6)
  })
 }
 crane(-18,25.62,orange)
 yield
 // Ring of shielding plates and patterned field of removable channel covers
 G(0,0,1,rot(),()=>{
   C(0,.04,0,8.52,.087,black,undefined,'drum')
   for(const [r,h,m] of [[8.5,.11,metal],[8.23,.105,black],[8.11,.12,orange],[7.85,.134,iron],[7.61,.142,metal],[7.43,.152,black]])C(0,h/2,0,r,h,m,undefined,'rim')
   for(let j=0;j<120;j++){
    let a=j*TAU/120
    G(8.03*sin(a),.143,8.03*cos(a),rot(a),()=>{
     B(0,0,0,.401,.064,.73,j%5?steel:iron)
     for(let f of [-1,1])C(0,.042,.255*f,.032,.018,black)
     if(j%5===0)B(0,.04,0,.085,.015,.33,paint)
    })
   }
   C(0,.059,0,7.54,.113,black)
   if(!broken){
    for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){
     const d=Math.hypot(i,j)
     if(d>23.68)continue
     let x=i*.31,z=j*.31
     const key=(Math.abs(i)%5===2&&Math.abs(j)%5===2)
     const c=key?((i+j)%3?dullRed:dullGold):(i%6===0&&j%6===0)?navy:steel
     const h=rand(.216,.228)
     B(x,.16,z,.299,(h-.16)*2,.299,iron)
     B(x,h+.01,z,.282,.027,.282,shifted(c,rand(-.1,1.4)))
     B(x,h+.025,z,.069,.0044,.026,black)
     for(const f of [-1,1]) B(x+f*.107,h+.024,z+.091,.019,.004,.019,iron)
    }
   }else{
    C(0,.118,0,7.52,.024,late?dark:black)
   }
 })
 yield
 // Refuelling gantry, drums, maintenance decks, guard rails and service lines
 function machine(){
   for(const f of [-1,1]){
    B(0,16.32,f*2.26,20.65,1.27,.72,orange)
    for(let j=0;j<2;j++)B(0,15.64+j*1.33,f*2.26,20.9,.097,.99,orange)
    for(let x=-10;x<=10;x+=1.42)B(x,16.3,f*2.65,.08,1.29,.11,orange)
    rail(-10,17.06,f*2.58,10,f*2.58)
    for(let x of [-8,8])S(x,16.21,f*2.73,3.15,.74,3,f===1?undefined:flip)
    W([-10,15.62,f*2.4],[-6,15.62,f*2.4],1,.08,black)
   }
   G(-5.5,0,0,rot(),()=>{
    for(let k of [-1,1]){
     B(k*1.59,9.1,0,.48,16.74,1.99,orange)
     for(let f of [-1,1]){
      B(k*1.59,9.06,f*.94,.64,16.6,.16,orange)
      for(let j=0;j<24;j++)B(k*1.59,1.5+j*.65,f*1.03,.45,.065,.076,iron)
      C(k*1.16,8.47,f*.88,.094,14.8,chrome)
     }
    }
    C(0,8.29,0,1.13,15.33,metal)
    for(let i=0;i<13;i++){
     const y=1.42+i*1.09
     C(0,y,0,1.19,.15,iron)
     C(0,y+.124,0,1.17,.065,chrome)
     if(i%3===0)C(0,y+.46,0,1.144,.23,orange)
    }
    for(let i=0;i<14;i++){
     const a=i*TAU/14
     C(1.28*sin(a),8.84,1.28*cos(a),i%2?.069:.042,13.75,i%3?chrome:navy)
    }
    for(let y of [2.7,6.8,11.3,14.74,17.69]){
     const w=y===2.7?2.12:2.54
     B(0,y,0,w*2,.24,4,navy)
     for(let f of [-1,1]){
      B(0,y,f*2,w*2,.29,.1,iron)
      rail(-w,y+.12,f*1.95,w,f*1.95,y===17.69?orange:gold,.97)
      rail(f*w,y+.12,-1.95,f*w,1.95,gold,.97)
      for(const t of [-1,1]){
       L([t*w,y-.13,f*1.89],[t*1.55,y-1.07,f*.76],.135,navy,.14)
       C(t*(w-.24),y+.29,1.68,.084,.24,light(4,true))
      }
     }
     strip(.12,y-.22,1.69,0,y===6.8)
    }
    C(0,1.02,0,1.34,.98,navy)
    for(let f of [-1,1]){
     S(0,1.13,1.36*f,1.55,.43,3,f>0?undefined:flip)
     B(0,12.98,f*1.48,2.13,1.93,.24,orange)
     S(0,13.05,f*1.61,1.9,1.12,1,f>0?undefined:flip)
    }
    for(let f of [-1,1]){
     for(let i=0;i<5;i++)C(f*1.93,8.5,-.74+i*.29,.055,14.2,i%2?chrome:iron)
     for(let h of [4.33,8.12,12.66]){
       B(f*1.59,h,1.04,.53,.69,.14,navy)
       S(f*1.59,h,1.12,.48,.57,11)
       W([f*1.63,h-.3,1.12],[f*2.01,h-.44,.24],.39,.039,black)
     }
    }
    B(0,4.62,1.31,1.13,.96,.13,iron)
    S(0,4.62,1.39,1.12,.91,2)
    ladder(-2.23,3,2.04,15.27)
    for(let i=0;i<6;i++)W([2.66+i*.097,15.52,.14],[1.72+i*.084,7.44,.98],2.87,.071,black)
    for(let j=0;j<3;j++)B((j-1)*1.5,18.52,0,1.42,1.45,2.42,navy)
   })
 }
 if(!broken){G(0,0,-5.4,rot(),machine);block(-5.5,-5.4,4.16,3.25)}
 else G(0,-1.7,-8.4,rot(-.06,0,.18),machine)
 if(broken)block(-5.49,-8.18,4.37,3.85)
 yield
 // Visitor gallery and stairs. The east flight descends toward the north wall.
 B(0,6.23,14.78,23.8,.34,3.56,deck)
 for(let z of [13,16.56]){girder(0,6.03,z,23.9,.57,.3,navy);B(0,6.405,z+(z===13?.23:-.23),23,.012,.069,line)}
 rail(-11.8,6.41,13.04,8.45,13.04);rail(-11.8,6.41,16.51,11.8,16.51)
 for(let i=-11;i<=11;i++){
   B(i,6.406,14.76,.014,.01,3.45,black)
   for(let z of [13.4,16.15])C(i+.09,6.416,z,.031,.018,metal)
 }
 for(let x of [-6,6]){
   B(x,3,14.91,.46,6,1.18,navy)
   for(let f of [-1,1]){
    B(x,.19,14.91+f*.45,.97,.36,.85,conc)
    L([x,3.24,14.92],[x+f*2.31,5.86,14.92],.29,iron,.28)
   }
   block(x,14.91,.93,1.7)
   strip(x,5.83,13.52)
 }
 const treads=36
 for(let i=1;i<=treads;i++){
   const z=1+(i-.5)/3,y=i*6.4/treads
   B(9.65,y-.05,z,2.4,.1,.35,deck)
   B(9.65,y-.098,z-.158,2.4,.195,.04,iron)
   B(9.65,y+.003,z-.142,2.39,.01,.047,broken?rust:gold)
   for(const f of [-1,1])if(i%4===1)C(9.65+f*1.19,y+.51,z,.034,1.02,orange)
 }
 for(let x of [8.45,10.85]){
   L([x,-.17,1],[x,6.23,13],.2,navy,.4)
   for(let h of [.63,1.13])L([x,h,1],[x,6.4+h,13],.075,orange)
 }
 rail(10.85,6.4,13,11.86,13)
 for(let z of [-16,-13,-10]){
   B(-7.65,.18,z,4.78,.38,2.72,iron)
   for(let i=-4;i<=4;i++)B(-7.65+i*.51,.397,z,.47,.055,2.64,steel)
   block(-7.65,z,4.78,2.72)
 }
 for(let f of [-1,1]){
   for(let j=0;j<5;j++){
    let x=f*(6+j*.96)
    C(x,4.52,-20,.2,9,metal)
    L([x,9,-20],[f*11.32,9,-20],.39,metal)
    C(x,9,-20,.223,.24,iron)
    for(let y of [.3,1.11,4.92,7.32,8.93])C(x,y,-20,.29,.17,iron)
    C(x,1.32,-20,.24,.38,navy);valve(x,1.36,-19.58,.21)
   }
   block(f*8,-20,5.4,1.6)
 }
 // Overhead raceways, hose loops and a stencil marking the descent.
 for(let f of [-1,1]){
   const x=f*9.27
   for(let i=0;i<5;i++)W([x+i*.13,16.1,-3.36],[x+i*.16,17.99,5.8],1.97+i*.25,.053,black)
   for(let i=0;i<4;i++){
     C(x+f*.28*i,12.09,-4,.046,6,iron,up)
     L([x+f*.28*i,12.1,-1],[x+f*.28*i,18.07,-.91],.093,iron)
     L([x+f*.28*i,12.1,-7],[x+f*.28*i,15.79,-7.3],.093,iron)
   }
   for(let z of [f*5.04-18]){
     for(let k=0;k<4;k++)C(-f*(10.58-.053*k),1.46,z,.54+k*.055,.068,black,rot(0,0,H),'rim')
     B(-f*11.08,2.12,z,1.82,.14,.21,iron)
     B(-f*11.89,1.85,z,.24,.75,.41,navy)
     W([-f*10.59,1.32,z-.53],[-f*11.98,.78,z-.98],.51,.044,black)
     block(-f*10.93,z,1.52,1.26)
   }
 }
 S(7.11,6.43,14.8,2.14,.87,42,up)
 for(let x of [-9.69,9.69]){
   for(let z of [-15.1,-8.1,-1.1,5.9,12.9]){
    B(x,.027,z,.94,.021,.71,iron)
    S(x,.041,z,.88,.61,8,up)
   }
 }
 yield
 // The control-room group shares the corridor datum and its own collision plane.
 inWing=true
 G(0,controlY,shift,rot(),()=>{
 B(0,-.13,30.5,6,.26,17,s(0xb69761,1,.31,.24,.35))
 for(let f of [-1,1]){
   B(1.5*f,-.03,39,0.3,.1,1.1,metal)
   B(f*2.42,.012,30.5,.069,.02,17,white)
   B(f*2.12,.012,30.5,.111,.02,17,line)
   if(f===-1){
    B(-3.37,2.5,25.82,.76,5,7.64,teal)
    B(-3.37,2.5,35.93,.76,5,7.14,teal)
    B(-3.37,4.15,31,.76,1.7,2.74,teal)
   }else{
    B(3.39,2.5,25.82,.78,5,7.64,teal)
    B(3.39,2.5,35.93,.78,5,7.14,teal)
    B(3.39,4.15,31,.78,1.7,2.74,teal)
   }
   B(f*2.18,2.45,39,1.64,4.9,.88,teal)
   for(let z=24;z<39;z+=2.7){
    B(f*2.39,4.06,z,1.22,.13,.13,iron)
    if(Math.abs(z-31)>1.41)B(f*2.92,2.33,z,.1,4.6,.089,iron)
   }
 }
 B(0,4.2,39,2.72,1.65,.88,teal)
 B(0,5.15,30.5,7,.36,17,conc)
 for(let x of [-2.07,2.07])B(x,.004,30.5,1.78,.008,16.08,s(0x947f61,8,.45,.08,.38))
 for(let z=23.93;z<39;z+=2.65){strip(0,4.16,z,0,true);B(0,4.47,z,6,.21,.11,iron)}
 cabinet(2.55,26.5,-H,4,3.9);cabinet(2.55,35.8,-H,3,3.9)
 portal(3,31,-H,9);portal(0,39,0,63);portal(-3,31,H,37)
 barriers.recorders=controlRoom(b,epoch,block)
 // Corridor: painted dado, service lines and everything that hangs on a wall.
 for(const f of [-1,1]){for(const [z,l] of [[25.82,7.6],[35.93,7.1]])B(f*2.985,3.32,z,.02,3.36,l,wall),B(f*2.975,1.62,z,.02,.05,l,navy)
  G(f*3.11,0,0,rot(f<0?H:-H),()=>{for(const [u0,u1] of [[22.2,29.3],[32.7,38.4]]){const [p,q]=f<0?[-u1,-u0]:[u0,u1];fit.dress(p,q,4.1,'g',f>0?[[24.4,28.5],[34.2,37.4]]:[],()=>{},true)}})}
 b.group(0,0,30.5,rot(),()=>fit.overhead(5.9,16.6,4.9,'g',1))
 B(12.38,-.15,31,17.22,.3,16,s(0x697573,1,.32,.16,.41))
 B(21,2.6,31,.46,5.2,16,wall)
 for(let f of [-1,1])B(12.37,2.6,31+f*7.98,17.27,5.2,.48,wall)
 B(12.37,5.3,31,17.27,.45,16,conc)
 for(let x=4;x<21;x+=1.12){
   B(x,5.05,31,.04,.1,16,metal)
   B(x,.002,31,.012,.004,16,iron)
 }
 for(let z=23.3;z<39;z+=1.12){
   B(12.36,5.05,z,17.26,.1,.04,metal)
   B(12.36,.002,z,17.26,.004,.012,iron)
 }
 for(let j=0;j<5;j++)for(let k=0;k<4;k++){
   const x=6.25+j*3.34,z=25.66+k*3.34
   if(late&&rnd()<.34){W([x,5.14,z],[x+1,4.47,z],.73,.04,black);continue}
   B(x,5.03,z,2.02,.15,.98,metal)
   B(x,4.94,z,1.91,.064,.86,light(4,j===0&&k%2===0,!(broken&&j%2)))
   for(let i=-3;i<4;i++)B(x+.247*i,4.89,z,.018,.061,.91,chrome)
 }
 // Motor hall. The walkable link to the corridor is deliberately compressed.
 B(-12.35,-.13,31,17.24,.26,16,late?dark:deck)
 B(-12.35,10.91,31,17.24,.42,16,conc)
 B(-3.38,7.84,31,.72,5.74,16,wall)
 B(-20.84,5.36,31,.34,10.72,16,wall)
 for(const f of [-1,1]){
   B(-12.35,5.36,31+f*7.92,17.18,10.72,.22,wall)
   B(-12.35,1.82,31+f*7.73,17.18,3.64,.18,teal)
   girder(-12.35,8.82,31+f*7.24,17.22,.58,.73,iron)
   for(let x=-5;x>-21;x-=3.7){
    B(x,5.36,31+f*7.62,.44,10.72,.71,conc)
    strip(x,6.31,31+f*6.94,0,f===1)
    C(x,4.3,31+f*7.14,.19,8.6,metal)
    for(let y of [1,3,5,7])C(x,y,31+f*7.14,.23,.12,iron)
   }
   for(let i=0;i<3;i++)C(-12.35,4.28+i*.51,31+f*6.68,.224,16.86,i===1?orange:metal,rot(0,0,H))
   for(let j=0;j<2;j++){
     const x=-8.61-7.37*j,z=31+3.71*f
     G(x,0,z,rot(f===1?PI:0),()=>{
      B(0,.21,0,4.3,.42,4.24,conc)
      C(0,.55,0,2.03,.37,navy)
      for(let i=0;i<26;i++){
        let a=i/26*TAU
        C(1.84*sin(a),.78,1.84*cos(a),.074,.19,metal)
        B(1.31*sin(a),2.51,1.31*cos(a),.095,2.34,.26,green,rot(a))
      }
      C(0,2.51,0,1.29,3.62,late?rust:teal)
      for(let y of [1,1.4,3.7,4.17])C(0,y,0,1.51,.114,navy)
      C(0,4.48,0,1.33,.48,white)
      C(0,4.81,0,.84,.23,metal)
      C(0,5.17,0,.52,.54,navy)
      for(let k of [-1,1]){
        C(k*1.58,1.85,-.62,.23,3.7,metal)
        for(let y of [.95,3.21])C(k*1.58,y,-.62,.29,.19,iron)
        C(k*1.58,3.71,-1.44,.22,1.64,metal,up)
        B(k*1.144,2.11,1.23,.64,1.17,.46,green)
        S(k*1.144,2.36,1.49,.9,.45,35)
        valve(k*1.144,1.86,1.65,.19)
        rail(k*2.05,.43,-1.96,k*2.05,1.83,red)
      }
      B(0,2.72,1.43,1.43,.81,.09,navy)
      S(0,2.72,1.484,1.27,.67,38+j+(f>0?2:0))
      W([.86,3.84,.82],[1.01,1.78,1.65],1.02,.056,black)
      rail(-2.04,.43,1.93,2.04,1.93,red)
     })
     block(x,z,4.32,4.28)
   }
   B(-12.33,.01,31+f*1.27,17.12,.02,.096,line)
   B(-12.33,.01,31+f*1.09,17.12,.02,.036,white)
 }
 for(let j=0;j<6;j++){
  const x=-5-j*2.87
  girder(x,9.99,31,15.88,.49,.38,iron,H)
  lamp(x,9.19,31,j%2===1)
  B(x,8.34,31,.073,.15,15.54,metal)
 }
 for(let x of [-12.11,-13.21])girder(x,7.68,31,15.7,.76,.64,orange,H)
 B(-12.66,7.11,31,2.21,.52,2.8,iron)
 for(let i=0;i<4;i++)C(-12.66,6.1,30.79+i*.15,.024,1.68,black)
 C(-12.66,5.09,31,.29,.115,orange,rot(0,0,H),'ring')
 S(-20.61,5.92,31,6.21,2.74,37,side)
 cabinet(-20.02,31,H,5,3.9)
 for(const f of [-1,1])G(0,0,31+f*7.75,rot(f<0?0:PI),()=>{for(let k=0;k<4;k++){const c=6.85+k*3.7,[p,q]=f<0?[-c-1.45,-c+1.45]:[c-1.45,c+1.45];fit.dress(p,q,4.1,'p',[],()=>{},true)}})
 for(const f of [-1,1])G(-20.8,0,31,rot(H),()=>{const [p,q]=f<0?[-7.4,-2.6]:[2.6,7.4];fit.dress(p,q,9,'p',[],()=>{},true)})
 })
 inWing=false
 yield
 appendLevels(b,barriers,epoch)
 yield
 if(late)for(let j=-12;j<=12;j++){
   B(j,36.45-Math.abs(j)*.095,-18,1.01,.24,80,iron,rot(0,0,-Math.sign(j)*.095))
   if(j%5===0)B(j,35.88-Math.abs(j)*.095,-18,.46,.43,80,metal)
 }
 if(broken){
   hallRuin(b,late)
   if(late)for(const [x,y,z,a] of [[-3.9,19.95,5,.4],[10.3,18.9,-11.7,2.4]])G(x,y,z,rot(a),()=>{
     // Floodlights left by the survey teams, hung from the old roof trusses.
     B(0,.3,0,.62,.4,.34,iron);B(0,.09,0,.5,.03,.26,lit(x<0?0xffc98a:0xd5ecff,9));B(0,.58,0,.74,.05,.05,black)
     W([0,.6,0],[.3,14.4,.2],.5,.02,black)
   })
   // The shield and the steep middle of the heap cannot be climbed.
   block(shield.x,shield.z,12.6,5)
   for(let j=0;j<25;j++){
     let x=rand(-11,11),z=(j%2?1:-1)*rand(8,12)
     W([x,34.6,z],[x+rand(-3,3),rand(9,21),z*.4],rand(.7,4),rand(.03,.13),black)
     // Torn cables and bent purlins instead of straight rods.
     const end=rand(17,24);if(j%3)W([x,34.4,z],[x+rand(-1.5,1.5),end,z*.8],.9,rand(.03,.07),black);else b.shape('bent'+j%3,x,(34.4+end)/2,z,2.2,34.4-end,2.2,late?rust:dark,rot(rnd()*6))
   }
   for(let j=0;j<340;j++){
    const x=rand(-2.65,2.8),z=rand(22.9,38.61)
    B(x,controlY+.022,z+shift,rand(.03,.31),rand(.011,.126),rand(.05,.41),pick([rock,iron,white]),rot(6*rnd(),.06,.13))
   }
   if(late)for(let j=0;j<156;j++){
    const x=rand(4,20),z=rand(24,38)
    B(x,controlY+.035,z+shift,rand(.11,.6),.03,rand(.14,.56),pick([rock,iron,paint]),rot(rnd()*6,.12,.08))
   }
 }
 if(packed)b.finishInstances()
 return {batch:b,barriers}
}
