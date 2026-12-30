import {startingBlocks,divingViews} from './azure.js'
import {places} from './prypjat.js'
import {postcard} from './polissya.js'
import {outsideViews,aisles,ticketStops} from './energetik.js'
import {parkViews} from './park.js'
import {hospitalViews,dutySlug} from './hospital.js'
import {cafeViews} from './cafe.js'
import {cinemaViews} from './cinema.js'
import {fireViews} from './firehouse.js'
import {schoolViews} from './school.js'
import {commerceViews} from './commerce.js'
import {civicViews} from './civic.js'
import {yanivViews} from './yaniv.js'
import {skylineViews} from './skyline.js'
import {districtsViews} from './districts.js'
import {mosaicsViews} from './mosaics.js'
import {civicSchoolsViews} from './civic-schools.js'

// The three desks follow the same arc as the console segments in control-room.js.
// Allow enough space for both the occupied and the abandoned chair positions.
export const planTableView={x:6.32,z:33.6,yaw:-Math.PI/2,pitch:-.663}
const deskView=t=>({x:11.4+1.35*Math.cos(t),z:38+1.35*1.12*Math.sin(t),yaw:Math.PI/2+t,pitch:-.33})
export const instrumentViews={
 aktenregal:{x:5.89,z:42.6,yaw:-Math.PI/2,pitch:-.28},
 wandtelefon:{x:5.08,z:41.46,yaw:-Math.PI/2,pitch:-.12},
 feuerloescher:{x:5.08,z:40.60,yaw:-Math.PI/2,pitch:-.48},
 'pult-links':deskView(-.98),
 'pult-mitte':deskView(0),
 schichtbuch:{x:13.68,z:37.05,yaw:1.61,pitch:-.99},
 schichttasse:{x:13.56,z:39.65,yaw:1.01,pitch:-.79},
 'pult-rechts':deskView(.98),
 schreiber:{x:18.27,z:35.24,yaw:1.08,pitch:0},
 kanaltafel:{x:17.8,z:38,yaw:Math.PI/2,pitch:-.06},
 zeigertafel:{x:16.4,z:34.7,yaw:Math.PI/4,pitch:-.06}
}

