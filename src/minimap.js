import {levels,accessible} from './blueprints.js'
import {cityMini} from './city-mini.js'
import {places} from './prypjat.js'
import {closestFloor,isTower,wings} from './levels.js'
import {dimensions,roads,waters,west,east,front,back,northEntrance} from './survey.js'
import {doors} from './world.js'

const full=Math.PI*2
const wall='#c1ceca',walk='#52676b',solid='#233335',gold='#ffc260',mint='#72e4c9'
export function miniView(p){
 if(p.house!=null)return {radius:13}
 if(p.city)return {radius:126}
 if(p.plan!=null)return {radius:17}
 const machines=p.site&&p.x>=west&&p.x<=east&&p.z>=front&&p.z<=back
 const tower=!p.site&&isTower(p.x,p.z)
 const h=p.site?undefined:p.x>777&&p.z>=49.9?10:closestFloor(p.y).h
 const radius=p.site?(machines?88:260):tower?13:h===10&&p.z>46?39:h===0?39:h===35.5?24:19
 return {h,tower,machines,radius}
}
// Coordinates in metres. The minimap rotates around the player's feet,
// independently of camera shake, bodycam distortion and pitch.
export function miniPoint(p,x,z,scale){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 return [scale*((x-p.x)*c+(z-p.z)*s),scale*((z-p.z)*c-(x-p.x)*s)]
}
// Clamp distant goals to the radar rim while keeping their true bearing.
export function goalPoint(p,scale){
 const [u,v]=miniPoint(p,p.waypoint.x,p.waypoint.z,scale)
 const d=Math.hypot(u,v),k=74/Math.max(74,d)
 return [u*k,v*k]
}
export function createMinimap(canvas){
 const g=canvas.getContext('2d')
 let previous,last=-Infinity
 // The radar rotates inside a fixed circle. Reuse nearby geometry through
 // turns and short walks, retaining a metre for stroke widths at the rim.
 let local
 function nearby(p,barriers,radius){
   if(local?.barriers===barriers&&local.radius===radius&&
      Math.abs(p.x-local.x)<=4&&Math.abs(p.z-local.z)<=4)return local
   const extent=radius+5
   const left=p.x-extent,right=p.x+extent,top=p.z-extent,bottom=p.z+extent
   const overlaps=(l,t,r,b)=>Math.min(l,r)<=right&&Math.max(l,r)>=left&&Math.min(t,b)<=bottom&&Math.max(t,b)>=top
   const visible=([l,t,r,b])=>overlaps(l,t,r,b)
   const house=p.house!=null,plan=house?barriers.plan:levels[p.plan]
   const rooms=(house?plan.rooms:plan.cells).filter(c=>(house||accessible(c))&&overlaps(c.l,c.t,c.r,c.b))
   const doors=[]
   for(const [i,e] of (house?plan.doors:plan.openings).entries()){
     const span=house?e.half:.91,u=e.a?0:span,v=e.a?span:0
     if(overlaps(e.x-u,e.z-v,e.x+u,e.z+v))doors.push({i,x:e.x,z:e.z,u,v,free:e.free})
   }
   local={barriers,radius,x:p.x,z:p.z,rooms,doors,obstacles:barriers.obstacles.filter(visible),
     walls:house?barriers.walls.filter(visible):null}
   return local
 }
 function circle(x,y,r,color,line,w=1){
   g.beginPath();g.arc(x,y,r,0,full)
   if(color){g.fillStyle=color;g.fill()}
   if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
 }
 function segment(x,z,x2,z2,c,w){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,z);g.lineTo(x2,z2);g.stroke()
 }
 function rect(l,t,r,b,color,stroke,width=1){
   g.fillStyle=color;g.fillRect(l,t,r-l,b-t)
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.strokeRect(l,t,r-l,b-t)}
 }
 function text(s,x,y,color,size){
   g.fillStyle=color;g.font='bold '+size+'px "Segoe UI",sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)
 }
 return function update(p,barriers,open,plots,era,now,route=null){
   if(now-last<32)return
   // Only changes of floor affect the map during vertical motion. Compare the
   // last rendered values directly instead of serialising every door each frame.
   const {h,machines,radius}=miniView(p)
   const xGoal=p.waypoint?.x,zGoal=p.waypoint?.z
   if(previous&&previous.x===p.x&&previous.z===p.z&&previous.yaw===p.yaw&&
      previous.h===h&&previous.radius===radius&&previous.era===era&&
      previous.barriers===barriers&&previous.route===route&&previous.xGoal===xGoal&&previous.zGoal===zGoal&&
      previous.open.length===open.length&&open.every((v,i)=>v===previous.open[i]))return
   last=now
   previous={x:p.x,z:p.z,yaw:p.yaw,h,radius,era,barriers,route,xGoal,zGoal,open:open.slice()}
   if(local&&local.barriers!==barriers)local=null
   const scale=88/radius,px=1/scale,tags=[]
   function mark(x,z,label,color=mint){
    const [u,v]=miniPoint(p,x,z,scale),d=Math.hypot(u,v)
    if(d>16&&d<81)tags.push([u,v,label,color])
   }
   const room=(l,t,r,b,c=walk)=>rect(l,t,r,b,c,wall,1.55*px)
   const steps=(l,t,r,b,n,along)=>{
     rect(l,t,r,b,'#856f47','#eac585',px)
     for(let i=1;i<n;i++){
       const dx=along?(r-l)*i/n:0,dz=along?0:(b-t)*i/n
       segment(l+dx,t+dz,along?l+dx:r,along?b:t+dz,'#ebd3a3',.84*px)
     }
   }
   g.setTransform(1,0,0,1,0,0)
   g.clearRect(0,0,canvas.width,canvas.height)
   const fac=canvas.width/200
   g.setTransform(fac,0,0,fac,canvas.width/2,canvas.height/2)
   circle(0,0,98,'rgba(9,17,19,.9)','#bec7be9c',1)
   g.save()
   g.beginPath();g.arc(0,0,88,0,full);g.clip()
   g.save()
   g.rotate(-p.yaw);g.scale(scale,scale);g.translate(-p.x,-p.z)
   const step=p.site?50:5
   for(const [axis,a] of [p.x,p.z].entries()){
     for(let v=Math.floor((a-radius)/step)*step;v<a+radius;v+=step){
       if(!axis)segment(v,p.z-radius,v,p.z+radius,'#a4c7c018',px)
       else segment(p.x-radius,v,p.x+radius,v,'#a4c7c018',px)
     }
   }
   if(p.house!=null){
    const m=barriers.plan,visible=nearby(p,barriers,radius)
    for(const c of visible.rooms)rect(c.l,c.t,c.r,c.b,'aisle stair hall foyer'.includes(c.k)?'#405356':walk)
    for(const [l,t,r,b] of visible.obstacles)rect(l,t,r,b,solid)
    for(const a of visible.walls)segment(...a,wall,1.63*px)
    for(const {i,x,z,u,v,free} of visible.doors){
       segment(x-u,z-v,x+u,z+v,free||Math.abs(open[i])>=.81?mint:gold,3.5*px)
    }
    if(m.stairs){const {l,t,r,b,x,z}=m.stairs;steps(l,t,r,b,13,true);mark(x,z,'↕')}
    if(!p.floor)mark(m.gate.x,m.gate.z,'↔',gold)
   }else if(p.city){
    cityMini(g,p)
    places.forEach((a,i)=>mark(a.x,a.z,i+1))
   }else if(p.plan!=null){
    const floor=levels[p.plan],visible=nearby(p,barriers,radius)
    for(const c of visible.rooms){
     room(c.l,c.t,c.r,c.b,'lgst'.includes(c.kind)?'#425759':'#607779')
     if(c.kind==='l')mark(c.x,c.z,'↕')
    }
    for(const [l,t,r,b] of visible.obstacles)rect(l,t,r,b,solid)
    if(floor.h===35.5)mark(-18,-3.55,'↔')
    for(const {i,x,z,u,v,free} of visible.doors){
     segment(x-u,z-v,x+u,z+v,free||Math.abs(open[i])>.84?mint:gold,3.4*px)
    }
   }else if(p.site){
    for(const [x,z,w,d] of waters)rect(x-w/2,z-d/2,x+w/2,z+d/2,'#245467')
    for(const [x,z,a,b] of roads)segment(x,z,a,b,'#526164',11)
    for(const [x,z,u,v] of [[-237,-250,127,-108],[127,-108,885,-108],[387,-108,656,-206],[656,-206,851,-206],[-230,159,900,159]]){
     g.setLineDash([4*px,2*px]);segment(x,z,u,v,'#cebb90a8',1.5*px);g.setLineDash([])
    }
    for(const {x,z,w,d,type} of plots||[]){
     if(Math.abs(p.x-x)>radius+w/2||Math.abs(p.z-z)>radius+d/2)continue
     if(type==='tank')circle(x,z,w/2,'#788782','#c7cfbd',px)
     else rect(x-w/2,z-d/2,x+w/2,z+d/2,type==='machines'?'#657775':'#64706c','#bbc8bd',1.08*px)
    }
    if(era===2){
     const a=dimensions.arch
     rect(a.x-a.length/2,a.z-a.span/2,a.x+a.length/2,a.z+a.span/2,'#b4c9cf66','#dfe9eb',1.4*px)
    }
    for(const x of [2001,2188])circle(x,-44,56,'#354341','#a6b7b2',2*px)
    for(const z of [527,585,643])rect(-191,z-11,754,z+11,'#394441','#788983',px)
    if(machines){
     room(west,front,east,back)
     for(let i=0;i<8;i++){
      const x=west+58+i*(east-west-116)/7
      rect(x-30.5,69.9,x+30.5,87.1,solid,'#96a8a2',px)
     }
     steps(west,71.5,west+24,85.5,6,true)
     steps(east-24,71.5,east,85.5,6,true)
    }else for(const [x,z,n] of [[0,0,'4'],[102,0,'3'],[328,0,'2'],[498,0,'1'],[1640,0,'5'],[1761,0,'6']])mark(x,z,n,'#ebf1e6')
    for(const [x,z] of [[northEntrance.x,northEntrance.z],[69,53],[780,73]])mark(x,z,'↔')
   }else{
    if(h===35.5){
      room(-12,-58,12,22)
      mark(-3.55,21.5,'↔')
      circle(0,1,8.46,'#324849','#a3b9b4',1.5*px)
      circle(0,1,7.35,'#5e7778','#b3c5bc',px)
      for(let i=-6;i<=6;i+=1.5){
        const l=Math.sqrt(51-i*i)
        segment(i,1-l,i,1+l,'#313d4077',.8*px)
        segment(-l,1+i,l,1+i,'#313d4077',.8*px)
      }
      rect(-11.6,13,11.6,16.5,'#b09654aa','#ebc786',px)
      steps(8.6,1,10.7,13.26,10,false)
    }else if(h===10){
      room(-21,30,21,46);room(-3,29,3,46)
      room(-22,46.4,782,51.46)
      for(const w of wings)room(w.x-8,30.45,w.x+8,46.4)
      steps(67.2,49.45,70.8,53,3,false)
      steps(778,50,782,68.18,10,false)
      room(778,68.18,782,72.7)
      mark(69,53,'↔');mark(780,72,'↔')
    }else if(h===0){
      room(-3,29,127,35);room(121,-36,127,29)
      segment(121.2,29,126.8,29,walk,2.2*px)
      mark(124,-36,'↔')
    }else if(h===-5)room(-3.6,29,3.6,82)
    else if(h===20||h===15)room(-7.6,4,7.6,23)
    else room(-7.6,29,7.6,48)
    for(const [l,t,r,b,y] of barriers){
      if(Math.abs(y+35.5-h)<.1&&l<p.x+radius&&r>p.x-radius&&b>p.z-radius&&t<p.z+radius)rect(l,t,r,b,solid)
    }
    room(-10.25,23,2.5,29)
    if(h!==-5)steps(-7.3,23.2,-2.5,25.77,6,true)
    if(h!==35.5)steps(-7.3,26.23,-2.5,28.8,6,true)
    if(h===10)segment(-1.33,29,1.33,29,walk,2.5*px)
    if(h===35.5)rect(-1.3,22,1.3,23.25,walk)
    mark(2.26,26,'↕',mint)
    for(const [i,d] of doors.entries()){
      if(Math.abs(d.y+35.5-h)>.1)continue
      const x=d.a?0:1.34,z=d.a?1.34:0
      segment(d.x-x,d.z-z,d.x+x,d.z+z,Math.abs(open[i])>.85?mint:gold,3.2*px)
    }
   }
   if(route){
     g.beginPath();g.moveTo(p.x,p.z)
     for(const q of route.points)g.lineTo(q.x,q.z)
     g.lineJoin='round'
     g.strokeStyle='#091b20';g.lineWidth=5*px;g.stroke()
     g.setLineDash([6*px,3*px])
     g.strokeStyle='#87ffea';g.lineWidth=2.8*px;g.stroke()
     g.setLineDash([])
     const next=route.points[0]
     if(p.city&&route.points.length>1){
       const end=route.points.at(-1)
       circle(end.x,end.z,7*px,'#0b171b','#87ffea',2*px)
       circle(end.x,end.z,3*px,'#87ffea')
     }
     const dx=next.x-p.x,dz=next.z-p.z,length=Math.hypot(dx,dz)
     if(length>82*px){
       // Keep a bearing even when the next doorway lies beyond the radar.
       const u=dx*px/length,v=dz*px/length
       g.beginPath()
       g.moveTo(p.x+81*u,p.z+81*v)
       g.lineTo(p.x+67*u-7*v,p.z+67*v+7*u)
       g.lineTo(p.x+67*u+7*v,p.z+67*v-7*u)
       g.closePath()
       g.strokeStyle='#091b20';g.lineWidth=2*px;g.stroke()
       g.fillStyle='#87ffea';g.fill()
     }else circle(next.x,next.z,4.4*px,'#0b171b','#87ffea',2*px)
   }
   g.restore()
   const beam=g.createRadialGradient(0,0,0,0,0,81)
   beam.addColorStop(0,'#ffda8c67');beam.addColorStop(1,'#ffdc9100')
   g.beginPath();g.moveTo(0,0);g.arc(0,0,81,-2.29,-.852);g.closePath();g.fillStyle=beam;g.fill()
   for(const [x,y,label,c] of tags){
     circle(x,y,8.6,'#122126ec',c,1.15);text(label,x,y-.25,c,12.7)
   }
   if(p.city&&p.waypoint&&!route){
     const [u,v]=goalPoint(p,scale)
     segment(0,0,u,v,'#87ffeaab',1.8)
     circle(u,v,7,'#0b171b','#87ffea',2)
     circle(u,v,3,'#87ffea')
   }
   g.beginPath();g.moveTo(0,-11);g.lineTo(8.2,8.2);g.lineTo(0,5.25);g.lineTo(-8.2,8.2);g.closePath()
   g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#101c1d';g.stroke();g.fillStyle=gold;g.fill()
   g.restore()
   circle(0,0,88,null,'#bfcdc374',1)
   for(let i=0;i<36;i++){
    const a=i*full/36-p.yaw,x=Math.sin(a),y=-Math.cos(a)
    segment(x*90,y*90,x*(i%9?92.5:95),y*(i%9?92.5:95),i%9?'#b0c3c165':'#e0e7de',i%9?1:1.65)
   }
   const x=-87*Math.sin(p.yaw),y=-87*Math.cos(p.yaw)
   circle(x,y,10,'#101a1d','#eac480',1.14)
   text('N',x,y-.5,'#ffcf81',12)
 }
}
