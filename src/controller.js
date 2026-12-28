// Logical actions are independent of the physical keyboard layout.
export const bindings={KeyW:'Vorwärts',KeyS:'Zurück',KeyA:'Links',KeyD:'Rechts',KeyE:'Interaktion',Space:'Springen / steigen',ShiftLeft:'Laufen / sinken',KeyF:'Flug',KeyM:'Karte',KeyN:'Minikarte',KeyU:'Gebäude',KeyO:'Block 4',KeyJ:'Prypjat',KeyP:'Rundgang',KeyT:'Zeit',KeyL:'Tageslicht',KeyC:'Zoom',KeyB:'Kamera',KeyK:'Ton',KeyV:'Vollbild',KeyI:'Kamera & Licht',KeyX:'Zeitvergleich',KeyQ:'Quellen',KeyH:'Hilfe'}
export const keyName=code=>code==='Space'?'Leertaste':code==='ShiftLeft'?'Shift links':code.replace(/^Key/,'')
const usable=code=>typeof code==='string'&&(Object.hasOwn(bindings,code)||/^(Numpad[0-9]|Digit[78]|Semicolon|Quote|Backslash|Slash|Backquote|IntlBackslash)$/.test(code))
export function keyMap(stored={}){
 const map=new Map(Object.keys(bindings).map(c=>[c,c]))
 const values=Object.values(stored)
 if(new Set(values).size===values.length&&Object.keys(stored).every(k=>map.has(k)&&usable(stored[k]))&&
   new Set([...map.keys()].map(k=>stored[k]||k)).size===map.size){
   for(const key of Object.keys(stored))map.delete(key)
   for(const [action,code] of Object.entries(stored))map.set(code,action)
 }
 return map
}
export function assign(map,action,code){
 if(!usable(code))return false
 const old=[...map.keys()].find(k=>map.get(k)===action)
 if(!old)return false
 if(map.has(code))map.set(old,map.get(code))
 else map.delete(old)
 map.set(code,action)
 return true
}
const axis=n=>Math.sign(n||0)*Math.max(0,(Math.abs(n||0)-.18)/.82)
export function gamepad(){
 let held=0
 return (pad,enabled)=>{
   if(!pad||pad.mapping!=='standard'){held=0;return null}
   let down=0
   for(const i of [0,1,2,3,4,5,8,9])if(pad.buttons[i]?.pressed)down|=1<<i
   const pressed=down&~held
   held=down
   if(!enabled)return null
   return {move:[axis(pad.axes[0]),-axis(pad.axes[1])],yaw:axis(pad.axes[2]),pitch:-axis(pad.axes[3]),
     jump:!!(pressed&1),use:!!(pressed&2),fly:!!(pressed&4),map:!!(pressed&8),
     run:!!(down&16),up:!!(down&32),places:!!(pressed&256),menu:!!(pressed&512)}
 }
}
