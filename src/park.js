// Local survey frames in the same metre grid as import-city.mjs.
// Derived from OpenStreetMap contributors (ODbL). See SOURCES.md.
import {sin,cos,PI,TAU,clamp} from './math.js'
export const wheel={id:205936308,x:-16.295,z:-265.8225,a:.563389,span:24.57,height:26,hub:14.155,radius:11.59,count:20}
export const track={id:278811221,x:-59.0425,z:-181.89,a:.510517,w:8.70,d:24.15}
export const canopy={id:776374098,x:-59.0025,z:-181.8825,a:.518607,w:10.55,d:25.32}
export const swing={id:205936759,x:-35.83,z:-235.6,a:.586,r:6.99}
export const boat={id:776370762,x:-41.1125,z:-212.92,a:.635539,w:14.066,d:5.756}
export const rides=[wheel,swing,boat,track]
export const promenade=[-6.26,-299.21,-2.07,-303.98,3.56,-306.91,8.29,-299.66,14.76,-289.73,6.9,-281.92,11.38,-275.66,20.35,-261.34,7.19,-253.29,1.51,-240.77,-2.28,-222.42,-6.86,-200.21,-16.73,-185.6,-22.4,-152.2,-28.09,-135.2,-38.17,-133.1,-50.22,-157.86,-49.19,-163.33,-46.33,-178.43,-46.33,-184.33,-46.33,-194.24,-47.22,-203.79,-29.4,-216.97,-30.66,-228.72,-22.4,-243.45,-20.32,-252.69,-16.63,-263.61,-5,-270.96,-6.82,-273.81,-16.01,-268,-10.15,-289.67]
export const toPark=(m,u,v)=>[m.x+cos(m.a)*u+sin(m.a)*v,m.z-sin(m.a)*u+cos(m.a)*v]
export const localPark=(m,x,z)=>[(x-m.x)*cos(m.a)-(z-m.z)*sin(m.a),(x-m.x)*sin(m.a)+(z-m.z)*cos(m.a)]
export const inPark=(x,z)=>x> -87&&x<30&&z> -308&&z< -148
export const rideOutlines=rides.map(m=>{
 const w=m===wheel?m.span/2:m.w/2,d=m===wheel?1.7:m.d/2
 return m===swing?Array.from({length:32},(_,i)=>toPark(m,m.r*cos(i*TAU/32),m.r*sin(i*TAU/32))).flat():[[-w,-d],[w,-d],[w,d],[-w,d]].flatMap(([x,z])=>toPark(m,x,z))
})
// Positions and colours are interpretations. Keep the same obstacles across time.
export const cars=[
 [-2.44,-10.32,2.75,1],[1.49,-9.55,3.64,0],[2.82,-6.01,1.87,2],[-2.75,-6.45,3.61,2],
 [-1.65,-3.4,2.43,0],[2.47,-2.64,3.32,1],[-2.58,.11,.42,1],[2.31,1.16,1.95,2],
 [-2.26,3.58,2.78,0],[2.72,5.09,1.74,0],[-1.97,7.43,-.14,1],[2.11,9.13,3.96,0]
].map(([x,z,a,paint],i)=>({x,z,a,paint,i}))
export const trees=[
 [wheel,-17,4,14],[wheel,-14,-4.2,17],[wheel,-10,-7.2,14],[wheel,-4,-7.1,19],[wheel,4,-9.6,12],[wheel,14.2,-3.2,16],[wheel,16.9,5,15],[wheel,-14.58,10.8,10],[wheel,15.1,16.3,7],
 [wheel,-11.9,-12.5,18],[wheel,-8.23,-12.45,15],[wheel,1.3,-12.86,13],[wheel,10.19,-7.64,16],[wheel,20.32,-2.64,15],
 [wheel,-17.9,15.7,16],[wheel,16.9,12.8,16],[wheel,21,9.34,10],[wheel,-19.14,1.28,12],
 [track,-6.64,-7.9,13],[track,-5.89,3.67,9],[track,5.95,-8.5,14],[track,6.92,-3.14,13],[track,-7.16,9.81,8],
 [track,-9.79,-12.71,18],[track,-10.56,-3.75,17],[track,-11.8,7.57,14],[track,-5.91,-12.99,9],
 [track,-3.71,-14.75,14],[track,2.613,-15.81,12],[track,6.59,-13.61,13],[track,9.66,-7.76,13],[track,7.33,9.82,14],
 [boat,8.88,-1.91,9],[boat,6.71,4.24,14],[swing,-8,4.35,10],[swing,7.92,-3.4,11],
 [swing,-10,-4.76,14],[swing,-9.64,7.23,8],[swing,-12.46,-1.34,12],[swing,5.48,-11.94,11],[swing,-4.34,-10.9,12],
 [boat,-9.1,1.1,12],[boat,-6.5,-6.61,10],[boat,.617,-7.11,11],[boat,8.451,5.54,9]
].map(([m,u,v,h],i)=>[...toPark(m,u,v),h,i+50])
export const cabin=i=>[sin(i*TAU/wheel.count)*wheel.radius,wheel.hub-cos(i*TAU/wheel.count)*wheel.radius]
const poses=(m,u,v,tx,tz,pitch)=>{
 const [x,z]=toPark(m,u,v)
 return {x,z,y:0,pitch,yaw:Math.atan2(tx-u,v-tz)-m.a,site:true,city:true}
}
export const parkViews={
 prypjat:poses(wheel,-7.24,27.2,0,0,.332),
 riesenrad:poses(wheel,-2.3,23.85,0,0,.361),
 gondel:poses(wheel,.22,2.46,0,0,-.27),
 speichen:poses(wheel,5.92,6.75,1.4,0,.918),
 parkweg:poses(wheel,1.9,41.6,0,0,.221),
 autoscooter:poses(track,.03,11.25,-.62,-3,-.027),
 autodrom:poses(track,11.9,5.26,0,0,.042),
 lenkrad:poses(track,-.28,7.55,-1.97,7.43,-.463),
 karussell:poses(swing,6.81,10.63,0,0,.15),
 schaukeln:poses(boat,-1.13,10.41,0,0,.087)
}
export function carBlocked(c,x,z){
 const [u,v]=localPark(c,x,z)
 const a=Math.max(0,Math.abs(u)-.24),d=Math.max(0,Math.abs(v)-.605)
 return a*a+d*d<.293
}
export function parkBlocked(x,z,hop=0){
 if(!inPark(x,z))return false
 const [u,v]=localPark(wheel,x,z),X=Math.abs(u),Z=Math.abs(v)
 if(X<12.46&&Z<1.49||X<5.7&&Z<1.65)return true
 if(Math.abs(X-4.81)<.889&&Math.abs(Z-3.27)<.94)return true
 if(hop<.35&&(Math.abs(X-1.55)<.21&&v>1.53&&v<6.2||X<5.45&&Z>4.36&&Z<4.75&&(v<0||X>1.45)))return true
 if(hop<.35&&(X<12.35&&Math.abs(Z-1.74)<.21&&X>1.43||Math.abs(X-12.27)<.19&&Z<1.74))return true
 const r=Math.hypot(x-swing.x,z-swing.z)
 if(r<3.23)return true
 if(r<8.63){
   // Fold the eight bench positions and stairs into one octant.
   const a=Math.atan2(x-swing.x,z-swing.z)-swing.a
   const t=a-Math.round(a*4/PI)*PI/4
   if(hop<.35&&r>6.99&&Math.abs(r*sin(t))>1.159)return true
   if(Math.abs(r*sin(t))<.91&&Math.abs(r*cos(t)-5.61)<.87)return true
 }
 const [s,t]=localPark(boat,x,z)
 if(Math.abs(s)<7.2&&Math.abs(t)<3.03)return true
 const [a,b]=localPark(track,x,z),A=Math.abs(a),D=Math.abs(b)
 if(A<5.71&&D<13.32){
   if(hop<.35&&Math.abs(A-4.35)<.205&&D<12.27&&D>1.25)return true
   if(hop<.35&&Math.abs(D-12.075)<.198&&A<4.49&&(A>1.2||b<0))return true
   const [p,q]=localPark(canopy,x,z)
   if(Math.abs(Math.abs(p)-4.96)<.27&&Math.abs(q-4.09*Math.round(q/4.09))<.28)return true
   if(cars.some(c=>carBlocked(c,a,b)))return true
 }
 return trees.some(([tx,tz])=>Math.hypot(x-tx,z-tz)<.28)
}
export function parkGround(x,z){
 const [u,v]=localPark(wheel,x,z)
 if(Math.abs(u)<1.55&&v>=1.4&&v<6.3)return .072+.602*clamp((6.3-v)/1.78,0,1)
 if(Math.abs(u)<5.5&&Math.abs(v)<4.56)return .674
 const [a,b]=localPark(track,x,z)
 if(Math.abs(a)<4.4&&Math.abs(b)<12.13)return .186
 const r=Math.hypot(x-swing.x,z-swing.z)
 if(r<7)return .89
 if(r<8.6)return .064+.826*(8.6-r)/1.6
 return .061
}
// A stationary seat changes the eye only. The walker stays in a free space.
export function seatAt(p){
 if(!p.city||!inPark(p.x,p.z))return null
 const [u,v]=localPark(wheel,p.x,p.z)
 if(Math.abs(u)<1.36&&v>1.61&&v<3.03&&cos(p.yaw+wheel.a)>.15){
   const [x,z]=toPark(wheel,-.41,.037)
   return {kind:'gondola',x,z,y:1.88,yaw:PI-wheel.a-.66,pitch:-.152}
 }
 const [x,z]=localPark(track,p.x,p.z)
 if(Math.abs(x)>track.w/2||Math.abs(z)>track.d/2)return null
 for(const car of cars){
   const d=Math.hypot(car.x-x,car.z-z)
   const [tx,tz]=toPark(track,car.x,car.z)
   if(d>2.06||((tx-p.x)*sin(p.yaw)-(tz-p.z)*cos(p.yaw))<.48*d)continue
   const [cu,cv]=toPark(car,-.105,.458),[a,b]=toPark(track,cu,cv)
   return {kind:'dodgem',x:a,z:b,y:1.325,yaw:-track.a-car.a,pitch:-.489}
 }
 return null
}
