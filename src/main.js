import {mosaicView,mosaicAction,paceView,kitView,ringView,benchAction,coachView,laneView,startingBlocks,divingAction,divingViews,divingView} from './azure.js'
import {atmosphere,advanceSky,weatherNames} from './atmosphere.js'
import {createJournal,encodeSpot,decodeSpot} from './journal.js'
import {placesMenu} from './places-menu.js'
import {gamepad} from './controller.js'
import {createWalkingRoute} from './walking-route.js'
import {createGuidance,bearing,turnAhead,doorHint} from './guidance.js'
import {instrumentViews,planTableView,homes,arrivalView,cityView,blockView,openingArea} from './arrivals.js'
import {handheld,profile} from './device.js'
import {createProgress} from './assets.js'
import {touchControls} from './touch.js'
import {seatAt,inPark} from './park.js'
import {palace,auditoriumPosition,ticketAt,ticketView,ticketStops,toPalace,stageView,projectionView,projectionAction,musicianView,rigView,nextStageCue,stageCues,auditoriumView} from './energetik.js'
import {hotel,fromHotel,diningView,teaView,diningAction,keyView,facesKey,receptionView,hotelTVView,bedsideView,facesNightstand,riverPrintView,facesRiverPrint} from './polissya.js'
import {inHospitalYard,atOperatingLight,lightboxView,atLightbox,filmSettings,nextFilm,xrayView,cartView,atDutyDesk,dutyView,dutySlug,callView,wardAction,procedureView,triageView} from './hospital.js'
import {inCafeArea} from './cafe.js'
import {inCinemaArea} from './cinema.js'
import {inFireArea} from './firehouse.js'
import {inSchoolArea} from './school.js'
import {inCommerceArea} from './commerce.js'
import {inCivicArea} from './civic.js'
import {inYanivArea} from './yaniv.js'
import {inBoathouseArea} from './skyline.js'
import {inDistrictsArea} from './districts.js'
import {inMosaicsArea} from './mosaics.js'
import {inCivicSchoolsArea} from './civic-schools.js'
import {inSchoolsIndustryArea} from './schools-industry.js'
import {chapters,interactiveStops,chapterMenu,routeStop,createHints,arrivalEra,recordDestination} from './chapters.js'
import {photos} from './comparison.js'
import {buildHome,homeSpawn,homeLeaves,homeAction,crossFlight,receiverInView} from './homes.js'
import {named,study,storey,floorTitle,featured,roomAt as homeRoomAt} from './town-plans.js'
import {levels,roomAt,visit} from './blueprints.js'
import {onDuty,nightCrew} from './staff.js'
import {guests} from './guests.js'
import {cast} from './cast.js'
import {buildBlock,leaves,createRoomVisibility} from './block.js'
import {citySurface,warmStreets,prepareStreets,buildCity,cityInParts,places,blocks,cityDestinationBlocked,nearbyHouse,inhabitants,setEvacuation} from './prypjat.js'
import {live,heard,shining} from './crowd.js'
import {setupOptics} from './optics.js'
import {createMinimap} from './minimap.js'
import {createRenderer} from './engine.js'
import {buildWorld,worldInParts,doorLeaves,doors} from './world.js'
import {Soundscape,radiationLevel} from './audio.js'
import {flightModes,takeOff,land,blocked,advance,spawn,camera,nearest,locationName,atDoor,height} from './walk.js'
import {buildSite,siteInParts,sitePlots} from './site.js'
import {controlY,transfer} from './levels.js'
import {stops} from './survey.js'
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

