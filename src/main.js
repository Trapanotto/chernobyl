import {handheld} from './device.js'
import {createProgress} from './assets.js'
import {touchControls} from './touch.js'
import {parkViews,seatAt,inPark} from './park.js'
import {palace,outsideViews,toPalace} from './energetik.js'
import {hotel,postcard,fromHotel} from './polissya.js'
import {hospitalViews,inHospitalYard} from './hospital.js'
import {cafeViews,inCafeArea} from './cafe.js'
import {cinemaViews,inCinemaArea} from './cinema.js'
import {fireViews,inFireArea} from './firehouse.js'
import {schoolViews,inSchoolArea} from './school.js'
import {commerceViews,inCommerceArea} from './commerce.js'
import {civicViews,inCivicArea} from './civic.js'
import {yanivViews,inYanivArea} from './yaniv.js'
import {skylineViews,inBoathouseArea} from './skyline.js'
import {districtsViews,inDistrictsArea} from './districts.js'
import {mosaicsViews,inMosaicsArea} from './mosaics.js'
import {civicSchoolsViews,inCivicSchoolsArea} from './civic-schools.js'
import {inSchoolsIndustryArea} from './schools-industry.js'
import {chapters,chapterMenu,createHints} from './chapters.js'
import {fieldbook,recordAt} from './fieldbook.js'
import {createComparison} from './comparison.js'
import {buildHome,homeSpawn,homeLeaves,homeAction,crossFlight,receiverInView} from './homes.js'
import {named,study,storey,floorTitle,featured,roomAt as homeRoomAt} from './town-plans.js'
import {showHomes} from './house-map.js'
import {drawBlock,drawCity,navigation} from './atlas.js'
import {levels,roomAt,visit} from './blueprints.js'
import {onDuty,nightCrew} from './staff.js'
import {guests} from './guests.js'
import {cast} from './cast.js'
import {buildBlock,leaves,createRoomVisibility} from './block.js'
import {buildCity,cityInParts,places,blocks,nearbyHouse,inhabitants,setEvacuation} from './prypjat.js'
import {live,heard,shining} from './crowd.js'
import {setupOptics} from './optics.js'
import {createMinimap} from './minimap.js'
import {createRenderer} from './engine.js'
import {buildWorld,doorLeaves,doors} from './world.js'
import {Soundscape,radiationLevel} from './audio.js'
import {flightModes,takeOff,land,blocked,advance,spawn,camera,nearest,locationName,atDoor,height} from './walk.js'
import {buildSite,sitePlots} from './site.js'
import {controlY,transfer} from './levels.js'
import {drawLevels} from './directory.js'
import {stops} from './survey.js'
import {drawPlan} from './map.js'
import {clamp} from './math.js'
import {steadyAim} from './aim.js'
import {passageFor,carry,transferMatrix,doorway,local,place,DEPTH} from './passages.js'
import {seamlessTransition} from './seamless.js'

const $=q=>document.querySelector(q)
const canvas=$('#view'),hud=$('#hud'),guide=$('#guide'),loading=$('#loading')
const failure=$('#failure')
failure.addEventListener('cancel',event=>event.preventDefault())
$('#retry').onclick=()=>location.reload()
function showFailure(error){
 if(failure.open)return
 if(document.pointerLockElement)document.exitPointerLock()
 hud.hidden=loading.hidden=true
 $('#failure-reason').textContent=error?.message||'Fehler beim Laden von WebGL2.'
 failure.showModal()
}
canvas.addEventListener('webglcontextlost',()=>showFailure(Error('Die Verbindung zur Grafikkarte wurde unterbrochen. Lade die Seite neu, um die Ansicht wiederherzustellen.')))
const dates=[['25. APR 1986','Vor dem Unfall'],['26. APR 1986','Nach dem Unfall'],['2019','Neue Schutzhülle']]

