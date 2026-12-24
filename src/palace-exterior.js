import {palace,axis,pitch,parked,trees} from './energetik.js'
import {surface as s,tint,lit} from './geometry.js'
import {PI,cos,sin,rot,rng} from './math.js'
import {axle,busAxles,lorryAxles} from './street-meshes.js'
const H=PI/2
const porcelain=s(0xe5dfcd,39,.614,.037,.21),marble=s(0xc1b9a6,40,.4,.099,.25)
const coal=s(0x242929,9,.65,.11,.65),silver=s(0xc9c7bc,2,.27,.72,.36)
const alloy=s(0x829290,2,.42,.59,.29),oxide=s(0x794d32,22,.85,.24,.367)
const green=s(0x315351,3,.52,.188,.45),pane=s(0x4b6a74,41,.239,.4,.36)
const glass=s(0x586b68,36,.236,.56,.31),bark=s(0x786653,27,.77,.063,.7)
const gloom=s(0x14171a,27,.96,.01),concrete=s(0x6f6a60,0,.88,.02,.2)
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
           b.link(prev,p,h*.15,mat,.19)
           if(late)b.link([prev[0],prev[1],z+.093],[p[0],p[1],z+.093],h*.071,tint(porcelain,.58),.038)
         }
         prev=p
       }
     }
   }
 }
}
// Self-sown birches. The seed selects model, turn and colour.
export function birch(b,u,y,v,height,seed){
 b.tree(height<6?'young':'birch',u,y,v,height,{seed,autumn:.25+.6*((seed*.377)%1),full:.8+.2*((seed*.713)%1)})
}
// Small saloon with a pressed steel body. Body, glass and trim are meshes from street-meshes.js.
const windscreen=s(0x232a2d,3,.06,.12,6),shade=s(0x101112,9,.8,.02,.36),hub=s(0xa9aca8,3,.4,.5,4),lens=s(0xe9ebe4,3,.12,.05),red=s(0x8e1d14,3,.17,.02),amber=s(0xc46a1c,3,.2,.02)
export function sedan(b,x,z,colour){
 const M=b.shape.bind(b),C=b.cyl.bind(b),paint=s(colour,3,.24,.04,2.5)
 b.group(x,0,z,rot(x<0?PI:0),()=>{
  M('carBody',0,0,0,1,1,1,paint);M('carGlass',0,0,0,1,1,1,windscreen);M('carTrim',0,0,0,1,1,1,silver);M('carDark',0,0,0,1,1,1,shade)
  for(const u of [-axle,axle])for(const k of [-1,1]){const r=k<0?rot(PI):rot();M('carTyre',u,.3,k*.69,1,1,1,shade,r);M('carHub',u,.3,k*.69,1,1,1,hub,r)}
  for(const k of [-1,1]){
   C(-2.05,.682,k*.585,.092,.05,silver,rot(0,0,H));C(-2.073,.682,k*.585,.08,.018,lens,rot(0,0,H))
   b.box(-2.04,.53,k*.6,.02,.045,.16,amber)
   b.box(2.036,.66,k*.62,.02,.12,.2,red);b.box(2.037,.66,k*.495,.02,.12,.05,amber)
   b.sign(k*2.112,.5,0,.44,.1,135,rot(k*H))
  }
  b.link([-.62,.93,-.77],[-.62,.99,-.84],.014,silver);b.box(-.62,1.0,-.87,.035,.085,.13,silver)
 })
}
/** City bus. The colours follow the red and cream of the period. */
export function bus(b,x,z,a,low=0xa5271f,high=0xe6dcc0){
 const M=b.shape.bind(b)
 b.group(x,0,z,rot(a),()=>{
  M('busLower',0,0,0,1,1,1,s(low,3,.3,.04,3));M('busUpper',0,0,0,1,1,1,s(high,3,.34,.03,3))
  M('busGlass',0,0,0,1,1,1,s(0x46545b,3,.05,.55,6));M('busTrim',0,0,0,1,1,1,silver);M('busDark',0,0,0,1,1,1,shade)
  for(const u of busAxles)for(const k of [-1,1]){const r=k<0?rot(PI):rot();M('carTyre',u,.47,k*1.03,1.57,1.57,1.9,shade,r);M('carHub',u,.47,k*1.05,1.6,1.6,1.6,hub,r)}
  for(const k of [-1,1]){
   b.cyl(-5.49,.86,k*.86,.13,.05,silver,rot(0,0,H));b.cyl(-5.515,.86,k*.86,.112,.02,lens,rot(0,0,H));b.box(-5.47,.62,k*.86,.03,.07,.18,amber)
   b.box(5.48,.9,k*.98,.03,.3,.12,red);b.box(5.48,.68,k*.98,.03,.1,.12,amber)
   b.shape('pad',k*5.5,.47,0,.14,.2,2.36,s(0xb9bbb5,3,.5,.3,1));b.sign(k*5.585,.47,0,.52,.11,135,rot(k*H))
   b.link([-5.45,2.3,k*1.12],[-5.72,2.25,k*1.38],.022,shade);b.shape('pad',-5.74,2.08,k*1.4,.05,.36,.18,shade)
  }
  b.box(-5.5,2.76,0,.06,.24,1.5,shade);b.sign(-5.535,2.76,0,1.4,.2,102,rot(-H),.3)
  // Grille, wipers, screen frame, side indicators and the seam lines of the front.
  for(let i=0;i<6;i++)b.box(-5.5,.86+i*.05,0,.03,.018,.92,i%2?silver:shade);b.box(-5.5,1.21,0,.03,.02,2.0,silver);b.box(-5.505,1.02,.74*0,.01,.3,.012,shade)
  for(const k of [-1,1]){b.link([-5.53,1.36,k*.18],[-5.56,1.8,k*.74],.011,shade);b.box(-5.555,1.62,k*.52,.012,.012,.62,shade,rot(0,-k*.66));b.box(-5.46,1.06,k*1.13,.05,.07,.12,amber)}
  b.box(1.4,3.05,0,1.1,.09,.8,s(high,3,.4,.03,2));b.box(-2.2,3.05,0,1.1,.09,.8,s(high,3,.4,.03,2))
 })
}
/** Lorry on a common chassis: 'fire' carries crew cab, tank and ladders, 'flat' a tilt over timber boards. */
export function lorry(b,x,z,a,kind='flat',lights=false){
 const M=b.shape.bind(b),B=b.box.bind(b),C=b.cyl.bind(b),fire=kind==='fire'
 const paint=s(fire?0xb3201a:0x4f6f78,3,.32,.04,.35),white=s(0xe4e2d8,3,.36,.03,.35),planks=s(0x5d7168,27,.72,.03,.6)
 b.group(x,0,z,rot(a),()=>{
  M('lorryCab',0,0,0,1,1,1,paint);M('lorryGlass',0,0,0,1,1,1,windscreen);M('lorryDark',0,0,0,1,1,1,shade)
  for(const k of [-1,1]){
   B(.55,.72,k*.42,7.0,.2,.08,shade)
   M('carTyre',lorryAxles[0],.5,k*.93,1.67,1.67,1.8,shade,k<0?rot(PI):rot());M('carHub',lorryAxles[0],.5,k*.95,1.7,1.7,1.4,fire?hub:paint,k<0?rot(PI):rot())
   for(const o of [.74,1.02]){M('carTyre',lorryAxles[1],.5,k*o,1.67,1.67,1.6,shade,k<0?rot(PI):rot())}
   M('carHub',lorryAxles[1],.5,k*.96,1.7,1.7,.9,fire?hub:paint,k<0?rot(PI):rot())
   C(-3.0,1.06,k*.86,.24,.1,silver,rot(0,0,H));C(-3.055,1.06,k*.86,.2,.02,lights?lit(0xffe2b0,5):lens,rot(0,0,H))
   B(3.95,.82,k*.98,.05,.13,.22,lights?lit(0xff2a14,1.6):red)
   b.link([-1.55,1.86,k*1.0],[-1.75,1.98,k*1.27],.02,shade);M('pad',-1.76,1.98,k*1.31,.04,.3,.17,shade)
  }
  M('pad',-3.24,.66,0,.12,.2,2.36,fire?white:shade);B(-3.31,.66,0,.02,.11,.52,white);b.sign(-3.325,.66,0,.5,.1,135,rot(-H))
  if(!fire){
   B(1.72,1.06,0,4.5,.09,2.36,planks)
   for(const k of [-1,1])for(let i=0;i<3;i++)B(1.72,1.2+i*.2,k*1.17,4.5,.185,.04,planks)
   for(const x of [-.53,3.97])for(let i=0;i<3;i++)B(x,1.2+i*.2,0,.04,.185,2.3,planks)
   for(let i=0;i<5;i++)for(const k of [-1,1])B(-.4+i*1.06,1.36,k*1.2,.06,.7,.03,shade)
   const tilt=s(0x5c6248,28,.86,.02,.5)
   M('pad',1.72,2.24,0,4.52,1.28,2.38,tilt);for(let i=0;i<5;i++)M('pad',-.4+i*1.06,2.25,0,.05,1.3,2.41,tint(tilt,.85))
  }else{
   // Crew cab, then the tank body with lockers behind roller shutters.
   M('pad',.36,1.58,0,1.36,1.7,2.1,paint);for(const k of [-1,1]){M('pad',.36,1.9,k*1.042,.9,.52,.03,windscreen);B(-.2,1.5,k*1.052,.012,1.4,.01,shade);B(.92,1.5,k*1.052,.012,1.4,.01,shade)}
   M('pad',2.5,1.45,0,2.86,1.34,2.3,paint)
   for(const k of [-1,1]){
    B(1.95,1.32,k*1.153,5.9-3.1,.17,.014,white)
    for(const x of [1.72,2.6,3.45]){B(x,1.62,k*1.152,.78,.44,.014,s(0x8b1712,3,.4,.1,2));B(x,1.5,k*1.165,.13,.03,.02,silver)}
    // Suction hoses in trays, ladder on the roof.
    b.link([1.2,2.2,k*.92],[3.85,2.2,k*.92],.15,shade)
    b.link([-1.15,2.62,k*.24],[3.95,2.62,k*.24],.055,silver)
   }
   for(let x=-.95;x<3.9;x+=.36)B(x,2.62,0,.035,.03,.48,silver)
   for(const x of [-.6,3.3])B(x,2.5,0,.06,.24,1.0,silver)
   C(2.5,2.3,0,.5,.34,paint);b.link([2.5,2.45,0],[1.75,2.62,.0],.09,silver)
   for(const k of [-1,1]){C(-1.05,2.5,k*.55,.17,.14,lights?lit(0x2e6bff,7):s(0x274fa8,3,.15,.05));C(-1.05,2.42,k*.55,.2,.04,silver)}
   B(4.0,1.2,0,.03,.8,1.1,s(0x8b1712,3,.4,.1,2));C(4.02,1.0,.0,.3,.06,silver,rot(0,0,H))
  }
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
       if(!late||R()>.86)b.shape('globe',u+k*.58,5.208,v,.52,.52,.52,lit(0xffedca,late?.032:.79))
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
           // Open bay: dark room, a slab edge or column behind it, shards in the frame.
           B(u,y,face-1.12,1.611,1.895,.03,gloom)
           if(j%2)B(u,y+.72,face-1.06,1.6,.2,.06,concrete)
           if(R()>.72)B(u+R()-.5,y,face-1.04,.22,1.89,.05,concrete)
           if(R()>.62){const q=.12+R()*.3;B(u+(R()-.5)*.8,y-.88+q*.3,face-.62,.35+R()*.5,q,.015,pane,rot(0,0,(R()-.5)*.22))}
         }
         if(!late||R()>.12)B(u,y-.916,face-.59,1.55,.062,.087,steel)
       }
       if(!late||R()>.47)B(u,2.212,face,1.49,3.044,.083,pane)
       else B(u,2.212,face-.35,1.52,3.05,.03,gloom)
       B(u,.901,face+.036,1.481,.491,.134,alloy)
     }
     if(edge)B(x,8.129,face-.483,pitch,1.042,.295,porcelain)
     if(!late||R()>.1)B(x,8.932,face-.594,.067,7.481,.169,steel)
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

