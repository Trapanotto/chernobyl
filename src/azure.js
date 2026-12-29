// Length and number of lanes follow published descriptions. Depths are
// approximate. Width, breakpoints and platform elevations are estimates.
import {PI,rot,sin,cos,rng} from './math.js'
import {surface as s,lit} from './geometry.js'
const H=PI/2
export const pool={half:12.5,side:6.25,lane:2.5,water:-.16,balcony:2.56}
// The deep-end tower and springboard occupy the ends of lanes 3 and 4.
export const startingBlocks=[-1,1].flatMap(end=>[1,2,3,4,5]
 .filter(lane=>end<0||lane!==3&&lane!==4)
 .map(lane=>({end,lane,slug:'bahn-'+lane+(end<0?'-uhr':'-turm'),u:end*(pool.half+.52),v:(lane-3)*pool.lane})))
export function laneView(c,{end,v}){
 return {x:c.x+end*14.85,z:c.z+v,yaw:-end*H,pitch:-.205}
}
export const divingViews={
 stellrad:{u:13.16,v:4.25,yaw:0,pitch:-.76},
 turmprofil:{u:10.76,v:7.06,yaw:.19,pitch:.15},
 sprungbrett:{u:14.96,v:5.99,yaw:-.86,pitch:-.185}
}
const divingRoute={turmprofil:'sprungbrett',sprungbrett:'stellrad',stellrad:'turmprofil'}
export function divingAction(p,c){
 for(const id of Object.keys(divingRoute)){
  const {u,v,yaw,pitch}=divingViews[id]
  if(Math.hypot(p.x-c.x-u,p.z-c.z-v)<.85)
   return cos(p.yaw-yaw)>.85&&Math.abs(p.pitch-pitch)<.45?divingRoute[id]:'poolHistory'
 }
}
export const divingView=(c,{u,v,yaw,pitch})=>({x:c.x+u,z:c.z+v,yaw,pitch})
export const grade=[[-12.5,1.2],[-2,1.62],[4.6,4],[12.5,4]]
export function depth(x){
 for(let i=1;i<grade.length;i++){
   const [a,u]=grade[i-1],[b,v]=grade[i]
   if(x<=b)return u+(v-u)*Math.max(0,(x-a)/(b-a))
 }
 return 4
}
const ivory=s(0xe1e2d8,31,.38,.04,.27),ceramic=s(0xc9dcda,31,.29,.08,.29)
const cobalt=s(0x223746,31,.29,.19,.38),white=s(0xe7e5d8,3,.61,.074,.54)
const blue=s(0x437c93,9,.43,.32,.53),iron=s(0x7b8382,2,.31,.66,.57)
const tile=s(0xc3c4ba,31,.42,.05,.27),oil=s(0x8fb3bd,51,.45,.02),rubber=s(0x343739,2,.54,.14,.41)
const rust=s(0x774930,22,.69,.39,.31),stone=s(0x868076,23,.87,.06,.26)
const shell=s(0x9cb7ba,3,.64,.13,.52),glass=s(0x91b1b8,33,.16,.31,.46)
const water=s(0x207790,32,.068,.38,.36)

function walkway(B,w,d,a,b){
 for(const k of [-1,1]){
   B(0,-.116,k*(b+d/2)/2,w,.232,d/2-b,tile)
   B(k*(a+w/2)/2,-.116,0,w/2-a,.232,b*2,tile)
   B(0,.028,k*(b+.09),2*a+.36,.086,.18,ivory)
   B(k*(a+.09),.028,0,.18,.086,2*b,ivory)
   for(let i=0;i<4;i++){
     B(0,.007,k*(b+.247+i*.031),2*a+.81,.013,.017,rubber)
     B(k*(a+.247+i*.031),.007,0,.017,.013,b*2+.38,rubber)
   }
 }
}
function ladder({C,L,B,late},u,v,d){
 const metal=late?rust:iron
 for(const k of [-1,1]){
   const x=u+.31*k
   C(x,(.53-d)/2,v,.023,.53+d,metal)
   let p=[x,.53,v]
   for(let i=1;i<=12;i++){
     const a=i*PI/12,q=[x,.53+.287*sin(a),v+Math.sign(v)*.287*(1-cos(a))]
     L(p,q,.048,metal);p=q
   }
   C(x,.265,p[2],.023,.53,metal)
   C(x,.04,p[2],.077,.077,metal)
 }
 for(let y=-.17;y> -d;y-=.295)B(u,y,v,.651,.048,.093,metal)
}
function glazing({B,b,late,L},span,num,Y){
 const bay=span/num,top=Y-1.71,low=1.04
 const jamb=late?s(0x585752,22,.76,.35,.49):s(0x829b9b,9,.586,.34,.52)
 const post=late?s(0x869497,7,.79,.088,.49):shell
 B(0,low/2,.09,span,low,.18,ivory)
 B(0,low,.134,span,.112,.47,post)
 B(0,(top+Y)/2,.123,span,Y-top,.246,post)
 for(let i=0;i<num;i++){
   const x=(i+.5)*bay-span/2
   B(x-bay/2+.14,top/2,.156,.302,top,.352,post)
   B(x-bay/2+.162,low+.283,.329,.167,.491,.052,jamb)
   for(let j=0;j<=4;j++){
     const u=x-bay/2+.29+j*(bay-.29)/4
     B(u,(top+low)/2,.09,j===2?.088:.058,top-low,.092,jamb)
   }
   for(let j=0;j<2;j++)B(x+.13,low+(top-low)*(j+1)/2,.118,bay-.22,.074,.113,jamb)
   // A separate thin glass pass retains the full view through the panes.
   for(let j=0;j<4;j++)for(let k=0;k<2;k++){
     if(late&&(i*3+j*5+k)%4)continue
     const x0=x-bay/2+.29+(j+.5)*(bay-.29)/4
     b.shape('pane',x0,low+(top-low)*(k+.5)/2,.104,(bay-.29)/4,(top-low)/2,.001,glass)
   }
   const metal=late?rust:jamb
   for(let k=0;k<26;k++)B(x-bay*.421+k*bay*.033,.58,.257,.084,.672,.122,metal)
   for(const y of [.317,.858])B(x,y,.289,bay,.058,.056,metal)
   if(i%2)for(let j=0;j<8;j++)L([x-bay*.45,low+j*.34,.17],[x-bay*.45+.36,low+j*.34,.17],.023,metal)
 }
}

