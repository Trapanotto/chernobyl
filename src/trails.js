// Where the lawns of Prypjat are worn in 1986: beaten paths from the doors to the play areas, short cuts across the
// corners, bare earth below benches and swings. The course of all of them is invented, only the habit is typical.
import {rng,sin,cos} from './math.js'
const hyp=Math.hypot
const worn={sandbox:2.6,swing:2.4,slide:2,climber:2.4,washing:2.2,domino:2.2,tennis:2.6,bars:2.2,beater:2,dumpster:2.8,pump:1.5,logs:1.9,dovecote:2,bench:1.5,column:1.6,truck:1.9,busstop:2.2}
/** spots: [x,z,x,z,radius,strength]; ways: walked short cuts as [x,z] lines. */
export function* beaten({items,houses,roads,free}){
 const R=rng(71903),spots=[],ways=[],cells=new Map(),key=(x,z)=>Math.floor(x/40)*65536+Math.floor(z/40),edges=[]
 let scanned=0
 for(const [w,p] of roads)for(let i=2;i<p.length;i+=2){
  if(++scanned%512===0)yield
  const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1],l=hyp(u-x,v-z);if(hyp((x+u)/2-120,(z+v)/2-60)>1300)continue
  for(let d=0;d<=l;d+=5){const X=x+(u-x)*d/l,Z=z+(v-z)*d/l,k=key(X,Z);cells.has(k)||cells.set(k,[]);cells.get(k).push([X,Z,w]);if(w<=5||d%15===0)edges.push([X,Z,w])}
 }
 const nearest=(x,z)=>{let best=null,d=1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of cells.get(key(x+i*40,z+j*40))||[]){const e=Math.sqrt((q[0]-x)**2+(q[1]-z)**2)-q[2]/2;if(e<d){d=e;best=q}}return best&&[best,d]}
 // A path never runs quite straight: it gives way a little to one side.
 function way(a,b,r,k,go=false){
  const l=hyp(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(l/5)),bow=(R()-.5)*Math.min(6,l*.16),wig=R()*6,line=[]
  for(let i=0;i<=n;i++){const t=i/n,o=bow*sin(t*Math.PI)+.5*sin(t*9+wig)*sin(t*Math.PI);line.push([a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*o,a[1]+(b[1]-a[1])*t-(b[0]-a[0])/l*o])}
  if(go&&!line.every(([x,z])=>free(x,z)))return false
  for(let i=1;i<line.length;i++)spots.push([...line[i-1],...line[i],r*(.85+.3*R()),k*(.86+.28*R())]);if(go)ways.push(line);return true
 }
 for(const o of items){
  if(++scanned%512===0)yield
  const r=worn[o.kind];if(!r)continue
  if(o.kind==='bench')spots.push([o.x+sin(o.a)*.7-cos(o.a)*.7,o.z+cos(o.a)*.7+sin(o.a)*.7,o.x+sin(o.a)*.7+cos(o.a)*.7,o.z+cos(o.a)*.7-sin(o.a)*.7,1.7,.95])
  else spots.push([o.x-cos(o.a)*r*.35,o.z+sin(o.a)*r*.35,o.x+cos(o.a)*r*.35,o.z-sin(o.a)*r*.35,r*1.25,1])
  const q=nearest(o.x,o.z);if(q&&q[1]>1.5&&q[1]<34&&(o.kind!=='bench'||q[1]<9))way([o.x,o.z],q[0],2.3,o.kind==='bench'?.7:.86)
 }
 // From the doors straight across to the next path.
 for(const {entry:e} of houses){
  if(++scanned%64===0)yield
  if(!e||hyp(e.x-120,e.z-60)>1100)continue
  for(const k of [-1,1]){const u=k*(12+R()*16),v=11+R()*22,b=[e.x+cos(e.a)*u+sin(e.a)*v,e.z-sin(e.a)*u+cos(e.a)*v],q=nearest(...b);if(q)way([e.x+sin(e.a)*3+k*2*cos(e.a),e.z+cos(e.a)*3-k*2*sin(e.a)],q[0],2.2,.85,true)}}
 // Short cuts between two paths.
 for(let i=0,n=0;i<5200&&n<250;i++){
  if(i%128===0)yield
  const a=edges[Math.floor(R()*edges.length)],c=cells.get(key(a[0]+(R()-.5)*110,a[1]+(R()-.5)*110));if(!c)continue
  const b=c[Math.floor(R()*c.length)],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<17||l>76||hyp(a[0]-110,a[1]-30)>820)continue
  // Only where the lawn lies between them all the way.
  let ok=true;for(let j=1;j<8&&ok;j++){const x=a[0]+(b[0]-a[0])*j/8,z=a[1]+(b[1]-a[1])*j/8,q=nearest(x,z);if(!free(x,z)||q&&q[1]<(j===1||j===7?.4:1.6))ok=false}
  if(ok&&way(a,b,2.5,.72+.3*R(),true))n++
 }
 // The wide lawns of the centre are crossed in every direction, between paving and paths alike.
 for(let i=0,n=0;i<4000&&n<95;i++){
  if(i%64===0)yield
  const t=R()*6.283,q=40+R()*330,x=70+sin(t)*q,z=20+cos(t)*q,a=nearest(x,z);if(!a||a[1]<5)continue
  const w=R()*6.283,l=30+R()*55,b=[x+sin(w)*l,z+cos(w)*l],e=nearest(...b);if(!e||hyp(e[0][0]-a[0][0],e[0][1]-a[0][1])<22)continue
  if(way(a[0],[x,z],2.4,.8+.2*R(),true)){if(way([x,z],e[0],2.4,.8+.2*R(),true))n++}
 }
 return {spots,ways}
}
