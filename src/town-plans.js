// Local room studies derived from the public ground rings. Width and depth
// use the orientation of the longest wall. Interior partitions are estimates.
import {palace,palacePlan} from './energetik.js'
import {hospital,reception,hospitalPlan,receptionPlan} from './hospital.js'
import {cafe,cafePlan} from './cafe.js'
import {cinema,musicSchool,cinemaPlan,musicPlan} from './cinema.js'
import {firehouse,firehousePlan} from './firehouse.js'
import {school,schoolPlan} from './school.js'
import {busStation,postOffice,departmentStore,stationPlan,postPlan,shopPlan} from './commerce.js'
import {jupiter,council,avanhard,jupiterPlan,councilPlan,avanhardPlan} from './civic.js'
import {yaniv,yanivPlan} from './yaniv.js'
import {houses,blocks,inside,segments} from './prypjat.js'
import {addresses} from './city-data.js'
import {sin,cos,PI,clamp} from './math.js'
const H=PI/2
const book=new Map(addresses)
const labels={
 357266685:'Hotel Polissja',9198635:'Kulturpalast Energetik',84141486:'Kino Prometej',84141808:'Schwimmbad Lasurnyj',
 84141949:'Busbahnhof',209878496:'Café Prypjat',84141435:'Postamt',11578989:'Werk Jupiter',84141252:'Stadtverwaltung',
 783440881:'Krankenhaus Nr. 126 · Empfang',776890387:'Krankenhaus Nr. 126',84141285:'Entbindungsstation',
 531017927:'Flusshafen · Wartehalle',
 84141772:'Musikschule',
 84141463:'Kinderklinik',279251230:'Stadtapotheke',84141651:'Kaufhaus',769145670:'Kassenhaus',769145671:'Kasse · Autoscooter',84141584:'Café Olympia',
 84141824:'Sportkomplex Awanhard',84141514:'Feuerwache',84141779:'Gesundheitsamt',84141647:'Wohnblock · Budivelnykiv 15',3864267:'Mittelschule Nr. 3',4122139:'Handelszentrum & Gastronom',
 84141636:'Bahnhof Janow',84141641:'Kindergarten „Goldenes Schlüsselchen“',84141661:'Stadtgärtnerei · Gewächshaus',
 279285777:'Bootshaus & Jachtklub',
 291269234:'Mittelschule Nr. 1',2815251:'Mittelschule Nr. 2',2815667:'Mittelschule Nr. 4',7618286:'Mittelschule Nr. 5',
 84141921:'Berufsfachschule СПТУ-25',84141360:'Kaufhalle „Raduga“',
 84141709:'Wohnblock im Bau · 6. Mikrodistrikt',84141762:'Krankenhaus · Infektionsabteilung',
 231386602:'Buchhandlung „Druschba“',231386601:'Bäckerei „Kolosok“',84141649:'Kaufhaus „Kinderwelt“',
 84141367:'Lebensmittel „Berjoska“',443441969:'Milchbar & Feinkost',443441970:'Haushaltswaren · Lenina 29A',
 231386600:'Blumen & Geschenke · Lenina 12A',84141224:'Arbeiterwohnheim · Lasarewa 8',
 84141706:'Stadtabteilung der Miliz (МВС)',260103129:'Möbelhaus „Mebli“',260103187:'Haushalts- & Elektrowaren',
 84141864:'Speisekombinat & Restaurant',209650391:'Spezialisten-Wohnheim · Uferstraße 4',279299678:'Stadtgärtnerei · Großgewächshaus',
 84141738:'Kraftfahrzeugbetrieb (АТП)',260103128:'Garagenkooperative „Energetik“',
 84141390:'Hochhaus „Fujiyama“ · Lasarewa 1/14',84141580:'Hochhaus „Fujiyama“ · Lasarewa 7',
 84141702:'Hochhaus „Fujiyama“ · Lesi Ukrainky 38/2',84141440:'Hochhaus „Fujiyama“ · Lesi Ukrainky 52',
 84141828:'Hochhaus „Fujiyama“ · Lesi Ukrainky 56',84141887:'Hochhaus „Fujiyama“ · Heroiw Stalingradu 16',
 84141890:'Hochhaus „Fujiyama“ · Heroiw Stalingradu 12',
 84141566:'Stadion Awanhard · Haupttribüne',508438413:'Zahnpoliklinik · Ognewa 4',
 84141698:'Großbäckerei (Хлібозавод)',84141816:'Dienstleistungshaus „Pobut“ · Entusiastiw 9',
 776620978:'Poliklinik & Physiotherapie (МСЧ-126)',
 209878495:'Stadtbadehaus & Dampfwäscherei · Druschby Narodiw 6',
 84141756:'Fischgeschäft „Okean“ · Kurtschatowa 35A',
 245757483:'Jugend- & Eiscafé',
 84141912:'Sportcafé · Billard & Schach',
 209650390:'Zentrales Versorgungs- & Materiallager',
 84141664:'Sport- & Touristikwaren',
 84141801:'Kinderkunstschule · Entusiastiw 7',
 205936235:'Restaurant „Polissja-Terrasse“ · Zentralplatz',
 209878497:'Textil- & Stoffhaus „Switanok“ · Entusiastiw 17',
 260106817:'Stadtdruckerei „Tribuna Energetika“ · Kurtschatowa 25',
 209878494:'Sanitäts- & Zivilschutzlager (ГО) · Druschby Narodiw 18',
 260106818:'Fernwärme- & Umspannstation (ЦТП) · Lesi Ukrainky 12B',
 209878492:'Teestube & Konditorei „Tschajna“',
 84141690:'Schallplatten- & Fotohaus „Melodija“',
 84141704:'Baustoff- & Holzdepot · Prospekt Budiwelnykiw 3',
 84141747:'Stadtarchiv & Katasteramt · Druschby Narodiw 2B',
 84141909:'Schuh- & Lederwarenhaus „Wzutja“',
 529047114:'Uhren-, Schmuck- & Optik-Salon „Rubin“',
 776574365:'Gästehaus „Energetik“ · Ognewa 2',
 278742840:'Waggon- & Lokwerkstatt Janow',
 278742866:'Betonfertigteilwerk (ЗБВ) · Baukombinat',
 279285775:'Wasserrettungsstation (ОСВОД) · Prypjat-Ufer',
 84141670:'Schreibwaren & Spielwaren „Schkoljar“ · Lesi Ukrainky 11A',
 84141470:'Stadtkesselhaus & Fernheizwerk (Котельня)',
 279247051:'Kühlhaus & Lebensmitteldepot · Druschby Narodiw 2A',
 777482144:'Blutspende- & Notfallpavillon · МСЧ-126',
 247137514:'Lebensmittelbasis (ОРС ЧАЕС) · Druschby Narodiw 9',
 278114673:'Chemische Reinigung (Хімчистка) · Druschby Narodiw 6A',
 278119351:'Schuster- & Rundfunkreparatur · Entusiastiw 9A',
 247137503:'Wasserpumpwerk & Druckstation (Водоканал)',
 279247068:'Stadtbücherei & Lesesaal · Druschby Narodiw 4A',
 278746301:'Rosengärtnerei & Blumenhaus (Теплиця троянд)',
 776881697:'Ruder- & Skibootshaus · Sportywna 11',
 84141885:'Stadt-Trafostation (ТП-10 кВ)',
 279247074:'Einkaufspassage & Kioskgalerie · Entusiastiw 2',
 279299679:'Stadtgärtnerei · Zitrus- & Palmenhaus',
 531017928:'Sparkasse (Ощадкаса) · Lesi Ukrainky 28',
 84141582:'Stahlbau- & Montagewerk (Металоконструкції)',
 84141569:'Geräte- & Elektronikwerk „Jupiter“ · Bau 2',
 84141499:'Rohrleitungs- & Montagekombinat (Трубозаготівельний цех)',
 84141693:'Ufer-Wohnheim · Nabereschna 1',
 9198640:'Reise- & Kulturbüro „Sputnik“ · Kurtschatowa 10A',
 84141269:'Krankenhaus Nr. 126 · Diagnostik- & Laborbau',
 84141282:'Kultur- & Jugendklub „Budiwelnyk“ · Prospekt Budiwelnykiw 5',
 84141208:'Volksgericht & Rechtsberatung · Lesi Ukrainky 5B',
 84141255:'Bauleitung & Projektierungsbüro (УБ ЧАЕС) · Druschby Narodiw 1A'
}
const kinds={
 apartments:['flat','Wohnblock'],residential:['flat','Wohnhaus'],dormitory:['hotel','Wohnheim'],hotel:['hotel','Hotel'],
 hospital:['clinic','Klinik'],industrial:['work','Werkhalle'],construction:['work','Rohbau'],retail:['shop','Laden'],
 school:['class','Schule'],college:['class','Fachschule'],kindergarten:['nursery','Kindergarten'],commercial:['shop','Geschäft'],
 greenhouse:['garden','Gewächshaus'],train_station:['station','Bahnhof'],house:['flat','Wohnhaus'],detached:['flat','Haus'],
 garages:['work','Garagen'],garage:['work','Garage'],boathouse:['work','Bootshaus'],ruins:['work','Ruine'],
 grandstand:['station','Stadiontribüne'],shed:['store','Schuppen'],warehouse:['store','Lager'],service:['work','Nebengebäude']
}
const special={
 cinema:[84141486,9198635],pool:[84141808],cafe:[209878496,84141584,84141864,84141912,245757483,209878492,205936235],
 clinic:[776890387,84141285,84141463,783440881,84141779,508438413,777482144],station:[84141949,531017927],hotel:[209650391],
 work:[11578989,84141514,84141470,84141885,247137503,209878495,84141816,260106817,260106818,278742840,278742866,279285775],
 shop:[84141367,84141649,84141651,84141670,84141690,84141756,84141909,209878497,231386600,231386602,260103129,260103187,279247074,279251230,443441969,443441970,529047114],
 garden:[278746301,279299679],gym:[84141824],post:[84141435]
}
for(const b of houses){
 const [kind,title]=kinds[b.type]||[b.n>1?'office':'store',b.n>1?'Verwaltungsbau':'Nebengebäude']
 b.kind=Object.keys(special).find(k=>special[k].includes(b.id))||kind
 b.title=labels[b.id]||title+' · '+String(b.key+1).padStart(3,'0')
 b.address=book.get(b.id)||''
}
export const featured=[84141808,9198635,357266685,84141647,84141486,209878496,776890387,3864267,84141949,84141435,11578989,84141651,783440881,531017927,84141772,84141514,84141252,84141824,4122139,279251230,84141584,84141636,84141641,84141661,84141285,84141463,279285777,291269234,84141921,84141360,84141709,231386602,231386601,84141649,84141779,84141762,84141224,84141706,260103129,7618286,2815251,2815667,84141864,84141738,209650391,84141390,279299678,260103128,84141566,260103187,508438413,443441969,84141698,84141816,776620978,84141367,209878495,84141756,443441970,231386600,245757483,84141912,209650390,84141664,84141801,205936235,209878497,260106817,209878494,260106818,209878492,84141690,84141704,84141747,84141909,529047114,776574365,278742840,278742866,279285775,84141670,84141470,279247051,777482144,247137514,278114673,278119351,247137503,279247068,278746301,776881697,84141885,279247074,279299679,531017928,84141582,84141569,84141499,84141693,9198640,84141269,84141282,84141208,84141255]
export const named=id=>houses.find(b=>b.id===id)
export const roomNames={tickets:'Kasse',court:'Sporthalle',stand:'Sporttribüne',dance:'Tanzsaal',plunge:'Kleinschwimmbecken',boxing:'Boxraum',props:'Requisite',studio:'Atelier',projection:'Vorführraum',rehearsal:'Probensaal',terrace:'Dachterrasse',study:'Schreibplatz',linen:'Wäschekammer',host:'Etagenzimmer',aisle:'Flur',stair:'Treppenhaus',foyer:'Foyer',flat:'Wohnzimmer',bed:'Schlafzimmer',bath:'Bad',kitchen:'Küche',hall:'Diele',
 class:'Klassenraum',nursery:'Gruppenraum',gym:'Turnhalle',ward:'Krankenzimmer',clinic:'Sprechzimmer',office:'Büro',cafe:'Speisesaal',hotel:'Gästezimmer',
 triage:'Aufnahme',sluice:'Sanitärschleuse',surgery:'Eingriffsraum',xray:'Röntgenraum',duty:'Schwesternstützpunkt',pharmacy:'Labor & Apotheke',
 shop:'Verkaufsraum',post:'Schalterhalle',station:'Wartehalle',cinema:'Zuschauersaal',pool:'Schwimmhalle',learner:'Lehrschwimmbecken',showers:'Duschen',work:'Werkstatt',store:'Lager',garden:'Pflanzenhaus',
 reading:'Lesesaal',locker:'Umkleide',gallery:'Galerie',lounge:'Aufenthaltsraum',music:'Musikzimmer'}
