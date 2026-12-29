// Survey frame of OSM way 9198635. All dimensions in metres. The four
// rectangles approximate the small offsets between individual survey nodes.
import {sin,cos,PI,clamp} from './math.js'
export const palace={
 id:9198635,x:18.03050791135,z:-91.73782126688,a:.60074076804,
 left:-13.65,right:43,face:35.20612,back:29.46,h:4.22,bays:18,
 wings:[[-43,1.86,43,29.46],[-1.68,-35.18,42.66,-15.29],[-13.65,29.46,43,35.20612],[23.04,-15.29,36.26,1.86]]
}
const {a,x,z,face,back,left,right}=palace
export const axis=(left+right)*.5
export const pitch=(right-left)/palace.bays
export const toSquare=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
export const toPalace=(X,Z)=>[(X-x)*cos(a)-(Z-z)*sin(a),(X-x)*sin(a)+(Z-z)*cos(a)]
export const frontDoor=[...toSquare(axis,face),a]
export function streetView(u,v,angle=0,pitch=.104){
 const [x,z]=toSquare(u,v)
 return {site:true,city:true,x,z,y:0,yaw:angle-a,pitch}
}
export const outsideViews={
 kulturpalast:streetView(axis,94.2,0,.108),palastportal:streetView(axis,48,0,.216),
 kioske:streetView(-15,59,.36,.026)
}
// One high theatre and one high court. The mezzanine only occupies a strip
// along the court. No fictitious duplicate auditoriums on the upper floors.
export function palacePlan(add,f){
 const l=axis-5*pitch,r=axis+5*pitch
 if(!f){
   add(-43,1.86,-39,back,'props')
   add(-39,1.86,l,back,'cinema')
 }else add(-7.36,1.86,l,back,f===1?'projection':'props')
 add(l,18.2,r,back,'stair')
 add(r,18.2,right,back,!f?'locker':f===1?'music':'office')
 add(l,1.86,22.8,14.47,!f?'reading':f===1?'rehearsal':'studio')
 add(22.8,1.86,36.54,14.47,'hall')
 add(36.54,1.86,right,14.47,!f?'office':f===1?'study':'store')
 add(l,14.47,right,18.2,'aisle')
 add(left,back,l,face,!f?'tickets':f===1?'lounge':'office')
 if(f!==2)add(l,back,r,face,f?'dance':'foyer')
 add(r,back,right,face,!f?'cafe':f===1?'lounge':'music')
 add(23.04,-15.29,36.26,1.86,'gallery')
 if(!f){
   add(-1.68,-35.18,21.54,-15.29,'plunge')
   add(21.54,-35.18,29.94,-15.29,'locker')
   add(29.94,-35.18,42.66,-15.29,'boxing')
 }else if(f===1){
   add(-1.68,-35.18,34.32,-15.29,'court')
   add(34.32,-35.18,42.66,-15.29,'store')
 }else{
   add(-1.68,-18.2,34.32,-15.29,'stand')
   add(34.32,-35.18,42.66,-15.29,'office')
 }
}
// Representative rows for the three model ticket windows.
export const ticketRows=[3,8,16]
export const ticketView=(c,i)=>({x:c.x+.02,z:c.z-(i-1)*1.45,yaw:-PI/2,pitch:-.66})
export const aisles=['links','mitte','rechts']
export const ticketStops=ticketRows.map((row,i)=>({
 id:'eintritt-'+(i+1),row,target:'saal-'+row+'-'+aisles[i]
}))
export function ticketAt(p,c){
 if(!c||p.pitch>-.31||sin(p.yaw)>-.72||Math.abs(p.x-c.x-.02)>.65)return
 return ticketStops.find((_,i)=>Math.abs(p.z-ticketView(c,i).z)<.56)
}
export const rowDistance=row=>2.23+(row-1)*1.287+(row>10?1.32:0)
export function auditoriumView(c,row,side){
 const x=c.l+6.7+rowDistance(row),offset=(1-side)*12.56
 return {x,z:c.z+offset,yaw:Math.atan2(c.l+5-x,offset),pitch:.065}
}
export function auditoriumPosition(p,c){
 if(!c||p.floor)return
 const side=Math.round(1-(p.z-c.z)/12.56)
 if(side<0||side>2||Math.abs(p.z-c.z-(1-side)*12.56)>.85)return
 for(let row=1;row<=20;row++){
   if(Math.abs(p.x-c.l-6.7-rowDistance(row))<.63)return {row,side}
 }
}
// Look down the central aisle from between the second and third seat rows.
export const stageView=c=>({x:c.l+10.86,z:c.z,yaw:-PI/2,pitch:.062})
export function projectionView(c,id,aspect){
 const portrait=aspect<1
 if(id==='filmtisch')return {x:c.l+(portrait?2.38:1.71),z:c.z-7.36,yaw:-PI/2,pitch:portrait?-.31:-.46}
 return {x:c.l+1.72,z:c.z-2.08-(portrait?1.52:1.16),yaw:-PI+.2,pitch:-.22}
}
export function projectionAction(p,c){
 if(!c||p.x<c.l||p.x>c.l+3.2)return
 if(Math.abs(p.z-c.z+7.36)<.9&&sin(p.yaw)<-.8&&p.pitch<-.1)return 'toProjector'
 const dx=c.l+1.48-p.x,dz=c.z-2.08-p.z,d=Math.hypot(dx,dz)
 if(d<2&&dx*sin(p.yaw)-dz*cos(p.yaw)>.85*d&&Math.abs(p.pitch)<.65)return 'toBench'
}
// Keep the walking position in the aisle while viewing the raised stage.
export function musicianView(c,id,aspect){
 const base=stageView(c),organ=id==='buehnenorgel'
 const extra=Math.max(0,Math.min(.32,.78-aspect))
 const seat=organ
  ?{x:base.x-6.56-extra,z:c.z+3.19-extra,y:2.88+extra}
  :{x:base.x-7.02,z:c.z,y:2.82+6.3*extra}
 return {...base,yaw:organ?PI*.75:PI/2,pitch:organ?-.76:-.72-1.31*extra,
  seated:{...seat,instrument:id,oldYaw:base.yaw,oldPitch:base.pitch}}
}
// Negative stage.w selects the Energetik lighting cues. Positive widths belong to other cinemas.
export const stageCues=[['Warmweiß',-9],['Blau',-10],['Sololicht',-11]]
export function nextStageCue(p,stage,era){
 if(era===2||p.floor||!stage||stage[3]>=0||p.x<=stage[0]||p.x>=-4||Math.abs(p.z-stage[2])>1.05||sin(p.yaw)>-.72)return null
 return stageCues[(stageCues.findIndex(([,code])=>code===stage[3])+1)%stageCues.length]
}
export const rigView=c=>({x:c.l+21.4,z:c.z,yaw:-PI/2,pitch:.342})
export function palaceView(p,c,f){
 const H=PI/2
 const positions={
  projection:[c.l+3.06,c.z-4.12,-2.55,-.105],
  cinema:[c.r-2.31,c.z,-H,.112],court:[c.r-2.4,c.b-4.6,-1.31,.035],
  stand:[c.r-3.71,c.t+1.34,-1.149,-.262],foyer:[axis-2.6,c.t+.42,.2,.05],
  dance:[c.l+1.42,c.t+1.36,1.732,.035],plunge:[c.r-1.22,c.t+1.4,-1.91,-.158],
  boxing:[c.x,c.b-1.04,0,.013],tickets:[c.r-3.77,c.z,-H,-.094],
  reading:[c.r-2,c.b-1.44,-1.038,-.063],rehearsal:[c.x,c.b-1.48,.03,-.076]
 }
 if(positions[c.k])[p.x,p.z,p.yaw,p.pitch]=positions[c.k]
 return p
}
export const parked=[[-1,45.7,0xb74d32],[5.4,45.5,0x86aba3],[30,45.2,0xd9ccaa],[-8.4,45.4,0x3f5b74],[23.2,45.6,0x7d8f63],[36.6,45.5,0xc9c5b6]]
export const trees=[[-20,39,11],[-23,48,14],[-4,51,8],[27,54,11],[40,46,12],[46,50,17],[-2,63,7],[4,76,13],[36,64,8],[-19,81,10]]
export function forecourtBlock(x,z,era){
 const [u,v]=toPalace(x,z)
 if(v<35||v>87||u< -26||u>54)return false
 for(const i of [-2,-1,1,2])if(Math.abs(u-axis-i*11.89)<.254&&(Math.abs(v-42.2)<.254||i!==2&&Math.abs(v-48.44)<.254))return true
 if(era!==2&&parked.some(([x,z])=>Math.abs(u-x)<2.44&&Math.abs(v-z)<1.11))return true
 if(v>48.45&&v<51.36&&Math.abs(u+10)<2.12)return true
 if(v>47.9&&v<50.98&&Math.abs(u-37.3)<2.77&&(v<48.44||Math.abs(u-37.3)>2.25||v<49.32))return true
 const col=Math.round((u-axis)/(2*pitch))
 if(Math.abs(v-37.14)<.47&&col&&Math.abs(col)<=4&&Math.abs(u-axis-col*2*pitch)<.4)return true
 return era===2&&trees.some(([x,z])=>Math.hypot(x-u,z-v)<.42)
}
export function forecourtHeight(x,z){
 const [u,v]=toPalace(x,z)
 if(u<left-.15||u>right+.15||v<34.9||v>42.92)return 0
 const edge=Math.min(u-left,right-u)
 return .06+.57*clamp(Math.min(edge,42.92-v)/2.74,0,1)
}
