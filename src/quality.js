// Detail tiers and the governor that picks one. Distances are metres for a tree
// twelve metres high.
export const tiers=[
 {name:'Niedrig',impostor:128,near:9,mid:34,grass:0,mirror:0},
 {name:'Mittel',impostor:192,near:17,mid:58,grass:1,mirror:.33},
 {name:'Hoch',impostor:192,near:30,mid:100,grass:3,mirror:.5}
]
// From weak laptops to desktop cards: tier and render scale.
export const ladder=[[0,.55],[0,.7],[0,.85],[0,1],[1,.85],[1,1],[2,1]]
const median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1]
/**
 * Watches frame times and moves along the ladder. Steps down after a second of
 * slow frames. While frames arrive on time it tries the next level, and a level
 * that proved too slow is not tried again in the same session.
 */
export function createGovernor(start=5){
 let level=Math.max(0,Math.min(ladder.length-1,start)),ceiling=ladder.length-1,frames=[],rest=0,good=0
 return {
  get level(){return level},
  /** dt: seconds between frames. Returns true when the level changed. */
  sample(dt){
   if(rest>0){rest-=dt;return false}
   // A long gap is a loading pause or a hidden page, not a rendering speed.
   if(dt>.35)return false
   frames.push(dt*1000)
   if(frames.length<50)return false
   const time=median(frames);frames=[]
   if(time>21.5&&level>0){
    ceiling=level-1;level-=time>42&&level>1?2:1;rest=1;good=0;return true
   }
   good=time<17.6?good+1:0
   if(level<ceiling&&good>2){level++;rest=1;good=0;return true}
   return false
  }
 }
}