// Rooms with an address of their own: building, storey, kind of room.
export const homes={schwimmbad:[0,0,'pool'],trainingsuhr:[0,0,'pool'],sporttasche:[0,0,'pool'],rettungsring:[0,0,'pool'],trainertisch:[0,0,'pool'],sprungturm:[0,0,'pool'],fensterfront:[0,0,'pool'],badegalerie:[0,1,'pool'],fliesenbild:[0,0,'learner'],abendsonne:[0,0,'learner'],lehrbecken:[0,0,'learner'],turnhalle:[0,0,'gym'],duschen:[0,0,'showers'],energetik:[1,0,'cinema'],bandprobe:[1,0,'cinema'],buehnenorgel:[1,0,'cinema'],schlagzeug:[1,0,'cinema'],lichtbruecke:[1,0,'cinema'],filmraum:[1,1,'projection'],filmtisch:[1,1,'projection'],projektor:[1,1,'projection'],palastfoyer:[1,0,'foyer'],kasse:[1,0,'tickets'],tanzsaal:[1,1,'dance'],sporthalle:[1,1,'court'],tribuene:[1,2,'stand'],kleinbecken:[1,0,'plunge'],boxen:[1,0,'boxing'],bibliothek:[1,0,'reading'],polissja:[2,0,'foyer'],zimmerschluessel:[2,0,'foyer'],gaestebuch:[2,0,'foyer'],hotelzimmer:[2,4,'hotel'],reisewecker:[2,4,'hotel',14],flussbild:[2,4,'hotel',14],hotelfernseher:[2,4,'hotel',14],hotelflur:[2,4,'stair'],dachterrasse:[2,7,'stair'],restaurant:[2,0,'cafe'],samowar:[2,0,'cafe'],wohnung:[3,3,'flat'],fernseher:[3,3,'flat'],kino:[4,0,'cinema'],vorfuehrraum:[4,1,'projection'],cafe:[5,0,'cafe'],cafegalerie:[5,1,'cafe'],klinik:[6,1,'ward'],station:[6,1,'ward'],klinikfoyer:[6,0,'foyer'],behandlung:[6,0,'surgery'],instrumentenwagen:[6,0,'surgery'],roentgen:[6,0,'xray'],leuchtkasten:[6,0,'xray'],empfang:[12,0,'triage'],schleuse:[12,0,'sluice'],konzertsaal:[14,1,'rehearsal'],fahrzeughalle:[15,0,'work'],schule:[7,1,'class'],aula:[7,1,'rehearsal'],chemieraum:[7,1,'class'],wartehalle:[8,0,'station'],schalterhalle:[9,0,'post'],vermittlung:[9,1,'work'],verkaufshalle:[11,0,'shop'],werkhalle:[10,0,'work'],dosimetrie:[10,2,'pharmacy'],krisenstab:[16,2,'rehearsal'],awanhard:[17,0,'gym'],gastronom:[18,0,'shop'],apotheke:[19,0,'shop'],olympia:[20,0,'cafe'],bahnhofshalle:[21,0,'station'],kindergarten:[22,0,'nursery'],gewaechshaus:[23,0,'garden'],entbindung:[24,1,'ward'],kinderklinik:[25,1,'clinic'],bootshaushalle:[26,0,'work'],zivilschutz:[27,0,'class'],physikraum:[27,0,'class'],labor:[28,0,'class'],radugahalle:[29,0,'shop'],buchhandlung:[31,0,'shop'],baeckerei:[32,0,'shop'],kinderwelthalle:[33,0,'shop'],gesundheitsamt:[34,0,'ward'],infektion:[35,0,'ward'],wohnheimkueche:[36,0,'hotel'],wohnheim:[36,0,'hotel'],miliz:[37,0,'office'],moebelhaus:[38,0,'shop'],schulbibliothek:[39,0,'class'],werkunterricht:[40,0,'class'],biologieraum:[41,0,'class'],speisekombinat:[42,0,'cafe'],autowerkstatt:[43,0,'work'],spezialisten:[44,0,'hotel'],hochhaus:[45,15,'flat'],aufzugshalle:[45,0,'stair'],grossgewaechshaus:[46,0,'garden'],garagen:[47,0,'work'],trainingshalle:[48,0,'station'],sprecherkabine:[48,1,'station'],elektrowaren:[49,0,'shop'],zahnklinik:[50,0,'clinic'],milchbar:[51,0,'shop'],brotfabrik:[52,0,'work'],dienstleistung:[53,0,'work'],physiotherapie:[54,0,'clinic'],berjoska:[55,0,'shop'],waescherei:[56,0,'work'],okean:[57,0,'shop'],haushaltswaren:[58,0,'shop'],blumenladen:[59,0,'shop'],jugendcafe:[60,0,'cafe'],sportcafe:[61,0,'cafe'],zentrallager:[62,0,'store'],sportwaren:[63,0,'store'],kunstschule:[64,0,'class'],platzrestaurant:[65,0,'cafe'],textilhaus:[66,0,'shop'],druckerei:[67,0,'work'],sanitaetslager:[68,0,'store'],umspannwerk:[69,0,'work'],konditorei:[70,0,'cafe'],melodija:[71,0,'shop'],baustofflager:[72,0,'store'],stadtarchiv:[73,0,'store'],schuhhaus:[74,0,'shop'],juwelier:[75,0,'shop'],gaestehaus:[76,0,'foyer'],lokwerkstatt:[77,0,'work'],betonwerk:[78,0,'work'],wasserrettung:[79,0,'work'],schreibwaren:[80,0,'shop'],kesselhaus:[81,0,'work'],kuehlhaus:[82,0,'store'],blutspende:[83,0,'clinic'],lebensmittelbasis:[84,0,'store'],reinigung:[85,0,'store'],reparaturhof:[86,0,'store'],wasserwerk:[87,0,'work'],stadtbibliothek:[88,0,'store'],rosenhaus:[89,0,'garden'],ruderhalle:[90,0,'store'],trafostation:[91,0,'work'],passage:[92,0,'shop'],palmenhaus:[93,0,'garden'],sparkasse:[94,0,'office'],stahlbau:[95,0,'work'],elektronikwerk:[96,0,'work'],rohrkombinat:[97,0,'work'],uferwohnheim:[98,0,'foyer'],sputnik:[99,0,'store'],diagnostik:[100,0,'ward'],jugendklub:[101,0,'store'],volksgericht:[102,0,'office'],bauleitung:[103,0,'office']}

