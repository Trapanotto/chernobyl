import {routeTo} from './routes.js'
// Transcription of visible groups in the 15 public scan sheets (see SOURCES).
// Grid origin 47 / Л. East and south positive, dimensions in metres.
// The hand-fitted rectangular envelopes and openings are model geometry.
// No room suffix is generated. Empty numbers are unnumbered model spaces.
export const levels=[]
export const names={
 l:'Aufzugsvorraum',g:'Verbindungsgang',t:'Transportgang',s:'Treppenpodest',
 p:'Pumpenraum',m:'Maschinenraum',v:'Lüftung',e:'Elektrowerkstatt',k:'Kabelraum',a:'Armaturenraum',w:'Werkstatt',b:'Becken',r:'Rohrgalerie',u:'Nebenraum',i:'Messraum',d:'Dosimetrie',h:'Halle',f:'Filterraum',c:'Behälterraum',z:'Sanitärraum',q:'Luftraum',o:'Betriebsraum',y:'Zentralhalle',j:'Kranantrieb'
}
let sheet
function level(h,label,source,ceiling=3.1){
 sheet={h,label,source,ceiling,cells:[],openings:[]}
 levels.push(sheet)
}
function cell(l,t,r,b,type,id='',name=''){
 if(type==='skip')return
 const kind=type[0]
 const c={l,t,r,b,kind,id,name:name||names[kind],x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t,idx:sheet.cells.length}
 sheet.cells.push(c)
 return c
}
// Measured banks have separately recorded ends, not equal-size generated rooms.
function bank(across,start,end,from,parts){
 for(const [to,k,id,caption] of parts){
   if(across)cell(from,start,to,end,k,id,caption)
   else cell(start,from,end,to,k,id,caption)
   from=to
 }
}
const col=(l,r,t,...parts)=>bank(false,l,r,t,parts)
const row=(t,b,l,...parts)=>bank(true,t,b,l,parts)
const edge=(id='',east=30)=>{
 cell(-27,-36,-21,-30,'l')
 cell(-21,-36,-18,36,'t',id)
 cell(-27,36,east,40,'g')
}
const core=(id='504/2')=>cell(-12,-12,12,12,'q',id,'Reaktorschacht')
const motors=()=>{
 if(sheet.h>12.5){
  cell(-18,-36,30,-25,'q','402/4','Über dem Pumpensaal Nord')
  cell(-18,25,30,36,'q','402/3','Über dem Pumpensaal Süd')
  return
 }
 cell(-18,-36,30,-25,'m','402/4','Pumpenmotoren Nord')
 cell(-18,25,30,36,'m','402/3','Pumpenmotoren Süd')
}
level(0,'Unterbau und Becken',1,2.78)
edge('002/2')
col(-27,-21,-30,[-24,'p','007'],[-18,'p','004/4'],[-12,'p','004/3'],[-6,'e','052/2'],[0,'p','003/2'],[6,'p','003/7'],[12,'p','003/8'],[18,'p','003/6'],[24,'p','003/5'],[36,'g'])
col(-18,-12,-36,[-24,'v','011/2'],[-18,'p','010/2'],[-12,'p','012/2'],[0,'c','009/6'],[12,'c','009/5'],[18,'p','008/6'],[24,'p','008/5'],[30,'p','008/4'],[36,'p','008/3'])
row(-36,36,-12,[-6,'b','012/8'],[0,'b','012/7'],[6,'b','012/6'],[12,'b','012/5'])
col(12,30,-36,[-30,'v','015/6'],[-21,'v','015/5'],[-12,'v','015/4'],[-6,'c','016/6'],[0,'c','016/5'],[6,'c','016/4'],[11,'r','033/2'])
row(11,36,12,[20,'v','014/2'],[24,'g','017/2'],[30,'p','018/2'])
level(3,'Obere Beckengalerien',2,2.78)
edge('102/2')
col(-27,-21,-30,[-24,'p','007'],[-18,'p','004/4'],[-12,'p','004/3'],[-6,'e','052/2'],[0,'p','003/2'],[6,'p','003/7'],[12,'p','003/8'],[18,'p','003/6'],[24,'p','003/5'],[36,'g'])
col(-18,-12,-36,[-24,'v','011/2'],[-18,'i','106/2'],[-6,'p','010/2'],[12,'i','106/6'],[18,'p','008/8'],[24,'p','008/7'],[30,'p','008/6'],[36,'p','008/5'])
row(-36,36,-12,[-6,'b','012/16'],[0,'b','012/15'],[6,'b','012/14'],[12,'b','012/13'])
col(12,27,-36,[-29,'v','015/6'],[-21,'v','015/5'],[-12,'v','015/4'],[-6,'c','016/6'],[0,'c','016/5'],[6,'c','016/4'],[12,'p','105/2'],[36,'r','013/2'])
col(27,30,-36,[12,'g','101/2'],[18,'p'],[24,'p'],[30,'p'],[36,'p'])
level(6,'Verteiler und Rohrkorridore',3,2.79)
edge('202/2')
col(-27,-21,-30,[-24,'p','200/2'],[-18,'c','201/8'],[-12,'c','201/7'],[-6,'c','201/6'],[0,'c','201/5'],[6,'p','205/4'],[12,'c','201/4'],[18,'c','201/3'],[24,'p','205/3'],[36,'g'])
cell(-18,-36,-12,36,'r','207/5','Rohrkorridor West')
row(-36,-20,-12,[-6,'c','208/16'],[0,'c','208/15'],[6,'c','208/14'],[12,'c','208/13'])
row(-20,20,-12,[-6,'r','210/8'],[0,'r','210/7'],[6,'r','210/6'],[12,'r','210/5'])
row(20,36,-12,[-6,'c','208/12'],[0,'c','208/11'],[6,'c','208/10'],[12,'c','208/9'])
col(12,18,-36,[-20,'c','216/2'],[-11,'e','220/4'],[-3,'e','220/6'],[12,'e','220/2'],[20,'r','214/2'],[36,'m','211/2'])
cell(18,-36,21,36,'g','217/2','Verteilergang')
col(21,30,-36,[-24,'w','246/4'],[-15,'m','218/4'],[-8,'m','218/3'],[-1,'m','218/2'],[6,'r','223/2'],[12,'e','220/8'],[20,'r','218/6'],[27,'m','214/4'],[36,'m','214/6'])
level(9,'Unterreaktorraum und Messräume',4,3.16)
edge('302/2')
col(-27,-21,-30,[-24,'d','302/4'],[-18,'v','303/4'],[-12,'v','303/3'],[-6,'c','201/6'],[0,'p','202/2'],[6,'c','201/4'],[12,'p','205/3'],[18,'p','205/4'],[24,'p','230/6'],[36,'t'])
col(-18,-12,-36,[-18,'r','207/6'],[12,'g','301/5','Wartungskorridor'],[20,'g','229'],[36,'r','207/4'])
row(-36,-21,-12,[-6,'c','208/16'],[0,'c','208/15'],[6,'c','208/14'],[12,'c','208/13'])
cell(-12,-21,18,-17,'g','301/4')
cell(-12,-17,18,-12,'i','304/4','Messraum Nord')
cell(-12,-12,12,12,'h','305/2','Unterreaktorraum')
cell(-12,12,18,17,'i','304/3','Messraum Süd')
cell(-12,17,18,21,'g','301/3')
row(21,36,-12,[-6,'c','208/12'],[0,'c','208/11'],[6,'c','208/10'],[12,'c','208/9'],[18,'m','211/2'])
col(12,18,-36,[-27,'c','216/2'],[-21,'i','313'])
col(12,18,-12,[-5,'a','307/6'],[6,'r','319/2'],[12,'a','307/5'])
cell(18,-36,21,36,'g')
col(21,30,-36,[-24,'d','302/3'],[-18,'s'],[-11,'e','325'],[-5,'o','315/2'],[1,'i','312/2'],[7,'e','324'],[14,'s'],[20,'z','323/2'],[27,'p','218/4'],[36,'p','218/3'])
level(12.5,'Pumpensäle Nord und Süd',5,6.65)
edge('401/4')
col(-27,-21,-30,[-24,'p','200/2'],[-18,'v','427/6'],[-12,'v','427/5'],[12,'v','427/2'],[18,'v','427/4'],[24,'v','427/3'],[36,'s'])
motors()
cell(-18,-25,-12,25,'t','401/3')
cell(12,-25,17,25,'g','406/4')
cell(-12,-25,12,-20,'r','403/4')
cell(-12,-20,12,-11,'r','404/4','Verteilerraum Nord')
row(-11,11,-12,[-8,'r'],[8,'q','305/2','Über dem Unterreaktorraum'],[12,'r'])
cell(-12,11,12,20,'r','404/3','Verteilerraum Süd')
cell(-12,20,12,25,'r','403/3')
col(17,22,-25,[-14,'w','428/4'],[-7,'e','438'],[0,'k','435'],[8,'s','436/4'],[17,'z','429/4'],[25,'k','428/3'])
col(22,30,-25,[-16,'o','431'],[-7,'w','412'],[1,'i','413'],[9,'e','433'],[18,'g','429/2'],[25,'i','407/2'])