function roof({B,C,L,late,lamps},w,d,Y,c,base){
 const metal=late?rust:iron,beam=late?stone:white,seed=rng(153)
 const truss=Y-1.46
 const z0=-d/2+.18
 for(let i=0;i<=6;i++){
   const x=(i-3)*(w-.6)/6
   B(x,Y-.17,0,.276,.277,d,beam)
   B(x,truss,0,.241,.19,d,beam)
   for(let j=0;j<10;j++){
    const z=z0+j*(d-.36)/10
    L([x,truss,z],[x,Y-.21,z],.109,metal,.114)
    L([x,truss,z],[x,Y-.21,z+(d-.36)/10],.128,metal,.101)
   }
 }
 for(let j=0;j<17;j++)B(0,truss-.126,(j-8)*d/17,w,.071,.057,metal)
 for(let j=0;j<35;j++){
   B((j-17)*w/35,truss-.176,0,.043,.078,d,metal)
   if(!late)B((j-17)*w/35,truss-.082,0,w/35-.026,.043,d,white)
 }
 for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
   const x=i*4.52,z=-6.3+j*5.92
   if(late&&seed()<.49){
     const drop=seed()*1.24+.38
     L([x,truss,z],[x-.077,truss-drop,z+.23],.016,iron)
     B(x,truss-drop,z+.23,.58,.043,.52,stone,rot(.2,seed()-.55,1.21))
   }else{
     B(x,truss-.201,z,1.32,.119,.371,metal)
     for(const k of [-1,1])B(x,truss-.286,z+k*.106,1.27,.057,.061,late?stone:lit(0xfff6dc,3.85))
     if(!late)lamps.push([x+c.x,base+truss-.325,z+c.z])
   }
 }
 // A run of torn acoustic lining along the window wall.
 if(late)for(let i=0;i<33;i++){
   const x=seed()*w- w/2,z=-d/2+seed()*4.4
   let end=truss-.2
   for(let j=0;j<2+seed()*4;j++){
     B(x+sin(end*6)*.08,end-.192,z,.267+seed()*.171,.431,.041,stone,rot(seed()*.87,.26*sin(i),.26*cos(j)))
     end-=.38
   }
 }
}

// A nearby belt of deciduous trees seen through the tall glazing.
// Branch nodes are shared by the stems, fine twigs and sparse leaf clusters.
function treeline({b,S},w,d){
 const random=rng(4244)
 const bark=s(0x504436,27,.91,.03,.63)
 function fork(p,heading,pitch,len,r,level){
   const a=len*sin(pitch)
   const end=[p[0]+cos(heading)*a,p[1]+len*cos(pitch),p[2]+sin(heading)*a]
   b.link(p,end,r,bark,0,'twig')
   if(!level){
     if(random()>.952)S(...end,.421,.317,28+Math.floor(random()*4),rot(heading))
     return
   }
   fork(end,heading+.81*random()-.4,pitch*.81+random()*.27-.11,len*.797,r*.71,level-1)
   for(let j=0;j<2;j++){
     fork(end,heading+(j?1:-1)*(.39+random()*1.95),.44+random()*.91,len*(.39+.42*random()),r*.49,level-1)
   }
 }
 for(let i=0;i<28;i++){
   const u=(random()-.5)*w,v=-d/2-6.3-9*random()
   const pos=i<18?[u,0,v]:[-w/2-6-random()*9,0,(random()-.5)*d]
   const length=1.73+random()*2.13
   fork(pos,random()*6,.057+random()*.176,length,.052*length,5)
   for(let j=0;j<5;j++)S(pos[0]+random()*3-1.5,.62,pos[2]+random()*2,1.7,1.27,96+(j%4),rot(j*.96))
 }
}

