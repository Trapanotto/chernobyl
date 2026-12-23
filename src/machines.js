// Interior of the turbine hall at +12 m. Forms and layout follow the plant's own
// photographs: the Unit 1 hall in operation (TG-2) and the 2018 panorama.
import {Batch,surface as s,tint,lit} from './geometry.js'
import {PI,TAU,rng,sin,cos,rot,sub,add,mul,cross,norm} from './math.js'
import {west,east,front,back,deck} from './survey.js'
export const sets=Array.from({length:8},(_,i)=>west+58+i*(east-west-116)/7)
export const mid=(front+back)/2
/** Wells in the deck between the machines and the aisles, relative to each set. */
export const wells=[[5,15,9.9,13.1],[-17,-9,-13.1,-9.9]]
const H=PI/2,along=rot(0,0,H),flip=rot(PI)

/** Curved parts that boxes and cylinders cannot form. */
export function machineMeshes(shapes){
 const patch=(name,rows)=>{
  // rows[i][j] = [position, normal, tangent, u, v]. Faces turn towards their normals.
  const out=shapes[name]??=[]
  for(let i=1;i<rows.length;i++)for(let j=1;j<rows[0].length;j++){
   const q=[rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]]
   for(const t of [[0,1,2],[0,2,3]]){
    const [a,b,c]=t.map(k=>q[k]),n=cross(sub(b[0],a[0]),sub(c[0],a[0]))
    if(Math.hypot(...n)<1e-9)continue
    const d=n[0]*a[1][0]+n[1]*a[1][1]+n[2]*a[1][2]
    for(const v of d<0?[a,c,b]:[a,b,c])out.push(...v[0],...v[1],...v[2],v[3],v[4])
   }
  }
 }
 const grid=(n,m,f)=>Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>f(i/n,j/m)))
 // Half cylinder, and half cone that leads to a smaller diameter. Radius 1, length 1.
 for(const [name,end] of [['vault',1],['taper',.76]]){
  const slope=norm([1-end,1,0])
  patch(name,grid(1,40,(u,v)=>{const a=v*PI,r=1+(end-1)*u,c=cos(a),k=sin(a);return [[u-.5,k*r,c*r],[slope[0],k*slope[1],c*slope[1]],[1,0,0],u,v]}))
  for(const f of [-1,1])patch(name,grid(1,40,(u,v)=>{const a=v*PI,r=u*(f<0?1:end);return [[f*.5,sin(a)*r,cos(a)*r],[f,0,0],[0,0,1],cos(a)*u*.5+.5,sin(a)*u]}))
 }
 // Pipe bend, from +x to +y around the corner at the origin. Pipe radius 1, bend radius 3.
 patch('bend',grid(9,14,(u,v)=>{
  const t=u*H,a=v*TAU,e=[sin(t),-cos(t),0],n=[e[0]*cos(a),e[1]*cos(a),sin(a)]
  return [[-3+3*e[0]+n[0],3+3*e[1]+n[1],n[2]],n,[cos(t),sin(t),0],u,v]
 }))
 patch('wheel',grid(20,6,(u,v)=>{
  const t=u*TAU,a=v*TAU,n=[sin(t)*cos(a),sin(a),cos(t)*cos(a)]
  return [[sin(t)*.93+n[0]*.07,n[1]*.07,cos(t)*.93+n[2]*.07],n,[cos(t),0,-sin(t)],u,v]
 }))
 // Hexagon nut with a stud end. Unit height and width.
 for(const [r,l,h] of [[.5,-.5,.2],[.27,.2,.5]]){
  patch('nut',Array.from({length:6},(_,k)=>k).flatMap(()=>[]).concat(grid(1,1,(u,v)=>{const a=v*1e-6;return [[0,h,a],[0,1,0],[1,0,0],u,v]})))
  for(let k=0;k<6;k++){
   const at=j=>[sin(j*TAU/6)*r,cos(j*TAU/6)*r],m=(k+.5)*TAU/6,n=[sin(m),0,cos(m)]
   patch('nut',grid(1,1,(u,v)=>{const p=at(k+v);return [[p[0],l+(h-l)*u,p[1]],n,[cos(m),0,-sin(m)],u,v]}))
   patch('nut',grid(1,1,(u,v)=>{const p=at(k+v);return [[p[0]*u,h,p[1]*u],[0,1,0],[1,0,0],u,v]}))
  }
 }
}

