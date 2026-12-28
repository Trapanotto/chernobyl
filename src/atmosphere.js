// Visual simulation in seconds. This clock never changes the historical date.
export const weatherNames=['Trocken','Regen','Wechselnd','Nebel','Böen']
const clamp=x=>Math.max(0,Math.min(1,x))
const valid=(x,fallback=0)=>Number.isFinite(x)?clamp(x):fallback
const approach=(from,to,dt,tau)=>to+(from-to)*Math.exp(-dt/tau)
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function atmosphere(day,saved={}){
 const s=saved??{}
 return {age:Number.isFinite(s.age)&&s.age>=0?s.age%180:0,
   rain:valid(s.rain),mist:valid(s.mist),wind:valid(s.wind,.24),wet:valid(s.wet),
   drift:Number.isFinite(s.drift)&&Math.abs(s.drift)<1e7?s.drift:0,
   light:valid(s.light,+day),cycle:s.cycle===true,phase:valid(s.phase,day?0:.5)}
}
export function advanceSky(a,mode,dt,day,era){
 a.age=(a.age+dt)%180
 const t=a.age*Math.PI/90
 // A calm fog bank precedes gusts and showers, then the ground dries.
 const front=mode===2?smooth(.48+.86*Math.sin(t-.64)):0
 const rain=mode===1?1:front
 const mist=mode===3?1:mode===2?.72*smooth(Math.cos(t+.58)):.12*rain
 const gust=.5+.28*Math.sin(t*19)+.22*Math.sin(t*43+1.4)
 const wind=mode===4?.53+.47*gust:mode===3?.055:.12+.15*gust+rain*(.24+.4*gust)
 a.wind=approach(a.wind,wind,dt,.65)
 a.rain=approach(a.rain,rain,dt,1.1)
 a.mist=approach(a.mist,mist,dt,2.3)
 a.drift+=dt*(.28+4.2*a.wind)
 // The 26/27 April switch controls the evacuation. Never animate that switch.
 if(a.cycle&&era!==1)a.phase=(a.phase+dt/360)%1
 else a.phase=day?0:.5
 const target=a.cycle&&era!==1?smooth(.5+1.55*Math.cos(2*Math.PI*a.phase)):+day
 a.light=approach(a.light,target,dt,1.35)
 a.wet=approach(a.wet,a.rain,dt,a.rain>a.wet?3:66-23*a.wind-19*a.light)
 return a
}
