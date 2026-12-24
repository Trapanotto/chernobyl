// Baked forms for the streets: the body of a small Soviet saloon and planted beds.
// Units are metres. The front of the car points to -x; proportions follow the VAZ-2101 (4.07 × 1.61 × 1.44 m).
import {TAU,PI,sin,cos,add,sub,mul,norm,cross,rng} from './math.js'
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)}
export const axle=1.212
const belt=x=>.875+.035*ease((x+2)/1.2)-.045*ease((x-1.35)/.7)
/** Half width of the body in plan, with rounded corners. */
const plan=x=>{const e=Math.abs(x)-1.86;return .795-.035*ease((Math.abs(x)-.9)/1.1)-(e>0?.1-Math.sqrt(Math.max(0,.01-(e/.17*.1)**2)):0)}
const sill=x=>{let y=.255+.09*ease((Math.abs(x)-1.7)/.3);for(const k of [-1,1]){const d=x-k*axle;if(Math.abs(d)<.352)y=Math.max(y,.3+Math.sqrt(.352**2-d*d)*.98)}return y}
/** Point on the outer skin: v runs from the sill over the shoulder to the middle of the bonnet. */
function skin(x,v,k){
 const w=plan(x),t=belt(x),y0=sill(x)
 if(v<.62){const q=v/.62,y=lerp(y0,t-.075,q),h=(y-.25)/.6;return [x,y,k*w*(.945+.055*sin(clamp(h*1.25,0,1)*PI*.62)-.012*ease((h-.75)*4))]}
 if(v<.8){const a=(v-.62)/.18*PI/2;return [x,t-.075+.07*sin(a),k*(w*.988-.055*(1-cos(a)))]}
 const q=(v-.8)/.2;return [x,t-.005+.022*(1-(1-q)**2),k*(w*.988-.055)*(1-q)]
}
/** Tool that bakes a parametric surface f(u,v) into the shape `name`. */
export const patcher=shapes=>function patch(name,n,m,f,outward,uv=null){
  const out=shapes[name]??=[],P=(i,j)=>f(i/n,j/m),V=[]
  for(let i=0;i<=n;i++)V.push(Array.from({length:m+1},(_,j)=>{
   const e=.004,u=i/n,v=j/m,a=sub(f(Math.min(1,u+e),v),f(Math.max(0,u-e),v)),b=sub(f(u,Math.min(1,v+e)),f(u,Math.max(0,v-e)))
   const p=P(i,j);let q=cross(a,b);q=Math.hypot(...q)<1e-12?outward(p,i/n,j/m):norm(q);const o=outward(p,i/n,j/m);if(q[0]*o[0]+q[1]*o[1]+q[2]*o[2]<0)q=mul(q,-1)
   const t=Math.hypot(...a)<1e-9?[1,0,0]:norm(a);return [p,q,t,...(uv?uv(u,v):[u,v])]
  }))
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
   const q=[V[i-1][j-1],V[i][j-1],V[i][j],V[i-1][j]]
   for(const t of [[0,1,2],[0,2,3]]){
    const [a,b,c]=t.map(k=>q[k]),g=cross(sub(b[0],a[0]),sub(c[0],a[0]));if(Math.hypot(...g)<1e-10)continue
    const s=g[0]*(a[1][0]+b[1][0]+c[1][0])+g[1]*(a[1][1]+b[1][1]+c[1][1])+g[2]*(a[1][2]+b[1][2]+c[1][2])
    for(const w of s<0?[a,c,b]:[a,b,c])out.push(...w[0],...w[1],...w[2],w[3],w[4])
   }
  }
 }
