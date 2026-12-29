import {cues,rate} from './sound-bank.js'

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

// One request after the first user gesture. Offline editions include the same bytes.
async function readBank(ctx){
 let bytes
 if(globalThis.embeddedAudio){
   const raw=atob(globalThis.embeddedAudio)
   bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0)).buffer
 }else{
   const response=await fetch('assets/sound-v1.mp3')
   if(!response.ok)throw Error('Sounddatei fehlt')
   bytes=await response.arrayBuffer()
 }
 const bank=await ctx.decodeAudioData(bytes)
 // MP3 decoders differ in whether they discard encoder delay. The first
 // switch transient starts 15 ms into its cue. Locate it before slicing.
 const pcm=bank.getChannelData(0),hz=bank.sampleRate
 const first=pcm.subarray(0,Math.round(.25*hz)).findIndex(x=>Math.abs(x)>.045)
 const delay=Math.max(0,first-Math.round(.115*hz))
 if(first<0)throw Error('Unvollständige Sounddatei')
 const clips={}
 for(const [name,[start,length]] of Object.entries(cues)){
   const from=Math.round(start*hz/rate)+delay,n=Math.round(length*hz/rate)
   if(from+n>pcm.length)throw Error('Sound fehlt · '+name)
   const clip=ctx.createBuffer(1,n,hz)
   clip.copyToChannel(pcm.subarray(from,from+n),0)
   // Smooth the remaining few samples of codec ringing at both boundaries.
   const data=clip.getChannelData(0)
   for(let i=0;i<64;i++){data[i]*=i/64;data[n-1-i]*=i/64}
   clips[name]=clip
 }
 return clips
}
// Exclude small ornamental basins and treatment tanks from the river mix.
export function broadWater(p){
 for(let i=2;i<p.length;i+=2)if((p[i]-p[0])**2+(p[i+1]-p[1])**2>40**2)return true
 return false
}
// Anchor waves to the nearest water edge, including the closing edge of each
// polygon. The panner handles distance, with a soft fade at the audible limit.
export function shorelineSource(banks,level,[x,y,z]){
 const reach=52
 let best=reach*reach-(y-level)**2,at=null
 if(best<=0)return null
 for(const p of banks)for(let j=p.length-2,i=0;i<p.length;j=i,i+=2){
   const u=p[i]-p[j],v=p[i+1]-p[j+1]
   const t=Math.max(0,Math.min(1,((x-p[j])*u+(z-p[j+1])*v)/(u*u+v*v||1)))
   const a=p[j]+u*t,b=p[j+1]+v*t,d=(x-a)**2+(z-b)**2
   if(d<best){best=d;at=[a,level,b]}
 }
 if(!at)return null
 const distance=Math.sqrt(best+(y-level)**2)
 return {at,gain:.36*Math.min(1,(reach-distance)/16)}
}
function position(node,point,time){
 for(let i=0;i<3;i++){
   const param=node['position'+'XYZ'[i]]
   if(time==null)param.value=point[i]
   else param.setTargetAtTime(point[i],time,.052)
 }
}
const pick=name=>Math.random()<.5?name:name+'2'
export class Soundscape {
 constructor(){
   this.muted=false;this.era=0;this.scene='route';this.layers=new Map()
   this.previousStep={}
 }
 async start(){
   if(this.muted)return
   if(this.starting)return this.starting
   this.starting=this.connect()
   try{await this.starting}finally{this.starting=null}
 }
 async connect(){
   try{
     if(!this.ctx){
       this.ctx=new AudioContext()
       const load=this.initialize()
       // Resume during the gesture even while the network request is pending.
       await Promise.all([load,this.ctx.state==='running'?null:this.ctx.resume()])
     }else if(this.ctx.state!=='running')await this.ctx.resume()
   }catch(error){
     const failed=this.ctx
     this.ctx=null;this.clips=null;this.bus=null;this.layers.clear();this.muted=true
     try{await failed?.close()}catch{}
     throw error
   }
 }
 async initialize(){
   const c=this.ctx
   this.bus=c.createGain()
   this.bus.gain.value=0
   const limiter=c.createDynamicsCompressor()
   limiter.threshold.value=-12;limiter.ratio.value=7
   this.bus.connect(limiter).connect(c.destination)
   // Early wall reflections plus a filtered tail made from the actual clips.
   this.room=c.createGain()
   this.room.gain.value=0
   for(const seconds of [.031,.067,.113]){
     const delay=c.createDelay(),wall=c.createBiquadFilter(),feedback=c.createGain()
     delay.delayTime.value=seconds;wall.frequency.value=3200;feedback.gain.value=.42
     this.room.connect(delay).connect(wall).connect(this.bus)
     wall.connect(feedback).connect(delay)
   }
   const bank=await readBank(c)
   if(this.ctx!==c)return
   this.music=null
   this.clips=bank
   this.nextBird=this.nextClick=this.nextClink=this.nextPerson=0
   this.nextCreak=c.currentTime+9
   this.switch(this.era,this.site,this.scene,this.shore)
   this.television(this.activeTV,this.tvChannel)
   this.volume()
 }
 volume(){
   if(this.bus)this.bus.gain.setTargetAtTime(this.muted?0:.78,this.ctx.currentTime,.048)
 }
 source(name,at){
   const c=this.ctx,src=c.createBufferSource(),gain=c.createGain()
   src.buffer=this.clips[name]
   src.connect(gain)
   let output=gain,pan
   if(at){
     pan=c.createPanner();pan.panningModel='HRTF';pan.refDistance=3.2
     position(pan,at)
     gain.connect(pan);output=pan
   }
   output.connect(this.bus);output.connect(this.room)
   src.onended=()=>{src.disconnect();gain.disconnect();pan?.disconnect()}
   return {src,pan,level:gain.gain}
 }
 play(name,level=.3,at=null,speed=1,delay=0){
   if(this.muted||!this.clips)return
   const clip=this.source(name,at)
   clip.src.playbackRate.value=speed
   clip.level.value=level
   clip.src.start(this.ctx.currentTime+delay)
   return clip
 }
 // Only active loops consume voices. Fade both arrivals and departures.
 layer(id,name,level,at=null,speed=1){
   if(!this.clips)return
   const t=this.ctx.currentTime
   let v=this.layers.get(id)
   if(level<.001){
     if(v){
       v.level.setTargetAtTime(0,t,.075)
       v.src.stop(t+.55)
       this.layers.delete(id)
     }
     return
   }
   if(!v){
     v=this.source(name,at)
     v.level.value=0;v.src.loop=true
     v.src.playbackRate.value=speed
     v.src.start(t,Math.random()*v.src.buffer.duration)
     this.layers.set(id,v)
   }
   if(at)position(v.pan,at,t)
   if(v.speed!==speed){v.src.playbackRate.setTargetAtTime(speed,t,.13);v.speed=speed}
   if(v.target==null||Math.abs(v.target-level)>.0005){
     v.level.setTargetAtTime(level,t,.17);v.target=level
   }
 }
 switch(era,site=false,scene='route',ground){
   this.shore=site&&ground?.banks?{banks:ground.banks.filter(broadWater),level:ground.level}:null
   this.lastShoreEye=null
   this.era=era;this.site=site;this.scene=scene
   if(!this.clips)return
   const city=scene==='city',home=scene.startsWith('house'),plant=!city&&!home
   this.layer('plant','plant',plant&&era===0?(site?.12:.37):0)
   this.layer('yard','yard',scene==='yard'?(era===2?.055:.24):0)
   this.layer('fire','fire',plant&&era===1?.52:0,[0,3,0])
   this.layer('siren','siren',plant&&era===1?.19:0,[0,3,22])
   this.layer('home','home',home&&era!==2?.19:0)
   this.layer('empty','empty',era===2&&!site?.25:0)
   for(const side of [-1,1])this.layer('pump'+side,'pump',scene==='floor4'&&era===0?.45:0,[0,1.8,side*30.5],1+.022*side)
   this.layer('river','river',0)
   this.stopMusic()
 }
 update(eye,dir,site,rainfall=0,wind=0,opening=0){
   const c=this.ctx
   if(!this.clips||this.muted||c.state!=='running')return
   const t=c.currentTime,l=c.listener
   position(l,eye,t)
   for(let i=0;i<3;i++)l['forward'+'XYZ'[i]].setTargetAtTime(dir[i],t,.024)
   this.room.gain.setTargetAtTime(site?.014:this.scene.startsWith('house')?.086:.15,t,.16)
   const outside=exposure(this.scene,site,this.era,eye,opening)
   this.rainLevel=rainfall*outside;this.windLevel=wind*wind*outside
   this.layer('rain','rain',.64*this.rainLevel)
   this.layer('wind','wind',outside*.09+this.windLevel*.49,[eye[0]-3,eye[1]+1,eye[2]-1.1],.86+wind*.28)
   if(this.era===2&&!site&&outside&&wind>.52&&t>this.nextCreak){
     this.play(pick('creak'),.16*wind,[eye[0]-3,eye[1]+1,eye[2]+Math.random()*6-3])
     this.nextCreak=t+13+Math.random()*24
   }
 }
 television(at,channel=1){
   this.activeTV=at
   this.tvChannel=channel
   // Retune a single spatial loop without restarting the sample on every switch.
   const speed=channel===3?1.33:channel===2?.84:1
   const level=channel===3?.31:channel===2?.17:.26
   this.layer('tv','tv',at?level:0,at,speed)
 }
 stopMusic(){
   const v=this.music
   if(!v)return
   const t=this.ctx.currentTime
   v.level.setTargetAtTime(0,t,.12);v.src.stop(t+.8)
   this.music=null
 }
 life(near,eye,{birds=0,music=null,clink=false,radiation=0}={}){
   if(!this.clips||this.muted)return
   const t=this.ctx.currentTime
   if(radiation>0&&t>=this.nextClick){
     this.play(pick('tick'),.055+.09*radiation,null,.93+.16*Math.random())
     this.nextClick=t-Math.log(Math.max(.001,Math.random()))/(1.2+12*radiation)
   }
   if(this.shore&&(!this.lastShoreEye||eye.some((n,i)=>Math.abs(n-this.lastShoreEye[i])>.35))){
     this.lastShoreEye=[...eye]
     const waves=shorelineSource(this.shore.banks,this.shore.level,eye)
     this.layer('river','river',waves?.gain??0,waves?.at)
   }
   for(let i=0;i<3;i++){
     const q=near?.cars?.[i]
     this.layer('car'+i,'engine',q?(q.big?.46:.32):0,q?[q.x,.7,q.z]:null,q?(q.big?.77:1)+Math.min(.53,q.v*.034):1)
   }
   if(!music)this.stopMusic()
   else if(!this.music||t>this.repeatAt){
     this.music=this.play('square',.37,music)
     this.music.pan.refDistance=10
     this.repeatAt=t+this.clips.square.duration+12
   }
   if(t<this.nextPerson)return
   this.nextPerson=t+.17
   const person=near?.voices?.[0]
   this.layer('people','crowd',person?.21:0,person?[person.x,person.y??1.5,person.z]:null)
   for(const s of near?.steps??[])this.play(s.hard?'paving2':'soil2',.11,[s.x,(s.y??0)+.05,s.z])
   if(birds&&t>this.nextBird){
     const a=Math.random()*Math.PI*2,d=6+Math.random()*16
     this.play(pick('bird'),.22,[eye[0]+Math.sin(a)*d,eye[1]+4,eye[2]+Math.cos(a)*d],.84+.35*Math.random())
     this.nextBird=t+1.8+(1+Math.random()*4)/birds
   }
   if(clink&&t>this.nextClink){
     this.play(pick('clink'),.23,[eye[0]+4,1,eye[2]-3])
     this.nextClink=t+1+Math.random()*4
   }
 }
 step(surface,wet=0){
   if(this.muted||!this.clips)return
   const prev=this.previousStep[surface]??0
   const variant=(prev+1+Math.floor(Math.random()*2))%3
   this.previousStep[surface]=variant
   this.play(surface+(variant?variant+1:''),.38,null,.94+Math.random()*.12)
   if(wet>.12&&(surface==='soil'||surface==='paving'))this.play(pick('splash'),.22*wet,null,1,.034)
 }
 bell(at){this.play('bell',.3,at)}
 door(at,closing=false){
   this.play('handle',.36,at)
   this.play(this.scene.startsWith('house')?(closing?'shut':'wood'):'iron',.41,at,closing?1.08:.95,.13)
   if(this.era===2)this.play(pick('creak'),.16,at,1.14,.12)
 }
}
