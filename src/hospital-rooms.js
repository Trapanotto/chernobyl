// Period interiors for Hospital No. 126 (МСЧ-126). Room layouts, medical equipment
// and the state of the decontamination sluice are illustrative model interpretations.
import {surface as s,lit} from './geometry.js'
import {rng,rot,PI,sin,cos} from './math.js'
import {ironBed,stackingChair,canteenTable,housePlant,rotaryPhone} from './furniture.js'
import {poster} from './murals.js'
import {hospital,reception,cartPosition} from './hospital.js'
const H=PI/2

const steel=s(0xa2a9a7,2,.32,.72,.4),dark=s(0x252829,2,.55,.25,.45)
const rust=s(0x834e30,22,.78,.32,.4),enamel=s(0xe2e4dc,31,.28,.08,.35)
// Painted metal without the grout lines used on the ward walls.
const paintedMint=s(0x8db2ab,3,.34,.08,.3),paintedWhite=s(0xe2e4dc,3,.28,.08,.35)
const wornMint=s(0xa4b9a9,3,.76,.06,.3),wornTop=s(0x908879,3,.83,.03,.32)
const wornPull=s(0xc2bba5,2,.57,.29,.21)
const cream=s(0xe4dfd0,3,.56,.06,.4),mint=s(0x8db2ab,31,.34,.08,.3)
const wood=s(0x6d472e,27,.48,.1,.5),oak=s(0xa67044,27,.42,.12,.45)
const red=s(0xb13326,3,.42,.08,.3),blue=s(0x366480,3,.45,.08,.35)
const paper=s(0xe6dfc8,3,.78,.02,.7),glass=s(0x8aa8ad,33,.14,.32,.42)
const blanket=[0x4c6878,0x7d4c43,0x5a735e,0x8a7254].map(c=>s(c,28,.85,.02,.6))
const coat=s(0x3b3e3c,28,.9,.02,.7),helmet=s(0x3e4b3d,3,.36,.18,.35)