export function buildMachines(era){
 const b=new Batch(),B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),G=b.group.bind(b),S=b.sign.bind(b),W=b.wire.bind(b)
 const M=(mesh,x,y,z,w,h,d,m,r)=>b.shape(mesh,x,y,z,w,h,d,m,r)
 const late=era===2,rnd=rng(50065),range=(a,c)=>a+(c-a)*rnd(),blocks=[]
 const block=(x,z,w,d)=>blocks.push([x,z,w,d])
 const hood=s(late?0xaeb09f:0xc3c8ba,3,.42,.12,.3),hoodDark=tint(hood,.86),skirt=s(0x3a4142,2,.55,.45,.4),steel=s(0xa9afae,3,.36,.72,.3)
 const bolt=s(0x5d6362,2,.38,.8,1),green=s(late?0x71897a:0x86a593,3,.45,.12,.35),blue=s(0x2f6f9c,3,.42,.14,.4),black=s(0x202627,2,.6,.3,.5)
 const cream=s(late?0xc2b897:0xd2cab0,late?7:3,.74,.02,.13),joint=s(0x8b8571,3,.85,0,.4),column=s(late?0xaaa183:0xc4bd9f,3,.6,.15,.25)
 const girder=s(late?0xb18d1c:0xcda11f,late?4:3,.5,.2,.3),handrail=s(0xa5282a,3,.36,.1,.5),post=s(0x3f8fbd,3,.42,.15,.5)
 const clad=s(0xc9ccc6,3,.34,.72,.22),truss=s(late?0x82765c:0xaaa58f,late?4:3,.62,.3,.4),plate=s(0x70787a,2,.46,.62,.8),grate=s(0x33393a,2,.6,.55,2.2)
 const cabinet=s(late?0x9aa294:0xb4bdac,3,.48,.15,.4),desk=s(0x6b4a30,3,.5,.02,.5),wallGlass=s(0xd8e4ea,47,.3,.05,1),dialFace=s(0xefece0,3,.3,0,1)
 const lampOn=lit(0xffe9c4,420),red=s(0x9a2c22,3,.5,.12,.4),concrete=s(0x8b8a82,1,.8,.05,.2)
 /** Pipeline through points with proper bends. */
 function run(points,r,m,flanges=0){
  for(let i=1;i<points.length;i++){
   let p=points[i-1],q=points[i];const d=norm(sub(q,p))
   if(i>1)p=add(p,mul(d,3*r));if(i<points.length-1)q=sub(q,mul(d,3*r))
   L(p,q,2*r,m,0,r>.13?'tube':'pipe')
   if(i<points.length-1){
    const n=norm(sub(points[i+1],points[i]))
    M('bend',...points[i],r,r,r,m,[d,n,cross(d,n)])
   }
   const length=Math.hypot(...sub(q,p))
   for(let k=1;k<=flanges;k++){const at=add(p,mul(d,length*k/(flanges+1)));L(sub(at,mul(d,.05)),add(at,mul(d,.05)),r*2.9,bolt,0,'tube')}
  }
 }
 /** Guard rail with a red handrail and blue posts. */
 function rail(x0,z0,x1,z1,y=0){
  const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/1.4)),P=(t,h)=>[x0+(x1-x0)*t,y+h,z0+(z1-z0)*t]
  for(let i=0;i<=n;i++){C(...P(i/n,.54),.021,1.08,post);C(...P(i/n,.012),.06,.024,post)}
  L(P(0,1.09),P(1,1.09),.058,handrail);for(const h of [.42,.76])L(P(0,h),P(1,h),.026,post)
  L(P(0,.07),P(1,.07),.12,post,.008)
 }
 /** Cover plate on a curved casing, with its bolts. */
 function cover(x,y,z,n,r,m,count=12){
  const X=[1,0,0],Z=cross(X,n),axes=[X,n,Z],on=(u,w,h)=>add(add([x,y,z],mul(X,u)),add(mul(Z,w),mul(n,h)))
  M('tube',...on(0,0,-.02),2*r*1.16,.12,2*r*1.16,tint(m,.8),axes);M('tube',...on(0,0,.075),2*r,.07,2*r,m,axes)
  for(let i=0;i<count;i++){const a=i*TAU/count;M('nut',...on(sin(a)*r*.86,cos(a)*r*.86,.13),.062,.07,.062,bolt,axes)}
  return on
 }
 function gauge(x,y,z,r=.075,turn=rot()){G(x,y,z,turn,()=>{C(0,0,0,r,.05,black,rot(0,H),'tube');C(0,0,.027,r*.86,.006,dialFace,rot(0,H),'tube');B(r*.2,r*.14,.032,r*.75,.007,.003,black,rot(0,0,.6))})}
 function valve(x,y,z,r,m=red){
  C(x,y,z,r*1.2,r*2.5,green);C(x,y+r*1.7,z,r*1.5,r*.3,bolt);C(x,y+r*3,z,r*.2,r*3,steel)
  M('wheel',x,y+r*4.3,z,r*1.6,r*1.6,r*1.6,m);for(let i=0;i<3;i++)B(x,y+r*4.3,z,r*3,r*.12,r*.12,m,rot(i*PI/3))
 }
 /** Low pressure casing: welded hood on a bolted flange over a gusseted base. */
 function lowPressure(cx,first,n){
  const len=7.1,R=3.12,y=1.27
  B(cx,.46,0,len,.92,5.9,skirt)
  B(cx,.03,0,len+.5,.06,7.7,plate)
  for(const f of [-1,1]){
   B(cx,1.02,f*3.2,len+.14,.15,.62,hoodDark);B(cx,1.185,f*3.2,len+.14,.15,.62,hood)
   for(let i=0;i<22;i++)M('nut',cx-len/2+.17+i*(len-.34)/21,1.33,f*3.35,.11,.17,.11,bolt)
   for(let i=0;i<9;i++)B(cx-len/2+.2+i*(len-.4)/8,.48,f*3.17,.05,.98,.62,skirt,rot(0,f*.24))
   for(let i=0;i<8;i++)B(cx-len/2+.6+i*(len-1.2)/7,1.45,f*3.19,.045,.4,.3,hoodDark,rot(0,-f*.3))
  }
  B(cx,1.1,0,len,.34,5.9,hoodDark)
  M('vault',cx,y,0,len-1.1,R,R,hood)
  M('taper',cx+len/2-.275,y,0,.55,R,R,hood);M('taper',cx-len/2+.275,y,0,.55,R,R,hood,flip)
  for(const x of [-len/2+.56,-1.02,1.02,len/2-.56])M('vault',cx+x,y,0,.05,R+.022,R+.022,hoodDark)
  for(const f of [-1,1]){
   for(const x of [-2,0,2]){
    const a=.34,q=[0,sin(a),f*cos(a)],on=cover(cx+x,y+q[1]*R,q[2]*R,q,.37,hoodDark)
    L(on(-.1,0,.17),on(.1,0,.17),.028,steel);for(const k of [-.1,.1])L(on(k,0,.1),on(k,0,.17),.024,steel)
   }
   for(const x of [-2.4,-.8,.8,2.4]){
    const a=.92,q=[0,sin(a),f*cos(a)],X=[1,0,0],axes=[X,q,cross(X,q)],p=[cx+x,y+q[1]*(R+.01),q[2]*(R+.01)]
    M('tube',...p,.3,.07,.3,black,axes);M('wheel',...add(p,mul(q,.05)),.15,.15,.15,steel,axes)
   }
   // Lifting eyes on the crown.
   for(const x of [-2.5,2.5])G(cx+x,y+R,f*.32,rot(0,f*.1),()=>{B(0,.05,0,.34,.12,.07,hoodDark);M('wheel',0,.22,0,.14,.14,.14,steel,rot(0,H))})
   if(first){
    const a=.62,q=[0,sin(a),f*cos(a)],X=[f,0,0]
    S(cx,y+q[1]*(R+.045),q[2]*(R+.045),1.75,.875,135+n,[X,cross(q,X),q])
   }
  }
 }
 function pedestal(x,w=1.05){
  B(x,.7,0,w,1.4,3.1,hoodDark);B(x,1.44,0,w+.12,.12,3.24,hood);M('pillow',x,1.78,0,w*.92,.7,2.2,hood)
  for(const f of [-1,1]){
   for(let i=0;i<5;i++)M('nut',x-w*.4+i*w*.2,1.54,f*1.5,.09,.12,.09,bolt)
   gauge(x-.2,1.05,f*1.58,.09,f<0?flip:rot());gauge(x+.18,1.05,f*1.58,.09,f<0?flip:rot())
   run([[x+.3,.02,f*2],[x+.3,.6,f*2],[x+.3,.6,f*1.3]],.05,steel)
  }
 }
 function machine(gx,i){
  const number=8-i,wreck=era>0&&i===0
  G(gx,deck,mid,rot(),()=>{
   B(0,.02,0,59,.04,9.4,plate)
   for(const f of [-1,1])B(0,.05,f*4.72,59,.1,.1,s(0xc49b24,4,.55,.3,.5))
   const low=[-24.4,-16.7,2.6,10.3]
   low.forEach((x,k)=>{if(!(wreck&&k===3))lowPressure(x,k===0||k===3,number)})
   for(const x of [-28.6,-20.55,-12.45,-1.6,6.45,14.5])pedestal(x)
   // High pressure cylinder in its insulated jacket.
   const hx=-7.1
   B(hx,.55,0,8.6,1.1,3.3,skirt);M('vault',hx,1.42,0,7.3,1.86,1.86,clad);M('vault',hx,1.42,0,7.3,1.86,1.86,clad,rot(0,PI))
   for(const f of [-1,1]){
    M('taper',hx+f*4,1.42,0,.7,1.86,1.86,clad,f>0?rot():flip);M('taper',hx+f*4,1.42,0,.7,1.86,1.86,clad,f>0?rot(0,PI):rot(PI,PI))
    B(hx,1.34,f*1.98,7.7,.17,.44,steel);B(hx,1.53,f*1.98,7.7,.17,.44,steel)
    for(let k=0;k<17;k++)M('nut',hx-3.6+k*.45,1.72,f*2.03,.17,.26,.17,bolt)
    for(const x of [-2.4,-.8,.8,2.4])M('vault',hx+x,1.42,0,.05,1.885,1.885,steel)
    // Main steam lines with stop valves, bonnets and servo motors.
    for(const x of [-2.6,2.6]){
     run([[hx+x,-.1,f*4.05],[hx+x,2.35,f*4.05],[hx+x,2.35,f*1.2]],.3,clad,1)
     C(hx+x,.75,f*4.05,.62,1.1,green,undefined,'tube');C(hx+x,1.36,f*4.05,.74,.14,steel,undefined,'tube')
     for(let k=0;k<12;k++)M('nut',hx+x+.64*sin(k*TAU/12),1.48,f*4.05+.64*cos(k*TAU/12),.1,.15,.1,bolt)
     G(hx+x+1.15,0,f*4.1,rot(),()=>{
      C(0,.5,0,.27,1,green);for(let k=0;k<4;k++)C(.2*sin(k*H+.8),1.32,.2*cos(k*H+.8),.025,.7,steel)
      C(0,1.05,0,.33,.08,bolt);C(0,1.86,0,.24,.42,blue);C(0,2.13,0,.27,.07,bolt);C(0,1.3,0,.05,.8,steel);gauge(.3,1.7,.18*f,.08,f<0?flip:rot())
     })
    }
   }
   // Relief and drain lines along the machine.
   for(const f of [-1,1])for(let j=0;j<3;j++){
    const z=f*(3.98+j*.17),y=.16+j*.02
    run([[-27+j,-.05,z],[-27+j,y+.1,z],[13-j*.7,y+.1,z],[13-j*.7,-.05,z]],.045+.012*j,[steel,s(0xa8372b,3,.45,.2,.5),green][j])
   }
   // Generator: ribbed stator frame, bolted end shields and hydrogen coolers.
   const x=20.2
   B(x,.95,0,9.4,1.9,4.1,green);B(x,.12,0,9.9,.24,4.9,skirt)
   M('vault',x,1.88,0,8.4,2.05,2.05,green)
   for(let k=0;k<12;k++){const u=x-4.4+k*.8;M('vault',u,1.88,0,.07,2.13,2.13,green);for(const f of [-1,1])B(u,1.0,f*2.1,.07,1.75,.16,green)}
   for(const f of [-1,1]){
    M('taper',x+f*4.55,1.88,0,.7,2.05,2.05,green,f>0?rot():flip)
    for(let k=0;k<=16;k++){const a=k*PI/16;M('nut',x+f*4.23,1.88+sin(a)*1.95,cos(a)*1.95,.1,.14,.1,bolt,f>0?rot(0,0,-H):rot(0,0,H))}
    B(x,.32,f*2.32,9.8,.08,.5,green);for(let k=0;k<16;k++)M('nut',x-4.6+k*.613,.42,f*2.42,.1,.14,.1,bolt)
    for(const k of [-2.6,2.6])cover(x+k,1.2,f*2.05,[0,0,f],.36,tint(green,.82),10)
    B(x,1.25,f*2.14,1.7,.55,.04,black);S(x,1.25,f*2.165,1.2,.3,135+number,f<0?flip:rot())
    run([[x-3.8,-.1,f*2.75],[x-3.8,.72,f*2.75],[x+3.8,.72,f*2.75],[x+3.8,-.1,f*2.75]],.12,blue,2)
   }
   B(x,4.02,0,6.4,.34,1.15,green);for(const k of [-2.4,-.8,.8,2.4])B(x+k,4.22,0,1.3,.07,.95,tint(green,.8))
   // Exciter with louvred housings.
   B(27.7,.12,0,4.6,.24,3.3,skirt);M('pillow',26.6,1.18,0,2.1,1.95,2.3,cabinet);M('pillow',28.7,.98,0,1.7,1.55,1.9,green)
   for(const f of [-1,1])for(let k=0;k<11;k++)B(26.6,.62+k*.1,f*1.14,1.25,.05,.05,black,rot(0,f*.5))
   C(25.05,1.55,0,.34,1.1,steel,along)
   // The long panelled housing beside the machine, seen in front of TG-2.
   B(-19.8,1.12,6.9,9.4,2.24,1.15,cabinet);B(-19.8,2.27,6.9,9.6,.07,1.3,tint(cabinet,.8));B(-19.8,.06,6.9,9.6,.12,1.3,skirt)
   for(const f of [-1,1])for(let k=0;k<13;k++)B(-24.2+k*.733,1.15,6.9+f*.59,.045,2.05,.05,tint(cabinet,.72))
   block(gx-19.8,mid+6.9,9.6,1.3)
   // Racks with impulse lines, isolating valves and gauges.
   for(let r=0;r<4;r++)G(1.2+r*3.1,0,7,rot(),()=>{
    for(const k of [-1.15,1.15])B(k,.95,0,.06,1.9,.06,black)
    for(const h of [.3,1.05,1.86])B(0,h,0,2.36,.05,.05,black)
    B(0,1.45,-.03,2.1,.62,.03,cabinet)
    for(let k=0;k<9;k++){
     const u=-1+k*.25,h=range(.5,.8)
     L([u,.02,.07],[u,1.4,.07],.02,steel);B(u,h,.09,.05,.09,.06,bolt);C(u,h,.16,.034,.02,k%3?red:blue,rot(0,H))
     if(k%2===0){gauge(u,1.5,.05,.095);L([u,.6,.07],[u+.12,.1,.07],.016,steel)}
    }
   })
   block(gx+5.85,mid+7,11.8,.5)
   // Operator's booth.
   G(-29.5,0,7.3,rot(),()=>{
    B(0,.06,0,3.2,.12,2.6,plate);B(0,2.52,0,3.4,.12,2.8,cream)
    for(const u of [-1.55,0,1.55])for(const w of [-1.25,1.25])B(u,1.3,w,.07,2.4,.07,steel)
    for(const w of [-1.25,1.25])B(0,.55,w,3.1,.95,.05,cream);B(1.55,.55,0,.05,.95,2.5,cream)
    B(.55,.82,0,1.6,.05,.8,desk);B(.55,.45,.1,1.4,.7,.06,desk);B(.9,.93,-.1,.24,.14,.2,black);B(.3,.855,.05,.3,.015,.21,dialFace)
    B(0,2.44,0,1.2,.05,.2,late?black:lit(0xdff0ff,60))
   })
   block(gx-29.5,mid+7.3,3.3,2.7)
   // Oil unit with pumps, coolers and valves on the other side.
   G(8,0,-7.2,rot(),()=>{
    B(0,.12,0,9,.24,2,skirt)
    for(let k=0;k<3;k++)G(-3.2+k*3.2,0,0,rot(),()=>{
     C(-.5,.72,0,.36,1.05,blue,along);for(let j=0;j<9;j++)C(-.95+j*.11,.72,0,.4,.018,blue,along,'tube')
     B(-.5,.32,0,.9,.18,.6,skirt);C(.35,.72,0,.3,.42,green,along);C(.35,.72,0,.4,.08,bolt,along,'tube')
     run([[.35,.72,0],[.35,1.7,0],[.35,1.7,-.62],[.35,-.1,-.62]],.1,green,1);valve(.95,.55,-.35,.12)
     for(let j=0;j<6;j++)M('nut',.35+.33*sin(j),.72+.33*cos(j),.0,.06,.12,.06,bolt,along)
     gauge(.35,1.25,.13,.08)
    })
   })
   block(gx+8,mid-7.2,9,2)
   for(const [a,c,l,t] of wells){
    const cx=(a+c)/2,cz=(l+t)/2
    rail(a,l,c,l);rail(a,t,c,t);rail(a,l,a,t);rail(c,l,c,t)
    for(const z of [l,t])B(cx,.05,z,c-a,.11,.09,girder);for(const u of [a,c])B(u,.05,cz,.09,.11,t-l,girder)
    B(cx,-3.75,cz,c-a,.5,t-l,s(0x5a5c58,14,.8,.05,.2))
    for(let k=0;k<2;k++)run([[a+.2,-2.4+k*.9,l+.55+k*.7],[c-1-k,-2.4+k*.9,l+.55+k*.7],[c-1-k,-3.6,l+.55+k*.7]],.34-k*.1,k?blue:clad,2)
    C(a+2.2,-2.7,t-.8,.5,1.7,green,along);C(a+3.4,-2.7,t-.8,.62,.1,bolt,along,'tube');valve(a+5,-2.9,t-.8,.2)
    for(let k=0;k<8;k++)B(a+.3,-3.2+k*.42,t-.12,.44,.035,.035,steel)
    C(cx,-.35,t-.12,.05,c-a,black,along);B(cx,-.7,l+.05,.5,.16,.09,late?black:lit(0xffdca0,80))
    block(gx+cx,mid+cz,c-a+.2,t-l+.2)
   }
   // Lift-off floor plates with frames and rings.
   for(const f of [-1,1])for(let k=0;k<5;k++){
    const u=-24+k*3.4+(f>0?30:0),z=f*15.6
    B(u,.012,z,3.1,.024,2.1,plate);for(const q of [-1,1]){B(u+q*1.6,.014,z,.06,.03,2.26,skirt);B(u,.014,z+q*1.1,3.26,.03,.06,skirt);M('wheel',u+q*1.1,.03,z,.09,.09,.09,bolt)}
   }
  })
  separators(gx);heaters(gx)
  block(gx-.3,mid,58.4,7.6);for(const f of [-1,1])block(gx-6,mid+f*4.1,7.6,1.4)
 }
 /**
  * Moisture separators and reheaters, four per turbine. Tall vessels that stand on the
  * floor below and rise through the deck. Their exact position is an assumption.
  */
 function separators(gx){
  for(const [x,w] of [[-4.6,-10.7],[2.4,-10.7],[-19.5,10.2],[-12.5,10.2]]){
   const f=Math.sign(w),body=late?s(0x9a9c93,3,.5,.3,.4):s(0xb9bdb6,3,.4,.34,.4)
   G(gx+x,deck,mid+w,rot(),()=>{
    C(0,2.9,0,2.02,5.8,body,undefined,'drum');M('globe',0,5.8,0,4.04,2.1,4.04,body)
    for(const y of [.55,2.05,3.55,5.05])C(0,y,0,2.05,.09,steel,undefined,'drum')
    C(0,5.72,0,2.14,.2,hoodDark,undefined,'drum');for(let k=0;k<36;k++){const a=k*TAU/36;M('nut',2.09*sin(a),5.86,2.09*cos(a),.12,.2,.12,bolt)}
    // Insulation is held by vertical lap seams.
    for(let k=0;k<12;k++){const a=k*TAU/12+.2;B(2.03*sin(a),2.8,2.03*cos(a),.05,5.4,.02,steel,rot(a))}
    cover(0,1.35,-f*2.02,[0,0,-f],.42,hoodDark,14);cover(1.45,4.3,-f*1.43,[.71,0,-.71*f],.27,hoodDark,10)
    gauge(-.6,1.75,-f*2.02,.1,f>0?flip:rot());gauge(-.32,1.75,-f*2.02,.1,f>0?flip:rot())
    // Collar with a rail where the vessel passes through the deck.
    C(0,.09,0,2.42,.18,girder,undefined,'drum')
    // Ladder and service ring.
    for(const k of [-.22,.22])L([2.2,0,k],[2.2,6.9,k],.045,handrail);for(let y=.3;y<6.8;y+=.3)L([2.2,y,-.22],[2.2,y,.22],.026,post)
    for(let k=0;k<18;k++){const a=k*TAU/18,b=(k+1)*TAU/18,at=(a,y,r)=>[r*sin(a),y,r*cos(a)]
     B(2.55*sin((a+b)/2),4.72,2.55*cos((a+b)/2),.94,.05,.9,grate,rot((a+b)/2));L(at(a,4.72,2.96),at(a,5.8,2.96),.036,post);for(const y of [5.24,5.8])L(at(a,y,2.96),at(b,y,2.96),.036,handrail)
     if(k%3===0)L(at(a,4.68,2.9),at(a,3.8,2.04),.07,girder)}
    // Steam to the low-pressure cylinders and back down to the drains.
    run([[0,6.6,0],[0,7.75,0],[0,7.75,-f*7.3],[0,4.1,-f*8.7]],.5,clad,3)
    run([[-1.5,5.6,f*1.2],[-1.5,6.5,f*2.6],[-1.5,-.4,f*2.6]],.21,clad,3);valve(-1.5,1.2,f*2.6,.2)
    run([[1.4,1,f*1.7],[1.4,1,f*2.7],[1.4,-.4,f*2.7]],.14,s(0xa8372b,3,.45,.2,.5),1)
   })
   block(gx+x,mid+w,4.7,5.2)
  }
 }
 /** Feed-water heaters in a row, and pump groups on the window side. Positions assumed. */
 function heaters(gx){
  for(let k=0;k<4;k++)G(gx+7+k*4.6,deck,mid-15.7,rot(),()=>{
   const m=k%2?clad:hood
   C(0,.12,0,1.1,.24,girder,undefined,'drum');C(0,2.35,0,.88,4.3,m,undefined,'drum');M('globe',0,4.5,0,1.76,1.1,1.76,m)
   C(0,3.7,0,1.02,.2,hoodDark,undefined,'drum');for(let n=0;n<22;n++){const a=n*TAU/22;M('nut',.97*sin(a),3.84,.97*cos(a),.09,.16,.09,bolt)}
   for(const y of [.9,1.9,2.9])C(0,y,0,.895,.05,steel,undefined,'drum')
   run([[.75,1.1,0],[2.3,1.1,0],[2.3,4.9,0],[3.7,4.9,0],[3.7,3.2,0]],.15,k%2?green:clad,1);valve(2.3,2.3,0,.17)
   run([[0,1.5,.7],[0,1.5,1.5],[0,-.4,1.5]],.12,blue,0);gauge(-.3,1.7,-.9,.09,flip);gauge(.05,1.7,-.92,.09,flip)
   C(.62,2.2,-.68,.035,1.5,dialFace);B(.62,2.2,-.68,.1,1.6,.03,black)
  })
  block(gx+14,mid-15.7,17,2.3)
  for(let k=0;k<3;k++)G(gx-22.5+k*5,deck,mid+17,rot(),()=>{
   B(0,.18,0,3.9,.36,1.35,concrete);B(0,.4,0,3.5,.1,1,girder)
   C(-.85,1.02,0,.52,1.5,blue,along,'drum');for(let n=0;n<14;n++)C(-1.5+n*.1,1.02,0,.56,.02,blue,along,'drum');C(-1.68,1.02,0,.44,.2,black,along,'drum');B(-.8,1.6,0,.42,.26,.4,blue)
   C(.25,1.02,0,.1,.6,steel,along);C(.25,1.02,0,.24,.3,s(0xc49b24,4,.5,.3,.4),along,'tube')
   C(1.05,1.02,0,.46,.75,green,along,'drum');C(1.05,1.02,0,.56,.1,bolt,along,'drum');for(let n=0;n<10;n++)M('nut',1.12,1.02+.5*sin(n*TAU/10),.5*cos(n*TAU/10),.08,.16,.08,bolt,along)
   run([[1.05,1.4,0],[1.05,2.9,0],[1.05,2.9,1.7],[1.05,-.4,1.7]],.17,green,1);valve(1.05,1.85,0,.16);gauge(.7,1.55,-.35,.09,flip)
  }),block(gx-22.5+k*5,mid+17,4,1.5)
  // Cable trays on trestles towards the wall cabinets, a fire point and a notice.
  G(gx-17,deck,mid-16.6,rot(),()=>{
   for(let u=-5;u<=5;u+=2.5){for(const w of [-.3,.3])B(u,1.35,w,.06,2.7,.06,column);for(const y of [2,2.6])B(u,y,0,.05,.05,.7,column)}
   for(const y of [2.04,2.64]){B(0,y,0,10.4,.02,.6,grate);for(const w of [-.3,.3])B(0,y+.05,w,10.4,.1,.015,steel);for(let n=0;n<6;n++)C(0,y+.05,-.22+n*.085,.03,10.4,n%3?black:green,along)}
   // The runs drop through the deck at both ends.
   for(const u of [-5.2,5.2]){B(u,1.32,0,.02,2.7,.6,grate);for(const w of [-.3,.3])B(u,1.32,w,.1,2.7,.015,steel);for(let n=0;n<6;n++)C(u+.05*Math.sign(u),1.34,-.22+n*.085,.03,2.64,n%3?black:green);B(u,.03,0,.5,.06,.9,girder)}
  });block(gx-17,mid-16.6,10.9,.8)
  G(gx+24.5,deck,mid-16,rot(),()=>{B(0,1.05,0,1.5,2.1,.12,red);for(const u of [-.45,.05]){C(u,.95,-.18,.1,.62,s(0xb02318,3,.35,.1,.4),undefined,'tube');C(u,1.3,-.18,.045,.12,black)}B(.5,1,-.12,.3,.5,.08,wallGlass);S(0,2.35,-.01,1.2,.5,11,flip);B(0,.3,-.28,1.2,.5,.4,red)});block(gx+24.5,mid-16,1.6,.7)
 }
 sets.forEach(machine)
 /** Laydown areas between the sets, with parts and tools of the running repairs. */
 function laydown(x0,i){
  const z0=mid,crate=s(0x9a7a4c,27,.75,.03,.4),pine=s(0xb08d58,27,.7,.03,.3),shaft=s(0x9aa0a1,2,.24,.88,.6)
  // Turbine rotor on roller stands.
  G(x0,deck,z0-8.5,rot(.02*(i%3-1)),()=>{
   C(0,1.32,0,.33,10.6,shaft,along,'tube')
   for(let k=0;k<12;k++){const u=-3.3+k*.6,r=.62+.075*Math.abs(k-5.5);C(u,1.32,0,r,.17,shaft,along,'drum');C(u,1.32,0,r*.78,.4,bolt,along,'drum')
    for(let n=0;n<30;n++){const a=n*TAU/30;B(u,1.32+sin(a)*(r+.1),cos(a)*(r+.1),.13,.24,.03,shaft,rot(0,-a+H))}}
   for(const u of [-4.7,4.7]){for(const w of [-.7,.7])L([u,.05,w],[u,1.02,w*.4],.14,girder,.14);B(u,.98,0,.5,.12,.9,girder);B(u,.05,0,.6,.1,1.8,girder);for(const w of [-.2,.2])C(u,1.05,w,.09,.36,steel,along)}
   C(5.2,1.32,0,.5,.18,shaft,along,'drum')
  });block(x0,z0-8.5,11,2.2)
  // Upper half of a casing on timbers.
  G(x0+1,deck,z0+1.5,rot(H+.05),()=>{
   M('vault',0,.42,0,3.6,1.75,1.75,i%2?hood:tint(hood,.8));for(const k of [-1.2,0,1.2])M('vault',k,.42,0,.07,1.84,1.84,hoodDark)
   for(const f of [-1,1]){B(0,.45,f*1.85,3.7,.16,.36,hoodDark);for(let k=0;k<10;k++)M('nut',-1.65+k*.366,.58,f*1.87,.12,.14,.12,bolt)}
   for(const k of [-1.3,1.3])B(k,.18,0,.24,.36,4.4,pine);for(const k of [-1,1])M('wheel',k,2.35,0,.2,.2,.2,steel,rot(0,H))
  });block(x0+1,z0+1.5,4.6,4.2)
  // Crates, partly opened, with excelsior and lids leaning on them.
  for(let k=0;k<5;k++){const w=range(1,2.3),h=range(.6,1.3),d=range(.8,1.4),x=x0-7+k*2.9,z=z0+9.5+range(-.6,.6)
   G(x,deck,z,rot(range(-.16,.16)),()=>{B(0,h/2+.1,0,w,h,d,crate)
    for(const f of [-1,1]){for(let y=.16;y<h;y+=.19)B(0,y+.1,f*(d/2+.012),w,.16,.022,tint(pine,range(.75,1)));for(const u of [-.42,0,.42])B(u*w,h/2+.1,f*(d/2+.034),.1,h,.024,pine)}
    for(const u of [-.35,.35])B(u*w,.05,0,.1,.1,d+.1,pine);if(k%2)B(w*.1,h+.12,0,w+.04,.03,d+.05,pine,rot(.09))
   });block(x,z,w+.3,d+.4)}
  // Workbench with vice, tool trolleys and a rack of gas bottles.
  G(x0-6.5,deck,z0-14.6,rot(),()=>{
   B(0,.86,0,3.2,.07,.85,pine);for(const u of [-1.45,0,1.45])for(const w of [-.34,.34])B(u,.42,w,.07,.84,.07,green);B(0,.3,0,3,.04,.7,green)
   B(-1,.99,.2,.16,.2,.34,blue);B(-1,1.05,.36,.2,.1,.08,steel);L([-1.12,.97,.44],[-.88,.97,.44],.022,steel)
   for(let k=0;k<7;k++)B(-.4+k*.26,.905,range(-.2,.2),range(.05,.2),.03,.04,k%2?steel:red,rot(rnd()*3))
   B(.9,.45,0,.8,.26,.5,red);C(.4,.4,.1,.13,.2,blue)
  });block(x0-6.5,z0-14.6,3.3,1)
  for(const [u,w] of [[-1.8,-14.2],[7.5,-11.8]])G(x0+u,deck,z0+w,rot(range(-1,1)),()=>{
   for(const y of [.32,.62,.92])B(0,y,0,.95,.035,.55,red);for(const a of [-.45,.45])for(const c of [-.25,.25]){B(a,.52,c,.035,.82,.035,black);C(a,.06,c,.06,.04,black,rot(0,0,H),'tube')}
   L([-.5,1.02,-.25],[-.5,1.02,.25],.03,steel);for(let k=0;k<6;k++)B(range(-.35,.35),.36+.3*(k%3),range(-.18,.18),.2,.06,.05,k%2?steel:blue,rot(rnd()*3))
  }),block(x0+u,z0+w,1.1,.8)
  G(x0+3.6,deck,z0-15.2,rot(),()=>{
   for(let k=0;k<6;k++){const m=k%3?blue:s(0xd5d8d6,3,.4,.2,.3);C(-.7+k*.28,.72,0,.115,1.4,m,undefined,'tube');M('globe',-.7+k*.28,1.42,0,.23,.24,.23,m);C(-.7+k*.28,1.58,0,.035,.12,steel)}
   for(const y of [.35,1.05])B(0,y,.15,1.9,.05,.03,black);for(const u of [-.95,.95])B(u,.6,0,.05,1.2,.36,black);B(0,.03,0,2,.05,.5,black)
  });block(x0+3.6,z0-15.2,2.1,.6)
  // Hose, cable drum and a barrier chain.
  G(x0+7.4,deck,z0-5.4,rot(.6),()=>{for(const u of [-.42,.42])C(u,.62,0,.62,.05,pine,along,'drum');C(0,.62,0,.38,.8,black,along,'tube')});block(x0+7.4,z0-5.4,1.2,1.4)
  let p=[x0+7.4,deck+.03,z0-4.9];for(let k=1;k<26;k++){const q=[x0+7.4-k*.42,deck+.03,z0-4.9+.7*sin(k*.55)];L(p,q,.036,black);p=q}
  for(const w of [-10.6,-6.4])for(let k=0;k<6;k++){const u=x0-6.4+k*2.56;C(u,deck+.5,z0+w,.025,1,red);C(u,deck+.02,z0+w,.16,.04,black,undefined,'tube');if(k<5)W([u,deck+.95,z0+w],[u+2.56,deck+.95,z0+w],.22,.016,k%2?cream:red,7)}
 }
 for(let i=0;i<7;i++)if(!late)laydown((sets[i]+sets[i+1])/2,i)

 // Walls. Precast panels between built-up columns, crane girder on brackets.
 const length=east-west,cx=(west+east)/2,top=32.1,bays=[];for(let x=west+6;x<east;x+=12)bays.push(x)
 for(const f of [-1,1]){
  const face=f<0?front+.55:back-.55,z=t=>face-f*t
  const sill=f>0?16.5:deck
  B(cx,(sill+top)/2,z(0),length-1.4,top-sill,.11,cream)
  for(let y=f>0?16.5:13.8;y<top;y+=1.8)B(cx,y,z(.052),length-1.4,.035,.02,joint)
  B(cx,deck+.11,z(.06),length-1.4,.22,.04,skirt)
  for(const x of bays){
   const door=f<0&&Math.abs(x-69)<4
   if(!door)G(x,0,z(.52),rot(),()=>{
    B(0,(deck+28.9)/2,-.36,.62,28.9-deck,.045,column);B(0,(deck+28.9)/2,.36,.62,28.9-deck,.045,column);B(0,(deck+28.9)/2,0,.045,28.9-deck,.7,column)
    for(let y=deck+1.8;y<28.9;y+=2.1)B(0,y,0,.6,.03,.68,column)
    B(0,deck+.06,0,.9,.12,1,column);for(const u of [-.36,.36])for(const w of [-.42,.42])M('nut',u,deck+.17,w,.09,.12,.09,bolt)
    B(0,21.55,-f*.75,.5,.9,.9,column);B(0,20.9,-f*.55,.4,.6,.5,column,rot(0,f*.5))
   })
   // Bay furniture.
   if(f>0){
    B(x+6,14.3,z(-.18),11.4,4.1,.05,wallGlass)
    for(let k=0;k<=8;k++)B(x+.6+k*1.35,14.35,z(-.08),k%4?.05:.1,4.1,.12,column)
    for(const y of [12.95,14.2,15.5])B(x+6,y,z(-.08),11.4,.06,.11,column)
    B(x+6,12.55,z(-.02),11.6,.9,.2,cream);B(x+6,13.03,z(.1),11.6,.05,.4,column)
    if(x+12<east)for(const u of [3.4,8.4]){for(let k=0;k<16;k++)M('pillow',x+u-.9+k*.12,12.55,z(.32),.09,.66,.16,hoodDark);C(x+u,12.3,z(.32),.02,2.1,hoodDark,along)}
   }
  }
  // Riveted girder, rail and service walkway.
  const g=z(1.62)
  B(cx,23.2,g,length-3,1.72,.045,girder);for(const y of [22.32,24.08])B(cx,y,g,length-3,.06,.62,girder)
  for(let x=west+3;x<east-2;x+=1.5)for(const k of [-1,1])B(x,23.2,g+k*.16,.03,1.7,.28,girder)
  B(cx,24.19,g,length-3,.14,.09,steel)
  B(cx,24.1,z(.85),length-3,.04,.9,grate);for(let x=west+3;x<east-2;x+=2)C(x,24.66,z(.45),.02,1.1,column)
  for(const y of [24.7,25.2])B(cx,y,z(.45),length-3,.035,.035,column)
 }
 for(const f of [-1,1]){
  const x=f<0?west+.62:east-.62
  B(x,22.4,mid,.1,19.4,back-front-1,cream);for(let y=14;y<32;y+=1.8)B(x-f*.055,y,mid,.02,.035,back-front-1,joint)
  for(let k=0;k<=8;k++)B(x-f*.35,22.3,front+1+k*(back-front-2)/8,.6,19.2,.32,column)
  B(x-f*.5,22.6,mid,.5,.5,back-front-1,column)
 }
 // Pipe gallery on the reactor side, with drops to each machine.
 sets.forEach((gx,i)=>{
  const z0=front+1.15
  ;[[.3,clad],[.24,clad],[.17,s(0xa8372b,3,.45,.2,.5)],[.2,green],[.13,blue],[.26,clad]].forEach(([r,m],j)=>{
   const y=17.75+j*.66,l=gx-31+j*1.25,q=gx+31-j*1.25,z=z0+.62-(j%2)*.38
   run([[l,deck,z],[l,y,z],[q,y,z],[q,deck,z]],r,m,5)
   for(const x of [l,q]){C(x,deck+.05,z,r*1.9,.1,bolt,undefined,'tube');if(j%2)valve(x,deck+1.1,z,r*.9)}
  })
  for(let x=gx-24;x<=gx+24;x+=6){
   B(x,19.4,z0+.98,.09,4.4,.09,column);for(let j=0;j<6;j++)B(x,17.38+j*.66,z0+.3,.1,.07,1.5,column)
  }
  // Switchgear along the wall, broken by gaps for the drops.
  for(let k=0;k<44;k++){
   if(k%11===10)continue
   const x=gx-19.4+k*.88,h=k%11<4?2.2:1.95,m=k%22<11?cabinet:tint(cabinet,.88)
   B(x,deck+h/2,z0+.1,.86,h,.62,m);B(x,deck+h/2+.03,z0+.42,.79,h-.18,.02,tint(m,1.06));B(x+.32,deck+1.05,z0+.45,.03,.16,.04,black)
   if(k%3===0){gauge(x-.18,deck+1.6,z0+.44,.08);gauge(x+.08,deck+1.6,z0+.44,.08)}else for(let j=0;j<4;j++)B(x-.2+j*.1,deck+1.62,z0+.44,.035,.035,.03,j===1&&!late?lit(0x59ff8a,60):red)
   if(k%5===2)for(let j=0;j<6;j++)B(x,deck+.4+j*.06,z0+.44,.5,.025,.02,black)
  }
  B(gx-.5,deck+.05,z0+.1,39.6,.1,.7,skirt)
  B(gx,deck+2.62,z0+.05,40,.05,.5,grate);for(let j=0;j<7;j++)C(gx,deck+2.67+(j%2)*.03,z0-.13+j*.06,.026,40,black,along)
  block(gx-.5,z0+.1,39.6,.7)
  // Service gallery and tanks under the girder on the window side.
  G(gx,19.35,back-1.75,rot(),()=>{
   B(0,0,0,36,.08,1.5,grate);for(const w of [-.72,.72])B(0,-.09,w,36,.22,.07,column)
   for(let u=-18;u<=18;u+=6){L([u,-.1,-.7],[u,-1.5,.95],.09,column,.09)}
   for(let u=-18;u<=18;u+=1.5)C(u,.55,-.72,.02,1.1,column);for(const y of [.56,1.1])B(0,y,-.72,36,.035,.035,column)
   if(i%2)for(const u of [-9,4]){C(u,.85,.12,.52,4,cream,along,'tube');M('globe',u-2,.85,.12,.5,1.04,1.04,cream);M('globe',u+2,.85,.12,.5,1.04,1.04,cream);for(const k of [-1.2,1.2])B(u+k,.2,.12,.12,.35,.8,skirt)}
  })
  // Loose equipment on the window aisle.
  G(gx-22,deck,back-3.1,rot(),()=>{for(let k=0;k<3;k++){B(k*2.3,.75,0,1.7,1.4,1.3,blue);B(k*2.3,1.48,0,1.8,.08,1.4,tint(blue,.8));for(const f of [-.6,.6]){M('wheel',k*2.3+f,1.6,0,.09,.09,.09,steel,rot(0,H));B(k*2.3+f,.75,.67,.05,1.3,.04,tint(blue,.8))}B(k*2.3,.06,0,1.5,.12,1.1,skirt)}})
  block(gx-19.7,back-3.1,6.6,1.5)
  G(gx+14,deck,back-2.6,rot(),()=>{B(0,.86,0,3.4,.07,.8,desk);for(const u of [-1.5,1.5])B(u,.42,0,.08,.84,.7,black);B(.5,.99,0,.3,.2,.24,green);C(-.7,.98,.1,.06,.18,red);for(let k=0;k<5;k++)B(-1.2+k*.17,.91,-.1,.05,.03,.35,steel,rot(.2*k))})
  block(gx+14,back-2.6,3.4,.8)
  for(let k=0;k<4;k++){const u=gx+19+k*.68,w=back-2.7+(k%2)*.5;C(u,deck+.44,w,.29,.88,k===2?red:blue);for(const h of [.3,.58,.87])C(u,deck+h,w,.302,.03,tint(blue,.8))}
  block(gx+20,back-2.45,2.7,1.1)
  // Fire point.
  G(gx+33,deck,back-1.5,rot(),()=>{B(0,1.3,0,1.3,1.1,.1,red);C(-.35,1.05,.16,.085,.5,red);C(.1,1.05,.16,.085,.5,red);C(.42,.3,.2,.16,.34,red)})
 })

 // Roof structure: deep trusses, purlins, bracing and high-bay lamps.
 const step=(back-front-1.6)/12,node=k=>front+.8+k*step
 bays.forEach((x,i)=>{
  if(era===1&&x>-14&&x<16)return
  for(const y of [28.95,31.9])for(const d of [-.075,.075])B(x+d,y,mid,.09,.13,back-front-1.6,truss)
  for(let k=0;k<=12;k++){
   L([x,28.95,node(k)],[x,31.9,node(k)],.1,truss,.1)
   for(const y of [28.95,31.9])B(x,y+(y<30?.12:-.12),node(k),.02,.42,.6,truss)
   if(k<12)L([x,k%2?28.95:31.9,node(k)],[x,k%2?31.9:28.95,node(k+1)],.12,truss,.12)
  }
  if(i%4===0)for(let k=0;k<12;k+=2){L([x,28.95,node(k)],[x+12,28.95,node(k+2)],.08,truss,.08);L([x+12,28.95,node(k)],[x,28.95,node(k+2)],.08,truss,.08)}
  for(const z of [66.5,90.5]){
   C(x,28.5,z,.018,.8,black);C(x,28.16,z,.12,.24,black);M('drum',x,27.95,z,.66,.2,.66,steel);C(x,27.835,z,.27,.02,late&&i%5?dialFace:lampOn,undefined,'tube')
  }
 })
 for(let k=0;k<=12;k++)B(cx,32.02,node(k),length-2,.14,.08,truss)
 for(const k of [3,6,9])B(cx,28.95,node(k),length-2,.1,.1,truss)
 // Overhead cranes: paired box girders, trolley, hook block and driver's cab.
 for(const at of [88,330]){
  G(at,0,mid,rot(),()=>{
   const span=back-front-4.6
   for(const f of [-1,1]){
    B(f*1.75,25.55,0,.78,2.1,span,girder);for(const y of [24.5,26.62])B(f*1.75,y,0,1.02,.07,span,girder)
    for(let z=-21;z<=21;z+=2.1)B(f*2.16,25.55,z,.05,2,.05,girder)
    B(f*1.75,26.7,0,.08,.12,span,steel);B(f*2.65,26.6,0,.8,.04,span,grate)
    for(let z=-22;z<=22;z+=2)C(f*3.02,27.15,z,.02,1.1,girder);for(const y of [27.2,27.7])B(f*3.02,y,0,.035,.035,span,girder)
    B(0,24.85,f*(span/2-.1),6.2,.75,.7,girder)
    for(const x of [-2.6,2.6])C(x,24.5,f*(span/2-.1),.42,.22,steel,rot(0,H),'tube')
   }
   B(0,27.05,-5,4.2,.35,4.4,girder);C(-.3,27.7,-5.6,.55,2.4,black,along,'tube');B(1.4,27.6,-3.9,.9,.7,1.1,blue);B(-1.3,27.5,-3.9,.8,.6,.8,green)
   for(let k=0;k<4;k++)C((k-1.5)*.22,24.1,-5.3,.018,5.6,black)
   B(0,21.15,-5.3,1.15,.6,.42,girder);C(0,20.86,-5.3,.12,.7,steel);M('bend',0,20.0,-5.3,.13,.13,.13,black,rot(0,0,.7));M('bend',.0,20.1,-5.3,.13,.13,.13,black,rot(PI,0,2.3))
   B(-1.75,23.15,-19.2,1.9,2.3,2.1,girder);B(-1.75,23.5,-18.13,1.6,1,.04,black);B(-1.75,21.95,-19.2,2,.1,2.2,skirt)
   for(let k=0;k<9;k++)B(-.55,22.4+k*.4,-20.6+k*.3,.55,.03,.25,girder)
  })
 }
 if(late){
  // Red portal crane for dismantling, from the 2018 panorama.
  G(251,deck,mid,rot(),()=>{
   const wine=s(0x7a1f2c,3,.45,.2,.4)
   for(const z of [-15,15])for(const x of [-2.4,2.4]){
    for(const [u,w] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])B(x+u,4.6,z+w,.09,9,.09,wine)
    for(let y=.8;y<9;y+=1.2)for(const w of [-.3,.3])B(x,y,z+w,.6,.09,.07,wine)
    for(let k=0;k<6;k++)B(x,.7+k*.34,z,.72,.17,.72,k%2?black:girder)
    C(x,.3,z,.3,.2,black,rot(0,H),'tube');block(251+x,mid+z,.9,.9)
   }
   for(const z of [-15,15]){B(0,.45,z,5.6,.3,.35,girder);B(0,9.2,z,5.6,.5,.5,girder)}
   for(const x of [-1.1,1.1]){B(x,9.75,0,.05,.75,34,girder);for(const y of [9.38,10.12])B(x,y,0,.4,.05,34,girder);for(let z=-16.5;z<17;z+=1.5)B(x,9.75,z,.36,.7,.03,girder)}
   B(0,10.4,3,2.6,.5,1.5,wine);C(0,7.6,3,.02,4.6,black);B(0,5.2,3,.5,.4,.3,girder)
  })
 }
 // Wear: scraps, dust and what the explosion left at Unit 4.
 const scraps=late?1500:60
 for(let i=0;i<scraps;i++){
  const x=range(west+30,east-30),z=mid+(rnd()<.5?-1:1)*range(9.4,22),w=range(.05,late?.5:.12)
  B(x,deck+.012,z,w,.014,w*range(.4,1.4),[plate,cream,concrete,black][Math.floor(rnd()*4)],rot(rnd()*6))
 }
 if(era>0){
  const soot=s(0x3b3733,5,.93,.04,.3)
  for(let i=0;i<520;i++){
   const r=Math.sqrt(rnd()),a=rnd()*TAU,x=1+r*15*cos(a),z=62+r*7.4*sin(a),h=(1-r)*2.1*rnd(),w=range(.12,1.1)*(1.2-r*.6)
   if(z<front+1)continue
   M('stone'+i%3,x,deck+h,z,w,w*.7,w,i%4?soot:concrete,rot(rnd()*6,rnd()*6,rnd()*6))
  }
  for(let i=0;i<26;i++){const x=range(-13,15),z=range(55,70),a=rnd()*6,l=range(2,7);L([x,deck+range(0,1.5),z],[x+l*cos(a),deck+range(.4,4.2),z+l*sin(a)*.6],.13,tint(truss,.45),.13)}
  for(let i=0;i<12;i++)B(range(-12,14),deck+range(.6,2.6),range(56,68),range(1.5,3.4),.05,range(1,2.6),tint(clad,.4),rot(rnd()*6,rnd()-.5,rnd()-.5))
  block(1,62,29,14)
 }
 return {batch:b,blocks}
}
