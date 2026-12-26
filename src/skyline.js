// Prypjat skyline icons (Soviet rooftop coat-of-arms crests on the seven
// 16-storey towers, steel rooftop slogan trusses on the two 9-storey blocks
// flanking Central Square) and the Prypjat river boathouse / yacht club
// (OSM way 279285777). Positions derive from OSM footprints; crest geometry,
// slogan layout, jetty and boat hulls are historical model reconstructions.
import {surface as s,lit} from './geometry.js'
import {PI,TAU,sin,cos,rot} from './math.js'
const H=PI/2

export const boathouse={id:279285777,x:1328.7,z:-190.4}
export const inBoathouseArea=(x,z)=>Math.hypot(x-1345,z+193)<48
export const skylineViews={
 bootshaus:{site:true,city:true,x:1352,z:-168,y:0,yaw:Math.atan2(1357-1352,-168-(-195)),pitch:.05}
}

// Only block the two wooden boat cradles ashore (away from entry.out at 1308.1,-190.5).
export function boathouseBlock(x,z){
 if(Math.hypot(x-1353.3,z+195)>5.2)return false
 for(const [bx,bz] of [[1353.5,-192],[1353.0,-198]]){
  if(Math.abs(x-bx)<1.35&&Math.abs(z-bz)<2.4)return true
 }
 return false
}

const steel=late=>s(late?0x6b412b:0x52575a,late?4:2,.48,.52,.5)
const rust=s(0x7a472d,22,.78,.34,.45)
const dark=s(0x232729,9,.58,.12,.32)
const timber=late=>s(late?0x5c4f41:0x8a643d,late?4:27,.66,.06,.45)
const concrete=s(0x9a988f,0,.8,.05,.25)
const cream=s(0xe2dccb,3,.56,.06,.35)
const buoyRed=s(0xb52d22,3,.46,.08,.35)
const rope=s(0x9a8966,28,.9,0,.5)

// Ukrainian Cyrillic uppercase stroke glyphs on an 8×8 grid (0..8 x, 0..8 y).
const strokes={
 А:['004880','2464'],
 Б:['000888','04646000'],
 В:['000868866404','64826000'],
 Г:['000888'],
 Д:['00028280','12277772'],
 Е:['80000888','0464'],
 З:['173868866434','64826011'],
 И:['08008880'],
 І:['4048','2868','2060'],
 Й:['08008880','294769'],
 К:['0008','880480'],
 Л:['00288880'],
 М:['0008448880'],
 Н:['0008','8088','0484'],
 О:['200206286886826020'],
 П:['00088880'],
 Р:['000868866404'],
 С:['8668280602206082'],
 Т:['0888','4840'],
 У:['0844','88442000'],
 Х:['0088','0880'],
 Ш:['08008088','4840'],
 Щ:['08008088','4840','7080'],
 Ю:['0008','0434','403236487886827040'],
 Я:['808828062484'],
 ',':['424020'],
 '—':['1474']
}

function sloganTruss(b,text,letterH,pitch,late){
 const B=b.box.bind(b),L=b.link.bind(b)
 const frame=steel(late)
 const letterMat=late?rust:s(0xb82e22,4,.42,.22,.32)
 const total=(text.length-1)*pitch
 // Horizontal top & bottom truss chords.
 B(0,.35,0,total+1.8,.09,.1,frame)
 B(0,.35+letterH,0,total+1.8,.09,.1,frame)
 // Support posts & rear diagonal roof backstays every ~4.5 m.
 const step=Math.max(1,Math.round(4.5/pitch))
 for(let i=0;i<text.length;i+=step){
  const u=(i-(text.length-1)/2)*pitch
  B(u,(letterH+.8)/2,0,.09,letterH+.8,.09,frame)
  L([u,letterH+.1,0],[u,0,-1.85],.075,frame)
 }
 // End posts if not already placed.
 const end=(text.length-1)/2*pitch
 for(const sgn of [-1,1]){
  B(sgn*end,(letterH+.8)/2,0,.09,letterH+.8,.09,frame)
  L([sgn*end,letterH+.1,0],[sgn*end,0,-1.85],.075,frame)
 }
 const sx=letterH*.11,sy=letterH/8
 for(let k=0;k<text.length;k++){
  const ch=text[k]
  if(ch===' ')continue
  const x=(k-(text.length-1)/2)*pitch
  const tilt=late&&(k===7||k===24)?.14*(k===7?1:-1):0
  b.group(x,.38,0,rot(0,0,tilt),()=>{
   for(const path of strokes[ch]||[]){
    const pt=j=>[(Number(path[j])-4)*sx,Number(path[j+1])*sy,.12]
    for(let j=2;j<path.length;j+=2)L(pt(j-2),pt(j),.15,letterMat,.12)
   }
  })
 }
}

