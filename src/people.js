// People of April 1986: who somebody is, what they wear and how they hold themselves. Their bodies come from cast.js.
// All faces and clothes are invented, nobody real is shown. Units are metres, a figure looks towards +z.
import {surface as s,tint} from './geometry.js'
import {PI,TAU,sin,cos,norm,clamp,rng} from './math.js'
import {patcher} from './street-meshes.js'
import {cast,stance,rowOf,BONES} from './cast.js'
const lerp=(a,b,t)=>a+(b-a)*t
const curve=(rows,v)=>{const q=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),t=q-i,g=k=>rows[clamp(k,0,rows.length-1)]
 return rows[0].map((_,c)=>{const a=g(i-1)[c],b=g(i)[c],d=g(i+1)[c],e=g(i+2)[c];return b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))})}
export function peopleMeshes(shapes){
 const patch=patcher(shapes),out=p=>[p[0],0,p[2]]
 const tube=(name,rows,{n=26,m=18,fold=0,power=.82,seed=1,cap=false}={})=>{patch(name,n,m,(u,v)=>{const [y,w,f,b,z]=curve(rows,v),a=u*TAU,S=sin(a),C=-cos(a),q=k=>Math.sign(k)*Math.abs(k)**power,r=1+fold*(y<-.05&&seed>3&&seed<7?sin(a*7+seed)*.6+sin(a*13+v*2)*.4*(1-v):sin(a*5+v*9*seed)*.5+sin(a*11-v*17+seed)*.3+sin(v*31+a*2)*.35);return [w*q(S)*r,y,(z||0)+(C>0?f:b)*q(C)*r]},(p)=>[p[0],cap?p[1]*.5:0,p[2]])}
 // Handbag, briefcase and string bag hang from the grip.
 tube('manBag',[[-.36,.045,.13,.13,0],[-.33,.05,.145,.145,0],[-.2,.045,.13,.13,0],[-.14,.03,.12,.12,0]],{power:.35,cap:true,m:8});tube('manCase',[[-.36,.04,.2,.2,0],[-.35,.045,.21,.21,0],[-.09,.045,.21,.21,0],[-.08,.038,.2,.2,0]],{power:.18,cap:true,m:6})
 for(const name of ['manBag','manCase'])for(const e of [-1,1])patch(name,1,8,(u,v)=>{const a=u*PI;return [0,-.14*(1-sin(a))-.02+(v-.5)*.016,cos(a)*.07]},()=>[e,0,0])
 // Pigeon: body with head and tail, and one wing to be turned at the shoulder.
 patch('bird',14,14,(u,v)=>{const a=u*TAU,[z,y,w,h]=curve([[-.2,.105,.028,.003],[-.13,.108,.032,.01],[-.08,.11,.045,.036],[0,.115,.056,.052],[.06,.125,.046,.05],[.095,.16,.025,.03],[.115,.19,.022,.024],[.137,.192,.014,.015],[.16,.186,.002,.002]],v);return [w*cos(a),y+h*sin(a),z]},p=>[p[0],p[1]-.13,0])
 for(const e of [-1,1])patch('birdWing',6,8,(u,v)=>[v*.3,.004*e*(1-v)+.02*sin(v*PI),lerp(.06-.05*v*v,-.09-.03*v+.1*v*v*v,u)],()=>[0,e,0])
}
const fig=(c,rough=.86,cloth=1)=>s(c,55,rough,.0,cloth)
/** Cloth with a pattern: 2 checks, 3 stripes, 4 flowers, 5 ribbed knit. */
export const weave=(c,kind)=>s(c,55,.88,0,kind)
const pick=(list,q)=>list[Math.min(list.length-1,Math.floor(q*list.length))]
const skins=[0xd9ab8c,0xe2b898,0xcf9f80,0xdcb091,0xd2a386],hairs=[0x2b2019,0x4a3423,0x6f5236,0x8d6d45,0x1d1815,0x9b8a78,0x5a3a28]
/** Who somebody is follows from a seed: man, woman, elderly woman, girl, boy. */
export function person(seed,kind){
 const R=rng(Math.floor(seed*1e7)+17);R();R()
 kind??=pick(['man','man','man','woman','woman','woman','woman','gran','girl','boy'],R())
 const child=kind==='girl'||kind==='boy',skin=fig(pick(skins,R()),.55,0),hair=s(kind==='gran'?0xb7b1a8:pick(child?hairs.slice(0,4):hairs,R()),55,.52,0,6),p={kind,seed,child,skin,hair,eyes:fig(0xe9e4dc,.25,0),iris:s(pick([0x4a3322,0x5d7480,0x5f6e48],R()),55,.12,0,10),mouth:fig(kind==='woman'?0xab5349:0xbd8672,.42,0)}
 p.brow=tint(hair,.8);p.size=child?.66+.16*R():kind==='man'?.97+.09*R():.91+.08*R();p.girth=(child?.94:.94+.2*R())*(kind==='gran'?1.12:1);p.pace=child?1.35+.4*R():kind==='gran'?.75:1.05+.35*R()
 const muted=[0x3d4654,0x5a5347,0x6e6a5c,0x2f3a35,0x4d3d33,0x7a705e,0x59636b,0x82745c],bright=[0x94504a,0x5a7482,0xb59a68,0x76866f,0xb1929a,0xdcd6c9,0x82727f,0x637d7a,0xd9dcdc]
 const dark=[0x23272e,0x2c2a2b,0x3b3b42,0x43382f,0x2d3a55]
 p.broad=.95+.1*R();p.shoes=fig(pick([0x1b1714,0x2e2018,0x4a3022,0x17181b],R()),.35,0)
 if(kind==='man'){
  p.top=R()<.62?'manJacket':'manTorso';p.shirt=fig(p.top==='manJacket'?pick([...muted,0x6b3a2e,0x31465e],R()):pick([0xd9dde0,0xa9bfd0,0xc9b48c,0x8b5a49,0xdad0b8],R()));p.legs=fig(pick(dark,R()));p.long=true;p.hat=R()<.3?'manCap':null;p.hatCloth=fig(pick(muted,R()));p.style=pick(['manHairShort','manHairPart','manHairPart','manHairBack'],R());p.bag=R()<.3?'manCase':null
  p.suit=p.top==='manJacket'&&R()<.5;if(p.suit){p.hat=null;p.front=fig(pick([0xe9e8e2,0xd8e2ea,0xe6dcc4,0xb9c9d6],R()));p.tie=R()<.8?weave(pick([0x7a2320,0x24395c,0x3d4a38,0x5a4a2c,0x2b2b30],R()),3.5):null;p.shirt=weave(pick([0x3b3f49,0x4d4a45,0x5a4d3e,0x34404a,0x6b6457],R()),R()<.3?3:1)}else if(p.top==='manTorso'&&R()<.5)p.shirt=weave(pick([0xa9bfd0,0xc9b48c,0x9a6a55,0xb7bfa2],R()),R()<.6?2:3)
 }else if(kind==='woman'){
  const coat=R();p.top=coat<.4?'manCoat':'manBlouse';p.shirt=fig(p.top==='manCoat'?pick([0xb9a27c,0x8f3b36,0x54707a,0x6f6a5b,0xcab8a0,0x41597c],R()):pick(bright,R()));p.style=pick(['manHairLong','manHairCurly','manHairWave','manHairWave','manHairBraid'],R());p.bun=p.style==='manHairBraid'
  {const q=R(),z=p.shirt.slice(0,3);if(p.top==='manBlouse'&&q<.62)p.shirt=weave(z,q<.24?4:q<.36?2:q<.48?3:5)}p.skirt=p.top==='manBlouse'&&R()<.78?R()<.34?p.shirt:fig(pick([...muted,...bright],R())):null;p.long=p.top==='manBlouse'&&!p.skirt;p.legs=p.long?fig(pick(dark,R())):fig(pick([0xc99a7a,0xb98a6c,0x6a5147],R()),.5,0);p.pump=!p.long;p.bag=R()<.75?'manBag':null
 }else if(kind==='gran'){
  p.top='manCoat';p.shirt=fig(pick([0x4b4a52,0x5d4c40,0x3f4c45,0x64424a],R()));p.legs=fig(0x5f4c40,.8);p.style='manScarf';p.hair=fig(pick([0xc9c2b2,0x9c3a3a,0x6b7f8f,0xd7cfc0],R()));p.bag=R()<.7?'manBag':null;p.bend=.14
 }else if(kind==='girl'){
  // School uniform with a white apron for feast days, black on others.
  const uniform=R()<.6;p.top='manBlouse';p.shirt=fig(uniform?0x4d3023:pick(bright,R()));p.skirt=uniform?p.shirt:fig(pick(bright,R()));p.apron=uniform?fig(R()<.5?0xeeece6:0x201c1c):null;p.legs=fig(0xe6e1d8,.8);p.style=R()<.7?'manHairBraid':'manHairLong';p.plaits=p.style==='manHairBraid';p.bows=fig(R()<.7?0xf2f0ea:0xc23a34);p.scarf=uniform;p.bag=uniform&&R()<.6?'manCase':null
 }else{
  const uniform=R()<.6;p.top=uniform?'manJacket':'manTorso';p.shirt=fig(uniform?0x2c3f63:pick(bright,R()));p.legs=fig(uniform?0x2a3b5c:pick(dark,R()));p.long=true;p.style=R()<.5?'manHairShort':'manHairPart';p.scarf=uniform;p.bag=uniform&&R()<.6?'manCase':null
 }
 // Nobody wears the colour of their hair.
 {const d=[0,1,2].reduce((q,i)=>q+Math.abs(p.hair[i]-p.shirt[i]),0),whole=p.skirt===p.shirt;if(d<.3)p.shirt=[...p.shirt.map((v,i)=>i<3?v*(kind==='gran'?.45:v>.5?.55:1.35):v)];if(whole)p.skirt=p.shirt}
 p.face=[...p.skin];p.face[7]=kind==='man'?9:8
 p.bagSkin=fig(pick([0x3a2418,0x1f1c1b,0x6e2f28,0x7d6040,0x2f3e52],R()),.4,0);p.red=fig(0xc22a22,.7);p.sleeve=kind==='man'&&p.top==='manTorso'?R()<.5:kind==='woman'&&p.top==='manBlouse'?R()<.5:false
 return p
}
const metal=[.79,.8,.82,.2,55,.3,0,0],white=[.945,.937,.91,0,55,.3,0,0],page=[.925,.9,.83,0,55,.8,0,0]
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
/** Axes of a part that points along -y; z is as close as possible to ref. */
const basis=(dir,ref)=>{const y=norm(dir).map(v=>-v),d=dot3(y,ref);let z=ref.map((v,j)=>v-y[j]*d);z=Math.hypot(...z)<1e-3?norm(cross3([1,0,0],y)):norm(z);return [cross3(y,z),y,z]}
const limb=(a,b,ref)=>basis([b[0]-a[0],b[1]-a[1],b[2]-a[2]],ref)
const turnX=a=>[[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)]],turnZ=a=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]],turnY=a=>[[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)]]
const by=(m,v)=>[m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2],m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2],m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]],times=(a,b)=>[by(a,b[0]),by(a,b[1]),by(a,b[2])]
/** Which clothes, hair and hat of the cast somebody wears, for each of the three distances. */
function wardrobe(p){
 const b=cast.bodies[p.kind],male=p.kind==='man'||p.kind==='boy',q=p.seed*7919%1,n=Math.floor(q*b.faces.length),K=p.kind,skin=b.faces[n],coat=p.top==='manCoat',plain=c=>{const l=c[0]*.3+c[1]*.6+c[2]*.1;return [...[0,1,2].map(i=>l+(c[i]-l)*.82),c[7]>=2&&c[7]<6?c[7]:0]}
 let dress='tunic';const wear={Shoes:p.shoes,Trousers:p.legs,Slacks:p.legs,Tunic:p.shirt,Coat:p.shirt,Tee:p.shirt,Blouse:p.shirt,Jacket:p.shirt,Overall:p.shirt,Skirt:p.skirt||p.legs,Suit:p.shirt,Vest:p.front||fig(0xc9c6ba),Shirt:p.front||fig(0xd6d2c4)}
 if(p.swims||p.sleeps)dress=null
 else if(male)dress=coat?'coat':K==='man'&&p.suit?'suit':K==='man'&&p.fitter?'overall':p.top==='manJacket'?K==='man'&&!p.duty?'jacket':'tunic':p.sleeve?'tee':'tunic'
 else dress=coat?p.long?'coat':'mantle':p.duty?'tunic':p.skirt?p.sleeve?'tee':'skirt':p.long?p.top==='manBlouse'?'slacks':'tunic':'skirt'
 const list=[],tone=.93+.12*(p.seed*431%1),add=(name,c,layer,rough=.86)=>{const piece=cast.pieces[K+name];if(!piece)return;const m=[c[0],c[1],c[2],c[3]||0,56,rough,0,layer??piece.layer];for(let l=0;l<3;l++)if(piece.lods[l])(list[l]??=[]).push(['@'+K+name+l,m])}
 const flesh=[tone,tone*(.97+.03*(p.seed*97%1)),tone,0]
 add(p.sleeps?'Asleep':'Head'+n,flesh,p.sleeps?undefined:skin,.5)
 for(const part of dress?b.outfits[dress]:p.swims?['Bare','Swimwear']:[])if(part.startsWith('Skin')||part==='Bare')add(part,flesh,skin,.52);else if(part==='Swimwear')add(part,plain(p.trunks||p.suitWet),undefined,.4);else add(part,part==='Suit'?[...plain(p.shirt).slice(0,3),1+Math.floor(p.seed*211%1*6)]:plain(wear[part]),undefined,part==='Shoes'?.4:.88)
 if(dress&&p.apron)add('Apron',plain(p.apron));if(dress&&p.scarf)add('Scarf',[p.red[0],p.red[1],p.red[2],0],undefined,.7)
 add('Eyes'+n,[...pick([[.62,.42,.27],[.5,.56,.6],[.5,.62,.72],[.55,.52,.36],[.48,.34,.24]],p.seed*53%1),1+Math.floor(p.seed*29%1*3)],undefined,.12)
 const hair=[p.hair[0],p.hair[1],p.hair[2],0],kerchief=p.style==='manScarf',hood=p.hat==='manCalotte'||p.hat==='manHelmet'
 if(kerchief)add('Kerchief',[...plain(p.hair).slice(0,3),p.seed*57%1<.55?4.5:0]);else if(!p.swims)add('Hair_'+b.hair[K==='girl'?p.plaits?q<.68?0:2:1:({manHairShort:0,manHairPart:1,manHairBack:p.seed*83%1<.6?2:3,manHairWave:0,manHairCurly:1,manHairLong:3,manHairBraid:p.seed*37%1<.5?4:2}[p.style]??0)*!hood%b.hair.length+(hood&&male?1:hood?2:0)],hair,undefined,.5);if(K==='girl'&&p.plaits&&q<.68&&!p.swims)add('Bows',plain(p.bows),undefined,.6)
 if(p.hat==='manCalotte')add('Calotte',plain(p.hatCloth));else if(p.hat==='manCap')add('Cap',plain(p.hatCloth));else if(p.hat==='manHelmet')add('Helmet',plain(p.hatCloth),undefined,.32);else if(p.swims)add('Calotte',plain(p.cap),undefined,.35)
 const brow=kerchief||K==='gran'?[.42,.39,.36,0]:hair.map(v=>v*.8);add('Brow'+n,brow,undefined,.7);add('Lash'+n,[.3,.24,.2,0],undefined,.7)
 return list
}
const I=turnY(0)
/** Write one bone of a person: axes scaled by w,h,d, origin o relative to where the person stands. */
function bone(row,i,bind,m,w,h,d,ox,oy,oz){
 const at=(row*BONES+i)*12
 for(let r=0;r<3;r++){
  const x=m[0][r]*w,y=m[1][r]*h,z=m[2][r]*d,a=x*bind[0]+y*bind[3]+z*bind[6],b=x*bind[1]+y*bind[4]+z*bind[7],c=x*bind[2]+y*bind[5]+z*bind[8],j=at+r*4
  stance[j]=a;stance[j+1]=b;stance[j+2]=c;stance[j+3]=(r?r===1?oy:oz:ox)-a*bind[9]-b*bind[10]-c*bind[11]
 }
}
const ROW=[[0,0,0],[0,0,0],[0,0,0]]
function show(emit,p,row,at,lod,only){for(const [name,c] of (p.wardrobe??=wardrobe(p))[lod])if(!only||only.test(name)){ROW[0][0]=row;emit(name,ROW,at,c)}}
/**
 * Put a figure into the scene. emit(mesh,axes,position,material) receives scaled axes.
 * pose: {walk: phase or null, swing, sit, crouch, lie, look, nod, wave, time}, lod: 0 near, 1, 2 far
 */