function digits({B,S},n,y){
 const t=String(n)
 B(0,y,.109,.38,.18,.029,blue)
 for(let i=0;i<t.length;i++)S((i-(t.length-1)/2)*.095,y,.134,.147,.153,64+Number(t[i]))
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

function doorNumbers(spec,c){
 const {b,m,f}=spec
 for(const e of m.doors){
  const a=m.rooms[e.u],d=m.rooms[e.v]
  const ward=a.ward?a:d.ward?d:null
  if(!ward||ward===c)continue
  if(e.u!==c.i&&e.v!==c.i)continue
  const out=(c.z<e.z?1:-1)
  b.group(e.x,0,e.z,rot(out>0?PI:0),()=>digits(spec,f*100+ward.ward,2.34))
 }
}

// Wheeled hospital stretcher (Каталка), length along x.
function stretcher(b,late,era){
 const B=b.box.bind(b),C=b.cyl.bind(b),m=late?rust:steel
 for(const sx of [-.72,.72])for(const sz of [-.26,.26]){
  C(sx,.07,sz,.07,.04,dark,rot(0,H))
  C(sx,.44,sz,.024,.66,m)
 }
 B(0,.78,0,1.88,.04,.64,m)
 B(0,.79,0,1.76,.02,.56,late?s(0x70695d,4,.75,.1,.5):enamel)
 if(!late)B(0,.845,0,1.78,.09,.58,era===1?s(0xd8d3c4,28,.86,.02,.6):s(0x9caea9,28,.72,.02,.5))
 if(era===1)B(.1,.91,0,1.25,.05,.62,blanket[1])
 for(const sx of [-.92,.92])B(sx,.84,0,.04,.1,.58,m)
}

// IV drip stand beside a bed or stretcher.
function ivStand(b,x,z,late,era){
 const B=b.box.bind(b),C=b.cyl.bind(b),m=late?rust:steel
 C(x,.03,z,.19,.04,m)
 C(x,.92,z,.016,1.78,m)
 B(x,1.79,z,.32,.022,.022,m)
 if(!late)for(const k of era===1?[-.13,.13]:[.13]){
  C(x+k,1.763,z,.006,.053,steel)
  C(x+k,1.741,z,.044,.013,steel)
  C(x+k,1.67,z,.042,.15,glass)
  C(x+k,1.584,z,.017,.031,enamel)
  C(x+k,1.566,z,.019,.012,dark)
  C(x+k,1.63,z,.036,.07,era===1?s(0xd9e6ea,3,.14,.1,.2):s(0xcad4d6,3,.2,.05,.2))
 }
}

// DP-5-style radiation survey meter box with probe (illustrative, shown on 26/27 April).
function dosimeter(b,x,y,z){
 const B=b.box.bind(b),C=b.cyl.bind(b)
 B(x,y+.08,z,.36,.16,.24,s(0x4b5642,3,.5,.15,.4))
 B(x,y+.165,z,.2,.02,.13,s(0x262d28,3,.4,.1,.4))
 B(x-.04,y+.178,z,.1,.008,.07,s(0xdfd9be,3,.5,0,.5))
 b.link([x+.18,y+.12,z],[x+.48,y+.08,z+.14],.014,dark)
 C(x+.52,y+.08,z+.16,.022,.16,steel,rot(0,0,H))
}

// Bench along local x axis.
// Local +Z faces the aisle. Keep the bedside furniture clear of radiators.
function bedside({B,C,L,late},id,close){
 const frame=late?wornMint:paintedWhite
 const missing=late&&id%2===1
 if(missing){
  // The empty drawer bay exposes its actual shelf under the window light.
  B(0,.265,0,.48,.43,.44,frame)
  B(0,.575,-.211,.442,.19,.018,dark)
  for(const side of [-1,1]){
   B(side*.23,.575,0,.02,.19,.44,frame)
   if(close)B(side*.211,.493,.014,.018,.026,.404,rust)
  }
 }else B(0,.36,0,.48,.62,.44,frame)
 B(0,.69,0,.52,.04,.48,late?wornTop:cream)
 for(const x of [-.2,.2])for(const z of [-.18,.18])B(x,.037,z,.032,.074,.032,late?rust:frame)
 if(late&&close){
  B(0,.064,.221,.478,.024,.006,rust)
  B(-.186,.686,.241,.148,.017,.004,rust)
  B(-.23,.121,.221,.017,.096,.005,rust)
 }
 for(const [y,h] of [[.268,.39],[.567,.163]]){
  if(missing&&y>.5)continue
  B(0,y,.227,.438,h,.018,late?wornMint:paintedMint)
  if(close){
   for(const side of [-1,1])B(side*.051,y+.041,.25,.014,.02,.03,late?rust:steel)
   B(0,y+.041,.27,.118,.018,.015,late?wornPull:steel)
  }else B(0,y+.041,.251,.116,.018,.032,late?wornPull:steel)
 }
 if(late)return
 const rim=id%2?blue:dark
 // Keep the tea below the rolled enamel lip, including in the close-up.
 const body=close?'tube':'pipe'
 C(-.093,.754,.09,.048,.088,paintedWhite,undefined,body)
 C(-.093,.806,.09,.05,.017,rim,undefined,close?'ring':'band')
 C(-.093,.799,.09,.044,.004,s(0x633317,3,.16,.02,.4),undefined,body)
 for(const y of [.738,.789])B(-.159,y,.09,.042,.009,.012,rim)
 B(-.181,.764,.09,.01,.06,.012,rim)
 if(close){
  C(-.093,.731,.09,.049,.005,rim,undefined,body)
  for(const y of [.738,.789])B(-.143,y,.09,.014,.015,.017,rim)
 }
 if(id%3){
  C(.081,.808,-.059,.077,.196,paintedMint,undefined,body)
  C(.081,.915,-.059,.058,.044,paintedMint,undefined,body)
  C(.081,.961,-.059,.039,.062,paintedMint,undefined,body)
  C(.081,.994,-.059,.049,.013,steel,undefined,body)
  if(close)for(const y of [.728,.889])C(.081,y,-.059,.078,.007,steel,undefined,body)
  L([.146,.881,-.059],[.204,.902,-.059],.018,steel)
  L([.204,.902,-.059],[.204,.793,-.059],.018,steel)
  L([.204,.793,-.059],[.146,.78,-.059],.018,steel)
 }
}
// Illustrative wired call switch on the first bedside cabinet in room 06.
function callSwitch({B,C,L,late}){
 B(.118,.719,.129,.082,.018,.143,dark)
 const lead=[[.118,.724,.064],[.156,.716,.043],[.213,.716,.018]]
 if(late){
  // Missing cover exposes the switch seat, terminals and a torn cord.
  B(.118,.73,.129,.072,.004,.133,rust)
  C(.118,.735,.146,.026,.007,steel,undefined,'band')
  C(.118,.733,.146,.022,.003,dark)
  for(const x of [.101,.135])C(x,.736,.091,.007,.008,cream)
  L(lead[2],[.231,.715,.008],.005,rust)
  L(lead[2],[.235,.715,.024],.005,cream)
  for(let i=1;i<lead.length;i++)L(lead[i-1],lead[i],.01,dark)
  return
 }
 B(.118,.738,.129,.074,.025,.132,cream)
 C(.118,.753,.146,.029,.008,steel,undefined,'tube')
 C(.118,.761,.146,.022,.013,red,undefined,'tube')
 for(const x of [.092,.144])C(x,.751,.181,.004,.003,steel)
 for(const z of [.083,.092,.101])B(.118,.751,z,.036,.002,.003,dark)
 const cord=[...lead,[.264,.716,-.034],[.282,.684,-.09],[.29,.574,-.19],[.304,.536,-.27],[.33,.596,-.31],[.33,.78,-.31]]
 for(let i=1;i<cord.length;i++)L(cord[i-1],cord[i],.009,dark)
 B(.33,.81,-.31,.033,.073,.055,cream)
}
function bedChart({B}){
 B(1.022,.669,0,.012,.25,.193,oak)
 B(1.03,.669,0,.005,.23,.17,paper)
 B(1.036,.783,0,.012,.032,.083,steel)
 for(let j=0;j<5;j++)B(1.034,.736-.034*j,0,.002,.006,.138,j?blue:red)
}

function waitBench(b,len,late){
 const B=b.box.bind(b),m=late?rust:steel,seat=late?s(0x7c6852,4,.75,.05,.5):oak
 for(const k of [-len/2+.22,len/2-.22])B(k,.21,0,.07,.42,.42,m)
 B(0,.44,0,len,.05,.44,seat)
 B(0,.78,.19,len,.28,.05,seat)
 for(const z of [-.08,.08])b.seat(-len*.25,0,0)
 b.seat(len*.25,0,0)
}

// Connecting double door between reception (783440881) and main block (776890387).
function linkDoor(b,x,z,a,late){
 const B=b.box.bind(b),S=b.sign.bind(b),leaf=late?rust:s(0x3a6e6a,3,.48,.18,.3)
 b.group(x,0,z,rot(a),()=>{
  B(0,1.16,.08,1.92,2.32,.14,dark)
  for(const k of [-1,1]){
   B(k*.44,1.12,.14,.84,2.22,.08,leaf)
   B(k*.44,1.42,.19,.56,.88,.025,glass)
   B(k*.11,1.04,.22,.04,.34,.06,steel)
  }
  S(0,2.54,.12,1.18,.28,100,undefined,late?0:.35)
 })
}

function medicineCabinet(b,late){
 const B=b.box.bind(b),m=late?rust:enamel
 B(0,.98,0,1.18,1.96,.42,m)
 B(0,.98,.215,1.08,1.82,.02,late?s(0x2d3230,3,.6,.1,.4):glass)
 for(let j=0;j<4;j++){
  const y=.36+j*.38
  B(0,y,.02,1.08,.03,.34,steel)
  if(!late)for(let i=-3;i<=3;i++)b.cyl(i*.13,y+.085,.08,.028,.12,[blue,red,paper,enamel][(i+j+4)%4])
 }
 B(.42,1.02,.24,.03,.18,.04,steel)
}

function cardWall(b,len,late,R){
 const B=b.box.bind(b),m=late?s(0x766c5c,4,.75,.05,.5):wood
 const count=Math.max(2,Math.floor(len/1.3))
 for(let k=0;k<count;k++){
  const u=(k-(count-1)/2)*(len/count)
  B(u,1.05,0,len/count-.06,2.1,.38,m)
  for(let j=0;j<5;j++){
   const y=.28+j*.36
   B(u,y,.04,len/count-.12,.03,.34,oak)
   for(let i=0;i<7;i++){
    if(late&&R()<.35)continue
    B(u-.42+i*.135,y+.14,.11,.09,.24,.22,[paper,s(0xc7b897,3,.8,0,.6),s(0x9fb0aa,3,.7,0,.5),s(0xc09b88,3,.7,0,.5)][(i+j+k)%4])
   }
  }
 }
}

function papersScatter(b,c,R,n){
 const B=b.box.bind(b)
 for(let i=0;i<n;i++){
  const u=c.l+.5+R()*(c.w-1),v=c.t+.5+R()*(c.d-1)
  B(u,.007+i*.0006,v,.16+.08*R(),.002,.22+.08*R(),i%3?paper:s(0xb5a88b,3,.9,0,.6),rot(R()*PI))
 }
}

// Schematic films for the lightbox, drawn without patient data.
function films({B,L}){
 const film=s(0x152634,3,.21,.06,.33),bone=lit(0x88a7b5,.84)
 for(const k of [-1,1]){
  B(k*.223,1.68,.075,.35,.414,.01,film)
  B(k*.223,1.884,.087,.124,.019,.017,steel)
  B(k*.223-.128,1.858,.082,.063,.014,.003,paper)
  // Curved ribs and collarbones on the chest diagram.
  const x=-.223
  for(let j=0;j<10;j++){
   const y=1.812-j*.026,w=.131-.0025*(j-5)**2
   let prev=[x+k*.012,y,.084]
   for(let i=1;i<=7;i++){
    const a=i*.36,next=[x+k*(.012+w*sin(a)),y+.018*sin(2*a)-.031*(1-cos(a)),.084]
    L(prev,next,i<5?.006:.004,bone)
    prev=next
   }
  }
  L([x+.015*k,1.806,.089],[x+k*.115,1.839,.089],.011,bone)
  L([.223+k*.024,1.502,.084],[.223+k*.03,1.599,.084],k<0?.023:.016,bone)
 }
 for(let i=0;i<16;i++)B(-.223,1.519+.021*i,.084,.02,.018,.005,bone)
 // Wrist, five metacarpals and three phalanges per finger, two in the thumb.
 for(let i=0;i<8;i++)B(.223+(i%4-1.5)*.019,1.612+.018*Math.floor(i/4),.084,.015,.014,.006,bone)
 for(const [i,angle] of [-.92,-.26,-.045,.175,.38].entries()){
  let x=.223+(i-2)*.017,y=i?1.643:1.623
  const lengths=i===0?[.058,.039,.029]:[.086,.048,.029,.021]
  const scale=[1,.94,1,.93,.76][i]
  for(const [j,length] of lengths.entries()){
   const a=angle+(i===0?j*.095:0),dx=sin(a),dy=cos(a)
   const u=x+length*scale*dx,v=y+length*scale*dy
   L([x,y,.084],[u,v,.084],.012-.001*j,bone)
   B(u,v,.084,.015-.001*j,.009,.009,bone,rot(0,0,-a))
   x=u+.009*dx;y=v+.009*dy
  }
 }
}

// A two-tier wheeled trolley. Keep its footprint unchanged across eras.
function instrumentCart({b,B,C,late}){
 const frame=late?rust:steel,paint=late?steel:mint
 for(const x of [-.444,.444]){
  for(const z of [-.235,.235]){
   C(x,.51,z,.015,.8,frame)
   B(x,.096,z,.032,.084,.046,frame)
   C(x-.019,.059,z,.058,.038,dark,rot(0,H))
   C(x-.019,.059,z,.031,.043,frame,rot(0,H))
  }
  C(x,.912,0,.016,.49,frame,rot(0,H))
  C(x,.912,0,.022,.24,late?dark:mint,rot(0,H))
 }
 for(const y of [.282,.833]){
  B(0,y,0,.94,.027,.524,paint)
  for(const x of [-.459,.459])B(x,y+.023,0,.019,.047,.52,frame)
  for(const z of [-.253,.253])B(0,y+.023,z,.92,.047,.016,frame)
 }
 // An enamel basin with a rolled dark rim, left empty after abandonment.
 b.group(-.193,.847,-.092,rot(late?-.29:0),()=>{
  B(0,.009,0,.394,.014,.216,late?steel:enamel)
  for(const k of [-1,1]){
   B(k*.192,.031,0,.012,.054,.217,late?rust:enamel)
   B(0,.031,k*.104,.384,.054,.012,late?rust:enamel)
   B(k*.192,.06,0,.014,.006,.221,dark)
   B(0,.06,k*.104,.385,.006,.014,dark)
  }
  if(!late)for(let i=0;i<3;i++)C(-.099+i*.097,.052,0,.036,.159,cream,rot(0,H))
 })
 if(late){
  for(const x of [-.29,-.15,.22])B(x,.848,.144,.102,.002,.065,rust,rot(x*3))
  return
 }
 const amber=s(0x81431d,3,.217,.22,.44),cloth=s(0x31756c,28,.85,.01,.5)
 for(let i=0;i<3;i++){
  const x=.135+i*.114,h=i===1?.127:.151
  C(x,.847+h/2,-.141,.045,h,amber)
  C(x,.847+h*.52,-.141,.046,.064,paper)
  C(x,.847+h*.63,-.141,.047,.009,i===1?blue:red)
  C(x,.85+h,-.141,.03,.022,amber)
  C(x,.873+h,-.141,.031,.026,dark)
 }
 for(let i=0;i<3;i++)b.shape('pad',.236,.865+i*.034,.096,.334,.036,.206,i===2?cream:cloth,rot(i*.028))
 for(const x of [-.297,-.123]){
  C(x,.894,.131,.074,.094,steel)
  C(x,.944,.131,.078,.016,enamel)
  C(x,.961,.131,.018,.021,dark)
 }
 for(let i=0;i<4;i++)b.shape('pad',-.219,.329+i*.064,0,.368,.066,.357,i%2?cream:cloth,rot(i*.021))
 C(.213,.413,0,.173,.238,steel)
 C(.213,.544,0,.181,.028,enamel)
 for(const x of [.152,.274])B(x,.574,0,.013,.038,.018,steel)
 B(.213,.596,0,.136,.012,.018,dark)
}

function operatingTable({b,B,C,late}){
 const trim=late?rust:steel,paint=late?rust:s(0xdce4db,3,.36,.16,.4)
 C(0,.05,0,.44,.1,dark)
 C(0,.207,0,.289,.262,paint)
 C(0,.495,0,.164,.349,trim)
 C(0,.328,0,.307,.041,trim)
 B(0,.635,0,1.44,.077,.47,dark)
 for(const k of [-1,1]){
  B(0,.712,k*.359,1.98,.032,.026,trim)
  for(const j of [-1,1]){
   C(j*.51,.715,k*.347,.046,.062,trim,rot(0,H))
   C(j*.51,.715,k*.382,.022,.021,dark,rot(0,H))
  }
  B(.124,.089,k*.387,.157,.035,.141,trim,rot(0,0,.21))
 }
 const pad=s(0x3a6e6a,28,.65,.04,.5)
 for(const [x,w] of [[-.754,.514],[0,.966],[.754,.514]]){
  B(x,.719,0,w,.08,.673,paint)
  if(!late)b.shape('pad',x,.806,0,w-.006,.096,.643,pad)
 }
 B(-.72,.724,.389,.085,.05,.24,trim)
 B(-.72,.761,.503,.48,.05,.2,trim)
 B(-1.127,.743,0,.285,.066,.421,trim)
 if(!late){
  b.shape('pad',-1.127,.82,0,.265,.096,.414,pad)
  b.shape('pad',-.72,.81,.503,.476,.052,.194,pad)
 }
}
function operatingLight({B,C,late}){
 const paint=late?rust:s(0xe2e2d1,3,.33,.19,.4)
 const trim=late?rust:steel,off=s(0x6d6a60,3,.4,.1,.4)
 C(0,-.33,0,.045,.766,trim)
 C(0,-.596,0,.129,.188,paint)
 C(0,-.688,0,.479,.093,paint)
 C(0,-.751,0,.579,.102,paint)
 C(0,-.8,0,.596,.033,trim)
 for(let i=0;i<6;i++){
  const a=i*PI/3,x=.359*cos(a),z=.359*sin(a)
  C(x,-.825,z,.148,.033,dark)
  C(x,-.845,z,.131,.021,trim)
  if(!late||i%3)C(x,-.861,z,.113,.019,late?off:lit(0xf8fbff,2.4))
  const t=a+PI/6
  B(.51*cos(t),-.819,.51*sin(t),.081,.011,.029,dark,rot(-t))
 }
 C(0,-.833,0,.157,.048,dark)
 C(0,-.86,0,.132,.021,late?off:lit(0xf8fbff,2.6))
 C(0,-.96,0,.021,.207,trim)
 C(0,-1.064,0,.043,.021,paint)
}
// Illustrative ward call panel. The nine positions correspond to the rooms
// on this floor, with no patient details on the desk.
function dutyDesk({b,B,C,late}){
 B(0,.982,-.21,.784,.294,.209,late?rust:mint)
 B(0,.984,-.101,.739,.25,.016,late?steel:cream)
 const face=rot(0,H)
 for(let i=0;i<9;i++){
   const x=(i-4)*.078
   B(x,1.052,-.09,.06,.046,.008,dark)
   if(late&&i%3===1)continue
   C(x,1.052,-.082,.016,.013,late?dark:i===5?lit(0xff9839,2.2):red,face)
   C(x,.965,-.088,.023,.016,steel,face)
   C(x,.965,-.073,.017,.019,late?rust:dark,face)
 }
 for(const k of [-1,1])B(k*.301,.889,-.087,.089,.012,.019,dark)
 if(late){
   B(-.31,.839,.118,.25,.006,.19,paper,rot(-.22))
   return
 }
 b.group(.492,.836,.097,rot(PI+.16),()=>rotaryPhone(b))
 b.group(-.263,.84,.119,rot(.11),()=>{
   B(0,.009,0,.463,.017,.308,blue)
   for(const k of [-1,1]){
     B(.11*k,.023,0,.212,.013,.29,paper)
     B(.11*k,.031,-.117,.184,.002,.013,blue)
     for(let i=0;i<9;i++)B(.11*k,.031,-.086+.025*i,.186,.002,.002,steel)
     B(.11*k-.046,.032,.018,.002,.002,.214,red)
   }
   B(0,.035,.032,.011,.011,.161,dark)
   B(0,.035,-.041,.012,.012,.024,steel)
 })
 for(let j=0;j<3;j++){
   B(-.665,.872+j*.067,-.105,.31,.06,.36,[blue,wood,dark][j])
   B(-.665,.872+j*.067,.076,.165,.036,.004,paper)
 }
}
export function hospitalRoom(spec,c,k){
 const {b,B,C,S,R,m,f,era,late,obstacles,lamps}=spec
 const isMain=m.b.id===hospital.id,isRec=m.b.id===reception.id
 const isMaternity=m.b.id===84141285,isChildren=m.b.id===84141463
 if(isMaternity&&k==='ward'&&c.w>4.2&&c.d>4.2&&m.stairs?.room!==c){
  // Maternity ward: wheeled open-top newborn bassinet carts along the outer wall.
  const frame=late?rust:steel,south=c.t>=0,bedZ=south?c.b-1.35:c.t+1.35
  const sideMat=late?s(0x6b6a60,4,.75,.1,.3):glass
  const xs=[c.l+1.4,c.r-1.4].filter(ux=>!m.doors.some(e=>Math.hypot(e.x-ux,e.z-bedZ)<1.9)&&Math.hypot(ux-c.x,bedZ-c.z)>1.35)
  for(const ux of xs){
   b.group(ux,0,bedZ,rot(),()=>{
    for(const cx of [-.34,.34])for(const cz of [-.2,.2]){C(cx,.38,cz,.014,.72,frame);C(cx,.04,cz,.032,.03,dark,rot(0,0,H))}
    B(0,.24,0,.68,.025,.4,frame)
    B(0,.57,0,.72,.03,.44,frame)
    // Open-top tubular rim rails and low acrylic/glass side panels.
    B(0,.78,-.23,.76,.025,.025,frame)
    B(0,.78,.23,.76,.025,.025,frame)
    B(-.38,.78,0,.025,.025,.46,frame)
    B(.38,.78,0,.025,.025,.46,frame)
    B(0,.66,-.22,.72,.18,.018,sideMat)
    B(0,.66,.22,.72,.18,.018,sideMat)
    B(-.36,.66,0,.018,.18,.44,sideMat)
    B(.36,.66,0,.018,.18,.44,sideMat)
    if(!late){
     B(0,.61,0,.66,.07,.39,cream)
     B(.08,.655,0,.42,.035,.35,s(0x9fc2c6,28,.85,0,.5))
     b.shape('pillow',-.19,.665,0,.2,.07,.24,s(0xf4f2ea,28,.9,0,.5))
    }
   })
   addObs(obstacles,ux,bedZ,.88,.62)
  }
  b.shape('sheet',c.l+.14,1.68,c.z,.82,1.08,.001,poster('hands'),rot(H))
  if(late)papersScatter(b,c,R,10)
  return true
 }
 if(isChildren&&k==='clinic'&&c.w>4.2&&c.d>4.2&&m.stairs?.room!==c){
  // Pediatric clinic: height stadiometer & exam table away from doors & center.
  const tx=c.l+1.55,tz=c.t+1.2
  if(!m.doors.some(e=>Math.hypot(e.x-tx,e.z-tz)<1.9)&&Math.hypot(tx-c.x,tz-c.z)>1.35){
   b.group(tx,0,tz,rot(),()=>{
    B(0,.42,0,1.5,.08,.62,late?rust:enamel)
    for(const cx of [-.68,.68])for(const cz of [-.26,.26])C(cx,.2,cz,.02,.4,steel)
   })
   addObs(obstacles,tx,tz,1.65,.78)
  }
  // Wooden height measuring stadiometer on north wall.
  B(c.r-1.1,.95,c.t+.14,.26,1.9,.08,late?rust:oak)
  b.shape('sheet',c.l+.14,1.68,c.z,.82,1.08,.001,poster('eyes'),rot(H))
  b.shape('sheet',c.r-.14,1.68,c.z,1.4,.92,.001,poster('alphabet'),rot(-H))
  if(late)papersScatter(b,c,R,8)
  return true
 }
 if(!isMain&&!isRec)return false

 // Corridor handrails and ward door numbers.
 if(k==='aisle'||k==='hall'||k==='stair'){
  if(isMain&&f===0&&k==='hall'){
   linkDoor(b,.65,c.t+.04,0,late)
  }
  if(k==='aisle'){
   doorNumbers(spec,c)
   for(const [z,a] of [[c.t+.12,0],[c.b-.12,PI]]){
    b.group(c.x,0,z,rot(a),()=>{
     if(c.w>4)B(0,.96,.04,c.w-1.2,.045,.045,late?rust:oak)
     if(c.w>8)for(let i=-1;i<=1;i+=2)b.shape('sheet',i*c.w*.22,1.66,.02,1.4,.9,.001,poster(i<0?'hands':'eyes'))
    })
   }
   if(late)papersScatter(b,c,R,14)
  }
  if(isMain&&k==='stair'){
   // Lift doors along the north wall of the stair landing.
   b.group(c.l+2.2,0,c.t+.13,rot(),()=>{
    B(0,1.15,0,1.64,2.3,.12,late?rust:steel)
    for(const q of [-1,1])B(q*.36,1.08,.075,.7,2.14,.04,late?rust:mint)
    S(0,2.48,.09,.78,.28,43)
    S(.95,2.48,.09,.24,.22,64+f)
   })
   if(f===0)b.group(c.r-1.8,0,c.b-.13,rot(PI),()=>{S(0,1.7,.04,.95,.62,107)})
  }
  return true
 }

 // 1) Reception / Triage hall (783440881)
 if(k==='triage'){
  // Door east to the main building.
  linkDoor(b,0,c.t+.04,0,late)
  // Glazed registration counter in the north-east quadrant (clear of door u=0 and gate v=+2.60).
  const rx=c.r-1.85,rz=c.t+1.35
  b.group(rx,0,rz,rot(),()=>{
   B(0,.52,0,2.7,1.04,.64,late?rust:mint)
   B(0,1.06,0,2.82,.05,.76,enamel)
   // A low opening in the middle pane lets staff pass records across the sill.
   const frame=late?rust:steel
   for(const q of [-1,1]){
    B(q*.86,1.6,-.18,.84,1.02,.04,glass)
    for(const x of [.44,1.29])B(q*x,1.61,-.18,.04,1.05,.065,frame)
    B(q*.59,2.24,-.18,.035,.26,.035,frame)
   }
   if(!late)B(0,1.81,-.18,.84,.56,.04,glass)
   B(0,1.53,-.18,.89,.04,.07,frame)
   B(0,2.12,-.18,2.68,.06,.08,frame)
   S(0,2.36,-.14,1.95,.36,111,undefined,late?0:.35)
   if(!late){
    b.group(-.97,1.085,.1,rot(PI+.36),()=>rotaryPhone(b))
    B(-.06,1.098,.08,.34,.026,.25,blue,rot(.1))
    B(-.06,1.114,.08,.32,.007,.23,paper,rot(.1))
    for(let i=0;i<6;i++)B(-.06,1.118,.015+i*.026,.26,.001,.003,blue,rot(.1))
    C(-.35,1.138,.12,.058,.106,cream)
    for(let i=-1;i<=1;i++)C(-.35+i*.025,1.21,.12,.006,.14,i?blue:red,rot(0,0,-i*.15))
   }
   // Card index against the wall, visible through the service opening.
   B(0,1.02,-1.05,1.84,2.04,.36,late?rust:wood)
   for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
    const x=i*.35,y=1.01+j*.22,z=late&&(i+j)%3===0?-.68:-.87
    B(x,y,z-.12,.33,.2,.28,late?wood:oak)
    B(x,y+.03,z+.022,.15,.074,.008,paper)
    B(x,y-.04,z+.034,.1,.018,.03,frame)
   }
   if(era===1)dosimeter(b,.55,1.085,0)
  })
  addObs(obstacles,rx,rz,2.82,.82)
  addObs(obstacles,rx,rz-.96,1.84,.6)
  b.shape('sheet',c.r-1.2,1.78,c.b-.13,1.05,.76,.001,poster('hands'),rot(PI))
  // Waiting benches along west-side flanks (clear of entrance at x=0, z=+2.60).
  for(const u of [c.l+1.4,c.r-1.5]){
   b.group(u,0,c.b-.75,rot(PI),()=>waitBench(b,1.9,late))
   addObs(obstacles,u,c.b-.75,1.95,.55)
  }
  // Stretcher parked on the west-north side.
  const sx=c.l+1.55,sz=c.t+1.1
  b.group(sx,0,sz,rot(),()=>stretcher(b,late,era))
  addObs(obstacles,sx,sz,1.95,.72)
  if(era===1)ivStand(b,sx+1.12,sz,false,era)
  // Clock, phone and hygiene poster.
  b.group(c.l+.14,0,c.z,rot(H),()=>{
   S(0,2.1,.02,.6,.6,7)
   S(0,1.45,.02,.52,.32,48)
   b.shape('sheet',0,1.7,.9,.58,.78,.001,poster('hands'))
  })
  if(late)papersScatter(b,c,R,28)
  return true
 }

 // 2) Decontamination / Sanitary sluice (Санпропускник) in 783440881
 if(k==='sluice'){
  // Tiled dado & steel wash trough along the north wall (v = c.t).
  b.group(c.x,0,c.t+.42,rot(),()=>{
   B(0,.82,0,2.8,.12,.56,enamel)
   B(0,.41,0,2.6,.72,.44,steel)
   for(const i of [-.9,0,.9]){C(i,.98,-.18,.025,.28,steel);C(i,1.08,-.1,.025,.18,steel,rot(0,H))}
   S(0,2.1,-.32,1.6,.34,101,undefined,late?0:.25)
  })
  addObs(obstacles,c.x,c.t+.42,2.85,.66)
  // Slatted bench & hooks along the east side of the room (clear of doors at c.l/c.r middle).
  const bx=c.r-1.15,bz=c.b-.75
  b.group(bx,0,bz,rot(PI),()=>{
   waitBench(b,1.7,late)
   // On 26/27 April: discarded turnout gear from the first-night responders.
   if(era===1){
    B(-.42,.56,0,.58,.14,.42,coat,rot(.2))
    B(.38,.55,0,.44,.12,.38,s(0x4f4438,28,.9,.02,.7),rot(-.3))
    C(-.18,.69,-.04,.14,.16,helmet)
    C(.24,.69,.05,.14,.16,s(0x883526,3,.4,.15,.4))
    for(const q of [-.52,-.36,.32,.48])C(q,.18,-.4,.075,.34,dark)
   }
  })
  addObs(obstacles,bx,bz,1.78,.58)
  // Sealed hatch toward the basement with radiation warning sign in 2019.
  const hx=c.l+1.45,hz=c.b-.82
  B(hx,.04,hz,1.2,.08,1.0,late?rust:steel)
  B(hx,.085,hz,1.06,.02,.86,dark)
  B(hx,.11,hz,.08,.04,.24,steel)
  if(era===1)dosimeter(b,c.x+1.1,.88,c.t+.42)
  if(era===2){
   // Fasten the plaque to the pier between the windows, clear of the pipe.
   const signX=c.x-.07
   B(signX,1.5,c.b-.111,.79,.41,.026,rust)
   S(signX,1.5,c.b-.126,.76,.38,2,rot(PI))
  }
  return true
 }

 // 3) Polyclinic Foyer (776890387, f = 0)
 if(k==='foyer'){
  // Patient card index wall east of the central clinic door (31.65, 1.3).
  const fx=c.r-2.1,fz=c.b-.35,fw=3.6
  b.group(fx,0,fz,rot(PI),()=>{
   cardWall(b,fw,late,R)
  })
  addObs(obstacles,fx,fz,fw,.52)
  // Reception desk tucked near the south-west corner (clear of gate at c.x and aisle door at z=0).
  const dx=c.l+.95,dz=c.t+2.1
  b.group(dx,0,dz,rot(H),()=>{
   B(0,.52,0,2.2,1.04,.64,late?rust:mint)
   B(0,1.06,0,2.3,.05,.72,enamel)
   S(0,2.1,-.15,1.8,.36,111,undefined,late?0:.35)
  })
  addObs(obstacles,dx,dz,.82,2.32)
  // Waiting bench along the north-west flank beside the card wall.
  b.group(c.l+2.1,0,c.b-.75,rot(PI),()=>waitBench(b,1.9,late))
  addObs(obstacles,c.l+2.1,c.b-.75,1.96,.55)
  if(!late)housePlant(b,c.r-1.0,c.t+1.0,1.45,false)
  if(late)papersScatter(b,c,R,38)
  b.group(c.x,0,c.t+.12,rot(),()=>b.shape('sheet',2.9,1.72,.02,.65,.86,.001,poster('hands')))
  return true
 }

 // 4) Operating / Procedure room (surgery)
 if(k==='surgery'){
  const tx=c.x+2.1,tz=c.z
  b.group(tx,0,tz,rot(),()=>operatingTable(spec))
  addObs(obstacles,tx-.12,tz+.11,2.32,.994)
  b.group(tx,3.26,tz,rot(late?.18:0,late?.12:0),()=>operatingLight(spec))
  if(!late)lamps.surgical=[tx,2.4,tz,1]
  const {x:ix,z:iz}=cartPosition(c)
  b.group(ix,0,iz,rot(),()=>instrumentCart(spec))
  addObs(obstacles,ix,iz,1.06,.64)
  // Two gas cylinders in rack.
  const gx=c.r-.7,gz=c.t+.9
  for(const [off,col] of [[-.18,blue],[.18,s(0x6d7572,3,.4,.2,.4)]]){
   C(gx+off,.62,gz,.11,1.24,late?rust:col)
   C(gx+off,1.28,gz,.03,.1,steel)
  }
  addObs(obstacles,gx,gz,.65,.42)
  // Medicine cabinet.
  b.group(c.r-1.8,0,c.b-.32,rot(PI),()=>medicineCabinet(b,late))
  addObs(obstacles,c.r-1.8,c.b-.32,1.24,.5)
  ivStand(b,tx-1.3,tz-.72,late,era)
  return true
 }

 // 5) X-Ray room (xray)
 if(k==='xray'){
  const tx=c.x+1.6,tz=c.t+1.45
  b.group(tx,0,tz,rot(),()=>{
   const paint=late?rust:mint,trim=late?rust:enamel
   B(0,.065,0,1.82,.13,.68,dark)
   B(0,.443,0,1.7,.646,.62,paint)
   B(0,.82,0,2.1,.08,.76,dark)
   for(const k of [-1,1]){
    B(0,.756,k*.37,2.08,.052,.043,steel)
    B(k*.545,.404,.315,.495,.513,.026,trim)
    for(let j=0;j<6;j++)B(k*.545,.24+.048*j,.332,.338,.014,.01,dark)
   }
   B(0,.649,.34,.68,.088,.114,steel)
   B(0,.649,.41,.26,.028,.04,dark)
   // Floor-mounted carriage, articulated arm and tube housing.
   B(-.85,.058,-.537,.416,.116,.316,dark)
   B(-.85,1.25,-.537,.22,2.31,.21,trim)
   B(-.85,1.25,-.42,.081,2.19,.031,steel)
   B(-.85,1.916,-.52,.308,.348,.302,paint)
   B(-.85,1.916,-.233,.153,.149,.48,steel)
   B(-.42,1.916,0,.952,.143,.142,trim)
   C(0,1.838,0,.095,.16,steel)
   C(0,1.695,0,.154,.508,paint,rot(0,0,H))
   for(const k of [-1,1]){
    C(k*.24,1.695,0,.163,.046,dark,rot(0,0,H))
    C(k*.274,1.695,0,.103,.035,steel,rot(0,0,H))
    B(k*.144,1.696,.189,.019,.019,.138,steel)
   }
   B(0,1.696,.253,.307,.024,.025,dark)
   B(0,1.496,0,.212,.144,.2,trim)
   C(0,1.4,0,.072,.059,dark)
   b.wire([-.85,2.32,-.413],[.28,1.695,0],late?.91:.32,.024,dark,10)
  })
  addObs(obstacles,tx,tz-.14,2.16,1.17)
  // Lead-glass shield screen & operator console near west edge.
  const sx=c.l+1.45,sz=c.b-.95
  b.group(sx,0,sz,rot(H),()=>{
   B(0,.98,0,1.35,1.96,.12,late?rust:mint)
   B(0,1.42,0,.78,.58,.14,s(0x27363a,3,.14,.4,.3))
   B(0,.44,.42,.9,.88,.52,dark)
   B(0,.92,.42,.82,.08,.44,steel)
   for(const k of [-1,1]){
    B(k*.197,.973,.332,.293,.023,.163,dark)
    B(k*.197,.987,.332,.261,.009,.136,late?wood:paper)
    B(k*.197,.995,.332,.006,.006,.102,dark,rot(k*.36))
    C(k*.304,.991,.542,.054,.063,late?rust:dark)
    B(k*.304,1.025,.52,.006,.005,.041,cream)
   }
   for(let i=-2;i<=2;i++)C(i*.074,.974,.542,.024,.036,late?rust:i===2?red:cream)
  })
  addObs(obstacles,sx+.3,sz,.84,1.42)
  // Negatoscope (X-ray lightbox) on the solid end wall.
  if(!late)lamps.lightbox=[c.r-.22,1.68,c.z,3]
  b.group(c.r-.15,0,c.z,rot(-H),()=>{
   B(0,1.68,0,1.04,.58,.1,steel)
   B(0,1.68,.06,.94,.48,.02,late?s(0x5d615e,3,.3,.1,.3):lit(0xd6eef4,1.6))
   for(const y of [1.426,1.934])B(0,y,.078,.982,.026,.04,late?rust:steel)
   for(const k of [-1,1])B(k*.489,1.68,.074,.028,.533,.04,late?rust:steel)
   for(const k of [-1,1]){
    const x=k*.223
    B(x,1.365,.023,.157,.072,.077,late?rust:steel)
    B(x+.025,1.365,.069,.059,.046,.02,dark)
    B(x+.025,1.365,.082,.043,.031,.012,late?rust:cream)
    C(x-.04,1.365,.067,.02,.017,dark,rot(0,H))
    C(x-.04,1.365,.079,.014,.01,late?rust:lit(0xffab48,2.6),rot(0,H))
   }
   B(0,1.68,.074,.012,.48,.014,steel)
   if(!late)films(spec)
  })
  return true
 }

 // 6) Nurse station (duty) & Laboratory / Pharmacy (pharmacy)
 if(k==='duty'||k==='pharmacy'){
  const outerSouth=isRec?false:c.t>=0
  const dx=c.x+(c.w>8?2.4:0),dz=outerSouth?c.b-1.1:c.t+1.1
  b.group(dx,0,dz,rot(outerSouth?PI:0),()=>{
   B(0,.39,0,1.8,.78,.72,late?rust:oak)
   B(0,.81,0,1.9,.05,.78,enamel)
   if(k==='duty'&&isMain&&f>0)return dutyDesk(spec)
   B(-.4,.86,.1,.28,.02,.21,paper)
   B(.45,.89,.1,.22,.1,.17,dark)
   if(k==='pharmacy'&&!late){
    for(let i=-3;i<=3;i++)C(i*.08,.93,-.12,.015,.14,glass)
    C(.62,.94,-.14,.06,.22,steel)
   }
  })
  addObs(obstacles,dx,dz,1.96,.86)
  // Medicine cabinet against side wall near the outer corner (clear of doors at z=0 in reception).
  const cz=isRec?c.t+1.15:c.z
  b.group(c.r-.32,0,cz,rot(-H),()=>medicineCabinet(b,late))
  addObs(obstacles,c.r-.32,cz,.5,1.24)
  if(k==='duty')b.group(c.l+.14,0,isRec?c.t+1.15:c.z,rot(H),()=>b.shape('sheet',0,1.7,.02,.62,.82,.001,poster('hands')))
  if(late)papersScatter(b,c,R,16)
  return true
 }

 // 7) Hospital Wards (numbered 101..409 + EG 1)
 if(k==='ward'){
  const east=c.t>=0
  const bedZ=east?c.b-1.48:c.t+1.48
  const tableZ=east?c.b-.79:c.t+.79
  const wallZ=east?c.t+.45:c.b-.45
  const beds=c.w>12?3:2
  for(let i=0;i<beds;i++){
   // Leave the centre arrival clear even in the shallower west wing.
   const slot=c.l+2.2+i*3.4
   if(slot>c.r-1.8)continue
   const bx=Math.hypot(slot-c.x,bedZ-c.z)<1.25?c.x-1.15:slot
   const id=i+f+(c.ward||0)
   b.group(bx,0,bedZ,rot(east?H:-H),()=>{
    ironBed(b,blanket[id%blanket.length],late,{ward:true})
    if(!late)bedChart(spec)
   })
   addObs(obstacles,bx,bedZ,1.02,2.1)
   const nx=bx+.78
   if(nx<c.r-.6){
    b.group(nx,0,tableZ,rot(east?PI:0),()=>{
     const close=isMain&&f>0&&c.ward===6&&!i
     bedside(spec,id,close)
     if(close)callSwitch(spec)
    })
    addObs(obstacles,nx,tableZ,.56,.52)
   }
   if(i===0&&(era===1||!late))ivStand(b,bx-.72,bedZ+(east?.45:-.45),late,era)
  }
  // Wardrobe / locker near corridor corner away from the central door.
  const lx=c.r-.85
  if(c.w>6&&Math.hypot(lx-c.x,wallZ-c.z)>1.8){
   b.group(lx,0,wallZ,rot(east?0:PI),()=>{
    const body=late?wornTop:paintedMint
    B(0,.99,-.012,1.15,1.82,.476,body)
    B(0,.046,0,1.09,.092,.45,late?rust:dark)
    // Thin pressed vents and centre rebate share the existing metal batches.
    const strip=(x,y,w,h,m)=>b.shape('sheet',x,y,.252,w,h,.001,m)
    b.shape('sheet',0,.99,.228,1.102,1.762,.001,dark)
    for(const side of [-1,1]){
     const x=side*.275
     B(x,.99,.239,.536,1.74,.022,late?wornMint:paintedWhite)
     for(let i=0;i<3;i++)strip(x,1.69-i*.044,.31,.018,dark)
     B(side*.064,1.01,.269,.027,.153,.042,late?wornPull:steel)
     if(late){
      strip(x,.136,.536,.032,rust)
      strip(side*.526,.184,.033,.087,rust)
     }
    }
   })
   addObs(obstacles,lx,wallZ,1.22,.58)
  }
  if(c.w>8)b.group(c.l+1.3,0,east?c.t+.52:c.b-.52,rot(east?0:PI),()=>{
   canteenTable(b,1.2,.72,enamel,late)
   stackingChair(b,oak,late)
  })
  if(c.w>8)addObs(obstacles,c.l+1.3,east?c.t+.52:c.b-.52,1.28,.8)
  if(late)papersScatter(b,c,R,12)
  return true
 }

 return false
}
