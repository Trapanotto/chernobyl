// The shift at the plant on 25 April 1986: operators, fitters and cleaners in the white or
// blue work clothes of the station. Invented figures at invented places; nobody real is portrayed.
import {surface as s} from './geometry.js'
import {PI,rng,sin,cos} from './math.js'
import {person} from './people.js'
import {stretches} from './crowd.js'
import {levels} from './blueprints.js'
import {controlY,shift,lid} from './levels.js'
import {ground} from './survey.js'
import {fires} from './ruin.js'
import {parties,hands} from './works.js'
const H=PI/2,cloth=(c,rough=.9)=>s(c,55,rough,1,1),hide=(c,rough=.4)=>s(c,55,rough,0,1)

/** A member of staff. Everybody inside the controlled area wears white and a cap. */
export function worker(seed,dress='white',man=false){
 const woman=!man&&(seed*53)%1<.22,p=person(seed,woman?'woman':'man'),white=cloth([0xf4f2ea,0xecebe2,0xf8f6ef][Math.floor(seed*97)%3]),blue=cloth([0x6b8cb0,0x7390ae,0x8391a0][Math.floor(seed*89)%3])
 const wear=dress==='white'?white:dress==='blue'?blue:cloth([0x7d7f69,0x8a7f6a,0x6f7a86][Math.floor(seed*71)%3])
 p.top=dress==='white'&&(seed*31)%1<.4&&!woman?'manCoat':'manJacket';p.shirt=wear;p.legs=wear;p.long=true;p.skirt=null;p.apron=null;p.bag=null;p.scarf=null;p.sleeve=false;p.pump=false;p.suit=false;p.duty=true;p.fitter=dress!=='white'&&seed*61%1<.45
 p.shoes=hide(dress==='white'?0x3a3230:0x1d1b1a);p.style='manHairShort';p.cap=null
 // The white cap that belongs to the clothes, a helmet-like hard cap for the fitters.
 p.hat=dress==='white'?'manCalotte':'manCap';p.hatCloth=dress==='blue'?cloth(0x44586c):dress==='white'?white:cloth(0x4b4d40)
 return p
}
/** Fire crew in canvas jacket and helmet. Invented figures, no portraits. */
export function fireman(seed){
 const p=worker(seed,'grey',true),canvas=cloth([0xc2b68c,0xb0a57c,0xcdbd88][Math.floor(seed*67)%3],.95)
 p.top='manJacket';p.fitter=false;p.shirt=canvas;p.legs=cloth(0x7a7660,.95);p.shoes=hide(0x141312,.3);p.hat='manHelmet';p.hatCloth=s(seed*37%1<.3?0xe4e0d2:0x9a9d8c,55,.32,0,1);return p
}
/** The first hour after the explosion: crews on the hoses, the shift fights the fires in the hall. */
export function nightCrew(free){
 const R=rng(12304),walkers=[],still=[],cars=[],flocks=[]
 const put=(p,x,z,yaw,extra={})=>{if(free(x,z))still.push({p,x,z,yaw,mode:'stand',...extra})}
 for(const [x,z,r] of fires)for(let i=0;i<5;i++){const a=.25+i*.62,d=r+1.7+.5*R()+(i>2?1.4:0),X=x+d*cos(a),Z=z+d*sin(a);put(i<3?fireman(R()):worker(R(),i%2?'white':'blue'),X,Z,Math.atan2(x-X,z-Z),{act:i<4?'work':'hip',mode:i===1?'crouch':'stand',talk:i>2?R()*6:null})}
 // Hands on every hose outside, two men at each pump.
 for(const [x,z,u,v] of [[-30.5,-65.5,-19,-40],[-30.4,-67,-33,-41],[-9.5,-68.2,-14,-39],[-9.6,-69.6,4,-41],[24.4,-65.2,14,-41]]){const yaw=Math.atan2(u-x,v-z);for(const [t,k] of [[.93,.3],[.84,-.35],[.5,.5]])put(fireman(R()),x+(u-x)*t+k,z+(v-z)*t,yaw+(R()-.5)*.3,{act:'work',mode:t===.5&&R()<.5?'crouch':'stand'})}
 for(const [x,z] of [[-28.6,-62.6],[-27.4,-62.2],[-4,-72.6],[-2.8,-72.4],[27.4,-60.8]])put(R()<.6?fireman(R()):worker(R(),'blue'),x,z,R()*6,{act:['work','hip','pocket'][Math.floor(R()*3)],talk:R()*6})
 for(const [x,z,a,act,mode] of [[-16.6,-65.4,.5,'work','stand'],[-17.5,-66.6,.55,'work','crouch'],[-12.9,-64.2,-.4,'hip','stand'],[-25.2,-67.6,1.2,'work','stand']])put(fireman(R()),x,z,a,{act,mode,talk:act==='hip'?1:null})
 for(const line of [[[-48,-76],[42,-76]],[[-40,-57],[36,-56]],[[-100,95],[120,95]]])for(const r of route(line,free,8))for(let i=0;i<3;i++)walkers.push({p:R()<.6?fireman(R()):worker(R(),'white'),route:r,dir:R()<.5?-1:1,side:.2,s:R()*r.len,v:0,want:1.7+.5*R(),phase:R()*6,yaw:null,pram:-1,pause:0,look:0})
 return {walkers,still,cars,flocks,groundAt:ground}
}
const route=(line,free,least=4)=>stretches(line,free,least,.7)
/**
 * Who is on duty in a scene. free(x,z) says where one can stand.
 * kind: 'route' (hall, corridor, control room), 'yard' (grounds and turbine hall) or a floor number.
 */