function diving({B,L,C,S,late}){
 const finish=late?s(0xbdb9a8,7,.86,.06,.34):white,bar=late?rust:iron
 // Forked cantilever and its return. Heights here are relative to water.
 L([13.13,-.09,0],[10.36,4.76,0],.63,finish,1.26)
 L([12.48,1.02,0],[13.55,2.66,0],.46,finish,1.04)
 for(const [u,y,w] of [[10.84,4.78,4.48],[13.2,2.76,1.66]]){
   B(u,y,0,w,.187,1.58,finish)
   B(u,y+.109,0,w-.081,.036,1.525,late?stone:blue)
   const edge=u-w/2
   if(!late)B(edge+.078,y+.126,0,.074,.009,1.522,white)
   for(const side of [-1,1]){
     const z=side*.749
     const run=Math.min(w-.09,1.89),rear=u+w/2-.045
     for(let j=0;j<4;j++){
       const x=rear-j*run/3
       C(x,y+.58,z,.021,.92,bar)
       C(x,y+.143,z,.047,.042,bar)
     }
     // Estimated platform heights in the model, not documented signage.
     const height=Math.round(y+.127-pool.water),plate=rear-run*.5
     B(plate,y+.805,side*.779,.411,.403,.026,late?rust:cobalt)
     if(!late)S(plate,y+.805,side*.796,.342,.323,64+height,side<0?rot(PI):undefined,.39)
     for(const v of [.635,.972])for(const d of [-.171,.171])
       C(plate+d,y+v,side*.795,.011,.012,bar,rot(0,H))
     B(u,y+.03,side*.792,w,.052,.009,late?stone:blue)
     for(const v of [.57,1.03])B(rear-run/2,y+v,z,run,.041,.041,bar)
   }
 }
 // Split the access ladder at the intermediate landing so no rungs pierce the slab.
 for(const [start,base,end,top,steps] of [[15.12,0,14.03,2.887,11],[13.79,2.887,13.08,4.907,8]]){
   for(let j=1;j<steps;j++){
     const t=j/steps
     const x=start+(end-start)*t,y=base+(top-base)*t
     B(x,y,0,.16,.04,.8,bar)
     if(!late)B(x+.054,y+.021,0,.035,.007,.76,rubber)
   }
   for(const z of [-.4,.4]){
     L([start,base,z],[end,top,z],.05,bar)
     L([start,base+.77,z],[end,top+.9,z],.039,bar)
     for(const [u,y,h] of [[start,base,.77],[end,top,.9]])C(u,y+h/2,z,.02,h,bar)
   }
 }
 // Low springboard to the right of the platform.
 B(13.59,.34,2.93,1.69,.68,.673,finish)
 // Rolling fulcrum with a side wheel, two guide rails and a fixed rear hinge.
 const axial=rot(0,H),wheel=late?rust:s(0xc47937,3,.47,.19,.35)
 for(const z of [2.69,3.17]){
   B(13.24,.691,z,.901,.022,.061,bar)
   B(13.24,.705,z,.846,.008,.024,late?rust:rubber)
   B(14.24,.706,z,.193,.056,.077,bar)
   for(const u of [12.824,13.656,14.169,14.312])C(u,.72,z,.013,.034,bar)
 }
 C(14.24,.713,2.93,.023,.58,bar,axial)
 C(13.16,.712,2.93,.024,.64,late?rust:rubber,axial)
 C(13.16,.712,3.274,.016,.122,bar,axial)
 C(13.16,.712,3.324,.042,.065,bar,axial)
 C(13.16,.712,3.325,.161,.047,wheel,axial,'ring')
 for(let j=0;j<6;j++){
   const a=j*PI/3
   L([13.16,.712,3.325],[13.16+.145*cos(a),.712+.145*sin(a),3.325],.018,wheel)
 }
 C(13.16,.712,3.363,.018,.016,bar,axial)
 B(11.92,.799,2.93,4.94,.128,.538,late?stone:blue)
 const grip=late?s(0x68675d,23,.89,.09,.31):s(0x3c6269,28,.88,.04,.31)
 B(11.89,.866,2.93,4.796,.007,.487,grip)
 for(let j=-3;j<=3;j++)B(11.89,.871,2.93+j*.066,4.78,.003,.009,late?stone:blue)
 for(const u of [14.18,14.3])for(const z of [2.736,3.124])C(u,.873,z,.014,.006,bar)
 for(const z of [-.4,.4])C(15.12,.016,z,.073,.032,bar)
 if(!late){
   B(9.49,.868,2.93,.069,.014,.533,white)
   for(const z of [2.662,3.198])B(11.92,.819,z,4.935,.021,.005,white)
 }
}

// Illustrative backstroke markers. The sockets sit on the coping, clear of the deck.
function backstroke({b,C,late}){
 const span=pool.side+.09,height=2.28
 const colors=[s(0xb83a2e,28,.81,.02,.34),white,s(0x225d82,28,.81,.02,.34),white]
 for(const end of [-1,1]){
  const x=end*(pool.half-5)
  for(const side of [-1,1]){
   C(x,.091,side*span,.071,.053,late?rust:iron)
   if(late)continue
   C(x,1.204,side*span,.024,2.24,iron)
   C(x,height,side*span,.039,.062,blue)
  }
  if(late)continue
  const sag=.16
  b.wire([x,height,-span],[x,height,span],sag,.012,rubber,12)
  for(let i=-19;i<=19;i++){
   const z=i*.32,y=height-sag*(1-(z/span)**2)
   const slope=2*sag*z/(span*span)
   b.shape('pennant',x,y-.165,z,.267,.33,1,colors[(i+20)%4],rot(H,0,-Math.atan(slope)))
  }
 }
}

