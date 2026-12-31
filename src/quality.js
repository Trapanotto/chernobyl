// Detail tiers and the governor that picks one. Distances are metres for a tree
// twelve metres high.
export const tiers=[
 {name:'Niedrig',rubble:0.5,impostor:128,near:9,mid:34,grass:0,mirror:0,occlusion:[1,4],reflections:14,blur:false,prepass:true},
 {name:'Mittel',rubble:0.75,impostor:192,near:17,mid:58,grass:1,mirror:.33,occlusion:[2,4],reflections:20,blur:true,prepass:true},
 {name:'Hoch',rubble:1,impostor:192,near:30,mid:100,grass:3,mirror:.5,occlusion:[3,5],reflections:30,blur:true,prepass:true},
 {name:'Sparen',rubble:0.35,impostor:128,near:5,mid:20,grass:0,mirror:0,occlusion:null,reflections:0,blur:false,prepass:false},
 // Integrated graphics: retain the main image and temporal AA at normal scale.
 {name:'iGPU',rubble:.35,impostor:128,near:5,mid:20,grass:0,mirror:0,occlusion:null,reflections:0,blur:false,prepass:false},
 {name:'Ultra',rubble:1,impostor:192,near:44,mid:144,grass:3,mirror:.75,occlusion:[4,7],reflections:48,blur:true,prepass:true}
]
// From weak laptops to desktop cards: tier and render scale.
export const ladder=[[3,.55],[4,.7],[4,.85],[0,1],[1,.85],[1,1],[2,1],[5,1]]
// Prefer sharp geometry over reflections on phones. Keep a low emergency step.
export const pocket=[[3,.5],[3,.64],[3,.78],[3,.9],[3,1],[3,1.15],[0,1.15],[1,1.15],[2,1]]
export function renderScale(mobile,tier,scale,dpr,pixels){
 const budget=mobile?(tier===5?2200000:tier===2?1600000:950000):
   tier===5?3840*2160:tier===2?3686400:2410000
 const limit=Math.sqrt(budget/pixels)
 return mobile&&scale>1?Math.min(dpr,limit*scale):Math.min(dpr,limit)*scale
}
// A saved high-water mark from a different display should not cause a
// large allocation before a single frame has been measured on this one.
export function createQuality(mobile,limited,storage){
 const steps=mobile?pocket:ladder,key=mobile?'block04.pocket.v2':'block04.level.v1'
 let saved
 try{saved=JSON.parse(storage?.getItem(key))}catch{}
 const start=limited?2:mobile?3:5
 const initial=Number.isInteger(saved)&&saved>=0&&saved<steps.length?Math.min(saved,limited?2:6):start
 const governor=createGovernor(initial,steps,limited?6:steps.length-1)
 const quality={}
 function select(manual){
   const [tier,scale]=manual<0?steps[governor.level]:[manual,manual===3 ? .72 : 1]
   // The tree atlas stays resident and is shared between all quality levels.
   const impostor=quality.impostor??tiers[tier].impostor
   return Object.assign(quality,tiers[tier],{tier,scale,impostor})
 }
 function pace(dt,turning){
   if(!governor.sample(dt,turning))return false
   try{storage?.setItem(key,JSON.stringify(governor.level))}catch{}
   return true
 }
 return {quality,select,pace,detailReady:governor.detailReady}
}
const median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1]
/**
 * Watches frame times and moves along the ladder. Steps down after a second of
 * slow frames. While frames arrive on time it tries the next level, and a level
 * that proved too slow stays blocked except for one recovery probe at a stable low refresh rate.
 */
export function createGovernor(start=5,steps=ladder,maximum=steps.length-1){
 // A steady 30 Hz phone should not keep losing resolution until it hits the floor.
 const mobile=steps===pocket,slow=mobile?35:21.5,fast=mobile?23:17.6
 const recovery=mobile?3:2
 let unevenWindows=0,retry=true,settling=false,afterUpload=false
 let level=Math.max(0,Math.min(maximum,start)),ceiling=maximum,frames=[],rest=0,good=0
 return {
  get level(){return level},
  // During startup, texture uploads can exhaust the usual recovery attempt.
  // Recheck below-target phones once, using only frames after the last upload.
  detailReady(){
   // A warm laptop start can finish the uploads midway through the first
   // 50-frame window. Judge its 30 Hz cadence on fully loaded frames.
   // Keep the emergency response, recovery ceiling and retry count intact.
   if(!mobile){
    if(level<=recovery&&frames.length>=16&&Math.abs(median(frames)-1000/30)<.5){
     frames=[];afterUpload=true
    }
    return
   }
   if(level>=recovery)return
   frames=[];rest=.5;good=0;settling=true;unevenWindows=0
  },
  /** dt: seconds between frames. Returns true when the level changed. */
  sample(dt,turning=false){
   if(rest>0){rest-=dt;return false}
   // A long gap is a loading pause or a hidden page, not a rendering speed.
   if(!(dt>0&&dt<=.35))return false
   frames.push(dt*1000)
   // A 50-frame window can take several seconds on a struggling GPU.
   // Ignore isolated stalls, but react early even during a sustained turn.
   if(level>0&&frames.length===16&&median(frames)>45){
    unevenWindows=0;afterUpload=false;settling=false;ceiling=level-1;level=Math.max(0,level-2)
    frames=[];rest=1;good=0;return true
   }
   if(frames.length<50)return false
   const time=median(frames)
   const premium=level>=6
   const headroom=!premium||time<17.6&&frames.filter(ms=>ms>20).length<=2
   // Do not sort a rolling 50-frame window on every frame of a long pan.
   if(turning&&time<32){frames=[];good=0;return false}
   // At low laptop settings, distinguish a regular 30 Hz cadence from
   // erratic rendering with a similar median. Allow two missed refreshes.
   const onTime=!mobile&&level<=recovery?frames.filter(ms=>Math.abs(ms-1000/30)<.5).length:0
   const locked=onTime>=48
   // Final GPU uploads can spill into the next few frames. Confirm a
   // borderline result once before saving a lower resolution for later visits.
   const confirm=afterUpload&&!locked&&onTime>=44
   afterUpload=false
   const smooth=settling&&!turning&&time<=34.5&&frames.filter(ms=>ms>35).length<=2
   // A phone can miss many refreshes while its median stays at 30 Hz.
   // Require two consecutive windows before sacrificing sharpness.
   const uneven=mobile&&time>=30&&time<=slow&&frames.filter(ms=>ms>45).length>=7
   unevenWindows=uneven?unevenWindows+1:0
   frames=[]
   if(confirm){good=0;return false}
   if((time>slow||unevenWindows>=2)&&!locked&&level>0){
    unevenWindows=0
    settling=false;ceiling=level-1;level-=time>60&&level>1?2:1;rest=1;good=0;return true
   }
   if(smooth){
    level++;ceiling=Math.max(level,ceiling);rest=.5;good=0
    if(level>=recovery)settling=false
    return true
   }
   // Recover from loading stalls without repeatedly probing a slow GPU.
   const stablePhone=mobile&&!uneven&&level<3&&time<=34.5
   good=(time<fast&&headroom||stablePhone||locked&&level<recovery&&!turning)?good+1:0
   if(retry&&(mobile||locked)&&level<recovery&&level===ceiling&&good>=4){
    ceiling=recovery;retry=false
   }
   // Require sustained headroom, including the slow tail, before the 4K step.
   const windows=premium?8:time>=fast?4:mobile?2:3
   if(level<ceiling&&good>=windows){level++;if(level>=recovery)settling=false;rest=1;good=0;return true}
   return false
  }
 }
}
