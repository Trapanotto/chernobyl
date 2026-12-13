import {palace,axis,pitch,parked,trees} from './energetik.js'
import {surface as s,tint,lit} from './geometry.js'
import {PI,cos,sin,rot,rng} from './math.js'
const H=PI/2
const porcelain=s(0xe5dfcd,39,.614,.037,.21),marble=s(0xc1b9a6,40,.4,.099,.25)
const coal=s(0x242929,9,.65,.11,.65),silver=s(0xc9c7bc,2,.27,.72,.36)
const alloy=s(0x829290,2,.42,.59,.29),oxide=s(0x794d32,22,.85,.24,.367)
const green=s(0x315351,3,.52,.188,.45),pane=s(0x4b6a74,41,.239,.4,.36)
const glass=s(0x586b68,36,.236,.56,.31),bark=s(0x786653,27,.77,.063,.7)
const glyph={
 В:['08006071736404','6485866808'],Г:['080080'],
 Д:['0717306077','0777','0709','7779'],Е:['80000888','0444'],И:['00088088'],К:['0008','800488'],
 Л:['0816208088'],Н:['0008','0484','8088'],О:['200206286886826020'],П:['080080'],
 Р:['08006082836404'],Т:['0080','4048'],У:['0055','8028'],Ц:['00086860','6889'],
 Ь:['0008','0464866808'],Ы:['0008','0444664808','8088'],Э:['02206082866828','2484']
}
function title(b,late){
 const mat=late?oxide:s(0xb84434,4,.49,.26,.26,.067),frame=late?oxide:coal
 for(const [text,origin,h,step,slant] of [['ДВОРЕЦ КУЛЬТУРЫ',-8,.88,1.48,0],['ЭНЕРГЕТИК',18.9,1.77,2.09,.39]]){
   const z=34.94,base=15.13
   b.box(origin+step*text.length*.5,base-.036,z-.13,step*text.length,.068,.085,frame)
   for(let j=0;j<text.length;j++){
     const u=origin+j*step
     if(text[j]===' ')continue
     const drift=late?.045*sin(j*461):0
     b.link([u,14.81,z-1.21],[u+.281,base+h*.79,z-.132],.056,frame)
     for(const path of glyph[text[j]]){
       let prev
       for(let i=0;i<path.length;i+=2){
         const p=[u+path[i]*step*.092+(8-path[i+1])*(slant+drift)/8,base+h*(1-path[i+1]/8),z]
         if(prev){
           b.link(prev,p,h*.115,mat,.162)
           if(late)b.link([prev[0],prev[1],z+.093],[p[0],p[1],z+.093],h*.071,tint(porcelain,.58),.038)
         }
         prev=p
       }
     }
   }
 }
}
// A branch forks twice before the crown. Stable seeds retain the same
// silhouette and trunk positions on repeated visits.
export function birch(b,u,y,v,height,seed){
 const R=rng(seed),B=b.box.bind(b),L=b.link.bind(b)
 const white=s(0xbdb9a7,7,.77,.037,.36),limb=s(0x69543f,27,.816,.048,.31)
 const lean=(R()-.5)*height*.169,wind=(R()-.5)*height*.1
 const trunk=t=>[u+lean*t*t,y+height*t,v+wind*t]
 for(let j=0;j<9;j++){
    L(trunk(j/9),trunk((j+1)/9),height*(.021-j*.0021),j?white:limb,0,'trunk')
    if(j<6)for(let k=0;k<4;k++){
      const pt=trunk((j+R())/9)
      B(...pt,height*(.021-j*.002),.035+.041*R(),height*(.018-j*.0017),limb,rot(R()*PI,.14))
    }
 }
 for(let i=0;i<18;i++){
   const a=i*2.4+R()*.63,t=.16+i*.039,span=height*(.14+R()*.139)*(1-t*.71)
   const p=trunk(t),q=[p[0]+span*cos(a)*.74,p[1]+height*.126,p[2]+span*sin(a)*.74]
   L(p,q,.0065*height,limb,0,'twig')
   for(const k of [-1,1]){
     const f=a+k*(.32+.64*R()),x=q[0]+span*.67*cos(f),z=q[2]+span*.67*sin(f),up=q[1]+height*R()*.102
     L(q,[x,up,z],.00248*height,bark,0,'twig')
     const d=(.081+.098*R())*height
     for(let j=0;j<3;j++){
       const turn=f+j*2.16
       const tip=[x+.29*d*cos(turn),up+(R()-.36)*d*.64,z+.29*d*sin(turn)]
       L([x,up,z],tip,.011,limb,0,'twig')
       b.shape('spray',...tip,d*.977,d*.78,d*.94,s([0x88933f,0x686f2d,0x98a553,0x526b2c,0xa69241][(i+j+seed)%5],38,.871,.03,.6),rot(turn,R()*.47))
     }
   }
 }
}
function sedan(b,x,z,colour){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b)
 const paint=s(colour,3,.24,.31,.28),rubber=s(0x232323,9,.774,.037,.36)
 b.group(x,.066,z,rot(x<0?PI:0),()=>{
  b.shape('pillow',0,.645,0,4.424,.633,1.666,paint)
  B(.21,1.176,0,2.245,.579,1.528,glass)
  B(.17,1.481,0,2.304,.085,1.63,paint)
  for(const j of [-1,1]){
    B(.185,.967,j*.829,4.02,.047,.048,silver)
    B(.19,.653,j*.843,4.27,.028,.026,silver)
    B(.21,1.211,j*.779,.06,.49,.073,paint)
    B(j*2.209,.466,0,.155,.123,1.712,silver)
    B(j*2.234,.442,0,.139,.053,1.762,rubber)
    B(.212+1.251*j,1.181,0,.086,.735,1.492,glass,rot(0,0,.54*j))
    for(const k of [-1,1]){
      B(.207+k*1.263,1.18,.757*j,.069,.701,.061,paint,rot(0,0,.541*k))
      B(.615+.486*k,.841,j*.849,.167,.046,.032,silver)
      const u=k*1.391
      C(u,.321,.762*j,.337,.246,rubber,rot(0,H))
      C(u,.321,.891*j,.204,.037,silver,rot(0,H))
      C(u,.321,.919*j,.14,.038,alloy,rot(0,H))
      C(u,.321,.941*j,.086,.019,silver,rot(0,H))
      for(let n=0;n<7;n++)C(u+.169*cos(n*PI*2/7),.321+.169*sin(n*PI*2/7),.911*j,.017,.01,coal,rot(0,H))
      B(.2+k*1.012,.756,.844*j,.014,.38,.016,rubber)
      B(.204+k*1.011,1.212,.789*j,.046,.51,.025,silver)
      C(-2.216,.787,(.489+.193*(k+1)*.5)*j,.09,.062,silver,rot(0,0,H))
      C(-2.25,.787,(.489+.193*(k+1)*.5)*j,.073,.021,porcelain,rot(0,0,H))
    }
    B(2.207,.793,.56*j,.054,.143,.34,s(0xa62b1e,3,.19,.27))
    B(-.886,1.026,.944*j,.186,.104,.074,silver)
    B(-.876,.992,.879*j,.04,.127,.15,paint)
    const yaw=j*H
    S(2.257*j,.631,0,.478,.142,135,rot(yaw))
  }
  B(-2.211,.802,0,.048,.209,.789,coal)
  for(let i=-3;i<=3;i++)B(-2.237,.802+i*.027,0,.009,.009,.77,silver)
 })
}
function streets(b,late){
 const B=b.box.bind(b),S=b.sign.bind(b),C=b.cyl.bind(b),R=rng(98745)
 const steel=late?oxide:green
 B(axis,.019,45.58,59,.109,5.21,s(0x78756b,6,.62,.083,.17))
 for(const i of [-1,1]){
   B(axis,.038,45.58+i*2.67,59,.14,.17,marble)
   for(let j=-2;j<=2;j++)if(j){
     const u=axis+j*11.89,v=i<0?42.2:48.44
     if(j===2&&i===1)continue
     C(u,2.561,v,.068,5.02,steel)
     C(u,.44,v,.135,.85,steel)
     for(let k of [-1,1]){
       b.link([u,4.43,v],[u+k*.58,4.993,v],.071,steel)
       if(!late||R()>.51)b.shape('globe',u+k*.58,5.208,v,.52,.52,.52,lit(0xffedca,late?.032:.79))
     }
   }
 }
 if(!late)for(const car of parked)sedan(b,...car)
 b.group(-10,.08,49.9,rot(),()=>{
   B(0,.426,0,3.89,.827,2.52,steel)
   B(0,1.547,0,3.78,1.42,2.429,late?coal:glass)
   B(0,2.38,0,4.07,.31,2.72,steel)
   B(0,2.591,.22,4.322,.164,3.27,marble)
   for(let i=-3;i<=3;i++)B(i*.629,1.571,1.236,.052,1.46,.078,alloy)
   B(0,.924,1.35,3.913,.105,.439,marble)
   if(!late){
     S(0,2.361,1.368,3.623,.42,128)
     for(let j=0;j<6;j++)for(let i=0;i<3;i++)S((j-2.5)*.626,1.187+i*.383,1.224,.512,.338,(j+i)%3===0?134:103+(j+i)%3)
   }else for(let j=0;j<5;j++)B(-.31,.969+j*.282,1.298,2.911,.138,.076,bark,rot(0,0,.071*j))
 })
 b.group(37.3,.08,48.19,rot(),()=>{
   for(let j of [-1,1]){
     B(j*2.45,1.328,1.229,.149,2.64,2.55,steel)
     B(0,.49+j*.038,.761,4.711,.086,.41,bark)
   }
   B(0,1.31,0,4.98,2.61,.122,steel)
   B(0,2.714,1.21,5.396,.226,2.943,marble)
   if(!late){
     S(0,1.554,.08,.906,.685,130)
     S(-1.867,2.756,2.71,.562,.572,129)
   }
 })
 if(late){
   for(const [i,[x,z,h]] of trees.entries())birch(b,x,.054,z,h,i+324)
   for(let j=0;j<170;j++){
     const x=R()*57-14,z=43+R()*32,h=.22+R()*.71
     for(let k=0;k<3;k++)S(x,.074+h*.42,z,h*1.42,h,96+j%4,rot(k*PI/3+.66*j))
     B(x,.086,z,.038+R()*.086,.038,.68+R(),bark,rot(j))
   }
 }
}

