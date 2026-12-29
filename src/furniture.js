// Seats and tables shared by the public rooms, after common Soviet models of the
// 1970s. Each piece faces -z and stands on y = 0 of the current frame.
import {rot,PI,cos,sin} from './math.js'
import {surface as s,tint} from './geometry.js'
const tubeSteel=s(0xa9adab,2,.27,.86,.5),worn=s(0x7a5038,4,.79,.38,.42),rubber=s(0x1b1b1a,1,.86,.02,.8)
const cast=s(0x2b2c2b,2,.5,.4,.5),beech=s(0xa9713e,27,.36,.09,.3),edge=s(0x8d9391,2,.33,.8,.4)
const frame=late=>late?worn:tubeSteel
/** Stacking chair: bent steel tube with a plywood or padded seat. */
export function stackingChair(b,color,late=false,soft=false){
 b.seat()
 const m=frame(late),L=(p,q,w=.022)=>b.link(p,q,w,m),pad=(...a)=>b.shape(soft?'pillow':'pad',...a)
 for(const k of [-1,1]){
  L([k*.195,.012,-.205],[k*.18,.44,-.17]);L([k*.2,.012,.225],[k*.182,.45,.17])
  L([k*.182,.44,.17],[k*.176,.62,.196]);L([k*.176,.62,.196],[k*.168,.84,.238])
  L([k*.18,.43,-.175],[k*.182,.435,.175])
  b.cyl(k*.195,.012,-.205,.017,.024,rubber);b.cyl(k*.2,.012,.225,.017,.024,rubber)
 }
 L([-.18,.425,-.15],[.18,.425,-.15],.018);L([-.182,.425,.14],[.182,.425,.14],.018)
 pad(0,.457,-.012,.41,soft?.062:.026,.405,color,rot(0,-.045))
 pad(0,.745,.203,.4,.2,soft?.05:.022,color,rot(0,.2))
}
/** Canteen table with a laminate top and a metal edge band. */
export function canteenTable(b,w,d,top,late=false,height=.742){
 const m=frame(late)
 b.shape('pad',0,height,0,w,.028,d,top);b.box(0,height-.022,0,w-.09,.02,d-.012,edge);b.box(0,height-.022,0,w-.012,.02,d-.09,edge)
 for(const i of [-1,1])for(const j of [-1,1]){
  b.link([i*(w/2-.07),.012,j*(d/2-.06)],[i*(w/2-.11),height-.03,j*(d/2-.09)],.032,m);b.cyl(i*(w/2-.07),.014,j*(d/2-.06),.022,.028,rubber)
 }
 for(const j of [-1,1])b.link([-(w/2-.11),height-.055,j*(d/2-.09)],[w/2-.11,height-.055,j*(d/2-.09)],.026,m)
 for(const i of [-1,1])b.link([i*(w/2-.11),height-.055,-(d/2-.09)],[i*(w/2-.11),height-.055,d/2-.09],.026,m)
}
/** One place of a theatre row: tip-up cushion, padded back on a plywood shell. */
export function theatreSeat(b,width,color,{late=false,wood=beech,up=false,end=false,row=0,flatSeam=false}={}){
 if(!up)b.seat(0,0,-.02)
 const w=width-.055,pad=(...a)=>b.shape('pad',...a)
 if(up)pad(0,.6,.075,w,.42,.1,color,rot(0,.16))
 else{pad(0,.452,-.045,w,.105,.445,color,rot(0,-.07));b.box(0,.395,-.03,w-.05,.016,.38,wood,rot(0,-.07))}
 b.group(0,.73,.215,rot(0,.17),()=>{
  pad(0,.02,-.03,w,.53,.085,color);b.shape('theatreBack',0,.01,.024,.022,.6,w+.012,late?wood:s(0xb98a55,27,.34,.02,.9),rot(-PI/2))
  if(row&&!late){
   const digits=String(row)
   b.box(0,.169,.039,.153,.077,.007,beech)
   b.box(0,.169,.044,.143,.067,.004,cast)
   for(let i=0;i<digits.length;i++)b.sign((i-(digits.length-1)/2)*.042,.169,.047,.047,.057,64+Number(digits[i]),undefined,.22)
  }
  // Piping along the upper edge of the upholstery.
  b.link([-w/2+.04,.283,-.035],[w/2-.04,.283,-.035],.013,tint(color,.6),flatSeam?.012:0)
 })
 for(const k of end?[-1,1]:[-1]){
  b.box(k*width/2,.3,.03,.026,.56,.07,cast,rot(0,.05));b.box(k*width/2,.012,.02,.06,.024,.32,cast)
  b.shape('armrest',k*width/2,.632,-.02,.05,.034,.42,late?tint(wood,.8):wood)
 }
}
/** Operator's swivel chair on a five-star foot. */
export function swivelChair(b,color){
 b.seat()
 for(let i=0;i<5;i++){const a=i*1.2566,x=Math.cos(a)*.27,z=Math.sin(a)*.27;b.link([0,.12,0],[x,.07,z],.034,cast);b.cyl(x,.035,z,.028,.05,rubber,rot(0,0,1.5708))}
 b.cyl(0,.27,0,.027,.32,tubeSteel);b.cyl(0,.4,0,.09,.03,cast)
 b.shape('pillow',0,.465,0,.49,.1,.48,color);b.link([0,.41,.1],[0,.62,.29],.032,cast)
 b.shape('pillow',0,.82,.275,.45,.42,.09,color,rot(0,.14))
 for(const k of [-1,1]){b.link([k*.25,.43,.05],[k*.27,.66,.04],.024,cast);b.shape('pillow',k*.27,.68,0,.055,.04,.3,rubber)}
}
const enamelled=s(0xc9cac0,2,.36,.08,.16),chipped=s(0x8c8474,4,.7,.1,.5),ticking=s(0xcfc9b6,28,.85,.02,.5),sheetCloth=s(0xe9e6da,28,.8,.02,.6)
/** Hospital bed of bent enamelled tube, head at -x, two metres long, centred on z = 0. */
export function ironBed(b,blanket,late=false,{ward=false}={}){
 const m=late?chipped:enamelled,L=(p,q,w=.03)=>b.link(p,q,w,m)
 for(const [x,h] of [[-1,1.02],[1,.82]]){
  const P=[[0,.02,-.45],[0,h-.12,-.45],[0,h-.035,-.415],[0,h,-.33],[0,h,.33],[0,h-.035,.415],[0,h-.12,.45],[0,.02,.45]].map(p=>[x,p[1],p[2]])
  for(let i=1;i<P.length;i++)L(P[i-1],P[i])
  L([x,.5,-.45],[x,.5,.45],.022)
  for(let i=-2;i<=2;i++)L([x,.5,i*.15],[x,h,i*.15],.013)
  for(const k of [-1,1])b.cyl(x,.02,k*.45,.022,.04,rubber)
 }
 for(const k of [-1,1])b.box(0,.34,k*.44,1.98,.045,.025,m)
 if(ward){
  // Broad transverse supports are visible only along the mattress edges.
  for(let i=-6;i<=6;i++)b.box(i*.15,.345,0,.04,.01,.87,m)
  if(!late)return bedding(b,blanket,false,1.9,.86,.36)
  b.group(.05,.415,.03,rot(.03,0,.012),()=>{
   b.shape('pad',0,0,0,1.843,.13,.817,ticking)
   for(const side of [-1,1])b.box(0,.044,side*.408,1.31,.008,.012,sheetCloth)
  })
  return
 }
 for(let i=-12;i<=12;i++)b.box(i*.079,.345,0,.012,.006,.87,m)
 for(let i=-4;i<=4;i++)b.box(0,.349,i*.095,1.97,.005,.01,m)
 bedding(b,blanket,late,1.9,.86,.36)
}
/** Mattress, turned-down sheet, blanket and pillow. The blanket hangs over both long sides. */
export function bedding(b,blanket,late,len,wide,y){
 if(late){b.shape('pad',.05,y+.055,.03,len*.97,.13,wide*.95,tint(ticking,.5),rot(.03,0,.012));return}
 b.shape('pad',0,y+.07,0,len,.15,wide,ticking)
 b.shape('pad',0,y+.082,0,len*.995,.136,wide+.012,sheetCloth)
 const k=(wide*53|0)%2
 b.shape('blanket'+k,len*.135,y+.055,0,len*.74,.32,wide+.07,blanket)
 b.shape('blanket2',-len*.2,y+.066,0,len*.13,.315,wide+.09,sheetCloth)
 b.shape('cushion'+k,-len*.36,y+.215,.01,.46,.19,Math.min(.7,wide*.86),sheetCloth,rot(.05,0,-.12))
}
/** House plant in a tub, 1.1 to 1.9 m tall. In 2019 only the tub with dry stalks is left. */
const tub=s(0x7d4a34,3,.7,.03,.4),soil=s(0x33291f,0,.97,0,1),stalk=s(0x66573c),foliage=[s(0x2f5230,38,.45,.02,.5),s(0x3d6337,38,.5,.02,.5)]
export function housePlant(b,x,z,h,late=false){
 b.cyl(x,.19,z,.19,.38,tub);b.cyl(x,.385,z,.165,.012,soil);b.cyl(x,.37,z,.205,.03,tub)
 for(let i=0;i<5;i++){
  const a=i*2.4+x*3,r=.05+.03*i,top=h*(.62+.09*i),u=x+Math.sin(a)*(r+.13),v=z+Math.cos(a)*(r+.13)
  b.link([x+Math.sin(a)*.05,.36,z+Math.cos(a)*.05],late?[u,.36+(top-.36)*.5,v]:[u,top,v],.012,stalk)
  if(!late)for(let k=0;k<3;k++){const y=top-k*.24,q=.3+.07*((i+k)%3);if(y>.5)b.shape('spray',u+.07*Math.sin(a+k*2),y,v+.07*Math.cos(a+k*2),q,q*.9,q,foliage[(i+k)%2],rot(a+k*1.3,.2,.1))}
 }
}
/** Cast-iron radiator with slim sections and one riser. */
export function radiator(b,width,paint,floor=0,height=2.6,pier=0){
 const n=Math.max(5,Math.round(width/.09)),w=n*.09
 for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.09;b.shape('pad',x,.43,0,.072,.52,.13,paint);b.box(x,.43,.062,.03,.44,.016,paint)}
 for(const y of [.21,.65])b.cyl(0,y,0,.022,w,paint,rot(0,0,1.5708))
 // The riser stands on the wall beside the opening, never across the glass.
 const x=Math.max(w/2+.12,pier)
 for(const y of [.21,.65])b.cyl((w/2+x)/2,y,0,.012,x-w/2+.02,paint,rot(0,0,1.5708))
 b.cyl(x,height/2,0,.014,height,paint)
}
/** Upholstered dining chair with tapered legs. */
export function diningChair(b,wood,cover,late=false){
 b.seat()
 const L=(p,q,w)=>b.link(p,q,w,wood)
 for(const k of [-1,1]){
  L([k*.19,.0,-.2],[k*.175,.43,-.18],.034);L([k*.19,0,.24],[k*.175,.44,.18],.034);L([k*.175,.44,.18],[k*.165,.92,.265],.032)
  L([k*.18,.24,-.19],[k*.18,.24,.2],.018)
 }
 b.shape('pad',0,.425,0,.4,.05,.41,wood);if(!late)b.shape('pillow',0,.465,-.005,.41,.075,.41,cover)
 b.shape('pad',0,.89,.262,.38,.085,.024,wood,rot(0,.17));b.shape('pillow',0,.7,.222,.34,.25,.045,late?wood:cover,rot(0,.17))
}