/** Bonneted lorry of the sixties and seventies, front to -x: 6.6 m long, wheels at lorryAxles. Cab, mudguards and glass. */
export const lorryAxles=[-2.25,1.55]
function lorryMeshes(patch,lerp){
 // Loft through rounded rectangles: x, half width, lower and upper edge, corner radius.
 const loft=(name,rows,n=32,zo=0)=>{
  const ring=(r,t)=>{const [x,w,a,b,c]=r,h=(b-a)/2,m=(a+b)/2,q=t*TAU,C=Math.cos(q),S=Math.sin(q),f=v=>Math.sign(v)*Math.min(1,Math.abs(v)*1.42);return [x,m+f(S)*(h-c)+S*c,zo+f(C)*(w-c)+C*c]}
  const mid=rows.map(r=>(r[2]+r[3])/2)
  patch(name,n,rows.length-1,(u,v)=>{const i=Math.min(rows.length-1,Math.round(v*(rows.length-1)));return ring(rows[i],u)},p=>[0,p[1]-mid[rows.reduce((b,r,i)=>Math.abs(r[0]-p[0])<Math.abs(rows[b][0]-p[0])?i:b,0)],p[2]-zo])
  for(const [r,s] of [[rows[0],-1],[rows.at(-1),1]])patch(name,n,1,(u,v)=>{const p=ring(r,u);return [r[0]+s*.012*(1-v),lerp((r[2]+r[3])/2,p[1],v),lerp(zo,p[2],v)]},()=>[s,0,0])
 }
 loft('lorryCab',[[-3.14,.46,.98,1.5,.12],[-3.1,.53,.92,1.6,.14],[-2.9,.58,.9,1.66,.16],[-2.3,.66,.9,1.72,.17],[-1.72,.78,.9,1.78,.17],[-1.66,.98,.8,1.8,.12],[-1.6,1.0,.72,1.84,.1],[-1.42,1.0,.7,2.24,.17],[-1.3,.99,.7,2.38,.2],[-1.0,.99,.7,2.43,.2],[-.42,.99,.7,2.42,.2],[-.3,.96,.72,2.36,.18]],48)
 // Mudguards arch over the front wheels and end in the running board.
 for(const k of [-1,1]){
  patch('lorryCab',26,6,(u,v)=>{const a=lerp(PI*1.02,-.18,u),r=.62+.05*sin(v*PI),x=-2.25+Math.cos(a)*r,y=.5+Math.sin(a)*r;return [x,y,k*lerp(.62,1.2,v)-k*.0*u]},p=>[p[0]+2.25,p[1]-.5,0])
  patch('lorryCab',26,1,(u,v)=>{const a=lerp(PI*1.02,-.18,u),r=.62-.09*v;return [-2.25+Math.cos(a)*r,.5+Math.sin(a)*r,k*1.2]},()=>[0,0,k])
  patch('lorryDark',4,2,(u,v)=>[lerp(-1.62,-.32,u),.5,k*lerp(.8,1.2,v)],()=>[0,1,0]);patch('lorryDark',4,1,(u,v)=>[lerp(-1.62,-.32,u),lerp(.42,.5,v),k*1.2],()=>[0,0,k])
  patch('lorryGlass',2,2,(u,v)=>[lerp(-1.28+.0*v,-.5,u),lerp(1.62,2.2,v),k*1.0],()=>[0,0,k])
  // Windscreen of two panes.
  patch('lorryGlass',4,3,(u,v)=>[lerp(-1.625,-1.45,v)-.018,lerp(1.86,2.22,v),k*lerp(.03,.84,u)],()=>[-1,.3,0])
  for(const x of [-1.33,-.46])patch('lorryDark',1,1,(u,v)=>[x+(u-.5)*.012,lerp(.8,1.6,v),k*1.003],()=>[0,0,k])
 }
 for(let i=0;i<9;i++)patch('lorryDark',1,1,(u,v)=>[-3.158,1.02+i*.05+v*.026,lerp(-.4,.4,u)],()=>[-1,0,0])
}
/** City bus of the late seventies, 11 × 2.5 × 2.95 m, front to -x. Rounded box with wheel arches. */
export const busAxles=[-2.75,2.55],busWindows=[-3.62,-2.12,-.62,.88,2.38,3.88]
function busMeshes(patch,lerp,ease,quad){
 const L=5.45,W=1.245,R=.27,foot=x=>{let y=.36;for(const a of busAxles){const d=x-a;if(Math.abs(d)<.58)y=Math.max(y,.44+Math.sqrt(.58**2-d*d))}return y}
 // Plan: the ends are bowed and their corners rounded.
 const xs=[];for(let x=-L;x<L;x+=Math.abs(Math.abs(x)-L)<.42?.035:busAxles.some(a=>Math.abs(x-a)<.62)?.055:.3)xs.push(x);xs.push(L)
 const wide=x=>{const e=Math.max(0,Math.abs(x)-(L-.42))/.42;return W-.42*(1-Math.sqrt(Math.max(0,1-e*e)))*.94},at=u=>{const q=u*(xs.length-1),i=Math.min(xs.length-2,Math.floor(q));return lerp(xs[i],xs[i+1],q-i)}
 for(const k of [-1,1]){
  patch('busLower',xs.length-1,6,(u,v)=>{const x=at(u),y=lerp(foot(x),1.42,v);return [x,y,k*(wide(x)-.05*ease((.75-y)/.5))]},p=>[p[0]*.02,0,k])
  patch('busUpper',xs.length-1,12,(u,v)=>{const x=at(u),w=wide(x);if(v<.35)return [x,lerp(1.42,2.72,v/.35),k*(w-.035*v/.35)];const a=(v-.35)/.45;if(a<1)return [x,2.72+R*sin(a*PI/2),k*(w-.035-R*(1-cos(a*PI/2)))];const q=(v-.8)/.2;return [x,2.99+.035*q,k*(w-.305)*(1-q)]},p=>[0,Math.max(0,p[1]-2.6)*4,k*(p[1]>2.98?.1:1)])
  // Bow and stern close the shell.
  for(const [name,y0,y1] of [['busLower',.36,1.42],['busUpper',1.42,2.99]])patch(name,10,3,(u,v)=>{const y=lerp(y0,y1,v),h=y>2.72?R*(1-Math.sqrt(Math.max(0,1-((y-2.72)/R)**2))):0;return [k*L+k*.05*(1-(2*u-1)**2),y,(2*u-1)*(wide(L)-h*.9)]},()=>[k,0,0])
 }
 // Side windows with rounded corners, a rubber frame behind each pane.
 const pane=(name,x,y,w,h,z,k,r)=>patch(name,1,14,(u,v)=>{const q=2*v-1,yy=y+q*h/2,e=Math.max(0,Math.abs(q)*h/2-(h/2-r)),half=w/2-r+Math.sqrt(Math.max(0,r*r-e*e));return [x+(2*u-1)*half,yy,k*(z-.027*(yy-1.42)/1.3)]},()=>[0,0,k])
 for(const k of [-1,1]){
  busWindows.forEach((x,i)=>{const door=k<0&&(i===0||i===3);if(door)return;pane('busDark',x,2.06,1.4,1.0,W+.004,k,.12);pane('busGlass',x,2.06,1.3,.9,W+.008,k,.08);pane('busDark',x,2.32,1.3,.03,W+.011,k,.014)})
  quad('busTrim',[-5,1.415,k*(W+.006)],[5,1.415,k*(W+.006)],[5,1.45,k*(W+.006)],[-5,1.45,k*(W+.006)],[0,0,k])
 }
 for(const i of [0,3])for(const j of [-1,1]){const x=busWindows[i]+j*.34;pane('busDark',x,1.52,.64,2.14,W+.008,-1,.05);pane('busGlass',x,2.02,.5,.98,W+.013,-1,.05);pane('busGlass',x,.98,.5,.72,W+.013,-1,.05)}
 // Two-part windscreen, rear window.
 for(const s of [-1,1])for(const k of [-1,1])for(const [name,g,o] of [['busDark',0,.056],['busGlass',.045,.062]])patch(name,6,2,(u,v)=>{const z=k*lerp(.02+g,1.05-g,u);return [s*(L+o-.05*(z/W)**2),lerp((s<0?1.36:1.7)+g,2.62-g,v),z]},()=>[s,0,0])
 patch('busDark',1,1,(u,v)=>[lerp(-5.2,5.2,u),.42,lerp(-1.1,1.1,v)],()=>[0,-1,0]);for(const k of [-1,1])patch('busDark',1,1,(u,v)=>[lerp(-5.2,5.2,u),lerp(.42,1.2,v),k*.98],()=>[0,0,k])
}
export function streetMeshes(shapes){
 const patch=patcher(shapes)
 const from=(x,y,z)=>p=>norm(sub(p,[x??p[0],y??p[1],z??p[2]])),face=n=>()=>n
 const quad=(name,a,b,c,d,n)=>patch(name,1,1,(u,v)=>[0,1,2].map(i=>lerp(lerp(a[i],b[i],u),lerp(d[i],c[i],u),v)),face(n))
 // Stations are denser at the wheel arches.
 const xs=[];for(let x=-2.03;x<2.0301;x+=Math.abs(Math.abs(x)-axle)<.38?.033:Math.abs(x)>1.83?.022:.1)xs.push(x);xs[xs.length-1]=2.03
 const at=u=>{const q=u*(xs.length-1),i=Math.min(xs.length-2,Math.floor(q));return lerp(xs[i],xs[i+1],q-i)}
 for(const k of [-1,1]){
  patch('carBody',xs.length-1,13,(u,v)=>skin(at(u),v,k),from(null,.5,0))
  patch('carBody',12,1,(u,v)=>{const p=skin(k*2.03,u,1);return [p[0],p[1],p[2]*(2*v-1)]},face([k,0,0]))
 }
 // Roof with a drip rail, and the pillars between the panes.
 const low={f:-.8,r:1.36,w:.735,y:.888},top={f:-.27,r:.97,w:.605,y:1.375}
 patch('carBody',12,10,(u,v)=>{const x=lerp(top.f-.03,top.r+.05,u),q=2*v-1,e=2*u-1;return [x,top.y+.012+.05*(1-e**4)*(1-q*q)+.012*(1-q*q),q*(top.w+.028)*(1-.05*Math.abs(e)**9)]},face([0,1,0]))
 for(const k of [-1,1])quad('carBody',[top.f-.03,top.y-.03,k*(top.w+.02)],[top.r+.05,top.y-.03,k*(top.w+.02)],[top.r+.05,top.y+.014,k*(top.w+.028)],[top.f-.03,top.y+.014,k*(top.w+.028)],[0,0,k])
 quad('carBody',[top.f-.03,top.y-.025,-top.w],[top.f-.03,top.y-.025,top.w],[top.f-.03,top.y+.014,top.w],[top.f-.03,top.y+.014,-top.w],[-1,0,0])
 quad('carBody',[top.r+.05,top.y-.025,-top.w],[top.r+.05,top.y-.025,top.w],[top.r+.05,top.y+.014,top.w],[top.r+.05,top.y+.014,-top.w],[1,0,0])
 const edge=(t,s)=>[lerp(s<0?low.f:low.r,s<0?top.f:top.r,t),lerp(low.y,top.y,t),lerp(low.w,top.w,t)]
 for(const k of [-1,1]){
  const side=(x0,x1,a,b)=>[[x0,low.y,k*(low.w+.008)],[x1,low.y,k*(low.w+.008)],[b,top.y,k*(top.w+.008)],[a,top.y,k*(top.w+.008)]]
  for(const [x0,x1,a,b] of [[low.f-.02,low.f+.07,top.f-.02,top.f+.045],[.3,.37,.3,.37],[low.r-.17,low.r+.02,top.r-.12,top.r+.02]])quad('carBody',...side(x0,x1,a,b),norm([0,.26,k]))
  quad('carGlass',...side(low.f,low.r,top.f,top.r).map(p=>[p[0],p[1],p[2]-k*.012]),norm([0,.26,k]))
  for(const s of [-1,1]){const l=edge(0,s),h=edge(1,s);quad('carBody',[l[0]+s*.008,l[1],k*l[2]],[l[0]+s*.008,l[1],k*(l[2]-.06)],[h[0]+s*.008,h[1],k*(h[2]-.05)],[h[0]+s*.008,h[1],k*h[2]],norm([s,.8,0]))}
  // Bright strip along the belt, joints of the doors, handles.
  patch('carTrim',30,2,(u,v)=>{const x=lerp(-1.9,1.9,u),p=skin(x,.5,k);return [x,.735+v*.022,p[2]+k*(.004+.008*sin(v*PI))]},face([0,0,k]))
  patch('carTrim',8,1,(u,v)=>{const x=lerp(low.f,low.r,u);return [x,low.y+.004+v*.018,k*(low.w+.016)]},face([0,0,k]))
  for(const x of [-.66,.335,1.02])patch('carDark',1,8,(u,v)=>{const y=lerp(x>1?.62:.3,.86,v),p=skin(x,clamp((y-sill(x))/(belt(x)-.075-sill(x)),0,1)*.62,k);return [x+(u-.5)*.011,y,p[2]+k*.0025]},face([0,0,k]))
  for(const x of [.2,.9])patch('carTrim',1,2,(u,v)=>[x+(u-.5)*.12,.79+(v-.5)*.022,k*(.8+.018*sin(v*PI))],face([0,0,k]))
 }
 // Windscreen and rear window, slightly bowed.
 for(const s of [-1,1])patch('carGlass',1,8,(u,v)=>{const l=edge(u,s),q=2*v-1;return [l[0]+s*.03*(1-q*q),l[1],q*(l[2]-.02)]},face(norm([s,.8,0])))
 // Bumpers wrap around the corners.
 for(const s of [-1,1]){
  const bar=(u,v)=>{const q=2*u-1,a=v*TAU,bend=ease((Math.abs(q)-.86)/.14),w=.8;return [s*(2.075-.2*bend**1.5+.022*cos(a)),.455+.05*sin(a),q*w*(1-.012*(1-bend))+.0*bend]}
  patch('carTrim',36,8,bar,p=>norm([s*(Math.abs(p[0])-(2.07-.2*ease((Math.abs(p[2]/.8)-.86)/.14)**1.5)),p[1]-.455,p[2]*.2]))
  for(const k of [-1,1])patch('carDark',1,1,(u,v)=>[s*2.105,.40+.11*v,k*.42+(u-.5)*.05],face([s,0,0]))
 }
 // Radiator grille with fine bars.
 quad('carDark',[-2.036,.575,-.72],[-2.036,.575,.72],[-2.036,.785,.72],[-2.036,.785,-.72],[-1,0,0])
 for(let i=0;i<9;i++)quad('carTrim',[-2.043,.587+i*.0215,-.44],[-2.043,.587+i*.0215,.44],[-2.043,.594+i*.0215,.44],[-2.043,.594+i*.0215,-.44],[-1,0,0])
 for(const y of [.572,.783])quad('carTrim',[-2.044,y,-.73],[-2.044,y,.73],[-2.044,y+.014,.73],[-2.044,y+.014,-.73],[-1,0,0])
 // Under the body everything is dark.
 for(const k of [-1,1])patch('carDark',1,1,(u,v)=>[lerp(-1.9,1.9,u),lerp(.2,.7,v),k*.56],face([0,0,k]))
 patch('carDark',1,1,(u,v)=>[lerp(-1.95,1.95,u),.24,lerp(-.7,.7,v)],face([0,-1,0]))
 for(const s of [-1,1])patch('carDark',1,1,(u,v)=>[s*1.98,lerp(.24,.4,u),lerp(-.7,.7,v)],face([s,0,0]))
 // Wheel around the z axis, outer side towards +z.
 const lathe=(name,rows,n=28)=>patch(name,n,rows.length-1,(u,v)=>{const q=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(q)),r=lerp(rows[i][0],rows[i+1][0],q-i),z=lerp(rows[i][1],rows[i+1][1],q-i);return [r*cos(u*TAU),r*sin(u*TAU),z]},p=>{const r=Math.hypot(p[0],p[1])||1,o=clamp((r-.18)/.11);return norm([p[0]/r*o,p[1]/r*o,1.02-o+p[2]*2])})
 lathe('carTyre',[[.29,-.075],[.3,-.05],[.3,.05],[.29,.072],[.25,.08],[.2,.07],[.19,.05]])
 lathe('carHub',[[.19,.052],[.18,.066],[.165,.05],[.12,.035],[.095,.06],[.075,.075],[.04,.088],[.0,.09]])
 busMeshes(patch,lerp,ease,quad);lorryMeshes(patch,lerp)
 // Beds with 56 tulips: leaves and blossoms are one mesh each.
 for(let k=0;k<3;k++){
  const R=rng(771+k*31),leaf=shapes['bedLeaves'+k]=[],bloom=shapes['bedBlooms'+k]=[]
  const tri=(out,a,b,c,flip)=>{const n=norm(cross(sub(b,a),sub(c,a))),t=norm(sub(b,a));for(const [q,m] of [[[a,b,c],n],[[a,c,b],mul(n,-1)]])for(const p of q)out.push(...p,...norm(add(m,[0,.7,0])),...t,p[0]+.5,p[2]+.5)}
  for(let i=0;i<56;i++){
   const a=i*2.39996+R()*.5,r=.96*Math.sqrt((i+.5)/56),x=cos(a)*r,z=sin(a)*r,h=.22+R()*.12,lx=(R()-.5)*.06,lz=(R()-.5)*.06,tip=[x+lx,h,z+lz],b=R()*TAU
   tri(leaf,[x-.004,0,z],[x+.004,0,z],tip)
   for(let j=0;j<4;j++){const q=b+j*TAU/4+R()*.7,l=.09+R()*.08,w=.013+R()*.008,m=[x+cos(q)*l*.45,h*(.45+.2*R()),z+sin(q)*l*.45],e=[x+cos(q)*l,h*(.55+.4*R()),z+sin(q)*l],s=[-sin(q)*w,0,cos(q)*w];tri(leaf,[x,.0,z],add(m,s),sub(m,s));tri(leaf,add(m,s),e,sub(m,s))}
   // Six petals form a cup that narrows at the rim.
   const at=(j,y,r2)=>[tip[0]+cos(b+j*TAU/6)*r2,h+y,tip[2]+sin(b+j*TAU/6)*r2],s=.85+R()*.35
   for(let j=0;j<6;j++){tri(bloom,[tip[0],h-.004,tip[2]],at(j,.018*s,.024*s),at(j+1,.018*s,.024*s));tri(bloom,at(j,.018*s,.024*s),at(j+.5,.062*s,.017*s),at(j+1,.018*s,.024*s))}
  }
 }
}