export function onDuty(kind,free,seats=[]){
 const R=rng(2504+(typeof kind==='number'?kind*37:kind==='yard'?911:5)),walkers=[],still=[],cars=[],flocks=[]
 const walk=(line,n,dress,least)=>{for(const r of route(line,free,least))for(let i=0;i<n;i++)walkers.push({p:worker(R(),dress),route:r,dir:R()<.5?-1:1,side:.1+.25*R(),s:R()*r.len,v:0,want:1.05+.3*R(),phase:R()*6,yaw:null,pram:-1,pause:0,look:0})}
 const stand=(x,z,yaw,h,dress='white',extra={})=>still.push({p:worker(R(),dress),x,z,yaw,h,mode:'stand',...extra})
 if(kind==='route'){
  // Control room: three at the desks, two in conversation, one reading the recorders.
  const y=controlY,dx=11.4,cz=31+shift
  for(const [t,a] of [[-.98,.12],[-.05,-.2],[.95,.35]]){const r=3.35-.98,yaw=Math.atan2(cos(t),sin(t))+a*.4;still.push({p:worker(R()),x:dx+r*cos(t)-.02,z:cz+r*sin(t)*1.12,yaw,h:y+.01,height:.5,mode:'sit',talk:t<0?1.3:null})}
  stand(9.0,cz+3.6,2.1,y,'white',{talk:.4});stand(9.85,cz+3.25,-1.2,y,'white',{talk:3.1});stand(17.9,cz+4.2,.75,y,'white')
  walk([[0,30.4],[0,44.6]],1,'white')
  // Pump motors and the reactor hall.
  stand(-6.2,cz+1.3,.1,y,'blue');stand(-17.6,cz-.7,PI+.5,y,'white',{talk:2});stand(-17.1,cz-1.6,-.4,y,'white',{talk:5})
  stand(9.4,-8.6,H+.25,0);stand(-9.1,2.2,-H,0,'white',{talk:1});walk([[9.65,-54],[9.65,-2]],1,'white',9)
  // The hall crew: at the refuelling machine, on the lid and along the storage pool.
  for(const [x,z,a,act,dress] of [[2.6,1.8,2.4,'work'],[3.4,.9,-.6,'hip'],[-3.1,-2.2,.7,'back'],[4.6,9.3,PI,'pocket'],[5.4,8.4,-1.2,'fold','blue']])if(free(x,z))stand(x,z,a,lid(x,z),dress||'white',{act,talk:x})
  for(let i=0,n=0;i<60&&n<7;i++){const x=-9+R()*18,z=-54+R()*44;if(!free(x,z)||still.some(q=>Math.hypot(q.x-x,q.z-z)<2.5))continue;n++;stand(x,z,R()*6.28,lid(x,z),n%3?'white':'blue',{act:['work','fold','hip','back'][n%4],talk:R()*6});if(n%2&&free(x+.9,z+.3))stand(x+.9,z+.3,-H,lid(x+.9,z+.3),'white',{act:'pocket',talk:R()*6})}
  return {walkers,still,cars,flocks,groundAt:(x,z)=>z>30?y:lid(x,z)}
 }
 if(kind==='yard'){
  // Operating aisles of the turbine hall.
  for(const z of [57.2,95.2,99])for(let x=-100;x<600;x+=78)walk([[x,z],[x+70,z]],1,(x+z)%3<1?'blue':'white',14)
  for(let k=0;k<170;k++){const x=-108+R()*700,z=60+R()*36;if(free(x,z)&&free(x+.8,z)){stand(x,z,R()*6.28,undefined,k%2?'blue':'white',{talk:R()*6,act:['work','fold','hip','back','work','pocket'][k%6]});if(k%3===0)stand(x+.8,z+.1,-H,undefined,'blue',{talk:R()*6,mode:k%6?'stand':'crouch'})}}
  // Set 7 is being read off and talked about; a pair rests on the hatch covers.
  for(const [x,z,a,act,d] of [[34,85.5,-2.2,'work','white'],[33,84.6,.6,'fold','white'],[27.5,81.5,-2.4,'hip','blue'],[22,77.5,-2.4,'work','white'],[31,91.6,-1.2,'back','white'],[38.5,88.6,-2.8,'work','blue'],[14,84,-1,'pocket','white'],[39.6,88.3,PI,'work','blue'],[43.2,88.2,PI+.2,'work','blue'],[47.2,86.2,-1.4,'hip','white'],[43.9,83.9,.1,'work','blue'],[13.2,84.4,2,'fold','blue']])if(free(x,z))stand(x,z,a,undefined,d,{act,talk:x})
  // Working parties on the south road, and what drives past them.
  for(const [x,z,a,kind] of parties)for(const [u,v,look,act,mode] of hands[kind])if(free(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v))stand(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v,look+a,undefined,u*v>0?'grey':'blue',{act,mode,talk:u+v})
  for(const r of stretches([[-185,134],[1000,134]],()=>true,200,9))for(const [s,dir,k,which,want] of [[60,1,'lorries',0,7],[330,1,'cars',2,9],[560,1,'lorries',0,7],[800,1,'buses',1,8],[150,-1,'cars',4,9],[420,-1,'lorries',0,7],[690,-1,'cars',1,9],[980,-1,'buses',0,8]])cars.push({route:r,dir,off:1.75,s,v:0,want,kind:k,which,yaw:null})
  // Early shift on the north road.
  for(const z of [-88.6,-89.8,-91])walk([[-176,z],[70,z]],7,z===-89.8?'white':'grey',12)
  for(const [x,z] of [[-151,-90.4],[-133,-89.6],[-118,-90.8],[-96,-90]])if(free(x,z)&&free(x+.9,z)){stand(x,z,H,undefined,'grey',{talk:x});stand(x+.9,z,-H,undefined,'white',{talk:x+3})}
  // Grounds in front of the blocks and at the main entrance.
  for(const [line,n] of [[[[-110,-60],[60,-60]],3],[[[60,-52],[230,-52]],4],[[[230,-60],[420,-60]],4],[[[430,-64],[640,-64]],4],[[[700,96],[850,96]],5],[[[735,70],[735,125]],3],[[[775,60],[775,130]],4],[[[-30,118],[600,118]],16],[[[-120,121.5],[600,121.5]],14]])walk(line,n,R()<.5?'white':'grey',12)
  for(let k=0;k<22;k++){const x=k<11?-90+R()*500:735+R()*90,z=k<11?(x<39?-46.4:-88.4):62+R()*55;if(free(x,z)&&free(x,z+.9)){stand(x,z,0,undefined,'grey',{talk:R()*6});stand(x,z+.9,PI,undefined,k%2?'blue':'grey',{talk:R()*6})}}
  return {walkers,still,cars,flocks,groundAt:ground}
 }
 const f=levels[kind];if(!f)return null
 for(const q of seats)if(R()<.42)still.push({p:worker(R(),R()<.75?'white':'blue'),x:q.x,z:q.z,yaw:q.yaw,h:0,height:.47,mode:'sit',act:['write','read','rest','drink','chin'][Math.floor(R()*5)],near:.4,talk:R()<.3?R()*6:null})
 for(const c of f.cells){
  const main='gt'.includes(c.kind),long=c.d>c.w,len=Math.max(c.w,c.d)
  if(main){const o=(R()-.5)*.5,line=long?[[c.x+o,c.t+1],[c.x+o,c.b-1]]:[[c.l+1,c.z+o],[c.r-1,c.z+o]];walk(line,len>40?2:len>15?1:R()<.3?1:0,R()<.7?'white':'blue',5);continue}
  if('bhqsl'.includes(c.kind)||R()>.42)continue
  // Somebody at work beside the machinery, near a wall and off the line through the door.
  for(let t=0;t<14;t++){
   const wall=Math.floor(R()*4),u=(wall<2?c.w:c.d)*(R()-.5)*.7,inset=1.95+.3*R(),[x,z,yaw]=[[c.x+u,c.t+inset,PI],[c.x+u,c.b-inset,0],[c.l+inset,c.z+u,-H],[c.r-inset,c.z+u,H]][wall]
   if(Math.hypot(x-c.x,z-c.z)<1||f.openings.some(e=>Math.hypot(e.x-x,e.z-z)<1.7)||!free(x,z))continue
   stand(x,z,yaw+(R()-.5)*.5,0,R()<.45?'blue':'white',{mode:R()<.2?'crouch':'stand'})
   if(R()<.3&&c.w*c.d>60&&free(x+.8,z)){stand(x+.8,z,-H,0,'white',{talk:R()*6});still[still.length-2].talk=R()*6}
   break
  }
 }
 return {walkers,still,cars,flocks,groundAt:()=>0}
}
