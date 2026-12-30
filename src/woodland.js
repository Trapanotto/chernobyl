// Trees of the town and its surroundings. In 1986 young planted rows and open
// courtyards, in 2019 a self-sown forest between the blocks. Positions between
// the mapped woods are interpretations, see SOURCES.md.
import {rng,sin,cos} from './math.js'
const floor=Math.floor
function sample(i,j,seed){
 const v=Math.sin(i*127.1+j*311.7+seed*74.7)*43758.5453
 return v-floor(v)
}
function interpolate(u,v,a,b,c,d){
 const s=u*u*(3-2*u),t=v*v*(3-2*v)
 return (a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t
}
/** Smooth value noise in the range 0 to 1. */
export function drift(x,z,seed=0){
 const i=floor(x),j=floor(z)
 return interpolate(x-i,z-j,sample(i,j,seed),sample(i+1,j,seed),sample(i,j+1,seed),sample(i+1,j+1,seed))
}
// Consecutive candidates along a forest row usually share the same four
// lattice corners. Cache just that cell for the duration of this scan.
function rowNoise(scale,seed){
 let left,top,a,b,c,d
 return (x,z)=>{
  x/=scale;z/=scale
  const i=floor(x),j=floor(z)
  if(left!==i||top!==j){
   left=i;top=j
   a=sample(i,j,seed);b=sample(i+1,j,seed)
   c=sample(i,j+1,seed);d=sample(i+1,j+1,seed)
  }
  return interpolate(x-i,z-j,a,b,c,d)
 }
}
// Visit only rows crossed by an edge. Keep the centre comparison explicit
// so horizontal edges and vertices on a scan line obey the same parity rule.
export function rowCuts(rows,p,top,step,offset=0){
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const a=p[i+1],b=p[j+1]
   if(a===b)continue
   const start=Math.max(offset,floor((Math.min(a,b)-top)/step))
   const end=Math.min(offset+rows.length-1,floor((Math.max(a,b)-top)/step))
   for(let row=start;row<=end;row++){
     const z=top+(row+.5)*step
     if((a>z)!==(b>z))(rows[row-offset]??=[]).push((p[j]-p[i])*(z-a)/(b-a)+p[i])
   }
 }
}
/** Occupancy raster. Bits: 1 building or water, 2 road, 4 paving, 8 woods. */
export class Raster {
 constructor(l,t,r,b,cell){
  Object.assign(this,{l,t,cell,w:Math.ceil((r-l)/cell),h:Math.ceil((b-t)/cell)})
  this.data=new Uint8Array(this.w*this.h)
 }
 at(x,z){
  const i=floor((x-this.l)/this.cell),j=floor((z-this.t)/this.cell)
  return i<0||j<0||i>=this.w||j>=this.h?0:this.data[j*this.w+i]
 }
 polygon(p,bit){
  // Even-odd spans per row of cell centres.
  let low=Infinity,high=-Infinity
  for(let i=1;i<p.length;i+=2){low=Math.min(low,p[i]);high=Math.max(high,p[i])}
  const from=Math.max(0,floor((low-this.t)/this.cell)),to=Math.min(this.h-1,floor((high-this.t)/this.cell))
  if(from>to)return
  const rows=p.length>=32?new Array(to-from+1):null
  if(rows)rowCuts(rows,p,this.t,this.cell,from)
  const pair=[]
  for(let row=from;row<=to;row++){
   const cuts=rows?rows[row-from]:pair
   if(!cuts)continue
   if(!rows){
    const z=this.t+(row+.5)*this.cell
    cuts.length=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z))cuts.push((p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])
   }
   if(cuts.length===2){
    if(cuts[0]>cuts[1]){const x=cuts[0];cuts[0]=cuts[1];cuts[1]=x}
   }else if(cuts.length>2)cuts.sort((a,b)=>a-b)
   for(let k=0;k+1<cuts.length;k+=2){
    const a=Math.max(0,Math.ceil((cuts[k]-this.l)/this.cell-.5)),e=Math.min(this.w-1,floor((cuts[k+1]-this.l)/this.cell-.5))
    for(let i=a;i<=e;i++)this.data[row*this.w+i]|=bit
   }
  }
 }
 line(x,z,u,v,half,bit){
  const len=Math.hypot(u-x,v-z)||1,a=(u-x)/len,b=(v-z)/len
  // A swept road or building edge is convex. Its centre scan has at
  // most two crossings, so it needs neither a cut list nor a sort.
  const p=[x-b*half-a*half,z+a*half-b*half,u-b*half+a*half,v+a*half+b*half,u+b*half+a*half,v-a*half+b*half,x+b*half-a*half,z-a*half-b*half]
  const low=Math.min(p[1],p[3],p[5],p[7]),high=Math.max(p[1],p[3],p[5],p[7])
  const from=Math.max(0,floor((low-this.t)/this.cell)),to=Math.min(this.h-1,floor((high-this.t)/this.cell))
  for(let row=from;row<=to;row++){
   const centre=this.t+(row+.5)*this.cell
   let left=Infinity,right=-Infinity
   for(let i=0,j=6;i<8;j=i,i+=2){
    if((p[i+1]>centre)===(p[j+1]>centre))continue
    const cut=(p[j]-p[i])*(centre-p[i+1])/(p[j+1]-p[i+1])+p[i]
    left=Math.min(left,cut);right=Math.max(right,cut)
   }
   const start=Math.max(0,Math.ceil((left-this.l)/this.cell-.5)),end=Math.min(this.w-1,floor((right-this.l)/this.cell-.5))
   const base=row*this.w
   for(let i=start;i<=end;i++)this.data[base+i]|=bit
  }
 }
}
const core={l:-1290,r:1330,t:-930,b:1160}
/** Fill the batch with trees. `keep(x,z)` reports areas composed elsewhere. */
export function* plantCity(b,late,{blocks,water,woods,paving,roads,verges,places,keep}){
 const R=rng(9021),mask=new Raster(core.l-20,core.t-20,core.r+20,core.b+20,2),wide=new Raster(-3500,-3500,3500,3500,4)
 let scanned=0
 for(const {p} of blocks){
  if(++scanned%64===0)yield
  for(const map of [mask,wide]){
   map.polygon(p,1)
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)map.line(p[j],p[j+1],p[i],p[i+1],2.6,1)
  }
 }
 yield
 for(const p of water){mask.polygon(p,1);wide.polygon(p,1)}
 for(const p of woods){mask.polygon(p,8);wide.polygon(p,8)}
 for(const p of paving)mask.polygon(p,4)
 let segments=0
 for(const [w,p] of roads)for(let i=2;i<p.length;i+=2){
  if(++segments%128===0)yield
  mask.line(p[i-2],p[i-1],p[i],p[i+1],w/2+(w>5?2.4:w>3?1.3:.3),w>3?2:4)
  wide.line(p[i-2],p[i-1],p[i],p[i+1],w/2+7,2)
  // Swept paths of the inhabited town. After decades the forest stands on them as well.
  if(!late)mask.line(p[i-2],p[i-1],p[i],p[i+1],w/2+.9,16)
 }
 yield
 // Keep arrival points and their first line of sight open.
 for(const p of places){
  const len=late?46:60
  mask.line(p.x,p.z,p.x+sin(p.yaw)*len,p.z-cos(p.yaw)*len,late?5.2:9,1)
 }
 const tone=(x,z,f=1,shade=R())=>{const k=.9+.2*shade,y=(drift(x/23,z/23,5)-.5)*.13;return [k*f*(1+y),k*f,k*f*(1-y*.6)]}
 function put(kind,x,z,h,{tint,full,autumn}={}){
  if(!late&&mask.at(x,z)&16)return
  if(!late&&kind!=='pine'&&kind!=='shrub'){
   // Late April: some crowns are still nearly bare, the rest in thin, light leaf.
   const q=R(),[r,g,b]=tint||tone(x,z)
   autumn=0
   full=q<.35?.06+.14*R():.24+.36*R()
   tint=kind==='birch'||kind==='young'?[r*.88,g*1.17,b*.8]:[r*1.04,g*1.12,b*.86]
  }
  // Always advance both draws to preserve the placement of later trees.
  const seed=R()*97,shade=R()
  b.tree(kind,x,-.06,z,h,{seed,full,autumn,tint:tint??tone(x,z,1,shade)})
 }
 // Late in the season the green has turned grey-olive.
 const olive=(x,z)=>{const [r,g,b]=tone(x,z,.88);return [r*1.02,g*.9,b*.98]}
 const gold=(x,z)=>!late?0:Math.min(.97,Math.max(.04,.5+2.1*(drift(x/47,z/47,2)-.47)+.4*(R()-.5)))
 // Turned birches glow in clear yellow. The others stay grey-olive.
 const birch=(x,z,a)=>{const [r,g,b]=tone(x,z);return a>.45?[r*1.1,g*1.02,b*.72]:[r*.9,g*.8,b*.86]}
 function wild(x,z,h,wood,under=true){
  // Pines gather on the sandy edges, poplars and birches on broken ground.
  const q=R(),dry=drift(x/74,z/74,9)
  if(q<(wood?.18+.62*dry:.05+.24*dry))put('pine',x,z,h*1.06,{tint:(([r,g,b])=>[r*.86,g*.94,b*1.02])(tone(x,z,.9))})
  else if(q<.68){const a=gold(x,z);put('birch',x,z,h*(.8+.45*R()),{autumn:a,tint:birch(x,z,a),full:R()<.17?.05+.2*R():R()<.25?.4+.25*R():.75+.25*R()})}
  else if(q<.86)put('poplar',x,z,h*1.13,{autumn:gold(z,x)*.8,tint:olive(x,z),full:.8+.2*R()})
  else put('maple',x,z,h*.86,{autumn:gold(x+40,z),full:.75+.25*R()})
  if(under&&R()<.52){
   const a=R()*6.28,d=2.2+R()*2.6,u=x+cos(a)*d,v=z+sin(a)*d
   if(!(mask.at(u,v)&3))put('shrub',u,v,1.1+2.7*R()**1.6,{autumn:gold(u,v)*.8,full:.6+.4*R()})
  }
 }
 for(const [x,z] of verges){
  if(mask.at(x,z)&3||keep(x,z))continue
  const row=drift(x/160,z/160,3)
  if(late){
   if(R()<.88)put(row<.5?'poplar':row<.72?'maple':'birch',x,z,(row<.5?13:10.5)+R()*4.5,{autumn:gold(x,z),tint:olive(x,z),full:.78+.22*R()})
  }else if(R()<.8)put(row<.5?'poplar':'young',x,z,row<.5?5.4+R()*2.8:3.6+R()*2.1,{full:.8,tint:tone(x,z,1.1)})
 }
 // One jittered candidate per cell avoids both clumps and visible rows.
 const step=late?6.7:9.3,cover=rowNoise(38,1)
 for(let gz=core.t;gz<core.b;gz+=step)for(let gx=core.l;gx<core.r;gx+=step){
  if(gx===core.l&&++scanned%5===0)yield
  const x=gx+(R()*.92+.04)*step,z=gz+(R()*.92+.04)*step,m=mask.at(x,z)
  if(m&3||keep(x,z))continue
  if(m&8){
   if(R()<(late?.86:.72))wild(x,z,(late?11:8.5)+R()*7.5,true)
   // Saplings and brush fill the gaps between the stems.
   if(late&&R()<.5){const u=x+(R()-.5)*step,v=z+(R()-.5)*step;if(!(mask.at(u,v)&7))R()<.3?put('pine',u,v,2+R()*3.4):put('shrub',u,v,1.3+R()*2.6,{autumn:gold(u,v)*.6,full:.4+.6*R(),tint:olive(u,v)})}
   continue
  }
  if(m&4){
   if(late){
    // On the squares poplars seed themselves in groups. The slabs between them stay open.
    const group=drift(x/17,z/17,14)
    if(group>.6&&R()<.7)put('poplar',x,z,7+R()*7,{autumn:.15+.5*R(),tint:olive(x,z),full:.8+.2*R()})
    else if(R()<(group>.5?.16:.035))put('shrub',x,z,.6+1.5*R(),{autumn:.5+.4*R(),full:.5+.4*R()})
   }
   continue
  }
  const open=cover(x,z)*.68+drift(x/13,z/13,7)*.32
  if(late){
   if(R()<Math.min(.93,(open-.27)*2.7))wild(x,z,6.5+R()*5.5+open*7,false)
   else if(R()<.17)put('shrub',x,z,.8+2.4*R()**2,{autumn:gold(x,z)*.7,full:.55+.45*R()})
  }else if(R()<.052+.1*Math.max(0,open-.52)){
   const q=R()
   if(q<.46)put('young',x,z,3.1+R()*2.4,{full:.82,tint:tone(x,z,1.1)})
   else if(q<.6)put('poplar',x,z,4.6+R()*3,{full:.8,tint:tone(x,z,1.12)})
   else if(q<.74)put('birch',x,z,5.4+R()*3.4,{full:.8,tint:tone(x,z,1.08)})
   else if(q<.8)put('pine',x,z,6+R()*4)
   else put('shrub',x,z,.8+R()*1.1,{tint:tone(x,z,1.05)})
  }
 }
 // The plain is wooded to the horizon. Spacing grows with distance.
 const broad=rowNoise(190,4),fine=rowNoise(52,6),pines=rowNoise(210,8)
 for(let gz=-3440;gz<3440;){
  if(++scanned%12===0)yield
  const row=Math.max(0,Math.abs(gz-100)-900)
  let gx=-3440
  while(gx<3440){
   const away=Math.max(row,Math.max(0,Math.abs(gx)-1200)),gap=11.5+away*.0105
   const x=gx+R()*gap,z=gz+(R()-.5)*gap*1.35;gx+=gap*1.28
   if(x>core.l&&x<core.r&&z>core.t&&z<core.b)continue
   const m=wide.at(x,z);if(m&3)continue
   const open=broad(x,z)*.7+fine(x,z)*.3
   if(!(m&8)&&R()>(late?(open-.2)*2.4:(open-.52)*2.2))continue
   const h=10+R()*7+open*4
   if(R()<.32+.5*pines(x,z))put('pine',x,z,h*1.1,{tint:tone(x,z,.92)})
   else {const a=gold(x,z);put(R()<.8?'birch':'poplar',x,z,h*(.8+.4*R()),{autumn:late?a:.02,tint:late?birch(x,z,a):tone(x,z)})}
  }
  gz+=11.5+row*.0105
 }
}
/** Red Forest (Рудий ліс) fallout plume intensity west of Unit 4 in April 1986. */
export function redForestPlume(x,z){
 if(x>=-230)return 0
 const dz=Math.abs(z+12),halfWidth=220+(-230-x)*.42
 if(dz>=halfWidth)return 0
 return Math.min(1,(1-dz/halfWidth)*1.6)*Math.min(1,(-230-x)/45)
}
/** Woods around the power station. Pines to the west, mixed forest beyond the canals. */
export function* plantSite(b,late,waters,era=late?2:0){
 const broad=rowNoise(170,4),fine=rowNoise(47,6),pines=rowNoise(210,8)
 const R=rng(5519),wet=(x,z)=>waters.some(([u,v,w,d])=>Math.abs(x-u)<w/2+9&&Math.abs(z-v)<d/2+9)
 let scanned=0
 for(let z=-2300;z<3300;){
  if(++scanned%8===0)yield
  const row=Math.max(0,-420-z,z-745);let x=-2500
  while(x<4300){
   const away=Math.max(row,-330-x,x-2360),gap=9.5+Math.max(0,away)*.0125,u=x+R()*gap,v=z+(R()-.5)*gap*1.2;x+=gap*1.25
   if(away<14||wet(u,v))continue
   const open=broad(u,v)*.7+fine(u,v)*.3,near=1-Math.min(1,away/90)
   if(R()>(late?(open-.12)*2.7:(open-.26)*2.3)-near*.25)continue
   const h=9.5+R()*7+open*4-near*3,k=.88+.2*R(),west=u<-300?.34:0,tint=late?[k*.92,k*.82,k*.87]:[k,k,k]
   const p=era===1?redForestPlume(u,v):0
   const pTint=p>.08?[k*(1+.68*p),k*(1-.46*p),k*(1-.72*p)]:null
   if(R()<.3+west+.35*pines(u,v))b.tree('pine',u,-.1,v,h*1.1,{seed:R()*97,...(pTint?{autumn:Math.max(.85,p),full:.85,tint:pTint}:{tint:[k*.95,k*.95,k*.92]})})
   else b.tree(R()<.8?'birch':'poplar',u,-.1,v,h,{seed:R()*97,autumn:pTint?Math.max(.85,p):late?.15+.75*R():0,full:pTint?.85:late?1:.2+.35*R(),tint:pTint||(late?tint:[tint[0]*.86,tint[1]*1.12,tint[2]*.8])})
   // Scrub closes the forest edge, where bare trunks would show the sky behind.
   if(near>.1&&R()<.75)b.tree('shrub',u+R()*6-3,-.1,v+R()*6-3,2+R()*2.6,{seed:R()*97,autumn:pTint?Math.max(.85,p):late?.4*R():0,tint:pTint||[k*.8,k*.82,k*.8]})
  }
  z+=9.5+row*.0125
 }
}