const crock=s(0xecebe2,3,.2,.05,.1),band=s(0x3d6f8c,3,.3,.05,.2),tray=s(0x8a4a33,3,.42,.05,.3),trayB=s(0x5d6f63,3,.42,.05,.3),alu=s(0xc4c6c5,2,.33,.7,.4),glassy=s(0xc8d6d2,3,.08,.1,.1)
const soups=[s(0x9c2f28,3,.2,.05,.2),s(0xb98a3f,3,.2,.05,.2),s(0x7c7a48,3,.2,.05,.2)],mash=s(0xe4cf92,1,.8,0,.6),cutlet=s(0x6e3d20,1,.7,0,.9),crust=s(0x7a4a26,1,.8,0,.9),crumb=s(0xcaa777,1,.9,0,.9),greens=s(0x5a7a36,1,.8,0,.7),compote=s(0x9a4a35,3,.12,.1,.1),tissue=s(0xf1efe6,28,.9,0,1),tea=s(0x6b3214,3,.1,.1,.1)
/** What one guest has on the table: tray, soup, main course, bread, compote. The guest sits at +z. */
export function placeSetting(b,R,onTray=true){
 const C=(x,y,z,r,h,m)=>b.cyl(x,y,z,r,h,m,undefined,'tube'),y=onTray?.012:0,done=R()<.3
 if(onTray){b.shape('pad',0,.006,0,.42,.012,.3,R()<.6?tray:trayB);for(const k of [-1,1]){b.box(k*.205,.014,0,.012,.018,.29,tray);b.box(0,.014,k*.145,.42,.018,.012,tray)}}
 if(R()<.75){b.shape('plate',-.095,y+.02,.025,.2,.036,.2,crock);C(-.095,y+.026,.025,.072,.006,done?crock:soups[Math.floor(R()*3)]);if(!done){for(let i=0;i<4;i++)b.shape('globe',-.095+.045*Math.sin(i*1.9),y+.03,.025+.045*Math.cos(i*1.9),.018,.008,.014,i%2?greens:mash)}}
 const u=.09,v=-.035;b.shape('plate',u,y+.014,v,.21,.024,.21,crock);b.shape('ring',u,y+.024,v,.2,.004,.2,band)
 if(!done||R()<.4){b.shape('globe',u-.03,y+.03,v,.09,.045,.08,mash);b.shape('globe',u+.035,y+.03,v+.01,.085,.03,.055,cutlet);b.shape('globe',u+.01,y+.028,v-.055,.05,.022,.03,greens)}
 C(.155,y+.055,.09,.03,.105,glassy);C(.155,y+.045,.09,.026,.07,R()<.6?compote:tea)
 for(const [x,a] of [[-.01,.1],[.012,-.05]]){b.box(x,y+.012,.06,.006,.004,.13,alu,rot(a));b.shape('globe',x+.01*(a>0?-1:.4),y+.013,-.012,.026,.006,.036,alu)}
 for(let i=0,n=Math.floor(R()*3);i<n;i++)b.group(-.14+.04*i,y+.012+.014*i,-.1,rot(R()*2),()=>{b.shape('pad',0,0,0,.09,.014,.065,crumb);b.box(0,0,.032,.088,.015,.005,crust)})
}
/** Middle of a canteen table: napkins, salt and pepper, mustard. */
export function cruet(b,R){
 b.cyl(0,.04,0,.028,.08,glassy,undefined,'tube');for(let i=0;i<4;i++)b.group(0,.09,0,rot(i*1.6+R(),.18),()=>b.shape('pad',0,.012,.008,.055,.07,.003,tissue))
 for(const k of [-1,1]){b.cyl(k*.065,.028,.02,.016,.05,crock);b.cyl(k*.065,.058,.02,.014,.012,alu)}
}
/** Hat and coat stand with what guests have left on it. */
export function coatStand(b,x,z,R,late=false){
 b.cyl(x,.02,z,.24,.04,cast);b.link([x,0,z],[x,1.78,z],.045,late?worn:beech)
 for(let i=0;i<6;i++){const a=i*Math.PI/3,X=x+Math.sin(a)*.2,Z=z+Math.cos(a)*.2;b.link([x,1.6,z],[X,1.72,Z],.02,late?worn:beech)
  if(!late&&R()<.75){const m=s([0x4b4a52,0x7a5b3e,0x2f3d52,0x6b2f2a,0x8d8468,0x3f4c45][Math.floor(R()*6)],28,.88,0,1),l=.8+.3*R();b.group(X-Math.sin(a)*.02,1.715,Z-Math.cos(a)*.02,rot(a+(R()-.5)*.5),()=>b.shape('coatHung'+i%2,0,0,0,.95,l,1.1,m))}}
}

