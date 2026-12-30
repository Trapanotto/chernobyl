// Unit 4 after the explosion. Layout and forms follow aerial photographs from 1986:
// the stepped white west wing, the bare concrete wall above the crater, open storeys
// to the north and a slope of rubble down to the yard. Dimensions are estimates.
import {surface as s,lit} from './geometry.js'
import {PI,TAU,rng,sin,cos,rot,sub,add,mul,cross,norm} from './math.js'

const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const cell=(i,j)=>{const h=Math.sin(i*127.1+j*311.7)*43758.5453;return h-Math.floor(h)}
// The same lattice is sampled repeatedly for the slope and each loose fragment.
// Keep its dense centre local to construction so it can be freed afterwards.
function terrainNoise(cached=false){
 const grid=cached?new Float64Array(256*256).fill(NaN):null
 function lattice(i,j){
  if(!grid||i< -128||i>=128||j< -160||j>=96)return cell(i,j)
  const index=(j+160)*256+i+128,value=grid[index]
  if(value===value)return value
  return grid[index]=cell(i,j)
 }
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v)
  return mix(mix(lattice(i,j),lattice(i+1,j),a),mix(lattice(i,j+1),lattice(i+1,j+1),a),b)
 }
 const rough=(x,y)=>noise(x,y)*.55+noise(x*2.3+7,y*2.3)*.28+noise(x*5.1,y*5.1+3)*.17-.5
 /** Angular noise: straight facets with sudden steps, as concrete breaks. */
 const jag=(x,y)=>{const a=x+.6*noise(x*1.7,y),b=y+.6*noise(y*1.7,x+9);return .62*(lattice(Math.floor(a),Math.floor(b))-.5)+.5*(Math.abs(((x*1.31+y*.77)%1+1)%1-.5)-.25)+.42*rough(x*2.7,y*2.7)}
 /** Height of the rubble surface. */
 function heap(x,z){
  let h=z>17?36.4:z>7?mix(30,36.4,step(7,17,z)):z>-13?30:30*Math.pow(clamp((z+59)/46),1.55)
  h-=19*step(1.25,.45,Math.hypot((x-crater[0])/11,(z-crater[2])/9.5))
  h-=.8*Math.max(-10-x-Math.max(0,-36-z)*.5,x-27-Math.max(0,-36-z)*.06,0)
  const a=clamp(h/4)
  if(h<.6)h=mix(-.5,h,step(-1.2,.6,h))
  return h+a*(4.6*rough(x*.11+3,z*.11)+1.5*rough(x*.42,z*.42+9))+clamp(h+.6)*(1.1*jag(x*.9,z*.9)+.35*rough(x*2.1,z*2.1))
 }

 return {rough,noise,heap}
}
const {rough,noise,heap}=terrainNoise()
export {heap}
export const crater=[8,30,-2]

/**
 * Plate made of cells between the grid lines us and vs. solid(i,j,u,v) answers for one cell:
 * 0 empty, 1 whole, or a list of straight cuts {u,v,a,b}, each keeping the side its normal (a,b)
 * points to. Straight cuts per cell give the angular breaks of concrete and cladding. Fracture
 * faces are marked in the first texture coordinate, cast edges and joints are not.
 */
function plate(out,{o,U,V,t,us,vs,solid,hole=()=>false,cast=false,broken=null}){
 const N=cross(U,V),nx=us.length-1,ny=vs.length-1
 const at=(u,v,k)=>[0,1,2].map(i=>o[i]+U[i]*u+V[i]*v+N[i]*k*t/2)
 const put=(p,n,tan,f)=>out.push(...p,...n,...tan,f,1)
 function side(a,b,f){
  // The solid lies to the left of a → b.
  const d=norm([b[0]-a[0],b[1]-a[1],0]),n=add(mul(U,d[1]),mul(V,-d[0])),T=add(mul(U,d[0]),mul(V,d[1]))
  const bulge=f?t*.32*(cell(a[0]*9,a[1]*7)-.35):0,m=q=>add(at(q[0],q[1],0),mul(n,bulge))
  for(const [k,l] of [[-1,0],[0,1]]){
   const P=(q,k)=>k?at(q[0],q[1],k):m(q),quad=[P(a,k),P(b,k),P(b,l),P(a,l)],g=norm(add(n,mul(N,f?(k+l)*.5*bulge/(t/2+.01):0)))
   for(const i of [0,1,2,0,2,3])put(quad[i],g,T,f)
  }
  if(f&&broken)broken(at((a[0]+b[0])/2,(a[1]+b[1])/2,0),n)
 }
 // Each point carries the edge that starts there: 0-3 are the cell borders, 4 is a fracture.
 function clip(poly,{u,v,a,b}){
  const res=[],g=p=>(p[0]-u)*a+(p[1]-v)*b
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],x=g(p),y=g(q)
   if(x>0)res.push(p)
   if(x>0!==y>0){const r=x/(x-y);res.push([mix(p[0],q[0],r),mix(p[1],q[1],r),x>0?4:p[2]])}
  }
  return res
 }
 const cells=[]
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=solid(i,j,(us[i]+us[i+1])/2,(vs[j]+vs[j+1])/2)
  if(!c){cells.push(null);continue}
  let poly=[[us[i],vs[j],0],[us[i+1],vs[j],1],[us[i+1],vs[j+1],2],[us[i],vs[j+1],3]]
  for(const k of c===1?[]:c)poly=clip(poly,k)
  cells.push(poly.length<3?null:{poly,whole:poly.length===4&&poly.every((p,k)=>p[2]===k)})
 }
 // Only the largest connected part stays up. Pieces without any hold have fallen.
 const share=(c,k)=>c.poly.reduce((a,p,i)=>{const q=c.poly[(i+1)%c.poly.length];return p[2]===k?a+Math.hypot(q[0]-p[0],q[1]-p[1]):a},0)
 const seen=new Uint8Array(cells.length);let best=[]
 for(let s=0;s<cells.length;s++){
  if(!cells[s]||seen[s])continue
  const part=[s];seen[s]=1
  for(let m=0;m<part.length;m++){
   const a=part[m],i=a%nx,j=(a-i)/nx
   for(const [k,x,y] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){
    const b=(j+y)*nx+i+x
    if(i+x<0||i+x>=nx||j+y<0||j+y>=ny||!cells[b]||seen[b]||share(cells[a],k)<.12||share(cells[b],(k+2)%4)<.12)continue
    seen[b]=1;part.push(b)
   }
  }
  if(part.length>best.length)best=part
 }
 const kept=new Set(best);for(let s=0;s<cells.length;s++)if(!kept.has(s))cells[s]=null
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=cells[j*nx+i];if(!c)continue
  // Whole cells in a row share one pair of faces.
  let last=i;if(c.whole&&!(i&&cells[j*nx+i-1]?.whole)){while(last+1<nx&&cells[j*nx+last+1]?.whole)last++}else if(c.whole)last=-1
  let pts=c.poly
  if(!c.whole){
   // Long fractures are chipped along their length.
   pts=[]
   for(let k=0;k<c.poly.length;k++){
    const p=c.poly[k],q=c.poly[(k+1)%c.poly.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);pts.push(p)
    if(p[2]!==4||l<.5)continue
    const n=Math.min(6,Math.ceil(l/.42))
    for(let m=1;m<n;m++){const r=(m+.5*(cell(p[0]*7+m,p[1]*5)-.5))/n,h=.2*(cell(p[0]*3+m*5,p[1]*11)-.5);pts.push([mix(p[0],q[0],r)-(q[1]-p[1])/l*h,mix(p[1],q[1],r)+(q[0]-p[0])/l*h,4])}
   }
  }
  const mid=[0,1].map(k=>pts.reduce((a,p)=>a+p[k],0)/pts.length)
  for(let k=0;k<pts.length;k++){
   const p=pts[k],q=pts[(k+1)%pts.length]
   if(!c.whole||last>=0&&k<2)for(const f of [1,-1]){
    const tri=c.whole?[[0,1,2],[0,2,3]][k].map(i=>[i===1||i===2?us[last+1]:pts[i][0],pts[i][1]]):[mid,p,q],n=mul(N,f)
    for(const v of f>0?tri:[tri[0],tri[2],tri[1]])put(at(v[0],v[1],f),n,U,0)
   }
   if(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-3)continue
   if(p[2]===4){side(p,q,1);continue}
   const [x,y]=[[0,-1],[1,0],[0,1],[-1,0]][p[2]],a=i+x,b=j+y,border=a<0||b<0||a>=nx||b>=ny,next=border?null:cells[b*nx+a]
   if(!next?.whole)side(p,q,cast||border||hole((us[a]+us[a+1])/2,(vs[b]+vs[b+1])/2)?0:1)
  }
 }
}
/** Straight cut along the zero line of a field near (u,v), turned and shifted a little. */
function crack(f,u,v,turn=0,shift=0){
 const e=.15,x=(f(u+e,v)-f(u-e,v))/(2*e),y=(f(u,v+e)-f(u,v-e))/(2*e),n=x*x+y*y||1,d=(f(u,v)+shift)/n,c=cos(turn),z=sin(turn),l=Math.sqrt(n)
 return {u:u-x*d,v:v-y*d,a:(x*c-y*z)/l,b:(x*z+y*c)/l}
}
const lines=(w,size,extra=[])=>{
 const n=Math.max(1,Math.round(w/size)),all=[...Array.from({length:n+1},(_,i)=>i===n?w:i*(w/n)),...extra.filter(v=>v>0&&v<w)].sort((a,b)=>a-b)
 return all.filter((v,i)=>!i||v-all[i-1]>.02)
}