export function palaceExterior(b,late,view=false){
 const B=b.box.bind(b),S=b.sign.bind(b),R=rng(33192)
 const {face,left,right,bays}=palace,steel=late?oxide:alloy,w=right-left
 b.group(palace.x,0,palace.z,rot(palace.a),()=>{
   streets(b,late)
   if(view)return
   B(0,6.904,15.62,85.84,13.95,27.48,porcelain)
   B(-31.7,10.476,13.826,17.726,21.05,19.26,porcelain)
   B(-31.7,21.113,13.826,18.16,.255,19.684,marble)
   B(-28.9,21.588,17.704,3.14,1.11,4.184,porcelain)
   B(29.62,5.41,-6.7,13.16,10.87,17.37,porcelain)
   B(20.47,6.75,-25.21,44.2,13.61,19.83,porcelain)
   for(let i=0;i<14;i++){
     const x=.05+i*3.143
     B(x,8.663,-35.172,2.916,7.559,.152,pane)
     B(x,2.1,-35.172,2.823,2.311,.152,glass)
     B(x+1.507,6.57,-35.33,.213,13.237,.382,porcelain)
   }
   for(let i=0;i<9;i++){
    const x=-41.44+i*3.105
    for(let j=0;j<3;j++){
      B(x,2.66+4.22*j,29.412,2,2.72,.121,pane)
      B(x,2.66+4.22*j,29.49,.085,2.72,.097,steel)
    }
   }
   B(-15.711,7.79,28.35,3.75,15.613,7.7,porcelain)
   B(-13.965,7.92,32.643,.536,15.956,1.04,marble,rot(0,.115))
   B(axis,7.006,31.749,w,14.06,4.86,coal)
   B(axis,13.765,32.233,w+.37,2.191,6.32,porcelain)
   B(axis,14.862,32.48,w+.668,.164,6.168,alloy)
   B(axis,4.43,33.62,w+.64,1.25,7.94,porcelain)
   B(axis,5.122,33.59,w+.74,.166,8.01,marble)
   B(axis,3.769,33.59,w+.736,.108,8.01,alloy)
   // Recessed glazing and deep vertical fins. Corner bays have a spandrel.
   for(let i=0;i<bays;i++){
     const x=left+(i+.5)*pitch
     const edge=i<2||i>bays-3
     for(let k of [-1,1]){
       const u=x+k*pitch*.24
       for(let j=0;j<4;j++){
         const y=6.138+j*1.858
         if(!late||R()>.68)B(u,y,face-.64,1.48,1.817,.063,pane)
         else{
           if(R()>.63)B(u,y-.801,face-.64,1.419,.191,.04,glass,rot(0,0,.057))
           B(u,y,face-1.08,1.611,1.895,.073,tint(coal,.81))
         }
         if(!late||R()>.458)B(u,y-.916,face-.59,1.55,.062,.087,steel)
       }
       if(!late||R()>.47)B(u,2.212,face,1.49,3.044,.083,pane)
       B(u,.901,face+.036,1.481,.491,.134,alloy)
     }
     if(edge)B(x,8.129,face-.483,pitch,1.042,.295,porcelain)
     if(!late||R()>.45)B(x,8.932,face-.594,.067,7.481,.169,steel)
     B(x,2.237,face+.073,.066,2.974,.119,steel)
     if(Math.abs(i-8.5)<2){
       for(let k of [-1,1]){
         B(x+k*.74,2,face+.117,1.363,2.591,.122,green)
         B(x+k*.74,2.254,face+.2,1.177,1.714,.061,glass)
         B(x+k*.144,1.73,face+.319,.043,.44,.08,silver)
       }
     }
   }
   for(let i=0;i<=bays;i++){
    const x=left+i*pitch
    B(x,9.333,face-.084,.253,8.362,1.565,porcelain)
    B(x,2.18,face+.08,.094,3.073,.167,steel)
    if(i%2===1&&i!==9)B(x,2.223,37.134,.401,3.242,.405,marble)
   }
   for(const x of [left,right]){
     B(x,7.082,31.998,.38,14.347,6.2,porcelain)
     for(let i=0;i<3;i++)for(let j=0;j<2;j++)B(x,6.426+j*3.982,30.482+i*1.82,.432,2.662,1.562,pane)
   }
   B(axis,.306,37.577,w,.66,5.182,marble)
   for(let i=0;i<6;i++){
     B(axis,.083+i*.047,42.654-i*.463,w-.045,.125+.092*i,.478,marble)
     B(axis,.154+i*.093,42.848-i*.463,w,.017,.082,steel)
   }
   if(!late){
     S(axis-14,4.693,37.665,22.747,.85,133,undefined,.236)
     for(let j=-3;j<=3;j++){
       const x=axis+j*3.11
       b.link([x,5.133,37.29],[x+.33,7.1,37.42],.037,silver)
       B(x+.679,6.616,37.391,.761,.449,.026,s(j%2?0x993127:0x922e26,3),rot(-.22,.08,-.17))
     }
   }else for(let i=0;i<88;i++){
     const x=axis+(R()-.5)*55
     B(x,.676,35.63+R()*4,.05+R()*.38,.041,.04+R()*.31,i%3?marble:glass,rot(i))
   }
   title(b,late)
 })
}