export function figure(emit,p,[X,Y,Z],yaw,pose={},lod=0){
 if(!cast.ready)return
 const body=cast.bodies[p.kind],bind=body.bind,far=lod>0,k=p.size*1.72/body.height,g=p.girth,t=(pose.time||0)+p.seed*40,breath=sin(t*1.5),act=pose.act,row=rowOf(p)
 const put=(name,m,at,mat,w=1,h=1,d=w)=>emit(name,[m[0].map(v=>v*w*k),m[1].map(v=>v*h*k),m[2].map(v=>v*d*k)],at,mat)
 const set=(i,m,o,w=1,d=w)=>bone(row,i,bind[i],m,w*k,k,d*k,o[0]-X,o[1]-Y,o[2]-Z)
 const walking=pose.walk!=null,f=pose.walk||0,A=(pose.swing??.43)*(p.kind==='gran'?.7:p.skirt||p.top==='manCoat'?.82:1),sit=pose.sit
 const thighL=body.thigh,shinL=body.shin,foot=body.foot,coat=p.top==='manCoat'
 // How far the hip joint is above the seat, and the thighs sloped so that the soles rest on the floor.
 const seat=sit?pose.height/k+.085:0,slope=sit?Math.acos(clamp((seat-shinL-foot)/thighL,-.25,.1)):0
 const legs=[0,1].map(i=>{if(sit)return {h:slope,k:slope-.06*i+.1*sin(t*.21+i*2)*(p.child?1.6:.3),toe:0,out:.07};if(pose.crouch)return {h:2.0,k:2.3,toe:.3,out:.2};if(!walking)return {h:.03*(i?1:-1)+(i?.06:0),k:i?.13:.03,toe:0,out:.03};const q=f+i*PI;return {h:A*sin(q)+.05,k:.1+.95*Math.max(0,cos(q))**1.4,toe:.5*Math.max(0,cos(q+.75))**3-.18*Math.max(0,sin(q))**6,out:0}})
 const drop=l=>thighL*cos(l.h)+shinL*cos(l.h-l.k)+foot-body.hip[1]
 const hip=sit?seat-body.hip[1]:Math.max(...legs.map(drop)),B=turnY(yaw)
 const sway=walking?.018*cos(f):sit?0:.012*sin(t*.37),lean=(p.bend||0)+(walking?.05:0)+(sit?act&&act!=='lap'&&act!=='clasp'?.1+.04*sin(t*.13+p.seed*9):-.06+.05*sin(t*.11+p.seed*9):0)+(pose.crouch?.5:0)
 const at=(m,o,v)=>{const q=by(m,v);return [o[0]+q[0]*k,o[1]+q[1]*k,o[2]+q[2]*k]},root=at(B,[X,Y,Z],[sway,hip+(walking?.0:.002*breath),0])
 const pelvis=times(B,turnY(walking?-.09*sin(f):0)),chest=times(times(B,turnY(walking?.11*sin(f):.05*sin(t*.23))),turnX(lean)),belly=1+.008*breath,sg=Math.sqrt(g)
 set(0,pelvis,root,g);set(1,chest,root,g,g*belly)
 for(const [i,l] of legs.entries()){
  const e=i?1:-1,joint=at(pelvis,root,[e*body.hip[0]*g,body.hip[1],body.hip[2]*g]),T=times(times(pelvis,turnZ(e*l.out)),turnX(-l.h)),knee=at(T,joint,[0,-thighL,0]),S=times(T,turnX(l.k)),ankle=at(S,knee,[0,-shinL,0]),F=times(times(B,turnY(e*.12)),turnX(l.toe))
  set(9+i,T,joint,sg);set(11+i,S,knee,sg);set(13+i,F,ankle)
 }
 // Goals for the hands are written down for a shoulder .45 above the hip.
 const tall=body.shoulder[1]/.45,upperL=body.upper,foreL=body.fore,on=v=>at(chest,root,[v[0]*tall,v[1]*tall,v[2]*tall+.02*(g-1)])
 let grip=null
 // What the hands are doing. Places are metres in front of the figure (desk) or units of the chest.
 const loc=(x,y,z)=>at(B,[X,Y,Z],[x/k,y/k,z/k]),desk=(pose.desk??.785)+.022,near=pose.near??.37,beat=(t*.115+p.seed*7)%1,bite=act==='eat'?clamp(1-Math.abs(((t*.17+p.seed*5)%1)-.8)*7,0,1):act==='drink'?clamp((.16-Math.abs(beat-.5))*14,0,1):0,ease=bite*bite*(3-2*bite)
 const flat=(x,z,e)=>({at:loc(x,desk+.014,z),fingers:[-e*.28,-.06,1],hint:[e*.55,-1,-.35]}),lips=(e)=>on([e*.045,.6,.19]),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t)
 const prop=(name,o,w,h,d,c)=>(m,q)=>{const c0=by(m,o);emit(name,[m[0].map(v=>v*w),m[1].map(v=>v*h),m[2].map(v=>v*d)],q.map((v,j)=>v+c0[j]*k),c)}
 const reach=(act,i,e)=>{
  if(pose.wave===i)return {at:on([e*.19,.2+.045*sin(t*2.3)+.02*sin(t*5.1),.3+.03*sin(t*1.7)]),fingers:[-e*.3,.45,1],thumb:[-e*.35,.9,-.35],hint:[e*.4,-1,-.4],free:true}
  // At a laid table the idle hand lies next to the tray, the other one holds the spoon over the plate.
  if(act==='beside')return flat(e*(.235+.02*((p.seed*13+i*.4)%1)),near-.1+.09*((p.seed*29+i*.5)%1),e)
  if(act==='eat')return i?{at:mix(loc(.1,desk+.13,near-.1),lips(1),ease),fingers:[-.55,-.5+.7*ease,.75-.6*ease],thumb:[-.4,.8,.2],hint:[.7,-1,-.2],item:prop('box',[0,-.11,.055],.006,.012,.17,metal)}:flat(-.235,near-.08,-1)
  if(act==='drink')return i?{at:mix(loc(.15,desk+.09,near-.05),lips(1),ease),fingers:[-.8,0,.6],thumb:[0,1,0],hint:[.6,-1,-.2],item:prop('mug',[-.02,-.1,.015],.085,.085,.085,white)}:flat(-.235,near-.06,-1)
  if(act==='write')return i?{at:loc(.12+.05*(beat*2%1)+.006*sin(t*9),desk+.018,near-.03+.008*sin(t*7)),fingers:[-.45,-.25,.9],thumb:[-.6,.7,.1],hint:[.75,-.8,-.2],item:prop('pipe',[-.015,-.11,.03],.008,.15,.008,p.red)}:flat(-.11,near+.02,-1)
  if(act==='read')return {at:loc(e*.145,desk+.03,near+.02),fingers:[-e*.35,.12,1],thumb:[-e*.7,.75,0],hint:[e*.7,-1,-.2],item:i?(m,q)=>{for(const s0 of [-1,1]){const M=times(B,times(turnX(.16),turnZ(s0*.13))),c=loc(s0*.074,desk+.028,near+.1);emit('box',[M[0].map(v=>v*.148),M[1].map(v=>v*.016),M[2].map(v=>v*.21)],c,page);const d=loc(s0*.076,desk+.018,near+.1);emit('box',[M[0].map(v=>v*.158),M[1].map(v=>v*.012),M[2].map(v=>v*.222)],d,p.tieBook??=fig(0x6b2f2a+Math.floor(p.seed*3)*0x001a18,.6,0))}}:null}
  if(act==='chin')return i?{at:on([.055,.5,.15]),fingers:[-.25,1,.05],thumb:[-.5,0,-.8],hint:[.35,-1,.5],free:true}:flat(-.09,near+.01,-1)
  if(act==='rest')return flat(e*(.12+.05*((p.seed*13+i*.4)%1)),near-.03+.06*((p.seed*29+i*.5)%1),e)
  if(act==='lap')return {at:at(B,root,[e*.095,.095,.2+.06*((p.seed*17+i*.37)%1)]),fingers:[-e*.15,-.12,1],hint:[e*.6,-.7,-.5]}
  if(act==='clasp')return {at:at(B,root,[e*.055,.1+.02*i,.19]),fingers:[-e*.9,-.25,.6],thumb:[0,.5,1],hint:[e*.6,-.7,-.4]}
  if(act==='fold')return {at:on([-e*.055,.235+.035*i,.185+.028*i]),fingers:[-e*1,.12,-.12],thumb:[0,1,.1],hint:[e*.55,-1,.25],free:true}
  if(act==='hip')return i===(p.seed*41%1<.5?1:0)?{at:on([e*.215*Math.sqrt(g),.05,.045]),fingers:[-e*.45,-.55,.75],thumb:[0,.4,-1],hint:[e*1,-.1,-.45],free:true}:null
  if(act==='back')return {at:on([e*.05,.01+.03*i,-.19]),fingers:[-e*.8,-.5,-.1],thumb:[0,.4,-1],hint:[e*.8,-.3,-.7],free:true}
  if(act==='pocket')return {at:on([e*.2*Math.sqrt(g),-.055,.05]),fingers:[-e*.1,-1,.25],thumb:[0,.2,1],hint:[e*.45,-.2,-1],free:true}
  if(act==='board')return i?{at:loc(.2+.05*sin(t*.5),1.5*k+.05*sin(t*1.9),.46),fingers:[-.1,.5,1],thumb:[-.3,.8,0],hint:[.7,-1,0],item:prop('pipe',[0,-.13,.03],.011,.05,.011,white)}:null
  if(act==='work')return {at:on([e*.1+.03*sin(t*1.3+i*2),.2+.035*sin(t*1.7+i),.36]),fingers:[-e*.45,.1,1],thumb:[-e*.3,.9,0],hint:[e*.5,-1,-.2],free:true}
  return null
 }
 for(const i of [0,1]){
  const e=i?1:-1,q=f+(i?0:PI)+PI,load=p.bag&&i===0
  let a=walking?(load?.12:.42*(A/.43))*sin(q):.04*sin(t*.31+i),b=walking?.28+.18*Math.max(0,sin(q)):.16+.05*sin(t*.19+i*2),o=.13
  if(sit){a=.62;b=1.05+.1*sin(t*.17+i*3);o=.08}else if(pose.crouch){a=.9+.2*sin(t*1.3+i*2);b=.5+.3*sin(t*1.7+i);o=.15}
  if(pose.wave===i){a=1.0+.25*sin(t*.9);b=1.5+.35*sin(t*2.1)}
  if(pose.push){a=.75;b=.62;o=.02}
  const joint=at(chest,root,[e*body.shoulder[0]*g,body.shoulder[1],body.shoulder[2]*g]);let U=times(times(chest,turnZ(e*o)),turnX(-a)),elbow=at(U,joint,[0,-upperL,0]),E=times(U,times(turnX(-b),turnZ(-e*(sit?.35:.06)))),wrist=at(E,elbow,[0,-foreL,0]),hand=E
  const goal=!walking&&!pose.push&&act?reach(act,i,e):null
  if(goal){
   // Two bones between shoulder and wrist; the elbow falls towards the hint.
   const la=upperL*k,lb=foreL*k,v=[0,1,2].map(j=>goal.at[j]-joint[j]),len=Math.hypot(...v),D=clamp(len,.27*(la+lb),.985*(la+lb)),q=v.map(w=>w/len),a=(la*la-lb*lb+D*D)/(2*D),h=Math.sqrt(Math.max(0,la*la-a*a)),hint=by(chest,goal.hint),s0=hint[0]*q[0]+hint[1]*q[1]+hint[2]*q[2],side=norm(hint.map((w,j)=>w-q[j]*s0))
   elbow=joint.map((w,j)=>w+q[j]*a+side[j]*h);wrist=joint.map((w,j)=>w+q[j]*D)
   U=limb(joint,elbow,by(chest,[0,.35,1]));E=limb(elbow,wrist,by(chest,[0,1,.35]))
   hand=basis(by(goal.free?chest:B,goal.fingers),by(goal.free?chest:B,goal.thumb??[-e,0,0]))
  }
  set(3+i,U,joint,sg);set(5+i,E,elbow,sg);set(7+i,hand,wrist)
  if(goal?.item&&!far)goal.item(hand,wrist)
  if(load&&!sit&&!pose.push)grip=at(E,wrist,[0,-.08,.01])
 }
 if(grip&&lod<2)put(p.bag,times(B,turnX(walking?.1*sin(f):0)),grip,p.bagSkin,p.child?.85:1)
 const neck=at(chest,root,[body.neck[0],body.neck[1],body.neck[2]*g]),head=times(times(times(B,turnY(pose.look||0)),turnX((pose.nod||0)+(act==='write'||act==='read'?.42+.06*sin(t*.4):act==='eat'?.2+.12*bite:0)+(p.bend||0)*.4+(sit?.06:0))),turnZ(.02*sin(t*.41)))
 set(2,head,neck);show(emit,p,row,[X,Y,Z],lod)
}
/** Asleep on the back: only the head shows, everything else is under the blanket. */
export function sleeper(emit,p,[X,Y,Z],yaw,{look=0}={},lod=0){
 if(!cast.ready)return
 p.sleeps=true
 const body=cast.bodies[p.kind],k=p.size*1.72/body.height,row=rowOf(p),hx=sin(yaw),hz=cos(yaw),up=1.36,m=times([[-hz,0,hx],[hx,0,hz],[0,1,0]],turnY(look))
 for(let i=0;i<3;i++)bone(row,i,body.bind[i],m,k,k,k,hx*(i===2?up:up-body.neck[1]*k),.1,hz*(i===2?up:up-body.neck[1]*k))
 show(emit,p,row,[X,Y,Z],lod,/Asleep|Hair/)
}