/** Unit parts for the rubble. Texture x marks fractures. */
export function ruinMeshes(shapes){
 const X=[1,0,0],Z=[0,0,1]
 // Precast slabs with three cast edges and one torn one.
 for(let k=0;k<5;k++){
  const out=[]
  const torn=(u,v)=>.82-.22*(k%3)*Math.abs(v-.4)-u,corner=(u,v)=>1.2-u*.5-v*.75
  plate(out,{o:[-.5,0,.5],U:X,V:[0,0,-1],t:1,us:[0,1],vs:[0,.21+.03*k,.45,.72-.04*k,1],cast:true,solid:(i,j,u,v)=>{
   const r=cell(k*7,j*3),cuts=[crack(torn,.7,v,1.3*(r-.5),.3*(cell(j,k*5)-.5))]
   if(k>2)cuts.push(crack(corner,.8,v,.5*(r-.5)))
   return cuts
  }})
  shapes['slab'+k]=out
 }
 // Lumps: a cube cut by random planes, then roughened.
 function lump(seed,n){
  const rnd=rng(seed),planes=Array.from({length:8},()=>{const d=norm([rnd()-.5,rnd()-.5,rnd()-.5]);return [d,.2+.2*rnd()]}),out=[]
  const at=(axis,f,u,v)=>{
   const p=[0,0,0];p[axis]=f*.5;p[(axis+1)%3]=u-.5;p[(axis+2)%3]=v-.5
   const d=norm(p);let r=.5/Math.max(...d.map(Math.abs))
   for(const [q,k] of planes){const c=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];if(c>.05)r=Math.min(r,k/c)}
   return mul(d,Math.min(r,.5)*(1+(n>3?.16:.08)*rough(d[0]*5+seed,d[1]*5+d[2]*7)))
  }
  for(let a=0;a<3;a++)for(const f of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([u,v])=>at(a,f,u/n,v/n))
   for(const t of f>0?[[0,1,2],[0,2,3]]:[[0,2,1],[0,3,2]]){
    const [x,y,z]=t.map(k=>q[k]),T=norm(sub(y,x)),N=norm(cross(sub(y,x),sub(z,x)))
    for(const p of [x,y,z])out.push(...p,...N,...T,1,1)
   }
  }
  return out
 }
 for(let k=0;k<4;k++){shapes['crag'+k]=lump(91+k*37,6);shapes['bit'+k]=lump(91+k*37,2);shapes['grit'+k]=lump(91+k*37,1)}
 // Carpets of splinters: many small angular pieces in one part, and a sparse version for the distance.
 for(let k=0;k<3;k++)for(const [name,n] of [['gravel',46],['scree',12]]){
  const rnd=rng(700+k),out=shapes[name+k]=[]
  for(let i=0;i<n;i++){
   const lift=.12*rnd()**2,q=(name==='scree'?.17:.075)+.16*rnd()**3,a=rnd()*TAU,r=.42*Math.sqrt(rnd()),x=r*cos(a),z=r*sin(a),A=rot(rnd()*6,rnd()*6,rnd()*6),S=[q*(.7+rnd()*.7),q*(.35+rnd()*.5),q*(.6+rnd()*.5)],part=shapes['grit'+i%4]
   const turn=v=>add(add(mul(A[0],v[0]),mul(A[1],v[1])),mul(A[2],v[2]))
   for(let j=0;j<part.length;j+=11){const p=turn([part[j]*S[0],part[j+1]*S[1],part[j+2]*S[2]]);out.push(x+p[0],p[1]*1.05+q*.35+lift,z+p[2],...norm(turn([part[j+3]/S[0],part[j+4]/S[1],part[j+5]/S[2]])),...norm(turn([part[j+6],part[j+7],part[j+8]])),1,1)}
  }
 }
 // Reinforcing bars: thin sweeps with different bends, one end at the origin.
 function sweep(path,ring,n){
  const out=[],P=i=>path(i/n)
  const frame=i=>{const t=norm(sub(path(Math.min(1,i/n+.01)),path(Math.max(0,i/n-.01)))),x=norm(cross(t,Math.abs(t[2])>.9?X:Z));return [x,t,cross(x,t)]}
  for(let i=0;i<n;i++){
   const A=frame(i),B=frame(i+1),p=P(i),q=P(i+1)
   for(let k=0;k<ring.length;k++){
    const [a,b]=[ring[k],ring[(k+1)%ring.length]],to=(p,F,r)=>add(p,add(mul(F[0],r[0]),mul(F[2],r[1])))
    const quad=[to(p,A,a),to(p,A,b),to(q,B,b),to(q,B,a)],N=norm(cross(sub(quad[1],quad[0]),sub(quad[3],quad[0])))
    for(const j of [0,1,2,0,2,3])out.push(...quad[j],...N,...A[1],0,1)
   }
  }
  return out
 }
 const thin=[[.008,.008],[.008,-.008],[-.008,-.008],[-.008,.008]]
 for(let k=0;k<4;k++)shapes['rebar'+k]=sweep(t=>[.42*sin(t*(1.1+k*.7)+k)*t*(k?1:.35),t*(1-.35*t*(k/3)),.3*Math.sin(t*3+k*2)*t*(k>1?1:.3)],thin,5)
 const round=Array.from({length:6},(_,i)=>[.018*sin(-i*TAU/6),.018*cos(-i*TAU/6)])
 for(let k=0;k<3;k++)shapes['bent'+k]=sweep(t=>[.3*sin(t*(3+k)+k)*t,t-.5+.1*sin(t*5+k),.3*cos(t*(2.4+k*1.3))*t],round,9)
 // Rolled section, straight and buckled. Length 1 along y.
 const I=[];for(const [a,b,c,d] of [[-.5,-.5,.5,-.4],[-.05,-.4,.05,.4],[-.5,.4,.5,.5]])I.push([[c,b],[a,b],[a,d],[c,d]].reverse())
 const section=path=>I.flatMap(r=>sweep(path,r.map(v=>mul([...v,0],.07)),7))
 shapes.joist0=section(t=>[0,t-.5,0]);shapes.joist1=section(t=>[.16*sin(t*PI),t-.5,.05*sin(t*7)]);shapes.joist2=section(t=>[.3*step(.35,.8,t)*t,(t-.5)*.86,.12*sin(t*5)])
 // Torn roof sheeting, seen from both sides.
 for(let k=0;k<3;k++){
  const out=[],n=14,at=(u,v)=>{const w=Math.max(0,rough(u*1.7+k*5,v*1.7)*.9+.25);return [u-.5+.12*rough(v*4,k),w*.55-.2+.022*Math.sin(u*TAU*9),v-.5+.1*rough(u*4,k+4)]}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   if(rough(i*.31+k*3,j*.31)>.2)continue
   const q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>at(a/n,b/n)),N=norm(cross(sub(q[1],q[0]),sub(q[3],q[0])))
   for(const f of [1,-1])for(const m of f>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])out.push(...add(q[m],mul(N,f*.002)),...mul(N,f),...X,0,1)
  }
  shapes['torn'+k]=out
 }
 // Graphite block with its central bore.
 const ring=(r,n,q)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return q?[clamp(sin(a)*.72,-.5,.5),clamp(cos(a)*.72,-.5,.5)]:[sin(a)*r,cos(a)*r]}),o=ring(0,12,true),i=ring(.23,12)
 shapes.graphite=[]
 for(let k=0;k<12;k++){
  const l=(k+1)%12,p=(q,y)=>[q[0],y,q[1]]
  for(const quad of [[p(o[k],-.5),p(o[l],-.5),p(o[l],.5),p(o[k],.5)],[p(i[l],-.5),p(i[k],-.5),p(i[k],.5),p(i[l],.5)],[p(o[k],.5),p(o[l],.5),p(i[l],.5),p(i[k],.5)],[p(o[l],-.5),p(o[k],-.5),p(i[k],-.5),p(i[l],-.5)]]){
   const N=norm(cross(sub(quad[1],quad[0]),sub(quad[3],quad[0]))),T=norm(sub(quad[1],quad[0]))
   for(const j of [0,1,2,0,2,3])shapes.graphite.push(...quad[j],...N,...T,0,1)
  }
 }
}