// Rooftop steel crest & Soviet coat-of-arms wreath atop 16-storey towers.
function roofCrest(b,late,seed){
 const B=b.box.bind(b),L=b.link.bind(b)
 const frame=steel(late)
 const crestRed=late?rust:s(0xb52b20,3,.42,.2,.32)
 const crestGold=late?s(0x7c6142,4,.72,.28,.4):s(0xd8a83c,2,.32,.66,.4)
 const beacon=late?dark:lit(0xff2814,3.4)
 // Steel portal frame stanchions, horizontal crossbars & diagonal backstays.
 for(const sx of [-2.4,2.4]){
  B(sx,2.7,0,.14,5.4,.14,frame)
  L([sx,4.4,0],[sx,0,-2.6],.08,frame)
  b.shape('globe',sx,5.55,0,.24,.24,.24,beacon)
 }
 for(const sx of [-1.35,1.35]){
  B(sx,2.5,0,.1,5.0,.1,frame)
  L([sx,3.8,0],[sx,0,-2.1],.07,frame)
 }
 for(const [y,w,t] of [[.8,4.9,0],[2.9,4.9,late&&seed%2===0?.06:0],[5.1,4.9,0]]){
  B(0,y,0,w,.12,.12,frame,rot(0,0,t))
 }
 // Outer red wreath ring & inner gold rim standing upright in XY facing +Z.
 b.shape('ring',0,2.95,.14,3.5,.16,3.5,crestRed,rot(0,H))
 b.shape('ring',0,2.95,.16,2.55,.12,2.55,crestGold,rot(0,H))
 // 10 radial wheat-sheaf bars around the annulus.
 for(let i=0;i<10;i++){
  const a=i*TAU/10
  L([1.22*cos(a),2.95+1.22*sin(a),.15],[1.68*cos(a),2.95+1.68*sin(a),.15],.09,crestGold,.08)
 }
 // Crossed hammer & sickle inside the wreath.
 L([-.52,2.42,.18],[.48,3.42,.18],.11,crestGold,.09)
 L([.24,3.58,.18],[.66,3.16,.18],.2,crestGold,.12)
 for(let i=0;i<7;i++){
  const a0=-.9+i*.42,a1=a0+.42
  L([.68*cos(a0),2.95+.68*sin(a0),.2],[.68*cos(a1),2.95+.68*sin(a1),.2],.09,crestGold,.08)
 }
 L([-.42,2.52,.2],[-.66,2.28,.2],.12,crestGold,.09)
 // Five-pointed red star crowning the emblem.
 for(let i=0;i<5;i++){
  const a=H+i*TAU/5
  L([0,4.95,.2],[.46*cos(a),4.95+.46*sin(a),.2],.11,crestRed,.09)
 }
}

