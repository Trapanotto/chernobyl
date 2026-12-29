// What hangs on, stands on and leans against the houses of Prypjat. Arrangement assumed, kinds after photographs of the seventies and eighties.
import {surface as s,tint,lit} from './geometry.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
import {tile,indexBounds} from './spatial.js'
import {wallKit} from './works.js'
const H=PI/2,along=rot(0,0,H),facing=rot(0,H)

export function* dressTown(n,{houses,housesAt,roads,segments,inside,blocked,paved,fronts,special,glass},late){
 const k=wallKit(n,late?2:0,90417),{R,range,pick,B,C,L,M,S,steel,dark,cast,white,red,teal,wood,pane,lid,rubber,bay}=k
 const plate=s(late?0x4e6272:0x2c5a86,late?4:3,.4,.2,.4),cloths=[0xf0eee6,0xb7412f,0x3f6a93,0xe3b54a,0x6d8c5b,0xe6ecf0].map(c=>s(c,28,.9,0,.5)),leaf=s(late?0x6d6a3a:0x4c7a3a,3,.8),lamp=late?s(0xb8b5a8,3,.5):lit(0xffe3b0,1.2)
 const blooms=[0xc0251c,0xe3b32a,0xd86a8a,0xece6d8].map(c=>s(c,3,.6)),felt=s(0x55534e,6,.95,.02,.3),rust=s(0x6b4a35,4,.7,.3,.4)
 const mosaic=[[0xd9d2bd,0x2f6f9c,0xd9a63a],[0xcfd8d6,0xb9432f,0xe0a840],[0xe2d8bf,0x3f7d63,0xc7593a]].map(a=>a.map(c=>s(late?c:c,8,.3,.05,.6)))
 const centre=b=>Math.hypot((b.l+b.r)/2-120,(b.t+b.b)/2-60)
 const number=(v,u,y,z,h)=>{const d=String(v);[...d].forEach((c,i)=>S(u+(i-(d.length-1)/2)*h*.62,y,z,h*.62,h,64+ +c,undefined,.3))}
 let built=0
 for(const b of houses){
  if(++built%8===0)yield
  const far=centre(b);if(far>1250||special.includes(b.id)||b.type==='greenhouse'||b.type==='ruins')continue
  const flats=['apartments','dormitory','hotel'].includes(b.type),E=b.n*3.05+.58,busy=['school','kindergarten','hospital','college','commercial','retail'].includes(b.type)||b.type==='yes'&&b.n>1
  segments(b.p,(x,z,u,v,len,a)=>{
   if(len<4)return
   const X=(x+u)/2,Z=(z+v)/2;if(inside(b,X+sin(a)*.6,Z+cos(a)*.6))a+=PI
   const at=(p,q)=>[X+cos(a)*p+sin(a)*q,Z-sin(a)*p+cos(a)*q],turn=rot(a)
   // Another outline may touch this wall.
   if(housesAt(X,Z).some(o=>o!==b&&X>o.l-2&&X<o.r+2&&Z>o.t-2&&Z<o.b+2&&inside(o,...at(0,.9))))return
   const doorAt=[b.entry].map(e=>[(e.x-X)*cos(a)-(e.z-Z)*sin(a),(e.x-X)*sin(a)+(e.z-Z)*cos(a)]).filter(([p,q])=>Math.abs(q)<1.6&&Math.abs(p)<len/2+1).map(q=>q[0])
   const front=fronts.get(b.id)
   if(front&&Math.hypot(front[0]-X,front[1]-Z)<len/2)return
   const clear=(p,r)=>!doorAt.some(d=>Math.abs(d-p)<r)
   if(b.n>=2){
    const count=Math.max(1,Math.floor((len+.08)/3.2+.5)),W=(len+.08)/count,mid=i=>-len/2+(i+.5)*W,bays=len>11&&b.n>=4&&b.type!=='industrial'?Math.floor(len/13):0
    const loggia=p=>bays&&[...Array(bays).keys()].some(j=>clear(((j+.5)/bays-.5)*len,2.8)&&Math.abs(((j+.5)/bays-.5)*len-p)<2.6),glazed=glass.includes(b.id),blind=W<1.35||len/2<4.2&&len/2>2.4
    n.group(X,0,Z,turn,()=>{
     // Rainwater, every third or fourth panel joint.
     for(let i=0,step=len>24?6:len>9?count:0;step&&i<=count;i+=step){const p=Math.max(-len/2+.3,Math.min(len/2-.3,-len/2+i*W));if(loggia(p)||!clear(p,1.3))continue
      C(p,E/2+.1,.22,.065,E-.5,steel,undefined,'pipe');B(p,E-.42,.24,.3,.32,.26,steel);for(let y=1.4;y<E;y+=3.05)C(p,y,.22,.08,.06,dark,undefined,'tube');L([p,.36,.22],[p,.14,.48],.13,steel);B(p,.03,.95,.34,.07,.9,cast)}
     if(!blind&&!glazed&&far<900)for(let i=0;i<count;i++){const p=mid(i);if(loggia(p))continue
      for(let f=0;f<b.n;f++){const y=.32+f*3.05+.76,r=R();if(!f&&!clear(p,1.9))continue
       B(p,y,.16,1.5,.03,.2,steel);
       if(late){if(r<.05)L([p-.5,y+.1,.12],[p+range(-.2,.4),y-range(.5,1.3),.2],.03,wood);continue}
       if(!flats)continue
       // Net bag with food at the vent pane, flower boxes, laundry frames.
       if(r<.05){M('pillow',p+.35,y+.5,.2,.2,.3,.14,pick(cloths));L([p+.35,y+.62,.18],[p+.35,y+1.2,.1],.008,dark)}
       else if(r<.13){B(p,y+.12,.27,1.1,.17,.2,pick([wood,teal,white]));for(let q=0;q<7;q++){const X0=p-.46+q*.153;M('pillow',X0,y+.27,.27,.19,.2,.2,leaf);M('globe',X0+range(-.04,.04),y+.36,.27+range(-.05,.07),.07,.06,.07,blooms[(i+f)%4])}}
       else if(r<.18&&f){for(const q of [-.6,.6])L([p+q,y+.05,.1],[p+q,y+.05,.62],.02,steel);for(const w of [.25,.42,.6])L([p-.6,y+.05,w],[p+.6,y+.05,w],.007,white);for(let q=0;q<4;q++)if(R()<.75)M('curtain',p-.42+q*.28,y-.2,.42,.24,range(.35,.55),.03,pick(cloths))}
      }}
     // Balconies: handrail, flower boxes, bedding over the parapet, washing on brackets, glazing that tenants built in.
     if(bays&&!glazed&&far<900)for(let j=0;j<bays;j++)for(let f=0;f<b.n;f++){const p=((j+.5)/bays-.5)*len,y=f*3.05+1.06,z=f?1.2:1.11,r=R(),q=R();if(!clear(p,2.8))continue
      if(!late||r>.3){B(p,y+.035,z-.02,3.24,.05,.07,steel);if(!f)for(let i=-6;i<=6;i++)B(p+i*.25,y+.96,z+.01,.022,1.86,.022,dark)}else{L([p-1.6,y+.04,z],[p+.2,y-.25,z+.12],.03,rust);B(p+.9,y+.035,z-.02,1.4,.05,.07,rust)}
      if(late){if(q<.22){const h=range(.8,1.7);for(let i=0;i<5;i++)L([p+.6,y-.4,z-.4],[p+.6+range(-.5,.5),y+h*range(.4,1),z-.3+range(-.2,.6)],.014,wood)}else if(q<.36)L([p-1.2,y+1.85,z-.05],[p+range(-.6,.9),y+.1,z+.1],.045,wood);continue}
      if(!f)continue
      if(r<.3){const u=p+range(-.8,.8);B(u,y-.03,z+.17,1.15,.17,.2,pick([wood,teal,white]));for(const k of [-.45,.45])L([u+k,y+.05,z],[u+k,y-.1,z+.24],.012,dark);for(let i=0;i<8;i++){const X=u-.5+i*.14;M('pillow',X,y+.11,z+.17,.19,.2,.2,leaf);M('globe',X+range(-.05,.05),y+.21,z+.17+range(-.06,.08),.075,.06,.075,blooms[(j+f)%4])}}
      else if(r<.5){const c=pick(cloths),w=range(.7,1.15),h=range(.45,.75),u=p+range(-.7,.7);B(u,y+.075,z-.02,w,.035,.14,c);B(u,y+.07-h/2,z+.07,w,h,.03,c);for(const k of [.12,h-.09])B(u,y+.06-k,z+.088,w,.035,.004,tint(c,.7))}
      if(q<.34){for(const k of [-1.45,1.45])L([p+k,y+.05,z],[p+k,y+.16,z+.62],.022,steel);for(const w of [.22,.4,.58])L([p-1.45,y+.05+w*.18,z+w],[p+1.45,y+.05+w*.18,z+w],.007,white);for(let i=0;i<9;i++)if(R()<.72){const h=range(.35,.75);M('curtain',p-1.2+i*.3,y+.12-h/2,z+pick([.22,.4,.58]),.26,h,.03,pick(cloths))}}
      else if(q<.52){for(let i=0;i<=5;i++)B(p-1.55+i*.62,y+.96,z-.1,.05,1.82,.05,white);for(const k of [.1,1.25,1.86])B(p,y+k,z-.1,3.1,.05,.05,white);B(p-.62,y+.96,z-.1,1.8,1.7,.01,pane)}
      else if(q<.62){for(const k of [0,.09])L([p+1.2+k,y-.3,z-.3],[p+1.05+k,y+1.5,z-.14],.03,pick([teal,wood,red]))}
      else if(q<.74){L([p-1.4,y+.1,z],[p-1.4,y+.9,z+.35],.015,steel);for(let i=0;i<5;i++)L([p-1.7+i*.03,y+.45+i*.11,z+.16+i*.05],[p-1.1-i*.03,y+.45+i*.11,z+.16+i*.05],.009,steel)}}
     if(glazed){for(let p=-len/2;p<=len/2+.1;p+=6.2){B(p,E/2,.2,.34,E-.1,.28,cast)}B(0,E+.12,.2,len+.3,.3,.5,cast);for(let f=1;f<b.n;f++)B(0,f*3.05+.18,.16,len,.3,.2,cast);B(0,.76,.2,len,.05,.3,steel)
      if(!doorAt.length&&len>14)for(let p=-len/2+9.3;p<len/2-4;p+=24.8){B(p,1.3,.24,1.9,2.6,.1,dark);for(const q of [-.47,.47]){B(p+q,1.3,.31,.9,2.45,.05,steel);B(p+q,1.36,.34,.72,2.1,.02,pane);C(p+q*.2,1.2,.39,.016,.5,steel)}B(p,2.86,.8,2.6,.12,1.4,cast);B(p,.05,.9,2.4,.12,1.5,cast)}}
     // Blind gables carry a coloured strip between ribs, as on the later blocks.
     if(blind&&len>4.8&&flats){const c=tint(s([0x94654f,0x62808a,0xa88f5c,0x73866c][b.key%4],7,.75,.04,.3),late?.7:1);B(-len*.17,E/2+.2,.12,.9,E-1.4,.07,c);B(len*.17,E/2+.2,.12,.9,E-1.4,.07,c);for(const p of [-.17,.17])for(const q of [-.5,.5])B(p*len+q,E/2+.2,.15,.1,E-1.3,.13,cast);for(let f=1;f<b.n;f++)B(0,f*3.05+.32,.1,len-.3,.07,.05,cast)}
     // Vents of the cellar and hatches to it.
     for(let i=0;i<count;i+=2){const p=mid(i)+W*.5;if(!clear(p,1.4))continue;B(p,.44,.17,.42,.26,.05,dark);for(let q=0;q<5;q++)B(p-.14+q*.07,.44,.2,.016,.24,.02,steel)}
     // Stairwells: doors with porch roofs on the side where the entrance is.
     if(doorAt.length&&flats&&len>26)for(let i=1;i<count-1;i++){const p=mid(i);if(!clear(p,8)||i%Math.max(4,Math.round(19/W))!==1||loggia(p))continue
      B(p,1.32,.2,1.9,2.64,.24,cast);B(p,1.24,.33,1.5,2.36,.05,dark);for(const q of [-1,1]){B(p+q*.37,1.2,.37,.7,2.24,.05,late?steel:pick([teal,wood]));B(p+q*.37,1.72,.4,.44,.66,.02,pane);C(p+q*.09,1.1,.43,.014,.3,steel)}
      B(p,2.78,.95,2.7,.14,1.7,cast);for(const q of [-1.2,1.2])C(p+q,1.36,1.65,.05,2.74,steel);B(p,.07,1.1,2.4,.16,1.9,cast);M('globe',p,2.62,.5,.17,.15,.17,lamp);number(1+Math.floor(i/6),p+.95,2.3,.34,.24)
      B(p-1.25,1.5,.2,.6,.8,.04,wood);for(let q=0;q<3;q++)B(p-1.38+q*.16,1.5+range(-.15,.15),.226,.15,.21,.006,late?cast:white,rot(0,0,range(-.08,.08)))}
     // Street plate and number at the corner.
     if(len>9){const p=len/2-1.1;B(p,2.95,.16,1.15,.34,.03,plate);B(p,2.95,.178,1.05,.05,.01,white);B(p-.2,2.95,.18,.62,.13,.01,plate);B(p,2.5,.16,.42,.42,.03,plate);number(1+b.key%38,p,2.5,.18,.26)}
     // Cables from the roof, a distribution box, one wall lamp.
     if(len>14){const p=-len/2+W*2;if(!loggia(p)&&clear(p,1.5)){for(const q of [0,.05])C(p+q,E/2+1,.13,.012,E-2,rubber);B(p,1.9,.2,.44,.6,.18,steel);B(p,1.9,.3,.38,.54,.02,tint(steel,1.1));S(p,2,.32,.2,.2,11,undefined,.2)}}
     // Schools, nurseries and clinics: ceramic panels between the storeys, boards, boxes and benches along the foot.
     if(busy&&b.n>1&&b.n<5&&far<900)for(let i=0;i<count;i++){const p=mid(i);if(!clear(p,2.6))continue
      if(i%2===0&&/kinder|school/.test(b.type)){const hues=mosaic[(b.key+i)%3],w8=Math.min(1.9,W-.9)/11,form=(i/2+b.key)%4;for(let u=0;u<11;u++)for(let v=0;v<5;v++){const x=u-5,y=v-2,r=Math.hypot(x*.8,y),hit=form===0?r<1.7||r>2.3&&(u+v)%2:form===1?Math.abs(y-Math.sin(u*1.1)*1.3)<.8:form===2?Math.abs(x)%4<2!==(v%2>0):Math.abs(Math.abs(x)-2.5)+Math.abs(y)<2.2;if(late&&R()<.17)continue;B(p+x*w8,3.02+y*.115,.115,w8*.93,.107,.035,hues[hit?1+(u+v)%2:0])}}
      const q=p+W*.5,r=(i*5+b.key)%9,[wx,wz]=at(q,1.2);if(i<1||i>count-2||!clear(q,3)||blocked(wx,wz))continue
      if(r<6)n.group(q,0,0,rot(),()=>{const t=late?['box','notice','louvre','downpipe','box','drums'][r]:['bench','notice','box','bikes','bench','pipes'][r];if(t==='louvre'||t==='pipes')return bay.box();bay[t](E)})}
     if(busy&&b.n<5)for(let i=3;i<count;i+=5){const p=mid(i)-W*.5;if(!clear(p,2))continue;C(p,2.95,.32,.02,.5,dark,facing);M('globe',p,2.9,.58,.26,.24,.26,lamp)}
     if(b.n>=5&&count>5&&!late&&b.key%3===0){const p=mid(1);L([p,E+.9,-.5],[p,E+.9,.5],.03,dark)}
    })
   }else if(far<800){
    // Low sheds, shops and garages: something in each bay.
    const names=late?['louvre','downpipe','door','box','drums','notice','pit']:['door','louvre','downpipe','box','bench','notice','drums','shield','fan','bikes','pit']
    for(let p=-len/2+3,i=b.key;p<len/2-1.5;p+=5.8,i++){
     if(!clear(p,3.4)||blocked(...at(p,1.3)))continue
     n.group(at(p,.0)[0],0,at(p,.0)[1],turn,()=>{const t=names[(i*7+b.key)%names.length];if(E<4&&['fan','louvre'].includes(t))return bay.notice(E);bay[t](Math.min(E,3.4))})
    }
    // Piers, windows with frames and sills, gates of garages, patches of newer render.
    n.group(X,0,Z,turn,()=>{
     const garage=/garage|shed|industrial|service/.test(b.type),frame=late?s(0x8a8273,4,.7,.1,.4):pick([white,s(0x6f8b8c,3,.5,.05,.4),s(0x8d6a48,27,.6,.03,.5)]),render=s(late?0x8d8777:pick([0xbdb5a2,0xc9c2b0,0xa9a291]),7,.8,.02,.35)
     for(let p=-len/2+.12;p<=len/2;p+=(len-.24)/Math.max(1,Math.round(len/5.8)))B(p,E/2,.13,.3,E-.1,.14,cast)
     B(0,.34,.1,len,.05,.08,cast)
     for(let p=-len/2+3+2.9,i=0;p<len/2-1.3;p+=5.8,i++){
      if(!clear(p,1.9))continue
      if(garage&&i%3!==2){
       const g=pick([teal,s(late?0x6f5b4b:0x7c4a34,late?4:3,.6,.1,.4),steel]);B(p,1.22,.12,2.5,2.44,.08,dark);for(const q of [-1,1]){B(p+q*.6,1.2,.18,1.16,2.3,.05,g);for(const y of [.35,1.2,2.05])B(p+q*.6,y,.215,1.06,.07,.02,tint(g,.8));L([p+q*.12,.4,.225],[p+q*1.08,2,.225],.05,tint(g,.85));for(const y of [.5,1.9])C(p+q*1.16,y,.21,.03,.16,dark)}B(p+.1,1.15,.24,.12,.16,.04,dark);B(p,2.52,.18,2.8,.12,.24,cast);continue
      }
      const w=pick([1.5,1.9,2.2]),h=1.15,y=2.02
      B(p,y,.1,w+.16,h+.16,.07,frame);B(p,y,.14,w,h,.012,pane);for(let q=1;q<3;q++)B(p-w/2+q*w/3,y,.155,.05,h,.04,frame);B(p+w/3,y+.2,.155,w/3,.04,.04,frame);B(p,y-h/2-.09,.2,w+.3,.05,.26,steel);B(p,y+h/2+.13,.14,w+.4,.14,.12,cast)
      if(late&&R()<.4)B(p+range(-.3,.3),y+range(-.2,.2),.18,w*.7,.16,.03,wood,rot(0,0,range(-.3,.3)))
      else if(!late&&R()<.35){for(let q=0;q<Math.round(w/.13);q++)C(p-w/2+q*.13+.06,y,.19,.008,h,dark);for(const e of [-.4,.4])B(p,y+e,.19,w,.03,.012,dark)}
      if(R()<.4)B(p+range(-.6,.6),range(.75,1.1),.079,range(.7,1.8),range(.3,.7),.006,render)
     }
    })
    n.group(X,0,Z,turn,()=>{B(0,E+.02,.12,len,.12,.18,steel);C(0,E-.1,.26,.06,len,steel,along,'pipe')})
   }
  },true)
  // Roofscape: vents, hatches, cables and the forest of aerials.
  if(b.n<2||far>1000)continue
  let put=0;const want=Math.min(b.n>3?18:7,Math.ceil((b.r-b.l)*(b.b-b.t)/90))
  for(let i=0;i<want*9&&put<want;i++){
   const x=range(b.l,b.r),z=range(b.t,b.b);if(![[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].every(([p,q])=>inside(b,x+p,z+q)))continue
   const t=put++%6;n.group(x,E,z,rot(range(-.1,.1)+(b.key%2)*H),()=>{
    if(t===0||t===3){B(0,.55,0,1.3,1.1,.8,cast);B(0,1.2,0,1.6,.1,1.1,steel);for(const q of [-.3,.3])B(q,1.12,0,.4,.12,.6,dark)}
    else if(t===1||t===4){const h=range(2.6,4.2);C(0,h/2,0,.022,h,dark);for(const [y,g] of [[h-.1,1],[h-.8,.7]]){C(0,y,.5*g,.012,1.4*g,steel,facing);for(let q=0;q<6;q++)C(0,y,(-.15+q*.22)*g,.007,(1-.07*q)*g,steel,along)}for(let q=0;q<3;q++)L([0,h*.7,0],[sin(q*TAU/3)*1.3,.02,cos(q*TAU/3)*1.3],.008,dark)}
    else if(t===2){C(0,.4,0,.14,.8,steel);C(0,.86,0,.24,.1,steel);M('globe',0,.93,0,.44,.14,.44,steel)}
    else {B(0,.35,0,1,.7,1,felt);B(0,.73,0,1.1,.06,1.1,steel)}})
  }
 }
 yield
 // The lawns of the centre: young trees in loose groups, clumps of shrubs, a few round beds.
 const lanes=[];for(const [w,p] of roads)segments(p,(x,z,u,v)=>{if(Math.hypot((x+u)/2-120,(z+v)/2-40)<800)lanes.push([x,z,u,v,w/2])})
 const grid=new Map(),square=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24)
 for(const q of lanes){const n=Math.ceil(Math.hypot(q[2]-q[0],q[3]-q[1])/20)+1,seen=new Set();for(let j=0;j<=n;j++)for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const k=square(q[0]+(q[2]-q[0])*j/n+a*24,q[1]+(q[3]-q[1])*j/n+c*24);if(!seen.has(k)){seen.add(k);grid.has(k)||grid.set(k,[]);grid.get(k).push(q)}}}
 const lane=(x,z,m)=>(grid.get(square(x,z))||[]).some(([a,c,e,g,h])=>{const l=(e-a)**2+(g-c)**2,t=Math.max(0,Math.min(1,((x-a)*(e-a)+(z-c)*(g-c))/l));return Math.hypot(x-a-t*(e-a),z-c-t*(g-c))<h+m})
 const open=(x,z,r)=>!lane(x,z,r)&&!paved(x,z)&&[[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([p,q])=>!blocked(x+p,z+q)&&!paved(x+p,z+q))&&!housesAt(x,z).some(h=>x>h.l-3&&x<h.r+3&&z>h.t-3&&z<h.b+3&&[[3,0],[-3,0],[0,3],[0,-3]].some(([p,q])=>inside(h,x+p,z+q)))
 // The view across the square to the palace stays open.
 const entrances=[...fronts.values()]
 const view=(x,z)=>entrances.some(([X,Z,a])=>{const u=(x-X)*cos(a)-(z-Z)*sin(a),v=(x-X)*sin(a)+(z-Z)*cos(a);return v>-6&&v<95&&Math.abs(u)<38})
 for(let i=0,k=0;i<11000&&k<900;i++){if(i%256===0)yield;const a=R()*TAU,r=50+R()*640,x=110+sin(a)*r,z=20+cos(a)*r;if(!open(x,z,2.2)||late&&view(x,z))continue;k++
  const shrubs=k%3===0;for(let j=0;j<(shrubs?6:3);j++){const X=x+range(-1,1)*(shrubs?2.2:5),Z=z+range(-1,1)*(shrubs?1.6:5);if(!open(X,Z,1.4))continue
   if(shrubs)n.tree('shrub',X,-.05,Z,range(.9,late?3:1.7),{seed:R()*97,autumn:late?.4*R():0,tint:late?[.9,.84,.7]:[.95,1.08,.82]})
   else n.tree(late?pick(['birch','poplar','pine']):pick(['young','birch','poplar']),X,-.1,Z,late?range(8,14):range(3.4,6.8),{seed:R()*97,full:late?1:.5,autumn:late?.15+.75*R():0,tint:late?[1,.97,.86]:[.92,1.06,.85]})}}
 // Trodden short cuts across the grass: everybody takes the straight line from door to door.
 if(!late){
  const earth=[0x7d6c50,0x857457,0x746347,0x8c7d62].map(c=>s(c,6,.95,.0,.35)),gates=houses.filter(b=>b.entry&&b.n>1&&centre(b)<900).map(b=>b.entry.out)
  const neighbours=new Map()
  for(const g of gates)indexBounds(neighbours,g,g.x-150,g.z-150,g.x+150,g.z+150)
  let laid=0
  for(const g of gates){
   if(++built%12===0)yield
   if(laid>240)break
   const next=neighbours.get(tile(g.x,g.z)).map(q=>[Math.hypot(q.x-g.x,q.z-g.z),q]).filter(([d])=>d>34&&d<150).sort((p,q)=>p[0]-q[0]);let own=0
   for(const [d,q] of next){if(own>1||laid>240)break
    const ux=(q.x-g.x)/d,uz=(q.z-g.z)/d,bow=range(-.09,.09)*d,ph=R()*6,steps=Math.floor(d/.95),spots=[];let bad=false,on=0
    for(let i=3;i<steps-3;i++){const t=i/steps,o=bow*sin(t*PI)+.35*sin(t*d*.21+ph),X=g.x+(q.x-g.x)*t-uz*o,Z=g.z+(q.z-g.z)*t+ux*o
     if(housesAt(X,Z).some(h=>X>h.l-1&&X<h.r+1&&Z>h.t-1&&Z<h.b+1&&inside(h,X,Z))){bad=true;break}
     if(lane(X,Z,.4)||paved(X,Z))continue;if(blocked(X,Z)){bad=true;break}on++;spots.push([X,Z])}
    if(bad||on<14)continue;own++;laid++
    for(const [X,Z] of spots){const w=range(.95,1.55);M('spill'+Math.floor(R()*3),X+range(-.12,.12),.012+R()*.006,Z+range(-.12,.12),w*1.35,1,w,pick(earth),rot(Math.atan2(-uz,ux)+range(-.5,.5)))}
   }}
  n.trodden=laid
 }
 yield
 // Covers and gullies in the carriageway, patches, joints in the kerb line.
 const tar=s(0x3a3937,6,.86,.02,.3)
 for(const [w,p] of roads)if(w>5)segments(p,(x,z,u,v,len,a)=>{
  if(Math.hypot((x+u)/2-120,(z+v)/2-60)>1100||len<10)return
  for(let d=6+R()*8;d<len-4;d+=range(13,27)){const o=range(-.33,.33)*w,X=x+cos(a)*d+sin(a)*o,Z=z-sin(a)*d+cos(a)*o,t=R()
   if(t<.4){C(X,.036,Z,.42,.022,cast,undefined,'tube');C(X,.041,Z,.34,.022,lid,undefined,'tube')}
   else if(t<.75)B(X,.0385,Z,range(.9,3),.008,range(.6,1.6),tar,rot(a))
   const g=R()<.5?-1:1,GX=x+cos(a)*(d+4)+sin(a)*g*(w/2-.36),GZ=z-sin(a)*(d+4)+cos(a)*g*(w/2-.36);n.group(GX,.044,GZ,rot(a),()=>{B(0,0,0,.6,.02,.4,lid);for(let q=-3;q<4;q++)B(q*.075,.012,0,.03,.006,.32,rubber)})}
 })
}
