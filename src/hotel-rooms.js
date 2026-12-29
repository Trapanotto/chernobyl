// Furniture is illustrative. The room numbers are model identifiers.
import {surface as s,lit} from './geometry.js'
import {rng,rot,PI,sin,cos} from './math.js'
import {woven,riverArt} from './murals.js'
import {decorate} from './wall-decor.js'
import {diningChair,bedding,housePlant} from './furniture.js'
const H=PI/2
const oak=s(0xbd8051,27,.423,.139,.43),walnut=s(0x673d29,27,.41,.16,.52)
const fadedOak=s(0x998571,27,.82,.02,.43),fadedWalnut=s(0x695446,27,.86,.02,.52)
// Sunlight reaches the bed and nightstand by the window.
const paleOak=s(0xc9b598,27,.84,.02,.45),paleWalnut=s(0xa48872,27,.87,.02,.53)
const dullBrass=s(0xc7ad78,2,.57,.32,.22)
const linen=s(0xe7e1c9,28,.743,.019,.39),cream=s(0xe5dbc1,3,.59,.045,.47)
const gold=s(0xcda15a,2,.34,.64,.64),steel=s(0x797971,2,.41,.47,.17),dark=s(0x292b29,2,.526,.34,.52)
const enamel=s(0xdfdfcf,31,.285,.061,.49),rust=s(0x915230,22,.792,.34,.24)
const teal=s(0x385751,9,.436,.31,.46),leather=s(0x713e2c,28,.626,.092,.42)
export const cotton=[0x465853,0x965541,0x9f7543,0x65727c,0x685853].map(c=>s(c,28,.86,.04,.47))
function digits({B,S},n,y){
 const t=String(n)
 B(0,y,.109,.38,.18,.029,teal)
 for(let i=0;i<t.length;i++)S((i-(t.length-1)/2)*.095,y,.134,.147,.153,64+Number(t[i]))
}
export function corridor(spec,c){
 const {b,B,C,S,m,f,late}=spec
 for(const e of m.doors){
   const room=m.rooms[e.v]
   if(e.u!==c.i||!room.guest)continue
   const k=e.z>0?-1:1
   b.group(e.x,0,e.z,rot(k===1?0:PI),()=>{
     digits(spec,100*f+room.guest,2.351)
     B(.764,1.512,.145,.174,.332,.05,late?rust:gold)
     B(.764,1.514,.178,.132,.267,.034,dark)
     C(.764,1.513,.212,.039,.043,cream,rot(0,H))
   })
 }
 for(let k of [-1,1]){
   const len=c.w*.5-2.72,u=k*(2.72+len*.5)
   if(!late){
     B(u,.009,0,len,.017,1.84,leather)
     for(let j of [-1,1])for(let q=0;q<3;q++)B(u,.019,j*(.794+q*.039),len,.004,.019,linen)
   }
   for(let y of [2.59,2.676])B(0,y,c.z+k*(c.d/2-.179),c.w-.11,.054,.059,late?rust:cream)
   for(let i=0;i<8;i++){
     const u=(i-3.5)*6.395
     b.group(u,0,c.z+k*(c.d/2-.123),rot(k>0?PI:0),()=>{
       B(0,2.31,.017,.214,.392,.091,late?rust:gold)
       C(0,2.33,.144,.103,.294,late?steel:lit(0xffd8a2,1.771))
     })
   }
 }
 for(let q of [-1,1]){
   const x=-15.99+q*1.477
   b.group(x,0,c.t+.129,rot(),()=>{
     B(0,1.154,0,1.662,2.31,.134,late?rust:steel)
     for(let j of [-1,1])B(j*.367,1.081,.083,.721,2.15,.053,late?rust:teal)
     B(.902,1.261,.081,.141,.313,.055,gold)
     S(0,2.468,.122,.221,.223,65+f)
     B(0,2.458,.114,.313,.291,.013,dark)
   })
 }
}
function bed(spec,u,z,hue){
 const {B,b,late}=spec
 const mat=late?paleWalnut:walnut
 for(const k of [-1,1]){
   B(u+k*.454,.322,z,.059,.139,2.097,mat)
   for(const j of [-1,1])B(u+k*.43,.174,z+j*.918,.063,.342,.072,mat)
 }
 B(u,.53,z+.998,.949,.895,.057,mat);B(u,.4,z-1.02,.949,.42,.045,mat)
 if(late){
   // Keep wear independent of the shared room decoration sequence.
   const wear=rng(Math.round(u*1000+z*113)+spec.f*773)
   const gap=1+Math.floor(wear()*8)
   for(let j=0;j<10;j++){
     if(j===gap||wear()<.12)continue
     const offset=(j-4.5)*.196
     B(u,.354,z+offset,.912,.035,.093,wear()<.25?mat:paleOak,rot((wear()-.5)*.14))
   }
   B(u,.021,z+(gap-4.5)*.196,.78,.035,.093,paleOak,rot(.33))
   return
 }
 B(u,.3,z,.9,.06,2,mat)
 b.group(u,0,z,rot(H),()=>bedding(b,hue,false,1.95,.9,.36))
}
// Illustrative guest belongings. Everything stays on existing furniture so
// that the aisle between the door and the window remains accessible.
function luggage({b,B,L},x,z,id){
 const hide=id%3===0?leather:id%2?teal:walnut
 const trim=s(0x492f24,28,.59,.04,.3)
 b.group(x,.529,z,rot(id%2?.16:-.12),()=>{
   B(0,.071,0,.596,.142,.382,hide)
   B(0,.147,0,.603,.012,.388,trim)
   B(0,.177,0,.596,.052,.382,hide)
   for(const k of [-1,1]){
     B(k*.185,.205,0,.033,.006,.39,trim)
     for(const f of [-1,1]){
       B(k*.185,.104,f*.193,.034,.206,.007,trim)
       B(k*.28,.193,f*.176,.041,.025,.036,gold)
       B(k*.28,.025,f*.176,.041,.036,.036,trim)
     }
     B(k*.185,.14,-.2,.044,.041,.01,gold)
     B(k*.185,.14,-.206,.024,.014,.005,dark)
     B(k*.072,.111,-.2,.033,.025,.016,gold)
     L([k*.072,.111,-.201],[k*.062,.111,-.249],.012,gold)
   }
   B(0,.111,-.249,.14,.022,.022,trim)
   B(.061,.205,.031,.125,.003,.074,cream,rot(.23))
   B(.061,.207,.031,.106,.002,.014,teal,rot(.23))
 })
}
function towels({b,B},x,z){
 b.group(x,.526,z,rot(.08),()=>{
   for(let i=0;i<2;i++){
     const w=.45-i*.09,d=.28-i*.04
     b.shape('pillow',0,.037+i*.064,0,w,.083,d,linen)
     for(const offset of [.045,.059])B(0,.080+i*.064,-d/2+offset,w*.71,.003,.009,teal)
   }
 })
}
// Fold-out travel alarm, an illustrative personal item in room 414.
function travelAlarm({b,B,C,L},x,z){
 b.group(x,.618,z,rot(PI-.12),()=>{
   B(0,.009,0,.152,.018,.148,teal)
   B(0,.019,0,.138,.003,.135,leather)
   C(0,.024,.059,.009,.009,gold)
   b.group(0,.084,-.002,rot(0,-.58),()=>{
     B(0,0,0,.147,.145,.026,teal)
     C(0,0,.015,.067,.009,gold,rot(0,H))
     C(0,0,.021,.061,.005,cream,rot(0,H))
     for(let i=0;i<12;i++){
       const a=i*PI/6
       B(.052*sin(a),.052*cos(a),.025,i%3?.003:.006,i%3?.008:.013,.002,dark,rot(0,0,-a))
     }
     for(const [angle,length,depth] of [[-.92,.031,.028],[1.76,.044,.032]]){
       L([0,0,depth],[sin(angle)*length,cos(angle)*length,depth],.0026,dark)
     }
     C(0,0,.035,.006,.006,gold,rot(0,H))
   })
 })
}
function guest(spec,c){
 const {B,C,b,S,f,late,obstacles}=spec
 const twin=c.w>4&&c.guest%2===0
 const hue=cotton[(c.guest*7+f)%cotton.length]
 const k=c.z>0?1:-1
 const at=(x,z,w,d)=>obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
 const v=c.z+k*.701,x=c.r-.83
 bed(spec,x,v,hue)
 at(x,v,1.01,2.14)
 if(twin){
   bed(spec,x-1.328,v,hue)
   at(x-1.328,v,1.01,2.14)
 }
 const id=100*f+c.guest
 if(id===414)b.group(c.r,1.79,v,rot(-H),()=>{
   if(late){
     B(0,0,.102,1.48,.83,.005,s(0xa29c84,3,.93))
     C(0,.35,.117,.012,.035,rust,rot(0,H))
     return
   }
   B(0,0,.124,1.48,.83,.053,walnut)
   B(0,0,.152,1.411,.761,.008,gold)
   B(0,0,.157,1.39,.74,.006,linen)
   b.shape('sheet',0,0,.162,1.27,.63,.001,riverArt())
 })
 if(!late){
   if(id%3!==1)luggage(spec,twin?x-1.328:x,v-.44,id)
   if(twin||id%3===1)towels(spec,x,v-.55)
 }
 const night=x-(twin?2.101:.78)
 const missing=late&&id%3!==1
 if(missing){
   // The lower cabinet doubles as the floor of the empty drawer bay.
   B(night,.17,v+.731,.491,.32,.488,paleOak)
   for(const side of [-1,1]){
     B(night+side*.234,.451,v+.731,.023,.242,.488,paleOak)
   }
   B(night,.451,v+.964,.445,.242,.022,dark)
   if(id===414){
     for(const side of [-1,1])B(night+side*.213,.343,v+.703,.019,.026,.43,rust)
     B(night,.316,v+.473,.449,.015,.04,paleWalnut)
   }
 }else B(night,.295,v+.731,.491,.571,.488,late?paleOak:oak)
 B(night,.594,v+.731,.533,.047,.511,late?paleWalnut:walnut)
 if(late&&id===414){
   // Worn veneer exposes a lighter strip along the front corner.
   B(night-.175,.615,v+.477,.179,.006,.009,paleOak)
   B(night-.263,.615,v+.548,.008,.006,.136,paleOak)
 }
 for(let i=0;i<(missing?1:2);i++){
   B(night,.209+i*.222,v+.471,.441,.202,.034,late?paleOak:oak)
   if(id===414){
     for(const side of [-1,1])B(night+side*.056,.209+i*.222,v+.44,.017,.023,.033,late?rust:gold)
     B(night,.209+i*.222,v+.422,.135,.019,.014,late?dullBrass:gold)
   }else B(night,.209+i*.222,v+.439,.135,.021,.041,late?dullBrass:gold)
 }
 at(night,v+.731,.51,.552)
 if(!late){
   if(id===414){
     travelAlarm(spec,night-.159,v+.593)
     C(night,1.136,v+.728,.165,.011,gold)
     C(night,1.142,v+.728,.156,.004,lit(0xffedc5,1.19))
     for(let i=0;i<36;i++){
       const a=i*PI/18
       B(night+.162*sin(a),1.04,v+.728+.162*cos(a),.004,.184,.004,cream,rot(a))
     }
   }
   // A room key with a brass fob, away from the lamp foot.
   C(night+.119,.623,v+.555,.038,.009,teal)
   C(night+.119,.629,v+.555,.023,.004,gold)
   if(id===414)b.group(night+.119,.632,v+.555,rot(PI,-H),()=>{
     C(0,0,0,.029,.002,gold,rot(0,H))
     C(0,0,.001,.026,.002,teal,rot(0,H))
     for(const x of [-.015,0,.015]){
       B(x+(x?.004:0),0,.003,.003,.019,.001,linen)
       if(x){
         B(x-.004,.005,.003,.003,.009,.001,linen)
         B(x,-.001,.003,.011,.003,.001,linen)
       }
     }
   })
   B(night+.044,.624,v+.555,.097,.006,.012,gold)
   B(night+.007,.624,v+.545,.018,.006,.018,gold)
   C(night,.649,v+.728,.102,.048,gold)
   C(night,.846,v+.728,.016,.413,dark)
   C(night,1.035,v+.728,.162,.202,lit(0xffdaa1,1.27))
   C(night,.943,v+.728,.169,.021,gold)
   b.shape('sheet',c.x,.017,c.z-k*.95,Math.min(2.35,c.w-.58),1.393,.001,woven(f+c.i),rot(0,-H))
 }
 // Small luggage cupboard at the corridor end.
 const near=c.z-k*1.887
 B(c.r-.78,1.04,near,1.191,2.08,.539,late?fadedWalnut:walnut)
 for(const j of [-1,1]){
   B(c.r-.78+j*.29,1.037,near+k*.287,.567,2.038,.052,late?fadedOak:oak)
   B(c.r-.78+j*.068,1.03,near+k*.327,.023,.241,.036,gold)
 }
 at(c.r-.78,near,1.21,.63)
 if(c.w>4){
   const u=c.l+.643,v=c.z-k*1.998
   b.group(u,0,v,rot(k>0?0:PI),()=>{
     // Veneered cabinet, speaker grille and two mechanical tuning controls.
     B(0,.537,0,.796,1.053,.445,walnut)
     for(const side of [-1,1]){
       B(side*.191,.54,.232,.37,.946,.023,late?fadedOak:oak)
       B(side*.034,.862,.253,.018,.108,.024,gold)
     }
     B(0,1.065,0,.816,.032,.456,dark)
     B(0,1.403,0,.796,.652,.411,late?fadedWalnut:walnut)
     B(0,1.402,.211,.736,.577,.042,dark)
     B(-.045,1.406,.249,.543,.435,.033,s(0x2f3732,30,.179,.57))
     for(const side of [-1,1])B(-.045,1.406+side*.226,.243,.561,.014,.023,steel)
     B(.296,1.4,.236,.122,.55,.015,late?rust:steel)
     for(let j=0;j<10;j++)B(.296,1.155+j*.014,.246,.097,.007,.006,dark)
     for(const j of [0,1]){
       const y=1.415+j*.15
       C(.296,y,.248,.052,.012,dark,rot(0,H))
       if(late&&j===1){C(.296,y,.265,.009,.026,steel,rot(0,H));continue}
       C(.296,y,.271,.039,.038,cream,rot(0,H))
       B(.296,y,.292,.009,.06,.005,dark,rot(0,0,j?.52:-.28))
     }
     B(.293,1.318,.25,.053,.024,.021,late?dark:cream)
     B(-.045,1.154,.236,.123,.021,.009,gold)
     B(0,1.75,0,.166,.044,.104,dark)
     for(const side of [-1,1]){
       if(late&&side<0)continue
       const tip=[side*.327,late?1.92:2.24,.042]
       b.link([side*.026,1.76,0],tip,.009,steel)
       C(...tip,.012,.023,dark)
     }
   })
   spec.receivers.push({room:c,position:[u-.045*k,1.406,v+.2655*k],normal:[0,0,k]})
   at(u,v,.816,.53)
 }
 if(late){
   const r=rng(c.i+f*144)
   for(let j=0;j<87;j++){
     const size=r()**2*.136
     const px=c.x+(r()-.5)*(c.w-.24),pz=c.z+(r()-.5)*(c.d-.32),angle=r()*PI
     if(size<.012)continue
     const height=.016+size*.17
     b.shape('stone'+j%3,px,.45*height,pz,size,height,size*.662,j%4?cream:rust,rot(angle))
   }
 }
}
// One coordinated setting per chair. Local +Z points towards the diner.
function restaurantPlace({b,B,C},course){
 const rim=s(0x2f6473,3,.28,.12,.43),tea=s(0x8e461f,3,.23,.05,.3)
 const bread=s(0xb67941,3,.78,.01,.42)
 b.shape('plate',0,.014,0,.25,.028,.25,china)
 C(0,.026,0,.115,.002,rim,undefined,'ring')
 // Linen napkin with a woven stripe, fork to the left and knife to the right.
 B(-.237,.003,.004,.092,.006,.194,linen)
 for(const x of [-.27,-.26])B(x,.0065,.004,.004,.001,.192,rim)
 for(const k of [-1,1])B(k*.158,.004,.047,.013,.007,.117,steel)
 B(.158,.005,-.052,.022,.004,.09,steel)
 B(-.158,.004,-.028,.022,.006,.042,steel)
 for(const x of [-.166,-.158,-.15])B(x,.004,-.068,.004,.005,.045,steel)
 // A cup on a saucer sits beyond the knife, clear of the plate.
 b.shape('plate',.188,.01,-.159,.136,.017,.136,china)
 b.shape('mug',.188,.057,-.159,.078,.086,.078,china)
 C(.188,.092,-.159,.034,.003,tea)
 C(.232,.059,-.159,.024,.009,china,rot(0,H),'ring')
 if(!course)return
 if(course===1){
   b.shape('plate',0,.038,0,.184,.047,.184,china)
   C(0,.053,0,.074,.004,s(0x9c3822,3,.36,.08,.3))
   b.shape('ball',.017,.057,.01,.041,.009,.033,cream)
 }else{
   b.shape('ball',-.039,.041,0,.091,.051,.118,s(0xe1c077,3,.76,.01,.38))
   b.shape('ball',.039,.038,.011,.069,.036,.122,s(0x814326,3,.69,.01,.48),rot(.32))
   for(let j=0;j<3;j++)C(.012+j*.023,.026,-.066,.019,.012,verdant,rot(0,.25,.54))
 }
 B(-.148,.018,-.181,.103,.033,.067,bread,rot(.16))
}
// Illustrative service trolley, with a turned brass samovar and pot of tea.
function teaCart({B,C,L,b,late,obstacles},c){
 const x=c.x+2.71,z=c.t+.55
 obstacles.push([x-.64,z-.31,x+.64,z+.31])
 b.group(x,0,z,rot(),()=>{
   const rail=late?rust:steel,base=late?fadedWalnut:walnut
   for(const k of [-1,1]){
     for(const side of [-1,1]){
       C(k*.538,.51,side*.233,.017,.85,rail)
       C(k*.538,.063,side*.233,.063,.032,dark,rot(0,H))
       C(k*.538,.063,side*.233,.031,.04,rail,rot(0,H))
     }
     C(k*.538,.934,0,.018,.5,base,rot(0,H))
   }
   for(const y of [.226,.81]){
     B(0,y,0,1.15,.038,.53,base)
     for(const side of [-1,1])B(0,y+.031,.257*side,1.14,.028,.015,rail)
   }
   if(late)return
   const brass=s(0xd7a55a,3,.25,.62,.16),tea=s(0x622d13,3,.22,.12,.33)
   B(0,.833,0,1.021,.007,.452,linen)
   b.shape('urn',0,1.014,-.046,.295,.35,.295,brass)
   for(const k of [-1,1]){
     for(const y of [1.011,1.077])L([k*.132,y,-.046],[k*.21,y,-.046],.013,brass)
     C(k*.21,1.044,-.046,.015,.085,walnut)
     C(k*.092,1.189,-.046,.012,.031,dark)
   }
   C(0,.959,.141,.014,.183,brass,rot(0,H))
   C(0,.96,.203,.018,.074,brass)
   C(0,1.015,.203,.007,.049,steel)
   B(0,1.039,.203,.076,.012,.013,walnut)
   C(0,1.206,-.046,.063,.046,brass)
   b.shape('globe',0,1.282,-.046,.173,.137,.173,china)
   C(0,1.342,-.046,.055,.013,teal)
   C(0,1.356,-.046,.012,.023,china)
   C(-.085,1.286,-.046,.046,.014,teal,rot(0,H),'ring')
   L([.049,1.258,-.046],[.112,1.284,-.046],.038,china)
   L([.112,1.284,-.046],[.14,1.331,-.046],.023,china)
   for(const u of [-.385,.385])for(const v of [-.103,.105]){
     b.shape('plate',u,.847,v,.156,.02,.156,china)
     b.shape('mug',u,.886,v,.099,.076,.099,china)
     C(u,.914,v,.043,.005,tea)
     C(u,.917,v,.051,.006,teal,undefined,'ring')
     C(u+.051,.889,v,.022,.009,china,rot(0,H),'ring')
   }
 })
}
function cafe(spec,c){
 const {B,C,b,late,obstacles}=spec
 teaCart(spec,c)
 // Keep both wall-centre entrances and the cross aisle free.
 if(!late){const w=1.5,runner=s(0x6e2426,28,.92,.02,.4),band=s(0xb08c52,28,.92,.02,.4);B(c.x,.008,c.z,w,.014,c.d-2.2,runner);for(const k of [-1,1])B(c.x+k*(w/2-.09),.0125,c.z,.05,.012,c.d-2.2,band)}
 const rows=c.d>14?[-5.05,-1.95,1.95,5.05]:[-3.382,3.382]
 for(const a of [-1,1])for(const k of [-1,1]){
   // Sideboards with glasses under a mirror, potted plants in the corners.
   const u=c.x+a*(c.w/2-.3),free=q=>spec.m.doors.every(e=>(e.u!==c.i&&e.v!==c.i)||Math.hypot(e.x-u,e.z-q)>1.9),v=[3.2,4.2,2.4,5.1,1.6].map(q=>c.z+k*(c.d/2-q)).find(free)
   if(v===undefined)continue
   obstacles.push([u-.26,v-.8,u+.26,v+.8],[c.x+a*(c.w/2-.5)-.2,c.z+k*(c.d/2-.55)-.2,c.x+a*(c.w/2-.5)+.2,c.z+k*(c.d/2-.55)+.2])
   housePlant(b,c.x+a*(c.w/2-.5),c.z+k*(c.d/2-.55),1.75,late)
   b.group(u,0,v,rot(-a*H),()=>{
     B(0,.46,0,1.6,.74,.46,late?fadedWalnut:walnut);B(0,.845,0,1.66,.035,.5,late?fadedOak:oak);B(0,.05,0,1.5,.09,.4,dark)
     for(const j of [-1,1]){B(j*.4,.47,.235,.77,.66,.018,walnut);C(j*.07,.52,.25,.012,.02,gold,rot(0,H))}
     if(late)return
     B(0,1.72,-.2,1.3,.86,.03,oak);B(0,1.72,-.182,1.2,.76,.006,s(0xaab4b4,2,.08,.9,4))
     for(let q=0;q<9;q++)b.shape('mug',-.62+.09*(q%5)+.02*(q>4),.915,-.08+.12*(q>4),.062,.11,.062,china)
     for(let q=0;q<6;q++)b.shape('plate',.18,.87+.012*q,0,.24,.022,.24,china)
     C(.52,.97,.02,.05,.21,s(0x2c4a3a,3,.12,.1,3));C(.52,1.12,.02,.017,.1,s(0x2c4a3a,3,.12,.1,3));C(.64,.97,-.05,.05,.21,s(0x5a2a1a,3,.12,.1,3));C(.64,1.12,-.05,.017,.1,s(0x5a2a1a,3,.12,.1,3))
   })
 }
 // Slatted panels and pilasters cover what doors, windows and sideboards leave free.
 {const {m,f}=spec,walls=m.walls.filter(q=>q.c===c),hung=[];for(const W of walls)for(const [q,e,g,h] of obstacles){const px=(q+g)/2-W.x,pz=(e+h)/2-W.z;if(Math.abs(px*sin(W.a)+pz*cos(W.a))<.7)hung.push([W,px*cos(W.a)-pz*sin(W.a),Math.max(g-q,h-e)])}
  decorate({b,m,c,kind:'cafe',walls,hung,late,f})}
 for(const a of [-1,1])for(let i=0;i<2;i++)for(const row of rows){
   const x=c.x+a*(2.01+i*3.33),z=c.z+row
   obstacles.push([x-.824,z-1.282,x+.824,z+1.282])
   b.group(x,0,z,rot(),()=>{
     B(0,.744,0,late?1.6:1.5,.028,late?1.15:1.07,late?fadedOak:oak);B(0,.69,0,1.46,.08,1.0,late?fadedWalnut:walnut)
     if(!late){b.shape('cloth',0,.664,0,1.66,.21,1.21,linen)}
     for(let k of [-1,1])for(let u of [-1,1]){
       b.link([.72*u,0,.5*k],[.69*u,.7,.46*k],.05,walnut)
       if(late&&k<0)continue
       b.group(.38*u+.02*k,0,(.86+.05*u)*k,rot((k>0?0:PI)+.09*u),()=>diningChair(b,walnut,leather,late))
       if(late)continue
       const course=(i+(a+1)+rows.indexOf(row))%3
       b.group(.38*u,.77,.323*k,rot(k>0?0:PI),()=>restaurantPlace(spec,course))
     }
     if(!late){
       b.shape('mug',0,.845,0,.075,.155,.075,teal)
       for(let i=0;i<3;i++){const a=i*2.1,x=.05*Math.sin(a),z=.05*Math.cos(a),y=1.05+i*.025;b.link([0,.84,0],[x,y,z],.005,verdant);b.shape('globe',x,y+.012,z,.045,.035,.045,petal);b.shape('globe',x,y-.012,z,.02,.03,.02,verdant)}
       C(0,2.6,0,.007,.69,dark);C(0,2.32,0,.045,.07,dark)
       b.shape('globe',0,2.119,0,.36,.36,.36,lit(0xffd2a7,2.443))
     }
   })
 }
}
const verdant=s(0x617141),china=s(0xe8e6dd,3,.2,.05,.1),petal=s(0xb0302a,28,.8,.01,.6)
export function hotelRoom(spec,c,k){
 const {B,C,b,late}=spec
 if(k==='hotel')guest(spec,c)
 else if(k==='stair'&&spec.f&&spec.f<6)corridor(spec,c)
 else if(k==='cafe')cafe(spec,c)
 else if(k==='study'){
    B(c.l+.429,.74,c.z,.614,.072,1.527,late?fadedOak:oak)
    for(let j of [-1,1])B(c.l+.41,.342,c.z+.685*j,.521,.72,.094,walnut)
    if(!late){
      B(c.l+.484,.796,c.z,.266,.038,.412,linen,rot(.1))
      C(c.l+.429,.992,c.z+.471,.024,.46,gold)
      C(c.l+.429,1.246,c.z+.471,.156,.173,teal)
    }
 }else if(k==='linen'){
   for(let i=0;i<6;i++){
     B(c.r-.446,.21+i*.416,c.z,.557,.063,c.d-.524,late?fadedWalnut:walnut)
     if(!late)for(let j=0;j<6;j++)b.shape('cushion'+(i+j)%2,c.r-.466,.389+i*.416,c.z+j*.64-1.61,.52,.3,.6,linen,rot((i*7+j*3)%5*.06-.12))
   }
 }else return false
 return true
}