// One 44-byte vertex per call, in the same layout as the WebGL buffer.
// Capacities match the current wreck. Extra triangles can grow each mesh.
class RuinVertices {
 constructor(count){this.data=new Float32Array(count*11);this.used=0}
 push(x,y,z,nx,ny,nz,tx,ty,tz,u,v){
   let a=this.data,i=this.used
   if(i===a.length){
     this.data=new Float32Array(i+Math.ceil(i/44)*11)
     this.data.set(a);a=this.data
   }
   a[i++]=x;a[i++]=y;a[i++]=z
   a[i++]=nx;a[i++]=ny;a[i++]=nz
   a[i++]=tx;a[i++]=ty;a[i++]=tz
   a[i++]=u;a[i++]=v;this.used=i
 }
}

export function* buildRuin(b,obstacle,packed=false){
 const {heap}=terrainNoise(true)
 const chip=rng(4861),rnd=rng(260486),range=(a,c)=>a+(c-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)]
 const M=b.shape.bind(b),L=b.link.bind(b),W=b.wire.bind(b)
 // Kind 49 is baked in metres, kind 50 is loose rubble. The last value is the ambient light that reaches it.
 const white=s(0xd6d6cf,49,.72,0),raw=s(0xa3a19a,49,.86,0),dustHeap=s(0x96948d,49,.95,0)
 const debris=(c,open=1,metal=0,r=.9)=>[...s(c,50,r,metal).slice(0,7),open]
 const greys=[0xa5a39c,0x93918b,0xb9b7b0,0x7f7d78,0x9d9a92,0xc9c6be],steel=debris(0x4b4742,1,.35,.62),rust=debris(0x4a3429,1,.25,.75),bar=debris(0x43332a,1,.3,.75),black=s(0x101112,2,.7,.1,1)
 b.baked={}
 const bake=(name,m,count)=>{const out=b.baked[name]=packed?new RuinVertices(count):[];M(name,0,0,0,1,1,1,m);return out}
 const facade=bake('ruinFacade',white,100352),shell=bake('ruinConcrete',raw,221184),field=bake('ruinHeap',dustHeap,89088)
 function rebar(p,d,len){
  // Bars leave the fracture and sag.
  const y=norm(add(d,[range(-.35,.35),range(-.5,.25),range(-.35,.35)])),x=norm(cross(y,[rnd()-.5,.1,rnd()-.5]))
  M('rebar'+Math.floor(rnd()*4),...p,len,len,len,bar,[x,y,cross(x,y)])
 }
 // Pieces of cladding hang by their bars from the edge of the tear.
 const flap=(p,d)=>{if(chip()<.075){const q=range(.7,2.1);M('slab'+Math.floor(rnd()*5),p[0]+d[0]*.35,p[1]-q*.42,p[2]+d[2]*.35,q,.16,q*range(.5,.8),debris(pick([0xc9c6be,0xb9b7b0,0xa5a39c])),rot(range(-.6,.6)+(Math.abs(d[0])>.5?PI/2:0),range(1,1.9),range(-.5,.5)));rebar(p,add(d,[0,-1.4,0]),q*.9)}}
 const fringe=(chance,len=1.3)=>(p,d)=>{if(chance<.12)flap(p,d);if(chip()<chance)for(let i=chip()<.4?2:1;i--;)rebar(add(p,[range(-.2,.2),range(-.1,.1),range(-.2,.2)]),d,range(.4,1)*len)}
 /** Upright wall from (x0,z0) to (x1,z1). top(u) is its broken crest; holes are openings [u,v,w,h]. */
 function wall(out,x0,z0,x1,z1,y0,y1,t,{top=()=>99,holes=[],left=-9,right=1e3,bite=[],size=.5,chance=.16}={}){
  const w=Math.hypot(x1-x0,z1-z0),h=y1-y0,U=[(x1-x0)/w,0,(z1-z0)/w],panels=out===facade
  const hole=(u,v)=>holes.some(([a,c,p,q])=>u>a&&u<a+p&&v>c&&v<c+q)
  const tear=(u,v)=>{let f=Math.min(top(u)-y0-v,u-left,right-u);for(const [a,c,r] of bite)f=Math.min(f,Math.hypot(u-a,(v-c)*1.1)-r);return f}
  const X=holes.flatMap(([a,,p])=>[a,a+p]),Y=holes.flatMap(([,c,,q])=>[c,c+q])
  // Cladding is hung in panels of 3 × 1.5 m, cast concrete breaks into smaller pieces.
  const grid=(w,p)=>Array.from({length:Math.ceil(w/p)-1},(_,i)=>(i+1)*p)
  const us=lines(w,panels?w:size*2.2,panels?[...X,...grid(w,3)]:X),vs=lines(h,panels?h:size*1.7,panels?[...Y,...grid(h,1.5)]:Y)
  plate(out,{o:[x0,y0,z0],U,V:[0,1,0],t,us,vs,hole,cast:false,broken:fringe(panels?chance*.6:chance),solid:(i,j,u,v)=>{
   if(hole(u,v))return 0
   if(!panels){
    const r=cell(i+x0,j+z0*3),q=tear(u,v)+1.1*(r-.5)
    return q>1.3?1:q<-1.3?0:[crack(tear,u,v,1.5*(cell(j+x0,i+z0)-.5),1.1*(r-.5))]
   }
   const a=Math.floor(u/3),c=Math.floor(v/1.5),cu=a*3+1.5,cv=c*1.5+.75,r=cell(a+x0*3,c+z0),k=cell(a*3+z0,c*5+x0),q=tear(cu,cv)+2.2*(r-.5)
   // Some panels were blown out on their own, mostly high up.
   if(q<-1.7||y0+v>9&&r>.994-.05*step(18,40,y0+v))return 0
   const cuts=[]
   if(q<1.7){cuts.push(crack(tear,cu,cv,1.9*(cell(a+7,c*3+x0)-.5),2.2*(r-.5)));if(k<.45)cuts.push(crack(tear,cu+(k<.2?.7:-.7),cv,(k<.2?1:-1)*(.8+k),2.2*(r-.5)+.25))}
   // Corners chip off where neighbours were torn away.
   if(q<4.5&&cuts.length<2)for(const [m,x,y] of [[1,1,1],[2,-1,1],[3,1,-1],[4,-1,-1]]){const d=cell(a*5+m*9+z0,c*7+m);if(d<.22)cuts.push({u:cu+x*(1.5-.2-d*2),v:cv+y*.75,a:-x*(.5+d),b:-y*(1-d*2)})}
   return cuts.length?cuts:1
  }})
 }
 function floor(x0,z0,x1,z1,y,t,cut,size=.6,chance=.3){
  // Precast planks, 1.2 m wide: each one snapped off at its own length and angle.
  const w=x1-x0,h=z1-z0,f=(u,v)=>cut(x0+u,z1-v)
  plate(shell,{o:[x0,y,z1],U:[1,0,0],V:[0,0,-1],t,us:lines(w,size*2.5),vs:lines(h,1.2),broken:fringe(chance,1.7),solid:(i,j,u,v)=>{
   const r=cell(j*3.1,y),a=2.6*(r-.5),q=f(u,v)+a
   if(q>2.2)return 1
   if(q<-2.2)return 0
   const cuts=[crack(f,u,v,1.1*(cell(j,y+4)-.5),a)]
   if(r>.55){cuts.push(crack(f,u,v+(r<.8?.35:-.35),r<.8?.9:-.9,a-.1))}
   return cuts
  }})
 }
 const strips=(w,rows,h,from=1.5)=>rows.flatMap(y=>Array.from({length:Math.floor((w-from)/3)},(_,i)=>[from+i*3,y,2,h]))

 // West wing. Its cladding stands, the storeys behind it are open towards the crater.
 const rows=[4,9.5,15,20.5,26,31.5]
 wall(facade,-11,-36,-29,-36,0,43,.5,{holes:strips(18,rows,1.5),top:u=>u<6?37:41,left:.8,bite:[[2,34,3.2],[1,19,2],[7,23,1.6]]})
 wall(facade,-29,-36,-29,18,0,43,.5,{holes:strips(54,rows,1.5),top:u=>u<20?40.5:42.6,bite:[[3,41,3]]})
 wall(facade,-29,18,-29,36,0,47,.5,{holes:strips(18,[34,39],1.6)})
 yield
 // Set-back upper tier, then the bare concrete wall over the crater.
 wall(facade,-24,-21,-24,17,40,49,.45,{holes:strips(38,[4],1.5),top:u=>47.4+(u>12?0:-3.5)})
 wall(facade,-12,-21,-24,-21,40,49,.45,{top:u=>45+u*.2,left:1})
 wall(facade,-19,2,-19,17,46,60,.45,{top:u=>57.4-(u>12?4:0),holes:[[5,8,3,.8]]})
 wall(facade,-14,2,-19,2,46,59,.45,{top:()=>56.5})
 wall(shell,-13.4,-14,-13.4,13,24,67,1.1,{top:u=>63+(u<2?3:0)-(u>24?6:0),holes:[[4,9.5,2,3.4],[12,9,2.4,4],[20,9.5,2,3.4]],chance:.5})
 for(const z of [-14,-7.2,-.4,6.4,13]){wall(shell,-12.8,z-.55,-12.8,z+.55,24,70,1.3,{top:()=>range(63,68),chance:.9});for(let k=0;k<3;k++)rebar([-12.8+range(-.4,.4),65,z+range(-.4,.4)],[0,1,0],range(1.6,3.2))}
 for(const y of [44,51,58])M('box',-12.7,y,-.5,.9,.7,27,debris(0x99948a,.8))
 yield
 // Storeys of the wing, seen in section.
 for(const y of [6,12,18,24,30,35.6]){
  floor(-28.7,-35.7,-7,16,y,.42,(x,z)=>-11.5+(y<20?3:0)+2.6*noise(z*.2,y)-x)
  for(const z of [-28,-19,-9])wall(shell,-28,z,-9,z,y-6,y,.35,{right:16.5+range(-2.5,1.5),holes:[[5,0,1.4,2.3]],chance:.3})
  for(const z of [-33,-24,-14,-5])M('box',-11.5+range(-.8,.8),y-3,z,.7,6,.7,debris(pick(greys),.5))
 }
 floor(-28.7,-35.7,-10,18,40,.6,(x,z)=>-11.8-x)
 floor(-28.7,17.5,-9,35.7,45.6,.6,(x,z)=>-11-x)
 wall(shell,-11,18,-11,36,30,46,.5,{top:u=>45-u*.1,holes:[[6,7,2,2.4]]})
 M('box',-23,18,-9,8,35,49,black)
 yield
 // Steel frames in the openings. The blast took most of the glass.
 const frame=s(0x4b5150,3,.6,.2,.4),glass=s(0x2c3a40,2,.08,.1,1)
 function windows(x0,z0,x1,z1,y0,holes,keep){
  const w=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/w,uz=(z1-z0)/w,R=rot(Math.atan2(-uz,ux))
  for(const [a,c,p,q] of holes){
   if(!keep(a+p/2,y0+c)||rnd()<.14)continue
   const x=x0+ux*(a+p/2),z=z0+uz*(a+p/2),y=y0+c+q/2,A=rot(Math.atan2(-uz,ux)+range(-.05,.05),rnd()<.12?range(-.4,.4):0)
   b.group(x,y,z,A,()=>{for(const k of [-.5,0,.5])M('box',k*(p-.06),0,0,.06,q,.09,frame);for(const k of [-.5,.18,.5])M('box',0,k*(q-.06),0,p,.06,.09,frame)
    for(const k of [-.25,.25])if(rnd()<.36)M('box',k*p,-.16*q,range(-.02,.02),p*.46,q*.62,.012,glass,rot(range(-.02,.02),range(-.02,.02)))})
  }
 }
 windows(-11,-36,-29,-36,0,strips(18,rows,1.5),(u,y)=>u>4&&y<36);windows(-29,-36,-29,18,0,strips(54,rows,1.5),(u,y)=>y<36||u>8)
 windows(-29,18,-29,36,0,strips(18,[34,39],1.5),()=>true);windows(51,-36,29,-36,0,strips(22,[...rows,37,43],1.5),(u,y)=>u<15)
 windows(-29,36,51,36,31,strips(80,[4],1.5),u=>u<15||u>60)

 yield
 // Side towards Unit 3. The cladding ends in a torn edge above the slope.
 wall(facade,51,-36,29,-36,0,49.6,.5,{holes:strips(22,[...rows,37,43],1.5),right:20.5,bite:[[21,37,5],[20,27,3.5],[15,46,2]]})
 for(const y of [6,12,18,24,30,36,42,49]){
  floor(26,-35.7,51,-16,y,.42,(x,z)=>x-29.6-2.8*noise(z*.22,y+4))
  if(y<49)for(const z of [-33,-26,-18]){M('box',30.6,y-3,z,.7,6,.7,debris(pick(greys),.45));wall(shell,29,z-2,51,z-2,y-6,y,.35,{left:range(1,4),holes:[[9,0,1.4,2.3]]})}
 }
 M('box',44,24,-25,13,48,18,black)
 yield
 // Remaining end of the high bay, scorched on the crater side.
 wall(facade,29.6,-12,29.6,12,34,71.5,.6,{top:u=>70.6-(u<5?5-u:0),bite:[[4,8,4.5],[17,3,4]],chance:.3})
 wall(facade,51,-12,29.6,-12,49,71.5,.5,{holes:[[6,15,4,.9],[13,15,4,.9]],right:21,bite:[[21,21,2.4]]})
 wall(facade,29.6,12,51,12,38,71.5,.5,{holes:[[4,26,4,.9],[13,26,4,.9]]})
 M('box',40.3,71.2,0,21.6,.5,24.6,s(0x3c3b38,49,.95,0));M('box',42,45,0,17,51,22,black)
 floor(28,-16,51,17,49.2,.5,(x,z)=>x-28.6)

 yield
 // Deaerator strip beside the turbine hall: frames without a roof, buried in rubble.
 wall(facade,-29,36,51,36,31,49.6,.5,{holes:[...strips(80,[4],1.5)],top:u=>u<17?46:u<21?mix(46,38,(u-17)/4):u<56?37.6+2.6*noise(u*.3,2):u<60?mix(40,49.4,(u-56)/4):60,bite:[[27,6,2.8],[44,5,3.4]]})
 wall(shell,-11,16.6,30,16.6,24,46,.9,{top:u=>39+3.6*noise(u*.21,8)-(u>18&&u<24?5:0),chance:.6})
 floor(30,17,51,35.7,49.2,.5,x=>x-29.4)
 wall(facade,30,17,30,36,34,49.4,.5,{left:1.5,bite:[[6,4,3]]});M('box',42,40,26,17,17,16,black)
 for(let x=-7;x<29;x+=6)for(const z of [19.5,27,34.4]){
  const h=range(1.5,8);if(rnd()<.2)continue
  const lean=rot(range(-.1,.1),range(-.12,.12),range(-.12,.12));M('box',x,35+h/2,z,.65,h+3,.65,debris(pick(greys)),lean)
  for(let k=0;k<4;k++)rebar([x+range(-.25,.25),36.4+h,z+range(-.25,.25)],[0,1,0],range(.8,2))
  if(rnd()<.45)M('box',x+3,35.6+h,z,6.6,.8,.5,debris(pick(greys)),rot(range(-.1,.1),0,range(-.3,.12)))
 }
 yield
 // Two ventilation shafts of cast concrete stand free.
 function shaft(x,z,w,d,y0,y1,div){
  const o={top:u=>y1-.5+.8*noise(u,x),size:.45,chance:.12},a=x-w/2,c=x+w/2,e=z-d/2,g=z+d/2
  wall(shell,a,g,c,g,y0,y1,.6,o);wall(shell,c,e,a,e,y0,y1,.6,{...o,bite:[[2,y1-y0,1.8]]});wall(shell,c,g,c,e,y0,y1,.6,o);wall(shell,a,e,a,g,y0,y1,.6,o)
  if(div)wall(shell,x+w*.12,g,x+w*.12,e,y0,y1,.45,o)
 }
 shaft(22.5,-11,9,6.5,18,50,true);shaft(24.6,8.5,5,5,24,46,false)
 // Walls of the lower compartments that show through the slope.
 for(const [x,z,y] of [[-3,-15,33],[5,-20,28],[14,-17,32],[25.5,-24,30]])wall(shell,x,z-9,x,z+7,4,40,.8,{top:u=>y-10+u*.62+2*noise(u*.4,x),chance:.6,holes:[[9,16,1.6,2.4]]})
 for(const [y,z] of [[12,-27],[18,-23],[24,-18.5],[30,-14]])floor(-10,z-6,29,z+5,y,.45,(x,w)=>w-z+2.5-4.5*noise(x*.16,y),.6,.5)

 yield
 // Continuous rubble surface under the loose parts.
 const n=.55,x0=-36,z0=-64,nx=Math.round(72/n),nz=Math.round(100/n),ys=[]
 const inside=(x,z)=>z<-35.4?1:x>-13.5&&x<30.4
 for(let j=-1;j<=nz+1;j++){
  if(j%12===0)yield
  for(let i=-1;i<=nx+1;i++)ys.push(heap(x0+i*n,z0+j*n))
 }
 const y=(i,j)=>ys[(j+1)*(nx+3)+i+1]
 // Adjacent triangles share vertices. Only the current and next rows are needed.
 let row=[],next=[]
 const node=(i,j,cache)=>cache[i]??=vertex(i,j)
 const vertex=(i,j)=>{
  const N=norm([y(i-1,j)-y(i+1,j),2*n,y(i,j-1)-y(i,j+1)]),bowl=(y(i-1,j)+y(i+1,j)+y(i,j-1)+y(i,j+1))/4-y(i,j)
  return [x0+i*n,y(i,j),z0+j*n,...N,...norm(cross(N,[0,0,1])),1,clamp(.8-bowl*1.3,.25,1)]
 }
 for(let j=0;j<nz;j++){
  if(j%12===0)yield
  for(let i=0;i<nx;i++){
   if(!inside(x0+i*n+n/2,z0+j*n+n/2)||Math.max(y(i,j),y(i+1,j),y(i,j+1),y(i+1,j+1))<.02)continue
   const a=node(i,j,row),c=node(i,j+1,next),d=node(i+1,j+1,next),e=node(i+1,j,row)
   field.push(...a);field.push(...c);field.push(...d)
   field.push(...a);field.push(...d);field.push(...e)
  }
  row=next;next=[]
 }

 /** Axes that lie on the slope with some disorder. */
 function lying(x,z,tilt){
  const e=.9,N=norm([heap(x-e,z)-heap(x+e,z)+range(-tilt,tilt)*2,2*e,heap(x,z-e)-heap(x,z+e)+range(-tilt,tilt)*2]),a=rnd()*TAU
  const X=norm(cross(N,[sin(a),0,cos(a)]));return [X,N,cross(X,N)]
 }
 function spot(){
  for(;;){
   const z=rnd()<.62?range(-60,-10):range(-10,35),x=z<-36?range(-22,33):range(-11,29)
   if(Math.hypot(x-crater[0],z-crater[2])<7&&rnd()<.7)continue
   const height=heap(x,z)
   if(height>.1)return [x,z,height]
  }
 }
 /** The foot of the slope, seen from close by. */
 const low=()=>{for(;;){const x=range(-24,34),z=range(-62,-38),h=heap(x,z);if(h>.05&&h<7)return [x,z,h]}}
 for(let k=0;k<560;k++){
  if(k%384===0)yield
  const [x,z,height]=k<130?low():spot(),w=range(1,2.4)*(rnd()<.24?2.1:1),d=range(.8,2.2)*(rnd()<.2?1.6:1),t=range(.14,.32),A=lying(x,z,rnd()<.25?1.5:.45),c=pick(greys)
  const p=[x,height+range(-.12,.35),z];M('slab'+k%5,...p,w,t,d,debris(c,range(.75,1)),A)
  if(rnd()<.3)M('slab'+(k+2)%5,...add(p,[range(-.3,.3),t+.1,range(-.3,.3)]),w*range(.5,.9),t,d*range(.5,.9),debris(pick(greys),.95),lying(x,z,.5))
  for(let i=Math.floor(range(0,7));i-->0;)rebar(add(p,add(mul(A[0],w*range(.22,.36)),mul(A[2],d*range(-.4,.4)))),A[0],range(.5,1.5))
 }
 for(let k=0;k<130;k++){
  const [x,z,height]=spot(),A=lying(x,z,.7),l=range(2.2,7.5);M('box',x,height+range(.1,.7),z,l,range(.35,.6),range(.3,.5),debris(pick(greys),.95),A)
  for(let i=0;i<4;i++)rebar(add([x,height+.4,z],mul(A[0],l/2)),A[0],range(.5,1.4))
 }
 for(let k=0;k<700;k++){const [x,z,height]=k<200?low():spot(),q=.3+1.5*rnd()**4;M('crag'+k%4,x,height-q*.08,z,q*range(.8,1.7),q*range(.6,1),q*range(.7,1.3),debris(pick(greys),range(.7,1)),lying(x,z,1.5))}
 for(let k=0;k<19500;k++){
  if(k%384===0)yield
  const [x,z,height]=k<11500?low():spot(),q=.07+(k<11500?.42:.5)*rnd()**2.6;M('bit'+k%4,x,height+q*.2,z,q*range(.8,1.6),q*range(.5,1),q*range(.7,1.3),debris(pick(greys),range(.6,1)),lying(x,z,2))
 }
 for(let k=0;k<1900;k++){
  if(k%384===0)yield
  const [x,z,height]=k<1150?low():spot(),q=range(1.1,2.3);M('gravel'+k%3,x,height-.03,z,q,q*range(.7,1.2),q,debris(pick(greys),range(.6,1)),lying(x,z,.25))}
 yield
 // Around the foot the splinters thin out in tongues.
 for(let k=0;k<900;k++){const x=range(-34,29),z=range(-72,-37.5),e=heap(x,z);if(e>.05||noise(x*.17,z*.17)<.42+(-z-50)*.012)continue;const q=range(.5,1.5);M('gravel'+k%3,x,-.015,z,q,q*range(.12,.3),q,debris(pick(greys),1),rot(rnd()*6))}
 // What was thrown clear lies in the yard and on the neighbouring roofs.
 for(let k=0;k<5200;k++){
  const a=range(-PI*.98,-.04),r=20+54*rnd()**1.7,x=6+r*cos(a),z=-26+r*sin(a),far=z>-37;if(far&&x>-32&&x<132||heap(x,z)>.1||noise(x*.12,z*.12)<.3+.4*rnd())continue
  if(x>27&&x<93&&z<-44&&z>-72||x<-29&&z>-16)continue
  const q=.04+.5*rnd()**7;M('bit'+k%4,x,.01+q*.12,z,q*range(.8,1.5),q*.7,q,debris(pick(greys),1),rot(rnd()*6,rnd()*.5))
 }
 yield
 // Ejected parts on the roofs that still stand.
 for(const [a,c,e,g,y,n] of [[-28,-13,-35,-22,40.35,420],[31,50,-35,-13,49.3,460],[-28,-12,18.5,35,45.95,320],[31,50,18,35,49.5,330],[-23.5,-13,-20,1,40.35,200]])for(let k=0;k<n;k++){
  const x=range(a,c),z=range(e,g),q=.08+.9*rnd()**4
  if(k%16===0)M('slab'+k%5,x,y+.2,z,range(.8,2.4),.2,range(.6,1.8),debris(pick(greys),.9),rot(rnd()*6,range(-.25,.25)))
  else if(k%23===0)M('joist'+k%3,x,y+.3,z,range(2,5),1.6,1.6,rust,rot(rnd()*6,PI/2+range(-.15,.15),rnd()*6))
  else M('bit'+k%4,x,y+q*.2,z,q*1.2,q*.7,q,debris(pick(greys),1),rot(rnd()*6,rnd()))
 }
 const carbon=debris(0x17181a,1,.25,.42)
 for(let k=0;k<290;k++){
  let x,z,h;if(k<200)[x,z]=spot(),h=heap(x,z)+.12;else{const a=range(-2.9,-.4),r=range(24,60);x=6+r*cos(a);z=-26+r*sin(a);h=.06;if(z>-38||heap(x,z)>.1||x>27&&x<93&&z<-44&&z>-72)continue}
  const l=range(.12,.5),g=rnd()<.2;M(g?'graphite':'crag'+k%4,x,h,z,g?.25:l*.6,l,g?.25:l*.5,carbon,rot(rnd()*6,range(1.2,1.9),rnd()*6))
 }

 yield
 // Steel: buckled roof trusses, joists, sheeting, pipes and cables.
 function truss(p,q,depth,sag,bays){
  const D=norm(sub(q,p)),up=norm(sub([0,1,0],mul(D,D[1]))),S=cross(D,up),at=(t,k,w)=>add(add(mix3(p,q,t),mul(up,k*depth*(1-.35*sin(t*PI)))),add([0,-sag*sin(t*PI)**2,0],mul(S,w+sag*.25*Math.sin(t*5))))
  for(let i=0;i<bays;i++){
   const a=i/bays,c=(i+1)/bays;if(rnd()<.06)continue
   for(const w of [-.12,.12])for(const k of [0,1])L(at(a,k,w),at(c,k,w),.1,steel,.02)
   L(at(a,i%2,0),at(c,1-i%2,0),.075,steel,.075);L(at(c,0,0),at(c,1,0),.06,rust,.06)
  }
 }
 const mix3=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t))
 truss([-11,57,-9],[15,31,-15],2,2.5,14);truss([-12,50,6],[17,33,9],2,3,13);truss([29,61,-5],[9,33,-13],2,2,12);truss([28,55,7],[3,35,14],1.8,3,13)
 truss([27,43,-14],[14,15,-35],1.8,1.4,14);truss([-9,42,-12],[2,14,-36],1.8,2,14);truss([5,37,-13],[21,24,-27],1.8,1,10)
 for(let k=0;k<75;k++){const [x,z]=spot(),l=range(2,7);M('joist'+k%3,x,heap(x,z)+range(.1,1.6),z,l,l*.62,l*.62,k%3?steel:rust,rot(rnd()*6,range(.7,1.9),rnd()*6))}
 for(let k=0;k<85;k++){const [x,z]=spot(),q=range(1.4,4);M('torn'+k%3,x,heap(x,z)+.35,z,q,q*.7,q*range(.6,1.3),debris(pick([0x7d8180,0x54473d,0x8f9391]),1,.45,.5),lying(x,z,.8))}
 for(let k=0;k<70;k++){const [x,z]=spot(),A=lying(x,z,.9),r=pick([.08,.12,.2,.35]),l=range(2,7);M(r>.15?'tube':'pipe',x,heap(x,z)+r+.2,z,2*r,l,2*r,pick([rust,steel,s(0xa9aca5,3,.6,.3,.4)]),[A[1],A[0],mul(A[2],-1)])}
 for(let k=0;k<80;k++){
  const y0=range(24,46),z=range(-26,14),side=rnd()<.5,p=side?[-10.5,y0,z]:[29,y0,z];W(p,add(p,[(side?1:-1)*range(1,5),-range(4,13),range(-3,3)]),range(.4,2),range(.02,.05),rnd()<.5?bar:black,7)
 }
 for(let k=0;k<44;k++){const [x,z]=spot(),q=[x+range(-7,7),0,z+range(-6,6)];q[1]=heap(q[0],q[2]);if(q[1]<.6)continue;q[1]+=.2;W([x,heap(x,z)+range(.3,2),z],q,range(.1,.9),range(.02,.045),black,8)}

 yield
 // Knots of pipe, conduit and cable that the blast tore out and dropped together.
 for(const [x,z,r] of [[-7,-12,4],[3,-20,4.5],[17,-16,4],[25,-20,3.5],[-6,8,3.5],[14,9,4],[21,1,4],[-9,-27,3.5],[10,-31,4.5],[24,-33,3.5],[-4,-41,3.5],[16,-43,4]]){
  for(let k=0;k<62;k++){const a=rnd()*TAU,q=r*Math.sqrt(rnd()),u=x+q*cos(a),v=z+q*sin(a),l=range(1.6,6.5),w=l*range(.35,1.5);M('bent'+k%3,u,heap(u,v)+range(.1,2.4)*(1-q/r*.7),v,w,l,w,pick([steel,rust,bar,debris(0x7d7b75,1,.2,.6)]),rot(rnd()*6,range(.6,2.3),rnd()*6))}
  for(let k=0;k<12;k++){const u=x+range(-r,r),v=z+range(-r,r),p=[u,heap(u,v)+range(.8,2.8),v],e=[u+range(-4,4),0,v+range(-4,4)];e[1]=heap(e[0],e[2])+.1;if(e[1]<.7)continue;W(p,e,range(.2,1.2),range(.025,.06),k%3?black:bar,7)}
 }
 // Panels and gravel at the foot of the west wing.
 for(let k=0;k<260;k++){const west=rnd()<.7,x=west?-29.4-4.5*rnd()**2:range(-29,-12),z=west?range(-36,-15):-36.4-3*rnd()**2,q=range(.7,1.7);M('gravel'+k%3,x,-.02,z,q,q*.38,q,debris(pick(greys),.9),rot(rnd()*6));if(k%7===0)M('slab'+k%5,x-(west?.8:0),.22,z,range(.9,2.6),.18,range(.8,1.4),debris(0xc6c5be,.95),rot(rnd()*6,range(-.3,.3)))}
 // The turbine hall roof next to the unit is holed. Purlins and torn felt remain.
 for(let x=-14;x<=16;x+=3){M('joist'+Math.floor(rnd()*2),x,32.1,62,6,18,6,steel,rot(0,PI/2,range(-.05,.05)))}
 for(let k=0;k<46;k++){const e=k%4,x=e===0?-14+range(-.5,1.5):e===1?16-range(-.5,1.5):range(-14,16),z=e===2?53.6+range(0,1.5):e===3?70.6-range(-.4,1.5):range(54,70);M('torn'+k%3,x,32.5-range(0,.5),z,range(1.6,4),range(1,2),range(1.5,3.4),s(0x4c4a47,49,.95,0),rot(rnd()*6,range(-.3,.3),range(-.3,.3)))}
 for(let k=0;k<900;k++){const x=range(-26,46),z=41+16*rnd()**2,q=.08+.6*rnd()**4;M('bit'+k%4,x,(z>53?32.72:38.05)+q*.25,z,q*1.2,q*.7,q,debris(pick(greys),1),rot(rnd()*6,rnd()))}

 // Embers in the crater. The larger glow comes from the material and the smoke.
 for(let k=0;k<26;k++){const a=rnd()*TAU,r=range(1,7.5),x=crater[0]+r*cos(a),z=crater[2]+r*sin(a),q=range(.15,.6);M('crag'+k%4,x,heap(x,z)+.05,z,q,q*.5,q,lit(0xff5410,range(3,8)),rot(rnd()*6))}
 // Floodlights on tripods with a generator beside them, aimed at the heap. The light itself is in shaders.js.
 for(const [x,z,tx] of [[-41,-82,-2],[33,-79,6]]){
  const a=Math.atan2(tx-x,-34-z),grey=s(0x8d9392,3,.45,.5,.3),dark=s(0x2b2e30,3,.6,.3,.3)
  b.group(x,0,z,rot(a),()=>{
   b.cyl(0,2.5,0,.035,3.8,grey);for(let k=0;k<3;k++){const t=k*TAU/3+.5;b.link([0,1.5,0],[1.1*sin(t),.03,1.1*cos(t)],.05,grey);b.link([0,.6,0],[.8*sin(t),.45,.8*cos(t)],.025,grey)}
   b.box(0,4.35,0,1.5,.06,.06,grey);for(const u of [-.52,.52]){b.box(u,4.6,.02,.62,.44,.2,dark,rot(0,-.08));b.box(u,4.6,.135,.55,.37,.02,lit(0xffe9c4,26),rot(0,-.08))}
   b.box(-1.9,.5,-.6,1.5,.8,.8,s(0x5f6d4e,3,.6,.2,.4));b.box(-1.9,.95,-.6,1.55,.06,.85,dark);b.cyl(-2.5,1.2,-.6,.05,.5,dark);b.box(-1.14,.55,-.6,.03,.4,.5,grey);b.wire([-1.2,.4,-.4],[0,1.2,0],.7,.02,dark,16)
  })
  obstacle(x,z,2.2,2.2)
 }
 yield
 // Thrown wide over road and grass: concrete, roof sheet, graphite. Water from the hoses stands between it.
 for(let k=0;k<1500;k++){const a=range(-2.75,-.4),d=38+46*rnd()**1.7,x=8+d*cos(a)*1.25,z=-6+d*sin(a),q=.035+.42*rnd()**4;if(z>-40||z<-92)continue;M('bit'+k%4,x,q*.22,z,q*range(1,1.7),q*.7,q,debris(pick(k%6===0?[0x24211f,0x3a2c25]:greys),1),rot(rnd()*6,rnd()*6,rnd()))}
 for(let k=0;k<150;k++){const x=range(-46,52),z=range(-84,-46),q=range(.35,1.5);M('slab'+k%5,x,.05,z,q,range(.06,.16),q*range(.5,.9),debris(pick(greys),1),rot(rnd()*6,range(-.12,.12),range(-.12,.12)))}
 for(let k=0;k<46;k++){const x=range(-40,44),z=range(-80,-45);M('graphite',x,.12,z,.25,.25,.6*range(.35,1),debris(0x17181a,1,.2,.5),rot(rnd()*6,rnd()<.3?.4:0,0))}
 for(let k=0;k<60;k++){const x=range(-44,48),z=range(-84,-46),q=range(.5,2);if(k%2)M('torn'+k%3,x,.12,z,q,q*.35,q,pick([steel,rust]),rot(rnd()*6,range(-.2,.2),range(-.2,.2)));else M('bent'+k%3,x,.12,z,q*.6,q*1.6,q*.6,pick([steel,rust]),rot(rnd()*6,PI/2+range(-.15,.15),rnd()*6))}
 {const water=s(0x0c0e10,3,.04,.05,1);for(const [x,z,r] of [[-15,-62.5,2.4],[-23.5,-60.5,1.7],[-11,-56,1.9],[2,-59,2.6],[13,-55,1.8],[-27,-71,1.5]])for(let i=0;i<5;i++)M('spill'+i%3,x+range(-.7,.7)*r,.028+i*.002,z+range(-.7,.7)*r,r*range(.7,1.5),.012,r*range(.5,1.1),water,rot(rnd()*6))}
 // The slope is too steep and too loose to walk on.
 yield
 // The slope is too steep to climb: block it row by row along its real outline.
 for(let z=-75;z<-36;z+=1.5){
  let l=1e3,r=-1e3
  for(let x=-45;x<60;x+=.5)if(Math.max(heap(x,z-.75),heap(x,z),heap(x,z+.75))>.75){l=Math.min(l,x);r=Math.max(r,x)}
  if(l<r)obstacle((l+r)/2,z,r-l,1.5)
 }
 if(packed)for(const [key,mesh] of Object.entries(b.baked))b.baked[key]=mesh.data.subarray(0,mesh.used)
}