// Illustrative training dial below the original high wall clock.
export const kitView=(c,aspect=1)=>({x:c.x+c.w/5,z:c.b-(aspect<1?1.95:1.34),yaw:PI,pitch:aspect<1?-.61:-.87})
export const ringView=c=>({x:c.x+4.8,z:c.b-1.39,yaw:PI,pitch:-.045})
export function benchAction(p,c){
 const depth=c.b-p.z
 if(depth<.65||depth>2.4||cos(p.yaw)>-.84)return
 if(Math.abs(p.x-c.x-c.w/5)<.86&&p.pitch<-.32)return 'toRing'
 if(Math.abs(p.x-c.x-4.8)<.78&&Math.abs(p.pitch)<.32)return 'toBenchSeat'
}
export const paceView=c=>({x:c.l+1.94,z:c.z+c.d*.202,yaw:-H,pitch:.122})
function timeLabel(ms){
 const tenths=Math.floor(ms/100)
 return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+','+tenths%10
}
export function trainingTimer(x,y,z){
 const dial=[x,y,z,0]
 let start=null,held=null,split=null,count=0
 const splits=[]
 const read=now=>{
   const ms=start===null?held??0:Math.max(0,now-start)
   dial[3]=(ms%60000)*PI/30000
   return ms
 }
 return {dial,read,
  get running(){return start!==null},
  get splitLabel(){
   if(split!==null)return 'Zwischenzeit '+count+' · '+timeLabel(split)
   return start!==null?'Zwischenzeit':''
  },
  mark(now){
   if(start===null)return
   const previous=split??0
   split=read(now)
   // Subtract displayed tenths so the intervals add up to the visible total.
   const interval=Math.floor(split/100)-Math.floor(previous/100)
   splits.push({number:++count,total:timeLabel(split),interval:timeLabel(interval*100)})
   if(splits.length>12)splits.shift()
  },
  snapshot(now){
   return {elapsed:timeLabel(read(now)),running:start!==null,count,rows:splits.map(row=>({...row}))}
  },
  press(now){
   if(start!==null){held=read(now);start=null}
   else if(held!==null){held=null;split=null;count=0;splits.length=0;read(now)}
   else start=now
  },
  label(now){
   if(start===null&&held===null)return 'Trainingsuhr starten'
   return timeLabel(read(now))+' · '+(start===null?'Zurücksetzen':'Stopp')
  }
 }
}
// A coach's table below the pace clock. The sheet is an unfilled practice form.
export const coachView=(c,aspect=1)=>({
 x:c.l+(aspect<.8?1.58:1.36),z:c.z+c.d*.202,yaw:-H,pitch:aspect<.8?-.65:-.748
})
function coachTable({B,b,C,L,late},x,z){
 const metal=late?rust:iron,wood=s(late?0x756555:0xb77c4a,27,.54,.05,.38)
 const red=s(0xad3827,3,.58),paper=s(0xefe5cb,3,.88),ink=s(0x24486a,3,.8)
 b.group(x,0,z,rot(H),()=>{
  for(const side of [-1,1]){
   for(const k of [-1,1]){
    C(side*.52,.387,k*.226,.017,.756,metal)
    C(side*.52,.024,k*.226,.021,.048,rubber)
   }
   B(side*.52,.223,0,.024,.026,.465,metal)
  }
  B(0,.224,-.226,1.054,.026,.024,metal)
  B(0,.758,0,1.19,.057,.607,wood)
  B(0,.701,0,1.078,.074,.497,late?rust:blue)
  if(late){
   B(.09,.789,-.124,.29,.003,.094,stone,rot(.24))
   B(-.41,.792,.048,.153,.007,.25,stone,rot(-.12))
   return
  }
  // Clipboard, five lanes, ruled split columns and a pencil.
  b.group(0,.79,0,rot(-.103),()=>{
   B(0,.009,0,.353,.018,.445,cobalt)
   B(0,.022,0,.321,.007,.404,paper)
   B(0,.03,-.185,.142,.012,.032,iron)
   B(0,.04,-.194,.067,.009,.016,rubber)
   for(let i=0;i<5;i++){
    const u=(i-2)*.056
    B(u,.026,-.12,.043,.001,.048,blue)
    B(u,.027,-.12,.004,.001,.033,white)
    B(u,.027,-.109,.021,.001,.004,white)
   }
   for(let i=0;i<6;i++)B((i-2.5)*.056,.027,.052,.002,.001,.252,ink)
   for(let j=0;j<=9;j++)B(0,.027,.178-j*.028,.28,.001,.002,j===8?red:ink)
  })
  L([.198,.799,.166],[.246,.799,-.032],.012,s(0xe3a234,3,.63))
  L([.246,.799,-.032],[.249,.799,-.046],.006,rubber)
  // Mechanical stopwatch with a winding crown and a loose cord.
  C(-.291,.8,.08,.064,.026,iron)
  C(-.291,.815,.08,.056,.005,white)
  for(let j=0;j<12;j++){
   const a=j*PI/6
   B(-.291+.046*sin(a),.819,.08+.046*cos(a),.003,.002,.009,rubber,rot(a))
  }
  L([-.291,.822,.08],[-.26,.822,.053],.003,red)
  C(-.291,.801,.01,.013,.023,iron,rot(0,H))
  const cord=[[-.291,.802,.005],[-.367,.792,-.038],[-.52,.792,.039],[-.478,.792,.182],[-.379,.792,.191],[-.406,.792,.039],[-.291,.803,.005]]
  for(let j=1;j<cord.length;j++)L(cord[j-1],cord[j],.005,rubber)
  for(let i=0;i<3;i++)b.shape('pad',.411,.81+i*.046,-.034,.246,.048,.349,i===1?red:white,rot(.02*i))
 })
}

function paceClock({b,B,C,S,late},x,z){
 const frame=late?rust:iron
 b.group(x,1.89,z,rot(H),()=>{
  B(0,0,0,1.19,1.19,.115,frame)
  B(0,0,.065,1.14,1.14,.034,late?stone:white)
  for(const u of [-.51,.51])for(const v of [-.51,.51])C(u,v,.087,.018,.014,frame,rot(0,H))
  C(0,0,.094,.544,.028,rubber,rot(0,H),'drum')
  C(0,0,.112,.521,.019,s(0x233b4c,3,.56,.07,.5),rot(0,H),'drum')
  for(let i=0;i<60;i++){
   const a=i*PI/30,major=i%5===0,r=major?.463:.48
   B(r*sin(a),r*cos(a),.125,major?.016:.007,major?.072:.035,.006,late?stone:white,rot(0,0,-a))
   if(!major)continue
   const text=String(i||60)
   for(let j=0;j<text.length;j++)S(.35*sin(a)+(j-(text.length-1)/2)*.051,.35*cos(a),.13,.179,.103,64+Number(text[j]),undefined,late?0:.27)
  }
  if(late)B(.171*sin(2.04),.171*cos(2.04),.147,.017,.596,.009,rust,rot(0,0,-2.04))
  C(0,0,.16,.039,.052,frame,rot(0,H))
  C(0,0,.19,.018,.01,rubber,rot(0,H))
 })
}