/** Rear and side walls: pilasters, windows, stage gate, fire escape, ducts, wear. Division assumed. n takes small pieces. */
export function palaceWalls(b,n,late){
 const R=rng(77103),range=(a,c)=>a+(c-a)*R(),kind=late?4:3,along=rot(0,0,PI/2),facing=rot(0,PI/2)
 const rib=s(late?0xa8a294:0xc4beae,0,.82,.02,.4),plinth=s(late?0x6d685e:0x7f7a70,12,.9,.02,.5),flash=s(late?0x7d6a55:0x8f989a,kind,.45,.5,.4),dark=s(0x2b3134,3,.6,.2,.4),frame=s(late?0x8b8374:0xd9d7cb,kind,.55,.05,.4),paint=s(late?0x6b5a48:0x54705f,kind,.55,.1,.4),stain=s(late?0x9d9482:0xc6bda8,7,.95,.01,.6),brick=s(0x8f5a45,7,.93,.01,.8),rubber=s(0x202324,3,.7,.05,.4),curtain=s(0xe2dccb,3,.85,0,.6),sill=s(late?0x877e6d:0xa9b0b0,kind,.5,.3,.4)
 const B=b.box.bind(b),C=b.cyl.bind(b),b2=n.box.bind(n),c2=n.cyl.bind(n),l2=n.link.bind(n),m2=n.shape.bind(n)
 const both=(x,z,a,f)=>b.group(palace.x,0,palace.z,rot(palace.a),()=>n.group(palace.x,0,palace.z,rot(palace.a),()=>b.group(x,0,z,rot(a),()=>n.group(x,0,z,rot(a),f))))
 const window=(u,y,w,h,shut)=>{
  B(u,y,.06,w+.2,h+.2,.12,frame);B(u,y,.125,w,h,.012,late&&R()<.55?dark:pane)
  for(let q=1;q<3;q++)b2(u-w/2+q*w/3,y,.15,.055,h,.05,frame);b2(u,y+h*.2,.15,w,.05,.05,frame)
  B(u,y-h/2-.12,.17,w+.36,.06,.34,sill);b2(u,y+h/2+.16,.1,w+.3,.12,.2,rib)
  if(!late&&R()<.5)for(const k of [-1,1])m2('curtain',u+k*w*.35,y,.145,w*.24,h*.96,.03,curtain)
  for(const k of [-1,1])if(R()<.75)b2(u+k*(w/2+.08),y-h/2-.15-.55,.004,range(.03,.08),range(.6,1.5),.006,stain)
  if(shut)for(let q=0;q<w/.16;q++)c2(u-w/2+.08+q*.16,y,.24,.011,h,dark)
 }
 const extra={
  // Tall gate for scenery with a wicket, ramp and canopy.
  gate(u){B(u,2.45,.1,4.3,4.9,.2,rib);B(u,2.35,.16,3.7,4.6,.14,dark);for(const k of [-1,1]){B(u+k*.93,2.35,.26,1.8,4.5,.08,paint);for(const y of [.4,1.8,3.2,4.4])b2(u+k*.93,y,.32,1.7,.1,.05,flash);l2([u+k*.12,.5,.33],[u+k*1.74,1.7,.33],.07,flash);l2([u+k*.12,3.1,.33],[u+k*1.74,1.9,.33],.07,flash);for(const y of [.7,2.3,3.9])c2(u+k*1.8,y,.3,.05,.3,dark)}
   b2(u+1.2,1.05,.33,.8,1.95,.03,paint);c2(u+.9,1.05,.38,.02,.16,flash);B(u,.05,1.5,4.6,.1,3,plinth);B(u,5.25,1.05,5,.16,2.1,rib);for(const k of [-1,1])l2([u+k*2.3,6.6,.1],[u+k*2.3,5.35,1.95],.05,dark);m2('globe',u,5.02,1.2,.3,.22,.3,frame)},
  // Fire escape: hangs above head height, with a short drop ladder.
  stair(u,h){let y=3.05,k=1;for(;y<h-1;y+=3.1,k=-k){B(u+k*2.2,y,.75,1.5,.07,1.2,flash);for(const q of [-.68,.68])l2([u+k*2.2+q,y-.75,.06],[u+k*2.2+q,y,1.25],.05,flash)
     for(const v of [.08,.52,.98])l2([u+k*2.2-.7,y+v,1.33],[u+k*2.2+.7,y+v,1.33],.035,dark);for(const q of [-.7,.7])l2([u+k*2.2+q,y,1.33],[u+k*2.2+q,y+1,1.33],.035,dark)
     B(u+k*2.2,y+1.05,.08,.95,2.05,.09,paint)
     if(y+3.1<h-1){const a=[u+k*1.5,y],e=[u-k*1.5,y+3.1];for(const v of [.35,1.15])l2([a[0],a[1],v],[e[0],e[1],v],.12,flash);l2([a[0],a[1]+.95,1.15],[e[0],e[1]+.95,1.15],.035,dark);for(let i=1;i<14;i++)b2(a[0]+(e[0]-a[0])*i/14,y+3.1*i/14,.75,.26,.025,.8,flash)}}
   for(const q of [-.2,.2])l2([u+2.75+q,2.1,1.3],[u+2.75+q,4,1.3],.03,dark);for(let i=0;i<5;i++)l2([u+2.55,2.2+i*.32,1.3],[u+2.95,2.2+i*.32,1.3],.022,dark)},
  // Air duct of the hall with clamps, bends and a hood.
  duct(u,h){B(u,h/2+1.6,.42,.9,h-3.2,.62,flash);for(let y=3.4;y<h;y+=1.6)b2(u,y,.42,1,.07,.72,dark);B(u,2.6,.6,1.3,1.2,.95,flash);for(let i=0;i<9;i++)b2(u,2.12+i*.12,1.09,1.2,.02,.07,dark,rot(0,.6));B(u,h+.35,.2,1.1,.9,1.2,flash)},
  louvres(u){for(const y of [2.2,3.9]){B(u,y,.08,2.2,1.2,.14,dark);for(let i=0;i<10;i++)b2(u,y-.5+i*.11,.17,2.1,.02,.1,flash,rot(0,.6))}},
  ladder(u,h){for(const q of [-.24,.24])B(u+q,h/2+1.4,.36,.05,h-1.4,.04,flash);for(let y=2.3;y<h+1;y+=.32)c2(u,y,.36,.014,.48,flash,along);for(let y=4.6;y<h+1.2;y+=1.2)m2('hoop',u,y,.7,.74,.06,.74,flash)},
  door(u){B(u,1.3,.1,1.7,2.6,.2,rib);B(u,1.2,.2,1.4,2.35,.06,paint);b2(u,1.2,.24,.03,2.3,.02,dark);c2(u+.1,1.1,.28,.018,.2,flash);B(u,2.75,.6,2.1,.1,1.2,rib);B(u,.08,.75,2,.16,1.4,plinth);m2('globe',u+1.05,2.35,.2,.18,.2,.18,frame)},
 }
 /** One wall: centre, direction, length, top, foot, rows of windows, pieces at positions along it. */
 function wall(x,z,a,len,top,{foot=0,rows=[],step=5.6,items=[],w=2.4}={}){both(x,z,a,()=>{
  const bays=Math.max(1,Math.round(len/step)),W=len/bays
  for(let i=0;i<=bays;i++){const u=Math.max(-len/2+.18,Math.min(len/2-.18,-len/2+i*W));B(u,(top+foot)/2,.08,.36,top-foot-.1,.2,rib)}
  if(!foot){B(0,.4,.06,len,.8,.14,plinth);b2(0,.83,.1,len,.05,.22,flash)}
  B(0,top-.18,.12,len+.2,.36,.3,rib);B(0,top+.03,.14,len+.3,.05,.42,flash)
  for(let y=foot+4.1;y<top-1.4;y+=4.2)B(0,y,.05,len,.12,.12,rib)
  for(const [i,u] of [...Array(bays)].map((_,i)=>[i,-len/2+(i+.5)*W])){
   const taken=items.some(([,q,r=2.8])=>Math.abs(q-u)<r)
   for(const [y,h,low] of rows)if(!taken&&!(y<4&&R()<.12))window(u,y,Math.min(w,W-1.3),h,low&&R()<.7)
   if(i%3===1){const p=u+W/2-.4;C(p,(top+foot)/2+.1,.27,.075,top-foot-.6,flash,undefined,'pipe');for(let y=foot+1.4;y<top;y+=2.6)c2(p,y,.27,.095,.07,dark);b2(p,top-.42,.28,.34,.32,.28,flash);if(!foot)l2([p,.42,.27],[p,.14,.6],.14,flash)}
   // Damp below the coping, renewed slabs, in 2019 fallen ones.
   for(let q=0;q<9;q++)b2(u+range(-W/2,W/2),top-.4-range(.3,.9),.0035,range(.03,.12),range(.7,1.9),.006,stain)
   if(R()<(late?.8:.2)){const y=range(foot+1.4,top-1.4),p=u+range(-W/2+.8,W/2-.8);if(late)b2(p,y,.006,range(.6,1.9),range(.5,1.2),.006,brick);else b2(p,y,.004,.6,.6,.006,rib)}
   if(!foot&&R()<.35){b2(u+W*.32,1.5,.13,.34,.5,.16,flash);c2(u+W*.32,3,.08,.018,2.6,rubber)}
  }
  for(const [k,u] of items)extra[k](u,top)
 })}
 // Main block: rear, then the ends.
 wall(-9.95,1.88,PI,65.9,13.88,{rows:[[2.3,1.5,1],[6.2,2],[10.4,2]],items:[['gate',22],['stair',5.6,5.2],['louvres',14.4],['door',-3.8],['duct',-14.8],['louvres',-20],['ladder',27.5,1]]})
 for(const k of [-1,1])wall(k*42.92,15.62,k*PI/2,27.48,13.88,{rows:[[2.3,1.5,1],[6.2,2],[10.4,2]],items:[['door',k*5.5]]})
 // Stage tower above the roof.
 wall(-31.7,4.196,PI,17.7,21,{foot:13.95,items:[['louvres',99]]});wall(-31.7,23.456,0,17.7,21,{foot:13.95})
 for(const k of [-1,1])wall(-31.7+k*8.863,13.826,k*PI/2,19.26,21,{foot:13.95,items:k>0?[['ladder',4,1]]:[]})
 // Lower wing and sports hall.
 for(const k of [-1,1])wall(29.62+k*6.58,-6.7,k*PI/2,17.37,10.85,{rows:[[2.3,1.5,1],[6.6,2.2]],items:k<0?[['door',3]]:[]})
 for(const k of [-1,1])wall(20.47+k*22.1,-25.21,k*PI/2,19.83,13.55,{rows:[[9.6,2.4]],items:[[k<0?'stair':'duct',0,5.2],['louvres',k*7]]})
 wall(10.7,-15.295,0,24.6,13.55,{rows:[[9.6,2.4]],items:[['door',5],['duct',-7]]})
 wall(39.4,-15.295,0,6.3,13.55,{rows:[[9.6,2.4]]})
}