// Rooms with an address of their own: building, storey, kind of room.
const homes={schwimmbad:[0,0,'pool'],sprungturm:[0,0,'pool'],fensterfront:[0,0,'pool'],badegalerie:[0,1,'pool'],lehrbecken:[0,0,'learner'],turnhalle:[0,0,'gym'],duschen:[0,0,'showers'],energetik:[1,0,'cinema'],palastfoyer:[1,0,'foyer'],kasse:[1,0,'tickets'],tanzsaal:[1,1,'dance'],sporthalle:[1,1,'court'],tribuene:[1,2,'stand'],kleinbecken:[1,0,'plunge'],boxen:[1,0,'boxing'],bibliothek:[1,0,'reading'],polissja:[2,0,'foyer'],hotelzimmer:[2,4,'hotel'],hotelflur:[2,4,'stair'],dachterrasse:[2,7,'stair'],restaurant:[2,0,'cafe'],wohnung:[3,3,'flat'],fernseher:[3,3,'flat'],kino:[4,0,'cinema'],vorfuehrraum:[4,1,'projection'],cafe:[5,0,'cafe'],cafegalerie:[5,1,'cafe'],klinik:[6,1,'ward'],station:[6,1,'ward'],klinikfoyer:[6,0,'foyer'],behandlung:[6,0,'surgery'],roentgen:[6,0,'xray'],empfang:[12,0,'triage'],schleuse:[12,0,'sluice'],konzertsaal:[14,1,'rehearsal'],fahrzeughalle:[15,0,'work'],schule:[7,1,'class'],aula:[7,1,'rehearsal'],chemieraum:[7,1,'class'],wartehalle:[8,0,'station'],schalterhalle:[9,0,'post'],vermittlung:[9,1,'work'],verkaufshalle:[11,0,'shop'],werkhalle:[10,0,'work'],dosimetrie:[10,2,'pharmacy'],krisenstab:[16,2,'rehearsal'],awanhard:[17,0,'gym'],gastronom:[18,0,'shop'],apotheke:[19,0,'shop'],olympia:[20,0,'cafe'],bahnhofshalle:[21,0,'station'],kindergarten:[22,0,'nursery'],gewaechshaus:[23,0,'garden'],entbindung:[24,1,'ward'],kinderklinik:[25,1,'clinic'],bootshaushalle:[26,0,'work'],zivilschutz:[27,0,'class'],physikraum:[27,0,'class'],labor:[28,0,'class'],radugahalle:[29,0,'shop'],buchhandlung:[31,0,'shop'],baeckerei:[32,0,'shop'],kinderwelthalle:[33,0,'shop'],gesundheitsamt:[34,0,'ward'],infektion:[35,0,'ward'],wohnheimkueche:[36,0,'hotel'],wohnheim:[36,0,'hotel'],miliz:[37,0,'office'],moebelhaus:[38,0,'shop'],schulbibliothek:[39,0,'class'],werkunterricht:[40,0,'class'],biologieraum:[41,0,'class'],speisekombinat:[42,0,'cafe'],autowerkstatt:[43,0,'work'],spezialisten:[44,0,'hotel'],hochhaus:[45,15,'flat'],aufzugshalle:[45,0,'stair'],grossgewaechshaus:[46,0,'garden'],garagen:[47,0,'work'],trainingshalle:[48,0,'station'],sprecherkabine:[48,1,'station'],elektrowaren:[49,0,'shop'],zahnklinik:[50,0,'clinic'],milchbar:[51,0,'shop'],brotfabrik:[52,0,'work'],dienstleistung:[53,0,'work'],physiotherapie:[54,0,'clinic'],berjoska:[55,0,'shop'],waescherei:[56,0,'work'],okean:[57,0,'shop'],haushaltswaren:[58,0,'shop'],blumenladen:[59,0,'shop'],jugendcafe:[60,0,'cafe'],sportcafe:[61,0,'cafe'],zentrallager:[62,0,'store'],sportwaren:[63,0,'store'],kunstschule:[64,0,'class'],platzrestaurant:[65,0,'cafe'],textilhaus:[66,0,'shop'],druckerei:[67,0,'work'],sanitaetslager:[68,0,'store'],umspannwerk:[69,0,'work'],konditorei:[70,0,'cafe'],melodija:[71,0,'shop'],baustofflager:[72,0,'store'],stadtarchiv:[73,0,'store'],schuhhaus:[74,0,'shop'],juwelier:[75,0,'shop'],gaestehaus:[76,0,'foyer'],lokwerkstatt:[77,0,'work'],betonwerk:[78,0,'work'],wasserrettung:[79,0,'work'],schreibwaren:[80,0,'shop'],kesselhaus:[81,0,'work'],kuehlhaus:[82,0,'store'],blutspende:[83,0,'clinic'],lebensmittelbasis:[84,0,'store'],reinigung:[85,0,'store'],reparaturhof:[86,0,'store'],wasserwerk:[87,0,'work'],stadtbibliothek:[88,0,'store'],rosenhaus:[89,0,'garden'],ruderhalle:[90,0,'store'],trafostation:[91,0,'work'],passage:[92,0,'shop'],palmenhaus:[93,0,'garden'],sparkasse:[94,0,'office'],stahlbau:[95,0,'work'],elektronikwerk:[96,0,'work'],rohrkombinat:[97,0,'work'],uferwohnheim:[98,0,'foyer'],sputnik:[99,0,'store'],diagnostik:[100,0,'ward'],jugendklub:[101,0,'store'],volksgericht:[102,0,'office'],bauleitung:[103,0,'office']}
/** The kind of area the address leads to, so its shader can be prepared first. */
function openingArea(slug=location.hash.slice(1).replace(/-2019$/,'')){
 const baseSlug=slug==='autowerkstatt-1986'?'autowerkstatt':slug
 if(!baseSlug||baseSlug==='pumpensaal'||baseSlug==='barboter'||baseSlug==='barboter-1986'||baseSlug==='unterreaktor'||baseSlug==='korium'||baseSlug==='separatoren'||baseSlug==='filterstation'||baseSlug==='filterstation-1986'||baseSlug==='messraum'||baseSlug==='messraum-1986'||baseSlug==='verteiler'||baseSlug==='verteiler-1986'||baseSlug==='geblaesehalle'||baseSlug==='geblaesehalle-1986'||baseSlug==='saor'||baseSlug==='saor-1986'||baseSlug==='kranantrieb'||baseSlug==='kranantrieb-1986'||baseSlug==='schaltwarte'||baseSlug==='schaltwarte-1986'||baseSlug==='deaerator'||baseSlug==='deaerator-1986'||baseSlug==='armaturen'||baseSlug==='armaturen-1986'||baseSlug==='blockdosimetrie'||baseSlug==='blockdosimetrie-1986'||baseSlug==='wartungshalle'||baseSlug==='wartungshalle-1986'||baseSlug==='zuluft'||baseSlug==='zuluft-1986'||baseSlug==='motorensaal'||baseSlug==='motorensaal-1986'||baseSlug==='filterhalle'||baseSlug==='filterhalle-1986'||baseSlug==='kanalpruefung'||baseSlug==='kanalpruefung-1986'||baseSlug==='antriebssaal'||baseSlug==='antriebssaal-1986'||baseSlug==='drainage'||baseSlug==='drainage-1986'||baseSlug==='mechanik'||baseSlug==='mechanik-1986'||baseSlug==='filtergang'||baseSlug==='filtergang-1986'||baseSlug==='luftkanaele'||baseSlug==='luftkanaele-1986'||baseSlug==='elektrowerkstatt'||baseSlug==='elektrowerkstatt-1986'||baseSlug==='telemetrie'||baseSlug==='telemetrie-1986'||baseSlug==='zuluft43'||baseSlug==='zuluft43-1986'||baseSlug==='speisewassermess'||baseSlug==='speisewassermess-1986'||baseSlug==='dekonwerkstatt'||baseSlug==='dekonwerkstatt-1986'||baseSlug==='sanitaerschleuse'||baseSlug==='sanitaerschleuse-1986'||baseSlug==='messraum-sued'||baseSlug==='messraum-sued-1986'||baseSlug==='kranwerkstatt'||baseSlug==='kranwerkstatt-1986'||baseSlug==='zuluft-sued'||baseSlug==='zuluft-sued-1986'||baseSlug==='abluft55'||baseSlug==='abluft55-1986'||baseSlug==='pumpenschicht'||baseSlug==='pumpenschicht-1986'||baseSlug==='armaturenwerkstatt'||baseSlug==='armaturenwerkstatt-1986'||baseSlug==='entgaserwarte'||baseSlug==='entgaserwarte-1986'||baseSlug==='filter50'||baseSlug==='filter50-1986'||baseSlug==='elektro43'||baseSlug==='elektro43-1986'||baseSlug==='antrieb50'||baseSlug==='antrieb50-1986'||baseSlug==='barbotermess'||baseSlug==='barbotermess-1986'||baseSlug==='abluft0'||baseSlug==='abluft0-1986'||baseSlug==='pumpen6'||baseSlug==='pumpen6-1986'||baseSlug==='dachmess'||baseSlug==='dachmess-1986'||baseSlug==='kabelraum'||baseSlug==='kabelraum-1986'||baseSlug==='tankkammer'||baseSlug==='tankkammer-1986'||baseSlug==='schlotgalerie'||baseSlug==='schlotgalerie-1986'||baseSlug==='schaltanlage'||baseSlug.startsWith('leitwarte')||baseSlug.startsWith('maschinenhalle')||baseSlug==='unfallnacht'||baseSlug==='ruine'||baseSlug==='schutzhuelle'||baseSlug==='roter-wald'||baseSlug==='korridor'||baseSlug==='kuehlturm')return [false,+!!baseSlug&&(baseSlug==='pumpensaal'||baseSlug.startsWith('barboter')||baseSlug==='unterreaktor'||baseSlug==='korium'||baseSlug==='separatoren'||baseSlug.startsWith('filterstation')||baseSlug.startsWith('messraum')||baseSlug.startsWith('verteiler')||baseSlug.startsWith('geblaesehalle')||baseSlug.startsWith('saor')||baseSlug.startsWith('kranantrieb')||baseSlug.startsWith('schaltwarte')||baseSlug.startsWith('deaerator')||baseSlug.startsWith('armaturen')||baseSlug.startsWith('blockdosimetrie')||baseSlug.startsWith('wartungshalle')||baseSlug.startsWith('zuluft')||baseSlug.startsWith('motorensaal')||baseSlug.startsWith('filterhalle')||baseSlug.startsWith('kanalpruefung')||baseSlug.startsWith('antriebssaal')||baseSlug.startsWith('drainage')||baseSlug.startsWith('mechanik')||baseSlug.startsWith('filtergang')||baseSlug.startsWith('luftkanaele')||baseSlug.startsWith('elektrowerkstatt')||baseSlug.startsWith('telemetrie')||baseSlug.startsWith('zuluft43')||baseSlug.startsWith('speisewassermess')||baseSlug.startsWith('dekonwerkstatt')||baseSlug.startsWith('sanitaerschleuse')||baseSlug.startsWith('messraum-sued')||baseSlug.startsWith('kranwerkstatt')||baseSlug.startsWith('zuluft-sued')||baseSlug.startsWith('abluft55')||baseSlug.startsWith('pumpenschicht')||baseSlug.startsWith('armaturenwerkstatt')||baseSlug.startsWith('entgaserwarte')||baseSlug.startsWith('filter50')||baseSlug.startsWith('elektro43')||baseSlug.startsWith('antrieb50')||baseSlug.startsWith('barbotermess')||baseSlug.startsWith('abluft0')||baseSlug.startsWith('pumpen6')||baseSlug.startsWith('dachmess')||baseSlug.startsWith('kabelraum')||baseSlug.startsWith('tankkammer')||baseSlug.startsWith('schlotgalerie'))]
 if(Object.hasOwn(homes,baseSlug))return [false,3]
 const town=Object.hasOwn(parkViews,slug)||Object.hasOwn(outsideViews,slug)||Object.hasOwn(hospitalViews,slug)||Object.hasOwn(cafeViews,slug)||Object.hasOwn(cinemaViews,slug)||Object.hasOwn(fireViews,slug)||Object.hasOwn(schoolViews,slug)||Object.hasOwn(commerceViews,slug)||Object.hasOwn(civicViews,slug)||Object.hasOwn(yanivViews,slug)||Object.hasOwn(skylineViews,slug)||Object.hasOwn(districtsViews,slug)||Object.hasOwn(mosaicsViews,slug)||Object.hasOwn(civicSchoolsViews,slug)||/^(hotelplatz|kolonnade|zentrum|busbahnhof|stadion|ortseinfahrt|evakuierung|wachschicht)$/.test(slug)
 return town?[true,2]:[false,0]
}
// Startup and the eventual arrival must prepare the same date, including
// April 26/27 links whose names do not contain a year.
function arrivalEra(slug){
 const view=slug.replace(/-2019$/,'')
 return slug.endsWith('-2019')||view==='schutzhuelle'?2:(view==='unfallnacht'||view==='ruine'||view==='notaufnahme'||view==='evakuierung'||view==='wachschicht'||view==='krisenstab'||slug==='leitwarte-1986'||slug==='barboter-1986'||slug==='maschinenhalle-1986'||slug==='autowerkstatt-1986'||slug==='filterstation-1986'||slug==='messraum-1986'||slug==='verteiler-1986'||slug==='geblaesehalle-1986'||slug==='leitwarte3-1986'||slug==='saor-1986'||slug==='kranantrieb-1986'||slug==='schaltwarte-1986'||slug==='deaerator-1986'||slug==='armaturen-1986'||slug==='blockdosimetrie-1986'||slug==='wartungshalle-1986'||slug==='zuluft-1986'||slug==='motorensaal-1986'||slug==='filterhalle-1986'||slug==='kanalpruefung-1986'||slug==='antriebssaal-1986'||slug==='drainage-1986'||slug==='mechanik-1986'||slug==='filtergang-1986'||slug==='luftkanaele-1986'||slug==='elektrowerkstatt-1986'||slug==='telemetrie-1986'||slug==='zuluft43-1986'||slug==='speisewassermess-1986'||slug==='dekonwerkstatt-1986'||slug==='sanitaerschleuse-1986'||slug==='messraum-sued-1986'||slug==='kranwerkstatt-1986'||slug==='zuluft-sued-1986'||slug==='abluft55-1986'||slug==='pumpenschicht-1986'||slug==='armaturenwerkstatt-1986'||slug==='entgaserwarte-1986'||slug==='filter50-1986'||slug==='elektro43-1986'||slug==='antrieb50-1986'||slug==='barbotermess-1986'||slug==='abluft0-1986'||slug==='pumpen6-1986'||slug==='dachmess-1986'||slug==='kabelraum-1986'||slug==='tankkammer-1986'||slug==='schlotgalerie-1986'||view==='roter-wald')?1:0
}
async function start(){
 if(handheld){
   document.documentElement.classList.add('handheld')
   $('#enter span').textContent='Erkunden'
   for(const button of document.querySelectorAll('#buttons .quick'))button.hidden=false
 }
 const panel=$('#optics'),{look,toggleCamera}=setupOptics(panel)
 // Weights follow the measured share of each step in the start time.
 const progress=createProgress((share,label)=>{
  const percent=Math.floor(share*100)
  loading.style.setProperty('--done',share);loading.setAttribute('aria-valuenow',percent)
  $('#percent').textContent=percent+' %';$('#step').textContent=label
 })
 let prepared=null
 function town(n){
   const ready=prepared
   prepared=null
   return ready?.era===n?ready.world:buildCity(n)
 }
 progress.plan({files:45,shaders:14,models:16,setup:6,world:9,area:8,frame:2})
 progress.say('Vegetation und Geometrie')
 await progress.breathe()
 const renderer=await createRenderer(canvas,progress,look,openingArea(),async()=>{
  if(!openingArea()[0])return
  progress.say('Prypjat entsteht');await progress.breathe()
  const slug=location.hash.slice(1),era=arrivalEra(slug),work=cityInParts(era)
  for(let n=1;;n++){const {done,value}=work.next();if(done){prepared={era,world:value};break}progress.set('world',n*.12);await progress.breathe()}
  if(era!==2&&slug!=='evakuierung')inhabitants()
  progress.set('world',.8)
 })
 if(failure.open)return
 progress.set('setup',1);progress.say('Gebäude und Gelände');await progress.breathe()
 const instruments=$('#instruments'),destination=$('#destination')
 function markGoal(goal){
   player.waypoint=goal&&{x:goal.x,z:goal.z,name:goal.name}
   map.hidden=true
   if(goal)mini.hidden=false
   note(goal?'Ziel · '+goal.name:'Ziel gelöscht')
 }
 function showGoal(){
   const goal=player.city&&player.waypoint
   if(goal){
     const distance=Math.hypot(player.x-goal.x,player.z-goal.z)
     if(distance<8){
       player.waypoint=null
       note('Ziel erreicht · '+goal.name)
     }else if(map.hidden&&guide.hidden&&panel.hidden&&!mini.hidden){
       const label=Math.round(distance)+' m · '+goal.name
       if(destination.textContent!==label)destination.textContent=label
       if(destination.hidden)destination.hidden=false
       return
     }
   }
   if(!destination.hidden)destination.hidden=true
 }
 let lastReading=-Infinity
 function showFlight(now){
   const visible=!!player.fly&&map.hidden&&guide.hidden&&panel.hidden
   if(touch)touch.flying=!!player.fly
   if(instruments.hidden===visible)instruments.hidden=!visible
   if(!visible||now-lastReading<100)return
   lastReading=now
   const heading=(Math.round(player.yaw*180/Math.PI)%360+360)%360
   const speed=Math.hypot(player.vx,player.vy,player.vz)
   const floor=indoors()?storey(home(),player.floor)+' · ':''
   const reading=floor+flightModes[player.speedMode??1]+' · '+String(heading).padStart(3,'0')+'° · '+speed.toFixed(1).replace('.',',')+' m/s'
   if(instruments.textContent!==reading)instruments.textContent=reading
 }
 instruments.onclick=()=>{
   player.speedMode=((player.speedMode??1)+1)%flightModes.length
   lastReading=-Infinity
 }
 const map=$('#plan'),mini=$('#mini'),updateMini=createMinimap($('#radar'))
 const sound=new Soundscape(),keys=new Set(),aim=steadyAim()
 let turned=0
 let weatherMode=0,rainfall=0,weatherAt=0
 const weatherNames=['Trocken','Regen','Wechselnd']
 const weatherButtons=panel.querySelectorAll('[data-weather]')
 function weather(i){
   weatherMode=i;weatherAt=elapsed
   weatherButtons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
   note('Außenwetter · '+weatherNames[i])
 }
 weatherButtons.forEach((b,i)=>b.onclick=()=>weather(i))
 $('#resetLook').addEventListener('click',()=>weather(0))
 let tv=null,zoom=1
 let shiftAt,shiftIn,duty,plots,day=true,player=spawn(),era=0,barriers,torch=false,lastLocation='',statusTimer,noticeTimer,last=0,elapsed=0
 // Keep the requested end positions only for scenes where a door was used.
 const rememberedDoors=new Map(),movingDoors=new Set()
 let open=[],target=[],activeDoors=[],lights,previous='',gate=null
 const indoors=()=>player.house!=null
 const home=()=>blocks[player.house]
 const scene=()=>indoors()?'house'+player.house+'-'+player.floor:player.city?'city':player.site?'yard':player.plan!=null?'floor'+player.plan:'route'
 const restingLeaves=()=>{
  const list=indoors()?study(home(),player.floor).doors:player.plan!=null?levels[player.plan].openings:player.site?[]:doors
  open=rememberedDoors.get(scene())?.slice()||list.map(d=>d.free?1:0)
  return activeLeaves()
 }
 const activeLeaves=(n=era)=>indoors()?homeLeaves(study(home(),player.floor),open,n):player.site?{sets:{}}:player.plan!=null?leaves(levels[player.plan],open,n):doorLeaves(open,n)
 const onTerrace=()=>indoors()&&home().id===hotel.id&&player.floor===7
 const openAir=()=>!!player.site||onTerrace()
 function viewpoint(){
   if(player.seated){
     const {x,y,z}=player.seated,{pitch,yaw}=player
     return [[x,y,z],[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],0]
   }
   if(!onTerrace())return camera(player,look.bodycam,look.motion)
   const [x,z]=fromHotel(player.x,player.z)
   return camera({...player,x,z,y:player.y+7*hotel.h,yaw:player.yaw-hotel.a},look.bodycam,look.motion)
 }
 function stage(n){
   // Reuse the full outdoor city buffers on the terrace. Walk tests and
   // the floor plan stay in hotel coordinates, only the camera changes.
   if(onTerrace()){
     const city=renderer.world(()=>town(n),n===2)
     return {...city,barriers:buildHome(player.house,player.floor,n).barriers}
   }
   return renderer.world(()=>indoors()?buildHome(player.house,player.floor,n):player.city?town(n):player.site?buildSite(n):player.plan!=null?buildBlock(player.plan,n):buildWorld(n),player.city&&!indoors()?n===2:null,scene()+'/'+n)
 }
 const zone=()=>onTerrace()?2:indoors()?3:player.plan!=null?1:player.city?2:0
 const dialog=$('#compare'),archive=$('#archive'),chaptersDialog=$('#chapters')
 const hints=createHints(text=>note(text))
 const showRecord=fieldbook(archive,id=>{
   const at=id==='fensterfront'?2:id==='notaufnahme'?1:era,slug=id+(at===2?'-2019':'')
   arrival(slug)
   if(era!==at)change(at)
   if(id==='notaufnahme'){day=false;dateline()}
   try{history.replaceState(null,'','#'+slug)}catch{}
 })
 const showChapters=chapterMenu(chaptersDialog,chapter=>{
   arrival(chapter.slug)
   if(chapter.era!==era)change(chapter.era)
   day=chapter.day;dateline()
   try{history.replaceState(null,'',chapter.slug?'#'+chapter.slug:'#galerie')}catch{}
 },compare)
 function openChapters(){
   if(chaptersDialog.open)return chaptersDialog.close()
   panel.hidden=guide.hidden=map.hidden=true
   if(playing())leave()
   keys.clear()
   const slug=location.hash.slice(1)
   const active=chapters.find(c=>c.slug===slug||(!slug&&c.id==='galerie'))?.id||''
   showChapters(active)
 }
 $('#openChapters').onclick=openChapters
 function notes(){
   if(archive.open)return archive.close()
   panel.hidden=guide.hidden=map.hidden=true
   if(playing())leave()
   keys.clear()
   if(!indoors()&&!player.city){
     const inControl=!player.site&&player.plan==null&&Math.abs(player.y-controlY)<2.5
     const nearTurbines=player.site&&player.z>48&&player.z<115&&player.x>-120&&player.x<640
     return showRecord(inControl||nearTurbines?9:8)
   }
   const [u,v]=toPalace(player.x,player.z)
   showRecord(indoors()?recordAt(player,barriers.plan):player.city&&inPark(player.x,player.z)?6:player.city&&inHospitalYard(player.x,player.z)?7:player.city&&inCafeArea(player.x,player.z)?4:player.city&&inCinemaArea(player.x,player.z)?10:player.city&&(inFireArea(player.x,player.z)||inSchoolArea(player.x,player.z))?11:player.city&&(inCommerceArea(player.x,player.z)||inMosaicsArea(player.x,player.z))?12:player.city&&inCivicArea(player.x,player.z)?13:player.city&&(inYanivArea(player.x,player.z)||inBoathouseArea(player.x,player.z))?14:player.city&&(inDistrictsArea(player.x,player.z)||inCivicSchoolsArea(player.x,player.z)||inSchoolsIndustryArea(player.x,player.z))?15:player.city&&u> -32&&u<46&&v>24&&v<100?3:player.city&&Math.hypot(player.x-hotel.x,player.z-hotel.z)<130?5:0)
 }
 $('#openNotes').onclick=notes
 function photograph(left,right){
   // Freeze the actual viewpoint, including the height on stairs. Rebuild
   // only render data. Walk state, lamp switch, open doors and audio stay live.
   const [eye,dir,roll=0]=viewpoint()
   try{
     for(const [n,picture] of [[0,left],[2,right]]){
       const data=stage(n)
       const lamps=tv&&n===0?Object.assign([],data.barriers.lamps,{screen:[...tv.position,1]}):data.barriers.lamps
       renderer.doors(activeLeaves(n),true)
       renderer.resetExposure()
       for(let j=0;j<4;j++)renderer.render(eye,dir,n,torch,elapsed,1/60,look.bodycam,roll,openAir(),true,zone(),lamps,rainfall,zoom)
       picture.width=canvas.width;picture.height=canvas.height
       picture.getContext('2d').drawImage(canvas,0,0)
     }
   }finally{
     stage(era)
     renderer.doors(activeLeaves(),true)
   }
 }
 const comparison=createComparison(dialog,(left,right)=>{
   if(failure.open)return comparison.close()
   try{renderer.aside(()=>photograph(left,right))}
   finally{renderer.resetExposure()}
 },item=>{
   arrival(item.slug)
   try{history.replaceState(null,'','#'+item.slug)}catch{}
   note(item.name+' · X für den Zeitvergleich')
 })
 function compare(){
   if(dialog.open)return comparison.close()
   panel.hidden=guide.hidden=map.hidden=true
   if(playing())leave()
   keys.clear()
   comparison.open(player,locationName(player,era))
 }
 $('#openCompare').onclick=compare
 const NEAR=2.6
 /** Open the way into the next area. Both sides are photographed first, so each
  * is visible through the doorway from the other. */
 function openPassage(action){
  const pair=passageFor(action,player,action==='house'?nearbyHouse(player):indoors()?home():null,era)
  if(!pair)return false
  closePassage()
  const here=player,before=previous,state=[open,target,activeDoors,lights,barriers,plots]
  const centre=d=>{const [x,z]=place(d,0,-.06);return [x,d.y+1.55,z]}
  const picture=(slot,d,world)=>renderer.capture(slot,centre(d),d,[era,false,elapsed,1/60,false,0,openAir(),day,zone(),world.barriers.lamps,rainfall,1])
  renderer.aside(()=>{
   try{
    picture(0,pair.from,{barriers})
    player={...here,...pair.to.area,gate:null}
    const world=stage(era)
    renderer.doors(restingLeaves(),true)
    picture(1,pair.to,world)
   }finally{
    player=here;previous=before;[open,target,activeDoors,lights,barriers,plots]=state
    stage(era);renderer.doors(activeLeaves(),true)
   }
  })
  gate={...pair,action,amount:0,goal:1,shown:-1,here:0,scenes:[scene(),null],centres:[centre(pair.from),centre(pair.to)]}
  player.gate=null
  sound.door([pair.from.x,1.36,pair.from.z])
  moveLeaves()
  return true
 }
 function moveLeaves(){
  // Side 0 is where the door was opened. Its leaves swing towards side 1.
  const d=gate.here?gate.to:gate.from,o=gate.here?gate.from:gate.to
  if(gate.shown===gate.amount+gate.here*2)return
  gate.shown=gate.amount+gate.here*2
  renderer.passage({side:d,view:1-gate.here,depth:DEPTH,...transferMatrix({from:d,to:o}),box:o.box,centre:gate.centres[1-gate.here]},doorway(d,gate.paint,gate.amount,!gate.here))
 }
 function closePassage(){
  if(!gate)return
  gate=null;player.gate=null;renderer.passage(null)
 }
 /** Advance the open door and carry the visitor over inside the reveal. */
 function followPassage(dt){
  if(!gate)return
  if(gate.scenes[gate.here]!==scene())return closePassage()
  const d=gate.here?gate.to:gate.from,[u,v]=local(d,player.x,player.z)
  if(Math.hypot(u,v)>5)gate.goal=0
  gate.amount=clamp(gate.amount+Math.sign(gate.goal-gate.amount)*Math.min(dt*1.25,Math.abs(gate.goal-gate.amount)),0,1)
  if(!gate.goal&&gate.amount<=0)return closePassage()
  moveLeaves()
  player.gate=gate.amount>.55?d:null
  if(!player.gate||v>-DEPTH/2||Math.abs(u)>d.w/2)return
  const pair=gate.here?{from:gate.to,to:gate.from}:{from:gate.from,to:gate.to}
  const {gate:_,...rest}=player
  player={...rest,...pair.to.area,...carry(pair,player),flight:0}
  const held=player.y
  gate.here=1-gate.here;gate.scenes[gate.here]=scene();player.gate=pair.to
  change(era,false);player.y=held
  moveLeaves()
 }
 const atPassage=()=>{
  if(!gate)return false
  const [u,v]=local(gate.here?gate.to:gate.from,player.x,player.z)
  return Math.hypot(u,v)<NEAR
 }
 function interaction(){
   if(player.fly)return ''
   if(atPassage())return gate.goal?'closeGate':'openGate'
   if(indoors()){
     const set=receiverInView(player,barriers.receivers)
     if(set)return era===2?'deadTV':tv===set?'tvOff':'tvOn'
     if(home().id===palace.id&&player.floor===0&&player.x< -4.1&&player.z>29.46)return 'program'
     if(home().id===hotel.id){
       if(!player.floor&&Math.abs(player.x+10.78)<3.37&&player.z< -1.68&&player.z> -4.16&&Math.cos(player.yaw)>.46)return 'reception'
       if(player.floor>0&&player.floor<6&&Math.abs(player.x+15.99)<2.47&&player.z<-.33&&player.z> -1.79&&Math.cos(player.yaw)>.54)return 'hotelLift'
     }
     if(home().id===783440881&&!player.floor&&Math.abs(player.x)<1.6&&player.z<-1.1&&Math.cos(player.yaw)>.25)return 'toHospitalMain'
     if(home().id===776890387&&!player.floor&&Math.abs(player.x-.65)<1.6&&player.z<-4.2&&Math.cos(player.yaw)>.25)return 'toHospitalReception'
     if((home().id===783440881&&!player.floor&&Math.hypot(player.x-3.55,player.z+1.25)<2.4)||(home().id===776890387&&!player.floor&&Math.hypot(player.x-34.9,player.z+3.8)<2.4))return 'hospitalHistory'
     const action=homeAction(player)
     if(action)return action
     if(home().kind==='pool'&&!player.floor){
       const c=barriers.plan.rooms.find(r=>r.k==='pool')
       const atClock=Math.hypot(player.x-c.l,player.z-c.z-c.d*.202)<2.4&&Math.sin(player.yaw)<-.4
       const atTower=Math.hypot(player.x-c.x-14,player.z-c.z)<2.28&&
         (c.x+13.5-player.x)*Math.sin(player.yaw)-(c.z-player.z)*Math.cos(player.yaw)>.23
       if(atClock||atTower)return 'poolHistory'
     }
     return ''
   }
   if(player.plan!=null){
     if(player.plan===9&&player.x>-19.65&&player.x< -18&&Math.abs(player.z+3.55)<1.48&&Math.sin(player.yaw)>.2)return 'toHall'
     const c=roomAt(player)
     return c?.kind==='l'&&player.z<c.z+1?'archive':''
   }
   if(!player.site&&Math.abs(player.x+3.55)<1.34&&player.z>19.39&&player.z<21.5&&Math.abs(player.y)<.1)return 'toPlans'
   if(!player.site&&player.plan==null&&Math.abs(player.y-controlY)<1.5&&player.x>10&&player.x<16.5&&Math.abs(player.z-38)<4.5&&Math.sin(player.yaw)>.35)return 'controlHistory'
   if(!player.site&&player.plan==null&&player.y>5.9&&player.z>13.1&&player.z<14.3&&Math.abs(player.x)<4.5&&Math.cos(player.yaw)>.4)return 'hallHistory'
   if(player.seated)return 'stand'
   const seat=seatAt(player)
   if(seat)return seat.kind
   if(player.city&&nearbyHouse(player))return 'house'
   if(player.city)return Math.hypot(player.x-1433,player.z-1969)<39?'works':''
   if(player.site&&Math.hypot(player.x+239,player.z-3)<10)return 'town'
   const tr=transfer(player)
   if(tr)return tr
   if(player.site&&!player.city&&player.y>11&&player.x>36&&player.x<78&&player.z>89&&player.z<96)return 'turbineHistory'
   return ''
 }
 let touch=null
 const playing=()=>document.pointerLockElement===canvas||!!touch?.active
 function leave(){
  if(touch?.active){touch.active=false;keys.clear();hud.classList.remove('playing')}
  else document.exitPointerLock()
 }
 function status(){
   hud.classList.add('status')
   clearTimeout(statusTimer);statusTimer=setTimeout(()=>hud.classList.remove('status'),3000)
 }
 function note(text){
  const el=$('#notice')
  el.textContent=text;el.classList.add('show')
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),1800)
 }
 /** In the town the day view of the accident era is the day of the evacuation (except the 26 Apr crisis meeting). */
 const crisisRoom=()=>indoors()&&home().id===84141252&&player.floor===2
 const parting=()=>era===1&&day&&(indoors()||player.city)&&!crisisRoom()
 function quickSettings(){
   if(!handheld)return
   $('#touchSound').setAttribute('aria-pressed',String(!sound.muted))
   $('#touchZoom').setAttribute('aria-pressed',String(zoom>1))
   const night=$('#touchNight')
   night.disabled=!player.site&&!indoors()
   night.setAttribute('aria-pressed',String(!night.disabled&&!day))
 }
 let column=null
 function dateline(){
  // Update collisions immediately, before the next movement or landing test.
  const leaving=!!(openAir()&&(player.city||onTerrace())&&era===1&&day)
  column=setEvacuation(leaving)
  renderer.evacuate(leaving)
  quickSettings()
  $('#date').textContent=parting()?'27. APR 1986':dates[era][0]
  $('#state').textContent=parting()?'Tag der Evakuierung':crisisRoom()&&era===1?'Krisenstab · Stadtverwaltung':era===2&&(indoors()||player.city)?'Prypjat · 33 Jahre später':dates[era][1]
 }
 function change(n,resetLight=true){
  if(n!==era)closePassage()
  era=n
  if(resetLight)day=era!==1
  const world=stage(n)
  if(scene()!==previous){
    movingDoors.clear()
    previous=scene()
    activeDoors=indoors()?study(home(),player.floor).doors:player.plan!=null?levels[player.plan].openings:player.site?[]:doors
    open=rememberedDoors.get(previous)?.slice()||activeDoors.map(d=>d.free?1:0);target=open.slice()
  }
  $('#credit').hidden=!player.city&&!indoors()
  $('#openLevels').innerHTML=player.city||indoors()?'<kbd>U</kbd>Gebäude':'<kbd>P</kbd>Rundgang'
  tv=null;sound.television(null)
  lights=world.barriers.lamps
  if(lights?.screen)lights.screen=null
  plots=world.plots
  barriers=world.barriers
  renderer.doors(activeLeaves(),true)
  if(!player.fly)player.y=height(player,era)
  sound.switch(era,openAir(),onTerrace()?'city':scene())
  lastLocation=''
  dateline()
  status()
 }
 function jump(i){
   const p=stops[i]
   travel(p.inside?{}:{site:true,x:p.x,z:p.z,yaw:Math.atan2(p.tx-p.x,p.z-p.tz),pitch:p.pitch})
 }
 function travel(dest,title){
   closePassage()
   zoom=1
   const prevSite=scene()
   player={...spawn(),...dest}
   if(prevSite!==scene())change(era,false)
   else player.y=height(player,era)
   releaseControls();quickSettings();map.hidden=guide.hidden=true
   if(title)note(title)
   status()
 }
 function directory(ride=false){
  panel.hidden=true
  if(!map.hidden&&map.querySelector('.sections')){map.hidden=true;return}
  guide.hidden=true;releaseControls()
  if(playing())leave()
  drawLevels(map,player,ride,(dest,title)=>{
    if(ride){sound.burst(210,.67,.42);sound.burst(1200,.17,.14,.48)}
    travel(dest,title)
  },()=>showAtlas('yard'))
  navigation(map,'route',showAtlas)
  map.hidden=false
 }
 function showAtlas(page,index,ride=false){
  panel.hidden=guide.hidden=true;releaseControls()
  if(playing())leave()
  if(page!=='homes')map.hidden=true
  if(page==='route')return directory()
  if(page==='homes'){
    showHomes(map,player,travel,(b,f)=>showAtlas('homes',{b,f}),index,markGoal)
  }else if(page==='city')drawCity(map,player,era,travel,b=>showAtlas('homes',{b,f:0}),markGoal,day)
  else if(page==='block'){
    drawBlock(map,player,era,travel,(i,r)=>showAtlas('block',i,r),index??player.plan??9,ride)
  }else{
    drawPlan(map,player,sitePlots,era,jump,()=>directory())
  }
  navigation(map,page==='homes'?'city':page,showAtlas)
  if(page==='homes')map.dataset.mode='homes'
  map.hidden=false
  map.scrollTop=0
 }
 function plan(){
   if(!map.hidden){map.hidden=true;return}
   showAtlas(indoors()?'homes':player.city?'city':player.plan!=null?'block':'yard')
 }
 // Share a viewpoint without overriding camera preferences or acquiring the mouse.
 function arrival(slug=location.hash.slice(1)){
  closePassage();releaseControls()
  if(dialog.open)comparison.close()
  if(archive.open)archive.close()
  if(chaptersDialog.open)chaptersDialog.close()
  const landmark={zentrum:0,busbahnhof:10,stadion:5,ortseinfahrt:17}
  const view=slug==='autowerkstatt-1986'?'autowerkstatt':slug.replace(/-2019$/,'')
  zoom=view==='hotelplatz'?1.8:view==='kulturpalast'?1.59:1
  const dest=Object.hasOwn(parkViews,view)?parkViews[view]:Object.hasOwn(outsideViews,view)?outsideViews[view]:Object.hasOwn(hospitalViews,view)?hospitalViews[view]:Object.hasOwn(cafeViews,view)?cafeViews[view]:Object.hasOwn(cinemaViews,view)?cinemaViews[view]:Object.hasOwn(fireViews,view)?fireViews[view]:Object.hasOwn(schoolViews,view)?schoolViews[view]:Object.hasOwn(commerceViews,view)?commerceViews[view]:Object.hasOwn(civicViews,view)?civicViews[view]:Object.hasOwn(yanivViews,view)?yanivViews[view]:Object.hasOwn(skylineViews,view)?skylineViews[view]:Object.hasOwn(districtsViews,view)?districtsViews[view]:Object.hasOwn(mosaicsViews,view)?mosaicsViews[view]:Object.hasOwn(civicSchoolsViews,view)?civicSchoolsViews[view]:view==='wachschicht'?fireViews.feuerwache:view==='hotelplatz'?postcard(-.73,87.47,.004,.125):view==='kolonnade'?postcard(-10,68,.187,.082):
    Object.hasOwn(landmark,view)?places[landmark[view]]:view==='evakuierung'?places[0]:null
  player=spawn()
  const room=homes[view]
  if(Array.isArray(room)){
    const b=named(featured[room[0]])
    const list=study(b,room[1]).rooms.filter(c=>c.k===room[2])
    const c=view==='hotelzimmer'?list.find(q=>q.guest===14):view==='werkhalle'?list.find(q=>q.w>30)||list[0]:view==='zivilschutz'?study(b,0).rooms[27]:view==='physikraum'?study(b,0).rooms[28]:view==='labor'?study(b,0).rooms[16]:view==='gesundheitsamt'||view==='infektion'||view==='miliz'?study(b,0).rooms[11]:view==='wohnheimkueche'?study(b,0).rooms[25]:view==='wohnheim'?study(b,0).rooms[27]:view==='schulbibliothek'?study(b,0).rooms[9]:view==='werkunterricht'?study(b,0).rooms[3]:view==='biologieraum'?study(b,0).rooms[6]:view==='spezialisten'?study(b,0).rooms[3]:view==='hochhaus'?study(b,15).rooms[2]:view==='aufzugshalle'?study(b,0).rooms[0]:view==='trainingshalle'?study(b,0).rooms[0]:view==='sprecherkabine'?study(b,1).rooms[0]:view==='zahnklinik'?study(b,0).rooms[8]:view==='physiotherapie'?study(b,0).rooms[6]:view==='kunstschule'?study(b,0).rooms[1]:view==='gaestehaus'?study(b,0).rooms[6]:view==='sparkasse'?study(b,0).rooms[1]:view==='rohrkombinat'?study(b,0).rooms[0]:view==='uferwohnheim'?study(b,0).rooms[6]:view==='sputnik'?study(b,0).rooms[1]:view==='diagnostik'?study(b,0).rooms[9]:view==='volksgericht'?study(b,0).rooms[2]:view==='bauleitung'?study(b,0).rooms[5]:view==='chemieraum'||view==='verkaufshalle'?list[1]:room[2]==='flat'?list[1]:list[0]
    Object.assign(player,homeSpawn(b,room[1],c))
    if(c?.k==='pool'&&slug.startsWith('sprungturm'))Object.assign(player,{x:c.r-1.37,z:c.z-4.88,yaw:-1.84,pitch:-.09})
    if(c?.k==='pool'&&slug.startsWith('fensterfront'))Object.assign(player,{x:c.l+1.57,z:c.z+3.45,yaw:1.313,pitch:-.084})
    if(view==='dachterrasse')Object.assign(player,{x:22.43,z:c.b-.443,yaw:-2.601,pitch:-.226})
    if(view==='hotelzimmer')Object.assign(player,{x:c.x-.32,z:c.t+.61,yaw:2.994,pitch:-.152})
    if(view==='restaurant')Object.assign(player,{x:c.x,z:c.b-1.24,yaw:-.07,pitch:-.097})
    if(view==='hotelflur')Object.assign(player,{x:c.l+1.35,z:c.z+1.14,yaw:1.486,pitch:-.019})
    if(view==='cafe')Object.assign(player,{x:c.x,z:c.b-.91,yaw:-.581,pitch:-.097})
    if(view==='krisenstab')Object.assign(player,{x:c.r-1.5,z:c.z,yaw:-Math.PI/2,pitch:-.12})
    if(view==='werkhalle')Object.assign(player,{x:c.x-2.0,z:c.z,yaw:Math.PI*.3,pitch:-.06})
    if(view==='kindergarten')Object.assign(player,{x:c.l+1.15,z:c.z-.35,yaw:1.48,pitch:-.16})
    if(view==='entbindung')Object.assign(player,{x:c.x,z:c.t>=0?c.t+.95:c.b-.95,yaw:c.t>=0?Math.PI:0,pitch:-.22})
    if(view==='zivilschutz')Object.assign(player,{x:c.x+1.8,z:c.z+1.6,yaw:-2.35,pitch:-.22})
    if(view==='labor')Object.assign(player,{x:c.l+2.1,z:c.z,yaw:Math.PI/2,pitch:-.08})
    if(view==='radugahalle')Object.assign(player,{x:c.x-2.5,z:c.z-6.5,yaw:.48,pitch:.04})
    if(view==='buchhandlung')Object.assign(player,{x:c.x-1.2,z:c.z+3.2,yaw:.42,pitch:-.08})
    if(view==='baeckerei')Object.assign(player,{x:c.x+2.4,z:c.z-2.2,yaw:-1.95,pitch:-.1})
    if(view==='kinderwelthalle')Object.assign(player,{x:c.x,z:c.z-2.0,yaw:-.55,pitch:-.12})
    if(view==='gesundheitsamt')Object.assign(player,{x:0,z:-2.75,yaw:0,pitch:-.12})
    if(view==='infektion')Object.assign(player,{x:-2.35,z:-4.1,yaw:-.18,pitch:-.09})
    if(view==='wohnheimkueche')Object.assign(player,{x:-1.95,z:-2.7,yaw:-.45,pitch:-.12})
    if(view==='wohnheim')Object.assign(player,{x:2.12,z:-2.75,yaw:-.12,pitch:-.1})
    if(view==='miliz')Object.assign(player,{x:-3.3,z:20.6,yaw:-.45,pitch:-.09})
    if(view==='moebelhaus')Object.assign(player,{x:-1.5,z:7.2,yaw:-2.35,pitch:-.11})
    if(view==='schulbibliothek')Object.assign(player,{x:-11.83,z:-3.0,yaw:-.35,pitch:-.12})
    if(view==='werkunterricht')Object.assign(player,{x:-17.96,z:14.6,yaw:.12,pitch:-.1})
    if(view==='biologieraum')Object.assign(player,{x:-12.99,z:-3.8,yaw:-.42,pitch:-.09})
    if(view==='speisekombinat')Object.assign(player,{x:10.5,z:2.5,yaw:1.25,pitch:-.09})
    if(view==='autowerkstatt')Object.assign(player,{x:-2.0,z:8.5,yaw:0,pitch:-.05})
    if(view==='spezialisten')Object.assign(player,{x:2.37,z:2.25,yaw:-.18,pitch:-.08})
    if(view==='hochhaus')Object.assign(player,{x:-10.65,z:-4.1,yaw:1.95,pitch:-.08})
    if(view==='aufzugshalle')Object.assign(player,{x:3.6,z:.4,yaw:1.25,pitch:-.04})
    if(view==='grossgewaechshaus')Object.assign(player,{x:0,z:0,yaw:.7,pitch:-.06})
    if(view==='garagen')Object.assign(player,{x:-47.5,z:-47.6,yaw:0,pitch:-.08})
    if(view==='trainingshalle')Object.assign(player,{x:-33.0,z:4.2,yaw:1.33,pitch:-.07})
    if(view==='sprecherkabine')Object.assign(player,{x:-1.5,z:5.8,yaw:1.98,pitch:-.09})
    if(view==='elektrowaren')Object.assign(player,{x:-2.0,z:15.8,yaw:1.23,pitch:-.07})
    if(view==='zahnklinik')Object.assign(player,{x:-21.07,z:5.65,yaw:Math.PI,pitch:-.1})
    if(view==='milchbar')Object.assign(player,{x:-1.2,z:-3.4,yaw:2.82,pitch:-.08})
    if(view==='brotfabrik')Object.assign(player,{x:7.2,z:17.6,yaw:.62,pitch:-.07})
    if(view==='dienstleistung')Object.assign(player,{x:2.8,z:10.6,yaw:.63,pitch:-.06})
    if(view==='physiotherapie')Object.assign(player,{x:-20.25,z:5.95,yaw:Math.PI,pitch:-.1})
    if(view==='berjoska')Object.assign(player,{x:-1.8,z:-3.2,yaw:3.05,pitch:-.09})
    if(view==='waescherei')Object.assign(player,{x:1.2,z:11.6,yaw:.72,pitch:-.07})
    if(view==='okean')Object.assign(player,{x:-7.35,z:9.2,yaw:-.03,pitch:-.09})
    if(view==='haushaltswaren')Object.assign(player,{x:-.6,z:-3.4,yaw:3.06,pitch:-.09})
    if(view==='blumenladen')Object.assign(player,{x:-.3,z:-3.1,yaw:3.1,pitch:-.1})
    if(view==='jugendcafe')Object.assign(player,{x:-5.8,z:-7.4,yaw:2.51,pitch:-.08})
    if(view==='sportcafe')Object.assign(player,{x:-2.2,z:-6.6,yaw:3.48,pitch:-.09})
    if(view==='zentrallager')Object.assign(player,{x:-9.8,z:-7.2,yaw:1.18,pitch:-.06})
    if(view==='sportwaren')Object.assign(player,{x:-5.8,z:-6.8,yaw:2.39,pitch:-.07})
    if(view==='kunstschule')Object.assign(player,{x:-1.6,z:-2.9,yaw:-.78,pitch:-.09})
    if(view==='platzrestaurant')Object.assign(player,{x:-9.5,z:-2.0,yaw:2.05,pitch:-.08})
    if(view==='textilhaus')Object.assign(player,{x:-2.8,z:-6.8,yaw:2.85,pitch:-.08})
    if(view==='druckerei')Object.assign(player,{x:-.4,z:3.2,yaw:.65,pitch:-.08})
    if(view==='sanitaetslager')Object.assign(player,{x:-16.8,z:-10.8,yaw:Math.PI,pitch:-.07})
    if(view==='umspannwerk')Object.assign(player,{x:-7.2,z:.2,yaw:1.68,pitch:-.06})
    if(view==='konditorei')Object.assign(player,{x:-2.7,z:4.6,yaw:.42,pitch:-.08})
    if(view==='melodija')Object.assign(player,{x:-3.0,z:10.2,yaw:.28,pitch:-.08})
    if(view==='baustofflager')Object.assign(player,{x:-3.0,z:-4.2,yaw:2.35,pitch:-.06})
    if(view==='stadtarchiv')Object.assign(player,{x:0,z:7.6,yaw:.18,pitch:-.07})
    if(view==='schuhhaus')Object.assign(player,{x:-7.6,z:.74,yaw:1.62,pitch:-.07})
    if(view==='juwelier')Object.assign(player,{x:0,z:-4.4,yaw:3.08,pitch:-.08})
    if(view==='gaestehaus')Object.assign(player,{x:0,z:3.0,yaw:Math.PI,pitch:-.08})
    if(view==='lokwerkstatt')Object.assign(player,{x:-3.0,z:-3.4,yaw:2.45,pitch:-.06})
    if(view==='betonwerk')Object.assign(player,{x:-3.0,z:-4.0,yaw:2.35,pitch:-.06})
    if(view==='wasserrettung')Object.assign(player,{x:-2.6,z:5.8,yaw:-.42,pitch:-.07})
    if(view==='schreibwaren')Object.assign(player,{x:2.1,z:-6.8,yaw:2.85,pitch:-.08})
    if(view==='kesselhaus')Object.assign(player,{x:-3.0,z:-5.4,yaw:3.85,pitch:-.05})
    if(view==='kuehlhaus')Object.assign(player,{x:-2.7,z:6.2,yaw:-.22,pitch:-.06})
    if(view==='blutspende')Object.assign(player,{x:0,z:-1.25,yaw:Math.PI,pitch:-.12})
    if(view==='lebensmittelbasis')Object.assign(player,{x:-3.0,z:-7.2,yaw:3.32,pitch:-.06})
    if(view==='reinigung')Object.assign(player,{x:0,z:3.2,yaw:.25,pitch:-.06})
    if(view==='reparaturhof')Object.assign(player,{x:-3.0,z:3.6,yaw:-.45,pitch:-.07})
    if(view==='wasserwerk')Object.assign(player,{x:-2.3,z:3.8,yaw:-.18,pitch:-.06})
    if(view==='stadtbibliothek')Object.assign(player,{x:-.4,z:-5.6,yaw:3.25,pitch:-.07})
    if(view==='rosenhaus')Object.assign(player,{x:0,z:-4.8,yaw:3.08,pitch:-.07})
    if(view==='ruderhalle')Object.assign(player,{x:0,z:1.8,yaw:.35,pitch:-.06})
    if(view==='trafostation')Object.assign(player,{x:-3.2,z:0,yaw:1.45,pitch:-.05})
    if(view==='passage')Object.assign(player,{x:10.8,z:-1.8,yaw:-1.78,pitch:-.07})
    if(view==='palmenhaus')Object.assign(player,{x:0,z:3.8,yaw:.18,pitch:-.07})
    if(view==='sparkasse')Object.assign(player,{x:1.6,z:0,yaw:1.57,pitch:-.08})
    if(view==='stahlbau')Object.assign(player,{x:-3.0,z:-7.8,yaw:2.45,pitch:-.06})
    if(view==='elektronikwerk')Object.assign(player,{x:-3.0,z:-7.2,yaw:2.42,pitch:-.06})
    if(view==='rohrkombinat')Object.assign(player,{x:-3.0,z:2.2,yaw:1.12,pitch:-.06})
    if(view==='uferwohnheim')Object.assign(player,{x:-8.4,z:2.2,yaw:.22,pitch:-.07})
    if(view==='sputnik')Object.assign(player,{x:-16.8,z:-1.8,yaw:2.92,pitch:-.07})
    if(view==='diagnostik')Object.assign(player,{x:0,z:-6.2,yaw:3.0,pitch:-.07})
    if(view==='jugendklub')Object.assign(player,{x:-3.0,z:-4.2,yaw:-2.25,pitch:-.06})
    if(view==='volksgericht')Object.assign(player,{x:-11.69,z:-1.15,yaw:Math.PI,pitch:-.07})
    if(view==='bauleitung')Object.assign(player,{x:0,z:-11.2,yaw:2.96,pitch:-.07})
    if(slug==='fernseher')Object.assign(player,{yaw:-2.045,pitch:-.4})
    else if(c?.k==='flat'&&view!=='hochhaus')Object.assign(player,{x:c.l+.72,z:c.t+.72,yaw:2.17,pitch:-.208})
  }else if(dest)Object.assign(player,dest)
  else if(view==='leitwarte'||view==='leitwarte-1986')Object.assign(player,{x:7.2,z:38,y:controlY,yaw:Math.PI/2,pitch:-.04})
  else if(view==='unfallnacht'||view==='ruine'||view==='schutzhuelle'){
   const p=stops[1]
   Object.assign(player,{site:true,x:p.x,z:p.z,yaw:Math.atan2(p.tx-p.x,p.z-p.tz),pitch:p.pitch})
  }
  else if(view==='roter-wald')Object.assign(player,{site:true,x:-218,z:8,yaw:-1.48,pitch:.06})
  else if(view==='korridor')Object.assign(player,{x:54.4,z:49.4,y:controlY,yaw:-1.02,pitch:-.03})
  else if(view==='kuehlturm')Object.assign(player,{site:true,x:2144,z:-8,yaw:Math.atan2(2188-2144,-8+44),pitch:.24})
  else if(slug==='pumpensaal'){
   const deck=levels.findIndex(f=>f.h===12.5)
   Object.assign(player,visit(deck,levels[deck].cells.find(c=>c.id==='402/4').idx))
  }
  else if(view==='barboter'||slug==='barboter-1986'){
   Object.assign(player,{plan:0,site:false,x:3,y:0,z:34.4,yaw:0,pitch:-.05})
  }
  else if(view==='unterreaktor'){
   Object.assign(player,{plan:3,site:false,x:-1.5,y:0,z:2.2,yaw:1.88,pitch:.02})
  }
  else if(view==='korium'){
   Object.assign(player,{plan:2,site:false,x:-3.0,y:0,z:-12.2,yaw:0,pitch:-.12})
  }
  else if(view==='separatoren'){
   Object.assign(player,{plan:8,site:false,x:-15.8,y:0,z:-18.5,yaw:Math.PI/2,pitch:.04})
  }
  else if(view==='filterstation'||slug==='filterstation-1986'){
   Object.assign(player,{plan:17,site:false,x:52.0,y:0,z:15.0,yaw:-Math.PI/2,pitch:-.05})
  }
  else if(view==='messraum'||slug==='messraum-1986'){
   Object.assign(player,{plan:3,site:false,x:-9.5,y:0,z:-15.2,yaw:1.95,pitch:-.05})
  }
  else if(view==='schaltanlage'){
   Object.assign(player,{site:true,x:18,y:0,z:498,yaw:Math.PI-.25,pitch:.08})
  }
  else if(view==='verteiler'||slug==='verteiler-1986'){
   Object.assign(player,{plan:4,site:false,x:-9.8,y:0,z:-15.5,yaw:Math.PI/2,pitch:.05})
  }
  else if(view==='geblaesehalle'||slug==='geblaesehalle-1986'){
   Object.assign(player,{plan:15,site:false,x:48.0,y:0,z:-3.2,yaw:0,pitch:-.03})
  }
  else if(view==='leitwarte3'||slug==='leitwarte3-1986'){
   Object.assign(player,{x:104,z:43.2,y:controlY,yaw:0,pitch:-.04})
  }
  else if(view==='saor'||slug==='saor-1986'){
   Object.assign(player,{plan:0,site:false,x:25.4,y:0,z:33.8,yaw:.22,pitch:-.05})
  }
  else if(view==='kranantrieb'||slug==='kranantrieb-1986'){
   Object.assign(player,{plan:10,site:false,x:-22.4,y:0,z:-6.8,yaw:3.45,pitch:-.07})
  }
  else if(view==='schaltwarte'||slug==='schaltwarte-1986'){
   Object.assign(player,{plan:13,site:false,x:-13.8,y:0,z:21.2,yaw:1.18,pitch:-.05})
  }
  else if(view==='deaerator'||slug==='deaerator-1986'){
   Object.assign(player,{plan:6,site:false,x:9.8,y:0,z:-17.4,yaw:-1.82,pitch:-.03})
  }
  else if(view==='armaturen'||slug==='armaturen-1986'){
   Object.assign(player,{plan:7,site:false,x:-22.3,y:0,z:-9.8,yaw:2.86,pitch:-.04})
  }
  else if(view==='blockdosimetrie'||slug==='blockdosimetrie-1986'){
   Object.assign(player,{plan:3,site:false,x:24.2,y:0,z:-26.4,yaw:-.28,pitch:-.05})
  }
  else if(view==='wartungshalle'||slug==='wartungshalle-1986'){
   Object.assign(player,{plan:8,site:false,x:-16.6,y:0,z:-9.8,yaw:2.75,pitch:-.05})
  }
  else if(view==='zuluft'||slug==='zuluft-1986'){
   Object.assign(player,{plan:9,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.03})
  }
  else if(view==='motorensaal'||slug==='motorensaal-1986'){
   Object.assign(player,{plan:16,site:false,x:48,y:0,z:26.8,yaw:0,pitch:-.03})
  }
  else if(view==='filterhalle'||slug==='filterhalle-1986'){
   Object.assign(player,{plan:5,site:false,x:-10.2,y:0,z:-17.6,yaw:1.92,pitch:-.04})
  }
  else if(view==='kanalpruefung'||slug==='kanalpruefung-1986'){
   Object.assign(player,{plan:7,site:false,x:-9.8,y:0,z:-16.2,yaw:1.95,pitch:-.04})
  }
  else if(view==='antriebssaal'||slug==='antriebssaal-1986'){
   Object.assign(player,{plan:15,site:false,x:48,y:0,z:3.2,yaw:Math.PI,pitch:-.03})
  }
  else if(view==='drainage'||slug==='drainage-1986'){
   Object.assign(player,{plan:1,site:false,x:13.8,y:0,z:10.4,yaw:1.25,pitch:-.04})
  }
  else if(view==='mechanik'||slug==='mechanik-1986'){
   Object.assign(player,{plan:4,site:false,x:26.0,y:0,z:-8.2,yaw:-.22,pitch:-.04})
  }
  else if(view==='filtergang'||slug==='filtergang-1986'){
   Object.assign(player,{plan:12,site:false,x:40.4,y:0,z:3.2,yaw:3.32,pitch:-.04})
  }
  else if(view==='luftkanaele'||slug==='luftkanaele-1986'){
   Object.assign(player,{plan:8,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.03})
  }
  else if(view==='elektrowerkstatt'||slug==='elektrowerkstatt-1986'){
   Object.assign(player,{plan:2,site:false,x:16.2,y:0,z:9.8,yaw:-.38,pitch:-.05})
  }
  else if(view==='telemetrie'||slug==='telemetrie-1986'){
   Object.assign(player,{plan:10,site:false,x:24.5,y:0,z:-19.2,yaw:-.42,pitch:-.04})
  }
  else if(view==='zuluft43'||slug==='zuluft43-1986'){
   Object.assign(player,{plan:11,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.02})
  }
  else if(view==='speisewassermess'||slug==='speisewassermess-1986'){
   Object.assign(player,{plan:6,site:false,x:22.4,y:0,z:0,yaw:Math.PI/2,pitch:-.04})
  }
  else if(view==='dekonwerkstatt'||slug==='dekonwerkstatt-1986'){
   Object.assign(player,{plan:8,site:false,x:22.8,y:0,z:-8.2,yaw:1.45,pitch:-.06})
  }
  else if(view==='sanitaerschleuse'||slug==='sanitaerschleuse-1986'){
   Object.assign(player,{plan:8,site:false,x:22.4,y:0,z:14.0,yaw:Math.PI/2,pitch:-.05})
  }
  else if(view==='messraum-sued'||slug==='messraum-sued-1986'){
   Object.assign(player,{plan:3,site:false,x:-9.5,y:0,z:15.2,yaw:1.19,pitch:-.05})
  }
  else if(view==='kranwerkstatt'||slug==='kranwerkstatt-1986'){
   Object.assign(player,{plan:10,site:false,x:24.5,y:0,z:17.5,yaw:0,pitch:-.04})
  }
  else if(view==='zuluft-sued'||slug==='zuluft-sued-1986'){
   Object.assign(player,{plan:9,site:false,x:-15.2,y:0,z:29.4,yaw:1.76,pitch:-.03})
  }
  else if(view==='abluft55'||slug==='abluft55-1986'){
   Object.assign(player,{plan:15,site:false,x:58.2,y:0,z:33.5,yaw:-1.42,pitch:-.02})
  }
  else if(view==='pumpenschicht'||slug==='pumpenschicht-1986'){
   Object.assign(player,{plan:4,site:false,x:25.8,y:0,z:-17.6,yaw:.12,pitch:-.04})
  }
  else if(view==='armaturenwerkstatt'||slug==='armaturenwerkstatt-1986'){
   Object.assign(player,{plan:2,site:false,x:22.4,y:0,z:-30.0,yaw:Math.PI/2,pitch:-.05})
  }
  else if(view==='entgaserwarte'||slug==='entgaserwarte-1986'){
   Object.assign(player,{plan:6,site:false,x:22.4,y:0,z:-15.0,yaw:Math.PI/2,pitch:-.04})
  }
  else if(view==='filter50'||slug==='filter50-1986'){
   Object.assign(player,{plan:14,site:false,x:52.4,y:0,z:-15.0,yaw:-Math.PI/2,pitch:-.04})
  }
  else if(view==='elektro43'||slug==='elektro43-1986'){
   Object.assign(player,{plan:11,site:false,x:25.0,y:0,z:-19.2,yaw:-.38,pitch:-.04})
  }
  else if(view==='antrieb50'||slug==='antrieb50-1986'){
   Object.assign(player,{plan:14,site:false,x:52.4,y:0,z:-5.0,yaw:-Math.PI/2,pitch:-.04})
  }
  else if(view==='barbotermess'||slug==='barbotermess-1986'){
   Object.assign(player,{plan:1,site:false,x:-16.4,y:0,z:3.0,yaw:1.15,pitch:-.04})
  }
  else if(view==='abluft0'||slug==='abluft0-1986'){
   Object.assign(player,{plan:0,site:false,x:16.0,y:0,z:23.5,yaw:-.42,pitch:-.04})
  }
  else if(view==='pumpen6'||slug==='pumpen6-1986'){
   Object.assign(player,{plan:2,site:false,x:16.2,y:0,z:28.0,yaw:-1.05,pitch:-.04})
  }
  else if(view==='dachmess'||slug==='dachmess-1986'){
   Object.assign(player,{plan:13,site:false,x:10.0,y:0,z:21.4,yaw:0,pitch:-.04})
  }
  else if(view==='kabelraum'||slug==='kabelraum-1986'){
   Object.assign(player,{plan:5,site:false,x:-22.6,y:0,z:-13.5,yaw:-1.18,pitch:-.04})
  }
  else if(view==='tankkammer'||slug==='tankkammer-1986'){
   Object.assign(player,{plan:12,site:false,x:43.4,y:0,z:-21.0,yaw:Math.PI/2,pitch:-.04})
  }
  else if(view==='schlotgalerie'||slug==='schlotgalerie-1986'){
   Object.assign(player,{plan:16,site:false,x:39.5,y:0,z:-15.0,yaw:-.42,pitch:-.04})
  }
  else if(slug==='maschinenhalle-2019'){
   Object.assign(player,{site:true,x:76,z:92.5,y:12,yaw:-1.48,pitch:.06})
  }
  else if(slug==='maschinenhalle-1986'){
   Object.assign(player,{site:true,x:54,z:93.2,y:12,yaw:-1.18,pitch:.04})
  }
  else if(view==='maschinenhalle'){
   Object.assign(player,{site:true,x:54,z:93.2,y:12,yaw:-1.22,pitch:.05})
  }
  map.hidden=guide.hidden=panel.hidden=true
  const nextEra=arrivalEra(slug)
  change(nextEra)
  if(view==='evakuierung'||view==='krisenstab'||view==='roter-wald'||slug==='autowerkstatt-1986'){day=true;dateline()}
  if(view==='unfallnacht'||view==='ruine'||view==='notaufnahme'||view==='wachschicht'||slug==='leitwarte-1986'||slug==='barboter-1986'||slug==='maschinenhalle-1986'||slug==='filterstation-1986'||slug==='messraum-1986'||slug==='verteiler-1986'||slug==='geblaesehalle-1986'||slug==='leitwarte3-1986'||slug==='saor-1986'||slug==='kranantrieb-1986'||slug==='schaltwarte-1986'||slug==='deaerator-1986'||slug==='armaturen-1986'||slug==='blockdosimetrie-1986'||slug==='wartungshalle-1986'||slug==='zuluft-1986'||slug==='motorensaal-1986'||slug==='filterhalle-1986'||slug==='kanalpruefung-1986'||slug==='antriebssaal-1986'||slug==='drainage-1986'||slug==='mechanik-1986'||slug==='filtergang-1986'||slug==='luftkanaele-1986'||slug==='elektrowerkstatt-1986'||slug==='telemetrie-1986'||slug==='zuluft43-1986'||slug==='speisewassermess-1986'||slug==='dekonwerkstatt-1986'||slug==='sanitaerschleuse-1986'||slug==='messraum-sued-1986'||slug==='kranwerkstatt-1986'||slug==='zuluft-sued-1986'||slug==='abluft55-1986'||slug==='pumpenschicht-1986'||slug==='armaturenwerkstatt-1986'||slug==='entgaserwarte-1986'||slug==='filter50-1986'){day=false;dateline()}
  if(slug==='gebaeude')showAtlas('homes')
  if(slug==='block-4')showAtlas('block')
  if(slug==='stadtplan')showAtlas('city')
  if(slug==='gelaende')showAtlas('yard')
 }
 arrival()
 prepared=null // A changed hash during startup may have led elsewhere.
 window.addEventListener('hashchange',()=>{if(!failure.open)arrival()})
 function toggleFlight(){
   if(player.seated)stand()
   if(!player.fly){
     closePassage()
     takeOff(player)
     sound.burst(520,.08,.12)
     note(touch?.active?'Tempo antippen zum Wechseln':'Flugmodus · 4 / 5 / 6 für das Tempo')
   }else{
     if(!land(player,barriers,open,era))return note('Landung blockiert · Freie Fläche suchen')
     sound.burst(340,.08,.12)
     note('Flugmodus aus')
   }
   lastReading=-Infinity
   if(touch)touch.flying=player.fly
 }
 function beginTouch(){
  touch??=touchControls(canvas,hud,keys,{
   look(dx,dy){
    if(!guide.hidden||!panel.hidden||!map.hidden)return
    const k=.0052/zoom;turned=performance.now();player.yaw+=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.5,1.5)
   },
   move(){if(player.seated&&keys.stick)stand()},
   fly:toggleFlight,
   jump(){if(!player.seated&&!player.fly)player.wish=.13},
   use:()=>door(),torch(){torch=!torch;sound.burst(2500,.096,.14)},menu:leave
  })
  touch.active=true;hud.classList.add('playing');status()
  // Fullscreen hides the address bar. Browsers without it simply stay as they are.
  if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})
 }
 function startSound(){
   sound.start().catch(error=>{
     console.warn('Audio nicht verfügbar',error)
     if(!sound.muted)return
     quickSettings()
     note('Ton nicht verfügbar · Später erneut einschalten')
   })
 }
 async function enter(){
   guide.hidden=map.hidden=panel.hidden=true
   startSound()
   if(handheld){beginTouch();return}
   // Raw movement avoids the pointer acceleration of the system where the browser allows it.
   try{await canvas.requestPointerLock({unadjustedMovement:true})}
   catch{try{await canvas.requestPointerLock()}catch{note('Erneut klicken, um die Maus zu aktivieren')}}
 }
 const actions={closeGate:'Tür schließen',openGate:'Tür öffnen',stand:'Aussteigen',gondola:'In die Gondel setzen',dodgem:'Am Lenkrad Platz nehmen',program:'Kasse · Räume und Geschichte',reception:'Rezeption · Zimmer und Geschichte',hotelLift:'Aufzug · Etage wählen',poolHistory:'Lasurnyj · Historische Angaben',hospitalHistory:'МСЧ-126 · Quellen und Räume',controlHistory:'Leitwarte 4 · Instrumente und Quellen',hallHistory:'Reaktorhalle · Maße und Quellen',turbineHistory:'Maschinenhalle · Turbinen und Quellen',toHospitalMain:'Zum Hauptbau · Poliklinik & Stationen',toHospitalReception:'Zur Notaufnahme · Empfang',tvOff:'Fernseher ausschalten',tvOn:'Fernseher einschalten',deadTV:'Fernseher · kein Strom',street:'Tür nach draußen öffnen',storeys:'Etage wählen',house:'Tür öffnen',toPlans:'Block 4 · Zum Transportgang',toHall:'Zur Reaktorhalle',archive:'Aufzug · Planebene wählen',works:'Zum Kraftwerk',town:'Nach Prypjat',main:'Zum Goldenen Korridor',forecourt:'Zum Vorplatz',gate:'Eingang · Block 3',outside:'Zum Gelände',machines:'Zur Maschinenhalle',turbine:'Zum Goldenen Korridor',lift:'Aufzug · Etage wählen'}
 function stand(){
   const {oldYaw,oldPitch}=player.seated
   Object.assign(player,{yaw:oldYaw,pitch:oldPitch,seated:null})
   sound.burst(248,.24,.17)
 }
 function door(){
   if(player.fly)return note('Zum Interagieren zuerst landen')
   const action=interaction()
   if(action==='closeGate'||action==='openGate'){
     const d=gate.here?gate.to:gate.from
     if(gate.goal&&local(d,player.x,player.z)[1]<.35)return note('Einen Schritt zurücktreten')
     gate.goal=1-gate.goal;sound.door([player.x,1.36,player.z]);return
   }
   if(action==='stand')return stand()
   if(action==='gondola'||action==='dodgem'){
     const seat=seatAt(player)
     player.seated={...seat,oldYaw:player.yaw,oldPitch:player.pitch}
     keys.clear()
     player.vx=player.vz=player.bob=0
     player.yaw=seat.yaw
     player.pitch=seat.pitch
     sound.burst(287,.32,.24)
     sound.burst(1537,.173,.12,.073)
     return
   }
   if(action==='reception'||action==='hotelLift'){
     if(era!==2)sound.bell(action==='reception'?[-10.78,1.34,-4.24]:[-15.99,1.48,-1.73])
     if(action==='reception')return notes()
     return showAtlas('homes')
   }
   if(action==='poolHistory'||action==='program'||action==='hospitalHistory'||action==='controlHistory'||action==='hallHistory'||action==='turbineHistory')return notes()
   if(action==='deadTV')return note('Das Gerät hat keinen Strom.')
   if(action==='tvOn'||action==='tvOff'){
     const set=receiverInView(player,barriers.receivers)
     tv=tv===set?null:set
     lights.screen=tv?[...tv.position,1]:null
     sound.television(tv?.position)
     sound.burst(740,.104,.42,0,set.position)
     return
   }
   if(action==='storeys')return showAtlas('homes')
   if(action==='archive'){showAtlas('block',player.plan,true);return}
   if(action==='works')return jump(11)
   if(action==='town')return travel(places[17],'Prypjat · Ortseinfahrt')
   if(action==='lift'){directory(true);return}
   if(action){openPassage(action);return}
   const i=player.site?-1:nearest(player)
   if(i<0)return note('Näher an eine Tür gehen')
   const {x,z}=activeDoors[i],v=atDoor(player,activeDoors[i])[1]
   if(Math.abs(v)<.91&&target[i])return note('Einen Schritt zurücktreten')
   target[i]=target[i]?0:v>0?1:-1
   movingDoors.add(i)
   rememberedDoors.set(previous,target)
   sound.door([x,1.47+(activeDoors[i].y||0),z])
 }
 function toggleSound(){
   sound.muted=!sound.muted
   if(!sound.muted)startSound()
   sound.volume()
   quickSettings()
   note(sound.muted?'Ton aus':'Ton an')
 }
 function toggleZoom(){
   zoom=zoom===1?(player.city&&location.hash.startsWith('#kulturpalast')?1.59:1.8):1
   quickSettings()
   note(zoom>1?(zoom===1.59?'Teleansicht · 1,59×':'Teleansicht · 1,8×'):'Normale Ansicht')
 }
 function toggleDay(){
   if(!player.site&&!indoors())return
   day=!day
   dateline()
   note(parting()?'27. April 1986 · Evakuierung':day?'Tageslicht · Ansicht':'Nacht · Ansicht')
 }
 $('#touchSound').onclick=toggleSound
 $('#touchZoom').onclick=toggleZoom
 $('#touchNight').onclick=toggleDay
 function optics(){
   guide.hidden=map.hidden=true;keys.clear()
   panel.hidden=!panel.hidden
   if(!panel.hidden&&playing())leave()
 }
 $('#openLight').onclick=$('#closeLight').onclick=optics
 $('#backToView').onclick=enter
 function help(){if(playing())leave();map.hidden=panel.hidden=true;guide.hidden=!guide.hidden;keys.clear()}
 $('#openBlock').onclick=()=>showAtlas('block')
 $('#openCity').onclick=()=>showAtlas('city')
 $('#openPlan').onclick=plan;mini.onclick=plan
 $('#openLevels').onclick=()=>player.city||indoors()?showAtlas('homes'):directory()
 // The click generated after a touch interaction must not close the map it just opened.
 canvas.onclick=()=>{if(!handheld||(!playing()&&map.hidden&&guide.hidden&&panel.hidden))enter()}
 $('#enter').onclick=enter;$('#help').onclick=help;$('#close').onclick=help
 $('#time').onclick=()=>change((era+1)%3)
 document.addEventListener('pointerlockchange',()=>{
   keys.clear();aim.reset()
   hud.classList.toggle('playing',playing())
   if(playing())status()
 })
 document.addEventListener('mousemove',e=>{
  if(!playing()||!guide.hidden||!panel.hidden)return
  const [mx,my]=aim.filter(e.movementX,e.movementY,e.timeStamp)
  turned=performance.now()
  player.lean=clamp((player.lean||0)+mx*.000088,-.021,.021)
  player.yaw+=mx*.002
  player.pitch=clamp(player.pitch-my*.002,-1.5,1.5)
 })
 document.addEventListener('keydown',e=>{
  if(failure.open)return
  if(chaptersDialog.open){
    if(e.code==='Digit0'&&!e.repeat&&e.target.type!=='search')chaptersDialog.close()
    return
  }
  if(archive.open){
    if(e.code==='KeyQ'&&!e.repeat)archive.close()
    return
  }
  if(dialog.open){
    if(e.code==='KeyX'&&!e.repeat)comparison.close()
    return
  }
  if(e.target.tagName==='INPUT'&&e.target.type==='search'){
    if(e.code==='Escape'&&!e.isComposing&&!e.target.value){
      e.preventDefault()
      e.target.blur();map.hidden=true
    }
    return
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  if(e.code==='Digit0'){e.preventDefault();openChapters();return}
  if(e.code==='KeyQ'){e.preventDefault();notes();return}
  if(e.code==='KeyX'){e.preventDefault();compare();return}
  if(e.code==='KeyI'){optics();return}
  if(e.key.toLowerCase()==='z'){weather((weatherMode+1)%3);return}
  if(!panel.hidden){
    if(e.code==='Escape')panel.hidden=true
    return
  }
  if(e.code==='KeyM'){plan();return}
  if(e.code==='KeyU'){
    if(!map.hidden&&map.dataset.mode==='homes')map.hidden=true
    else showAtlas('homes')
    return
  }
  if(e.code==='KeyO'||e.code==='KeyJ'){
    const page=e.code==='KeyJ'?'city':'block'
    if(!map.hidden&&map.dataset.mode===page)map.hidden=true
    else showAtlas(page)
    return
  }
  if(e.code==='KeyN'){mini.hidden=!mini.hidden;return}
  if(e.code==='KeyP'){directory();return}
  if(!map.hidden){
   if(e.code==='Escape')map.hidden=true
   if(e.code==='KeyG')jump(1)
   if(e.code==='KeyR')jump(0)
   return
  }
  if(e.code==='KeyH'){help();return}
  if(e.code==='Escape'){guide.hidden=true;return}
  if(!guide.hidden)return
  if(e.code==='KeyT')change((era+1)%3)
  if(/^Digit[123]$/.test(e.code))change(+e.code.slice(-1)-1)
  if(e.code==='KeyC')toggleZoom()
  if(e.code==='KeyB'){toggleCamera();note(look.bodycam?'Bodycam':'Augenhöhe · Ruhige Kamera')}
  if(e.code==='KeyR')jump(0)
  if(e.code==='KeyG')jump(1)
  if(e.code==='KeyL')toggleDay()
  if(player.fly&&/^Digit[456]$/.test(e.code)){
    player.speedMode=Number(e.code.slice(-1))-4
    lastReading=-Infinity
    return
  }
  if(e.code==='KeyF')return toggleFlight()
  if(e.key.toLowerCase()==='y'){torch=!torch;sound.burst(2500,.096,.14);note('Taschenlampe '+(torch?'an':'aus'))}
  if(e.code==='KeyK')toggleSound()
  if(e.code==='KeyV'){
    const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    p.catch(()=>note('Vollbild ist nicht verfügbar'))
  }
  if(e.code==='KeyE')door()
  if(e.code==='Enter'&&!playing()){e.preventDefault();enter()}
  if(e.code==='Space'&&e.target===use)return
  if(e.code==='Space'){e.preventDefault();if(player.seated)stand();if(!player.fly)player.wish=.16}
  if(player.seated&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code))stand()
  keys.add(e.code)
 })
 function releaseControls(){
   keys.clear()
   aim.reset()
   touch?.reset()
   // Keep gravity and the jump arc, but stop coasting past a destination.
   player.vx=player.vz=player.vy=player.wish=0
 }
 window.addEventListener('blur',releaseControls)
 canvas.addEventListener('webglcontextlost',()=>{
   releaseControls()
   sound.ctx?.suspend()
 })
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)sound.ctx?.suspend()
   else if(!failure.open&&sound.ctx)startSound()
 })
 document.addEventListener('keyup',e=>{
  // Otherwise the last clicked button would react to the space bar.
  if(e.code==='Space'&&(playing()||e.target.tagName!=='BUTTON'))e.preventDefault()
  keys.delete(e.code)
 })
 // Development hook (?lab): fixed viewpoints and time steps for image checks.
 const lab=new URLSearchParams(location.search).has('lab')?globalThis.lab={renderer,sound,duty:()=>duty,folk:()=>inhabitants(),look,arrival,jump,change,player:()=>player,view:null,step:0,walk:null,times:[]}:null
 const locationLabel=$('#location'),sectorLabel=$('#sector')
 const use=$('#use'),useLabel=$('#use span')
 if(handheld){
   use.disabled=false
   use.onclick=e=>{
     if(e.detail)use.blur()
     if(touch?.active&&!use.hidden)door()
   }
 }
 let lastX,lastY,lastZ
 function showLocation(){
  // change() clears lastLocation on a scene or era switch, even at identical coordinates.
  if(lastLocation&&player.x===lastX&&player.y===lastY&&player.z===lastZ)return
  lastX=player.x;lastY=player.y;lastZ=player.z
  const name=locationName(player,era)
  const sector=indoors()||player.city?'PRYPJAT':player.plan!=null?(levels[player.plan].cells[0].x>0?'BLOCK 03 / 04':'BLOCK 04'):player.site?'GELÄNDE':player.x>690?'HAUPTEINGANG':player.x>410?'BLOCK 01':player.x>215?'BLOCK 02':player.x>80?'BLOCK 03':'BLOCK 04'
  if(name!==lastLocation||sectorLabel.textContent!==sector){
    locationLabel.textContent=lastLocation=name
    sectorLabel.textContent=sector
    status()
    if(!lab&&loading.hidden){
     if(player.city&&inPark(player.x,player.z))hints.hint('ride-tip','Am Einstieg oder Wagen mit E Platz nehmen · X vergleicht 1986 und 2019')
     else if(/Lasurnyj|Energetik|Polissja|Café Prypjat|Krankenhaus Nr\. 126|Prometej|Musikschule|Feuerwache|Mittelschule|Busbahnhof|Postamt|Kaufhaus|Jupiter|Stadtverwaltung|Awanhard|Bootshaus|СПТУ-25|Raduga|Neubaugebiet/.test(name))hints.hint('landmark','Q Quellen & Modellmaße · X Zeitvergleich')
    }
  }
 }
 function showInteraction(dir){
  if(player.fly||!guide.hidden||!map.hidden||!panel.hidden){
    if(!use.hidden)use.hidden=true
    return
  }
  const action=interaction(),i=action||player.site?-1:nearest(player)
  const d=activeDoors[i]
  const visible=!!action||i>=0&&((d.x-player.x)*dir[0]+(d.z-player.z)*dir[2])>-.1
  if(use.hidden===visible)use.hidden=!visible
  if(!visible)return
  use.classList.toggle('ride',action==='stand'||action==='dodgem'||action==='gondola')
  const label=action==='house'?nearbyHouse(player).title+' · Tür öffnen':action?actions[action]:target[i]?'Tür schließen':indoors()||player.plan!=null?'Tür öffnen':i===2?'Goldener Korridor':i===0?(player.z<22?'Zum Treppenhaus':'Zur Reaktorhalle'):'Tür öffnen'
  if(useLabel.textContent!==label)useLabel.textContent=label
 }
 const roomsInView=createRoomVisibility()
 let lastMapFrame=-Infinity
 function tick(now){
  if(failure.open)return
  if(dialog.open||archive.open||chaptersDialog.open){last=now;requestAnimationFrame(tick);return}
  // No active controls behind a modal. Only refresh the obscured view at 8 Hz.
  if((!map.hidden||!guide.hidden)&&now-lastMapFrame<125){requestAnimationFrame(tick);return}
  lastMapFrame=now
  const gap=(now-last)/1000,dt=clamp(gap,.0001,.08)
  elapsed+=lab?.step||dt;last=now
  if(lab)lab.times.push(now)
  const targetRain=weatherMode===2?clamp(.48+.73*Math.sin((elapsed-weatherAt)*.088),0,1):weatherMode
  rainfall+=(targetRain-rainfall)*(1-Math.exp(-dt*.91))
  if(rainfall<.001)rainfall=0
  if(movingDoors.size){
    const step=1.45*dt
    for(const i of movingDoors){
      const delta=target[i]-open[i]
      if(Math.abs(delta)<=step){
        open[i]=target[i]
        movingDoors.delete(i)
      }else open[i]+=Math.sign(delta)*step
    }
    renderer.doors(activeLeaves(),!movingDoors.size)
  }
  player.yaw+=(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*dt*1.65
  player.pitch=clamp(player.pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*1.21,-1.5,1.5)
  const oldX=player.x
  if(!player.seated)advance(player,keys,dt,barriers,open,era,m=>sound.step(m))
  if(player.fly){
   const next=seamlessTransition(player,era,look.bodycam)
   if(next){
    closePassage()
    Object.assign(player,next.player)
    change(era,false)
    if(next.label)note(next.label)
   }
  }
  followPassage(dt)
  if(!player.fly&&indoors()&&crossFlight(player,oldX)){
    change(era,false);note(floorTitle(home(),player.floor))
  }
  player.lean=(player.lean||0)*Math.exp(-dt*9)
  const [eye,dir,roll=0]=lab?.view?(([p,d,r])=>[p,d.map(v=>v/Math.hypot(...d)),r])(lab.view(elapsed)):viewpoint()
  sound.update(eye,dir,openAir(),rainfall)
  showLocation()
  if(!lab&&loading.hidden&&era===1&&!day&&(player.city||indoors()))hints.hint('evac-tip','26. April 1986 · Taste L zeigt die Evakuierung am 27. April')
  showInteraction(dir)
  showFlight(now)
  showGoal()
  if(!mini.hidden&&map.hidden&&guide.hidden)updateMini(player,barriers,open,plots,era,now)
  if(map.hidden&&guide.hidden&&!lab?.hold)renderer.pace(gap,now-turned<250||keys.has('ArrowLeft')||keys.has('ArrowRight'))
  if(lab)Object.assign(renderer.stats,{near:0,mid:0,far:0,calls:0})
  // On 26 April the town knew little: daily life went on, the evacuation came on the 27th.
  const lively=openAir()&&(player.city||onTerrace())&&era!==2
  if(lively){const b=column||inhabitants(),{sets,capsules}=live(b,eye,lab?.step||dt,elapsed,{day,dir,range:renderer.quality.prepass===false?70:150});renderer.crowd(sets,day||!barriers.lanterns?capsules:shining(barriers.lanterns,eye,dir))}else{
   // The day shift at the plant.
   const place=indoors()&&era<2?'house'+player.house+'-'+player.floor+(era===1?'n':'')+(barriers.plan?'':'?'):era===1&&player.site&&!player.city&&!indoors()?'night':era===0&&!player.city&&!indoors()?player.plan!=null?player.plan:player.site?'yard':'route':null
   if(place!==shiftAt||shiftIn!==barriers){shiftAt=place;shiftIn=barriers;const at={x:-1e5,z:-1e5,plan:null,site:false,city:false,house:null,y:player.y,...typeof place==='number'?{plan:place}:place==='yard'||place==='night'?{site:true}:{}}
    duty=place==null||!cast.shown&&place!=='yard'?null:indoors()?barriers.plan?guests({seats:barriers.seats,rooms:barriers.plan.rooms,seed:barriers.plan.b.id,floor:player.floor,night:era===1},(x,z)=>Math.hypot(x-player.x,z-player.z)>2.1&&[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]].every(([u,v])=>!blocked({...player,fly:false,flight:0},x+u,z+v,barriers,[]))):null:(place==='night'?(k,f)=>nightCrew(f):onDuty)(place,(x,z)=>place==='route'||[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].every(([u,v])=>!blocked(at,x+u,z+v,barriers,[])),barriers?.seats)}
   if(duty)renderer.crowd(live(duty,eye,lab?.step||dt,elapsed,{day:true,dir,range:place==='yard'||place==='night'?90:indoors()?34:60}).sets,[]);else renderer.crowd(null)}
  if(!sound.muted&&sound.ctx?.state==='running'){
    const around=lively?column||inhabitants():indoors()||player.site||player.plan!=null||!player.city?duty:null
    const rad=radiationLevel(player,era,indoors()?home().id:0,indoors()&&barriers.plan?homeRoomAt(barriers.plan,player)?.k:'')
    const water=player.city&&!indoors()&&Math.hypot(player.x-612,player.z+266)<42
    sound.life(around?heard(around,eye):null,eye,{birds:openAir()&&day!==false&&era!==1||lively?(rainfall>.3?.3:era===2?1.4:1):0,music:lively&&!column&&Math.hypot(eye[0]-62,eye[2]+42)<190?[62,6,-42]:null,clink:cast.shown&&indoors()&&era!==2&&/Speisesaal|Küche|Café/.test(lastLocation),radiation:rad,water})
  }
  const cell=!indoors()&&!player.city&&!player.site&&player.plan!=null?roomAt(player):null
  renderer.limit(cell?roomsInView(levels[player.plan],cell.idx,open):null)
  renderer.render(eye,dir,era,torch,elapsed,lab?.step||dt,look.bodycam,roll,openAir(),day,zone(),lights,rainfall,zoom)
  requestAnimationFrame(tick)
 }
 progress.set('world',1);progress.say('Licht und Schatten');await progress.breathe()
 await renderer.ready(openAir(),zone())
 progress.set('area',1);await progress.breathe()
 if(failure.open)return
 tick(performance.now())
 progress.set('frame',1)
 // Let the first scene paint before decoding the 34 optional material maps.
 requestAnimationFrame(()=>requestAnimationFrame(renderer.refine))
 hud.hidden=false;loading.classList.add('done');setTimeout(()=>{loading.hidden=true},450)
 if(!lab&&!location.hash)setTimeout(()=>hints.hint('welcome','0 Stationen · X Zeitvergleich · H Steuerung'),700)
}
start().catch(error=>{console.error(error);showFailure(error)})
