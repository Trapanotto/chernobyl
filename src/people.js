// People of April 1986: jointed figures. Every body part is one mesh, a pose places them each frame.
// All faces and clothes are invented, nobody real is shown. Units are metres, a figure looks towards +z.
import {surface as s,tint} from './geometry.js'
import {PI,TAU,sin,cos,norm,clamp,rng} from './math.js'
import {patcher} from './street-meshes.js'
const lerp=(a,b,t)=>a+(b-a)*t,bell=(x,w)=>Math.exp(-x*x/(w*w))
const curve=(rows,v)=>{const q=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),t=q-i,g=k=>rows[clamp(k,0,rows.length-1)]
 return rows[0].map((_,c)=>{const a=g(i-1)[c],b=g(i)[c],d=g(i+1)[c],e=g(i+2)[c];return b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))})}
/** Point on the head. a runs around from the back over the left side, v from the neck to the crown; grow lifts hair and caps off the skin. */
function skull(a,v,grow=0){
 const [y,rx,front,back,e]=curve([[-.02,.054,.046,.062,1],[.05,.046,.038,.06,1],[.085,.0475,.04,.066,1],[.108,.0525,.086,.077,1.5],[.135,.0635,.0915,.088,1.22],[.17,.0705,.0905,.097,1.04],[.205,.0745,.0885,.102,.9],[.24,.075,.086,.099,.84],[.268,.063,.069,.083,.88],[.285,.038,.041,.052,1],[.291,.001,.001,.001,1]],v)
 // The shell grows along the normal, so that hair closes in a round crown.
 const h=clamp((y-.225)/.066,0,1),side=Math.sqrt(1-h**2.6),c=-cos(a),x=sin(a)*(rx+grow*side),z=(c>0?c**e*(front+grow*side):c*(back+grow*side))
 if(grow||c<=0)return [x,y+(grow?grow*h**1.5:0),z+.012]
 const both=(c,w)=>bell(x-c,w)+bell(x+c,w)
 // Nose: a ridge that rises from the root to the tip, wings, and the step below.
 const ridge=y>.1575?lerp(.0225,.002,clamp((y-.1575)/.044,0,1)**.82):.0225*bell(y-.1575,.006);let d=ridge*bell(x,lerp(.0112,.0075,clamp((y-.158)/.03,0,1)))+.0068*both(.0112,.0048)*bell(y-.1572,.0066)-.0035*both(.0195,.006)*bell(y-.156,.009)
 // Sockets, brow, cheekbones, the groove above the lips, lips, chin.
 d-=.0105*both(.0305,.0155)*bell(y-.1925,.0115)+.003*both(.013,.006)*bell(y-.193,.008);d+=.0042*bell(y-.2105,.0085)*both(.03,.023)
 d+=.0045*both(.044,.017)*bell(y-.167,.014)-.0045*both(.046,.014)*bell(y-.135,.017)
 d+=.004*bell(y-.1335,.0105)*bell(x,.024)-.0016*bell(x,.0032)*bell(y-.1455,.0055)-.0048*bell(y-.1195,.0052)*bell(x,.022)+.0075*bell(y-.107,.0105)*bell(x,.0185)
 return [x,y,z+.012+d*clamp(c*4,0,1)]
}
/** Angle and height parameter of the place X,Y on the face. */
function spot(X,Y){let lo=.05,hi=.97;for(let i=0;i<22;i++){const c=(lo+hi)/2;skull(PI,c)[1]<Y?lo=c:hi=c}const v=lo;lo=PI/2;hi=PI*1.5;for(let i=0;i<22;i++){const c=(lo+hi)/2;skull(c,v)[0]>X?lo=c:hi=c}return [lo,v]}
/** Half width of the head at height y and depth z. */
function spotSide(y,z){const v=spot(0,y)[1];let best=0,near=9;for(let i=0;i<40;i++){const p=skull(i/40*PI,v),d=Math.abs(p[2]-z);if(d<near){near=d;best=p[0]}}return Math.abs(best)}
const onFace=(X,Y,lift=0)=>{const p=skull(...spot(X,Y));return [X,Y,p[2]+lift]}
// More rows and columns where the features are.
const crowd_=(t,k)=>t+k/TAU*sin(TAU*t)
export function peopleMeshes(shapes){
 const patch=patcher(shapes),out=p=>[p[0],0,p[2]]
 for(const [far,n,m] of [['',64,54],['Far',14,16],['Dot',6,5]])patch('manHead'+far,n,m,(u,v)=>skull(crowd_(u,far==='Dot'?0:.6)*TAU,crowd_(v,far?0:.5)),p=>[p[0],(p[1]-.19)*.6,p[2]],far?null:(u,v)=>[crowd_(u,.6),crowd_(v,.5)])
 // Ears: hollow in the middle, a rolled rim, narrower at the lobe, standing off towards the back.
 for(const k of [-1,1])patch('manHead',20,9,(u,v)=>{const a=u*TAU,Y=sin(a),Z=-cos(a),w=(Y<0?.0135+.003*(1+Y):.0165),y=.1795+.0305*Y*v,z=-.004+Z*w*v+.004*Y*v-.006*v*Math.max(0,Z),h=curve([[.004],[.0035],[.0045],[.0095],[.0155],[.0165],[.0125],[.002]],v)[0]*(1+.35*Math.max(0,Z)-.55*Math.max(0,-Z)*v),lo=spotSide(y,-z);return [k*(lo+h-.003),y,-z-.012]},()=>[k,0,0],()=>[.2,.5])
 // Eyeballs behind two lids; lashes and brows; lips with a crease between them.
 for(const k of [-1,1]){
  const cx=k*.0312,cy=.1915,r=.0122,cz=onFace(cx,cy)[2]-r+.0052,ball=(t,f,R)=>[cx+R*cos(f)*sin(t),cy+R*sin(f),cz+R*cos(f)*cos(t)],out=p=>[p[0]-cx,p[1]-cy,p[2]-cz]
  const up=t=>.4*Math.sqrt(Math.max(0,1-(t/1.16)**2))-.03+.05*t*k,low=t=>-.3*Math.sqrt(Math.max(0,1-(t/1.16)**2))-.02+.05*t*k
  patch('manEyes',10,8,(u,v)=>ball((u-.5)*2.7,(v-.5)*1.7,r),out)
  patch('manIris',18,3,(u,v)=>{const a=u*TAU,q=.0058*v,x=q*cos(a),y=q*sin(a);return [cx+x,cy+y,cz+Math.sqrt(r*r-q*q)+.00025]},out)
  patch('manHead',12,6,(u,v)=>{const t=(2*u-1)*1.2;return ball(t,lerp(up(t),1.25,v**1.5),r+(v<.01?0:.0011)-.0045*v*v)},out,()=>[.3,.62])
  patch('manHead',12,5,(u,v)=>{const t=(2*u-1)*1.2;return ball(t,lerp(low(t),-1.2,v**1.5),r+(v<.01?0:.0009)-.004*v*v)},out,()=>[.3,.62])
  patch('manBrow',12,2,(u,v)=>{const t=(2*u-1)*1.16;return ball(t,up(t)-.035+.1*v*(1-.5*Math.abs(2*u-1)),r+.0016)},out,(u,v)=>[u,.4+.4*v])
  patch('manBrow',12,3,(u,v)=>{const w=.0021*sin(Math.min(1,.12+u*1.1)*PI*.94)**.6+.0004;return onFace(k*lerp(.0135,.051,u),.2075+.0062*sin(u*2.2)-.0035*u*u+(2*v-1)*w,.0004+.0011*sin(v*PI))},()=>[0,0,1],(u,v)=>[u*.4,.4+.4*v])
 }
 patch('manMouth',18,10,(u,v)=>{const q=2*u-1,e=Math.sqrt(Math.max(0,1-q*q)),line=.1332+.0012*q*q,t=v<.5?(1-v*2):(v*2-1),y=v<.5?line-.0074*e**1.3*t:line+.0058*e**1.1*(1-.3*bell(q,.17))*t;return onFace(q*.0225,y,-.0004*(1-t)+.0013*sin(t*PI)*e+.0003)},()=>[0,0,1])
 // Hair and headgear, open towards the face.
 const cover=(name,grow,edge,low,deep=0)=>{for(const [far,n,m] of [['',34,12],['Far',12,5],['Dot',6,3]])patch(name+far,n,m,(u,v)=>{const a=u*TAU,f=-cos(a),g=grow*(1+(name[3]==="H"?.18:.03)*sin(a*9+v*7)*(deep?.6:1));let bottom=lerp(low,edge,clamp((f+.25)/.75,0,1)**.7);const p=skull(a,lerp(bottom,1,v),g+deep*(1-v)*(f<.35?1:0));return p},p=>[p[0],p[1]-.2,p[2]])}
 // Hair follows a hairline of its own; the shader frays the last strands of the hem.
 const mane=(name,{grow,front,low,side=.25,volume=()=>0,deep=0,ear=0,n=ear?88:64,m=20})=>{for(const [far,N,M] of [['',n,m],['Far',12,5],['Dot',6,3]])patch(name+far,N,M,(u,v)=>{const a=u*TAU,f=-cos(a),x=sin(a),line=(f,x)=>{const t=clamp((f+side)/(1-side*.2),0,1),soft=(p,q)=>{const k=clamp((f-p)/(q-p),0,1);return k*k*(3-2*k)};return ear?lerp(lerp(lerp(low,ear,soft(-.62,-.2)),ear-.075,soft(.1,.24)),front(x),soft(.26,.62)):lerp(low,front(x),t**.55)},hem=line(f,x),w=lerp(hem,1,v),open=(()=>{let least=1;for(let i=1;i<=9;i++){const g=f+i*.045;if(g>=1)break;const up=Math.max(0,w-line(g,Math.sign(x)*Math.sqrt(1-g*g)))/.11,to=Math.max(0,i-1.5)/7.5;least=Math.min(least,Math.sqrt(up*up+to*to))}return least})(),calm=1-clamp((w-.72)/.24,0,1)**2,lump=1+calm*(.09*sin(a*7+v*5)+.07*sin(a*17-v*9)),V=volume(x,f,w),V0=volume(0,.2,1)
  return skull(a,w,grow*lump*Math.min(1,.02+v*4.5)*sin(open*PI/2)+(V0+(V-V0)*calm)*open+deep*(1-v)*clamp((.3-f)*3,0,1)*open)},p=>[p[0],p[1]-.2,p[2]])}
 mane('manHairShort',{grow:.012,low:.3,ear:.585,front:x=>.765+.012*sin(x*9)-.03*Math.abs(x)})
 mane('manHairPart',{grow:.013,low:.3,ear:.585,front:x=>.775-.028*clamp((x+.5)*1.4,0,1)+.022*bell(x+.55,.2),volume:(x,f,w)=>(.013*clamp(f+.4,0,1)*clamp((x+.75)*1.2,0,1)-.006*bell(x+.52,.09))*clamp((w-.6)*5,0,1)})
 mane('manHairBack',{grow:.011,low:.32,ear:.59,front:x=>.81-.035*bell(x,.28)+.012*Math.abs(x),volume:(x,f,w)=>.005*clamp((w-.7)*5,0,1)})
 mane('manHairLong',{grow:.018,low:.1,deep:.02,front:x=>.745-.045*Math.abs(x)-.03*bell(x-.35,.4),volume:(x,f,w)=>.008*clamp((w-.75)*6,0,1)-.006*bell(x+.18,.07)*clamp(f,0,1)*clamp((w-.7)*5,0,1)})
 mane('manHairCurly',{grow:.026,low:.27,front:x=>.745+.018*sin(x*13),volume:(x,f,w)=>.007*sin(x*17+w*31)*sin(f*15+w*23)+.008*clamp((w-.6)*4,0,1),n:60,m:24})
 mane('manHairWave',{grow:.024,low:.2,deep:.012,front:x=>.765-.06*clamp(x+.3,0,1),volume:(x,f,w)=>.006*sin(w*42+x*3)+.012*clamp((w-.72)*5,0,1)*clamp(x+.6,0,1),n:60,m:26})
 mane('manHairBraid',{grow:.015,low:.25,front:x=>.735+.03*bell(x,.13)-.03*Math.abs(x),volume:(x,f,w)=>-.008*bell(x,.045)*clamp((w-.6)*4,0,1)+.009*clamp((w-.7)*5,0,1)*clamp(1.2-Math.abs(x)*.5,0,1)+.004*Math.abs(sin(w*26+x*4)),n:60,m:24})
 // Two plaits with their bows.
 for(const e of [-1,1]){patch('manPlaits',10,30,(u,v)=>{const a=u*TAU,r=(.0135+.0045*Math.abs(sin(v*PI*7)))*(v>.95?(1-v)*14+.3:1)*(v<.03?v*33:1);return [e*(.066+.03*sin(v*2.2))+cos(a)*r,.115-.25*v,-.045-.03*sin(v*PI)+.055*v+sin(a)*r]},(p,u)=>[cos(u*TAU),0,sin(u*TAU)]);
  // Bows: two full loops, two tails and the knot.
  const loop=(cx,cy,cz,size)=>{for(const k of [-1,1])patch('manBows',12,8,(u,v)=>{const a=u*TAU,w=sin(v*PI)**.7,r=(.55+.45*v)*w;return [cx+k*size*(.08+.95*v),cy+size*(.42*r*sin(a)+.12*v+.03*sin(v*20)),cz+size*.3*r*cos(a)]},(p,u)=>[0,sin(u*TAU),cos(u*TAU)]);patch('manBows',8,6,(u,v)=>{const a=u*TAU;return [cx+size*.16*sin(v*PI)*cos(a),cy+size*.18*sin(v*PI)*sin(a),cz-size*.3*cos(v*PI)]},p=>[p[0]-cx,p[1]-cy,p[2]-cz])}
  loop(e*.09,-.08,.008,.036);loop(e*.058,.235,-.05,.05)}
 mane('manScarf',{grow:.012,low:.02,ear:.1,front:x=>.8-.03*x*x,deep:.018,volume:(x,f,w)=>.005*sin(w*13+x*5)*clamp(1.2-w,0,1)})
 patch('manScarf',12,8,(u,v)=>[(.018+.012*sin(v*PI))*cos(u*TAU),.055+.03*sin(u*TAU)*sin(v*PI),.075+.018*(1-2*v)],()=>[0,0,1])
 patch('manHairBun',12,8,(u,v)=>[.036*sin(v*PI)*cos(u*TAU),.235+.034*sin(v*PI)*sin(u*TAU),-.115-.03*cos(v*PI)],p=>[p[0],p[1]-.235,p[2]+.115])
 cover('manCap',.021,.69,.6);patch('manCap',14,4,(u,v)=>{const q=2*u-1;return [q*.078,.24-.014*v-.012*q*q,.085+.062*v*Math.sqrt(Math.max(0,1-q*q*.8))]},()=>[0,1,0]);patch('manCap',14,4,(u,v)=>{const q=2*u-1;return [q*.078,.235-.014*v-.012*q*q,.085+.062*v*Math.sqrt(Math.max(0,1-q*q*.8))]},()=>[0,-1,0])
 cover('manHelmet',.034,.71,.62);patch('manHelmet',30,3,(u,v)=>{const a=u*TAU,f=-cos(a),p=skull(a,lerp(.62,.71,clamp((f+.25)/.75,0,1)**.7),.034+.03*v*(1+.5*Math.abs(f)));return [p[0],p[1]-.008*v,p[2]]},()=>[0,1,0]);patch('manHelmet',4,14,(u,v)=>{const a=lerp(-1.25,1.3,v);return [(u-.5)*.016,.2+.118*cos(a)+.006*Math.abs(u-.5),-.004+.125*sin(a)]},(p)=>[p[0]*20,p[1]-.2,p[2]])
 cover('manCalotte',.0185,.77,.57);patch('manCalotte',24,3,(u,v)=>{const a=u*TAU,f=-cos(a),p=skull(a,lerp(.57,.77,clamp((f+.25)/.75,0,1)**.7)+v*.09,.0195+.0025*sin(v*PI)-.019*(v<.01));return p},p=>[p[0],0,p[2]])
 // Trunk. Rows: height, half width, front, back, forward shift.
 const tube=(name,rows,{n=26,m=18,fold=0,power=.82,seed=1,cap=false}={})=>{for(const [far,N,M] of [['',n,m],['Far',9,Math.min(7,m)],['Dot',5,Math.min(4,m)]])patch(name+far,N,M,(u,v)=>{const [y,w,f,b,z]=curve(rows,v),a=u*TAU,S=sin(a),C=-cos(a),q=k=>Math.sign(k)*Math.abs(k)**power,r=1+fold*(y<-.05&&seed>3&&seed<7?sin(a*7+seed)*.6+sin(a*13+v*2)*.4*(1-v):sin(a*5+v*9*seed)*.5+sin(a*11-v*17+seed)*.3+sin(v*31+a*2)*.35);return [w*q(S)*r,y,(z||0)+(C>0?f:b)*q(C)*r]},(p)=>[p[0],cap?p[1]*.5:0,p[2]])}
 tube('manTorso',[[-.13,.186,.128,.142,0],[-.03,.18,.12,.13,0],[.08,.158,.11,.097,0],[.2,.162,.112,.097,0],[.32,.18,.12,.113,0],[.42,.195,.112,.115,-.005],[.475,.192,.09,.1,-.01],[.51,.145,.068,.08,-.012],[.535,.085,.056,.064,-.012],[.56,.06,.053,.058,-.004]],{fold:.012,seed:1})
 tube('manJacket',[[-.2,.2,.142,.15,0],[-.1,.196,.14,.146,0],[.06,.184,.136,.124,0],[.2,.186,.138,.122,0],[.33,.2,.14,.13,0],[.42,.212,.126,.13,-.005],[.482,.207,.102,.112,-.01],[.52,.155,.08,.09,-.012],[.545,.092,.068,.076,-.012],[.575,.066,.062,.068,-.004]],{fold:.022,seed:2})
 tube('manBlouse',[[-.08,.172,.108,.128,0],[-.02,.165,.104,.122,0],[.09,.126,.09,.085,0],[.2,.136,.105,.088,0],[.3,.155,.145,.1,.004],[.385,.17,.12,.104,-.002],[.45,.168,.086,.093,-.01],[.488,.126,.064,.073,-.012],[.515,.074,.05,.056,-.012],[.54,.052,.047,.05,-.004]],{fold:.014,seed:3})
 tube('manCoat',[[-.62,.27,.225,.23,0],[-.4,.24,.19,.2,0],[-.15,.205,.15,.165,0],[.07,.165,.125,.12,0],[.2,.17,.13,.115,0],[.32,.186,.15,.125,0],[.41,.194,.128,.122,-.004],[.47,.19,.098,.105,-.01],[.507,.14,.076,.084,-.012],[.532,.084,.064,.07,-.012],[.565,.062,.06,.064,-.004]],{fold:.03,seed:4,m:24})
 // What makes a jacket out of a tube: turned-down collar, placket, pockets, buttons.
 const cuts={manJacket:[[-.2,.2,.142,0],[-.1,.196,.14,0],[.06,.184,.136,0],[.2,.186,.138,0],[.33,.2,.14,0],[.42,.212,.126,-.005],[.482,.207,.102,-.01],[.52,.155,.08,-.012],[.545,.092,.068,-.012],[.575,.066,.062,-.004]],manCoat:[[-.62,.27,.225,0],[-.4,.24,.19,0],[-.15,.205,.15,0],[.07,.165,.125,0],[.2,.17,.13,0],[.32,.186,.15,0],[.41,.194,.128,-.004],[.47,.19,.098,-.01],[.507,.14,.076,-.012],[.532,.084,.064,-.012],[.565,.062,.06,-.004]]}
 for(const [name,rows] of Object.entries(cuts)){
  const on=(x,y,lift)=>{const i=Math.max(0,rows.findIndex(r=>r[0]>=y)-1),p=rows[i],q=rows[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1),w=lerp(p[1],q[1],k),f=lerp(p[2],q[2],k),S=Math.min(1,Math.abs(x)/w)**(1/.82);return [x,y,lerp(p[3],q[3],k)+f*Math.sqrt(Math.max(0,1-S*S))**.82+lift]}
  const flap=(id,x,y,w,h,lift,skew=0)=>patch(id,6,4,(u,v)=>{const e=Math.min(1,8*Math.min(u,1-u),6*Math.min(v,1-v));return on(x+(u-.5)*w,y+(v-.5)*h+(u-.5)*skew,lift*(.25+.75*e))},()=>[0,.1,1],(u,v)=>[.5+(x+(u-.5)*w)*.9,.5+(y+(v-.5)*h)*1.1])
  const top=name==='manJacket'?.5:.47,low=name==='manJacket'?-.18:-.56,trim=name+'Trim'
  patch(trim,3,16,(u,v)=>on((u-.5)*.036+.004,lerp(low,top,v),.0075*(u>.01&&u<.99?1:.2)),()=>[0,0,1],(u,v)=>[.48+.04*u,v])
  flap(trim,.1,.31,.105,.115,.009);flap(trim,.1,.362,.112,.034,.015);flap(trim,-.1,.31,.105,.115,.009);flap(trim,-.1,.362,.112,.034,.015)
  const p=name==='manJacket'?-.07:-.12;for(const k of [-1,1]){flap(trim,k*.108,p,.125,.13,.009);flap(trim,k*.108,p+.06,.132,.036,.015)}
  // Collar: a stand around the neck that falls outwards, open at the throat.
  const y0=name==='manJacket'?.553:.54;patch(trim,30,6,(u,v)=>{const o=lerp(.62,.2,v),a=o+u*(TAU-2*o),c=cos(a),s0=sin(a),r=lerp(.071,.112,v)+.008*sin(v*PI);return [s0*r*1.1,y0+.034*sin(v*2.5)-.052*v*v-.018*Math.max(0,c)*v,(-.006)+c*r*1.02]},p=>[p[0],.6,p[2]])
  for(let i=0;i<5;i++){const y=lerp(top-.05,name==='manJacket'?-.13:-.3,i/4),c=on(.004,y,.0085);patch(name+'Buttons',7,2,(u,v)=>{const a=u*TAU;return [c[0]+cos(a)*.0078*v,c[1]+sin(a)*.0078*v,c[2]+.003*(1-v*v)]},()=>[0,0,1])}
 }
 const shirtRows={manTorso:[[-.13,.186,.128,0],[-.03,.18,.12,0],[.08,.158,.11,0],[.2,.162,.112,0],[.32,.18,.12,0],[.42,.195,.112,-.005],[.475,.192,.09,-.01],[.51,.145,.068,-.012],[.535,.085,.056,-.012],[.56,.06,.053,-.004]],manBlouse:[[-.08,.172,.108,0],[-.02,.165,.104,0],[.09,.126,.09,0],[.2,.136,.105,0],[.3,.155,.145,.004],[.385,.17,.12,-.002],[.45,.168,.086,-.01],[.488,.126,.064,-.012],[.515,.074,.05,-.012],[.54,.052,.047,-.004]]}
 const onto=rows=>(x,y,lift)=>{const i=clamp(rows.findIndex(r=>r[0]>=y)-1,0,rows.length-2),p=rows[i],q=rows[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1),w=lerp(p[1],q[1],k),f=lerp(p[2],q[2],k),S=Math.min(1,Math.abs(x)/w)**(1/.82);return [x,y,lerp(p[3],q[3],k)+f*Math.sqrt(Math.max(0,1-S*S))**.82+lift]}
 for(const [name,rows] of Object.entries(shirtRows)){
  // Shirts and blouses: button placket and a soft collar in two points.
  const on=onto(rows),lady=name==='manBlouse',neck=lady?.505:.53,trim=name+'Trim';patch(trim,3,16,(u,v)=>on((u-.5)*.026+.003,lerp(rows[0][0]+.02,neck-.02,v),.005*(u>.01&&u<.99?1:.2)),()=>[0,0,1],(u,v)=>[.48+.04*u,v])
  for(let i=0;i<6;i++){const c=on(.003,lerp(rows[1][0],neck-.05,i/5),.0065);patch(name+'Buttons',7,2,(u,v)=>{const a=u*TAU;return [c[0]+cos(a)*.0055*v,c[1]+sin(a)*.0055*v,c[2]+.002*(1-v*v)]},()=>[0,0,1])}
  const r0=lady?.054:.063,o=lady?.5:.2;patch(trim,32,5,(u,v)=>{const w=lerp(o+.42,Math.max(.12,o-.08),v),a=w+u*(TAU-2*w),c=cos(a),s0=sin(a),tip=1+(lady?.5:.35)*bell(Math.min(u,1-u),.07),r=lerp(r0,r0+.03,v)+.005*sin(v*PI);return [s0*r*1.08,neck+.022+.02*sin(v*2.6)-.04*v*v*tip,-.006+c*r*(1+.12*v)]},p=>[p[0],.6,p[2]])
 }
 // A suit: shirt front, tie and lapels over the jacket.
 {const on=onto(cuts.manJacket),half=v=>.066*v**.85,y=v=>lerp(.17,.535,v)
  patch('manFront',8,14,(u,v)=>on((2*u-1)*half(v),y(v),.0035),()=>[0,0,1])
  patch('manTie',6,14,(u,v)=>on((2*u-1)*Math.min(half(lerp(.12,.9,v)),v>.9?.017:lerp(.028,.0115,v)),y(lerp(.12,.96,v)),.0095+.005*(1-(2*u-1)**2)+(v>.9?.006:0)),()=>[0,0,1])
  for(const k of [-1,1])patch('manLapel',6,16,(u,v)=>{const w=.056*(v<.72?(v/.72)**.8:v<.77?.62:.95-(v-.77)*1.2);return on(k*(half(v)-.004+u*w),y(v),.0055+.008*sin(Math.min(1,u*1.05)*PI))},()=>[0,0,1])
  for(const k of [-1,1])patch('manLapel',6,3,(u,v)=>on(k*(.115)+(u-.5)*.13,-.03+(v-.5)*.045,.011*Math.min(1,6*v+.2)),()=>[0,0,1]);patch('manLapel',5,3,(u,v)=>on(.105+(u-.5)*.09,.335+(v-.5)*.022+(u-.5)*.012,.007),()=>[0,0,1])
  patch('manLapel',22,5,(u,v)=>{const a=1+u*(TAU-2),c=cos(a),r=lerp(.071,.1,v)+.006*sin(v*PI);return [sin(a)*r*1.1,.553+.03*sin(v*2.5)-.045*v*v,-.006+c*r*1.02]},p=>[p[0],.6,p[2]])
  for(let i=0;i<2;i++){const c=on(.012,.14-.1*i,.009);patch('manSuitButtons',8,2,(u,v)=>{const a=u*TAU;return [c[0]+cos(a)*.0095*v,c[1]+sin(a)*.0095*v,c[2]+.003*(1-v*v)]},()=>[0,0,1])}}
 tube('manSkirt',[[-.52,.235,.19,.2,0],[-.36,.22,.175,.185,0],[-.18,.196,.145,.165,0],[-.04,.172,.115,.135,0],[.075,.136,.098,.095,0]],{fold:.035,seed:5})
 tube('manApron',[[-.4,.215,.186,.14,.004],[-.18,.19,.152,.13,.004],[.06,.14,.108,.08,.004],[.2,.12,.118,.06,.006],[.36,.1,.128,.05,.008]],{fold:.02,seed:6})
 // Waist of the trousers over the tucked shirt, belt and buckle.
 tube('manPelvis',[[-.175,.13,.075,.1,0],[-.115,.184,.128,.15,0],[-.03,.189,.13,.142,0],[.035,.172,.119,.12,0],[.05,.166,.115,.113,0],[.048,.15,.1,.1,0]],{fold:.012,seed:11})
 tube('manBelt',[[.012,.176,.121,.126,0],[.014,.179,.124,.128,0],[.046,.172,.12,.118,0],[.048,.166,.115,.112,0]],{m:4});
 patch('manBuckle',6,4,(u,v)=>[(u-.5)*.046,.013+.034*v,.1245+.004*Math.min(1,8*Math.min(u,1-u,v,1-v))],()=>[0,0,1])
 // Pioneer scarf with its knot.
 patch('manScarfTie',8,6,(u,v)=>{const q=2*u-1;return [q*(.012+.045*v),-.13*v+.02*(1-v),.03+.012*(1-q*q)]},()=>[0,0,1])
 for(const e of [-1,1])patch('manScarfTie',10,3,(u,v)=>{const a=u*PI/2;return [e*.085*sin(a),.03+.05*sin(a)-.03*v,.03-.12*(1-cos(a))+.01*v]},p=>[p[0]*.6,.4,1])
 // Limbs hang from the joint towards -y.
 tube('manThigh',[[.02,.082,.085,.09,0],[-.1,.086,.088,.092,0],[-.25,.074,.076,.078,0],[-.38,.063,.064,.063,0],[-.45,.058,.058,.058,0]],{n:18,m:10,fold:.02,seed:7,power:.95})
 tube('manShin',[[.02,.06,.06,.06,0],[-.1,.062,.056,.066,-.004],[-.25,.057,.052,.06,-.002],[-.36,.056,.054,.058,0],[-.415,.06,.064,.062,.004]],{n:18,m:10,fold:.035,seed:8,power:.95})
 tube('manCalf',[[.02,.053,.053,.053,0],[-.1,.055,.048,.066,-.006],[-.2,.047,.042,.055,-.006],[-.31,.034,.034,.038,-.002],[-.4,.033,.036,.036,.002]],{n:16,m:10,power:1})
 tube('manUpper',[[.036,.004,.005,.005,0],[.032,.026,.028,.03,0],[.012,.044,.049,.052,0],[-.045,.051,.056,.058,0],[-.14,.049,.052,.054,0],[-.29,.045,.046,.046,0]],{n:16,m:10,fold:.02,seed:9,power:1})
 tube('manFore',[[.02,.045,.046,.046,0],[-.08,.044,.045,.046,0],[-.19,.037,.038,.038,0],[-.245,.036,.036,.036,0]],{n:16,m:8,fold:.022,seed:10,power:1})
 tube('manBare',[[.02,.04,.04,.041,0],[-.07,.042,.041,.042,0],[-.17,.031,.032,.031,0],[-.25,.024,.029,.028,0]],{n:14,m:7,power:1})
 // Half closed hand: palm, a mitten of four fingers with grooves, thumb.
 for(const [far,n,m] of [['',16,14],['Far',6,5]])patch('manHand'+far,n,m,(u,v)=>{const a=u*TAU,[y,w,d,z]=curve([[.012,.021,.026,0],[-.03,.019,.037,.002],...(far?[[-.11,.014,.038,.014],[-.14,.012,.033,.028],[-.158,.007,.02,.038],[-.161,.001,.002,.04]]:[[-.088,.0155,.0405,.01],[-.1,.0125,.037,.013],[-.106,.006,.03,.015],[-.108,.001,.004,.016]])],v);return [cos(a)*w,y,z*.8+sin(a)*d]},p=>[p[0],p[1]+.09,p[2]])
 // Four fingers, slightly bent and of different length.
 ;[[-.027,.06],[-.0085,.073],[.01,.069],[.0275,.051]].forEach(([o,l],i)=>patch('manHand',7,7,(u,v)=>{const a=u*TAU,t=v*1.0,r=.0083*(i===3?.88:1)*(1-.16*t)*Math.sqrt(Math.max(0,1-Math.max(0,(t-.84)/.16)**2))*(1+.05*cos(t*17));return [-.004*t*t*(1+.2*i)+cos(a)*r,-.088-l*t,.8*(.012+o*(1+.1*t))+.017*t+sin(a)*r]},()=>[0,0,1]))
 patch('manHand',8,6,(u,v)=>{const a=u*TAU,r=.0105*Math.sqrt(Math.max(0,1-(v*1.02-.1)**6));return [-.006+cos(a)*r-.012*v,-.03-.055*v,.034+.022*v+sin(a)*r]},()=>[0,0,1])
 // Shoe, the ankle joint at the origin, sole at -.075.
 for(const [name,heel] of [['manShoe',0],['manPump',.03]])for(const [far,n,m] of [['',20,12],['Far',8,5]])patch(name+far,n,m,(u,v)=>{const a=u*TAU,z=lerp(-.075,.185,v),w=heel?.034:.042,wide=w*Math.min(1,Math.sqrt(Math.max(0,1-((v-.55)/.455)**2))*1.12),top=heel?lerp(.0,-.045,clamp(v*2.2-.1,0,1))*(v<.22||1):lerp(.03,-.032,clamp((v-.25)*1.9,0,1)),ground=-.075+heel*clamp(1-v*2.4,0,1)*.9,h=(top-ground)/2;return [cos(a)*wide,(top+ground)/2+Math.sign(sin(a))*Math.abs(sin(a))**.6*h*Math.min(1,wide*60),z]},p=>[p[0],p[1]+.045,(p[2]-.05)*.3])
 patch('manPump',8,3,(u,v)=>{const a=u*TAU;return [.009*cos(a),lerp(-.075,-.03,v),-.062+.009*sin(a)]},()=>[0,0,-1])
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
const skins=[0xd9ab8c,0xe2b898,0xcf9f80,0xdcb091,0xd2a386],hairs=[0x2b2019,0x4a3423,0x6f5236,0x8d6d45,0x1d1815,0x9b8a78,0x5b2f1d]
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
 {const d=[0,1,2].reduce((q,i)=>q+Math.abs(p.hair[i]-p.shirt[i]),0);if(d<.3)p.shirt=[...p.shirt.map((v,i)=>i<3?v*(kind==='gran'?.45:v>.5?.5:1.7):v)]}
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
/**
 * Put a figure into the scene. emit(mesh,axes,position,material) receives scaled axes.
 * pose: {walk: phase or null, swing, sit, crouch, look, nod, wave, time}
 */
export function figure(emit,p,[X,Y,Z],yaw,pose={},far=false){
 const k=p.size,g=p.girth,mesh=n=>far?n+'Far':n,t=(pose.time||0)+p.seed*40,breath=sin(t*1.5)
 const sleeve=p.sleeveCloth??=p.shirt[7]>1.5&&p.shirt[7]<5.5?[...p.shirt.slice(0,7),Math.floor(p.shirt[7])+.5]:p.shirt,act=pose.act
 const put=(name,m,at,mat,w=1,h=1,d=w)=>emit(name,[m[0].map(v=>v*w*k),m[1].map(v=>v*h*k),m[2].map(v=>v*d*k)],at,mat)
 const walking=pose.walk!=null,f=pose.walk||0,A=(pose.swing??.43)*(p.kind==='gran'?.7:p.skirt||p.top==='manCoat'?.82:1),sit=pose.sit
 const thighL=.43,shinL=.41,foot=.075
 const legs=[0,1].map(i=>{if(sit)return {h:1.5,k:1.5-.06*i+.1*sin(t*.21+i*2)*(p.child?1.6:.3),toe:0,out:.07};if(pose.crouch)return {h:2.05,k:2.35,toe:.3,out:.2};if(!walking)return {h:.03*(i?1:-1)+(i?.06:0),k:i?.13:.03,toe:0,out:.045};const q=f+i*PI;return {h:A*sin(q)+.05,k:.1+.95*Math.max(0,cos(q))**1.4,toe:-.25*Math.max(0,sin(q+.5))**4*0+.5*Math.max(0,cos(q+.75))**3-.18*Math.max(0,sin(q))**6,out:.012}})
 const drop=l=>thighL*cos(l.h)+shinL*cos(l.h-l.k)+foot
 const hip=sit?pose.height/k+.07:Math.max(...legs.map(drop)),B=turnY(yaw)
 const sway=walking?.018*cos(f):sit?0:.012*sin(t*.37),lean=(p.bend||0)+(walking?.05+.0*A:0)+(sit?act&&act!=='lap'&&act!=='clasp'?.1+.04*sin(t*.13+p.seed*9):-.1+.06*sin(t*.11+p.seed*9):0)+(pose.crouch?.55:0)
 const at=(m,o,v)=>{const q=by(m,v);return [o[0]+q[0]*k,o[1]+q[1]*k,o[2]+q[2]*k]},root=at(B,[X,Y,Z],[sway,hip+(walking?.0:.002*breath),0])
 const pelvis=times(B,turnY(walking?-.09*sin(f):0)),chest=times(times(B,turnY(walking?.11*sin(f):.05*sin(t*.23))),turnX(lean)),belly=1+.012*breath
 const coat=p.top==='manCoat'
 if(coat&&!sit)put(mesh('manCoat'),chest,root,p.shirt,g,1,g*(walking?1.03+.16*Math.abs(sin(f)):1))
 else put(mesh(coat?'manJacket':p.top),chest,root,p.shirt,g,1,g*belly)
 if(!far&&p.suit){put('manFront',chest,root,p.front,g,1,g*belly);if(p.tie)put('manTie',chest,root,p.tie,g,1,g*belly);put('manLapel',chest,root,p.shirt,g,1,g*belly);put('manSuitButtons',chest,root,p.shoes,g,1,g*belly)}
 else if(!far&&(p.top==='manBlouse'||p.top==='manTorso')&&!p.apron){put(p.top+'Trim',chest,root,p.shirt[7]>4.5&&p.shirt[7]<6?p.shirt:p.collar??=[...p.shirt.slice(0,7),1],g,1,g*belly);if(p.shirt[7]!==5)put(p.top+'Buttons',chest,root,p.eyes,g,1,g*belly)}
 else if(!far&&(p.top==='manJacket'||coat)){const cut=coat&&!sit?'manCoat':'manJacket';put(cut+'Trim',chest,root,p.shirt,g,1,g*(coat&&!sit&&walking?1.03+.16*Math.abs(sin(f)):belly));put(cut+'Buttons',chest,root,p.shoes,g,1,g*(coat&&!sit&&walking?1.03+.16*Math.abs(sin(f)):belly))}
 if(p.long&&(p.top==='manTorso'||p.top==='manBlouse')&&!sit){const w=p.top==='manBlouse'?g*.92:g;put(mesh('manPelvis'),chest,root,p.legs,w,1,w*belly);if(!far){put('manBelt',chest,root,p.shoes,w,1,w*belly);put('manBuckle',chest,root,p.buckle??=s(0xb9b4a6,55,.3,.6,0),w,1,w*belly)}}
 if(p.skirt&&!sit)put(mesh('manSkirt'),times(pelvis,turnX(walking?.05*sin(2*f):0)),root,p.skirt,g,p.child?.82:1,g*(walking?1.08+.38*Math.abs(sin(f)):1.03))
 if(p.apron&&!sit)put(mesh('manApron'),chest,root,p.apron,g*1.03,.9,g*1.06)
 for(const [i,l] of legs.entries()){
  const e=i?1:-1,joint=at(pelvis,root,[e*.088*Math.min(g,1.05),-.01,0]),T=times(times(pelvis,turnZ(e*l.out)),turnX(-l.h)),knee=at(T,joint,[0,-thighL,0]),S=times(T,turnX(l.k)),ankle=at(S,knee,[0,-shinL,0]),F=times(times(B,turnY(e*.12)),turnX(l.toe))
  const covered=sit&&(p.skirt||coat)
  if(p.long||sit||pose.crouch||!far)put(mesh('manThigh'),T,joint,covered?p.skirt||p.shirt:p.legs,p.long||covered?g*(covered?1.12:1):.86,1)
  put(mesh(p.long?'manShin':'manCalf'),S,knee,p.legs,p.long?Math.sqrt(g):1,1)
  put(mesh(p.pump?'manPump':'manShoe'),F,ankle,p.shoes)
 }
 const shoulders=p.top==='manBlouse'?.432:.452,wide=(coat||p.top==='manJacket'?.192:.178)*(p.kind==='man'||p.kind==='boy'?1:.88)*Math.sqrt(g)
 let grip=null
 // What the hands are doing. Places are metres in front of the figure (desk) or units of the chest.
 const loc=(x,y,z)=>at(B,[X,Y,Z],[x/k,y/k,z/k]),desk=(pose.desk??.785)+.022,near=pose.near??.37,beat=(t*.115+p.seed*7)%1,bite=act==='eat'?clamp(1-Math.abs(((t*.17+p.seed*5)%1)-.8)*7,0,1):act==='drink'?clamp((.16-Math.abs(beat-.5))*14,0,1):0,ease=bite*bite*(3-2*bite)
 const flat=(x,z,e)=>({at:loc(x,desk+.014,z),fingers:[-e*.28,-.06,1],hint:[e*.55,-1,-.35]}),lips=(e)=>at(chest,root,[e*.045,.6,.19]),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t)
 const prop=(name,o,w,h,d,c)=>(m,q)=>{const c0=by(m,o);emit(name,[m[0].map(v=>v*w),m[1].map(v=>v*h),m[2].map(v=>v*d)],q.map((v,j)=>v+c0[j]*k),c)}
 const reach=(act,i,e)=>{
  if(pose.wave===i)return {at:at(chest,root,[e*.19,.2+.045*sin(t*2.3)+.02*sin(t*5.1),.3+.03*sin(t*1.7)]),fingers:[-e*.3,.45,1],thumb:[-e*.35,.9,-.35],hint:[e*.4,-1,-.4],free:true}
  // At a laid table the idle hand lies next to the tray, the other one holds the spoon over the plate.
  if(act==='beside')return flat(e*(.235+.02*((p.seed*13+i*.4)%1)),near-.1+.09*((p.seed*29+i*.5)%1),e)
  if(act==='eat')return i?{at:mix(loc(.1,desk+.13,near-.1),lips(1),ease),fingers:[-.55,-.5+.7*ease,.75-.6*ease],thumb:[-.4,.8,.2],hint:[.7,-1,-.2],item:prop('box',[0,-.11,.055],.006,.012,.17,metal)}:flat(-.235,near-.08,-1)
  if(act==='drink')return i?{at:mix(loc(.15,desk+.09,near-.05),lips(1),ease),fingers:[-.8,0,.6],thumb:[0,1,0],hint:[.6,-1,-.2],item:prop('mug',[-.02,-.1,.015],.085,.085,.085,white)}:flat(-.235,near-.06,-1)
  if(act==='write')return i?{at:loc(.12+.05*(beat*2%1)+.006*sin(t*9),desk+.018,near-.03+.008*sin(t*7)),fingers:[-.45,-.25,.9],thumb:[-.6,.7,.1],hint:[.75,-.8,-.2],item:prop('pipe',[-.015,-.11,.03],.008,.15,.008,p.red)}:flat(-.11,near+.02,-1)
  if(act==='read')return {at:loc(e*.145,desk+.03,near+.02),fingers:[-e*.35,.12,1],thumb:[-e*.7,.75,0],hint:[e*.7,-1,-.2],item:i?(m,q)=>{for(const s0 of [-1,1]){const M=times(B,times(turnX(.16),turnZ(s0*.13))),c=loc(s0*.074,desk+.028,near+.1);emit('box',[M[0].map(v=>v*.148),M[1].map(v=>v*.016),M[2].map(v=>v*.21)],c,page);const d=loc(s0*.076,desk+.018,near+.1);emit('box',[M[0].map(v=>v*.158),M[1].map(v=>v*.012),M[2].map(v=>v*.222)],d,p.tieBook??=fig(0x6b2f2a+Math.floor(p.seed*3)*0x001a18,.6,0))}}:null}
  if(act==='chin')return i?{at:at(chest,root,[.055,.5,.15]),fingers:[-.25,1,.05],thumb:[-.5,0,-.8],hint:[.35,-1,.5],free:true}:flat(-.09,near+.01,-1)
  if(act==='rest')return flat(e*(.12+.05*((p.seed*13+i*.4)%1)),near-.03+.06*((p.seed*29+i*.5)%1),e)
  if(act==='lap')return {at:at(B,root,[e*.095,.095,.2+.06*((p.seed*17+i*.37)%1)]),fingers:[-e*.15,-.12,1],hint:[e*.6,-.7,-.5]}
  if(act==='clasp')return {at:at(B,root,[e*.055,.1+.02*i,.19]),fingers:[-e*.9,-.25,.6],thumb:[0,.5,1],hint:[e*.6,-.7,-.4]}
  if(act==='fold')return {at:at(chest,root,[-e*.055,.235+.035*i,.185+.028*i]),fingers:[-e*1,.12,-.12],thumb:[0,1,.1],hint:[e*.55,-1,.25],free:true}
  if(act==='hip')return i===(p.seed*41%1<.5?1:0)?{at:at(chest,root,[e*.215*Math.sqrt(g),.05,.045]),fingers:[-e*.45,-.55,.75],thumb:[0,.4,-1],hint:[e*1,-.1,-.45],free:true}:null
  if(act==='back')return {at:at(chest,root,[e*.05,.01+.03*i,-.19]),fingers:[-e*.8,-.5,-.1],thumb:[0,.4,-1],hint:[e*.8,-.3,-.7],free:true}
  if(act==='pocket')return {at:at(chest,root,[e*.2*Math.sqrt(g),-.055,.05]),fingers:[-e*.1,-1,.25],thumb:[0,.2,1],hint:[e*.45,-.2,-1],free:true}
  if(act==='board')return i?{at:loc(.2+.05*sin(t*.5),1.5*k+.05*sin(t*1.9),.46),fingers:[-.1,.5,1],thumb:[-.3,.8,0],hint:[.7,-1,0],item:prop('pipe',[0,-.13,.03],.011,.05,.011,white)}:null
  if(act==='work')return {at:at(chest,root,[e*.1+.03*sin(t*1.3+i*2),.2+.035*sin(t*1.7+i),.36]),fingers:[-e*.45,.1,1],thumb:[-e*.3,.9,0],hint:[e*.5,-1,-.2],free:true}
  return null
 }
 for(const i of [0,1]){
  const e=i?1:-1,q=f+(i?0:PI)+PI,load=p.bag&&i===0
  let a=walking?(load?.12:.42*(A/.43))*sin(q):.04*sin(t*.31+i),b=walking?.28+.18*Math.max(0,sin(q)):.16+.05*sin(t*.19+i*2),o=.1
  if(sit){a=.62;b=1.05+.1*sin(t*.17+i*3);o=.06}else if(pose.crouch){a=.9+.2*sin(t*1.3+i*2);b=.5+.3*sin(t*1.7+i);o=.15}
  if(pose.wave===i){a=1.0+.25*sin(t*.9);b=1.5+.35*sin(t*2.1)}
  if(pose.push){a=.75;b=.62;o=.02}
  const joint=at(chest,root,[e*wide,shoulders,-.008]);let U=times(times(chest,turnZ(e*o)),turnX(-a)),elbow=at(U,joint,[0,-.285,0]),E=times(U,times(turnX(-b),turnZ(-e*(sit?.35:.06)))),wrist=at(E,elbow,[0,-.245,0]),hand=E
  const goal=!walking&&!pose.push&&act?reach(act,i,e):null
  if(goal){
   // Two bones between shoulder and wrist; the elbow falls towards the hint.
   const la=.285*k,lb=.245*k,v=[0,1,2].map(j=>goal.at[j]-joint[j]),len=Math.hypot(...v),D=clamp(len,.14*k,.522*k),q=v.map(w=>w/len),a=(la*la-lb*lb+D*D)/(2*D),h=Math.sqrt(Math.max(0,la*la-a*a)),hint=by(chest,goal.hint),s0=hint[0]*q[0]+hint[1]*q[1]+hint[2]*q[2],side=norm(hint.map((w,j)=>w-q[j]*s0))
   elbow=joint.map((w,j)=>w+q[j]*a+side[j]*h);wrist=joint.map((w,j)=>w+q[j]*D)
   U=limb(joint,elbow,by(chest,[0,.35,1]));E=limb(elbow,wrist,by(chest,[0,1,.35]))
   hand=basis(by(goal.free?chest:B,goal.fingers),by(goal.free?chest:B,goal.thumb??[-e,0,0]))
  }
  put(mesh('manUpper'),U,joint,sleeve,Math.sqrt(g)*(p.top==='manJacket'||coat?1.12:.98),1)
  put(mesh(p.sleeve?'manBare':'manFore'),E,elbow,p.sleeve?p.skin:sleeve,p.top==='manJacket'||coat?1.12:1,1)
  put(mesh('manHand'),hand,wrist,p.skin,.94,.94,.94)
  if(goal?.item&&!far)goal.item(hand,wrist)
  if(load&&!sit&&!pose.push)grip=at(E,wrist,[0,-.09,.01])
 }
 if(grip)put(p.bag,times(B,turnX(walking?.1*sin(f):0)),grip,p.bagSkin,p.child?.85:1)
 const neck=at(chest,root,[0,p.top==='manBlouse'?.487:.503,-.004]),head=times(times(times(B,turnY(pose.look||0)),turnX((pose.nod||0)+(act==='write'||act==='read'?.42+.06*sin(t*.4):act==='eat'?.2+.12*bite:0)+(p.bend||0)*.4+(sit?.08:0))),turnZ(.02*sin(t*.41))),big=p.child?1.2:1.05
 put(mesh('manHead'),head,neck,p.face,big*(p.broad||1),big,big);put(mesh(p.style),head,neck,p.hair,big*(p.broad||1),big,big)
 if(!far){put('manEyes',head,neck,p.eyes,big*(p.broad||1),big,big);put('manIris',head,neck,p.iris,big*(p.broad||1),big,big);put('manBrow',head,neck,p.brow,big*(p.broad||1),big,big);put('manMouth',head,neck,p.mouth,big*(p.broad||1),big,big)}
 if(p.plaits&&!far){put('manPlaits',times(B,turnX(lean*.6)),neck,p.plait??=[...p.hair.slice(0,7),7],big);put('manBows',times(B,turnX(lean*.6)),neck,p.bows,big)}
 if(p.bun)put('manHairBun',head,neck,p.hair,big*(p.broad||1),big,big);if(p.hat)put(mesh(p.hat),head,neck,p.hatCloth,big*(p.broad||1),big,big)
 if(p.scarf&&!far)put('manScarfTie',chest,at(chest,root,[0,.47,.075]),p.red)
}

