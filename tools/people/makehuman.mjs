// Reads the CC0 data of MakeHuman: base mesh, shape targets, fitted clothes, skeleton and weights.
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,basename} from 'node:path'
/** The first folder holds a checkout of the program, the second the unpacked "system assets". */
export function library(program,pack){
 const data=join(program,'makehuman/data')
 const obj=file=>{
  const v=[],t=[],faces=[];let group='',ok=true
  for(const line of readFileSync(file,'utf8').split('\n')){
   const p=line.trim().split(/\s+/)
   if(p[0]==='v')v.push(+p[1],+p[2],+p[3]);else if(p[0]==='vt')t.push(+p[1],+p[2])
   else if(p[0]==='g'){group=p[1]||'';ok=!group.startsWith('joint')}
   else if(p[0]==='f'&&ok){const f=p.slice(1).map(c=>{const [a,b]=c.split('/');return [a-1,b?b-1:-1]});f.group=group;faces.push(f)}
  }
  return {v:new Float64Array(v),t,faces}
 }
 const base=obj(join(data,'3dobjs/base.obj')),cache=new Map()
 function target(name){
  if(cache.has(name))return cache.get(name)
  const list=[];for(const line of readFileSync(join(data,'targets',name+'.target'),'utf8').split('\n')){if(!line||line[0]==='#')continue;const p=line.trim().split(/\s+/);if(p.length>3)list.push([+p[0],+p[1],+p[2],+p[3]])}
  cache.set(name,list);return list
 }
 /** Shape a body. shape: {sex, ages:{young:.7,old:.3}, weight:-1..1, more:{'nose/nose-hump-incr':.5}} */
 function body({sex='male',ages={young:1},weight=0,more={}}){
  const v=base.v.slice(),add=(name,w)=>{if(w)for(const [i,x,y,z] of target(name)){v[i*3]+=x*w;v[i*3+1]+=y*w;v[i*3+2]+=z*w}}
  for(const [age,w] of Object.entries(ages)){
   add('macrodetails/caucasian-'+sex+'-'+age,w)
   add('macrodetails/universal-'+sex+'-'+age+'-averagemuscle-averageweight',w*(1-Math.abs(weight)))
   if(weight)add('macrodetails/universal-'+sex+'-'+age+'-averagemuscle-'+(weight>0?'max':'min')+'weight',w*Math.abs(weight))
  }
  for(const [name,w] of Object.entries(more))for(const n of name.includes('/*-')?['l','r'].map(s=>name.replace('*',s)):[name])add(n,w)
  return v
 }
 const rig=JSON.parse(readFileSync(join(data,'rigs/default.mhskel'),'utf8')),weights=JSON.parse(readFileSync(join(data,'rigs/default_weights.mhw'),'utf8')).weights
 const joint=(v,name)=>{const l=rig.joints[name],o=[0,0,0];for(const i of l)for(let k=0;k<3;k++)o[k]+=v[i*3+k]/l.length;return o}
 const head=(v,bone)=>joint(v,rig.bones[bone].head),tail=(v,bone)=>joint(v,rig.bones[bone].tail)
 /** Clothes, hair and eyes hang on three points of the body each, so they follow every shape. */
 function garment(path){
  const dir=join(pack,path),file=join(dir,readdirSync(dir).find(f=>f.endsWith('.mhclo')))
  const g={scale:[],pins:[],gone:new Set()};let mode='',mesh
  for(const raw of readFileSync(file,'utf8').split('\n')){
   const line=raw.trim();if(!line||line[0]==='#')continue
   const p=line.split(/\s+/)
   if(/^[xyz]_scale$/.test(p[0])){g.scale['xyz'.indexOf(p[0][0])]=[+p[1],+p[2],+p[3]];continue}
   if(p[0]==='obj_file'){mesh=obj(join(dir,p[1]));continue}
   if(p[0]==='verts'){mode='pins';continue}
   if(p[0]==='delete_verts'){mode='gone';continue}
   if(/^[a-z]/i.test(p[0])){if(mode==='gone'||p[0]==='weights')mode='';continue}
   if(mode==='pins')g.pins.push(p.length===1?[+p[0],+p[0],+p[0],1,0,0,0,0,0]:p.map(Number))
   else if(mode==='gone')for(let i=0;i<p.length;i++){if(p[i+1]==='-'){for(let k=+p[i];k<=+p[i+2];k++)g.gone.add(k);i+=2}else g.gone.add(+p[i])}
  }
  const fit=v=>{
   const s=g.scale.length?g.scale.map(([a,b,d],k)=>Math.abs(v[a*3+k]-v[b*3+k])/d):[1,1,1],out=new Float64Array(g.pins.length*3)
   g.pins.forEach((p,i)=>{for(let k=0;k<3;k++)out[i*3+k]=p[3]*v[p[0]*3+k]+p[4]*v[p[1]*3+k]+p[5]*v[p[2]*3+k]+p[6+k]*(s[k]??1)});return out
  }
  return {...mesh,pins:g.pins,gone:g.gone,fit,dir}
 }
 const picture=(file,size=1024,filter='')=>{const h=size;return {w:size,h,rgba:execFileSync('ffmpeg',['-v','error','-i',file,'-vf','scale='+size+':'+h+':flags=area,format=rgba'+filter,'-f','rawvideo','-'],{maxBuffer:1<<28})}}
 return {base,body,rig,weights,joint,head,tail,garment,picture,pack,obj}
}
