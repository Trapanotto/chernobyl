
// Pure radiation proxy for the 26/27 April 1986 dosimeter click layer (0 outside era 1).
export function radiationLevel(p,era,homeId=0,roomKind=''){
 if(era!==1)return 0
 if(p.house!=null){
  if(homeId===783440881&&roomKind==='sluice')return .65
  if(homeId===783440881)return .45
  if(homeId===11578989&&roomKind==='pharmacy')return .4
  return 0
 }
 if(p.city)return .06
 if(p.plan!=null)return .35
 if(p.site)return Math.max(.08,Math.min(1,42/Math.max(18,Math.hypot(p.x-8,p.z+2))))
 return p.z<24?.9:.25
}

// Fraction of exterior sound transmitted at a doorway or through windows.
export function exposure(scene,site,era,eye,opening=0){
 if(scene==='yard'&&eye[1]<31&&eye[2]>53&&eye[2]<104&&eye[0]>-124&&eye[0]<626)return .22
 if(site)return 1
 if(!scene.startsWith('house'))return 0
 const closed=era===2?.43:.14
 return closed+(.86-closed)*Math.min(1,Math.max(0,opening))
}

// Synthesized mechanical sources. All distances are relative to the listener in metres.
const footfalls={steel:[315,2100,.32],concrete:[152,940,.32],room:[217,1280,.24],soil:[105,674,.17],paving:[183,1470,.26]}
export class Soundscape {
 constructor(){this.muted=false;this.era=0}
 async start(){
   if(this.muted)return
   // Audio can be unavailable even on devices with a working WebGL context.
   // Only publish a usable graph to the frame loop and allow a later retry.
   let context=this.ctx
   try{
     if(!context){
       context=this.ctx=new AudioContext()
       this.initialize()
     }
     if(context.state!=='running')await context.resume()
   }catch(error){
     if(this.ctx!==context)return
     this.ctx=null
     this.people=null
     this.rainLevel=0
     this.muted=true
     try{await context?.close()}catch{}
     throw error
   }
 }
 initialize(){
   const c=this.ctx
   const bus=this.bus=c.createGain()
   const limiter=c.createDynamicsCompressor()
   bus.connect(limiter).connect(c.destination)
   bus.gain.value=0
   this.noise=c.createBuffer(1,c.sampleRate*4,c.sampleRate)
   const noise=this.noise.getChannelData(0)
   for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
   const verb=c.createConvolver(),impulse=c.createBuffer(2,Math.floor(c.sampleRate*3.45),c.sampleRate)
   for(let k=0;k<2;k++){
     const data=impulse.getChannelData(k)
     for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(c.sampleRate*.62))*(i>c.sampleRate*.047?1:0)
   }
   verb.buffer=impulse
   this.reverb=c.createGain();this.reverb.gain.value=.29
   this.reverb.connect(verb).connect(bus)
   this.layers=[0,1,2].map(()=>{const l=c.createGain();l.gain.value=0;l.connect(bus);l.connect(this.reverb);return l})
   const [plant,fire,wind]=this.layers
   this.tone(plant,50,.063);this.tone(plant,100,.021)
   this.tone(plant,57.5,.025,[-5,5,-4]);this.tone(plant,151,.014,[9,4,8])
   this.tone(plant,84,.058,[-8,-23.5,34]);this.hiss(plant,412,.14,[-16,-24.5,41])
   this.tone(plant,249,.018,[-14,2,2]);this.tone(plant,75,.026,[12,-24.5,38])
   this.hiss(plant,327,.109,[-5,2,-4]);this.hiss(plant,1800,.031,[12,-22.5,38])
   this.hiss(plant,753,.08,[-15,2,-11]);this.hiss(plant,134,.17,[10,5,1])
   this.tone(plant,72,.06,[-4.57,-8.1,32.4])
   this.hiss(plant,382,.24,[4.57,-8.5,38])
   this.tone(plant,94,.064,[1,-39,45])
   this.hiss(plant,252,.21,[-2,-38,68])
   this.hiss(wind,470,.128,[1,-39,57])
   this.hiss(fire,183,.34,[1,2,1]);this.hiss(fire,793,.13,[2,1,4])
   this.tone(fire,38,.071)
   const siren=this.tone(fire,430,.016,[0,3,22])
   const mod=c.createOscillator(),amp=c.createGain()
   mod.frequency.value=.29;amp.gain.value=52;mod.connect(amp).connect(siren.frequency);mod.start()
   this.hiss(wind,230,.075);this.hiss(wind,1010,.024,[-7,13,-4])
   this.hiss(wind,147,.1,[2,1,43])
   this.shower=c.createGain()
   this.shower.gain.value=0
   this.shower.connect(bus)
   this.hiss(this.shower,3070,.159)
   this.hiss(this.shower,835,.127)
   this.gust=this.spatial([0,0,0])
   this.breeze=c.createGain()
   this.breeze.gain.value=0
   this.breeze.connect(bus)
   this.breeze.connect(this.reverb)
   this.windLevel=0
   this.nextCreak=c.currentTime+9
   this.gust.connect(this.breeze)
   this.hiss(this.gust,1330,.054)
   this.hiss(this.gust,259,.198)
   this.outdoor=c.createGain()
   this.outdoor.connect(bus)
   this.hiss(this.outdoor,282,.127);this.hiss(this.outdoor,1530,.027)
   for(const x of [0,100,310,440])this.tone(this.outdoor,66+x/80,.049,[x,10,88])
   this.town=c.createGain()
   this.town.connect(bus)
   this.hiss(this.town,270,.132)
   this.hiss(this.town,1070,.037)
   this.hiss(this.town,1920,.062,[-13,6,-253])
   this.hiss(this.town,899,.083,[627,1,-235])
   this.dwelling=c.createGain()
   this.dwelling.gain.value=0
   this.dwelling.connect(bus)
   this.hiss(this.dwelling,322,.037)
   this.hiss(this.dwelling,1650,.015,[3,1.1,-3])
   this.hiss(this.dwelling,480,.027,[-8,1.3,8])
   this.signal=c.createGain()
   this.signal.gain.value=0
   this.speaker=this.spatial([0,0,0])
   this.signal.connect(this.speaker).connect(bus)
   this.hiss(this.signal,2410,.082)
   this.tone(this.signal,100,.027)
   this.tone(this.signal,993,.006)
   this.television(this.activeTV)
   this.motors=c.createGain()
   this.motors.connect(bus);this.motors.connect(this.reverb)
   for(const z of [-30.5,30.5])for(let i=0;i<4;i++){
    const xyz=[-9+6*i,1.8,z]
    this.tone(this.motors,74.7+.17*i,.032,xyz)
    this.hiss(this.motors,423+i*33,.067,xyz)
   }
   this.switch(this.era,this.site,this.scene);this.volume()
 }
 /** Four murmuring voices and three engines that are handed to whoever is nearest. */
 crowdSources(){
  const c=this.ctx,out=c.createGain();out.connect(this.bus);const wet=c.createGain();wet.gain.value=.3;out.connect(wet).connect(this.reverb)
  const voices=[0,1,2,3].map(()=>{
   const at=this.spatial([0,-50,0]);at.refDistance=1.6;at.rolloffFactor=1.25;at.connect(out)
   const env=c.createGain();env.gain.value=0;env.connect(at)
   const osc=c.createOscillator();osc.type='sawtooth';osc.frequency.value=130
   const breath=c.createBufferSource(),air=c.createGain();breath.buffer=this.noise;breath.loop=true;air.gain.value=.05;breath.connect(air)
   const formants=[[600,1,7],[1150,.5,9],[2500,.16,10]].map(([f,g,q])=>{const b=c.createBiquadFilter(),a=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=g;osc.connect(b);air.connect(b);b.connect(a).connect(env);return b})
   osc.start();breath.start(0,Math.random()*3)
   return {at,env,osc,formants,until:0,quiet:Math.random()*2,who:null}
  })
  const engines=[0,1,2].map(()=>{
   const at=this.spatial([0,-50,0]);at.refDistance=5;at.rolloffFactor=1.1;at.connect(out)
   const g=c.createGain();g.gain.value=0;g.connect(at)
   const low=c.createBiquadFilter();low.type='lowpass';low.frequency.value=320;low.connect(g)
   const osc=[1,1.51].map((k,i)=>{const o=c.createOscillator(),a=c.createGain();o.type='sawtooth';o.frequency.value=34*k;a.gain.value=i?.09:.2;o.connect(a).connect(low);o.start();return o})
   const road=c.createBufferSource(),tyre=c.createBiquadFilter(),t=c.createGain();road.buffer=this.noise;road.loop=true;tyre.type='bandpass';tyre.frequency.value=760;tyre.Q.value=.6;t.gain.value=0;road.connect(tyre).connect(t).connect(at);road.start(0,Math.random()*3)
   return {at,g,osc,t}
  })
  return this.people={voices,engines,next:0,bird:0,bar:0,note:0,clink:0,geiger:0,wave:0}
 }
 /** Syllables without words. */
 speak(v,child,woman){
  const c=this.ctx,vowels=[[730,1090],[570,840],[300,870],[270,2290],[530,1840],[640,1190]],base=child?290:woman?205:118;let t=Math.max(c.currentTime+.02,v.until)
  const n=3+Math.floor(Math.random()*8)
  for(let i=0;i<n;i++){
   const [a,b]=vowels[Math.floor(Math.random()*6)],k=child?1.3:woman?1.14:1,len=.09+Math.random()*.12,f=base*(1.12-.22*i/n+.12*(Math.random()-.5))
   v.osc.frequency.setTargetAtTime(f,t,.03);v.formants[0].frequency.setTargetAtTime(a*k,t,.025);v.formants[1].frequency.setTargetAtTime(b*k,t,.025)
   v.env.gain.setTargetAtTime((child?.62:.52)*(.6+.5*Math.random()),t,.018);v.env.gain.setTargetAtTime(.0001,t+len*.72,.026);t+=len+(Math.random()<.2?.1:.02)
  }
  v.until=t;v.quiet=t+.3+Math.random()*2.8
 }
 chirp(at,kind){
  const c=this.ctx,out=this.spatial(at);out.refDistance=6;out.connect(this.bus);let t=c.currentTime+.03
  const note=(f0,f1,len,vol)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+len*.25);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)}
  if(kind===0)for(let i=0;i<3+Math.random()*4;i++){note(3300+Math.random()*500,2500,.07,.05);t+=.13+Math.random()*.09} // sparrow
  else if(kind===1)for(let i=0;i<4;i++){note(5200,5000,.08,.035);t+=.12;note(3900,3700,.13,.045);t+=.19} // great tit
  else if(kind===2){let f=2300;for(let i=0;i<9;i++){note(f,f*(.8+Math.random()*.55),.06+Math.random()*.1,.045);f=1900+Math.random()*1900;t+=.1+Math.random()*.12}} // blackbird
  else for(let i=0;i<2+Math.random()*2;i++){for(const k of [1,1.03,2.02,3.1])note(k*560,k*430,.24,.02/k);t+=.42} // crow
 }
 /** A slow waltz from the loudspeaker on the square, made up for this place. */
 waltz(at){
  const c=this.ctx,p=this.people;if(!p.horn){const s=p.horn=this.spatial(at);s.refDistance=9;s.rolloffFactor=1.05;const hi=c.createBiquadFilter(),lo=c.createBiquadFilter();hi.type='highpass';hi.frequency.value=480;lo.type='lowpass';lo.frequency.value=2600;p.radio=c.createGain();p.radio.gain.value=.16;p.radio.connect(hi).connect(lo).connect(s).connect(this.bus);p.bar=c.currentTime+.2}
  const chords=[[57,60,64],[57,60,64],[62,65,69],[62,65,69],[64,68,71],[64,68,71],[57,60,64],[57,60,64],[53,57,60],[60,64,67],[62,65,69],[57,60,64],[64,68,71],[64,68,71],[57,60,64],[57,60,64]],tune=[[76,2],[74,1],[72,2],[71,1],[69,3],[74,1],[77,1],[81,1],[80,2],[77,1],[76,3],[72,2],[74,1],[76,3],[77,2],[76,1],[74,2],[72,1],[74,1],[76,1],[72,1],[71,2],[69,1],[68,2],[71,1],[69,3],[69,3]]
  if(p.bar>c.currentTime+1.2)return
  const beat=.42,play=(m,t,len,vol)=>{for(const d of [-.06,.06]){const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=440*2**((m+d-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.045);g.gain.setValueAtTime(vol,t+len*.8);g.gain.linearRampToValueAtTime(.0001,t+len);o.connect(g).connect(p.radio);o.start(t);o.stop(t+len+.02)}}
  const i=p.note%16,ch=chords[i];play(ch[0]-12,p.bar,beat*.8,.24);for(const b of [1,2])for(const m of ch.slice(1))play(m,p.bar+b*beat,beat*.5,.09)
  let q=0;for(const [m,l] of tune){if(q>=i*3&&q<i*3+3)play(m,p.bar+(q-i*3)*beat,l*beat*.96,.2);q+=l}
  p.bar=Math.max(p.bar,c.currentTime)+3*beat;p.note++;if(p.note%32===0)p.bar+=7
 }
 /** Life around the listener. near: result of heard(); options say which sounds belong to the place. */
 life(near,eye,{birds=0,music=null,clink=false,radiation=0,water=false}={}){
  const c=this.ctx;if(!c||c.state!=='running')return
  const p=this.people??this.crowdSources(),t=c.currentTime
  if(radiation>0&&t>p.geiger){
   this.burst(2750+Math.random()*450,.009,.022+.02*radiation)
   p.geiger=t+(-Math.log(Math.max(1e-3,Math.random())))/(1.2+12*radiation)
  }
  if(water&&t>p.wave){
   const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),o=this.spatial([eye[0],-.9,eye[2]])
   src.buffer=this.noise;f.type='bandpass';f.frequency.value=240+Math.random()*180;f.Q.value=.9
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.028,t+.32);g.gain.exponentialRampToValueAtTime(.0001,t+.92)
   src.connect(f).connect(g).connect(o).connect(this.bus);src.start(t,Math.random()*2);src.stop(t+.96)
   p.wave=t+1.7+Math.random()*1.8
  }
  for(const [i,e] of p.engines.entries()){const q=near?.cars[i];if(!q){e.g.gain.setTargetAtTime(0,t,.2);e.t.gain.setTargetAtTime(0,t,.2);continue}
   e.at.positionX.setTargetAtTime(q.x,t,.05);e.at.positionY.setTargetAtTime(.7,t,.05);e.at.positionZ.setTargetAtTime(q.z,t,.05);const rev=(q.big?21:31)+q.v*(q.big?2.1:3.6);e.osc[0].frequency.setTargetAtTime(rev,t,.12);e.osc[1].frequency.setTargetAtTime(rev*1.51,t,.12);e.g.gain.setTargetAtTime(q.big?.6:.34,t,.2);e.t.gain.setTargetAtTime(Math.min(.22,q.v*.017),t,.2)}
  if(t<p.next)return
  p.next=t+.18
  for(const v of p.voices){
   if(t<v.until)continue
   if(t<v.quiet)continue
   const free=(near?.voices??[]).filter(q=>!p.voices.some(o=>o!==v&&o.who===q.id));v.who=null
   if(!free.length){v.quiet=t+1;continue}
   const q=free[Math.floor(Math.random()*free.length)];v.who=q.id;v.at.positionX.value=q.x;v.at.positionY.value=q.y??1.5;v.at.positionZ.value=q.z;this.speak(v,q.child,q.woman)
  }
  for(const s of near?.steps??[])this.burst(s.hard?900:420,.09,.05,0,[s.x,(s.y??0)+.05,s.z])
  if(birds&&t>p.bird){const a=Math.random()*6.28,d=7+Math.random()*22,k=Math.random();this.chirp([eye[0]+Math.sin(a)*d,3+Math.random()*7,eye[2]+Math.cos(a)*d],this.era===2&&k<.3?3:k<.45?0:k<.72?1:k<.93?2:3);p.bird=t+(.8+Math.random()*4.5)/birds}
  if(clink&&t>p.clink){const a=Math.random()*6.28,d=2+Math.random()*7,o=this.spatial([eye[0]+Math.sin(a)*d,.9,eye[2]+Math.cos(a)*d]);o.connect(this.bus);o.connect(this.reverb);for(const [f,g] of [[3100+Math.random()*900,.03],[5300,.014],[7400,.007]]){const s=c.createOscillator(),e=c.createGain();s.frequency.value=f;e.gain.setValueAtTime(g,t);e.gain.setTargetAtTime(.0001,t+.004,.05);s.connect(e).connect(o);s.start();s.stop(t+.5)}p.clink=t+.4+Math.random()*2.2}
  if(music)this.waltz(music);else if(p.horn&&p.radio)p.radio.gain.setTargetAtTime(0,t,.4)
  if(music&&p.radio)p.radio.gain.setTargetAtTime(.16,t,.4)
 }
 spatial(at){
  const p=this.ctx.createPanner()
  p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3.8;p.rolloffFactor=.81
  p.positionX.value=at[0];p.positionY.value=at[1];p.positionZ.value=at[2]
  return p
 }
 node(out,amount,at){
   const g=this.ctx.createGain();g.gain.value=amount
   if(at)g.connect(this.spatial(at)).connect(out)
   else g.connect(out)
   return g
 }
 tone(out,freq,amount,at){
   const osc=this.ctx.createOscillator()
   osc.frequency.value=freq;osc.connect(this.node(out,amount,at));osc.start()
   return osc
 }
 hiss(out,freq,amount,at){
   const c=this.ctx,noise=c.createBufferSource(),filter=c.createBiquadFilter()
   noise.buffer=this.noise;noise.loop=true;filter.type='bandpass';filter.frequency.value=freq
   noise.connect(filter).connect(this.node(out,amount,at));noise.start(0,Math.random()*3)
 }
 update(eye,dir,site,rainfall=0,wind=0,opening=0){
  const c=this.ctx;if(this.muted||!c||c.state!=='running')return
  const outside=exposure(this.scene,site,this.era,eye,opening)
  const mix=rainfall*outside,level=wind*wind*outside
  if(Math.abs(level-this.windLevel)>.004||(!level&&this.windLevel)){
    this.windLevel=level
    this.breeze.gain.setTargetAtTime(level,c.currentTime,.18)
  }
  if(this.era===2&&!site&&outside&&wind>.52&&c.currentTime>this.nextCreak){
    this.nextCreak=c.currentTime+13+Math.random()*24
    const source=[eye[0]-3,eye[1]+1.2,eye[2]+Math.random()*6-3]
    this.burst(494,.63,.07*wind,0,source)
    this.burst(278,.48,.12*wind,.19,source)
  }
  if(Math.abs(mix-(this.rainLevel||0))>.004||(!mix&&this.rainLevel)){
    this.rainLevel=mix
    this.shower.gain.setTargetAtTime(mix,c.currentTime,.16)
  }
  if(level>0){
    const t=c.currentTime
    this.gust.positionX.setTargetAtTime(eye[0]-4,t,.075)
    this.gust.positionY.setTargetAtTime(eye[1]+1,t,.075)
    this.gust.positionZ.setTargetAtTime(eye[2]+5*Math.sin(t*.26),t,.075)
  }
  const l=c.listener
  for(let i=0;i<3;i++){
   l['position'+'XYZ'[i]].setTargetAtTime(eye[i],c.currentTime,.024)
   l['forward'+'XYZ'[i]].setTargetAtTime(dir[i],c.currentTime,.024)
  }
  this.reverb.gain.setTargetAtTime(site?.035:this.scene.startsWith('house')?.115:eye[1]< -36?.46:eye[1]<0||eye[2]>22?.17:.29,c.currentTime,.13)
 }
 television(at){
   this.activeTV=at
   if(!this.ctx)return
   if(at)for(let i=0;i<3;i++)this.speaker['position'+'XYZ'[i]].value=at[i]
   this.signal.gain.setTargetAtTime(at?1:0,this.ctx.currentTime,.041)
 }
 volume(){
  if(this.ctx)this.bus.gain.setTargetAtTime(this.muted?0:.77,this.ctx.currentTime,.09)
 }
 switch(era,site=false,scene='route'){
  this.era=era;this.site=site;this.scene=scene
  if(!this.ctx)return
  const city=scene==='city',home=scene.startsWith('house')
  this.dwelling.gain.setTargetAtTime(home?(era===2?1.65:1):0,this.ctx.currentTime,.18)
  this.outdoor.gain.setTargetAtTime(site&&!city?1:0,this.ctx.currentTime,.18)
  this.town.gain.setTargetAtTime(city?1:0,this.ctx.currentTime,.18)
  this.motors.gain.setTargetAtTime(scene==='floor4'&&era===0?1:0,this.ctx.currentTime,.18)
  this.layers.forEach((g,i)=>g.gain.setTargetAtTime(i===era&&!city&&!home?(site?.22:1):0,this.ctx.currentTime,.22))
 }
 burst(freq,duration,volume,delay=0,at){
   const c=this.ctx;if(this.muted||!c)return
   const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
   src.buffer=this.noise
   f.type='lowpass';f.frequency.value=freq;f.Q.value=1.4
   const start=c.currentTime+delay
   g.gain.setValueAtTime(.0001,start)
   g.gain.exponentialRampToValueAtTime(volume,start+.009)
   g.gain.exponentialRampToValueAtTime(.0001,start+duration)
   src.connect(f).connect(g)
   const dest=at?g.connect(this.spatial(at)):g
   dest.connect(this.bus);dest.connect(this.reverb)
   src.start(start,Math.random()*2);src.stop(start+duration+.05)
 }
 step(surface,wet=0){
  if(this.muted||!this.ctx)return
  const [low,high,length]=footfalls[surface]||footfalls.concrete
  const variation=.94+Math.random()*.12
  this.burst(low*variation,length,.58)
  this.burst(high*variation,.21,.084,.043)
  if(surface==='soil')this.burst(3200,.19,.046,.073)
  if(wet>.12&&(surface==='soil'||surface==='paving'))this.burst(3750,.14,.09*wet,.024)
 }
 bell(position){
   const c=this.ctx
   if(this.muted||!c)return
   const out=this.spatial(position)
   out.connect(this.bus);out.connect(this.reverb)
   for(const [freq,gain,fall] of [[1175,.119,.33],[1859,.058,.24],[2513,.026,.13],[3540,.037,.18]]){
     const osc=c.createOscillator(),env=c.createGain()
     osc.frequency.value=freq
     env.gain.setValueAtTime(gain,c.currentTime)
     env.gain.setTargetAtTime(.0001,c.currentTime+.012,fall)
     osc.connect(env).connect(out)
     osc.start();osc.stop(c.currentTime+2.1)
   }
 }
 door(at){
   if(this.era===2&&this.scene?.startsWith('house')){
     for(let i=0;i<5;i++)this.burst(820-i*85,.16,.08,.09+i*.066,at)
   }
   this.burst(730,.2,.38,0,at)
   this.burst(335,1.09,.47,.045,at)
   this.burst(145,.44,.82,.66,at)
 }
}