// ~4.4 m Soviet duralumin motorboat (Прогресс-4 / Казанка style) along local Z.
function motorboat(b,late,hullHex,sunken=false,upturned=false){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const hull=late?s(0x6d5646,4,.76,.22,.4):s(hullHex,3,.42,.24,.38)
 const trim=late?rust:cream
 const bench=timber(late)
 const tilt=upturned?rot(0,0,PI):sunken?rot(.15,.12,.22):rot()
 const oy=upturned?.68:sunken?-.08:.02
 b.group(0,oy,0,tilt,()=>{
  // Keel & floor hull plating.
  B(0,.12,0,1.42,.14,3.1,hull)
  // Tapered bow section pointing toward +Z.
  L([-.7,.22,1.5],[0,.28,2.35],.16,hull,.24)
  L([.7,.22,1.5],[0,.28,2.35],.16,hull,.24)
  L([-.66,.48,1.5],[0,.54,2.35],.14,trim,.14)
  L([.66,.48,1.5],[0,.54,2.35],.14,trim,.14)
  // Foredeck triangular cover.
  B(0,.46,1.35,1.36,.08,.9,trim)
  // Side gunwales & stern transom.
  for(const sx of [-.71,.71]){
   B(sx,.36,0,.09,.44,3.1,hull)
   B(sx,.58,0,.11,.06,3.15,trim)
  }
  B(0,.36,-1.55,1.48,.46,.1,hull)
  // Wooden bench thwarts.
  for(const tz of [-.75,.15,.85])B(0,.33,tz,1.32,.05,.32,bench)
  // Windshield frame in 1986 upright boats.
  if(!late&&!upturned){
   B(0,.74,.92,1.28,.34,.04,s(0x6e98a6,9,.16,.5,.4),rot(0,-.28))
   B(0,.91,.87,1.32,.04,.05,cream)
  }
  // Stern outboard motor cowling (Вихрь).
  B(0,.58,-1.74,.32,.34,.36,late?rust:buoyRed)
  C(0,.28,-1.74,.06,.48,late?rust:dark)
 })
}

export function skylineExterior(b,late,{houses,inside,segments}){
 // 1) Soviet rooftop crests atop all seven 16-storey residential point-block towers.
 for(const h of houses){
  if(h.n!==16)continue
  let cx=0,cz=0
  const nPts=h.p.length/2
  for(let i=0;i<h.p.length;i+=2){cx+=h.p[i];cz+=h.p[i+1]}
  cx/=nPts;cz/=nPts
  const E=h.n*3.05+.58
  const dx=77-cx,dz=-18-cz,len=Math.hypot(dx,dz)||1
  const ux=dx/len,uz=dz/len,ang=Math.atan2(ux,uz)
  for(const sgn of [-1,1]){
   let put=false
   for(let d=16;d>=0;d-=1){
    const px=cx+sgn*ux*d,pz=cz+sgn*uz*d
    if([[0,0],[2.2,0],[-2.2,0],[0,1.4],[0,-1.4]].every(([p,q])=>inside(h,px+p,pz+q))){
     b.group(px,E,pz,rot(sgn>0?ang:ang+PI),()=>roofCrest(b,late,h.key+sgn))
     put=true
     break
    }
   }
   if(!put)b.group(cx,E,cz,rot(sgn>0?ang:ang+PI),()=>roofCrest(b,late,h.key+sgn))
  }
 }

 // 2) Nine-storey Central Square rooftop slogan trusses (175495067 & 84141610).
 const mountSlogan=(id,minLen,text,letterH,pitch)=>{
  const h=houses.find(q=>q.id===id)
  if(!h)return
  const E=h.n*3.05+.58
  let best=null
  segments(h.p,(x,z,u,v,len,a)=>{
   if(len<minLen)return
   const mx=(x+u)/2,mz=(z+v)/2
   let out=a
   if(inside(h,mx+sin(out)*.8,mz+cos(out)*.8))out+=PI
   // Prefer segment whose outward normal faces Central Square (77, -18).
   const toSq=((77-mx)*sin(out)+(-18-mz)*cos(out))/Math.hypot(77-mx,-18-mz)
   if(!best||toSq>best.toSq)best={mx,mz,out,len,toSq}
  },true)
  if(!best)return
  // Recess 0.75 m inward onto the roof slab from the parapet edge.
  const px=best.mx-sin(best.out)*.75,pz=best.mz-cos(best.out)*.75
  b.group(px,E,pz,rot(best.out),()=>sloganTruss(b,text,letterH,pitch,late))
 }
 mountSlogan(175495067,60,'ХАЙ БУДЕ АТОМ РОБІТНИКОМ, А НЕ СОЛДАТОМ',1.65,1.5)
 mountSlogan(84141610,32,'МИРНИЙ АТОМ',1.75,1.7)

 // 3) River Boathouse & Yacht Club slipway, mooring jetty and boats (279285777).
 const B=b.box.bind(b),C=b.cyl.bind(b)
 const deckY=-.35,jetMat=timber(late),postMat=steel(late)
 // Sloping concrete launch ramp from yard east toward the river edge.
 b.group(1356.5,-.42,-196.5,rot(0,0,-.14),()=>{
  B(0,0,0,10.5,.28,8.5,concrete)
 })
 // 13 m wooden/steel mooring jetty extending east over the river (-1.1 m water).
 b.group(1364.5,0,-196.5,rot(),()=>{
  B(0,deckY,0,13.0,.14,2.8,jetMat)
  for(const px of [-5.5,-1.8,1.8,5.5]){
   for(const pz of [-1.15,1.15])C(px,-.95,pz,.12,1.25,postMat)
   // Mooring bollard.
   C(px,deckY+.18,1.12,.09,.28,dark)
  }
  // Life-preserver post at the east tip of the jetty.
  C(5.8,deckY+.65,-1.05,.05,1.3,postMat)
  b.shape('ring',5.8,deckY+1.05,-.95,.56,.08,.56,late?rust:buoyRed,rot(0,H))
  if(!late)for(const rx of [-5.5,5.5])B(rx,deckY+.09,-1.05,.18,.12,.35,rope)
 })
 // Two motorboats on wooden cradles ashore (blocked by boathouseBlock).
 for(const [bx,bz,col,flip] of [[1353.5,-192,0x3f7ca0,false],[1353.0,-198,0xb84632,late]]){
  b.group(bx,0,bz,rot(.24),()=>{
   for(const cz of [-1.1,1.1])B(0,.14,cz,1.5,.28,.22,jetMat)
   motorboat(b,late,col,false,flip)
  })
 }
 // Two motorboats moored alongside the jetty over the water (level -1.1 m).
 b.group(1364.5,-1.08,-193.6,rot(H+.08),()=>motorboat(b,late,0x2f6d96,false,false))
 b.group(1366.2,late?-1.22:-1.08,-199.4,rot(H-.12),()=>motorboat(b,late,0xb83c2a,late,false))
}