export function rotaryPhone(b){
 const B=b.box.bind(b),C=b.cyl.bind(b),G=b.group.bind(b),M=b.shape.bind(b),L=b.link.bind(b)
 const black=s(0x1a1d1e,3,.35,.05,1),bezel=s(0x1e2223,3,.42,.1,.5),cord=s(0x17191a,3,.6,0,1)
 const ivory=s(0xd9d3bd,3,.4,.02,1),steel=s(0xa9afae,2,.3,.75,.4),face=s(0xeee9da,3,.7,0,1),pit=s(0x0f1212,3,.9,0,1)
 // Bakelite handset in a cradle, finger wheel and a short curled lead.
 B(0,.013,0,.205,.026,.17,black)
 B(0,.04,0,.186,.035,.154,bezel,rot(0,-.12))
 G(0,.057,-.027,rot(0,-.12),()=>{
  C(0,.001,0,.052,.005,ivory,undefined,'tube')
  C(0,.005,0,.049,.004,steel,undefined,'tube')
  C(0,.008,0,.023,.003,black)
  C(0,.01,0,.016,.002,face)
  for(let k=0;k<10;k++){
   const a=.55+k*.52
   C(.037*sin(a),.008,.037*cos(a),.008,.003,pit)
  }
 })
 for(const f of [-1,1]){
  B(f*.066,.069,.052,.018,.05,.032,black)
  C(f*.101,.084,.052,.033,.039,cord)
  C(f*.101,.065,.052,.036,.009,bezel)
 }
 M('pillow',0,.102,.052,.235,.031,.041,black)
 let last=[-.101,.084,.052]
 for(let k=0;k<=30;k++){
  const t=k/30,a=t*10*PI
  const q=[-.143-.034*sin(t*PI)+.009*cos(a),.071-.063*t+.008*sin(a),.05-.095*t]
  L(last,q,.005,cord);last=q
 }
 L(last,[-.099,.016,-.045],.005,cord)
}
