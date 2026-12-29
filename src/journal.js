import {houses,blocks} from './prypjat.js'
import {study,roomAt as homeRoom} from './town-plans.js'
import {levels,roomAt} from './blueprints.js'

const key='block04.journal.v1'
const byId=new Map(houses.map(b=>[b.visitId,b]))
const round=n=>Math.round(n*1e5)/1e5
const scene=p=>p.house!=null?'h':p.plan!=null?'b':p.city?'c':p.site?'s':'r'

// Only scalar pose data goes into a link. Door history, names and personal
// lists stay in this browser. Building IDs survive a reordered catalogue.
export function encodeSpot(p,era,day){
 const house=blocks[p.house]
 return [scene(p),house?.visitId??0,house?p.floor:p.plan??0,era,+day,
   round(p.x),round(p.y),round(p.z),round(p.yaw%(2*Math.PI)),round(p.pitch),+!!p.fly,p.speedMode??1].join(',')
}
export function decodeSpot(value){
 if(typeof value!=='string'||value.length>180)return null
 const [mode,...fields]=value.split(',')
 if(!/^[hbcsr]$/.test(mode)||fields.length!==11||fields.some(v=>! /^-?\d+(\.\d+)?$/.test(v)))return null
 const [id,f,era,day,x,y,z,yaw,pitch,fly,speedMode]=fields.map(Number)
 if(![f,id,era,day,fly,speedMode].every(Number.isInteger)||!fields.every(v=>Number.isFinite(+v)))return null
 if(f<0||era<0||era>2||day<0||day>1||fly<0||fly>1||speedMode<0||speedMode>2||
    Math.abs(yaw)>6.284||Math.abs(pitch)>1.501||y< -46||y>261||Math.abs(x)>2400||Math.abs(z)>2300)return null
 if(mode!=='h'&&id||mode!=='h'&&mode!=='b'&&f)return null
 const p={x,y,z,yaw,pitch,fly:!!fly,speedMode}
 if(mode==='h'){
   const b=byId.get(id)
   if(!b||f>=b.n)return null
   p.house=b.key;p.floor=f
   if(!fly&&!homeRoom(study(b,f),p))return null
 }else if(mode==='b'){
   if(!levels[f])return null
   p.plan=f
   if(!fly&&!roomAt(p))return null
 }else if(mode==='c'||mode==='s'){
   if(mode==='c'?(Math.abs(x)>2250||z< -2190||z>2210):(x< -320||x>2320||z< -420||z>735))return null
   p.site=true
   if(mode==='c')p.city=true
 }else if(x< -180||x>880||z< -140||z>140)return null
 return {p,era,day:!!day}
}

export function spotLink(value,href){
 const url=new URL(href)
 const base=url.protocol==='file:'?'https://trapanotto.github.io/chernobyl/':url.origin+url.pathname
 return base+'#ort='+value
}

export function createJournal(storage,stops=[]){
 let raw={},available=!!storage,lastJSON=''
 try{raw=JSON.parse(storage?.getItem(key)||'{}')||{}}catch{}
 const list=a=>Array.isArray(a)?a:[]
 const valid=s=>s&&typeof s.name==='string'&&decodeSpot(s.value)
 const saved=list(raw.saved).filter(valid).slice(0,100)
 const knownStops=new Set(stops.map(stop=>stop.id))
 const tourVisits=new Set(list(raw.tourVisits).filter(id=>knownStops.has(id)))
 const visited=new Set(list(raw.visited).filter(id=>byId.has(id)))
 const doors=new Map(list(raw.doors).filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&
   /^(route|floor\d+|house\d+-\d+)$/.test(a[0])&&Array.isArray(a[1])&&a[1].every(n=>n===0||n===1||n===-1)))
 const journal={saved,visited,tourVisits,doors,last:valid(raw.last)?raw.last:null,auto:raw.auto!==false,
   bindings:raw.bindings&&typeof raw.bindings==='object'?raw.bindings:{},
   get available(){return available},
   save(){
     if(!storage)return false
     const data=JSON.stringify({saved,tourVisits:[...tourVisits],visited:[...visited],doors:[...doors],last:journal.last,auto:journal.auto,bindings:journal.bindings})
     if(data===lastJSON&&available)return true
     try{storage.setItem(key,data);lastJSON=data;available=true}catch{available=false}
     return available
   },
   add(name,value,pin=false){
     if(!decodeSpot(value))return false
     const old=saved.findIndex(s=>s.value===value)
     if(old>=0)saved.splice(old,1)
     if(saved.length>=100)return false
     saved.unshift({name:name.trim().slice(0,65)||'Mein Ort',value,pin})
     journal.save()
     return true
   },
   markers(){
     const out=[]
     for(const s of saved){
       const point=decodeSpot(s.value).p
       if(point.city)out.push({...point,name:s.name,value:s.value})
     }
     return out
   }
 }
 return journal
}