level(19.5,'Werkstätten und Kabelgänge',6,3.52)
edge('502/7')
col(-27,-21,-30,[-22,'z','521/4'],[-5,'k','502/6'],[10,'k','502/2'],[26,'k'],[36,'s'])
motors();core()
col(-18,-12,-25,[-19,'g','506/2'],[-12,'r','529/2'],[6,'k','502/5'],[16,'w','514/2'],[25,'g'])
col(-12,12,-25,[-20,'r','403/4'],[-12,'c','504/4'],[12,'skip'],[20,'c','504/3'],[25,'r','403/3'])
col(12,18,-25,[-20,'w','522/4'],[-12,'s','530/4'],[-4,'c','505/4'],[12,'c','505/3'],[19,'z','527/4'],[25,'p','526/2'])
cell(18,-25,21,25,'g')
col(21,30,-25,[-18,'k','502/8'],[-12,'s','530/3'],[-6,'v','519/2'],[0,'o','503/2'],[6,'w','522/2'],[12,'i','511/2'],[19,'w','501/3'],[25,'e','517/2'])
level(22.3,'Servicegänge am Schacht',7,4.07)
edge('601/2')
col(-27,-21,-30,[-23,'e','602/6'],[-15,'i','603/4'],[-10,'k','605/4'],[5,'k','606/2'],[15,'k','604/4'],[23,'e','602/2'],[29,'u','615/2'],[36,'e','602/4'])
motors();core()
col(-18,-12,-25,[-18,'g','608/6'],[-12,'k','604/3'],[6,'k','605/2'],[14,'k','606/4'],[19,'g','608/4'],[25,'e','602/3'])
col(-12,12,-25,[-20,'r','403/4'],[-12,'m','617/4'])
col(-12,12,12,[20,'m','617/3'],[25,'r','403/3'])
col(12,18,-25,[-20,'e','602/5'],[-12,'a','607/4'],[0,'v','505/4'],[12,'v','505/3'],[20,'a','607/3'],[25,'e','616/4'])
cell(18,-25,21,25,'g','608/2')
col(21,30,-25,[-19,'a','614/4'],[-11,'o','612/4'],[-4,'o','612/3'],[4,'i','609/2'],[11,'o','611/2'],[18,'w','612/2'],[25,'a','614/3'])
level(27,'Dampfgalerien und Montage',8,4.15)
edge('701/2')
col(-27,-21,-30,[-24,'e','702/4'],[-18,'r','713/2'],[-12,'m','725/4'],[12,'a','702/2'],[18,'k','705/4'],[36,'r','713/4'])
motors();core()
col(-18,-12,-25,[-18,'r','705/2'],[-10,'m','725/2'],[12,'k','708/4'],[18,'r','707/2'],[25,'u'])
col(-12,12,-25,[-18,'r','403/4'],[-12,'i','706/4'])
col(-12,12,12,[18,'i','706/3'],[25,'r','403/3'])
col(12,18,-25,[-19,'w','711/2'],[-12,'a','704/4'],[0,'v','505/4'],[12,'v','505/3'],[19,'a','707/4'],[25,'e','716/2'])
cell(18,-25,21,25,'g')
col(21,30,-25,[-18,'w','711/4'],[-12,'a','704/3'],[-5,'s','717/4'],[5,'r','710/2'],[12,'w','716/4'],[18,'i','715/2'],[25,'e','731/2'])
level(31.5,'Separatoren und Luftkanäle',9,3.68)
edge('801/2')
col(-27,-21,-30,[-20,'g','806/2'],[24,'r','801/4'],[36,'s'])
cell(-18,-36,30,-25,'v','805/4','Luftkanäle Nord')
cell(-18,25,30,36,'v','805/3','Luftkanäle Süd')
cell(-18,-25,18,-12,'m','804/4','Separatoren Nord')
cell(-18,12,18,25,'m','804/3','Separatoren Süd')
cell(-18,-12,-12,12,'w','803/2','Wartungshalle')
core()
col(12,18,-12,[0,'v','505/4'],[12,'v','505/3'])
cell(18,-25,21,25,'g','806/4')
col(21,30,-25,[-18,'w','814/2'],[-12,'s','817/2'],[-4,'w','819/2'],[3,'o','810/2'],[10,'i','820/2'],[18,'z','815/4'],[25,'k','812/4'])
level(35.5,'Zentralhalle und Seitenflügel',10,3.7)
edge('901/2')
col(-27,-21,-30,[-25,'g','904/4'],[-20,'i','903/4'],[-15,'i','903/3'],[-9,'r','912/2'],[3,'m','919/2'],[9,'c','920/2'],[14,'e','908/2'],[19,'z','928/4'],[24,'i','903/2'],[30,'i','903/1'],[36,'m','902/2'])
cell(-18,-36,30,-25,'v','915/4','Zuluftzentrale Nord')
cell(-18,25,30,36,'v','915/3','Zuluftzentrale Süd')
cell(-18,-25,18,-12,'q','804/4','Separatoren Nord')
cell(-18,12,18,25,'q','804/3','Separatoren Süd')
cell(-18,-12,30,12,'y','914/2')
col(18,23,-25,[-19,'a','917/4'],[-12,'r','916/2'],[12,'skip'],[19,'a','917/3'],[25,'r','916/4'])
col(23,30,-25,[-19,'s','924/4'],[-12,'o','921/2'],[12,'skip'],[18,'c','922/2'],[25,'s','924/3'])
level(39.5,'Kranantrieb und Bedienräume',11,3.29)
edge('1001/4')
col(-27,-21,-30,[-23,'z','1010/4'],[-14,'o','1005/2'],[-9,'g'],[9,'j','1004/2','Antrieb der Brückenkräne'],[17,'e','1007/2'],[26,'i','1006/4'],[36,'m','1002/2'])
cell(-18,-36,30,-25,'g','1001/3')
cell(-18,-25,19,-12,'q','804/4','Über den Separatoren')
cell(-18,-12,30,12,'q','914/2','Über der Zentralhalle')
cell(-18,12,19,25,'q','804/3','Über den Separatoren')
cell(-18,25,30,36,'g','1001/2')
col(19,30,-25,[-18,'i','1006/8'],[-12,'c','1011/2'],[12,'skip'],[19,'e','1007/4'],[25,'i','1006/6'])
level(43,'Zuluft- und Filterzentrale',12,5.8)
edge('2001/5')
cell(-27,-30,-21,36,'g','2006/2')
cell(-18,-36,30,-25,'v','2001/4','Zuluftzentrale Nord')
cell(-18,-25,20,-12,'q','804/4','Über den Separatoren')
cell(-18,-12,30,12,'q','914/2','Über der Zentralhalle')
cell(-18,12,20,25,'q','804/3','Über den Separatoren')
cell(-18,25,30,36,'v','2001/2','Zuluftzentrale Süd')
col(20,30,-25,[-18,'e','2002/4'],[-12,'o','2005/2'],[12,'skip'],[19,'s','2018/4'],[25,'e','2002/3'])
// Shared ventilation structure, axes 41–35. Its levels belong to both units.
level(46.6,'Zwischenbau · Verteilung',14,3.84)
function bridge(){
 cell(60,-36,66,-30,'l')
 cell(60,-30,66,36,'g')
 cell(36,-36,60,-30,'g')
}
bridge()
cell(36,-30,42,0,'t')
col(42,48,-30,[-24,'e','3002'],[-18,'c','2008/1'],[-12,'c','2008/2'],[-6,'c','2008/3'],[0,'c','2008/4'])
col(48,54,-30,[-24,'r','3004'],[-18,'u','3003/4'],[-12,'u','3003/3'],[-6,'u','3003/2'],[0,'u','3003/1'])
cell(54,-30,60,0,'g','3001')
row(0,30,36,[42,'f','2016/2'],[48,'k','812/3'],[54,'k','812/2'],[60,'f','2016/1'])
cell(36,30,60,36,'w','2017')
level(49.95,'Messräume und Kondensatoren',13,3.68)
edge('1315/2')
cell(-27,-30,-21,36,'g','1308/2')
cell(-18,-36,30,-24,'t')
row(-24,-12,-18,[-11,'i','1316/2'],[-3,'c','1317/6'],[6,'c','1317/5'],[14,'c','1317/4'],[21,'i','1318/2'],[30,'v','1314/4'])
cell(-18,-12,30,12,'q','914/2','Über der Zentralhalle')
row(12,24,-18,[7,'e','1313/8'],[13,'i','1312/2'],[20,'i','1311/2'],[30,'v','1314/3'])
cell(-18,24,30,36,'t')
level(50.8,'Zwischenbau · Filter',14,3.8)
bridge()
cell(36,-30,42,0,'g')
col(42,48,-30,[-24,'g'],[-18,'f','2008/1'],[-12,'f','2008/2'],[-6,'f','2008/3'],[0,'f','2008/4'])
col(48,54,-30,[-20,'f','4003/1'],[-10,'f','4003/2'],[0,'m','4002/2'])
cell(54,-30,60,0,'g','4001')
row(0,30,36,[41,'r','4004/3'],[46,'v','4005/2'],[50,'k','812/2'],[55,'v','4005/1'],[60,'r','4004/1'])
cell(36,30,60,36,'s')
level(55,'Zwischenbau · Maschinen',14,5.65)
bridge()
cell(36,-30,60,0,'m','5004','Maschinensaal')
col(36,42,0,[6,'v','5003/5'],[12,'v','5003/4'],[18,'v','5003/3'],[24,'v','5003/2'],[30,'v','5003/1'])
cell(42,0,54,30,'m','5002','Elektromotoren')
col(54,60,0,[6,'v','5003/6'],[12,'v','5003/7'],[18,'v','5003/8'],[24,'v','5003/9'],[30,'v','5003/10'])
cell(36,30,60,36,'m','5001')
level(61,'Zwischenbau · Antriebe',15,5.65)
bridge()
row(-30,0,36,[42,'o','6004'],[54,'q','5001','Über dem Maschinensaal'],[60,'o','6003'])
col(36,42,0,[6,'v','6002/1'],[12,'v','6002/2'],[18,'v','6002/3'],[24,'v','6002/4'],[30,'v','6002/5'])
cell(42,0,54,30,'m','6001','Motorensaal')
col(54,60,0,[6,'v','6002/7'],[12,'v','6002/8'],[18,'v','6002/9'],[24,'v','6002/10'],[30,'v','6002/6'])
cell(36,30,60,36,'s')
level(67,'Zwischenbau · Filterstation',15,4.2)
bridge()
cell(36,-30,54,0,'q','','Maschinenraum darunter')
col(54,60,-30,[-24,'v','7002/1'],[-18,'v','7002/2'],[-12,'v','7002/3'],[0,'g'])
cell(36,0,60,30,'f','7001','Filterstation')
cell(36,30,60,36,'s')


