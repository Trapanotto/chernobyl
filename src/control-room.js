// Control room of Unit 4. Known from photographs: pale panels in a shallow arc, a round
// board of position dials, a second round board of channel tiles, recorders in rows and
// three desks for reactor, unit and turbine. The order of the single instruments, their
// readings and the lit windows are invented.
import {rotaryPhone} from './furniture.js'
import {surface as s,lit} from './geometry.js'
import {PI,TAU,rot,rng,sin,cos} from './math.js'
const H=PI/2,facing=rot(0,H)

/** Builds the room in the local frame of the corridor group: x 4 to 21, z 23 to 39. */
export function controlRoom(b,era,block){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),G=b.group.bind(b),W=b.wire.bind(b),S=b.sign.bind(b)
 const M=(mesh,x,y,z,w,h,d,m,r)=>b.shape(mesh,x,y,z,w,h,d,m,r)
 const late=era===2,rnd=rng(1905),range=(a,c)=>a+(c-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],lost=p=>late&&rnd()<p
 const paint=late?4:3
 const panel=s(late?0xa79f86:0xcfd0c2,paint,.44,.06,.3),frame=s(late?0x7e7868:0x9ea398,paint,.42,.2,.3),plinth=s(0x3b4143,3,.6,.2,.4)
 const bezel=s(0x1e2223,3,.42,.1,.5),face=s(late?0xb9b196:0xeeebdc,3,.4,0,1),paper=s(late?0xa89a78:0xdfe3cf,3,.7,0,1),steel=s(0xa9afae,3,.3,.75,.4),pit=s(0x0f1212,3,.9,0,1)
 const deskTop=s(late?0x8f8872:0xb9beb0,paint,.36,.06,.3),wood=s(0x6d4a2e,27,.5,0,.6),glassy=s(0x303c3b,3,.12,.05,1),leather=s(0x24282a,55,.45,.3,1),cord=s(0x17191a,3,.6,0,1)
 const red=s(0xa8281d,3,.35,.02,1),black=s(0x1a1d1e,3,.35,.05,1),green=s(0x2f6b4a,3,.4,.02,1),blue=s(0x2d5a86,3,.4,.02,1),amber=s(0xc98f2b,3,.4,.02,1),grey=s(0x7f8683,3,.4,.05,1),ivory=s(0xd9d3bd,3,.4,.02,1)
 const glow=(c,p)=>late?s(0x4c4a3f,3,.3,0,1):lit(c,p)
 const white=glow(0xfff2cf,1.35),hot=glow(0xff4a2c,1.6),gold=glow(0xffb84a,1.5),mint=glow(0x7fe0a0,1.1),dim=s(late?0x716b58:0xb5b19c,3,.25,0,1),dimRed=s(0x7a3428,3,.25,0,1),dimGreen=s(0x496a55,3,.25,0,1)
 const alarm=era===1?.55:.1

 // --- Instruments on a board. z = 0 is the face of the board. ---
 const hole=(x,y,w,h)=>{B(x,y,.004,w,h,.008,pit);if(rnd()<.4)for(let k=0;k<3;k++)W([x+range(-.3,.3)*w,y,.01],[x+range(-.8,.8)*w,y-range(.12,.4),range(.02,.09)],.03,.006,pick([cord,red,blue,ivory]),4)}
 function dial(x,y,r){
  if(lost(.3)){C(x,y,.003,r*.9,.006,pit,facing,'pipe');return}
  C(x,y,.012,r,.024,bezel,facing,'pipe')
  M('dialFace',x,y,.025,r*1.72,r*1.72,.001,face)
  M('dialScale',x,y,.0275,r*2,r*2,.001,black)
  const a=range(-2.2,2.2);M('sheet',x+sin(a)*r*.36,y+cos(a)*r*.36,.0285,r*.082,r*.78,.001,black,rot(0,0,-a))
 }
 function meter(x,y,w,h){
  if(lost(.3))return hole(x,y,w*.9,h*.9)
  B(x,y,.014,w,h,.028,bezel);M('sheet',x,y+h*.06,.029,w*.82,h*.66,.001,face)
  const upright=h>w*1.3
  if(upright)M('meterScale',x-w*.22,y+h*.064,.031,h*.544,w*.3,.001,black,rot(0,0,H))
  else M('meterScale',x,y+h*.24,.031,w*.68,h*.13,.001,black)
  const v=range(-.25,.3)
  if(upright)M('sheet',x+w*.1,y+h*(.06+v),.032,w*.4,h*.02,.001,red)
  else M('sheet',x+w*v*.55,y+h*.02,.032,w*.013,h*.46,.001,black,rot(0,0,-v*1.5))
  M('sheet',x,y-h*.38,.029,w*.4,h*.06,.001,ivory)
 }
 // The six recorders facing the inspection point share their actual pen
 // coordinates with the magnifier. Missing instruments leave an empty slot.
 const strips=Array(6).fill(null)
 function recorder(x,y,w=.32,h=.36,slot=-1){
  if(lost(.45))return hole(x,y,w*.9,h*.9)
  B(x,y,.028,w,h,.056,bezel);B(x-w*.06,y,.057,w*.72,h*.8,.003,paper)
  const center=x-w*.06,dy=h*.068
  M('gridPaper',center,y,.0595,w*.72,h*.8,.001,green)
  // Printed traces lie on the page. Slight overlap joins adjacent strokes.
  let v=range(-.15,.15)
  if(slot>=0)strips[slot]=[v]
  for(let k=0;k<11;k++){
   const q=v+range(-.05,.05),dx=(q-v)*w
   M('sheet',center+(v+q)*w*.5,y-h*.38+(k+.5)*dy,.061,.0035,Math.hypot(dx,dy)+.001,.001,k%2?red:blue,rot(0,0,-Math.atan2(dx,dy)))
   if(slot>=0)strips[slot].push(q)
   v=q
  }
  if(slot>=0){
   // Spools, guide rails, pen carriage, feed knob and knurled catches.
   for(const k of [-1,1]){
    C(center,y+k*h*.406,.066,.009,w*.742,late?grey:steel,rot(0,0,H))
    B(center+k*w*.373,y,.067,.007,h*.82,.013,frame)
    for(const j of [-1,1])C(x+k*w*.46,y+j*h*.455,.059,.006,.009,steel,facing)
   }
   const head=center+v*w
   B(center,y+h*.368,.076,w*.715,.005,.006,steel)
   B(head,y+h*.368,.079,.026,.014,.009,black)
   B(head,y+h*.351,.073,.008,.012,.014,blue)
   for(let j=-3;j<=3;j++)B(x+w*.393,y+j*.034,.062,j%2?.014:.023,.002,.005,grey)
   C(x+w*.39,y-.13,.068,.017,.021,black,facing)
   C(x+w*.39,y-.13,.08,.012,.004,steel,facing)
   B(x+w*.39,y-.13,.083,.003,.018,.002,black,rot(0,0,.48))
  }
  B(x+w*.39,y,.058,w*.12,h*.82,.004,face);B(x+w*.38,y+range(-.3,.3)*h,.062,w*.12,.006,.004,red);B(x,y-h*.46,.058,w*.35,h*.04,.003,ivory)
 }
 function windows(x,y,cols,rows,w=.074,h=.044){
  B(x,y,.008,cols*w+.02,rows*h+.02,.016,bezel)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const q=rnd(),m=lost(.25)?pit:q<alarm*.3?hot:q<alarm?gold:q<alarm+.05?white:q<.9?dim:q<.95?dimRed:dimGreen
   const u=x+(i-(cols-1)/2)*w,v=y+(j-(rows-1)/2)*h
   // Keep glowing lenses with the other illuminated boxes, including their side light.
   if(m[6])B(u,v,.017,w*.9,h*.86,.002,m)
   else M('sheet',u,v,.017,w*.9,h*.86,.001,m)
  }
 }
 function keys(x,y,cols,rows,step=.062,z=0){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const u=x+(i-(cols-1)/2)*step,v=y+(j-(rows-1)/2)*step,q=rnd()
   if(lost(.2)){M('dialFace',u,v,z+.001,step*.44,step*.44,.001,pit);continue}
   if(q<.56){
    B(u,v,z+.007,step*.62,step*.62,.014,pick([ivory,ivory,grey,black]))
    if(q<.2){
     const lens=pick([dimRed,dimGreen,mint,dim])
     if(lens[6])B(u,v,z+.0145,step*.34,step*.34,.002,lens)
     else M('sheet',u,v,z+.015,step*.34,step*.34,.001,lens)
    }
   }
   else if(q<.86){
    C(u,v,z+.007,step*.3,.014,steel,facing,'panelButton')
    C(u,v,z+.02,step*.21,.016,pick([red,black,black,green]),facing,'panelButton')
   }else{
    const a=range(-.8,.8),turn=rot(0,0,a)
    C(u,v,z+.006,step*.32,.012,bezel,facing,'panelButton')
    B(u,v,z+.022,step*.16,step*.52,.028,black,turn)
    M('sheet',u-sin(a)*step*.15,v+cos(a)*step*.15,z+.0368,step*.056,step*.17,.001,late?grey:ivory,turn)
   }
  }
 }
 const tag=(x,y,w=.12)=>{B(x,y,.002,w,.026,.004,ivory);M('sheet',x,y,.005,w*.7,.007,.001,black)}
 /** Flow diagram: coloured lines with pumps, valves and drums. */
 function mimic(x,y,w,h){
  B(x,y,.004,w,h,.008,s(late?0x9b957f:0xdcdccd,3,.4,.02,.4))
  const line=(p,q,m)=>B(x+(p[0]+q[0])/2,y+(p[1]+q[1])/2,.0095,Math.abs(p[0]-q[0])+.011,Math.abs(p[1]-q[1])+.011,.003,m)
  for(const [k,m] of [[-1,blue],[1,red]]){const u=k*w*.36
   for(let j=0;j<3;j++){const v=-h*.36+j*h*.19;line([k*.06,v],[u,v],m);C(x+u*.62,y+v,.013,.026,.008,ivory,facing,'pipe');M('dialRim',x+u*.62,y+v,.015,.056,.012,.056,black,facing);for(const f of [-1,1])B(x+u*.32+f*.013,y+v,.013,.02,.02,.004,m,rot(0,0,PI/4));if(rnd()<.6)C(x+u*.62,y+v+.045,.013,.009,.008,pick([mint,hot,dimGreen]),facing,'pipe')}
   line([u,-h*.36],[u,h*.3],m);line([k*.06,-h*.36],[k*.06,h*.12],m);line([u,h*.3],[k*.1,h*.3],m)
   B(x+k*w*.17,y+h*.3,.014,w*.2,.06,.012,m);B(x+k*w*.17,y+h*.3,.021,w*.18,.04,.002,ivory)
  }
  B(x,y-h*.05,.014,.1,h*.36,.012,amber);B(x,y-h*.05,.021,.08,h*.33,.002,ivory);for(let k=0;k<5;k++)B(x,y-h*.17+k*h*.06,.0225,.06,.004,.001,black)
 }

 const TOP=2.42
 /** One vertical board, 1.2 m wide. */
 function board(kind,w,inspect=false){
  B(0,.06,-.24,w,.12,.46,plinth);B(0,(TOP+.12)/2,-.26,w-.006,TOP-.12,.5,panel);B(0,TOP+.035,-.24,w,.07,.56,frame);B(0,.83,.012,w,.026,.05,frame)
  for(const f of [-1,1])B(f*(w/2-.006),(TOP+.12)/2,.004,.008,TOP-.16,.012,frame)
  for(const f of [-1,1]){B(f*w*.245,.47,.006,w*.46,.62,.012,frame);B(f*w*.245,.47,.013,w*.44,.6,.006,panel);B(f*.05,.52,.022,.014,.09,.022,steel);for(let k=0;k<5;k++)B(f*w*.245,.25+k*.022,.018,w*.27,.008,.003,pit)}
  for(const x of [-.47,.47])for(const y of [.93,2.34])C(x*w,y,.003,.008,.006,steel,facing)
  if(late&&rnd()<.12){for(let k=0;k<9;k++)W([range(-.4,.4),range(1.4,2.3),.02],[range(-.45,.45),range(.9,1.3),range(.05,.2)],range(.1,.3),.009,pick([cord,red,blue,ivory]),7)}
  if(kind==='recorders'){windows(0,2.27,13,3);for(let j=0;j<2;j++)for(let i=0;i<3;i++)recorder((i-1)*.37,1.86-j*.43,.32,.36,inspect?3*j+i:-1);for(let i=0;i<7;i++)dial((i-3)*.155,1.14,.058);keys(0,.95,16,2,.066)}
  if(kind==='meters'){windows(0,2.27,13,3);for(let j=0;j<3;j++)for(let i=0;i<6;i++){meter((i-2.5)*.18,1.96-j*.26,.14,.21);tag((i-2.5)*.18,1.835-j*.26,.1)}for(let i=0;i<8;i++){dial((i-3.5)*.135,1.24,.047)}keys(0,1.0,16,3,.066)}
  if(kind==='mimic'){windows(0,2.3,13,2);mimic(0,1.77,w-.12,.82);for(let i=0;i<5;i++)meter((i-2)*.21,1.22,.17,.17);keys(0,.98,16,3,.066)}
  if(kind==='switches'){windows(0,2.24,13,4);for(let i=0;i<4;i++)recorder((i-1.5)*.275,1.88,.25,.3);keys(0,1.42,15,5,.072);for(let i=0;i<6;i++)meter((i-2.5)*.18,1.1,.15,.15);keys(0,.94,16,1,.066)}
  if(kind==='tall'){windows(0,2.29,13,2);for(let i=0;i<8;i++){meter((i-3.5)*.136,1.92,.095,.44);tag((i-3.5)*.136,1.67,.09)}for(let i=0;i<4;i++)recorder((i-1.5)*.275,1.44,.25,.28);for(let i=0;i<8;i++)dial((i-3.5)*.135,1.16,.05);keys(0,.99,16,2,.066)}
  if(kind==='blank'){B(0,1.65,.006,w-.16,1.1,.01,frame);keys(0,1.65,12,12,.08,.011)}
 }
 /** Round boards over two fields: dials that show the rod positions, tiles for the channels. */
 function core(kind,w){
  B(0,.06,-.24,w,.12,.46,plinth);B(0,(TOP+.12)/2,-.26,w-.006,TOP-.12,.5,panel);B(0,TOP+.035,-.24,w,.07,.56,frame);B(0,.62,.012,w,.026,.05,frame)
  for(let i=0;i<4;i++){const x=(i-1.5)*w/4;B(x,.37,.01,w/4-.03,.44,.012,frame);for(let k=0;k<6;k++)B(x,.25+k*.026,.018,w*.16,.009,.003,pit)}
  const cy=1.53,R=.86;C(0,cy,.004,R+.03,.008,frame,facing,'drum');C(0,cy,.009,R+.008,.006,s(late?0x8f8a77:0xb9bdb1,3,.45,.05,.3),facing,'drum')
  if(kind==='dials'){const g=.108;for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){if(Math.hypot(i,j)*g>R-.045)continue;const x=i*g,y=cy+j*g;if((i+j)&1){C(x,y,.014,.012,.008,rnd()<.2?gold:dim,facing);B(x,y-.024,.014,.04,.012,.003,ivory)}else{M('dialRim',x,y,.03,.094,.03,.094,pick([black,black,black,red,green,amber]),facing);G(0,0,.008,rot(),()=>dial(x,y,.043))}}}
  else{const g=.0355;for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){if(Math.hypot(i,j)*g>R-.01)continue;const key=((i%4)+4)%4===2&&((j%4)+4)%4===2,q=rnd();if(lost(.06))continue
   B(i*g,cy+j*g,.015,g*.9,g*.9,.012,key?pick([red,green,amber,blue]):q<.03?(era===1?hot:gold):q<.045?white:ivory)}}
  for(const f of [-1,1]){const x=f*(w/2-.14);for(let k=0;k<4;k++)k%2?dial(x,.98+k*.36,.06):meter(x,.98+k*.36,.17,.17);windows(x,2.32,3,2,.07,.04);keys(x,.76,3,1,.066)}
 }

 // Arc of boards. The two straight wings run towards the entrance.
 const cx=13.1,cz=31,R=6.95,n=16,step=PI/n,w=2*R*Math.tan(step/2),order=['switches','recorders','meters','core1',null,'recorders','tall','core2',null,'mimic','meters','mimic','recorders','tall','switches','meters']
 for(let i=0;i<n;i++){
  if(order[i]===null)continue
  const wide=order[i].startsWith('core'),t=-H+(i+(wide?1:.5))*step,r=wide?R/cos(step/2)*cos(step)*1.0:R,x=cx+r*cos(t),z=cz+r*sin(t)
  G(x,0,z,rot(Math.atan2(-cos(t),-sin(t))),()=>wide?core(order[i]==='core1'?'dials':'tiles',2*w*cos(step/2)):board(order[i],w,i===5))
  const reach=wide?1.5:.95;block(x+.42*cos(t),z+.42*sin(t),.75+reach*Math.abs(sin(t))*.75,.75+reach*Math.abs(cos(t))*.75)
 }
 for(const f of [-1,1])for(let i=0;i<5;i++){const x=cx-(i+.5)*1.36;G(x,0,cz+f*R,rot(f<0?0:PI),()=>board(['tall','meters','recorders','switches','blank'][(i+(f>0?2:0))%5],1.36));block(x,cz+f*(R+.25),1.36,.6)}
 // The wall above and behind the boards.
 const wall=s(late?0xa09a86:0xe2dfd1,late?7:3,.8,.02,.25)
 for(const f of [-1,1])B(12.37,2.6,31+f*7.72,17.2,5.2,.04,wall)
 B(20.74,2.6,31,.04,5.2,15.4,wall)
 // Keep the illustrative hand positions and numerals of atlas cell 7.
 G(20.72,3.55,31,rot(-H),()=>{
  C(0,0,.045,.45,.09,bezel,facing,'drum')
  S(0,0,.092,.9,.9,7)
  const unit=.9/256
  for(let i=0;i<60;i++){
   const a=i*TAU/60,length=i%5?6:14,r=(109-length/2)*unit
   M('sheet',sin(a)*r,cos(a)*r,.094,(i%5?4:6)*unit,length*unit,.001,black,rot(0,0,-a))
  }
  for(const [angle,tip,tail,width,z,m] of [[.69,65,11,9,.096,black],[2.09,95,15,7,.098,black],[2.49,102,28,3,.1,red]]){
   const r=(tip-tail)*unit/2
   M('sheet',sin(angle)*r,cos(angle)*r,z,width*unit,(tip+tail)*unit,.001,m,rot(0,0,-angle))
  }
  C(0,0,.102,.022,.009,bezel,facing)
  C(0,0,.108,.011,.005,red,facing)
 })
 S(20.7,3.55,34.2,2.3,.9,9,rot(-H))

 const rib=s(late?0x8b8371:0xcdc8b5,late?7:3,.78,.02,.3)
 const upper=(n,build)=>{for(let k=0;k<n;k++)build(k)}
 for(const f of [-1,1])G(12.6,0,31+f*7.68,rot(f<0?0:PI),()=>{B(0,2.66,.02,16,.05,.07,frame);B(0,4.86,.02,16,.09,.08,frame);upper(9,k=>{const x=-7.1+k*1.775;if(k%4===2){B(x,3.75,.02,1.5,.62,.04,frame);B(x,3.75,.042,1.38,.5,.006,pit);for(let j=0;j<12;j++)B(x,3.53+j*.04,.05,1.38,.008,.03,panel,rot(0,.6))}else{B(x,3.76,.012,1.7,2.05,.02,rib);for(let j=0;j<17;j++)B(x-.8+j*.1,3.76,.03,.045,2.0,.03,rib)}})})
 G(20.71,0,31,rot(-H),()=>{B(0,2.66,.02,15.3,.05,.07,frame);B(0,4.86,.02,15.3,.09,.08,frame);for(const x of [-6.2,-4.6,4.9,6.5]){B(x,3.76,.012,1.5,2.05,.02,rib);for(let j=0;j<15;j++)B(x-.7+j*.1,3.76,.03,.045,2.0,.03,rib)}})

 // Entrance wall: the same pale paint, a dado rail, trunking and a second set of absorbers.
 for(const [z,l] of [[26.2,6.3],[36,6]])G(3.925,0,z,rot(H),()=>{B(0,2.5,.006,l,5,.012,wall);B(0,.08,.03,l,.16,.03,plinth);B(0,1.2,.02,l,.06,.024,frame);B(0,2.66,.02,l,.05,.05,frame);for(let k=0;k<3;k++){const x=(k-1)*1.95;B(x,3.76,.018,1.8,2.05,.02,rib);for(let j=0;j<18;j++)B(x-.85+j*.1,3.76,.035,.045,2,.03,rib)}for(const x of [-1.2,1.6]){C(x,2.0,.03,.012,1.3,frame);B(x,1.42,.03,.1,.1,.05,ivory)}})
 B(3.935,4.3,31,.02,1.7,3.6,wall)

 // Floor of pale vinyl tiles with a metal cable cover, suspended ceiling.
 B(12.38,.004,31,17.0,.008,15.5,s(late?0x8f8872:0xb7b19c,8,.34,.03,.42))
 for(let i=0;i<14;i++)B(5+i*1.12,.0105,31,.012,.004,15.4,frame)
 const tile=s(late?0xa59f8b:0xe9e7da,late?7:3,.86,0,.6)
 for(let i=0;i<14;i++)for(let j=0;j<13;j++){if(lost(.3))continue;B(4.6+i*1.2,5.0+(late?range(-.02,.02):0),23.7+j*1.2,1.18,.03,1.18,tile,late&&rnd()<.1?rot(0,range(-.15,.15)):undefined);if((i+j)%4===1)for(let q=0;q<4;q++)B(4.6+i*1.2,4.982,23.4+j*1.2+q*.2,.6,.004,.03,bezel)}

 // --- Desks --------------------------------------------------------------------
 /** One desk segment. The operator sits at -z and looks towards +z. */
 function segment(w,desk,kind){
  const side=desk+kind-1
  B(0,.38,.12,w,.76,.62,panel);B(0,.05,.12,w-.02,.1,.56,plinth);for(const f of [-1,1]){B(f*w*.24,.4,-.196,w*.45,.6,.014,frame);B(f*w*.24,.4,-.205,w*.42,.56,.008,panel);B(f*.05,.6,-.215,.014,.08,.02,steel)}
  for(let k=0;k<6;k++)B(0,.2+k*.03,.437,w*.6,.012,.005,pit)
  B(0,.775,-.02,w,.04,.98,deskTop);B(0,.775,-.515,w,.05,.02,wood)
  // Sloping key field, then the riser with meters.
  G(0,.87,.02,rot(PI,-H+.24),()=>{ // local z points out of the slope
   B(0,0,-.03,w-.02,.56,.05,panel)
   for(let j=0;j<3;j++)keys(0,-.18+j*.15,Math.floor((w-.12)/.066),2,.066,-.005)
  })
  G(0,.93,.29,rot(PI),()=>{B(0,.13,-.09,w,.36,.18,panel);B(0,.32,-.09,w+.01,.03,.22,frame);const c=Math.floor((w-.06)/.2);for(let i=0;i<c;i++)(i+side)%3?meter((i-(c-1)/2)*.2,.18,.16,.17):dial((i-(c-1)/2)*.2,.18,.075);windows(0,.035,Math.floor((w-.08)/.074),1)})
  // Keep the same random draw for the other furniture in the abandoned room.
  const phone=kind===1&&!lost(.5)
  if(late){
   if(kind===1){
    B(-.22,.796,-.36,.22,.002,.17,s(0xaca791,4,.83,.08,.5))
    C(-.37,.797,-.32,.014,.004,pit)
    L([-.37,.80,-.32],[-.43,.803,-.533],.006,cord)
    W([-.43,.803,-.533],[-.40,.68,-.55],.025,.006,cord,6)
   }
   return
  }
  if(phone)G(-.23,.795,-.36,rot(-.06),()=>rotaryPhone(b))
  if(kind===2){
   G(.12,.796,-.374,rot(.07),()=>{
    B(0,.006,0,.30,.012,.21,wood)
    B(0,.015,0,.28,.006,.194,face)
    B(0,.021,.085,.115,.007,.019,steel)
    for(let j=0;j<8;j++)B(0,.019,.06-j*.018,.262,.001,.0013,grey)
    for(const x of [-.112,-.062,.074,.124])B(x,.019,0,.0013,.001,.146,grey)
    for(let j=0;j<6;j++)B(.04,.020,.052-j*.018,.032+(j%3)*.016,.001,.003,blue,rot(.045))
   })
   L([.3,.8,-.4],[.42,.8,-.31],.009,blue)
   // Each shift station has its own cup. The middle one lies on the writing ledge in April.
   const cup=[face,ivory,blue][desk],tipped=era===1&&desk===1
   const tea=s(0x582e12,3,.12,0,1),stripe=desk===2?ivory:blue
   G(-.33+desk*.036,tipped?.831:.838,-.36,rot(.42*desk,tipped?-H:0),()=>{
    C(0,0,0,.036,.085,cup,undefined,'mug')
    for(const y of [.023,.031])C(0,y,0,.0347+y*.05,y>.03?.005:.002,stripe,undefined,'ring')
    let p=[.03,-.024,0]
    for(let i=1;i<=8;i++){
      const a=PI*i/8,q=[.03+.029*sin(a),-.024*cos(a),0]
      L(p,q,.009,cup)
      p=q
    }
    if(tipped)C(0,-.041,0,.028,.003,cup,undefined,"tube")
    else C(0,.032,0,.032,.004,tea,undefined,'tube')
   })
   if(tipped)G(-.294,.795,-.36,rot(.42+PI),()=>{
     // The wet edge starts at the lip and spreads towards the desk edge.
     M('tube',0,.0006,.071,.084,.001,.081,tea)
     M('tube',-.027,.0008,.09,.051,.001,.056,tea)
     for(const [x,z,r] of [[.052,.078,.006],[-.062,.114,.004],[.029,.121,.008]])C(x,.0007,z,r,.001,tea)
   })
  }
  if(kind===0){
   if(desk===1){
    // Cloth-bound shift journal, ruled pages and a red ribbon in the gutter.
    G(0,.795,-.375,rot(.025),()=>{
     B(0,.005,0,.38,.01,.235,green)
     // Flat ink on the page. Keep this illustrative handwriting independent
     // of the random stream used for instrument readings and room damage.
     const mark=(x,z,w,h,m,a=0)=>M('sheet',x,.0266,z,w,h,.001,m,rot(a,-H))
     for(const f of [-1,1]){
       const x=.092*f,pen=rng(286+f)
       B(x,.018,0,.179,.016,.221,paper)
       for(let i=0;i<9;i++)mark(x,.08-i*.02,.16,.0012,grey)
       mark(x+.052,0,.001,.186,red)
       mark(x-.043,0,.001,.186,grey)
       for(let j=0;j<(f>0?8:era===1?6:5);j++){
         const z=.089-j*.02
         mark(x+.067,z,.015,.0024,blue,.08)
         const words=2+Math.floor(pen()*3)
         for(let i=0;i<words;i++)mark(x+.037-i*.022,z+pen()*.002,.011+.009*pen(),.0025,blue,pen()*.24-.12)
         if(j%3===1)mark(x-.061,z,.022,.003,red,-.18)
       }
     }
     B(0,.027,-.022,.006,.002,.222,red)
     G(.232,.006,0,rot(.16),()=>{
       C(0,0,0,.005,.146,black,rot(0,H))
       C(0,0,.053,.006,.056,blue,rot(0,H))
       C(0,0,.032,.0065,.006,steel,rot(0,H))
       C(0,0,-.077,.003,.01,steel,rot(0,H))
       B(0,.007,.057,.004,.003,.035,steel)
     })
    })
    return
   }
   if(desk===2){
    // Stacked technical folders with staggered tabs.
    for(let j=0;j<3;j++)G(.08-j*.03,.796+j*.025,-.373,rot(.05-j*.055),()=>{
     const cover=[wood,blue,red][j]
     B(0,.012,0,.325,.022,.207,paper)
     B(0,.024,0,.333,.002,.212,cover)
     B(.16,.012,0,.013,.025,.213,cover)
     B(.089,.026,.031,.088,.001,.052,ivory)
     B(-.17,.015,.066-j*.065,.04,.002,.044,cover)
    })
    return
   }
   for(const f of [-1,1])G(f*.17,.796,-.372,rot(.08*f),()=>{
    B(0,.005,0,.275,.01,.195,f<0?paper:face)
    for(let j=0;j<6;j++)B(.01,.011,.062-j*.023,.223,.001,.0014,grey)
    B(.108,.011,0,.002,.001,.173,red)
    let v=0
    for(let j=0;j<16;j++){
     const q=.036*sin(j*1.4+side)+.018*cos(j*4+f)
     M('sheet',.0915-j*.013,.013,(v+q)/2,.0024,Math.hypot(.013,q-v)+.0006,.001,f<0?red:blue,rot(Math.atan2(-.013,q-v),-H))
     v=q
    }
   })
  }
 }
 const RD=3.35,dx=11.4
 for(const [k,mid] of [-.98,0,.98].entries())for(let j=-1;j<=1;j++){
  const t=mid+j*.272,x=dx+RD*cos(t),z=cz+RD*sin(t)*1.12
  G(x,0,z,rot(Math.atan2(cos(t),sin(t))),()=>segment(.93,k,j+1));block(x,z,.95,.95)
 }
 // Chairs, turned at different angles. Those in 2019 are gone but for one.
 function chair(){for(let i=0;i<5;i++){const a=i*TAU/5;L([0,.12,0],[.29*sin(a),.06,.29*cos(a)],.035,steel);C(.29*sin(a),.03,.29*cos(a),.03,.04,cord,rot(0,0,H))}
  C(0,.27,0,.025,.32,steel);M('pillow',0,.47,0,.48,.11,.46,leather);M('pillow',0,.84,-.23,.45,.44,.09,leather,rot(0,-.1));for(const f of [-1,1])B(f*.13,.6,-.23,.03,.3,.012,steel);for(const f of [-1,1]){L([f*.25,.46,-.05],[f*.27,.68,-.02],.02,steel);B(f*.27,.69,.02,.04,.03,.27,cord)}}
 for(const [t,a] of late?[[.4,2.2]]:[[-.98,.12],[-.05,-.2],[.95,.35]]){const x=dx+(RD-.98)*cos(t),z=cz+(RD-.98)*sin(t)*1.12;G(x,.01,z,rot(Math.atan2(cos(t),sin(t))+a),chair);block(x,z,.55,.55)}

 // Entrance side: coats, plan table, document shelf, wall telephone, extinguisher, plants.
 // Illustrated room plan, oriented with the panel arc at the top of the page.
 G(5.3,0,26.6,rot(H),()=>{
  B(0,.76,0,1.7,.04,.8,wood)
  for(const u of [-.78,.78])for(const v of [-.33,.33])B(u,.37,v,.05,.74,.05,steel)
  const ink=late?grey:blue
  G(0,.78,0,rot(late?-.21:.056),()=>{
   B(0,.004,0,.768,.008,.597,late?paper:face)
   for(const k of [-1,1]){
    B(k*.271,.009,0,.003,.001,.541,ink)
    B(0,.009,k*.27,.732,.001,.003,ink)
    B(k*.361,.009,0,.003,.001,.54,ink)
    for(let i=0;i<5;i++)B(k*.215,.01,.012+i*.04,.027,.002,.036,ink)
   }
   for(let i=0;i<16;i++){
    const t=(i-7.5)*PI/16
    B(.215*sin(t),.01,-.215*cos(t),.038,.002,.026,i===3||i===4||i===7||i===8?red:ink,rot(-t))
   }
   for(const t of [-.98,0,.98]){
    B(.112*sin(t),.01,.066-.112*cos(t),.081,.002,.032,ink,rot(-t))
    C(.071*sin(t),.01,.066-.071*cos(t),.012,.002,red)
   }
   for(let j=0;j<6;j++)B(.314,.01,.245-.024*j,.066,.002,.002,ink)
   for(let j=0;j<4;j++)B(-.317,.01,-.247+.023*j,.055,.002,.009,j?ink:red)
   B(0,.01,.223,.058,.002,.009,red)
  })
  // Bound folders, a pencil and a stoppered flask.
  for(let j=0;j<3;j++)G(-.59+j*.013,.78+j*.023,-.035,rot(.13-j*.066),()=>{
   B(0,.011,0,.278,.021,.4,paper)
   B(0,.022,0,.29,.003,.408,late?grey:[red,green,blue][j])
   B(-.14,.012,0,.018,.024,.41,wood)
   B(0,.024,-.095,.15,.002,.065,face)
   for(let i=0;i<3;i++)B(0,.026,-.112+i*.016,.094,.001,.003,ink)
  })
  if(!late){
   L([-.297,.788,.331],[-.075,.788,.349],.012,red)
   C(.635,.91,-.12,.053,.26,green)
   for(const y of [.795,1.034])C(.635,y,-.12,.056,.017,steel)
   C(.635,1.065,-.12,.046,.048,black)
   C(.55,.827,.101,.039,.094,face)
   C(.55,.876,.101,.034,.005,wood)
  }
 })
 block(5.3,26.6,.85,1.75)
 // Keep the placement RNG independent of the spine decoration.
 G(4.55,0,35.6,rot(H),()=>{
  // Open bays reveal the backboard where files have disappeared.
  B(0,1,-.164,1.5,2,.032,wood)
  for(const side of [-1,1])B(side*.73,1,.043,.04,2,.382,wood)
  B(0,1.958,.043,1.42,.084,.382,wood)
  B(0,.0285,.043,1.42,.057,.382,wood)
  const colors=[red,blue,green,black,ivory,grey,amber]
  const brass=s(late?0x836541:0xc49a53,2,late?.72:.34,.56)
  for(let j=0;j<5;j++){
   const base=.081+j*.38
   B(0,base-.012,.043,1.42,.024,.382,wood)
   // A numbered holder on the front edge. One insert is missing in 2019.
   B(0,base-.017,.238,.092,.04,.008,brass)
   M('sheet',0,base-.017,.243,.061,.033,.001,black)
   if(!late||j!==2)S(0,base-.017,.244,.054,.033,64+5-j)
   for(const k of [-1,1])M('dialFace',k*.039,base-.017,.243,.006,.006,.001,steel)
   let u=-.68,i=0,gap=0
   while(u<.62){
    const q=range(.035,.075)
    if(!lost(.4)){
     const x=q*.47,z=.232+range(-.01,.01),h=range(.25,.3),cover=pick(colors)
     // Only lean into narrow gaps where the next file can support the top.
     const angle=gap<h*.44?Math.asin(gap/h):0
     G(u+q*.03,base,z,rot(0,0,angle),()=>{
      B(x,h/2,-.11,q*.94,h,.22,cover)
      M('sheet',x,h+.001,-.112,q*.76,.198,.001,paper,rot(0,-H))
      if(late&&(j+i)%3===0)return
      if(j<2){
       M('sheet',x,h-.06,.001,q*.74,.051,.001,paper)
       M('sheet',x,h-.054,.002,q*.51,.006,.001,j?green:grey)
       M('sheet',x,h-.067,.002,q*.36,.003,.001,grey)
       return
      }
      const y=h-.079
      M('sheet',x,y,.001,q*.76,.102,.001,late?paper:face)
      M('sheet',x,y+.032,.002,q*.63,.011,.001,[red,green,blue][j-2])
      if(q>.049){
       M('sheet',x,y+.005,.002,q*.55,.004,.001,grey)
       M('sheet',x,y-.011,.002,q*.39,.004,.001,grey)
       M('dialFace',x,.049,.001,.024,.024,.001,steel)
       M('dialFace',x,.049,.002,.016,.016,.001,pit)
      }
     })
     gap=0
    }else gap+=q
    u+=q
    i++
   }
  }
 })
 block(4.6,35.6,.5,1.55)
 // Imagined entrance telephone. The board and loose leads remain in 2019.
 G(4.025,1.56,34.46,rot(H),()=>{
  B(0,0,.022,.32,.42,.045,late?s(0x998775,27,.84,.02,.38):wood)
  for(const k of [-1,1])for(const j of [-1,1])C(.132*k,.183*j,.047,.007,.008,steel,facing)
  if(late){
   // A lighter patch follows the outline of the missing housing.
   B(.033,0,.0445,.194,.332,.001,s(0xd1bb95,27,.77,.02,.38))
   for(const x of [-.041,.107])for(const y of [-.137,.137]){
    M('dialFace',x,y,.046,.017,.017,.001,pit)
   }
   B(.033,.059,.055,.103,.039,.021,ivory)
   for(const x of [.007,.059]){
    C(x,.059,.067,.011,.006,steel,facing)
    B(x,.059,.071,.015,.003,.002,cord,rot(0,0,.63))
   }
   const end=[.079,-.271,.089]
   W([.007,.042,.064],end,.047,.009,cord,7)
   W([.059,.042,.064],[.112,-.094,.076],.024,.006,red,5)
   for(const k of [-1,1]){
    const tip=[end[0]+k*.017,-.307,.093]
    L(end,tip,.004,k<0?ivory:blue)
    L(tip,[tip[0]+k*.006,-.324,.097],.003,s(0xca874e,2,.46,.55))
   }
   return
  }
  B(.033,0,.082,.194,.332,.086,green)
  B(.033,.113,.128,.119,.034,.008,ivory)
  for(const y of [.107,.119])B(.033,y,.133,.083,.003,.002,black)
  C(.033,-.022,.134,.084,.017,black,facing,'tube')
  C(.033,-.022,.145,.073,.009,steel,facing,'tube')
  M('dialFace',.033,-.022,.15,.063,.063,.001,ivory)
  for(const y of [-.029,-.016])M('sheet',.033,y,.151,.039,.002,.001,grey)
  // Leave the sector beside the finger stop clear of holes.
  for(let i=0;i<10;i++){
   const a=1.06-i*PI/6,u=.033+.054*sin(a),v=-.022+.054*cos(a)
   M('dialFace',u,v,.151,.023,.023,.001,pit)
   S(u,v,.152,.041,.022,64+(i+1)%10)
  }
  B(.096,-.065,.154,.017,.018,.04,black)
  B(.086,-.058,.173,.039,.012,.006,steel,rot(0,0,-.56))
  B(-.099,.091,.093,.082,.022,.097,steel)
  const bakelite=s(0x353331,3,.26,.08,.14)
  B(-.103,0,.146,.041,.265,.036,bakelite)
  for(const j of [-1,1]){
   C(-.103,.123*j,.116,.043,.088,bakelite,facing,'tube')
   C(-.103,.123*j,.078,.047,.018,black,facing)
   C(-.103,.123*j,.162,.033,.012,bakelite,facing,'tube')
  }
  W([-.103,-.147,.141],[.049,-.161,.097],.39,.009,cord,24)
 })
 G(4.02,0,33.6,rot(H),()=>{
  const body=late?s(0x974934,22,.73,.21,.26):red
  const strap=late?s(0x90674c,22,.69,.37,.19):steel
  B(0,1.045,.042,.118,.496,.049,strap)
  B(0,.797,.119,.137,.016,.194,strap)
  C(0,1.078,.145,.087,.546,body,undefined,'extinguisher')
  C(0,1.36,.145,.028,.068,steel)
  B(.032,1.401,.145,.143,.023,.038,black)
  C(.002,1.399,.171,.008,.024,steel,facing)
  C(.002,1.375,.181,.022,.005,strap,facing,'ring')
  L([.002,1.384,.145],[.109,1.347,.145],.019,black)
  L([-.021,1.36,.145],[-.13,1.29,.145],.018,cord)
  L([-.13,1.29,.145],[-.118,1.054,.145],.018,cord)
  C(-.118,1.022,.145,.024,.111,black)
  for(const y of [.861,1.25]){
   C(0,y,.145,.089,.019,strap,undefined,'tube')
   B(.057,y,.214,.024,.026,.014,strap,rot(.69))
  }
  if(!late){
   B(0,1.083,.231,.091,.166,.008,ivory)
   for(let j=0;j<6;j++)M('sheet',0,1.14-j*.022,.236,j===5?.041:.07,j?.004:.013,.001,j?black:red)
  }
 })
 S(4.02,1.95,29.0,1.0,.75,19,rot(H));S(4.02,1.95,33.6,.36,.28,53,rot(H))

 // Era-specific storytelling details (zero new collision boxes so walk.test.js is untouched).
 const crRng=rng(19860426)
 if(era===1){
  // Raised red hinged cover, pressed AZ-5 scram button & alarm beacon on the SIUR desk.
  const sx=dx+RD*cos(-.98),sz=cz+RD*sin(-.98)*1.12
  G(sx,.9,sz,rot(Math.atan2(cos(-.98),sin(-.98))),()=>{
   B(0,.02,-.26,.16,.02,.16,red)
   C(0,.03,-.26,.05,.04,lit(0xff2e1a,2.6))
   B(0,.09,-.34,.18,.012,.16,s(0xc93b2a,3,.2,.08,.35),rot(.95))
  })
  // Unrolled strip-chart recorder paper spilled on the floor below the arc panels.
  for(let i=0;i<9;i++){
   const ang=-1.1+i*.28,px=cx+(R-1.05)*cos(ang),pz=cz+(R-1.05)*sin(ang)
   B(px,.014+i*.0008,pz,.24,.003,.85+crRng()*.65,paper,rot(crRng()*PI))
  }
 }else if(era===2){
  // Radiation trefoil warning plaques & portable inspection tripod floodlamp.
  S(dx+RD-.222,.405,cz+.05,.37,.37,2,rot(-H))
  S(4.04,1.52,31.2,.44,.44,2,rot(H))
  G(10.1,0,36.7,rot(-.55),()=>{
   for(let i=0;i<3;i++){
    const a=i*TAU/3
    L([0,1.15,0],[.38*sin(a),0,.38*cos(a)],.02,s(0xd4a42c,3,.42,.2,.35))
   }
   C(0,1.5,0,.024,.75,steel)
   B(0,1.92,0,.28,.18,.14,s(0xd4a42c,3,.42,.2,.35))
   B(0,1.92,.075,.22,.12,.02,s(0x52524c,3,.3,.2,.3))
  })
 }
 return strips
}