// Use the same Block 4 positions for shader selection and placement.
const plans={
 'barboter':{plan:0,site:false,x:3,y:0,z:34.4,yaw:0,pitch:-.05},
 'unterreaktor':{plan:3,site:false,x:-1.5,y:0,z:2.2,yaw:1.88,pitch:.02},
 'korium':{plan:2,site:false,x:-3.0,y:0,z:-12.2,yaw:0,pitch:-.12},
 'separatoren':{plan:8,site:false,x:-15.8,y:0,z:-18.5,yaw:Math.PI/2,pitch:.04},
 'filterstation':{plan:17,site:false,x:52.0,y:0,z:15.0,yaw:-Math.PI/2,pitch:-.05},
 'messraum':{plan:3,site:false,x:-9.5,y:0,z:-15.2,yaw:1.95,pitch:-.05},
 'verteiler':{plan:4,site:false,x:-9.8,y:0,z:-15.5,yaw:Math.PI/2,pitch:.05},
 'geblaesehalle':{plan:15,site:false,x:48.0,y:0,z:-3.2,yaw:0,pitch:-.03},
 'saor':{plan:0,site:false,x:25.4,y:0,z:33.8,yaw:.22,pitch:-.05},
 'kranantrieb':{plan:10,site:false,x:-22.4,y:0,z:-6.8,yaw:3.45,pitch:-.07},
 'schaltwarte':{plan:13,site:false,x:-13.8,y:0,z:21.2,yaw:1.18,pitch:-.05},
 'deaerator':{plan:6,site:false,x:9.8,y:0,z:-17.4,yaw:-1.82,pitch:-.03},
 'armaturen':{plan:7,site:false,x:-22.3,y:0,z:-9.8,yaw:2.86,pitch:-.04},
 'blockdosimetrie':{plan:3,site:false,x:24.2,y:0,z:-26.4,yaw:-.28,pitch:-.05},
 'wartungshalle':{plan:8,site:false,x:-16.6,y:0,z:-9.8,yaw:2.75,pitch:-.05},
 'zuluft':{plan:9,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.03},
 'motorensaal':{plan:16,site:false,x:48,y:0,z:26.8,yaw:0,pitch:-.03},
 'filterhalle':{plan:5,site:false,x:-10.2,y:0,z:-17.6,yaw:1.92,pitch:-.04},
 'kanalpruefung':{plan:7,site:false,x:-9.8,y:0,z:-16.2,yaw:1.95,pitch:-.04},
 'antriebssaal':{plan:15,site:false,x:48,y:0,z:3.2,yaw:Math.PI,pitch:-.03},
 'drainage':{plan:1,site:false,x:13.8,y:0,z:10.4,yaw:1.25,pitch:-.04},
 'mechanik':{plan:4,site:false,x:26.0,y:0,z:-8.2,yaw:-.22,pitch:-.04},
 'filtergang':{plan:12,site:false,x:40.4,y:0,z:3.2,yaw:3.32,pitch:-.04},
 'luftkanaele':{plan:8,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.03},
 'elektrowerkstatt':{plan:2,site:false,x:16.2,y:0,z:9.8,yaw:-.38,pitch:-.05},
 'telemetrie':{plan:10,site:false,x:24.5,y:0,z:-19.2,yaw:-.42,pitch:-.04},
 'zuluft43':{plan:11,site:false,x:-15.2,y:0,z:-29.4,yaw:1.38,pitch:-.02},
 'speisewassermess':{plan:6,site:false,x:22.4,y:0,z:0,yaw:Math.PI/2,pitch:-.04},
 'dekonwerkstatt':{plan:8,site:false,x:22.8,y:0,z:-8.2,yaw:1.45,pitch:-.06},
 'sanitaerschleuse':{plan:8,site:false,x:22.4,y:0,z:14.0,yaw:Math.PI/2,pitch:-.05},
 'messraum-sued':{plan:3,site:false,x:-9.5,y:0,z:15.2,yaw:1.19,pitch:-.05},
 'kranwerkstatt':{plan:10,site:false,x:24.5,y:0,z:17.5,yaw:0,pitch:-.04},
 'zuluft-sued':{plan:9,site:false,x:-15.2,y:0,z:29.4,yaw:1.76,pitch:-.03},
 'abluft55':{plan:15,site:false,x:58.2,y:0,z:33.5,yaw:-1.42,pitch:-.02},
 'pumpenschicht':{plan:4,site:false,x:25.8,y:0,z:-17.6,yaw:.12,pitch:-.04},
 'armaturenwerkstatt':{plan:2,site:false,x:22.4,y:0,z:-30.0,yaw:Math.PI/2,pitch:-.05},
 'entgaserwarte':{plan:6,site:false,x:22.4,y:0,z:-15.0,yaw:Math.PI/2,pitch:-.04},
 'filter50':{plan:14,site:false,x:52.4,y:0,z:-15.0,yaw:-Math.PI/2,pitch:-.04},
 'elektro43':{plan:11,site:false,x:25.0,y:0,z:-19.2,yaw:-.38,pitch:-.04},
 'antrieb50':{plan:14,site:false,x:52.4,y:0,z:-5.0,yaw:-Math.PI/2,pitch:-.04},
 'barbotermess':{plan:1,site:false,x:-16.4,y:0,z:3.0,yaw:1.15,pitch:-.04},
 'abluft0':{plan:0,site:false,x:16.0,y:0,z:23.5,yaw:-.42,pitch:-.04},
 'pumpen6':{plan:2,site:false,x:16.2,y:0,z:28.0,yaw:-1.05,pitch:-.04},
 'dachmess':{plan:13,site:false,x:10.0,y:0,z:21.4,yaw:0,pitch:-.04},
 'kabelraum':{plan:5,site:false,x:-22.6,y:0,z:-13.5,yaw:-1.18,pitch:-.04},
 'tankkammer':{plan:12,site:false,x:43.4,y:0,z:-21.0,yaw:Math.PI/2,pitch:-.04},
 'schlotgalerie':{plan:16,site:false,x:39.5,y:0,z:-15.0,yaw:-.42,pitch:-.04},
}
for(const {id} of ticketStops)homes[id]=[1,0,'tickets']
const directoryRooms={}
for(let row=1;row<=20;row++)for(const [side,name] of aisles.entries()){
 directoryRooms['saal-'+row+'-'+name]=[1,0,'cinema',row,side]
}
// Individual addresses preserve the existing #hotelzimmer view of room 414.
for(let f=1;f<=5;f++)for(let guest=1;guest<=16;guest++){
 directoryRooms['zimmer-'+(100*f+guest)]=[2,f,'hotel',guest]
}
for(let floor=1;floor<=4;floor++)directoryRooms[dutySlug(floor)]=[6,floor,'duty']
for(let floor=1;floor<=4;floor++)for(let ward=1;ward<=9;ward++){
 directoryRooms['station-'+(100*floor+ward)]=[6,floor,'ward',ward]
}
for(let floor=1;floor<=4;floor++)directoryRooms['ruftaster-'+floor]=[6,floor,'ward',6]
for(const key of Object.keys(divingViews))directoryRooms[key]=[0,0,'pool']
for(const block of startingBlocks)directoryRooms[block.slug]=[0,0,'pool',block]
Object.assign(homes,directoryRooms)
// Directory links and the river excursion accept date suffixes. Other scenes may carry
// their own lighting or a dedicated accident viewpoint.
const directoryViews=new Set([...Object.keys(instrumentViews),...Object.keys(directoryRooms)])
export const isDirectoryView=id=>directoryViews.has(id)
const datedViews=new Set([...ticketStops.map(t=>t.id),'lehrbecken','fliesenbild','abendsonne','samowar','restaurant','sporttasche','rettungsring','filmtisch','projektor','trainertisch','trainingsuhr','flussbild','reisewecker','zimmerschluessel','gaestebuch','hotelfernseher','bootsblick','buehnenorgel','schlagzeug','bandprobe','station','behandlung','instrumentenwagen'])
export const supportsDate=id=>isDirectoryView(id)||datedViews.has(id)
export function arrivalView(slug){
 if(slug==='autowerkstatt-1986')return 'autowerkstatt'
 if(slug.endsWith('-1986')&&supportsDate(slug.slice(0,-5)))return slug.slice(0,-5)
 return slug.replace(/-2019$/,'')
}
export function blockView(view){
 const key=view.replace(/-1986$/,'')
 return Object.hasOwn(plans,key)?plans[key]:null
}
const collections=[parkViews,outsideViews,hospitalViews,cafeViews,cinemaViews,fireViews,schoolViews,commerceViews,civicViews,yanivViews,skylineViews,districtsViews,mosaicsViews,civicSchoolsViews]
const landmark={zentrum:0,busbahnhof:10,stadion:5,ortseinfahrt:17,evakuierung:0}
export function cityView(view){
 for(const collection of collections)if(Object.hasOwn(collection,view))return collection[view]
 if(view==='wachschicht')return fireViews.feuerwache
 if(view==='hotelplatz')return postcard(-.73,87.47,.004,.125)
 if(view==='kolonnade')return postcard(-10,68,.187,.082)
 return Object.hasOwn(landmark,view)?places[landmark[view]]:null
}
export const yard=new Set(['unfallnacht','ruine','schutzhuelle','roter-wald','kuehlturm','schaltanlage','maschinenhalle','maschinenhalle-1986'])
export function openingArea(slug){
 const view=arrivalView(slug)
 if(view==='dachterrasse')return [true,2]
 if(Object.hasOwn(homes,view))return [false,3]
 if(cityView(view))return [true,2]
 if(view==='pumpensaal'||blockView(view))return [false,1]
 return [yard.has(view),0]
}