// Interior for the primary workshop bay of the Boathouse (279285777).
export function boathouseRoom(spec,c,k){
 const {b,B,C,L,m,late,obstacles}=spec
 if(m.b.id!==boathouse.id||k!=='work'||c.i!==0)return false
 const standMat=timber(late),rackMat=steel(late)
 // Upturned boat hull resting on two wooden repair sawhorses (clear of center spawn).
 const hx=c.x+3.4,hz=c.z
 b.group(hx,0,hz,rot(H),()=>{
  for(const sz of [-1.15,1.15]){
   B(0,.78,sz,1.55,.09,.12,standMat)
   for(const sx of [-.62,.62]){
    L([sx,.76,sz-.2],[sx+.04*Math.sign(sx),0,sz-.32],.06,standMat)
    L([sx,.76,sz+.2],[sx+.04*Math.sign(sx),0,sz+.32],.06,standMat)
   }
  }
  b.group(0,.84,0,rot(),()=>motorboat(b,late,0x3c789a,false,true))
 })
 obstacles.push([hx-2.35,hz-.95,hx+2.35,hz+.95])
 // Wall rack of wooden oars & red/white lifebuoy rings along the south rear wall.
 const wz=c.b-.22
 b.group(c.x-4.2,0,wz,rot(PI),()=>{
  for(const oy of [1.25,1.65]){
   B(0,oy,.08,4.2,.08,.12,rackMat)
   for(let i=-2;i<=2;i++){
    const ox=i*.78
    L([ox-.32,oy+.06,.18],[ox+.32,oy-.06,.18],.028,standMat)
    B(ox+.38,oy-.07,.18,.38,.12,.025,late?rust:buoyRed)
   }
  }
  for(const rx of [-2.9,2.9])b.shape('ring',rx,1.55,.16,.58,.08,.58,late?rust:buoyRed,rot(0,H))
 })
 // Tool workbench along the west flank.
 const bx=c.l+1.25,bz=c.b-2.4
 b.group(bx,0,bz,rot(),()=>{
  B(0,.42,0,1.6,.84,.72,standMat)
  B(0,.86,0,1.7,.06,.78,late?rust:concrete)
  if(!late)C(.45,.96,.1,.09,.18,buoyRed)
 })
 obstacles.push([bx-.9,bz-.45,bx+.9,bz+.45])
 return true
}