// Only join actual shared edges. Prefer the longitudinal aisles and keep
// extra links along them. The scans are too coarse to locate door jambs.
const aisle=c=>'lgts'.includes(c.kind)
export const accessible=c=>c.kind!=='q'&&c.kind!=='y'
export const title=c=>[c.id,c.name].filter(Boolean).join(' · ')
export const roomAt=(p)=>levels[p.plan]?.cells.find(c=>p.x>=c.l&&p.x<=c.r&&p.z>=c.t&&p.z<=c.b&&accessible(c))
export function visit(plan,room=0){
 const c=levels[plan].cells[room]
 if(c.kind==='y')return {site:false,x:0,y:0,z:18.7,yaw:0,pitch:.04}
 if(/^Separatoren/.test(c.name)&&c.kind==='m')return {plan,site:false,x:c.l+1.5,y:0,z:c.z,yaw:1.5,pitch:.03}
 if(c.kind==='m'&&c.w>25&&c.d>=10)return {plan,site:false,x:c.l+3.74,y:0,z:c.z+3.334,yaw:1.276,pitch:.231}
 const north=c.d>c.w||c.kind==='l'
 return {plan,site:false,x:c.x,y:0,z:c.z,yaw:north?0:Math.PI*.5,pitch:-.053}
}
for(const f of levels){
 const edges=[]
 for(const a of f.cells)for(const b of f.cells){
  if(a.idx>=b.idx||!accessible(a)||!accessible(b))continue
  const vertical=a.r===b.l||a.l===b.r
  if(!vertical&&a.t!==b.b&&a.b!==b.t)continue
  const lo=vertical?Math.max(a.t,b.t):Math.max(a.l,b.l)
  const hi=vertical?Math.min(a.b,b.b):Math.min(a.r,b.r)
  if(hi-lo<2.27)continue
  const middle=(hi+lo)/2
  const x=vertical?Math.max(a.l,b.l):middle,z=vertical?middle:Math.max(a.t,b.t)
  edges.push({x,z,a:vertical?Math.PI/2:0,y:0,u:a.idx,v:b.idx,priority:+aisle(a)+ +aisle(b),length:hi-lo})
 }
 const groups=f.cells.map(c=>c.idx)
 for(const e of edges.sort((a,b)=>b.priority-a.priority||b.length-a.length)){
  const A=groups[e.u],B=groups[e.v]
  if(A===B&&!e.priority)continue
  if(A!==B)groups.forEach((v,i)=>{if(v===B)groups[i]=A})
  f.openings.push({...e,free:e.priority===2||f.cells[e.u].kind==='l'||f.cells[e.v].kind==='l'})
 }
 if(f.cells.some(c=>accessible(c)&&groups[c.idx]!==groups[0]))throw Error('Unconnected rooms at '+f.h)
}
export const count=levels.reduce((n,f)=>n+f.cells.filter(accessible).length,0)

export function liftRoute(floor,current){
 const lift=floor.cells.find(c=>c.kind==='l')
 if(!current||!lift||!accessible(current))return null
 return routeTo(floor.openings,current.idx,lift.idx,lift)
}