// Swimming kit on the third bench, kept entirely inside the existing seat.
function swimKit({b,B,C,L},u,wall){
 const canvas=s(0x244e75,28,.76),cotton=s(0xe6dac3,28,.88),stripe=s(0x307b85,28,.78)
 const lens=s(0x518caa,2,.16,.46,.62),brass=s(0xcaa35d,2,.32,.65,.6)
 b.group(u,.455,wall-.39,rot(PI),()=>{
  // Canvas holdall with twin handles, reinforcement straps and a zip.
  b.shape('pillow',-.55,.134,0,.57,.274,.294,canvas)
  for(const side of [-1,1]){
   for(const k of [-1,1]){
    const x=-.55+k*.14
    B(x,.136,side*.147,.03,.247,.008,cotton)
    L([x,.252,side*.143],[-.55+k*.082,.367,side*.058],.021,cotton)
   }
   L([-.632,.367,side*.058],[-.468,.367,side*.058],.025,cotton)
   B(-.55,.092,side*.149,.491,.024,.008,stripe)
  }
  B(-.55,.272,0,.492,.006,.013,rubber)
  B(-.34,.279,.012,.039,.008,.018,brass)
  // Folded striped towel and goggles with a loose strap.
  for(let i=0;i<2;i++){
   b.shape('pillow',.063,.037+i*.069,0,.44,.079,.305,cotton)
   for(const z of [.091,.117])B(.063,.077+i*.069,z,.393,.004,.012,stripe)
  }
  b.group(.073,.147,-.022,rot(.18),()=>{
   for(const k of [-1,1]){
    const x=k*.041
    C(x,.012,.042,.033,.022,rubber,undefined,'tube')
    C(x,.025,.042,.026,.008,lens,undefined,'tube')
    L([k*.072,.01,.042],[k*.097,.006,-.052],.008,rubber)
    L([k*.097,.006,-.052],[0,.006,-.083],.008,rubber)
   }
   B(0,.013,.042,.025,.011,.009,rubber)
  })
  C(.453,.013,.01,.059,.021,stripe,undefined,'ring')
  C(.514,.009,.01,.023,.01,brass,undefined,'ring')
  B(.572,.008,.01,.102,.008,.013,brass)
  for(const x of [.592,.614])B(x,.008,.021,.011,.008,.018,brass)
 })
}
export function bathhouse(spec,c,Y,base){
 const {B,b,S,C,L,f,h,late,obstacles}=spec
 const {x,z,w,d}=c,{half,side,balcony,water:level}=pool
 const rim=d/2-balcony
 const metal=late?rust:iron,post=late?s(0xbcc4bd,51,.55,.02):white
 const rand=rng(532)
 if(!f){
   obstacles.push([x-half,z-side,x+half,z+side,1],[x+half,z-.85,x+15.16,z+.85],[x+half,z+2.54,x+14.5,z+3.26])
   for(const {u,v} of startingBlocks)obstacles.push([x+u-.43,z+v-.46,x+u+.43,z+v+.46])
 }else obstacles.push([c.l,c.t,c.r,z+rim,1])
 b.group(x,base,z,rot(),()=>{
   walkway(B,w,d,half,side)
   backstroke(spec)
   // Tiled surfaces sit outside the clear 25 m swimming length.
   for(const k of [-1,1]){
     const D=depth(k*half)-level+.12
     B(k*(half+.06),-D/2,0,.12,D,2*side,ceramic)
     B(0,-2.116,k*(side+.067),2*half,4.232,.134,ceramic)
     B(0,-.193,k*(side-.005),2*half,.15,.013,cobalt)
     for(let i=-2;i<=2;i++){
       const v=i*pool.lane
       B(k*(half-.008),-D/2,v,.02,D,.232,cobalt)
       B(k*(half-.02),-.72,v,.023,.208,.641,cobalt)
     }
     ladder(spec,k*9.36,-side+.144,1.58)
   }
   for(let j=1;j<grade.length;j++){
     const [a,da]=grade[j-1],[u,du]=grade[j],W=Math.hypot(u-a,du-da)
     b.group((a+u)/2,level-(da+du)/2,0,rot(0,0,-Math.atan2(du-da,u-a)),()=>{
       B(0,-.093,0,W+.016,.186,side*2,ceramic)
       for(let i=-2;i<=2;i++){
         const start=-W/2+(j===1?1.05:0),end=W/2-(j===3?1.05:0)
         B((start+end)/2,.005,i*pool.lane,end-start,.01,.226,cobalt)
         if(j!==2)B(j===1?start:end,.009,i*pool.lane,.223,.016,1.21,cobalt)
       }
     })
   }
   for(const {end:k,lane,u,v} of startingBlocks){
     B(u+.06*k,.11,v,.86,.22,.92,ivory)
     B(u,.414,v,.52,.406,.56,ivory)
     // Pitch the grip mat toward the water and leave the number visible from the deck.
     b.group(u,.65,v,rot(0,0,.13*k),()=>{
       B(0,0,0,.62,.12,.62,ceramic)
       if(!late){
         B(0,.068,0,.59,.016,.59,blue)
         for(let j=-3;j<=3;j++)B(j*.075,.079,0,.016,.006,.55,cobalt)
       }
     })
     // Enamel lane plate with a narrow metal lip and countersunk fixings.
     B(u+.265*k,.407,v,.014,.328,.468,metal)
     B(u+.274*k,.407,v,.006,.306,.446,cobalt)
     S(u+.279*k,.407,v,.438,.302,64+lane,rot(k*H),late?0:.28)
     for(const q of [-1,1])for(const row of [-1,1]){
       const missing=late&&row<0&&q===(lane%2?1:-1)
       C(u+.281*k,.407+.12*row,v+q*.19,.012,.006,missing?rubber:metal,rot(0,0,H),'stick')
       if(missing)B(u+.281*k,.272,v+q*.19,.003,.022,.009,rust)
     }
     for(const q of [-1,1])B(u-.354*k,.465,v+q*.226,.21,.036,.036,metal)
     C(u-.453*k,.465,v,.019,.502,metal,rot(0,H))
   }
   if(!late)B(0,level-.02,0,25,.04,12.5,water)
   const along=rot(0,0,H),lineY=level+.012
   for(let i=-2;i<=1;i++){
     const v=(i+.5)*pool.lane
     for(const k of [-1,1]){
       B(k*(half-.009),lineY,v,.018,.124,.104,metal)
       C(k*(half-.038),lineY,v,.032,.047,metal,along)
       if(!late)C(k*(half-.124),lineY,v,.021,.088,iron,along)
     }
     if(late)continue
     C(0,lineY,v,.007,2*half,rubber,along,'stick')
     // Leave a quarter metre for the tension fittings at each end.
     for(let j=1;j<99;j++){
       const float=j<8||j>=92?blue:j%8<4?white:blue
       C(-half+(j+.5)*.25,lineY,v,.054,.225,float,along,'stick')
     }
   }
   if(late){
     for(let j=0;j<3320;j++){
       const u=rand()*24.91-12.455,v=rand()*12.31-6.155,size=.037+rand()**3*.204
       const small=size<.095,height=.014+.31*size
       b.shape(small?'grit0':'stone'+(j>>1)%2,u,level-depth(u)+height*.42,v,size,small?height*1.65:height,size*.69,j%8===0?ceramic:j%5?stone:rust,rot(rand()*PI))
     }
     // The fallen strips lie entirely on the shallow section of the tiled floor.
     const slope=rot(0,0,-Math.atan2(grade[1][1]-grade[0][1],grade[1][0]-grade[0][0]))
     for(let j=0;j<32;j++){
       const u=-10+rand()*6,v=rand()*10.8-5.4
       const length=Math.min(rand()*2.71+.2,2*(side-Math.abs(v)-.03))
       b.group(u,level-depth(u),v,slope,()=>B(0,.009,0,length,.015,.045,j%2?metal:post,rot(rand()*PI)))
     }
     for(let i=0;i<430;i++){
       const u=(rand()-.5)*(w-.7),v=(rand()-.5)*(d-.79)
       if(Math.abs(u)<half+.27&&Math.abs(v)<side+.2)continue
       const a=rand()*.247,angle=rand()*PI
       if(a<.015)continue
       b.shape('stone'+(i>>1)%2,u,.017,v,a,.036,a*.7,i%4===0?white:stone,rot(angle))
     }
   }
   // Along the wall under the balcony: benches, towels, boards, lane reel, lifebuoys, notices.
   const wood=late?s(0x7f776a,27,.85,.02,.5):s(0xb98a58,27,.45,.04,.5),wall=d/2-.02,cloth=c=>s(c,28,.92,0,.5)
   if(!f)for(let i=0;i<5;i++){
     const u=(i-2)*w/5
     if(Math.abs(u)<1.6)continue
     const faded=late?s(0xb1a28b,27,.91,.01,.42):s(0xc79866,27,.49,.03,.48)
     for(let j=0;j<4;j++){
       const z=wall-.24-j*.1
       if(late&&i===3&&j===2){
         // The broken ends remain bolted down. The middle fits between the legs.
         const offset=.09
         for(const side of [-1,1]){
           const length=.43-side*offset
           B(u+side*(1.05-length/2),.44,z,length,.03,.08,faded)
           B(u+offset+side*.59,.439,z+.015,.09,.026,.034,wood)
         }
         B(u+offset,.016,wall-.43,1.08,.03,.08,faded,rot(.18))
       }else B(u,.44,z,2.1,.03,.08,(i+j)%3?wood:faded)
       if(i===3)for(const k of [-.85,.85])C(u+k,.456,z,.011,.004,metal,undefined,'stick')
     }
     for(const k of [-.85,.85]){
       B(u+k,.212,wall-.38,.05,.425,.4,metal)
       B(u+k,.67,wall-.145,.044,.51,.088,metal)
     }
     for(let j=0;j<2;j++)B(u,.72+j*.16,wall-.202,2.1,.1,.026,j?faded:wood)
     obstacles.push([x+u-1.1,z+wall-.66,x+u+1.1,z+wall])
     B(u,1.74,wall-.105,2.2,.12,.044,wood)
     for(let j=0;j<7;j++){
       const peg=u-.9+j*.3
       C(peg,1.74,wall-.17,.013,.1,metal,rot(0,H),'stick')
       if(!late&&j%3){
         const h=.58+.036*((i+j)%4)
         b.shape('towel',peg,1.74-h/2,wall-.19,.227,h,.054,cloth([0xe9e4d6,0x4f86a8,0xc9584a,0xe0bf5c,0x7fa58c][(i*2+j)%5]))
       }
     }
     if(!late){
       if(i===3)swimKit(spec,u,wall)
       else b.shape('pillow',u+.55,.56,wall-.4,.42,.24,.26,cloth([0x33506e,0x7a3b34,0x55624a][i%3]))
       const sole=cloth(i%2?0xa33b30:0x2f6f95)
       for(const side of [-1,1])b.group(u-.41+side*.081,0,wall-.78+side*.019,rot(side*.13),()=>{
         // Turn the bevelled seat profile flat for the two thin sole layers.
         b.shape('theatreBack',0,.011,0,.022,.106,.264,rubber,rot(0,0,H))
         b.shape('theatreBack',0,.025,0,.01,.103,.261,sole,rot(0,0,H))
         // The instep strap arches over the footbed, leaving the toe open.
         let p=[-.049,.019,.049]
         for(let j=1;j<=6;j++){
           const a=j*PI/6,q=[-.049*cos(a),.019+.065*sin(a),.049]
           b.link(p,q,.009,white,.074)
           b.link([p[0],p[1],.08],[q[0],q[1],.08],.01,sole,.007)
           p=q
         }
       })
     }
   }
   if(!f){
     // Kickboards and pull buoys beside the short wall, the reel for the lane lines opposite.
     B(-w/2+.5,.5,d/2-1.9,.5,.05,1.2,metal);for(const q of [-.5,.5])B(-w/2+.5,.25,d/2-1.9+q,.4,.5,.05,metal)
     if(!late)for(let i=0;i<13;i++)B(-w/2+.5,.545+i*.034,d/2-2.1+.012*(i%3),.3,.03,.44,cloth([0xe0b13a,0x2f63a0,0xc9483a][i%3]),rot(.05*(i%4-1.5)))
     obstacles.push([x-w/2,z+d/2-2.55,x-w/2+.8,z+d/2-1.25])
     for(const q of [-.8,.8]){C(w/2-.75,.55,q-7.7,.5,.05,late?rust:blue,rot(0,H),'tube');for(const e of [-.3,.3])B(w/2-.75+e,.1,q-7.7,.06,.2,.3,metal)}C(w/2-.75,.55,-7.7,.12,1.6,metal,rot(0,H))
     if(!late)for(let i=0;i<34;i++){const a=i*.74,r=.17+.0075*i;C(w/2-.75+r*cos(a),.55+r*sin(a),-8.3+(i*.37)%1.2,.05,.24,i%5?white:blue,rot(0,H),'stick')}
     obstacles.push([x+w/2-1.3,z-8.65,x+w/2-.2,z-6.75])
     for(const u of [-4.8,4.8])b.group(u,1.6,wall-.186,rot(),()=>{
       const foam=late?s(0xac6242,3,.84,.02,.4):s(0xe65332,3,.5,.05,.4)
       // Wall plate, two exposed bolts and a bent hook under the top cuff.
       B(0,.363,.104,.084,.28,.038,metal)
       for(const x of [-.024,.024])C(x,.474,.081,.009,.012,late?rust:iron,rot(0,H),'stick')
       B(0,.229,.018,.043,.014,.19,metal)
       B(0,.254,-.07,.043,.064,.014,metal)
       C(0,0,0,.35,.11,foam,rot(0,H),'lifebuoy')
       const cord=late?s(0xb4a583,28,.94,.01):white
       const join=(p,q,d=.014)=>b.link(p,q,d,cord,0,'stick')
       if(late){
         const end=[.395,-.327,-.037]
         join([.35,0,-.016],[.389,-.052,-.03])
         join([.389,-.052,-.03],[.403,-.169,-.044])
         join([.403,-.169,-.044],end)
         for(const k of [-1,0,1])join(end,[.394+k*.013,-.366+.009*k,-.043],.005)
       }
       for(let j=0;j<4;j++)b.group(0,0,0,rot(0,0,j*H),()=>{
         C(0,.293,0,.06,.098,late?stone:white,rot(0,0,H),'tube')
         if(!late||j===3)B(0,.35,-.016,.032,.041,.04,cord)
         if(late)return
         const rope=t=>[(.352+.055*sin(t*PI))*sin(t*H),(.352+.055*sin(t*PI))*cos(t*H),-.016]
         for(let i=0;i<8;i++)join(rope(i/8),rope((i+1)/8))
       })
     })
     L([-9,.75,wall-.1],[-5.6,.86,wall-.1],.035,wood);b.shape('hoop',-5.4,.87,wall-.1,.42,.05,.42,metal,rot(0,H))
     for(const [u,W,q] of [[2.1,1,112],[-2,.8,107]]){B(u,1.7,wall-.04,W+.08,.7,.03,wood);for(let j=0;j<4;j++)B(u-W*.3+j%2*W*.55,1.84-(j>1?.3:0),wall-.058,W*.38,.24,.006,s(0xe9e5d6,3,.8));for(let j=0;j<12;j++)B(u-W*.3+j%2*W*.55,1.92-Math.floor(j/2)%3*.05-(j>5?.3:0),wall-.063,W*.3,.012,.002,s(0x55595a,3,.8))}
     B(-9.8,1.5,-d/2+.6,.04,.04,.04,metal)
   }
   if(late)treeline(spec,w,d)
   diving(spec)
   // Steel glazing, ribbed convectors, one-sided viewing balcony.
   b.group(0,0,-d/2,rot(),()=>glazing(spec,w,6,Y))
   b.group(-w/2,0,-d*.174,rot(H),()=>glazing(spec,d*.652,3,Y))
   B(-w/2+.054,Y/2,d*.326,.109,Y,d*.348,late?oil:shell)
   B(w/2-.058,Y/2,0,.116,Y,d,late?oil:shell)
   B(w/2-.143,1.32,0,.055,2.64,d,ivory)
   // Diffusing panes above the service wing. Keep the backdrop consistent
   // when only the occupied storey of the neighbouring rooms is loaded.
   const span=d*.65,bay=span/3,lo=2.68,hi=Y-1.71,Hg=hi-lo
   const light=s(0xb2bfc1,34,.21,.14,.5)
   for(let i=0;i<3;i++){
     const v=-d/2+bay*(i+.5)
     B(w/2-.216,lo+Hg/2,v,.112,Hg,bay,light)
     B(w/2-.32,lo+Hg/2,v-bay/2,.289,Hg,.26,post)
     for(let j=1;j<4;j++)B(w/2-.32,lo+Hg/2,v-bay/2+bay*j/4,.077,Hg,.069,metal)
     for(let j=0;j<=2;j++)B(w/2-.325,lo+Hg*j/2,v,.095,.085,bay,metal)
   }
   B(w/2-.342,lo,-d/2+span/2,.29,.137,span,post)
   paceClock(spec,-w/2+.186,d*.202)
   coachTable(spec,-w/2+.58,d*.202)
   if(!f)obstacles.push([c.l+.27,z+d*.202-.6,c.l+.89,z+d*.202+.6])
   if(!late)spec.lamps.timer=trainingTimer(c.l+.186+.1215,base+1.89,c.z+d*.202)
   S(-w/2+.183,4.14,d*.202,1.58,1.58,7,rot(H),late?0:.184)
   B(0,h-.174,d/2-balcony*.5,w,.348,balcony,post)
   for(let i=0;i<5;i++){
     const u=(i-2)*w/5
     for(const y of [2.93,3.045])B(u,y,d/2-.19,w/5+.01,.064,.075,metal)
     for(const y of [4.05,6.84])B(u,y,d/2-.185,w/5,.096,.141,post)
     B(u,2.85,rim+.54,1.21,.132,.39,metal)
     for(const k of [-1,1])B(u,2.77,rim+.54+k*.114,1.14,.069,.063,late?stone:lit(0xfff2d4,2.76))
     for(const k of [-1,1])B(u+k*.39,2.97,rim+.54,.029,.259,.029,metal)
   }
   B(0,h-.083,rim,.999*w,.396,.115,post)
   for(let j=0;j<4;j++)B(0,h+.133+j*.29,rim,w,.043,.043,metal)
   for(let i=0;i<27;i++)B((i-13)*(w-.43)/26,h+.46,rim,.042,1.18,.048,metal)
   for(let i=0;i<6;i++){
     const u=(i-2.5)*w/6
     B(u,h/2,rim+.258,.216,h,.248,post)
     if(!f)obstacles.push([x+u-.11,z+rim+.134,x+u+.11,z+rim+.382])
     B(u,h*.52,d/2-.124,.041,h,.046,metal)
   }
   // Close the part of the double-height doorway which is on the other level.
   const lintel=(f+1)*h
   B(0,(Y+lintel)*.5,d/2-.041,1.15,Y-lintel,.095,late?oil:shell)
   if(f)B(0,h/2,d/2-.106,1.18,h,.092,ivory)
   roof(spec,w,d,Y,c,base)
 })
}
// Imagined enamel tile panel and training equipment along the solid end wall.
function teachingWall({b,B,C,L,late},w){
 const frame=late?rust:iron,slat=late?stone:s(0xb88556,27,.49,.05,.45)
 const red=s(0xd84e33,3,.48,.04,.35),gold=s(0xe4ab3c,3,.5,.04,.35)
 const R=rng(1268)
 b.group(w/2-.14,0,0,rot(-H),()=>{
  B(0,2.02,0,7.55,1.72,.062,late?stone:ivory)
  const turquoise=s(0x29949d,31,.36,.08,.28)
  for(let j=-20;j<=20;j++)for(let k=0;k<9;k++){
   const wave=2.3+1.22*sin(j*.52)+.5*sin(j*.93)
   const sun=(j-7)**2+(k-4)**2<13
   const color=k<wave-1.5?cobalt:k<wave?blue:k<wave+1?turquoise:sun?k<5?red:gold:null
   if(!color||late&&R()<.34)continue
   B(j*.18,1.3+k*.18,.041,.177,.177,.024,late&&R()<.36?tile:color)
  }
  for(const x of [-2.6,-1.77,-1.25])for(const side of [-1,1]){
   const y=2.37+.18*cos(x*5)
   L([x,y,.074],[x+side*.16,y+.121,.074],.035,cobalt,.022)
   L([x+side*.16,y+.121,.074],[x+side*.317,y+.146,.074],.035,cobalt,.022)
  }
  for(const x of [-2.55,0,2.55]){
   for(const k of [-1,1]){
    B(x+k*.86,.218,.375,.044,.434,.449,frame)
    B(x+k*.86,.045,.375,.111,.068,.482,frame)
   }
   for(let j=0;j<4;j++)if(!late||R()>.17)B(x,.446,.19+j*.124,2.27,.059,.111,slat)
   if(late)continue
   for(let j=0;j<6;j++)B(x-.62,.495+j*.04,.37,.311,.038,.415,[blue,red,gold][j%3],rot(.05*sin(j*2)))
   for(let j=0;j<3;j++)C(x+.58,.512+j*.074,.384,.216,.073,j===1?white:red,undefined,'ring')
  }
 })
}

