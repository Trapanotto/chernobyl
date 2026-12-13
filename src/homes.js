import {palace,palaceView} from './energetik.js'
import {palaceExterior} from './palace-exterior.js'
import {palaceRoom,monumentalStair,curtainWall} from './palace-rooms.js'
import {hotelRoom} from './hotel-rooms.js'
import {hotel,rooftop,square} from './polissya.js'
import {Batch,surface as s,lit,tint} from './geometry.js'
import {sin,cos,PI,rot,rng,norm,clamp} from './math.js'
import {blocks,segments} from './prypjat.js'
import {roads} from './city-data.js'
import {study,roomType,roomAt,visitHome} from './town-plans.js'
import {bathhouse,learnerPool,showers} from './azure.js'
import {furnish,auditorium} from './town-objects.js'

const H=PI/2
const iron=s(0x474748,2,.48,.54,.34),brass=s(0xc0975c,2,.34,.66,.5),black=s(0x252626,9,.46,.29,.31)
const wood=s(0x70412b,27,.48,.13,.22),oak=s(0x995e38,27,.36,.16,.31),stone=s(0xa9a9a4,0,.61,.05,.3)
const enamel=s(0xe5dec6,3,.54,.14,.48),paper=s(0xdfd7bb,3,.7,.09,.65)
const rug=s(0xcdb28b,26,.37,.14,.237),tile=s(0xbab599,8,.386,.08,.191)
const cold=s(0x7ea3a5,17,.346,.117,.26)
const inBox=(x,z,[l,t,r,b],m)=>x>Math.min(l,r)-m&&x<Math.max(l,r)+m&&z>Math.min(t,b)-m&&z<Math.max(t,b)+m
export function homeBlocked(data,x,z,open,p){
 for(const line of data.walls)if(inBox(x,z,line,.217))return true
 for(const item of data.obstacles)if(inBox(x,z,item,.146))return true
 for(const [i,d] of data.plan.doors.entries())if(!d.free&&Math.abs(open[i]||0)<.81){
    if(Math.abs(x-d.x)<(d.a?.17:d.half)&&Math.abs(z-d.z)<(d.a?d.half:.17))return true
 }
 const u=data.plan.stairs
 if(u&&x>u.l&&x<u.r&&Math.abs(z-u.z)<u.d*.5+.01&&p&&!p.flight){
   if(p.x<=u.l&&p.floor+1>=data.plan.b.n||p.x>=u.r&&!p.floor)return true
 }
 return false
}
export function homeHeight(p){
 if(!p.flight)return 0
 const {h,stairs:t}=study(blocks[p.house],p.floor)
 return h*(clamp((p.x-t.l)/t.w,0,1)-(p.flight<0?1:0))
}
// The upper run and lower run share a shaft. Rebase the camera only as
// it reaches the far landing. Reversing part way leaves the floor unchanged.
export function crossFlight(p,oldX){
 const {stairs:t,b}=study(blocks[p.house],p.floor)
 if(!t)return false
 if(!p.flight&&Math.abs(p.z-t.z)<t.d*.5+.01&&p.x>t.l&&p.x<t.r){
  if(oldX<=t.l&&p.floor<b.n-1)p.flight=1
  if(oldX>=t.r&&p.floor>0)p.flight=-1
 }
 if(!p.flight||p.x>t.l&&p.x<t.r)return false
 const delta=p.flight>0&&p.x>=t.r?1:p.flight<0&&p.x<=t.l?-1:0
 p.floor+=delta;p.y=0;p.flight=0
 return !!delta
}
export function receiverInView(p,receivers){
 for(const item of receivers){
   const {room:r,position:[x,y,z],normal:n}=item
   if(p.x<r.l||p.z<r.t||p.x>r.r||p.z>r.b)continue
   const dx=x-p.x,dz=z-p.z,dy=y-1.56,d=Math.hypot(dx,dy,dz)
   if(d>2.62||dx*n[0]+dz*n[2]>-.07)continue
   const dot=(dx*sin(p.yaw)-dz*cos(p.yaw))*cos(p.pitch)+dy*sin(p.pitch)
   if(dot>.854*d)return item
 }
}
export function homeDoor(p){
 const m=study(blocks[p.house],p.floor)
 let d=1.98,index=-1
 m.doors.forEach((q,i)=>{
  const D=Math.hypot(q.x-p.x,q.z-p.z),dot=(q.x-p.x)*sin(p.yaw)-(q.z-p.z)*cos(p.yaw)
  if(!q.free&&D<d&&dot>(m.b.id===hotel.id?D*.27:-.08)){d=D;index=i}
 })
 return index
}
export function homeAction(p){
 const m=study(blocks[p.house],p.floor),{gate:g,stairs:t,axis:c}=m
 if(p.flight)return ''
 if(!p.floor&&Math.hypot(p.x-g.x,p.z-g.z)<1.95&&((g.x-p.x)*sin(p.yaw)-(g.z-p.z)*cos(p.yaw)>0||Math.min(c.w,c.d)<2))return 'street'
 if(homeDoor(p)>=0)return ''
 if(m.b.n>1&&(t?Math.abs(p.z-t.z)<1.68&&Math.abs(p.x-t.x)<t.w/2+1.56:roomAt(m,p)===c))return 'storeys'
 return ''
}
export function homeLeaves(m,open,era){
 const b=new Batch()
 for(const [i,e] of m.doors.entries()){
  if(e.free)continue
  b.group(e.x,0,e.z,rot(e.a),()=>{
   const w=e.half*2-.03
   b.group(-w*.5,0,0,rot((open[i]||0)*H),()=>{
    b.box(w/2,1.046,0,w,2.092,.057,era===2?stone:oak)
    for(const k of [-1,1]){
     for(const y of [.56,1.55]){
      b.box(w/2,y,k*.034,w-.184,.775,.025,wood)
      b.box(w/2,y,k*.048,w-.244,.71,.02,era===2?stone:oak)
     }
     b.box(w-.096,1.048,k*.055,.066,.199,.038,iron)
     b.box(w-.15,1.065,k*.102,.177,.036,.078,brass)
    }
   })
  })
 }
 return b
}
function district(b,m,f,late){
 const R=rng(m.b.id),{x,z,a}=m.E,Y=-.22-f*m.h
 const road=s(0x64615e,6,.69,.065,.156),lawn=s(0x788254,25,.93,.05,.163),panel=s(0xd3cbbc,19,.58,.15,.28)
 const B=b.box.bind(b)
 // Leave a cutout through the ground for the tiled basin below the deck.
 const holes=m.rooms.filter(c=>c.k==='pool'||c.k==='learner')
 let start=-550
 for(const c of holes.sort((a,b)=>a.z-b.z)){
   const [u,v]=c.k==='pool'?[12.7,6.4]:[3.84,2.44]
   const end=c.z-v
   B(0,Y-.34,(start+end)/2,1100,.65,end-start,lawn)
   for(const j of [-1,1])B(c.x+j*(u+280),Y-.34,c.z,560,.65,2*v,lawn)
   start=c.z+v
 }
 B(0,Y-.34,(start+550)/2,1100,.65,550-start,lawn)
 b.group(-x*cos(a)+z*sin(a),Y,-x*sin(a)-z*cos(a),rot(-a),()=>{
  for(const [w,p] of roads)segments(p,(l,t,r,u,L,A)=>{
   if(Math.hypot((l+r)/2-x,(t+u)/2-z)<186)B((l+r)/2,-.044,(t+u)/2,L,.16,w,w>3?road:stone,rot(A))
  })
  if(m.b.id===hotel.id||m.b.id===palace.id){
    square(b,late,true)
    palaceExterior(b,late,m.b.id===palace.id)
  }
  for(const other of blocks){
    if((m.b.id===hotel.id||m.b.id===palace.id)&&[205936235,776612520,palace.id].includes(other.id))continue
    if(other===m.b||other.type==='roof'||Math.hypot((other.l+other.r)/2-x,(other.t+other.b)/2-z)>217)continue
    const h=other.n*3.05+.55
    segments(other.p,(l,t,r,u,L,A)=>{
      B((l+r)/2,h/2,(t+u)/2,L+.055,h,.115,other.n===1&&L<5?stone:panel,rot(A))
      if(L>5)B((l+r)/2,h-.1,(t+u)/2,L,.34,.32,enamel,rot(A))
    },true)
  }
  for(let j=0;j<(late?710:320);j++){
    const X=x+(R()-.5)*263,Z=z+(R()-.5)*263,h=4+R()*(late?16:7)
    if(X>m.b.l-4&&X<m.b.r+4&&Z>m.b.t-4&&Z<m.b.b+4)continue
    b.cyl(X,h*.34,Z,.133,h*.68,wood,undefined,'pipe')
    for(let k=0;k<6;k++){
      const turn=k*2.4+j*1.824
      const xx=X+cos(turn)*h*.139,zz=Z+sin(turn)*h*.139
      const y=h*(.48+.064*k)
      if(Math.hypot(X-x,Z-z)<78)b.link([X,h*.27,Z],[xx,y,zz],.083,wood,0,'twig')
      b.sign(xx,y,zz,h*(k<4?.53:.412),h*.539,28+(j+k)%4,rot(turn))
    }
  }
 })
}
export function buildHome(key,f,era){
 const m=study(blocks[key],f),{h,stairs:t,gate:g}=m
 const b=new Batch(),B=b.box.bind(b),S=b.sign.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const culture=m.b.id===palace.id,isHotel=m.b.id===hotel.id,onRoof=isHotel&&f===7
 const late=era===2,R=rng(m.b.id+f*8731),walls=m.walls.map(w=>w.line),obstacles=[],lamps=[],receivers=[]
 lamps.windows=[]
 lamps.sun=norm([-.91*cos(m.E.a)+.414*sin(m.E.a),.335,-.91*sin(m.E.a)-.414*cos(m.E.a)])
 const lamp=lit(late?0x737064:0xffe2ad,late?.036:3.44)
 const stains=s(0x948674,7,.76,.03,.3)
 const ceiling=late?stains:s(0xd8d4c5,3,.71,.05,.16)
 const colour=[0x588782,0x70888a,0x648982,0x817f63,0x89977c][key%5]
 const finishes=[0xc5b592,0xb5bfad,0xd0b598,0xc4b49d,0xbebdb4]
 const panes=late?s(0x817c72,7,.62,.15,.4):enamel
 const spec={b,B,S,L,C,R,m,f,era,h,late,obstacles,lamp,receivers,lamps}
 const floors=new Map()
 for(const c of m.rooms){
   const k=roomType(m,c,f),domestic=['flat','bed','hotel','lounge','nursery','music','reading','office'].includes(k)
   const full=k==='pool'||k==='cinema',base=full?-f*h:0
   const high=culture&&['court','dance'].includes(k)
   const Y=k==='pool'?10.56:full?m.b.n*h-.18:high?2*h-.18:h-.18
   const plaster=culture?s(0xdad3bd,39,.742,.061,.245):late?stains:domestic?s(finishes[(c.i+f+key)%5],29,.73,.04,.4):paper
   const paint=culture?s(0xb7c3b0,40,.55,.061,.28):domestic?plaster:s(late?0x6b7064:colour,late?7:3,.578,.127,.34)
   const floor=culture&&['stair','foyer','gallery','tickets','hall','aisle','plunge'].includes(k)?s(0xbfb7aa,40,.28,.07,.27):culture&&['dance','boxing','court'].includes(k)&&!late?rug:late&&k!=='pool'?s(0x77746a,23,.567,.09,.233):domestic||['gym','class','cinema'].includes(k)?rug:k==='pool'||k==='bath'?cold:['work','store'].includes(k)?stone:tile
   floors.set(c,{k,base,Y,domestic,plaster,paint,floor})
   const {l,r,t:top,b:bottom,x,z,w,d}=c
   function slab(y,mat,l,t,r,bottom){
     if(r-l>.01&&bottom-t>.01)B((l+r)/2,y-.09,(t+bottom)/2,r-l,.18,bottom-t,mat)
   }
   function around(y,mat,u){
    slab(y,mat,l,top,u.l,bottom);slab(y,mat,u.r,top,r,bottom)
    slab(y,mat,u.l,top,u.r,u.t);slab(y,mat,u.l,u.b,u.r,bottom)
   }
   const shaft=t&&t.room===c
   if(shaft&&f)around(0,floor,t)
   else if(k!=='pool'&&k!=='learner')slab(base,floor,l,top,r,bottom)
   if(onRoof){
     rooftop(b,late,obstacles)
     continue
   }
   if(shaft&&f<m.b.n-1)around(h,ceiling,t)
   else slab(base+Y+.18,ceiling,l,top,r,bottom)
   if(k==='pool'){
     lamps.sun=norm([-.39,.5,-.79])
     lamps.basin=[x,base-.16,z,1]
     lamps.windows.push({room:c,pos:[x,base+5.1,c.t,22]})
     continue
   }
   if(full&&f){
     const u={l:l+1.7,r:r-1.7,t:top+1.7,b:bottom-1.7}
     around(0,tile,u)
     obstacles.push([u.l,u.t,u.r,u.b])
     for(const j of [-1,1]){
      for(let y of [.46,1.01]){
       B(x,y,z+j*(d/2-1.7),w-3.4,.063,.063,iron)
       B(x+j*(w/2-1.7),y,z,.063,.063,d-3.4,iron)
      }
      for(let i=u.l;i<u.r;i+=1.42)B(i,.52,z+j*(d/2-1.7),.047,1.04,.047,iron)
      for(let i=u.t;i<u.b;i+=1.42)B(x+j*(w/2-1.7),.52,i,.047,1.04,.047,iron)
     }
   }
   if(culture&&['cinema','court','stand','dance','stair'].includes(k))continue
   const nx=Math.min(18,Math.max(1,Math.round(w/(domestic?5.2:4.7)))),nz=Math.min(16,Math.max(1,Math.round(d/5.2)))
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const u=l+w*(i+.5)/nx,v=top+d*(j+.5)/nz
     if(shaft&&Math.abs(u-t.x)<3)continue
     const y=base+Y
     if(!late)lamps.push([u,y-.31,v])
     if(domestic){
       C(u,y-.211,v,.018,.418,iron)
       C(u,y-.354,v,.256,.183,lamp)
       C(u,y-.26,v,.268,.026,brass)
       C(u,y-.454,v,.26,.025,brass)
     }else{
       B(u,y-.061,v,Math.min(w*.66,1.32),.103,.334,iron)
       for(let j of [-1,1])B(u,y-.136,v+j*.078,Math.min(w*.6,1.244),.061,.083,lamp)
     }
   }
   if(late&&k!=='learner'){
    const debris=rng(key*1986+c.i+f*45)
    for(let i=0;i<Math.min(230,w*d*.56);i++){
      const u=l+debris()*w,v=top+debris()*d
      if(full&&(f?u>l+1.7&&u<r-1.7&&v>top+1.7&&v<bottom-1.7:k==='pool'&&Math.abs(x-u)<12.55&&Math.abs(z-v)<6.3))continue
      B(u,.022,v,.038+debris()*.194,.035,.082+debris()*.244,i%3?stains:paper,rot(debris()*PI))
    }
   }
 }
 if(t&&culture)monumentalStair(spec,t,walls)
 else if(t){
   for(const j of [-1,1]){
    walls.push([t.l,t.z+j*.57,t.r,t.z+j*.57])
    for(const dir of [1,-1]){
     const base=dir===1?0:-h
     if(dir>0&&f===m.b.n-1||dir<0&&!f)continue
     for(let i=0;i<17;i++){
       const x=t.l+t.w*(i+.5)/17,y=base+h*(i+1)/17
       if(j===1){
        B(x,y-.107,t.z,t.w/17+.007,.214,1.148,stone)
        B(x-t.w/34+.026,y+.003,t.z,.054,.015,1.12,iron)
       }
       if(i%2===0)B(x,y+.46,t.z+j*.566,.04,.957,.048,iron)
     }
     L([t.l,base+1.04,t.z+j*.57],[t.r,base+h+1.04,t.z+j*.57],.071,oak)
    }
    if(f<m.b.n-1)B(t.x,h+1.48,t.z+j*.662,t.w,3.02,.114,paper)
    B(t.x,-h+.67,t.z+j*.662,t.w,h+.48,.114,stone)
   }
   if(f<m.b.n-1){
    B(t.x+1.42,h*2-.27,t.z,t.w+2.81,.19,1.48,ceiling)
    B(t.r+1.11,h-.093,t.z,2.21,.185,1.43,tile)
    B(t.r+2.16,h*1.5,t.z,.124,h,1.48,paper)
    B(t.r+2.07,h+1.42,t.z,.086,2.84,1.44,s(0x879890,3,.63,.049,.3))
    for(let k of [-1,1])B(t.r+1.05,h*1.5,t.z+k*.662,2.19,h,.12,paper)
    S(t.r+2.01,h+1.62,t.z,.65,.52,64+(f+2)%10,rot(-H),.32)
    B(t.r+.67,2*h-.417,t.z,.726,.12,.28,lamp)
   }
   if(f){
     B(t.x-1.31,-h-.1,t.z,t.w+2.63,.2,1.42,stone)
     B(t.l-2.09,-h/2,t.z,.117,h,1.41,paper)
     for(const k of [-1,1])B(t.x-1,-h/2,t.z+k*.66,t.w+2,h,.14,stone)
   }
 }

 for(const w of m.walls){
   const {c,len:W,a}=w,{k,base,Y,domestic,plaster,paint}=floors.get(c)
   if(onRoof)continue
   if(k==='pool'&&w.side!==2)continue
   if(culture&&curtainWall(spec,w,k,Y))continue
   const large=k==='pool'||k==='foyer'||k==='station'||k==='cafe'||k==='shop'
   const window=!(culture&&(k==='court'||k==='stand'||k==='projection'||k==='props'||k==='stair'))&&!(isHotel&&(w.side%2||k==='host'||k==='linen'||f===6))&&w.outer&&W>1.73&&k!=='cinema'&&k!=='bath'&&k!=='store'&&k!=='hall'&&(w!==g||f>0)
   if(window)lamps.windows.push({room:c,pos:[w.x,base+Y*.57,w.z,Math.min(11,3.7+W*.58)]})
   b.group(w.x,base,w.z,rot(a),()=>{
    const band=k==='pool'?3.28:domestic?.097:1.173
    const lining=k==='pool'?s(0xc6cec8,31,.36,.09,.3):domestic?oak:paint
    function wall(u,len){
      B(u,Y/2,.045,len,Y,.09,plaster)
      B(u,band/2,.093,len,band,.019,lining)
      B(u,.056,.116,len,.112,.041,late?iron:wood)
      if(!domestic)B(u,band,.109,len,.045,.028,late?iron:tint(paint,.79))
    }
    if(window){
      const count=Math.max(1,Math.round(W/(large?2.66:3.04)))
      const bottom=large?.346:isHotel?.774:.856,top=Y-(large?.28:isHotel?.34:.36)
      const width=(W/count)*(large?.866:.65)
      B(0,bottom/2,.05,W,bottom,.098,lining)
      B(0,(Y+top)/2,.05,W,Y-top,.098,plaster)
      for(let i=0;i<count;i++){
       const x=W*((i+.5)/count-.5),frame=W/count-width
       for(let j of [-1,1]){
        B(x+j*(width/2+frame/4),(top+bottom)/2,.05,frame/2,top-bottom,.098,plaster)
        B(x+j*width*.49,(top+bottom)/2,.084,.068,top-bottom,.136,panes)
       }
       if(m.b.id===209878496&&k==='cafe'&&w.side===0&&i!==0&&i!==count-1){
         S(x,(top+bottom)/2,.024,width,top-bottom,i%2?126:127,undefined,late?.38:1.07)
       }else if(!late||(i+m.b.key+f)%3!==0){
         b.shape('pane',x,(top+bottom)/2,.043,width,top-bottom,.001,s(0x91b1b8,33,.16,.31,.46))
       }
       B(x,bottom,.142,width+.136,.07,.354,panes)
       B(x,(top+bottom)/2,.046,.05,top-bottom,.092,panes)
       const panesY=Math.ceil((top-bottom)/1.54)
       for(let j=0;j<panesY;j++)B(x,top-j*(top-bottom)/panesY,.054,width,.058,.086,panes)
       if(!large&&width>1.09){
        for(let q=-4;q<5;q++)B(x+q*.104,.426,.153,.078,.513,.168,panes)
        for(let j of [-1,1])C(x,.441+j*.203,.173,.047,1.22,iron,rot(0,0,H))
        if(domestic&&late&&c.d>2.6){
          B(x,top+.06,.207,width+.42,.028,.036,iron,rot(0,0,-.073))
          for(let j=0;j<4;j++)B(x-width*.48+.068*j,Y*.668+.067*j,.246+j*.016,.084,Y*.55-.143*j,.042,stains,rot(.17*j,.028*j,.089))
        }else if(domestic&&c.d>2.6){
          B(x,top+.095,.24,width+.54,.034,.04,brass)
          for(let side of [-1,1])for(let i=0;i<5;i++)B(x+side*(width/2+.072-i*.086),Y*.502,.251+i%2*.047,.12,Y-.42,.067,i%2?paper:tint(paper,.816),rot(side*.23))
        }
       }
      }
    }else{
      wall(0,W)
      if(w===g&&!f){
       const width=Math.min(1.52,W*.91)
       B(0,1.12,.129,width,2.24,.091,wood)
       for(const j of [-1,1]){
         B(j*width*.237,1.101,.186,width*.451,2.149,.075,paint)
         B(j*width*.237,1.596,.236,width*.344,.732,.027,black)
         B(j*.087,1.036,.316,.042,.32,.131,brass)
       }
       S(0,2.38,.18,width*.72,.259,4,undefined,.49)
      }else if(k==='stair'&&W>2.88||k==='aisle'&&W>4.1){
        S(0,1.625,.112,Math.min(1.39,W*.76),.698,W>5?107:108)
        if(W>6)S(2.12,1.85,.113,.624,.34,43)
      }
    }
    B(0,Y-.046,.128,W,.093,.094,late?stone:panes)
   })
   w.window=window
 }
 for(const e of m.doors)b.group(e.x,0,e.z,rot(e.a),()=>{
    const width=e.half*2
    if(culture&&e.free&&e.half>1){
      B(0,h-.33,0,width+.062,.5,.46,s(0xcbbfaa,40,.38,.076,.24))
      for(let k of [-1,1])B(k*e.half,(h-.5)/2,0,.222,h-.5,.5,stone)
      return
    }
    for(const j of [-1,1]){
     B(j*e.half,1.09,0,.088,2.18,.226,e.free?paper:wood)
     B(j*e.half,1.07,.123,.117,2.14,.034,e.free?paper:oak)
    }
    B(0,(2.123+h-.16)/2,0,width+.074,h-.16-2.123,.18,ceiling)
    B(0,2.134,0,width+.167,.097,.259,e.free?paper:wood)
    B(0,.014,0,width,.028,.218,brass)
    const section=m.rooms[e.u].unit||m.rooms[e.v].unit
    if(section&&(!m.rooms[e.u].unit||!m.rooms[e.v].unit)){
      const id=String(f*Math.max(...m.rooms.map(c=>c.unit))+section)
      for(const j of [-1,1]){
       B(0,2.344,j*.097,.395,.164,.032,black)
       for(let i=0;i<id.length;i++)S((i-(id.length-1)/2)*.094*j,2.344,j*.119,.131,.143,64+Number(id[i]),rot(j>0?0:PI),.256)
      }
    }
 })
 for(const c of m.rooms){
   const {k,Y,base}=floors.get(c)
   if(onRoof)continue
   if(culture&&palaceRoom(spec,c,k,Y))continue
   if(k==='cinema')lamps.stage=[c.x,base,c.t+4.11,c.w*.345]
   if(k==='pool')bathhouse(spec,c,Y,base)
   else if(k==='learner')learnerPool(spec,c)
   else if(k==='showers')showers(spec,c)
   else if(k==='cinema')auditorium(spec,c,Y,base)
   else if(!isHotel||!hotelRoom(spec,c,k))furnish(spec,c,isHotel&&k==='host'?'office':k)
 }
 if(!onRoof)district(b,m,f,late)
 return {batch:b,barriers:{plan:m,walls,obstacles,lamps,receivers}}
}
export function homeSpawn(b,f=0,c=null){
 const m=study(b,f)
 if(!c&&!f){
    const g=m.gate
    return {...visitHome(b),x:g.x+.4*sin(g.a),z:g.z+.4*cos(g.a),yaw:PI-g.a}
 }
 c=c||m.gate.c
 const p=visitHome(b,f,c)
 if(b.id===palace.id)return palaceView(p,c,f)
 if(c.k==='flat'&&c.unit){
    p.yaw=PI*.352;p.pitch=-.21
 }
 if(c.k==='learner'){p.x=c.l+1;p.z=c.b-.94;p.yaw=.94;p.pitch=-.24}
 if(b.id===hotel.id&&c.k==='hotel'){p.z=c.z>0?c.t+.72:c.b-.72;p.yaw=c.z>0?PI:.01;p.pitch=-.135}
 if(c.k==='ward'){p.yaw=.84;p.pitch=-.153}
 if(c.k==='foyer'&&b.id===357266685&&!f){p.yaw=.051;p.pitch=-.084;p.z=c.b-2.23}
 if(c.k==='pool'||c.k==='cinema'){
    p.x=c.x;p.z=c.b-1.03;p.yaw=0;p.pitch=f?-.32:.111
    if(c.k==='pool'){p.x=c.l+1.67;p.z=c.b-(f?2.15:3.73);p.yaw=f?.957:1.222;p.pitch=f?-.368:-.058}
 }
 return p
}