/** Rubble in the shaft and on the floor of the reactor hall. The upper shield stands almost upright in it. */
export const shield={x:-.6,y:2.5,z:-.7,r:6.56,normal:norm([.3,.27,.93])}
export function hallHeap(x,z){
 const d=Math.hypot(x*.92,z-1),k=step(11.5,2.5,d)
 return k*(1.15+1.5*rough(x*.24+5,z*.24)+.6*rough(x*.8,z*.8+3))
}
export function hallRuin(b,late){
 const rnd=rng(1230426),range=(a,c)=>a+(c-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],M=b.shape.bind(b)
 const debris=(c,open=1,metal=0,r=.9)=>[...s(c,50,r,metal).slice(0,7),open]
 const greys=late?[0x71675a,0x5f564b,0x7d7364,0x4f4840]:[0x6d6962,0x59564f,0x7d786e,0x4a4843]
 const steel=debris(0x4b4742,1,.35,.62),rust=debris(late?0x5e3a26:0x4a3429,1,.25,.75),black=debris(0x17181a,1,.2,.5)
 const spot=(R=11.4)=>{for(;;){const a=rnd()*TAU,d=R*Math.sqrt(rnd()),x=d*cos(a),z=1+d*sin(a);if(Math.abs(x)<11.6&&z<11.6)return [x,z]}}
 const lying=(tilt=.3)=>rot(rnd()*6,range(-tilt,tilt),range(-tilt,tilt))
 for(let k=0;k<620;k++){const [x,z]=spot(),q=range(1,2.2);M('gravel'+k%3,x,hallHeap(x,z)-.04,z,q,q*range(.6,1.1),q,debris(pick(greys),range(.6,1)),lying(.25))}
 for(let k=0;k<1500;k++){const [x,z]=spot(12),q=.05+.4*rnd()**3;M('bit'+k%4,x,hallHeap(x,z)-q*.05,z,q*range(.7,1.6),q*range(.4,1),q*range(.7,1.5),debris(pick(greys),range(.7,1)),rot(rnd()*6,rnd()*6,rnd()*6))}
 for(let k=0;k<250;k++){
  const [x,z]=spot(10.6),w=range(.5,2.7),d=w*range(.4,1),t=range(.1,.3),y=hallHeap(x,z)+range(-.1,.4),A=lying(.55)
  M('slab'+k%5,x,y,z,w,t,d,debris(pick(greys),range(.7,1)),A)
  if(rnd()<.45)for(let i=0;i<4;i++){const len=range(.4,1.3);M('rebar'+Math.floor(rnd()*4),...add([x,y,z],mul(A[0],w*.32)),len,len,len,rust,rot(rnd()*6,range(.6,2.1),rnd()*6))}
 }
 for(let k=0;k<60;k++){const [x,z]=spot(9),q=range(.4,1.2);M('crag'+k%4,x,hallHeap(x,z),z,q,q*range(.5,.8),q*range(.7,1.2),debris(pick(greys),.9),rot(rnd()*6,rnd()*6,rnd()*6))}
 for(let k=0;k<210;k++){const [x,z]=spot(10.5),l=range(1,4.6),w=l*range(.12,.5);M('bent'+k%3,x,hallHeap(x,z)+range(.1,1.1),z,w,l,w,pick([steel,rust,rust]),rot(rnd()*6,range(.7,2.3),rnd()*6))}
 for(let k=0;k<26;k++){const [x,z]=spot(10),l=range(2,5.5);M('joist'+k%3,x,hallHeap(x,z)+.25,z,.26,.3,l,pick([steel,rust]),lying(.45))}
 for(let k=0;k<34;k++){const [x,z]=spot(11),q=range(.9,2.4);M('torn'+k%3,x,hallHeap(x,z)+.2,z,q,q*.6,q,pick([rust,steel]),lying(.7))}
 // Graphite blocks of the core: 25 × 25 × 60 cm with a bore.
 for(let k=0;k<150;k++){const [x,z]=spot(11),c=range(.35,1);M('graphite',x,hallHeap(x,z)+.1,z,.25,.25,.6*c,black,rot(rnd()*6,range(-.6,.6),rnd()*6))}
 // The shield, 15 degrees off the vertical, with the torn ends of the fuel channels.
 const N=shield.normal,X=norm(cross([0,1,0],N)),Z=cross(X,N),A=[X,N,Z],c=[shield.x,shield.y,shield.z],at=(u,h,v)=>add(add(add(c,mul(X,u)),mul(N,h)),mul(Z,v))
 M('drum',...c,13.12,1.9,13.12,debris(late?0x5a4436:0x37302b,.9,.3,.8),A)
 for(const h of [-.95,.95])M('rim',...at(0,h,0),12.96,.16,12.96,rust,A)
 for(let u=-6;u<6;u+=.47)for(let v=-6;v<6;v+=.47){
  if(u*u+v*v>37)continue
  const p=at(u+range(-.04,.04),.95,v+range(-.04,.04)),h=range(.12,.5)
  M('pipe',...add(p,mul(N,h/2)),.19,h,.19,pick([black,rust,steel]),A)
  if(rnd()<.42){
   // Channels tore off and hang down in a tangle.
   const len=range(.9,5.2),y=norm(add(add(mul(N,range(.5,1.1)),[0,-range(.2,1.3),0]),[range(-.4,.4),0,range(-.2,.2)])),x=norm(cross(y,[.2,.1,1]))
   M('bent'+Math.floor(rnd()*3),...add(p,mul(y,len*.5)),len*.4,len,len*.4,pick([rust,steel,black]),[x,y,cross(x,y)])
  }
 }
 // The walls did not stay whole either: blown out panels with a rim of bars, sheets and lagging that hang from them,
 // roof girders that slid down and lean on the heap.
 const pit=debris(0x0c0b0a,.25,0,1),inner=late?0x6d6558:0x514c45
 for(const e of [-1,1])for(const [z,y,w,h] of [[-15.5,9.6,4.6,3.6],[-9.4,15.8,5.4,4.4],[-4.2,7.4,3.4,2.6],[2.6,12.6,5.8,4.8],[8.4,8.2,3.2,3.4],[-22,13.4,4.4,5]]){
  const Z=z+e*1.9,X=e*11.05;for(let i=0;i<7;i++){const u=range(-.32,.32)*w,v=range(-.32,.32)*h;M('slab'+i%5,X+e*.05*i,y+v,Z+u,w*range(.4,.62),.16,h*range(.4,.62),pit,rot(e*PI/2+0,PI/2,range(-.6,.6)))}
  const n=Math.round((w+h)*4.4);for(let i=0;i<n;i++){const a=i/n*TAU+range(-.08,.08),q=1/Math.max(Math.abs(cos(a))/(w*.5),Math.abs(sin(a))/(h*.5))*range(.82,1.08),u=q*cos(a),v=q*sin(a),t=range(.25,1.05)
   M(i%3?'crag'+i%4:'slab'+i%5,X-e*range(-.1,.2),y+v,Z+u,t*range(.3,.6),t*range(.7,1.2),t,debris([inner,...greys][i%5],range(.7,1)),rot(range(0,6),range(-.5,.5),range(-.5,.5)))
   if(i%2){const L=range(.7,2);M('rebar'+i%4,X-e*.1,y+v*.97,Z+u*.97,L,L,L,rust,rot(range(0,6),range(.4,2.6),range(0,6)))}}
  for(let i=0;i<5;i++){const L=range(1.6,4.4);M('bent'+i%3,X-e*range(.1,.6),y-h*.42-L*.3,Z+range(-.5,.5)*w,L*.3,L,L*.3,pick([steel,rust,black]),rot(range(0,6),range(-.25,.25),range(-.25,.25)))}
  for(let i=0;i<3;i++){const q=range(1.2,3);M('torn'+i%3,X-e*range(.2,.7),y+range(-.7,.4)*h,Z+range(-.6,.6)*w,q,q*.7,q,pick([steel,rust]),rot(e*PI/2+range(-.4,.4),PI/2+range(-.6,.6),range(-.6,.6)))}
 }
 for(const [x,z,X,Y,Z] of [[4.2,5.5,10.9,14.5,1.5],[-5.6,-4,-10.9,17,-8.5],[6.5,-7,10.9,11,-13.5],[-3.5,8.5,-10.9,10.6,10.4]]){
  // A lattice girder: two booms and zigzag bracing.
  const p=[x,hallHeap(x,z)-.4,z],q=[X,Y,Z],d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),side=norm(cross(d,[0,1,0])),up=cross(side,d),len=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),on=(t,h)=>add(add(p,mul(d,t*len)),mul(up,h))
  for(const h of [-.55,.55])for(let i=0;i<6;i++)b.link(on(i/6,h),add(on((i+1)/6,h),[0,range(-.1,.1),0]),.15,i%2?rust:steel)
  for(let i=0;i<14;i++)b.link(on(i/14,i%2?.55:-.55),on((i+1)/14,i%2?-.55:.55),.075,rust)
  for(let i=0;i<4;i++){const c=on(range(.35,1),range(-.6,.6)),L=range(1.5,4);M('bent'+i%3,c[0],c[1]-L*.45,c[2],L*.2,L,L*.2,pick([black,steel]),rot(range(0,6),range(-.15,.15)))}
 }
 if(!late)for(let k=0;k<420;k++){const [x,z]=spot(6.8),q=range(.05,.34);M('bit'+k%4,x,hallHeap(x,z)+q*.1,z,q*1.4,q*.6,q,lit(pick([0xff3a06,0xff5a10,0xe02804]),range(.6,5)),rot(rnd()*6,rnd(),rnd()))}
}