export const levelName=i=>i===0?'EG':i+'. OG'
const box=(l,t,r,b)=>({l,t,r,b,w:r-l,d:b-t,x:(r+l)/2,z:(t+b)/2})
function envelope(b){
 let a=0,len=0
 segments(b.p,(x,z,u,v,L,A)=>{if(L>len){len=L;a=A}},true)
 if(cos(a)<0)a+=PI
 function extents(){
  const X=[],Z=[]
  for(let i=0;i<b.p.length;i+=2){
   const x=b.p[i],z=b.p[i+1]
   X.push(x*cos(a)-z*sin(a));Z.push(x*sin(a)+z*cos(a))
  }
  return box(Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z))
 }
 let e=extents()
 if(e.d>e.w){a+=H;e=extents()}
 const x=e.x*cos(a)+e.z*sin(a),z=e.z*cos(a)-e.x*sin(a)
 const world=(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
 return {a,x,z,w:e.w,d:e.d,world}
}
// Split irregular footprints into connected wings by maximal rectangles.
// Short facade jogs are absorbed in a grid with exact outer spans.
function wings(b,E){
 const {w,d,world}=E
 const W=Math.max(1,Math.round(w/1.44)),D=Math.max(1,Math.round(d/1.44)),dx=w/W,dz=d/D
 const insideGrid=new Uint8Array(W*D)
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){
  if(inside(b,...world((i+.5)*dx-w/2,(j+.5)*dz-d/2)))insideGrid[j*W+i]=1
 }
 // Keep thin links between wings when they fall between sample centres.
 const seed=insideGrid.indexOf(1)
 if(seed!==-1)for(;;){
   const visited=new Set([seed]),todo=[seed]
   for(const k of todo){
     for(const i of [k-W,k+W,...(k%W?[k-1]:[]),...(k%W<W-1?[k+1]:[])]){
       if(insideGrid[i]&&!visited.has(i)){visited.add(i);todo.push(i)}
     }
   }
   const left=insideGrid.findIndex((n,i)=>n&&!visited.has(i))
   if(left<0)break
   let end=seed,from=left,best=Infinity
   for(let j=left;j<insideGrid.length;j++)if(insideGrid[j]&&!visited.has(j)){
    for(const i of todo){
     const cost=Math.abs(i%W-j%W)+Math.abs(Math.floor(i/W)-Math.floor(j/W))
     if(cost<best){best=cost;end=i;from=j}
    }
   }
   while(from!==end){
    from+=end%W!==from%W?Math.sign(end%W-from%W):W*Math.sign(end-from)
    insideGrid[from]=1
   }
 }
 const rects=[],height=new Int32Array(W+1)
 for(let it=0;it<52;it++){
  let score=0,best
  height.fill(0)
  for(let j=0;j<D;j++){
   const stack=[]
   for(let i=0;i<=W;i++){
    height[i]=i<W&&insideGrid[j*W+i]?height[i]+1:0
    while(stack.length&&height[stack.at(-1)]>height[i]){
      const h=height[stack.pop()],l=stack.length?stack.at(-1)+1:0
      const quality=(i-l)*h*(h===1||i-l===1?.62:1)
      if(quality>score){score=quality;best=[l,j+1-h,i,j+1]}
    }
    stack.push(i)
   }
  }
  if(!best)break
  const [l,t,r,m]=best
  for(let j=t;j<m;j++)insideGrid.fill(0,j*W+l,j*W+r)
  if(!rects.length||score>=.5)rects.push(box(l*dx-w/2,t*dz-d/2,r*dx-w/2,m*dz-d/2))
 }
 return rects.length?rects:[box(-w/2,-d/2,w/2,d/2)]
}
const close=(x,z)=>Math.abs(x-z)<.00001
function edge(a,b){
 const side=close(a.l,b.r)||close(a.r,b.l)
 if(!side&&!close(a.t,b.b)&&!close(a.b,b.t))return
 const lo=side?Math.max(a.t,b.t):Math.max(a.l,b.l),hi=side?Math.min(a.b,b.b):Math.min(a.r,b.r)
 if(hi-lo<.87)return
 const x=side?Math.max(a.l,b.l):(lo+hi)/2,z=side?(lo+hi)/2:Math.max(a.t,b.t)
 return {x,z,lo,hi,a:side?H:0,y:0,u:a.i,v:b.i,span:hi-lo}
}
const main=c=>['aisle','foyer','hall','stair','gallery','triage'].includes(c.k)
export const projected=new Map()
export function study(b,f=0){
 const lobby=b.id===357266685&&f===0
 const culture=b.id===palace.id
 const isHospital=b.id===hospital.id
 const isReception=b.id===reception.id
 const isCafe=b.id===cafe.id
 const isCinema=b.id===cinema.id
 const isMusic=b.id===musicSchool.id
 const isFire=b.id===firehouse.id
 const isSchool=b.id===school.id
 const isStation=b.id===busStation.id
 const isPost=b.id===postOffice.id
 const isShop=b.id===departmentStore.id
 const isJupiter=b.id===jupiter.id
 const isCouncil=b.id===council.id
 const isAvanhard=b.id===avanhard.id
 const isYaniv=b.id===yaniv.id
 const key=culture?'palace-'+f:b.id===357266685?'polissja-'+f:isHospital?'hospital-'+f:isReception?'reception-0':isCafe?'cafe-'+f:isCinema?'cinema-'+f:isMusic?'music-'+f:isFire?'fire-0':isSchool?'school-'+f:isStation?'station-'+f:isPost?'post-'+f:isShop?'shop-0':isJupiter?'jupiter-'+f:isCouncil?'council-'+f:isAvanhard?'avanhard-'+f:isYaniv?'yaniv-0':b.kind==='pool'?'azure-'+f:b.key
 if(projected.has(key))return projected.get(key)
 const E=envelope(b),parts=culture?palace.wings.map(part=>box(...part)):wings(b,E),wing=parts[0]
 const h=culture?palace.h:isHospital||isReception?hospital.h:isCafe?cafe.h:isCinema?cinema.h:isMusic?musicSchool.h:isFire?firehouse.h:isSchool?school.h:isStation?busStation.h:isPost?postOffice.h:isShop?departmentStore.h:isJupiter?jupiter.h:isCouncil?council.h:isAvanhard?avanhard.h:isYaniv?yaniv.h:b.kind==='flat'?2.8:b.kind==='hotel'?3.05:['work','store','garden'].includes(b.kind)?3.8:3.45
 const rooms=[]
 function add(l,t,r,m,k,unit=0){
   if(r-l<.68||m-t<.68)return
   rooms.push({...box(l,t,r,m),k,i:rooms.length,unit})
 }
 add.last=()=>rooms.at(-1)
 let unit=0
 function apartment(l,t,r,m,top){
   const w=r-l,d=m-t,U=++unit
   const small=w<7.4||d<3.03
   const left=l+w*.269,right=r-w*.346
   const mid=top?m-Math.min(1.69,d*.402):t+Math.min(1.69,d*.402)
   add(l,t,left,m,'bed',U)
   add(right,t,r,m,'flat',U)
   add(left,top?mid:t,right,top?m:mid,'hall',U)
   const a=top?t:mid,q=top?mid:m
   add(left,a,left+(right-left)*.361,q,'bath',U)
   add(left+(right-left)*.361,a,right,q,'kitchen',U)
 }
 if(culture)palacePlan(add,f)
 else if(isReception)receptionPlan(add)
 else if(isHospital)hospitalPlan(add,f)
 else if(isCafe)cafePlan(add,f)
 else if(isCinema)cinemaPlan(add,f)
 else if(isMusic)musicPlan(add,f)
 else if(isFire)firehousePlan(add)
 else if(isSchool)schoolPlan(add,f)
 else if(isStation)stationPlan(add,f)
 else if(isPost)postPlan(add,f)
 else if(isShop)shopPlan(add)
 else if(isJupiter)jupiterPlan(add,f)
 else if(isCouncil)councilPlan(add,f)
 else if(isAvanhard)avanhardPlan(add,f)
 else if(isYaniv)yanivPlan(add)
 else for(const [index,p] of parts.entries()){
  const {l,r,t,b:m,w,d,x,z}=p,kind=b.kind
  const small=Math.min(w,d)<3.6||w*d<25
  const primary=!index
  // One high hall with a single walkway along the long side.
  if(primary&&kind==='pool'){
    const deck=t+19.75,back=deck+3.89,divider=r-2.3
    if(f<2)add(l,t,divider,deck,'pool')
    add(l,deck,divider,back,'stair')
    add(divider,t,r,back,'aisle')
    add(l,back,l+11.7,m,!f?'learner':f===1?'gym':'locker')
    add(l+11.7,back,r-14.3,m,!f?'foyer':'lounge')
    add(r-14.3,back,r,m,f<2?'gym':'office')
    continue
  }
  if(b.id===357266685&&primary&&!lobby){
    // Five rows of guest windows, two bays west of the core, twelve east.
    // Rooms on the rear face and subdivisions are interpretative.
    if(f===7){add(l,t,r,m,'stair');continue}
    add(l,-1.845,r,1.845,'stair')
    for(const front of [false,true]){
      const start=front?1.845:t,end=front?m:-1.845
      if(f===6){
        for(let j=0;j<5;j++)add(l+w*j/5,start,l+w*(j+1)/5,end,['store','linen','office','locker','store'][j])
        continue
      }
      for(let i=0;i<16;i+=i<2?1:2){
        const a=l+w*i/16,u=a+w*(i<2?1:2)/16
        if(i===2){add(a,start,u,end,front?'host':'linen');continue}
        const number=(front?8:0)+(i<2?i+1:i/2+1)
        const room=(x,y,q,v,k)=>{
          add(x,y,q,v,k)
          rooms.at(-1).guest=number
        }
        if(i<2)room(a,start,u,end,'hotel')
        else{
          room(a+2.03,start,u,end,'hotel')
          const wall=front?start+2.17:end-2.17
          room(a,start,a+2.03,wall,front?'bath':'study')
          room(a,wall,a+2.03,end,front?'study':'bath')
        }
      }
    }
    continue
  }
  if(lobby&&primary){
    add(-17,t,-4.56,m,'foyer')
    add(l,t,-17,z,'office');add(l,z,-17,m,'lounge')
    add(-4.56,-1.845,4.56,1.845,'stair')
    add(-4.56,t,4.56,-1.845,'locker');add(-4.56,1.845,4.56,m,'lounge')
    add(4.56,t,18.77,m,'cafe')
    add(18.77,t,r,z,'kitchen');add(18.77,z,r,m,'store')
    continue
  }
  if(primary&&['cinema','pool','gym'].includes(kind)&&Math.min(w,d)>12){
    const depth=Math.min(6.9,Math.max(4.3,d*.21))
    const across=d>w
    if(across){
      add(l,t,r-depth,m,kind);add(r-depth,t,r,m,'foyer')
    }else{
      add(l,t,r,m-depth,kind)
      add(l,m-depth,r,m,'foyer')
    }
    continue
  }
  if(kind==='pool'&&index===1&&w>5&&d>10){
    add(l,t,r,z,'locker');add(l,z,r,m,'showers')
    continue
  }
  if(small){add(l,t,r,m,Math.min(w,d)<2.4?'aisle':kind==='flat'?'bed':'store');continue}
  if((primary||w*d>120)&&['shop','post','station','cafe','garden','work','store'].includes(kind)){
   if(w>=18&&d>=9&&kind!=='garden'){
    const q=r-Math.min(6,w*.25)
    add(l,t,q,m,kind)
    const n=Math.max(1,Math.floor(d/5))
    for(let i=0;i<n;i++)add(q,t+d*i/n,r,t+d*(i+1)/n,i===0?(kind==='cafe'?'kitchen':'office'):'store')
   }else add(l,t,r,m,kind)
   continue
  }
  if(w>=8.2&&d>=8.7){
   const mid=primary&&b.n>1?Math.min(3.69,d*.368):2.14
   const a=z-mid/2,f=z+mid/2
   add(l,a,r,f,primary&&b.n>1?'stair':'aisle')
   const spacing=kind==='flat'?12.6:kind==='hotel'?4.18:['class','nursery'].includes(kind)?8.1:5.65
   const n=Math.max(1,Math.round(w/spacing))
   for(let i=0;i<n;i++)for(const top of [true,false]){
     const L=l+w*i/n,R=l+w*(i+1)/n,T=top?t:f,B=top?a:m
     if(kind==='flat'){apartment(L,T,R,B,top);continue}
     let type=kind
     if(kind==='clinic')type=top?'ward':'clinic'
     if(kind==='pool')type=top?'locker':'gym'
     if(kind==='cinema')type=top?'reading':'music'
     if(kind==='class'&&i===0&&!top)type='office'
     if(kind==='hotel'&&i===Math.floor(n/2)&&!top)type='foyer'
     if(kind==='office'&&top&&i===0)type='lounge'
     const rows=Math.max(1,Math.round((B-T)/8.35))
     for(let j=0;j<rows;j++)add(L,T+(B-T)*j/rows,R,T+(B-T)*(j+1)/rows,type)
   }
  }else{
   const n=Math.max(1,Math.floor(Math.max(w,d)/(kind==='flat'?6:8)))
   const mode=kind==='pool'?'locker':kind==='cinema'?'lounge':kind==='flat'?'flat':kind
   for(let i=0;i<n;i++){
    const k=primary&&i===0&&b.n>1?'stair':mode
    if(w>d)add(l+w*i/n,t,l+w*(i+1)/n,m,k)
    else add(l,t+d*i/n,r,t+d*(i+1)/n,k)
   }
  }
 }
 const edges=[]
 for(const a of rooms)for(const b of rooms){
  if(a.i>=b.i)continue
  if(a.k==='pool'&&b.k!=='stair')continue
  if(a.guest||b.guest){
    const sub=a.guest?b:a
    if(a.guest!==b.guest&&(sub.k!=='stair'||(a.guest?a:b).k!=='hotel'))continue
    if(a.k!=='hotel'&&b.k!=='hotel')continue
  }
  const e=edge(a,b)
  if(!e)continue
  if(culture&&[a.k,b.k].includes('cinema')&&![a.k,b.k].some(k=>k==='props'||k==='stair'))continue
  const family=a.unit&&b.unit&&a.unit===b.unit
  const score=family?(a.k==='hall'||b.k==='hall'?10:6):a.unit&&b.unit?-4:main(a)&&main(b)?5:main(a)||main(b)?3:0
  edges.push({...e,score})
 }
 const components=rooms.map(c=>c.i)
 const doors=[]
 for(const e of edges.sort((a,b)=>b.score-a.score||b.span-a.span)){
  const u=components[e.u],v=components[e.v]
  if(u===v)continue
  components.forEach((n,i)=>{if(n===v)components[i]=u})
  const A=rooms[e.u],B=rooms[e.v]
  const broad=culture&&[A.k,B.k].includes('stair')&&[A.k,B.k].some(k=>['foyer','dance','cinema','aisle'].includes(k))
  const free=broad||A.k==='study'||B.k==='study'||main(A)&&main(B)||Math.min(A.w,A.d,B.w,B.d)<1.82||e.span<1.52
  doors.push({...e,free,half:Math.min((e.span-.08)/2,broad?(A.k==='cinema'?1.21:6.3):free?.91:.566)})
 }
 const linked=rooms.filter(c=>components[c.i]===components[0])
 const outside=doors.filter(e=>components[e.u]===components[0])
 const axis=linked.find(c=>c.k==='stair')||linked.find(c=>c.k==='foyer')||linked[0]
 const stairs=b.n>1&&axis.w>=5.91&&axis.d>=3.18?{...box(axis.x-Math.min(2.17,axis.w/2-1.35),axis.z-.57,axis.x+Math.min(2.17,axis.w/2-1.35),axis.z+.57),room:axis}:null
 if(culture&&stairs)Object.assign(stairs,box(axis.x-3.47,axis.z-1.88,axis.x+3.47,axis.z+1.88))
 const walls=[]
 for(const c of linked){
   for(const [x,z,len,a,side] of [[c.x,c.t,c.w,0,0],[c.r,c.z,c.d,-H,1],[c.x,c.b,c.w,PI,2],[c.l,c.z,c.d,H,3]]){
    const coord=(u,v=0)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
    const along=(u,v)=>(u-x)*cos(a)-(v-z)*sin(a)
    const gaps=outside.filter(e=>(e.u===c.i||e.v===c.i)&&((side%2===1&&e.a&&close(e.x,x))||(side%2===0&&!e.a&&close(e.z,z)))).map(e=>({...e,U:along(e.x,e.z)})).sort((a,b)=>a.U-b.U)
    const limits=[-len/2,len/2]
    for(const e of gaps)limits.push(e.U-e.half,e.U+e.half)
    for(const v of linked){
     if(v===c)continue
     if(side%2===0?close(v.t,z)||close(v.b,z):close(v.l,x)||close(v.r,x)){
       for(const k of [along(v.l,v.t),along(v.r,v.b)])if(Math.abs(k)<len/2)limits.push(k)
     }
    }
    limits.sort((a,b)=>a-b)
    for(let j=1;j<limits.length;j++){
     const start=limits[j-1],end=limits[j],mid=(start+end)/2,L=end-start
     if(L<.00001||gaps.some(e=>Math.abs(e.U-mid)<e.half))continue
     const [X,Z]=coord(mid),[u,v]=coord(mid,-.086)
     const outer=!linked.some(r=>u>r.l&&u<r.r&&v>r.t&&v<r.b)
     walls.push({x:X,z:Z,len:L,a,outer,c,side,line:[...coord(start),...coord(end)]})
    }
   }
 }
 const dx=b.entry.x-E.x,dz=b.entry.z-E.z,ex=dx*cos(E.a)-dz*sin(E.a),ez=dx*sin(E.a)+dz*cos(E.a)
 const rank=e=>Math.hypot(e.x-ex,e.z-ez)+(main(e.c)?0:7)+(e.len<1.34?100:0)
 const gate=walls.filter(w=>w.outer).sort((a,b)=>rank(a)-rank(b))[0]
 const plan={b,E,h,rooms:linked,doors:outside,walls,axis,stairs,gate,parts,discarded:rooms.length-linked.length}
 projected.set(key,plan)
 return plan
}
export function roomType(p,c,i){
 if(p.b.id===357266685&&i===7)return 'terrace'
 if(p.b.kind==='hotel'&&i===0&&c.k==='hotel'&&c.z>p.axis.z)return c.i%2?'lounge':'office'
 if(p.b.kind==='hotel'&&i>0&&c.k==='foyer')return 'hotel'
 return c.k
}
export const roomAt=(plan,p)=>plan.rooms.find(c=>p.x>=c.l-.001&&p.x<=c.r+.001&&p.z>=c.t-.001&&p.z<=c.b+.001)
export const storey=(b,f)=>b.id===357266685&&f===7?'Dach':levelName(f)
export const floorTitle=(b,f)=>b.title+' · '+storey(b,f)
export function where(p){
 const plan=study(blocks[p.house],p.floor),room=roomAt(plan,p)
 const label=room&&plan.b.id===84141252&&p.floor===2&&room.k==='rehearsal'?'Krisenstab':room&&plan.b.id===84141224&&p.floor===0&&room.i===25?'Gemeinschaftsküche':room&&plan.b.id===84141224&&p.floor===0&&room.i===29?'Roter Winkel':room&&plan.b.id===84141706&&p.floor===0&&room.i===11?'Diensthabender (Чергова частина)':room&&plan.b.id===84141706&&p.floor===0&&room.i===13?'Arrestzelle (КПЗ)':room&&plan.b.id===7618286&&p.floor===0&&room.i===9?'Schulbibliothek':room&&plan.b.id===7618286&&p.floor===0&&room.i===15?'Pionierzimmer':room&&plan.b.id===2815251&&p.floor===0&&room.i===3?'Werkunterricht':room&&plan.b.id===2815667&&p.floor===0&&room.i===6?'Biologieraum':room&&plan.b.id===2815667&&p.floor===0&&room.i===10?'Schularztzimmer':room&&plan.b.id===84141864&&p.floor===0&&room.i===0?'Speisesaal (Їдальня)':room&&plan.b.id===84141738&&p.floor===0&&room.i===0?'Fahrzeug- & Dekontaminationshalle':room&&plan.b.id===209650391&&p.floor===0&&room.i===3?'Ingenieurswohnung':room&&plan.b.id===84141390&&p.floor===0&&room.i===0?'Aufzugshalle':room&&plan.b.id===84141390&&p.floor===15&&room.i===2?'Panoramawohnung (15. OG)':room&&plan.b.id===279299678&&p.floor===0&&room.i===0?'Haupthalle · Gewächshaus':room&&plan.b.id===260103128&&p.floor===0&&room.i===0?'Garagenzeile':room&&plan.b.id===84141566&&p.floor===0&&room.i===0?'Leichtathletik- & Trainingshalle':room&&plan.b.id===84141566&&p.floor===1&&room.i===0?'Sprecherkabine & Pressetribüne':room&&plan.b.id===260103187&&p.floor===0&&room.i===0?'Elektro- & Radiowaren':room&&plan.b.id===508438413&&p.floor===0&&room.i===8?'Zahnärztlicher Behandlungsraum':room&&plan.b.id===443441969&&p.floor===0&&room.i===0?'Milchbar & Konditorei':room&&plan.b.id===84141698&&p.floor===0&&room.i===0?'Backhalle & Tunnelofen':room&&plan.b.id===84141816&&p.floor===0&&room.i===0?'Friseursalon & Fotoatelier':room&&plan.b.id===776620978&&p.floor===0&&room.i===6?'Physiotherapie & Höhensonne':room&&plan.b.id===84141367&&p.floor===0&&room.i===0?'Feinkost & Konserven':room&&plan.b.id===209878495&&p.floor===0&&room.i===0?'Wasch- & Mangelhalle':room&&plan.b.id===84141756&&p.floor===0&&room.i===0?'Fischhalle & Aquarium':room&&plan.b.id===443441970&&p.floor===0&&room.i===0?'Eisen- & Emaillewaren':room&&plan.b.id===231386600&&p.floor===0&&room.i===0?'Blumen- & Geschenkpavillon':room&&plan.b.id===245757483&&p.floor===0&&room.i===0?'Eiscafé & Kleinkunstbühne':room&&plan.b.id===84141912&&p.floor===0&&room.i===0?'Billard- & Schachcafé':room&&plan.b.id===209650390&&p.floor===0&&room.i===0?'Hochregal- & Staplerhalle':room&&plan.b.id===84141664&&p.floor===0&&room.i===0?'Zelt-, Kajak- & Radhalle':room&&plan.b.id===84141801&&p.floor===0&&room.i===1?'Kunst- & Zeichenatelier':room&&plan.b.id===205936235&&p.floor===0&&room.i===0?'Bankett- & Tanzsaal':room&&plan.b.id===209878497&&p.floor===0&&room.i===0?'Stoff- & Schneidereihalle':room&&plan.b.id===260106817&&p.floor===0&&room.i===0?'Drucksaal & Setzerei':room&&plan.b.id===209878494&&p.floor===0&&room.i===0?'Zivilschutz- & Sanitätslager':room&&plan.b.id===260106818&&p.floor===0&&room.i===0?'Wärmetauscher & Trafohalle':room&&plan.b.id===209878492&&p.floor===0&&room.i===0?'Teestube & Konditorei':room&&plan.b.id===84141690&&p.floor===0&&room.i===0?'Schallplatten- & Fotohalle':room&&plan.b.id===84141704&&p.floor===0&&room.i===0?'Holz- & Baustoffhalle':room&&plan.b.id===84141747&&p.floor===0&&room.i===0?'Archiv- & Katastersaal':room&&plan.b.id===84141909&&p.floor===0&&room.i===0?'Schuh- & Lederwarenhalle':room&&plan.b.id===529047114&&p.floor===0&&room.i===0?'Uhren- & Optiksalon':room&&plan.b.id===776574365&&p.floor===0&&room.i===6?'Empfang & Schlüsselbrett':room&&plan.b.id===278742840&&p.floor===0&&room.i===0?'Lok- & Radsatzhalle':room&&plan.b.id===278742866&&p.floor===0&&room.i===0?'Platten- & Schalungshalle':room&&plan.b.id===279285775&&p.floor===0&&room.i===0?'Bootshalle & Funkzentrale':room&&plan.b.id===84141670&&p.floor===0&&room.i===0?'Schreib- & Spielwarenhalle':room&&plan.b.id===84141470&&p.floor===0&&room.i===0?'Kessel- & Heizhalle':room&&plan.b.id===279247051&&p.floor===0&&room.i===0?'Kühlkammern & Warenannahme':room&&plan.b.id===777482144&&p.floor===0&&room.i===0?'Blutspende- & Laborraum':room&&plan.b.id===247137514&&p.floor===0&&room.i===0?'Proviant- & Milchkannenhalle':room&&plan.b.id===278114673&&p.floor===0&&room.i===0?'Trockenreinigung & Bügelpresse':room&&plan.b.id===278119351&&p.floor===0&&room.i===0?'Radio- & Schusterwerkstatt':room&&plan.b.id===247137503&&p.floor===0&&room.i===0?'Trinkwasser-Pumpenhalle':room&&plan.b.id===279247068&&p.floor===0&&room.i===0?'Ausleihe & Lesesaal':room&&plan.b.id===278746301&&p.floor===0&&room.i===0?'Rosenzucht-Gewächshaus':room&&plan.b.id===776881697&&p.floor===0&&room.i===0?'Rennboot- & Skihalle':room&&plan.b.id===84141885&&p.floor===0&&room.i===0?'10-kV-Transformatorhalle':room?roomNames[roomType(plan,room,p.floor)]+(room.guest?' '+(p.floor*100+room.guest):room.ward?' '+(p.floor*100+room.ward):''):''
 return floorTitle(plan.b,p.floor)+(label?' · '+label:'')
}
export function visitHome(b,f=0,c=null){
 const p=study(b,f)
 f=clamp(f,0,b.n-1)
 c=c||p.gate.c
 const st=p.stairs&&p.stairs.room===c
 const x=st?p.stairs.l-1.06:c.x,z=c.z
 const yaw=st?H:c.w>c.d?H:0
 return {house:b.key,floor:f,site:false,city:false,x,z,y:0,pitch:-.06,yaw}
}