/** Crawl along yaw at the surface y: roll, arm cycle, flutter kick, bathing cap, a little spray. */
export function swimmer(emit,p,[X,Y,Z],yaw,{time=0,pace=1}={},far=false){
 const mesh=n=>far?n+'Far':n,k=p.size,w=time*3.1*pace+p.seed*40,c=cos(yaw),q=sin(yaw)
 // Head end points along the way, the chest looks down.
 const body=times([[c,0,-q],[q,0,c],[0,-1,0]],turnY(.42*sin(w))),put=(name,m,at,mat,W=1,H=1,D=W)=>emit(name,[m[0].map(v=>v*W*k),m[1].map(v=>v*H*k),m[2].map(v=>v*D*k)],at,mat)
 const at=(m,o,v)=>{const r=by(m,v);return [o[0]+r[0]*k,o[1]+r[1]*k,o[2]+r[2]*k]},root=[X-q*.3,Y-.05+.012*sin(w*2),Z-c*.3]
 put(mesh('manTorso'),body,root,p.suitWet,.9,1)
 for(const i of [0,1]){
  const e=i?1:-1,kick=.06+.13*sin(w*3+i*PI),T=times(body,turnX(kick)),joint=at(body,root,[e*.085,0,0]),knee=at(T,joint,[0,-.43,0]),S=times(T,turnX(.1+.12*sin(w*3+i*PI-.8)))
  put(mesh('manThigh'),T,joint,p.skin,.86,1);put(mesh('manCalf'),S,knee,p.skin)
  const a=(w+i*PI)%TAU,up=Math.max(0,sin(a)),U=times(times(body,turnZ(e*(.12+.25*up))),turnX(a)),shoulder=at(body,root,[e*.18,.44,0]),elbow=at(U,shoulder,[0,-.285,0]),E=times(U,turnX(1.15*up)),wrist=at(E,elbow,[0,-.245,0])
  put(mesh('manUpper'),U,shoulder,p.skin,.92,1);put(mesh('manBare'),E,elbow,p.skin);put(mesh('manHand'),E,wrist,p.skin,.94)
  if(!far)for(let j=0;j<3;j++){const u=.5+.5*sin(w*3+j*2.1+i);emit('globe',[[.05*u,0,0],[0,.03*u,0],[0,0,.05*u]],[X-q*1.12+c*(.12*e+.06*sin(j*9+w)),Y+.05*u,Z-c*1.12-q*(.12*e+.06*sin(j*9+w))],p.spray)}
 }
 const neck=at(body,root,[0,.5,.01]),head=times(body,times(turnX(-.45),turnY(.75*Math.max(0,sin(w)))))
 put(mesh('manHead'),head,neck,p.face,1.05);if(!far)put('manEyes',head,neck,p.eyes,1.05)
 emit('globe',[head[0].map(v=>v*.196*k),head[1].map(v=>v*.215*k),head[2].map(v=>v*.222*k)],at(head,neck,[0,.212,-.004]),p.cap)
 if(p.trunks)emit('globe',[body[0].map(v=>v*.35*k),body[1].map(v=>v*.27*k),body[2].map(v=>v*.255*k)],at(body,root,[0,-.03,-.004]),p.trunks)
}