/** What fell through the roof of the turbine hall beside Unit 4: concrete, purlins, crumpled sheet, dust and puddles. */
/** Fires on the deck of the turbine hall: x, z, radius. */
export const fires=[[20.5,89.5,2],[47.5,72,1.7],[-21,86,2]]
export function turbineRuin(b,{deck,front,back,west},late){
 const rnd=rng(26041986),range=(a,c)=>a+(c-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],M=b.shape.bind(b)
 const debris=(c,open=1,metal=0,r=.9)=>[...s(c,50,r,metal).slice(0,7),open]
 const greys=[0x7a766e,0x66625b,0x8a857a,0x57534c],steel=debris(0x55524c,1,.35,.62),rust=debris(0x553626,1,.25,.75),sheet=debris(0x6f7476,1,.35,.55)
 const top=(x,z)=>deck+step(1,.1,Math.hypot((x-1)/15,(z-62)/8.4))*(1.1+1.7*rough(x*.3,z*.3))
 const near=()=>{for(;;){const r=Math.sqrt(rnd()),a=rnd()*TAU,x=1+15*r*cos(a),z=62+8*r*sin(a);if(z>front+1.2)return [x,z]}}
 const far=()=>[1+(rnd()<.5?-1:1)*range(2,64)*rnd()**.6,range(front+2,back-2)]
 const flat=(t=.2)=>rot(rnd()*6,range(-t,t),range(-t,t))
 for(let k=0;k<240;k++){const [x,z]=near(),q=range(1,2);M('gravel'+k%3,x,top(x,z)-.04,z,q,q*.8,q,debris(pick(greys)),flat())}
 for(let k=0;k<900;k++){const w=k%3===0,[x,z]=w?far():near(),q=(w?.03:.05)+(w?.16:.4)*rnd()**3;M('bit'+k%4,x,(w?deck:top(x,z))+q*.15,z,q*1.4,q*.7,q,debris(pick(greys)),rot(rnd()*6,rnd()*6,rnd()*6))}
 for(let k=0;k<95;k++){const [x,z]=near(),w=range(.6,3);M('slab'+k%5,x,top(x,z)+range(0,.4),z,w,range(.1,.28),w*range(.4,1),debris(pick(greys)),flat(.6))}
 for(let k=0;k<44;k++){const [x,z]=near(),l=range(2,7);M('joist'+k%3,x,top(x,z)+.4,z,.24,.3,l,pick([steel,rust]),flat(.6))}
 for(let k=0;k<50;k++){const [x,z]=near(),l=range(1,4);M('bent'+k%3,x,top(x,z)+.4,z,l*.7,l,l*.7,pick([steel,rust]),rot(rnd()*6,range(.7,2.3),rnd()*6))}
 for(let k=0;k<60;k++){const w=k%2,[x,z]=w?far():near(),q=range(1.2,3.4);M('torn'+k%3,x,(w?deck:top(x,z))+(w?.12:.3),z,q,q*(w?.3:.6),q,pick([sheet,sheet,rust]),flat(w?.12:.6))}
 // Purlins and strips of cladding hang from the edge of the hole.
 for(let k=0;k<34;k++){const side=k%2?-1:1,x=1+side*range(12.5,15),z=range(front+2,front+22),l=range(1.4,5.5);if(k%3){const a=range(-.3,.3)+PI/2,c=range(-.45,.45);for(let i=0;i<3;i++)M('box',x-side*(.1+i*.12),31.6-l*(i+.5)/3,z+c*l*(i+.5)/9,range(.8,1.1),l/3+.03,.025,sheet,rot(a+i*.12,.1*i*side,c*.3))}else M('bent'+k%3,x-side*l*.2,31.6-l*.45,z,l*.3,l,l*.3,steel,rot(rnd()*6,range(-.3,.3),range(-.3,.3)))}
 // Smaller falls all over the end of the hall: plaster, roof slabs, felt and purlins, drifted dust between them.
 for(let k=0;k<(late?46:20);k++){
  const x=k<30?range(-46,72):range(72,190),z=k%3?back-range(1.5,9.5):range(front+2,back-3),r=range(.7,2.3)
  for(let i=0;i<5;i++){const a=rnd()*TAU,d=r*.6*rnd(),q=range(.7,1.5);M('gravel'+i%3,x+d*cos(a),deck-.05,z+d*sin(a),q,q*.42,q,debris(pick(greys)),rot(rnd()*6))}
  for(let i=0;i<44;i++){const a=rnd()*TAU,d=r*rnd()**.7,q=.04+.26*rnd()**3;M('bit'+i%4,x+d*cos(a),deck+q*.2+.12*(1-d/r),z+d*sin(a),q*1.4,q*.7,q,debris(pick(greys)),rot(rnd()*6,rnd()*6,rnd()*6))}
  for(let i=0;i<4;i++){const q=range(.35,1.4);M('slab'+(i+k)%5,x+range(-r,r)*.7,deck+range(.08,.24),z+range(-r,r)*.7,q,range(.06,.14),q*range(.5,1),debris(pick(greys)),flat(.3))}
  if(k%2)M('torn'+k%3,x+range(-1,1),deck+.13,z+range(-1,1),range(1,2.4),.34,range(1,2.2),pick([sheet,rust]),flat(.15))
  for(let i=0;i<2;i++)M('joist'+i,x+range(-1,1),deck+.16,z+range(-1,1),.09,.12,range(1.2,3.8),pick([rust,steel]),flat(.08))
 }
 if(late)return
 // Panels of the roof have come down on the operating aisle with their felt still burning.
 const black=debris(0x1b1917,1,.95,0),char=debris(0x2e2823,1,.9,0)
 const flame=(x,z,h,y=deck)=>{for(let i=0;i<3;i++)M('sheet',x,y+h/2-.05,z,h*.95,h,1,s(0xff7a20,54,1,0,.13+rnd()*.8),rot(i*PI/3+rnd()*.4))}
 for(const [x,z,r] of fires){
  for(let i=0;i<7;i++){const a=rnd()*TAU,d=r*rnd(),q=range(1,2.6);M('slab'+i%5,x+d*cos(a),deck+range(.1,.45),z+d*sin(a),q,range(.1,.2),q*range(.5,.9),i%3?char:debris(pick(greys)),flat(.45))}
  for(let i=0;i<6;i++)M('torn'+i%3,x+range(-r,r),deck+.2,z+range(-r,r),range(1,2.6),.5,range(1,2.2),i%2?black:sheet,flat(.25))
  for(let i=0;i<5;i++)M('joist'+i%3,x+range(-r,r)*.7,deck+range(.3,.7),z+range(-r,r)*.7,.16,.2,range(2,5.2),pick([steel,black]),flat(.35))
  for(let i=0;i<120;i++){const a=rnd()*TAU,d=r*1.7*rnd()**.6,q=.03+.22*rnd()**3;M('bit'+i%4,x+d*cos(a),deck+q*.2,z+d*sin(a),q*1.4,q*.7,q,i%5===0?lit(0xff4408,range(1,7)):i%2?black:debris(pick(greys)),rot(rnd()*6,rnd()*6))}
  for(let i=0;i<5;i++)M('spill'+i%3,x+range(-1,1)*r,deck+.014+.002*i,z+range(-1,1)*r,range(1.6,3.4),.012,range(1.2,3),s(0x14120f,3,.12,.1,1),rot(rnd()*6))
  for(let i=0;i<22;i++){const a=rnd()*TAU,d=r*.95*rnd();flame(x+d*cos(a),z+d*sin(a),range(.5,2.3)*(1.2-d/r),deck+.12)}
 }
 // Canvas hoses run from the hydrants on the south wall to each of the fires.
 const canvas=s(0xa79c80,28,.9,.02,2),brass=s(0xb0873f,3,.3,.85,2)
 for(const [i,[x,z,r]] of fires.entries()){const u=x+9+i*2,v=back-1.4,n=40,at=k=>{const t=k/n,w=Math.sin(t*PI);return [u+(x+r+1.7-u)*t+w*(1.3*Math.sin(t*8+i)+.5*Math.sin(t*19)),deck+(k<2?.9-.42*k:.05),v+(z+1.3-v)*t+w*.6*cos(t*11)]}
  for(let k=0;k<n;k++)b.link(at(k),at(k+1),.075,canvas);b.link(at(n),[x+r+1.1,deck+.35,z+1],.05,brass)}
 for(let k=0;k<150;k++){const [x,z]=near(),q=range(.05,.3);M('bit'+k%4,x,top(x,z)+.05,z,q*1.4,q*.6,q,lit(pick([0xff3a06,0xff5a10]),range(1,8)),rot(rnd()*6,rnd(),rnd()))}
}