async function start(){
 let earlyScene=globalThis.scenePreview
 delete globalThis.scenePreview
 if(handheld){
   document.documentElement.classList.add('handheld')
   $('#enter span').textContent='Erkunden'
   for(const button of document.querySelectorAll('#buttons .quick'))button.hidden=false
 }
 let storage
 try{if(!new URLSearchParams(location.search).has('lab'))storage=localStorage}catch{}
 const book=createJournal(storage,interactiveStops)
 const panel=$('#optics'),{look,showSize,toggleCamera}=setupOptics(panel)
 const quickStart=handheld||look.tier===3||look.tier===4
 loading.classList.toggle('quick',quickStart)
 // Weights follow the measured share of each step in the start time.
 const downloaded=loading.finishModules?.()??0
 const progress=createProgress((share,label)=>{
  share=downloaded+(1-downloaded)*share
  const percent=Math.floor(share*100)
  loading.style.setProperty('--done',share);loading.setAttribute('aria-valuenow',percent)
  $('#percent').textContent=percent+' %';$('#step').textContent=label
 })
 async function runStages(work){
  // Numeric checkpoints mark completed stages. Between them, let the
  // browser handle input without waiting for a whole display refresh.
  let resumed=performance.now()
  for(;;){
    const {done,value}=work.next()
    if(done)return value
    if(value!==undefined){
      progress.set('world',value)
      await progress.breathe()
    }else if(performance.now()-resumed>=32){
      if(globalThis.scheduler?.yield)await scheduler.yield()
      else await new Promise(resolve=>setTimeout(resolve,0))
    }else continue
    resumed=performance.now()
  }
 }
 let prepared=null
 progress.plan({files:45,shaders:14,models:16,setup:6,world:9,area:8,frame:2})
 progress.say('Vegetation und Geometrie')
 await progress.breathe()
 const renderer=await createRenderer(canvas,progress,look,openingArea(location.hash.slice(1)),async()=>{
  const slug=location.hash.slice(1),[outside,zone]=openingArea(slug)
  // Keep saved locations on the normal restoration path. For a known plant
  // start, build the scene while shaders and preview textures are in flight.
  if(zone===0&&!slug.startsWith('ort=')&&(slug||!book.auto||!book.last)){
    const era=arrivalEra(slug)
    const work=earlyScene?.slug===slug&&earlyScene.era===era?earlyScene.work:
      outside?siteInParts(era,profile==='compact'):worldInParts(era,profile==='compact')
    prepared={slug,era,name:(outside?'yard/':'route/')+era,world:await runStages(work)}
    progress.set('world',.8)
    return
  }
  if(zone===3){
    progress.say('Straßen und Innenhöfe')
    await runStages(prepareStreets())
    progress.set('world',.35)
    return
  }
  if(zone!==2)return
  progress.say('Prypjat entsteht');await progress.breathe()
  const era=arrivalEra(slug),work=earlyScene?.slug===slug&&earlyScene.era===era?earlyScene.work:
    cityInParts(era,slug!=='evakuierung',handheld||profile==='compact'||look.tier===4,look.tier===4||profile==='compact')
  prepared={slug,era,world:await runStages(work)}
  progress.set('world',.8)
 })
 earlyScene=null
 if(failure.open)return
 progress.set('setup',1);progress.say('Gebäude und Gelände');await progress.breathe()
 if(prepared&&prepared.slug===location.hash.slice(1)){
   const city=prepared.name?null:prepared.era===2
   await runStages(renderer.prepareScene(prepared.world,city,prepared.name))
 }
 prepared=null
 const instruments=$('#instruments'),destination=$('#destination')
 function markGoal(goal){
   player.waypoint=goal?.roomGoal?goal:goal&&{x:goal.x,z:goal.z,name:goal.name}
   if(player.house!=null){
     guidance.clear()
     guidance.enter(player)
   }
   map.hidden=true
   if(goal)mini.hidden=false
   note(goal?'Ziel · '+goal.name:'Ziel gelöscht')
 }
 const guidance=createGuidance(()=>{mini.hidden=false},note)
 const walking=createWalkingRoute(cityDestinationBlocked)
 const goalText=destination.querySelector('span'),instruction=destination.querySelector('small')
 let lastAngle,pendingCityLine
 function indicate(label,next,hint){
   const angle=bearing(player,next)
   if(angle!==lastAngle){
     if((lastAngle==null)!==(angle==null))destination.classList.toggle('directed',angle!=null)
     lastAngle=angle
     if(angle!=null)destination.style.setProperty('--bearing',angle+'deg')
   }
   if(goalText.textContent!==label)goalText.textContent=label
   if(instruction.textContent!==hint){
     instruction.textContent=hint
     instruction.hidden=!hint
   }
   if(destination.hidden)destination.hidden=false
 }
 function showGoal(route,walk){
   if(route){
     indicate(route.label,route.points[0],doorHint(player,route,open))
     return
   }
   const goal=player.city&&player.waypoint
   if(goal){
     const distance=Math.hypot(player.x-goal.x,player.z-goal.z)
     if(distance<8&&!goal.roomGoal&&(player.fly||walk?.metres<8||!walk&&!walking.searching)){
       player.waypoint=null
       note('Ziel erreicht · '+goal.name)
     }else if(map.hidden&&guide.hidden&&panel.hidden&&!mini.hidden){
       const house=goal.roomGoal&&distance<8&&nearbyHouse(player)
       const atEntry=house&&house.key===goal.roomGoal.house
       const prefix=walk?'≈ '+Math.round(walk.metres)+' m':walking.searching?'Wegsuche …':'Luftlinie '+Math.round(distance)+' m'
       const label=atEntry?'Eingang · '+goal.roomGoal.name:prefix+' · '+goal.name
       const next=atEntry?house.entry:walking.searching?null:walk?.points[0]||goal
       indicate(label,next,walk&&!atEntry?turnAhead(player,walk.points):'')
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
 let weatherMode=0,rainfall=0,sky=atmosphere(true),nextSkyLabel=0
 const cycle=$('#skyCycle'),skyState=$('#skyState')
 function skyLabels(){
   cycle.disabled=era===1
   cycle.setAttribute('aria-pressed',sky.cycle&&era!==1)
   cycle.textContent=era===1?'26./27. April · Zeitstand mit L wählen':'Lichtwechsel · 6 Min. · '+(sky.cycle?'An':'Aus')
   const pct=x=>Math.round(x*100)+' %'
   skyState.textContent='Wind '+pct(sky.wind)+' · Nässe '+pct(sky.wet)
 }
 cycle.onclick=()=>{
   untouched=null
   if(sky.cycle){day=sky.light>.5;dateline()}
   sky.cycle=!sky.cycle
   if(sky.cycle)sky.phase=day?0:.5
   skyLabels()
 }
 const weatherButtons=panel.querySelectorAll('[data-weather]')
 function weather(i){
   untouched=null
   weatherMode=i;sky.age=0
   weatherButtons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
   if(panel.hidden)note('Außenwetter · '+weatherNames[i])
 }
 weatherButtons.forEach((b,i)=>b.onclick=()=>weather(i))
 $('#resetLook').addEventListener('click',()=>{sky=atmosphere(day);weather(0);skyLabels()})
 let tv=null,channel=1,zoom=1
 let shiftAt,shiftIn,duty,plots,day=true,player=spawn(),era=0,barriers,torch=false,lastLocation='',statusTimer,noticeTimer,last=0,elapsed=0
 // Keep the requested end positions only for scenes where a door was used.
 const rememberedDoors=new Map(book.doors),movingDoors=new Set()
 let open=[],target=[],activeDoors=[],lights,previous='',gate=null
 const indoors=()=>player.house!=null
 const home=()=>blocks[player.house]
 const scene=()=>indoors()?'house'+player.house+'-'+player.floor:player.city?'city':player.site?'yard':player.plan!=null?'floor'+player.plan:'route'
 function doorPositions(id,list){
   const saved=rememberedDoors.get(id)
   return saved?.length===list.length?saved.slice():list.map(d=>d.free?1:0)
 }
 const restingLeaves=()=>{
  const list=indoors()?study(home(),player.floor).doors:player.plan!=null?levels[player.plan].openings:player.site?[]:doors
  open=doorPositions(scene(),list)
  return activeLeaves()
 }
 function activeLeaves(n=era,include){
   if(indoors())return homeLeaves(study(home(),player.floor),open,n,include)
   if(player.site)return {sets:{}}
   if(player.plan!=null)return leaves(levels[player.plan],open,n,include)
   return doorLeaves(open,n,include)
 }
 const movingLeaf=i=>movingDoors.has(i)
 const stillLeaves=()=>activeLeaves(era,i=>!movingDoors.has(i))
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
     const city=renderer.world(()=>buildCity(n),n===2)
     return {...city,barriers:buildHome(player.house,player.floor,n).barriers}
   }
   return renderer.world(()=>indoors()?buildHome(player.house,player.floor,n):player.city?buildCity(n):player.site?buildSite(n,profile==='compact'):player.plan!=null?buildBlock(player.plan,n):buildWorld(n,profile==='compact'),player.city&&!indoors()?n===2:null,scene()+'/'+n)
 }
 const zone=()=>onTerrace()?2:indoors()?3:player.plan!=null?1:player.city?2:0
 const dialog=$('#compare'),archive=$('#archive'),chaptersDialog=$('#chapters')
 const hints=createHints(text=>note(text))
 let showRecord,recordAt,uiTask=0
 let mapTools=globalThis.embeddedTextures?await import('./map-dialog.js'):null
 async function loadMap(){
   const at=player,task=uiTask
   try{
     mapTools=await import('./map-dialog.js')
   }catch{
     if(task===uiTask&&at===player)note('Karte konnte nicht geladen werden.')
     return false
   }
   return task===uiTask&&at===player&&!failure.open
 }
 function openRecord(id,date=era){
   const {slug,at}=recordDestination(id,date)
   arrival(slug,at)
   try{history.replaceState(null,'','#'+slug)}catch{}
 }
 const showChapters=chapterMenu(chaptersDialog,chapter=>{
   arrival(chapter.slug,chapter.era,chapter.day)
   try{history.replaceState(null,'',chapter.slug?'#'+chapter.slug:'#galerie')}catch{}
 },compare,book.tourVisits)
 function openChapters(){
   if(chaptersDialog.open)return chaptersDialog.close()
   panel.hidden=guide.hidden=map.hidden=true
   leave()
   const slug=location.hash.slice(1)
   const active=chapters.find(c=>c.slug===slug||(!slug&&c.id==='galerie'))?.id||''
   showChapters(routeStop(slug)||active)
 }
 $('#openChapters').onclick=openChapters
 async function notes(table=false){
   if(archive.open)return archive.close()
   panel.hidden=guide.hidden=map.hidden=true
   leave()
   if(!showRecord){
     const at=player,task=uiTask
     try{
       const book=await import('./fieldbook.js')
       showRecord??=book.fieldbook(archive,openRecord,()=>era,()=>indoors()&&home().id===776890387?player.floor:0,
         ()=>indoors()&&home().id===palace.id?auditoriumPosition(player,barriers.plan.rooms.find(c=>c.k==='cinema')):null)
       recordAt=book.recordAt
     }catch{if(task===uiTask)note('Quellen konnten nicht geladen werden.');return}
     if(at!==player||task!==uiTask)return
   }
   if(table==='film')return showRecord(3,era,false,{film:true})
   if(table==='strips'&&barriers.recorders?.some(Boolean))return showRecord(9,era,false,{strips:barriers.recorders})
   if(table==='coach'&&lights?.timer)return showRecord(0,era,false,lights.timer.snapshot(performance.now()))
   if(!indoors()&&!player.city){
     const inControl=!player.site&&player.plan==null&&Math.abs(player.y-controlY)<2.5
     const nearTurbines=player.site&&player.z>48&&player.z<115&&player.x>-120&&player.x<640
     return showRecord(inControl||nearTurbines?9:8,era,inControl&&table===true)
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
       const lamps=tv&&n===0?Object.assign([],data.barriers.lamps,{screen:[...tv.position,channel]}):data.barriers.lamps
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
 // Offline controls are available synchronously. On the web keep the album
 // module, saved photos and dialog creation out of the first frame.
 let photoTools=globalThis.embeddedTextures?await import('./photo-dialog.js'):null,comparison
 function makeComparison(){
  return photoTools.createComparison(photos,dialog,(left,right)=>{
    if(failure.open)return comparison.close()
    try{renderer.aside(()=>photograph(left,right))}
    finally{renderer.resetExposure()}
  },item=>{
    arrival(item.slug)
    try{history.replaceState(null,'','#'+item.slug)}catch{}
    note(item.name+' · X für den Zeitvergleich')
  })
 }
 async function compare(){
   if(dialog.open)return comparison.close()
   panel.hidden=guide.hidden=map.hidden=true
   leave()
   if(!photoTools){
     const at=player,task=uiTask
     try{photoTools=await import('./photo-dialog.js')}
     catch{if(task===uiTask)note('Zeitvergleich konnte nicht geladen werden.');return}
     if(at!==player||task!==uiTask||failure.open)return
   }
   comparison??=makeComparison()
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
  const picture=(slot,d,world)=>renderer.capture(slot,centre(d),d,[era,false,elapsed,1/60,false,0,openAir(),day,zone(),world.barriers.lamps,rainfall,1,sky])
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
   if(player.seated?.instrument)return 'leaveStage'
   if(player.fly)return ''
   if(atPassage())return gate.goal?'closeGate':'openGate'
   if(indoors()){
     if(home().id===776890387&&player.floor>0){
       const action=wardAction(player,barriers.plan.rooms.find(c=>c.ward===6))
       if(action)return action
     }
     if(home().id===776890387&&player.floor>0&&era!==2&&atDutyDesk(player,barriers.plan.rooms.find(c=>c.k==='duty')))return 'wardCall'
     if(atOperatingLight(player,lights?.surgical))return 'surgicalLight'
     if(atLightbox(player,lights?.lightbox))return 'filmLight'
     const set=receiverInView(player,barriers.receivers)
     if(set)return era===2?'deadTV':tv===set?'tvOff':'tvOn'
     if(home().id===palace.id&&player.floor===0&&player.x< -4.1&&player.z>29.46)return ticketAt(player,barriers.plan.rooms.find(r=>r.k==='tickets'))?.target||'program'
     if(home().id===palace.id&&player.floor===1){
       const action=projectionAction(player,barriers.plan.rooms.find(c=>c.k==='projection'))
       if(action)return action
     }
     if(home().id===palace.id&&nextStageCue(player,lights?.stage,era))return 'stageLight'
     if(home().id===hotel.id){
       if(!player.floor){
         if(facesKey(player,barriers.plan.rooms.find(c=>c.k==='foyer')))return 'toRoom414'
         const dining=diningAction(player,barriers.plan.rooms.find(c=>c.k==='cafe'))
         if(dining)return dining
       }
       if(player.floor===4){
         const room=barriers.plan.rooms.find(c=>c.guest===14)
         if(facesRiverPrint(player,room))return 'riverTrip'
         if(facesNightstand(player,room))return 'toReception'
       }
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
       const mosaic=mosaicAction(player,barriers.plan.rooms.find(r=>r.k==='learner'))
       if(mosaic)return mosaic
       const seat=benchAction(player,c)
       if(seat)return seat
       const atClock=Math.hypot(player.x-c.l,player.z-c.z-c.d*.202)<2.4&&Math.sin(player.yaw)<-.4
       if(atClock&&lights.timer&&player.pitch<=-.3&&Math.abs(player.z-c.z-c.d*.202)<1.1)return 'coachLog'
       if(atClock&&lights.timer&&player.pitch<.57&&player.pitch>-.3&&Math.abs(player.z-c.z-c.d*.202)<1.1)return 'trainingTimer'
       const atTower=Math.hypot(player.x-c.x-14,player.z-c.z)<2.28&&
         (c.x+13.5-player.x)*Math.sin(player.yaw)-(c.z-player.z)*Math.cos(player.yaw)>.23
       const atBlock=startingBlocks.some(({u,v,end})=>Math.abs(player.z-c.z-v)<1.15&&Math.abs(player.x-c.x-u)<2.4&&end*Math.sin(player.yaw)<-.55)
       const dive=divingAction(player,c)
       if(dive)return dive
       if(atClock||atTower||atBlock)return 'poolHistory'
     }
     return ''
   }
   if(player.plan!=null){
     if(player.plan===9&&player.x>-19.65&&player.x< -18&&Math.abs(player.z+3.55)<1.48&&Math.sin(player.yaw)>.2)return 'toHall'
     const c=roomAt(player)
     return c?.kind==='l'&&player.z<c.z+1?'archive':''
   }
   if(!player.site&&Math.abs(player.x+3.55)<1.34&&player.z>19.39&&player.z<21.5&&Math.abs(player.y)<.1)return 'toPlans'
   if(!player.site&&player.plan==null&&Math.abs(player.y-controlY)<1.5&&
      Math.hypot(player.x-5.3,player.z-33.6)<1.95&&Math.sin(player.yaw)<-.55&&player.pitch<-.12)return 'readPlan'
   if(!player.site&&player.plan==null&&Math.abs(player.y-controlY)<1.3){
     const near=view=>Math.hypot(player.x-view.x,player.z-view.z)<.52&&Math.cos(player.yaw-view.yaw)>.86
     if(player.pitch<-.5&&near(instrumentViews.schichtbuch))return 'toCup'
     if(player.pitch<-.5&&near(instrumentViews.schichttasse))return 'toLogbook'
     if(Math.abs(player.pitch+.12)<.32&&near(instrumentViews.wandtelefon))return 'toExtinguisher'
     if(Math.abs(player.pitch+.48)<.32&&near(instrumentViews.feuerloescher))return 'toShelf'
     if(Math.abs(player.pitch+.28)<.32&&near(instrumentViews.aktenregal))return 'toWallPhone'
   }
   if(barriers?.recorders&&Math.abs(player.y-controlY)<1.3&&Math.abs(player.pitch)<.47&&
      Math.hypot(player.x-18.27,player.z-35.24)<.87&&Math.cos(player.yaw-1.08)>.89)return 'inspectStrips'
   if(!player.site&&player.plan==null&&Math.abs(player.y-controlY)<1.5&&player.x>6.5&&player.x<19.2&&Math.abs(player.z-38)<4.5&&Math.sin(player.yaw)>.35)return 'controlHistory'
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
  uiTask++
  releaseControls()
  if(touch?.active){touch.active=false;hud.classList.remove('playing')}
  if(document.pointerLockElement===canvas)document.exitPointerLock()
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
  // A jump between pool viewpoints must not discard an active timing session.
  const poolTimer=n===era&&scene()===previous?lights?.timer:null
  if(n!==era)closePassage()
  era=n
  if(resetLight)day=era!==1
  const world=stage(n)
  guidance.enter(player)
  if(indoors()&&!book.visited.has(home().visitId)){book.visited.add(home().visitId);book.save()}
  if(scene()!==previous){
    movingDoors.clear()
    previous=scene()
    activeDoors=indoors()?study(home(),player.floor).doors:player.plan!=null?levels[player.plan].openings:player.site?[]:doors
    open=doorPositions(previous,activeDoors);target=open.slice()
  }
  $('#credit').hidden=!player.city&&!indoors()
  $('#openLevels').innerHTML=player.city||indoors()?'<kbd>U</kbd>Gebäude':'<kbd>P</kbd>Rundgang'
  journal.labels()
  tv=null;sound.television(null)
  lights=world.barriers.lamps
  if(poolTimer&&lights?.timer)lights.timer=poolTimer
  if(lights?.screen)lights.screen=null
  plots=world.plots
  barriers=world.barriers
  renderer.doors(activeLeaves(),true)
  if(!player.fly)player.y=height(player,era)
  sound.switch(era,openAir(),onTerrace()?'city':scene(),world.ground)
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
   const pending=player.waypoint?.roomGoal
   const keep=pending&&(dest.city||dest.house!=null)
   player={...spawn(),...dest,...(keep?{waypoint:player.waypoint}:{})}
   if(prevSite!==scene())change(era,false)
   else player.y=height(player,era)
   releaseControls();quickSettings();map.hidden=guide.hidden=true
   if(title)note(title)
   status()
 }
 async function directory(ride=false){
  panel.hidden=true
  if(!map.hidden&&map.querySelector('.sections')){map.hidden=true;return}
  guide.hidden=true;leave()
  if(!mapTools&&!await loadMap())return
  const {drawLevels,navigation}=mapTools
  drawLevels(map,player,ride,(dest,title)=>{
    if(ride)sound.play('elevator',.28)
    travel(dest,title)
  },()=>showAtlas('yard'))
  navigation(map,'route',showAtlas)
  map.hidden=false
 }
 async function showAtlas(page,index,ride=false){
  if(map.hidden||map.dataset.mode!==page)guidance.picking=false
  panel.hidden=guide.hidden=true;leave()
  if(page!=='homes')map.hidden=true
  if(page==='route')return directory()
  if(!mapTools){
    map.hidden=true
    if(!await loadMap())return
  }
  const {drawCity,drawBlock,drawPlan,navigation,showHomes}=mapTools
  if(page==='homes'){
    showHomes(map,player,travel,(b,f)=>showAtlas('homes',{b,f}),index,markGoal,guidance,barriers,book.visited)
  }else if(page==='city')pendingCityLine=drawCity(map,player,era,travel,b=>showAtlas('homes',{b,f:0}),markGoal,day,walking.current(player,era,day),book,pinSpot)
  else if(page==='block'){
    drawBlock(map,player,era,travel,(i,r)=>showAtlas('block',i,r),index??player.plan??9,ride,guidance,barriers)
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
 function arrival(slug=location.hash.slice(1),at=arrivalEra(slug),sunlight){
  closePassage();releaseControls();guidance.clear()
  clearTimeout(noticeTimer)
  $('#notice').classList.remove('show')
  if(dialog.open)comparison.close()
  if(archive.open)archive.close()
  if(chaptersDialog.open)chaptersDialog.close()
  const view=arrivalView(slug)
  zoom=(view==='schichtbuch'||view==='schichttasse')?(innerWidth>innerHeight?1.8:1.59):view==='zimmerschluessel'?(innerWidth>innerHeight?1.86:1.12):view==='reisewecker'?(innerWidth>innerHeight?1.95:1.14):view==='flussbild'&&innerWidth>innerHeight?1.59:view==='hotelplatz'?1.8:view==='kulturpalast'?1.59:1
  const dest=cityView(view),plan=blockView(view)
  player=spawn()
  const room=homes[view]
  if(Array.isArray(room)){
    const b=named(featured[room[0]])
    const list=study(b,room[1]).rooms.filter(c=>c.k===room[2])
    const c=room[2]==='ward'&&room[3]?list.find(q=>q.ward===room[3]):room[2]==='hotel'&&room[3]?list.find(q=>q.guest===room[3]):view==='hotelzimmer'?list.find(q=>q.guest===14):view==='werkhalle'?list.find(q=>q.w>30)||list[0]:view==='zivilschutz'?study(b,0).rooms[27]:view==='physikraum'?study(b,0).rooms[28]:view==='labor'?study(b,0).rooms[16]:view==='gesundheitsamt'||view==='infektion'||view==='miliz'?study(b,0).rooms[11]:view==='wohnheimkueche'?study(b,0).rooms[25]:view==='wohnheim'?study(b,0).rooms[27]:view==='schulbibliothek'?study(b,0).rooms[9]:view==='werkunterricht'?study(b,0).rooms[3]:view==='biologieraum'?study(b,0).rooms[6]:view==='spezialisten'?study(b,0).rooms[3]:view==='hochhaus'?study(b,15).rooms[2]:view==='aufzugshalle'?study(b,0).rooms[0]:view==='trainingshalle'?study(b,0).rooms[0]:view==='sprecherkabine'?study(b,1).rooms[0]:view==='zahnklinik'?study(b,0).rooms[8]:view==='physiotherapie'?study(b,0).rooms[6]:view==='kunstschule'?study(b,0).rooms[1]:view==='gaestehaus'?study(b,0).rooms[6]:view==='sparkasse'?study(b,0).rooms[1]:view==='rohrkombinat'?study(b,0).rooms[0]:view==='uferwohnheim'?study(b,0).rooms[6]:view==='sputnik'?study(b,0).rooms[1]:view==='diagnostik'?study(b,0).rooms[9]:view==='volksgericht'?study(b,0).rooms[2]:view==='bauleitung'?study(b,0).rooms[5]:view==='chemieraum'||view==='verkaufshalle'?list[1]:room[2]==='flat'?list[1]:list[0]
    Object.assign(player,homeSpawn(b,room[1],c))
    if(c?.k==='pool'&&divingViews[view])Object.assign(player,divingView(c,divingViews[view]))
    if(view.startsWith('ruftaster-'))Object.assign(player,callView(c))
    if(view.startsWith('eintritt-'))Object.assign(player,ticketView(c,Number(view.slice(-1))-1))
    if(view==='fliesenbild'||view==='abendsonne')Object.assign(player,mosaicView(c,view==='fliesenbild'?-1.85:1.26))
    if(view==='sporttasche')Object.assign(player,kitView(c,innerWidth/innerHeight))
    if(view==='rettungsring')Object.assign(player,ringView(c))
    if(view==='trainertisch')Object.assign(player,coachView(c,innerWidth/innerHeight))
    if(view==='trainingsuhr')Object.assign(player,paceView(c))
    if(c?.k==='pool'&&room[3])Object.assign(player,laneView(c,room[3]))
    if(c?.k==='pool'&&slug.startsWith('sprungturm'))Object.assign(player,{x:c.r-1.37,z:c.z-4.88,yaw:-1.84,pitch:-.09})
    if(c?.k==='pool'&&slug.startsWith('fensterfront'))Object.assign(player,{x:c.l+1.57,z:c.z+3.45,yaw:1.313,pitch:-.084})
    if(view==='empfang')Object.assign(player,triageView(c))
    if(view==='instrumentenwagen')Object.assign(player,cartView(c,innerWidth/innerHeight))
    if(room[2]==='duty'&&room[0]===6)Object.assign(player,dutyView(c,innerWidth/innerHeight))
    if(view==='behandlung')Object.assign(player,procedureView(c))
    if(view==='leuchtkasten')Object.assign(player,lightboxView(c,innerWidth/innerHeight))
    if(view==='roentgen')Object.assign(player,xrayView(c))
    if(room[2]==='cinema'&&room[3])Object.assign(player,auditoriumView(c,room[3],room[4]))
    if(view==='lichtbruecke')Object.assign(player,rigView(c))
    if(view==='filmtisch'||view==='projektor')Object.assign(player,projectionView(c,view,innerWidth/innerHeight))
    if(view==='buehnenorgel'||view==='schlagzeug')Object.assign(player,musicianView(c,view,innerWidth/innerHeight))
    if(view==='bandprobe')Object.assign(player,stageView(c))
    if(view==='dachterrasse')Object.assign(player,{x:22.43,z:c.b-.443,yaw:-2.601,pitch:-.226})
    if(view==='reisewecker')Object.assign(player,bedsideView(c))
    if(view==='flussbild')Object.assign(player,riverPrintView(c))
    if(view==='hotelfernseher')Object.assign(player,hotelTVView(c))
    if(view==='hotelzimmer')Object.assign(player,{x:c.x-.32,z:c.t+.61,yaw:2.994,pitch:-.152})
    if(view==='zimmerschluessel')Object.assign(player,keyView(c))
    if(view==='gaestebuch')Object.assign(player,receptionView(c))
    if(view==='restaurant')Object.assign(player,diningView(c))
    if(view==='samowar')Object.assign(player,teaView(c,innerWidth/innerHeight))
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
    if(view==='fernseher')Object.assign(player,{yaw:-2.045,pitch:-.4})
    else if(c?.k==='flat'&&view!=='hochhaus')Object.assign(player,{x:c.l+.72,z:c.t+.72,yaw:2.17,pitch:-.208})
  }else if(dest)Object.assign(player,dest)
  else if(plan)Object.assign(player,plan)
  else if(view==='plantisch')Object.assign(player,planTableView,{y:controlY})
  else if(Object.hasOwn(instrumentViews,view))Object.assign(player,instrumentViews[view],{y:controlY})
  else if(view==='leitwarte'||view==='leitwarte-1986')Object.assign(player,{x:7.2,z:38,y:controlY,yaw:Math.PI/2,pitch:-.04})
  else if(view==='unfallnacht'||view==='ruine'||view==='schutzhuelle'){
   const p=stops[1]
   Object.assign(player,{site:true,x:p.x,z:p.z,yaw:Math.atan2(p.tx-p.x,p.z-p.tz),pitch:p.pitch})
  }
  else if(view==='roter-wald')Object.assign(player,{site:true,x:-218,z:8,yaw:-1.48,pitch:.06})
  else if(view==='korridor')Object.assign(player,{x:54.4,z:49.4,y:controlY,yaw:-1.02,pitch:-.03})
  else if(view==='kuehlturm')Object.assign(player,{site:true,x:2144,z:-8,yaw:Math.atan2(2188-2144,-8+44),pitch:.24})
  else if(view==='pumpensaal'){
   const deck=levels.findIndex(f=>f.h===12.5)
   Object.assign(player,visit(deck,levels[deck].cells.find(c=>c.id==='402/4').idx))
  }
  else if(view==='schaltanlage'){
   Object.assign(player,{site:true,x:18,y:0,z:498,yaw:Math.PI-.25,pitch:.08})
  }
  else if(view==='leitwarte3'||slug==='leitwarte3-1986'){
   Object.assign(player,{x:104,z:43.2,y:controlY,yaw:0,pitch:-.04})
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
  // Resolve date and daylight before staging geometry, audio and traffic.
  day=sunlight??(at!==1||['evakuierung','krisenstab','roter-wald','autowerkstatt-1986'].includes(slug))
  sky=atmosphere(day,{...sky,light:+day,phase:day?0:.5,cycle:false})
  change(at,false)
  if(interactiveStops.some(stop=>stop.slug===view)&&!book.tourVisits.has(view)){
    book.tourVisits.add(view)
    book.save()
  }
  if(view==='gebaeude')showAtlas('homes')
  if(view==='block-4')showAtlas('block')
  if(view==='stadtplan')showAtlas('city')
  if(view==='gelaende')showAtlas('yard')
 }
 const current=()=>({name:locationName(player,era),value:encodeSpot(player,era,sky.cycle&&era!==1&&(openAir()||indoors())?sky.light>.5:day)})
 let nextSave=0,untouched=null
 function save(force=false){
   if(!force&&(!book.auto||!storage)||player.seated||player.flight||player.hop||player.gate)return false
   const point=current()
   if(!decodeSpot(point.value)||!force&&untouched===point.value)return false
   untouched=null
   book.last={...point,torch,weatherMode,zoom,sky:{...sky}}
   book.doors.clear()
   for(const [id,states] of rememberedDoors)book.doors.set(id,states.slice())
   book.save()
   return true
 }
 function restore(entry){
   const spot=decodeSpot(entry?.value)
   if(!spot)return false
   leave();closePassage();guidance.clear()
   if(archive.open)archive.close()
   if(dialog.open)comparison.close()
   if(chaptersDialog.open)chaptersDialog.close()
   if($('#journal').open)$('#journal').close()
   map.hidden=guide.hidden=panel.hidden=true
   if(entry===book.last){
     rememberedDoors.clear()
     for(const [id,states] of book.doors)rememberedDoors.set(id,states.slice())
     previous=''
     torch=entry.torch===true
     weather(Number.isInteger(entry.weatherMode)&&weatherNames[entry.weatherMode]?entry.weatherMode:0)
   }
   player={...spawn(),...spot.p}
   zoom=[1,1.59,1.8].includes(entry.zoom)?entry.zoom:1
   day=spot.day
   sky=entry===book.last?atmosphere(day,entry.sky):atmosphere(day,{...sky,light:+day,phase:day?0:.5,cycle:false})
   change(spot.era,false)
   if(!player.fly&&blocked({...player,landing:true},player.x,player.z,barriers,open)){
     takeOff(player)
     note('Standort blockiert · Im Flug geöffnet')
   }else note(entry===book.last?'Rundgang fortgesetzt':locationName(player,era))
   return true
 }
 const journal=placesMenu(book,{current,save,restore,route:markGoal,street:()=>player.city,
   leave:()=>{map.hidden=panel.hidden=guide.hidden=true;leave()}})
 function pinSpot(p,name){
   journal.open({pin:true,name,value:encodeSpot({...p,city:true,y:0,yaw:0,pitch:0},era,day)})
 }
 function launch(){
   const hash=location.hash
   const link=hash.startsWith('#ort=')?{value:hash.slice(5)}:null
   if(!restore(link||(!hash&&book.auto?book.last:null)))arrival(link?'galerie':hash.slice(1))
   untouched=hash?current().value:null
 }
 launch()
 window.addEventListener('pagehide',()=>save())
 window.addEventListener('hashchange',()=>{if(!failure.open)launch()})
 function toggleFlight(){
   if(player.seated)stand()
   if(!player.fly){
     closePassage()
     takeOff(player)
     sound.play('switch2',.19)
     note(touch?.active?'Tempo antippen zum Wechseln':'Flugmodus · 4 / 5 / 6 für das Tempo')
   }else{
     if(!land(player,barriers,open,era))return note('Landung blockiert · Freie Fläche suchen')
     sound.play('switch',.19)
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
   use:()=>door(),torch(){torch=!torch;sound.play(torch?'torch':'switch',.32)},menu:leave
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
   uiTask++
   guide.hidden=map.hidden=panel.hidden=true
   startSound()
   if(handheld){beginTouch();return}
   // Raw movement avoids the pointer acceleration of the system where the browser allows it.
   try{await canvas.requestPointerLock({unadjustedMovement:true})}
   catch{try{await canvas.requestPointerLock()}catch{note('Erneut klicken, um die Maus zu aktivieren')}}
 }
 const actions={...Object.fromEntries(ticketStops.map(t=>[t.target,'Zum Saal · Reihe '+t.row])),inspectStrips:'Papierstreifen vergrößern',coachLog:'Trainingsprotokoll öffnen',leaveStage:'Zurück in den Mittelgang',toDuty:'Zum Dienstzimmer',get toSwitch(){return era===2?'Zum Nachttisch':'Zum Ruftaster'},get wardCall(){return 'Ruf · Zimmer '+(player.floor*100+6)},toShelf:'Zum Aktenregal',toExtinguisher:'Zum Feuerlöscher',get toWallPhone(){return era===2?'Zur Telefonhalterung':'Zum Wandtelefon'},toCup:'Zur Tasse',toLogbook:'Zum Schichtbuch',toGulls:'Fliesenbild · Möwen',toSun:'Fliesenbild · Sonne',toLearner:'Zurück zum Lehrbecken',stellrad:'Zum Stellrad',sprungbrett:'Zum Sprungbrett',turmprofil:'Zum Turmprofil',toRing:'Zum Rettungsring',toBenchSeat:'Zur Sitzbank',toBench:'Zum Filmtisch',toProjector:'Zum Projektor',toTea:'Zum Teewagen',toDining:'Zum Speisesaal',toRoom414:'Zu Zimmer 414',toReception:'Zur Hotelrezeption',riverTrip:'Zum Schiffsanleger springen',readPlan:'Plantisch · Raumplan lesen',closeGate:'Tür schließen',openGate:'Tür öffnen',stand:'Aussteigen',gondola:'In die Gondel setzen',dodgem:'Am Lenkrad Platz nehmen',program:'Kasse · Räume und Geschichte',reception:'Rezeption · Zimmer und Geschichte',hotelLift:'Aufzug · Etage wählen',poolHistory:'Lasurnyj · Bahnen und Geschichte',hospitalHistory:'МСЧ-126 · Stationen und Quellen',controlHistory:'Leitwarte 4 · Instrumente und Quellen',hallHistory:'Reaktorhalle · Maße und Quellen',turbineHistory:'Maschinenhalle · Turbinen und Quellen',toHospitalMain:'Zum Hauptbau · Poliklinik & Stationen',toHospitalReception:'Zur Notaufnahme · Empfang',tvOff:'Fernseher ausschalten',tvOn:'Fernseher einschalten',deadTV:'Fernseher · kein Strom',street:'Tür nach draußen öffnen',storeys:'Etage wählen',house:'Tür öffnen',toPlans:'Block 4 · Zum Transportgang',toHall:'Zur Reaktorhalle',archive:'Aufzug · Planebene wählen',works:'Zum Kraftwerk',town:'Nach Prypjat',main:'Zum Goldenen Korridor',forecourt:'Zum Vorplatz',gate:'Eingang · Block 3',outside:'Zum Gelände',machines:'Zur Maschinenhalle',turbine:'Zum Goldenen Korridor',lift:'Aufzug · Etage wählen'}
 function stand(){
   const {oldYaw,oldPitch,instrument}=player.seated
   Object.assign(player,{yaw:oldYaw,pitch:oldPitch,seated:null})
   if(instrument){
     const {slug}=recordDestination('bandprobe',era)
     try{history.replaceState(null,'','#'+slug)}catch{}
   }else sound.play('buckle',.28)
 }
 function door(){
   if(player.fly)return note('Zum Interagieren zuerst landen')
   const action=interaction()
   if(action==='closeGate'||action==='openGate'){
     const d=gate.here?gate.to:gate.from
     if(gate.goal&&local(d,player.x,player.z)[1]<.35)return note('Einen Schritt zurücktreten')
     gate.goal=1-gate.goal;sound.door([player.x,1.36,player.z],!gate.goal);return
   }
   if(action==='inspectStrips')return notes('strips')
   if(action==='coachLog')return notes('coach')
   if(action==='trainingTimer'){
     lights.timer.press(performance.now())
     sound.play('relay',.22,lights.timer.dial.slice(0,3))
     return
   }
   if(action==='surgicalLight'){
     const lamp=lights.surgical
     lamp[3]=1-lamp[3]
     sound.play('relay',.22,lamp.slice(0,3))
     return
   }
   if(action==='filmLight'){
     const box=lights.lightbox
     box[3]=nextFilm[box[3]]
     sound.play('relay',.24,box.slice(0,3))
     return
   }
   if(action==='stageLight'){
     const [,code]=nextStageCue(player,lights.stage,era)
     lights.stage[3]=code
     sound.play('relay',.26)
     return
   }
   if(action==='stand'||action==='leaveStage')return stand()
   if(action==='gondola'||action==='dodgem'){
     const seat=seatAt(player)
     player.seated={...seat,oldYaw:player.yaw,oldPitch:player.pitch}
     releaseControls()
     player.bob=0
     player.yaw=seat.yaw
     player.pitch=seat.pitch
     sound.play('catch',.36)
     return
   }
   if(action==='reception'||action==='hotelLift'){
     if(era!==2)sound.bell(action==='reception'?[-10.78,1.34,-4.24]:[-15.99,1.48,-1.73])
     if(action==='reception')return notes()
     return showAtlas('homes')
   }
   if(action==='toShelf')return openRecord('aktenregal')
   if(action==='toExtinguisher'||action==='toWallPhone')return openRecord(action==='toExtinguisher'?'feuerloescher':'wandtelefon')
   if(action==='toCup'||action==='toLogbook')return openRecord(action==='toCup'?'schichttasse':'schichtbuch')
   if(action?.startsWith('saal-'))return openRecord(action)
   if(action==='toGulls')return openRecord('fliesenbild')
   if(action==='toSun')return openRecord('abendsonne')
   if(action==='toLearner')return openRecord('lehrbecken')
   if(Object.hasOwn(divingViews,action))return openRecord(action)
   if(action==='toRing'||action==='toBenchSeat')return openRecord(action==='toRing'?'rettungsring':'sporttasche')
   if(action==='toSwitch')return openRecord('ruftaster-'+player.floor)
   if(action==='toDuty')return openRecord(dutySlug(player.floor))
   if(action==='wardCall')return openRecord('station-'+(player.floor*100+6))
   if(action==='toBench'||action==='toProjector')return openRecord(action==='toBench'?'filmtisch':'projektor')
   if(action==='toTea'||action==='toDining')return openRecord(action==='toTea'?'samowar':'restaurant')
   if(action==='toRoom414')return openRecord('reisewecker')
   if(action==='toReception')return openRecord('gaestebuch')
   if(action==='riverTrip')return openRecord('bootsblick')
   if(action==='readPlan')return notes(true)
   if(action==='poolHistory'||action==='program'||action==='hospitalHistory'||action==='controlHistory'||action==='hallHistory'||action==='turbineHistory')return notes()
   if(action==='deadTV')return note('Das Gerät hat keinen Strom.')
   if(action==='tvOn'||action==='tvOff'){
     const set=receiverInView(player,barriers.receivers)
     tv=tv===set?null:set
     channel=1
     lights.screen=tv?[...tv.position,channel]:null
     sound.television(tv?.position)
     sound.play('relay',.34,set.position)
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
   sound.door([x,1.47+(activeDoors[i].y||0),z],!target[i])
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
   day=sky.cycle&&era!==1?sky.light<=.5:!day
   sky.cycle=false
   dateline()
   note(parting()?'27. April 1986 · Evakuierung':day?'Tageslicht · Ansicht':'Nacht · Ansicht')
 }
 $('#touchSound').onclick=toggleSound
 $('#touchZoom').onclick=toggleZoom
 $('#touchNight').onclick=toggleDay
 function optics(){
   skyLabels()
   guide.hidden=map.hidden=true
   panel.hidden=!panel.hidden
   if(!panel.hidden)leave()
 }
 $('#openLight').onclick=$('#closeLight').onclick=optics
 $('#backToView').onclick=enter
 function help(){leave();map.hidden=panel.hidden=true;guide.hidden=!guide.hidden}
 $('#openBlock').onclick=()=>showAtlas('block')
 $('#openCity').onclick=()=>showAtlas('city')
 $('#openPlan').onclick=plan;mini.onclick=plan
 $('#openLevels').onclick=()=>player.city||indoors()?showAtlas('homes'):directory()
 // The click generated after a touch interaction must not close the map it just opened.
 canvas.onclick=()=>{if(!handheld||(!playing()&&map.hidden&&guide.hidden&&panel.hidden))enter()}
 $('#enter').onclick=enter;$('#help').onclick=help;$('#close').onclick=help
 $('#time').onclick=()=>change((era+1)%3)
 document.addEventListener('pointerlockchange',()=>{
   releaseControls()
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
  if(failure.open||journal.active())return
  const code=journal.code(e.code)
  if(code==='Escape')uiTask++
  if(chaptersDialog.open){
    if(code==='Digit0'&&!e.repeat&&e.target.type!=='search')chaptersDialog.close()
    return
  }
  if(archive.open){
    if(code==='KeyQ'&&!e.repeat)archive.close()
    return
  }
  if(dialog.open){
    if(code==='KeyX'&&!e.repeat)comparison.close()
    return
  }
  if(e.target.tagName==='INPUT'&&e.target.type==='search'){
    if(code==='Escape'&&!e.isComposing&&!e.target.value){
      e.preventDefault()
      e.target.blur();map.hidden=true
    }
    return
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  if(code==='Digit9'){e.preventDefault();journal.open();return}
  if(code==='Digit0'){e.preventDefault();openChapters();return}
  if(code==='KeyQ'){e.preventDefault();notes();return}
  if(code==='KeyX'){e.preventDefault();compare();return}
  if(code==='KeyI'){optics();return}
  if(e.key.toLowerCase()==='z'){weather((weatherMode+1)%weatherNames.length);return}
  if(!panel.hidden){
    if(code==='Escape')panel.hidden=true
    return
  }
  if(code==='KeyM'){plan();return}
  if(code==='KeyU'){
    if(!map.hidden&&map.dataset.mode==='homes')map.hidden=true
    else showAtlas('homes')
    return
  }
  if(code==='KeyO'||code==='KeyJ'){
    const page=code==='KeyJ'?'city':'block'
    if(!map.hidden&&map.dataset.mode===page)map.hidden=true
    else showAtlas(page)
    return
  }
  if(code==='KeyN'){mini.hidden=!mini.hidden;return}
  if(code==='KeyP'){directory();return}
  if(!map.hidden){
   if(code==='Escape')map.hidden=true
   if(code==='KeyG')jump(1)
   if(code==='KeyR')jump(0)
   return
  }
  if(code==='KeyH'){help();return}
  if(code==='Escape'){guide.hidden=true;return}
  if(!guide.hidden)return
  if(code==='Digit4'&&!player.fly){
    if(era!==2&&interaction()==='toProjector')return notes('film')
    if(tv)tuneReceiver()
    else if(lights?.timer?.running)markSplit()
  }
  if(code==='KeyT')change((era+1)%3)
  if(/^Digit[123]$/.test(code))change(+code.slice(-1)-1)
  if(code==='KeyC')toggleZoom()
  if(code==='KeyB'){toggleCamera();note(look.bodycam?'Bodycam':'Augenhöhe · Ruhige Kamera')}
  if(code==='KeyR')jump(0)
  if(code==='KeyG')jump(1)
  if(code==='KeyL')toggleDay()
  if(player.fly&&/^Digit[456]$/.test(code)){
    player.speedMode=Number(code.slice(-1))-4
    lastReading=-Infinity
    return
  }
  if(code==='KeyF')return toggleFlight()
  if(e.key.toLowerCase()==='y'){torch=!torch;sound.play(torch?'torch':'switch',.32);note('Taschenlampe '+(torch?'an':'aus'))}
  if(code==='KeyK')toggleSound()
  if(code==='KeyV')journal.wide()
  if(code==='KeyE')door()
  if(code==='Enter'&&!playing()){e.preventDefault();enter()}
  if(code==='Space'&&e.target===use)return
  if(code==='Space'){e.preventDefault();if(player.seated)stand();if(!player.fly)player.wish=.16}
  if(player.seated&&['KeyW','KeyA','KeyS','KeyD'].includes(code))stand()
  keys.add(code)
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
   if(document.hidden){
     save();releaseControls()
     sound.ctx?.suspend()
   }
   else if(!failure.open&&sound.ctx)startSound()
 })
 document.addEventListener('keyup',e=>{
  // Otherwise the last clicked button would react to the space bar.
  if(e.code==='Space'&&(playing()||e.target.tagName!=='BUTTON'))e.preventDefault()
  keys.delete(journal.code(e.code))
 })
 // Development hook (?lab): fixed viewpoints and time steps for image checks.
 const lab=new URLSearchParams(location.search).has('lab')?globalThis.lab={renderer,sound,sky:()=>({...sky}),duty:()=>duty,folk:()=>inhabitants(),look,arrival,jump,change,player:()=>player,view:null,step:0,walk:null,times:[]}:null
 const locationLabel=$('#location'),sectorLabel=$('#sector')
 const use=$('#use'),useLabel=$('#use span'),tuner=$('#tvTune')
 const splitTime=$('#splitTime'),splitLabel=$('#splitTime span')
 function markSplit(){
   if(!lights?.timer?.running||interaction()!=='trainingTimer')return
   lights.timer.mark(performance.now())
   sound.play('relay',.18,lights.timer.dial.slice(0,3))
 }
 splitTime.onclick=()=>{splitTime.blur();if(era!==2&&interaction()==='toProjector')return notes('film');markSplit()}
 const channelNames=['Farbbalken','Prüfraster','Bildrauschen']
 function tuneReceiver(){
   if(!tv||interaction()!=='tvOff')return
   channel=channel%3+1
   lights.screen=[...tv.position,channel]
   sound.television(tv.position,channel)
   sound.play('relay',.24,tv.position)
 }
 tuner.onclick=()=>{tuner.blur();tuneReceiver()}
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
    if(!splitTime.hidden)splitTime.hidden=true
    if(!tuner.hidden)tuner.hidden=true
    if(!use.hidden)use.hidden=true
    return
  }
  const action=interaction(),i=action||player.site?-1:nearest(player)
  const film=action==='toProjector'&&era!==2
  const split=film?'Film ansehen':action==='trainingTimer'?lights.timer.splitLabel:''
  if(splitTime.hidden===!!split)splitTime.hidden=!split
  if(split){
    const enabled=film||lights.timer.running
    if(splitTime.disabled===enabled)splitTime.disabled=!enabled
    if(splitLabel.textContent!==split)splitLabel.textContent=split
  }
  if(tuner.hidden!==(action!=='tvOff'))tuner.hidden=action!=='tvOff'
  if(!tuner.hidden&&tuner.dataset.channel!==String(channel)){
    tuner.dataset.channel=String(channel)
    tuner.querySelector('span').textContent='Umschalten · '+channelNames[channel%3]
  }
  const d=activeDoors[i]
  const visible=!!action||i>=0&&((d.x-player.x)*dir[0]+(d.z-player.z)*dir[2])>-.1
  if(use.hidden===visible)use.hidden=!visible
  if(!visible)return
  use.classList.toggle('ride',action==='stand'||action==='dodgem'||action==='gondola')
  if(action==='stageLight'){
    const code=String(lights.stage[3])
    if(use.dataset.cue!==code){
     const current=stageCues.find(([,value])=>value===lights.stage[3])[0]
     const next=nextStageCue(player,lights.stage,era)[0]
     use.dataset.cue=code
     useLabel.textContent=current+' → '+next
     use.setAttribute('aria-label','Bühnenlicht von '+current+' auf '+next+' wechseln')
    }
    return
  }
  if(use.dataset.cue){
    delete use.dataset.cue
    use.removeAttribute('aria-label')
  }
  use.classList.toggle('filmLight',action==='toGulls'||action==='toSun'||action==='toLearner'||action==='surgicalLight'||action==='filmLight'||action==='trainingTimer'||action==='inspectStrips'||action==='coachLog'||action==='toCup'||action==='toLogbook'||action==='toRing'||action==='toBenchSeat'||action==='wardCall'||action==='toBench'||action==='toProjector'||action==='toTea'||action==='toDining'||action==='toReception'||action==='riverTrip'||action==='leaveStage')
  if(action==='trainingTimer'){
   const label=lights.timer.label(performance.now())
   if(useLabel.textContent!==label)useLabel.textContent=label
   return
  }
  const label=action==='surgicalLight'?(lights.surgical[3]?'OP-Leuchte ausschalten':'OP-Leuchte einschalten'):action==='filmLight'?'Leuchtkasten → '+filmSettings[nextFilm[lights.lightbox[3]]]:action==='house'?nearbyHouse(player).title+' · Tür öffnen':action?actions[action]:target[i]?'Tür schließen':indoors()||player.plan!=null?'Tür öffnen':i===2?'Goldener Korridor':i===0?(player.z<22?'Zum Treppenhaus':'Zur Reaktorhalle'):'Tür öffnen'
  if(useLabel.textContent!==label)useLabel.textContent=label
 }
 const roomsInView=createRoomVisibility()
 let lastMapFrame=-Infinity
 const readPad=gamepad()
 let checkPad=true
 window.addEventListener('gamepadconnected',()=>{checkPad=true})
 function controller(dt,enabled){
   if(!checkPad)return keys
   let pad
   try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')}catch{}
   checkPad=!!pad
   const input=readPad(pad,(enabled||journal.active())&&document.hasFocus()&&!document.hidden)
   if(journal.active()){
     if(input?.places)$('#journal').close()
     return keys
   }
   if(!input)return keys
   if(input.places){journal.open();return keys}
   if(input.map){plan();return keys}
   if(input.menu){if(playing())leave();else enter();return keys}
   if(!map.hidden||!panel.hidden||!guide.hidden)return keys
   if(input.fly)toggleFlight()
   if(input.use)door()
   if(input.jump){if(player.seated)stand();else player.wish=.16}
   player.yaw+=dt*input.yaw*2.5
   player.pitch=clamp(player.pitch+dt*input.pitch*1.6,-1.5,1.5)
   const merged=new Set(keys)
   merged.stick=keys.stick||input.move
   if(input.run)merged.add('ShiftLeft')
   if(input.up)merged.add('TouchUp')
   if(player.seated&&input.move.some(Boolean))stand()
   return merged
 }
 function tick(now){
  if(failure.open)return
  if(dialog.open||archive.open||chaptersDialog.open||journal.active()){controller(0,false);last=now;requestAnimationFrame(tick);return}
  // No active controls behind a modal. Only refresh the obscured view at 8 Hz.
  if((!map.hidden||!guide.hidden)&&now-lastMapFrame<125){requestAnimationFrame(tick);return}
  lastMapFrame=now
  const gap=(now-last)/1000,dt=clamp(gap,.0001,.08)
  elapsed+=lab?.step||dt;last=now
  if(lab)lab.times.push(now)
  advanceSky(sky,weatherMode,lab?.step||dt,day,era)
  rainfall=sky.rain<.001?0:sky.rain
  if(!panel.hidden&&now>=nextSkyLabel){skyLabels();nextSkyLabel=now+250}
  if(movingDoors.size){
    const step=1.45*dt
    for(const i of movingDoors){
      const delta=target[i]-open[i]
      if(Math.abs(delta)<=step){
        open[i]=target[i]
        movingDoors.delete(i)
      }else open[i]+=Math.sign(delta)*step
    }
    if(movingDoors.size)renderer.doors(activeLeaves(era,movingLeaf),false,movingDoors,stillLeaves)
    else renderer.doors(activeLeaves(),true)
  }
  player.yaw+=(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*dt*1.65
  player.pitch=clamp(player.pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*1.21,-1.5,1.5)
  const oldX=player.x,controls=controller(dt,true)
  if(!player.seated)advance(player,controls,dt,barriers,open,era,steel=>{
    const surface=indoors()?'room':player.city?citySurface(player.x,player.z):player.site?'paving':steel?'steel':'concrete'
    sound.step(surface,openAir()?sky.wet:0)
  })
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
  sound.update(eye,dir,openAir(),rainfall,sky.wind,gate?.amount||0)
  showLocation()
  if(now>nextSave){nextSave=now+5000;save()}
  if(!lab&&loading.hidden&&era===1&&!day&&(player.city||indoors()))hints.hint('evac-tip','26. April 1986 · Taste L zeigt die Evakuierung am 27. April')
  showInteraction(dir)
  showFlight(now)
  const radarVisible=!mini.hidden&&map.hidden&&guide.hidden
  const route=map.hidden&&guide.hidden&&panel.hidden?guidance.read(player,barriers):null
  const walk=walking.update(player,era,day)
  if(pendingCityLine){
    if(map.hidden||map.dataset.mode!=='city')pendingCityLine=null
    else if(walk){pendingCityLine(walk);pendingCityLine=null}
  }
  showGoal(mini.hidden?null:route,walk)
  if(radarVisible)updateMini(player,barriers,open,plots,era,now,route||(player.waypoint?walk:null))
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
    sound.life(around?heard(around,eye):null,eye,{birds:openAir()&&era!==1||lively?sky.light*(1-.74*rainfall)*(1-.55*sky.wind)*(era===2?1.4:1):0,music:lively&&!column&&Math.hypot(eye[0]-62,eye[2]+42)<190?[62,6,-42]:null,clink:cast.shown&&indoors()&&era!==2&&/Speisesaal|Küche|Café/.test(lastLocation),radiation:rad})
  }
  const cell=!indoors()&&!player.city&&!player.site&&player.plan!=null?roomAt(player):null
  renderer.limit(cell?roomsInView(levels[player.plan],cell.idx,open):null)
  lights?.timer?.read(performance.now())
  renderer.render(eye,dir,era,torch,elapsed,lab?.step||dt,look.bodycam,roll,openAir(),day,zone(),lights,rainfall,zoom,sky)
  if(!panel.hidden)showSize(canvas)
  requestAnimationFrame(tick)
 }
 progress.set('world',1);progress.say('Licht und Schatten');await progress.breathe()
 await renderer.ready(openAir(),zone())
 progress.set('area',1);await progress.breathe()
 if(failure.open)return
 tick(performance.now())
 progress.set('frame',1)
 // Let the first scene paint before decoding the 34 optional material maps.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{renderer.refine();warmStreets()}))
 hud.hidden=false
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)loading.hidden=true
 else{
   loading.classList.add('done')
   setTimeout(()=>{loading.hidden=true},quickStart?170:450)
 }
 if(!lab&&!location.hash)setTimeout(()=>hints.hint('welcome','0 Stationen · X Zeitvergleich · H Steuerung'),700)
}
start().catch(error=>{console.error(error);showFailure(error)})