/** Crawl along yaw at the surface y: roll, arm cycle, flutter kick, bathing cap, a little spray. */
export function swimmer(emit,p,[X,Y,Z],yaw,{time=0,pace=1}={},lod=0){
 if(!cast.ready)return
 p.swims=true
 const body=cast.bodies[p.kind],row=rowOf(p),k=p.size*1.72/body.height,w=time*3.1*pace+p.seed*40,c=cos(yaw),q=sin(yaw)
 // Head end points along the way, the chest looks down.
 const trunk=times([[c,0,-q],[q,0,c],[0,-1,0]],turnY(.42*sin(w))),set=(i,m,o)=>bone(row,i,body.bind[i],m,k,k,k,o[0]-X,o[1]-Y,o[2]-Z)
 const at=(m,o,v)=>{const r=by(m,v);return [o[0]+r[0]*k,o[1]+r[1]*k,o[2]+r[2]*k]},root=[X-q*.3,Y-.05+.012*sin(w*2),Z-c*.3]
 set(0,trunk,root);set(1,trunk,root)
 for(const i of [0,1]){
  const e=i?1:-1,kick=.06+.13*sin(w*3+i*PI),T=times(trunk,turnX(kick)),joint=at(trunk,root,[e*body.hip[0],body.hip[1],body.hip[2]]),knee=at(T,joint,[0,-body.thigh,0]),S=times(T,turnX(.1+.12*sin(w*3+i*PI-.8)))
  set(9+i,T,joint);set(11+i,S,knee);set(13+i,times(S,turnX(1)),at(S,knee,[0,-body.shin,0]))
  const a=(w+i*PI)%TAU,up=Math.max(0,sin(a)),U=times(times(trunk,turnZ(e*(.12+.25*up))),turnX(a)),shoulder=at(trunk,root,[e*body.shoulder[0],body.shoulder[1],body.shoulder[2]]),elbow=at(U,shoulder,[0,-body.upper,0]),E=times(U,turnX(1.15*up)),wrist=at(E,elbow,[0,-body.fore,0])
  set(3+i,U,shoulder);set(5+i,E,elbow);set(7+i,E,wrist)
  if(!lod)for(let j=0;j<3;j++){const u=.5+.5*sin(w*3+j*2.1+i);emit('globe',[[.05*u,0,0],[0,.03*u,0],[0,0,.05*u]],[X-q*1.12+c*(.12*e+.06*sin(j*9+w)),Y+.05*u,Z-c*1.12-q*(.12*e+.06*sin(j*9+w))],p.spray)}
 }
 set(2,times(trunk,times(turnX(-.45),turnY(.75*Math.max(0,sin(w))))),at(trunk,root,body.neck));show(emit,p,row,[X,Y,Z],lod)
}
