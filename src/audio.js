
// Synthesized mechanical sources. All distances are relative to the listener in metres.
export class Soundscape {
 constructor(){this.muted=false;this.era=0}
 start(){
   if(this.ctx){this.ctx.resume();return}
   const c=this.ctx=new AudioContext()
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
   this.gust.connect(this.shower)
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
 update(eye,dir,site,rainfall=0){
  const c=this.ctx;if(!c)return
  const sheltered=this.scene==='yard'&&eye[2]>53&&eye[2]<104&&eye[0]>-124&&eye[0]<626
  const mix=rainfall*(sheltered?.22:site?1:this.scene.startsWith('house')?.29:0)
  if(Math.abs(mix-(this.rainLevel||0))>.004||(!mix&&this.rainLevel)){
    this.rainLevel=mix
    this.shower.gain.setTargetAtTime(mix,c.currentTime,.16)
  }
  if(mix>0){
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
   const c=this.ctx;if(!c)return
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
 step(steel){
  this.burst(steel?315:152,.32,.62)
  this.burst(steel?2100:940,.21,.084,.043)
 }
 bell(position){
   const c=this.ctx
   if(!c)return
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
   this.burst(730,.2,.38,0,at)
   this.burst(335,1.09,.47,.045,at)
   this.burst(145,.44,.82,.66,at)
 }
}