export const mosaicView=(c,v)=>({x:c.r-1.65,z:c.z+v,yaw:H,pitch:.26})
export function mosaicAction(p,c){
 if(!c||sin(p.yaw)<.62||Math.abs(p.pitch)>.68)return
 if(Math.hypot(p.x-c.l-1,p.z-c.b+.94)<1.12)return 'toGulls'
 if(Math.abs(p.x-c.r+1.65)>.59)return
 if(Math.abs(p.z-c.z+1.85)<.85)return 'toSun'
 if(Math.abs(p.z-c.z-1.26)<.85)return 'toLearner'
}
export function learnerPool(spec,c){
 const {b,B,C,late,obstacles}=spec,{x,z,w,d}=c,a=3.75,r=2.25
 obstacles.push([x-a,z-r,x+a,z+r,1])
 b.group(x,0,z,rot(),()=>{
   walkway(B,w,d,a,r)
   teachingWall(spec,w)
   // Teaching hoops hang clear of the central door. Only the brackets and
   // the recessed line anchors remain when the pool is empty.
   const red=s(0xd84e33,3,.48,.04,.35),gold=s(0xe4ab3c,3,.5,.04,.35)
   const metal=late?rust:iron
   b.group(-2.79,0,-d/2+.15,rot(),()=>{
     B(0,1.78,0,3.45,.126,.057,metal)
     for(let j=-1;j<=1;j++){
       const u=j*1.07
       B(u,1.78,.112,.04,.04,.215,metal)
       B(u,1.81,.206,.04,.083,.04,metal)
       if(!late)for(let k=0;k<2;k++)
         C(u,1.455,.074+k*.064,.397,.045,[gold,red,blue][j+1],rot(0,H),'ring')
     }
   })
   for(const end of [-1,1]){
     B(end*(a-.01),-.1,0,.04,.139,.146,metal)
     B(end*(a-.044),-.108,0,.056,.04,.055,metal)
   }
   if(!late){
     B(0,-.141,0,2*a-.09,.016,.016,white)
     for(let j=-14;j<=14;j++)
       C(j*.25,-.141,0,.068,.185,Math.abs(j)>11?red:Math.abs(j)%4<2?gold:white,rot(0,0,H),'pipe')
   }
   for(const v of [-2.55,0,2.55])obstacles.push([c.r-.79,z+v-1.14,c.r,z+v+1.14])
   B(0,-1.04,0,2*a,.18,2*r,ceramic)
   for(const side of [-1,1]){
     B(0,-.5,side*(r+.04),2*a,1,.08,ivory)
     B(side*(a+.04),-.5,0,.08,1,r*2,ivory)
     B(0,-.923,side*.82,a*2-.2,.042,.113,blue)
   }
   if(!late)B(0,-.18,0,2*a,.04,2*r,water)
   else{
    const R=rng(198604)
    for(let i=0;i<64;i++){
     const size=.043+.12*R(),deck=i<38
     const u=deck?a+.48+R()*.98:a-.21-R()**2*4.8
     const v=(R()-.5)*(deck?7.44:4.1)
     if(!deck&&Math.abs(Math.abs(v)-.82)<.16)continue
     b.shape('stone'+(i>>1)%2,u,deck?.014:-.936,v,size,.029,size*.82,i%5?tile:blue,rot(R()*PI))
    }
   }
   ladder(spec,-1.69,-r+.15,.8)
 })
}
export function showers({b,B,C,late},c){
 const metal=late?rust:iron
 for(const k of [-1,1])for(let j=0;j<4;j++){
   b.group(c.x+k*(c.w/2-.17),0,c.t+1.15+j*(c.d-2.3)/3,rot(-k*H),()=>{
     B(0,1.136,.02,1.56,2.272,.085,ivory)
     C(0,1.52,.153,.019,1.444,metal)
     C(0,2.18,.312,.019,.344,metal,rot(0,H))
     C(0,2.136,.479,.087,.058,metal)
     B(0,.899,.175,.365,.08,.114,metal)
     for(let s of [-1,1])C(s*.149,.905,.246,.048,.093,s>0?blue:iron,rot(0,H))
     B(0,.017,.65,.137,.023,.14,rubber)
   })
 }
}
