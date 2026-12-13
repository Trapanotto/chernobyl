// Local metre coordinates. Origin at Unit 4, +x east and +z south.
// See SOURCES.md for the drawing references, assumptions and accuracy limits.
export const dimensions = Object.freeze({
  centralHall:{width:24,length:80,clear:35,floor:35.5},
  pair:{width:160,depth:72,roof:49.6,ridge:71.5},
  machines:{west:-124,length:750,front:53,width:51,roof:32.7,deck:12},
  arch:{span:257,height:108,length:162,x:-37,z:6},
  stack:{old:150,new:125}
})
export const {west,length,front,width,deck}=dimensions.machines
export const east=west+length, back=front+width
export const northEntrance={x:124,z:-36}
// GRS 121 Fig. 1-3, p. 7. Coordinates relative to the crop (480,552) of
// PDF page 20 at 2900 px height. North points left. Both axes are fitted
// independently to the turbine hall, never to a presumed surveyed grid.
const sx=dimensions.machines.length/(1182-424),sz=width/(503-449)
export const fromPlan=(col,row)=>[west+(1182-row)*sx,front+(col-449)*sz]
// [legend ID, name, left, top, right, bottom, indicative height]
const traces=[
 [1,'Lagerhalle',38,1186,77,1239,18],
 [2,'Abfalllager',195,1103,245,1210,23],
 [5,'Nebenbau Block 3',317,964,345,1028,23],
 [7,'Asphaltwerk',35,782,81,893,12],
 [8,'Dieselhalle West',188,803,257,836,17],
 [8,'Dieselhalle Ost',238,453,264,550,17],
 [9,'Gaswerk West',306,696,331,829,13],
 [9,'Gaswerk Ost',302,460,331,525,13],
 [11,'Werkstatt',81,596,153,621,10],
 [12,'Magazin',85,499,149,546,12],
 [13,'Wasseraufbereitung',238,649,260,732,21],
 [14,'Gasspeicher',202,621,239,650,10],
 [15,'Montagehalle',70,189,103,260,24],
 [16,'Verwaltung',310,260,417,317,25],
 [17,'Haupteingang',442,203,467,329,11],
 [19,'Kompressorhaus',342,424,389,447,11],
 [20,'Zwischenbau',345,1018,449,1043,39],
 [0,'Werkstatt',188,871,214,922,10],
 [0,'Werkstatt',224,871,249,922,10],
 [0,'Materiallager',38,460,71,507,9],
 [0,'Lager',77,1193,96,1250,7],
 [0,'Nebengebäude',35,285,53,335,13],
 [0,'Wasserwerk',306,185,328,236,15],
 [0,'Werkhalle',360,203,381,232,8],
 [0,'Halle',342,750,360,785,16],
 [0,'Halle',395,775,435,800,15],
 [0,'Werkstatt',35,189,53,232,8],
 [0,'Werkstatt',38,550,57,571,9],
 [0,'Lager',88,782,121,850,7],
 [0,'Nebengebäude',206,239,228,317,12],
 [0,'Nebengebäude',238,224,264,317,12],
 [0,'Lager',99,396,114,436,8],
 [0,'Lager',99,450,114,483,8],
 [0,'Lager',131,428,149,457,8],
 [0,'Nebenbau',388,836,421,893,15],
 [0,'Nebengebäude',403,185,425,196,6],
 [0,'Werkhalle',474,203,496,232,10]
]
export const annexes=traces.map(([id,name,l,t,r,b,h])=>{
 const [x,z]=fromPlan((l+r)/2,(t+b)/2)
 return {id,name,x,z,w:(b-t)*sx,d:(r-l)*sz,h}
})
export const roads=[
 [-196,-96,887,-96],[-196,-53,39,-53],[-196,134,2220,134],[-196,-354,887,-354],
 [-196,-354,-196,593],[886,-354,886,636],[792,135,792,667],[664,-351,664,134],[188,-353,188,-11],[188,32,188,134],
 [358,-347,358,-244],[110,-355,110,-153],[-196,301,886,301],
 [-196,482,886,482],[-196,693,886,693],[235,134,235,302],
 [1006,134,1006,362],[1200,134,1200,355],[1350,134,1350,-160],[1450,-160,2187,-160],[2187,-160,2187,133]
]
export const waters=[
 // x,z,width,depth. The reservoir continues beyond the represented banks.
 [281,398,1260,86],[967,20,72,850],[1066,401,155,87],
 [1740,780,1194,868],[2600,337,528,1800],[60,224,297,41],[454,224,297,41]
]
export const stops=[
 {name:'Reaktorhalle',x:0,z:0,inside:true},
 {name:'Block 4 · Nordseite',x:-169,z:-96,tx:5,tz:0,pitch:.264},
 {name:'Block 3 · Eingang',x:124,z:-49,tx:124,tz:-36,pitch:.09},
 {name:'Maschinenhalle',x:519,z:96,tx:484,tz:71,pitch:.102},
 {name:'Blöcke 1 und 2',x:407,z:-98,tx:388,tz:0,pitch:.341},
 {name:'Kühlwasserkanal',x:792,z:389,tx:252,tz:236,pitch:.04},
 {name:'Haupteingang',x:775,z:115,tx:780,tz:54,pitch:.1},
 {name:'Bahntrasse',x:499,z:-84,tx:357,tz:-113,pitch:.082},
 {name:'Freiluftschaltanlage',x:781,z:484,tx:650,tz:570,pitch:.097},
 {name:'Baustelle 5 und 6',x:1542,z:-91,tx:1690,tz:0,pitch:.207},
 {name:'Kühltürme',x:2102,z:75,tx:2168,tz:-45,pitch:.18},
 {name:'Westseite · Block 4',x:-239,z:3,tx:-16,tz:5,pitch:.26}
]
export function ground(x,z){
 if(x<west||x>east||z<front||z>back)return 0
 return Math.min(deck,(x-west)/2,(east-x)/2)
}
export function zone(x,z,era){
 if(x>=west&&x<=east&&z>=front&&z<=back)return 'Maschinenhalle · +'+ground(x,z).toFixed(1).replace('.',',')+' m'
 if(x>1960)return 'Kühltürme · Baustelle'
 if(x>1000)return 'Blöcke 5 und 6 · Baustelle'
 if(z>=459)return 'Freiluftschaltanlage'
 if(z>=302||x>=920)return 'Kühlwasserkanal'
 if(x>686&&z>-114)return 'Verwaltung und Eingang'
 if(z< -193)return 'Werkstätten und Lager'
 if(z>124)return 'Maschinenhalle · Südseite'
 if(x<50)return era===2?'Block 4 · Schutzhülle':'Block 4 · Außengelände'
 if(x<210)return 'Block 3 · Außengelände'
 return x<380?'Block 2 · Außengelände':'Block 1 · Außengelände'
}
