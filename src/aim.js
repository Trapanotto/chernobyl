/**
 * Browsers on Windows sometimes report one huge movement while the pointer is
 * locked. Such an event stands alone: far faster than those around it. It is held
 * back, and dropped unless the next event confirms the speed.
 */
export function steadyAim(){
 let speed=0,last=0,held=null
 return {
  reset(){speed=0;last=0;held=null},
  filter(x,y,time){
   // Slow frames deliver the movement of several milliseconds at once.
   const span=Math.max(1,Math.min(60,time-last)),v=Math.hypot(x,y)/span,fresh=time-last>120
   last=time
   if(v>5&&v>speed*5+2&&Math.hypot(x,y)>90){
    if(!held){held=[x,y];return [0,0]}
    // Two in a row in the same direction are a real flick.
    const same=held[0]*x+held[1]*y>0
    held=same?null:[x,y]
    if(!same)return [0,0]
   }else held=null
   speed=fresh?v:speed*.6+v*.4
   return [x,y]
  }
 }
}
