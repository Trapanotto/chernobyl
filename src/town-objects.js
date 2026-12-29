// Instanced period furnishings. Placement stays deterministic across epochs.
import {rotaryPhone,ironBed,bedding,stackingChair,canteenTable,theatreSeat,placeSetting,cruet,coatStand,housePlant} from './furniture.js'
import {surface as s,lit,tint} from './geometry.js'
import {sin,cos,PI,rot,rng,add,transform} from './math.js'
import {woven,poster} from './murals.js'
import {decorate} from './wall-decor.js'
const H=PI/2
const wood=s(0x693d27,27,.43,.18,.284),oak=s(0xb18353,27,.41,.19,.446)
const paper=s(0xe7e2cd,3,.719,.056,.58),ink=s(0x292a26,2,.54,.33,.4)
const iron=s(0x858981,2,.355,.61,.56),brass=s(0xcb965e,2,.351,.66,.42)
const red=s(0x9c382a,28,.79,.08,.42),blue=s(0x3b7476,9,.48,.41,.34)
const stone=s(0x959088,0,.74,.07,.3),cream=s(0xd6ceae,3,.481,.126,.44),white=s(0xe4e4d6,3,.251,.27,.31)
const textile=s(0xb59f80,28,.83,.051,.78),velvet=s(0x711e21,28,.83,.06,.71)
const fabric=[0x8d5434,0x53655d,0x7c3f2c,0x836e47,0x496974,0x946a42,0x954940].map(c=>s(c,28,.78,.04,.33))
export function furnish(ctx,c,kind){
 const {B,S,C,b,h,m,f,late,obstacles,lamp}=ctx
 const padded=(...args)=>b.shape('pillow',...args)
 const {w,d,x,z,l,r,t,b:end}=c
 const rnd=rng(m.b.id+c.i*131+f*1131),choice=arr=>arr[Math.floor(rnd()*arr.length)]
 const sofa=choice(fabric),linen=choice([textile,paper,cream]),timber=choice([wood,oak])
 const sign={clinic:111,locker:124,cafe:114,post:118,station:122,foyer:116,shop:121,reading:123,class:125,hotel:120}
 const legs=(x,y,z,w,d,mat=wood)=>{for(let i of [-1,1])for(let j of [-1,1])B(x+i*(w/2-.055),y*.5,z+j*(d/2-.05),.051,y,.057,mat)}
 function chair(x,z,a=0,color=timber){
  b.group(x,0,z,rot(a+PI),()=>{
   stackingChair(b,color,late)
  })
 }
 function cup(x,y,z){
   b.shape('mug',x,y+.048,z,.082,.096,.082,white)
   C(x,y+.074,z,.034,.003,ink)
   b.shape('ring',x+.045,y+.05,z,.056,.01,.056,white,rot(0,H))
 }
 function desk(){
   legs(0,.736,.49,1.38,.66)
   B(0,.752,.49,1.456,.063,.73,timber)
   B(-.421,.452,.49,.443,.54,.604,wood)
   for(let i=0;i<3;i++){
    B(-.42,.273+i*.178,.802,.418,.164,.031,timber)
    B(-.42,.29+i*.178,.835,.137,.025,.037,brass)
   }
   B(.12,.789,.596,.402,.011,.26,paper,rot(.16))
   B(.161,.798,.576,.175,.009,.011,ink,rot(-.66))
   C(-.561,.807,.32,.104,.05,iron);C(-.561,.988,.32,.014,.352,iron)
   C(-.561,1.182,.32,.146,.147,blue);C(-.561,1.103,.32,.132,.017,lamp)
   cup(.537,.783,.489)
   if(Math.min(w,d)>3.88)chair(.159,1.08,PI+.17)
 }
 function dresser(n=3){
   const W=1.32
   B(0,1.04,.383,W,2.032,.502,wood)
   for(let i=0;i<2;i++){
     B((i-.5)*.644,.367,.652,.631,.58,.045,timber)
     B((i-.5)*.132,.398,.683,.028,.116,.042,brass)
   }
   for(let i=0;i<n;i++){
     const y=.72+i*.425
     B(0,y,.757,W,.045,.249,timber)
     for(let j=0;j<11;j++){
       const h=.19+rnd()*.163
       B(-.568+j*.089,y+h/2+.024,.718,.079,h,.174,choice([red,ink,blue,wood,cream,sofa]))
       B(-.568+j*.089,y+h*.84,.808,.069,.014,.008,brass)
     }
     C(.46,y+.124,.725,.08,.203,white)
   }
 }
 function bed(){
   if(kind==='ward'){
    b.group(0,0,.62,rot(),()=>ironBed(b,sofa,late))
    // Two of three beds are taken: the blanket lies over a body, a chart hangs at the foot end.
    if(!late){
     if(rnd()<.66){b.seat(.87,.62,.62);const q=b.seats.at(-1),A=b.axes[0];q.mode='lie';q.yaw=Math.atan2(-A[0],-A[2])
      padded(.16,.6,.62,1.42,.3,.5,sofa);padded(-.5,.61,.62,.24,.31,.52,s(0xe6e4da,28,.9,0,1));padded(.62,.6,.7,.5,.27,.24,sofa,rot(.12));padded(.66,.6,.52,.46,.24,.22,sofa,rot(-.1))}
     B(1.03,.6,.62,.014,.31,.22,wood);B(1.039,.59,.62,.006,.27,.19,paper);for(let i=0;i<6;i++)B(1.043,.69-i*.036,.62,.003,.006,.14,i%3?ink:red)
     // Bedside cabinet with a glass and what visitors brought.
     b.group(w>3.4&&!drip?.5:0,0,0,rot(),()=>{B(-.76,.33,1.36,.4,.62,.36,white);B(-.76,.655,1.36,.43,.025,.39,cream);for(const y of [.2,.45])B(-.76,y,1.545,.35,.22,.012,cream);for(const y of [.25,.5])B(-.76,y,1.557,.08,.015,.014,iron)
     C(-.66,.72,1.4,.033,.11,s(0xb6cccc,3,.08,.2,.3),undefined,'tube');b.shape('globe',-.86,.71,1.32,.085,.08,.085,s(0xd8912e,3,.5,.02,.4));b.shape('globe',-.79,.705,1.27,.08,.075,.08,s(0xc0392b,3,.4,.02,.4))})
    }
    if(!late&&w>3.4&&(drip=!drip)){
     // Drip stand beside the pillow, bottle on a hook, tube down to the bed.
     for(const a of [0,2.1,4.2])b.link([-.8,.05,1.32],[-.8+.2*sin(a),.012,1.32+.2*cos(a)],.018,iron)
     C(-.8,.95,1.32,.009,1.82,iron)
     b.link([-.8,1.86,1.32],[-.68,1.86,1.32],.01,iron);b.link([-.68,1.86,1.32],[-.68,1.81,1.32],.007,iron)
     C(-.68,1.71,1.32,.036,.17,white);C(-.68,1.61,1.32,.013,.04,ink)
     b.wire([-.68,1.59,1.32],[-.79,1.16,1.32],.5,.006,cream,14);C(-.793,1.16,1.32,.016,.05,ink)
    }
    return
   }
   if(kind==='nursery'){
    // Two child-sized metal nap-time cribs side by side inside the existing bed footprint.
    const rail=late?s(0x7c4e36,22,.78,.3,.4):s(0xd6d8d2,3,.36,.2,.35)
    const pastel=[s(0x6d9bb8,28,.82,.02,.5),s(0xc48682,28,.82,.02,.5),s(0xcfa85c,28,.82,.02,.5)]
    for(const [idx,ox] of [-.52,.52].entries()){
     b.group(ox,0,.61,rot(),()=>{
      for(const cx of [-.42,.42])for(const cz of [-.32,.32])C(cx,.3,cz,.018,.6,rail)
      for(const cz of [-.32,.32])B(0,.58,cz,.86,.03,.03,rail)
      for(const cx of [-.42,.42])B(cx,.58,0,.03,.03,.66,rail)
      for(let sgn=-3;sgn<=3;sgn++)B(sgn*.11,.42,-.32,.018,.32,.018,rail)
      B(0,.22,0,.84,.08,.62,late?s(0x7d7a6e,28,.9,0,.5):white)
      if(!late){
       B(.08,.28,0,.62,.05,.56,pastel[(idx+c.i)%3])
       b.shape('pillow',-.28,.29,0,.22,.08,.36,white)
      }else{
       B(.04,.27,.03,.76,.05,.54,s(0x6d695e,28,.9,0,.5),rot(.12))
      }
     })
    }
    return
   }
   legs(0,.3,.611,1.88,.866,wood)
   B(0,.31,.611,1.947,.1,.9,wood)
   B(-.994,.585,.611,.088,.661,.952,timber)
   B(.982,.42,.611,.05,.34,.93,timber)
   b.group(0,0,.611,rot(),()=>bedding(b,sofa,late,1.88,.88,.36))
 }
 function couch(){
   legs(0,.168,.571,1.964,.787)
   B(0,.221,.543,2,.196,.779,wood)
   const cover=late?textile:sofa
   for(const j of [-.45,.45])b.seat(j,0,.66,-1)
   for(let i of [-1,1]){
    padded(.461*i,.688,.272,.977,.679,.28,cover,rot(0,-.118))
    if(!late||i<0)padded(.45*i,.405,.633,.909,.211,.681,cover)
    else for(let j=0;j<7;j++)B(.45,.329,.396+j*.083,.817,.033,.048,wood)
    padded(.915*i,.56,.61,.159,.284,.741,cover)
    B(.91*i,.718,.61,.18,.047,.76,timber)
   }
   if(late){
     B(.413,.168,.967,.648,.026,.24,oak,rot(-.25,.63))
     for(let j=0;j<7;j++)C(j*.235-.796,1.978,.1,.004,.03,ink,rot(0,H))
     return
   }
   b.shape('cushion0',-.543,.71,.571,.5,.24,.48,linen,rot(.11,-H-.319,.16))
   b.shape('sheet',0,1.683,.131,2.152,1.109,.001,woven(c.i))
   b.shape('cushion1',.622,.69,.555,.45,.25,.43,tint(sofa,1.4),rot(.085,-H-.273,-.22))
   for(let j=0;j<24;j++)B(j*.083-.951,1.106,.134,.017,.055,.02,linen)
 }
 function tv(){
   legs(0,.426,.474,1.26,.534)
   B(0,.48,.474,1.283,.215,.568,wood)
   B(0,.853,.474,.796,.544,.507,oak)
   B(0,.854,.743,.771,.508,.055,ink)
   const position=add(b.origin,transform(b.axes,[-.063,.851,.803]))
   ctx.receivers.push({position,normal:b.axes[2],room:c})
   B(-.063,.851,.783,.562,.426,.04,s(0x394747,30,.175,.47,.224))
   for(let j=0;j<5;j++)B(.308,.659+j*.018,.786,.102,.006,.024,iron)
   B(.31,1.035,.781,.084,.022,.013,brass)
   for(let i of [-1,1])C(.306,.845+i*.097,.782,.043,.041,brass,rot(0,H))
   for(let i of [-1,1])b.link([.1,1.12,.438],[.119+i*.28,1.523,.4],.012,iron)
 }
 function kitchen(){
   for(let j of [-1,1]){
    const u=.454*j
    B(u,.44,.447,.891,.858,.617,white)
    B(u,.466,.777,.829,.697,.046,j===1?blue:cream)
    B(u,.695,.816,.227,.033,.044,iron)
    B(u,1.919,.322,.876,.666,.369,cream)
    B(u,1.901,.514,.811,.597,.031,white)
    B(u,1.681,.55,.159,.028,.041,brass)
   }
   B(0,.89,.458,1.866,.061,.704,iron)
   for(let x of [-.665,-.271])for(let z of [.317,.641])C(x,.941,z,.132,.028,ink)
   C(-.662,1.047,.318,.107,.193,red);C(-.662,1.159,.318,.118,.033,iron)
   B(.459,.931,.493,.601,.017,.392,ink)
   C(.459,1.061,.237,.017,.272,iron)
   C(.459,1.196,.321,.017,.203,iron,rot(0,H))
   cup(.804,.925,.566)
 }
 function school(){
   const W=boardWidth-.1
   B(0,1.6,.125,W,1.22,.035,wood)
   S(0,1.6,.145,W-.07,1.15,106)
   B(0,.975,.175,W,.022,.11,oak);B(0,.99,.226,W,.02,.012,oak)
   for(let i=0;i<4;i++)C(.3+i*.09,.991,.18,.006,.055,white,rot(i*.7,H))
   B(-W*.3,1.005,.18,.13,.036,.055,sofa)
 }
 function basin(){
   B(0,.401,.383,.312,.731,.314,white)
   B(0,.794,.397,.588,.159,.461,white)
   B(0,.878,.426,.444,.007,.32,stone)
   C(0,.979,.219,.027,.217,iron)
   B(0,1.471,.136,.56,.707,.053,iron)
   B(0,1.471,.172,.513,.664,.038,s(0x809297,2,.167,.69,.4))
 }
 function shelves(){
   for(let j of [-1,1])B(j*.65,1,.392,.049,2.01,.479,iron)
   for(let i=0;i<5;i++){
    B(0,.129+i*.423,.392,1.339,.056,.496,iron)
    const n=kind==='shop'||kind==='post'?7:3
    for(let j=0;j<n;j++){
     const W=1.23/n
     B((j-(n-1)/2)*W,.295+i*.423,.413,W*.919,.245,.324,n===3?oak:choice([blue,cream,red,iron]))
     B((j-(n-1)/2)*W,.3+i*.423,.577,W*.77,.076,.013,paper)
    }
   }
 }
 function locker(){
   for(let j of [-1,0,1]){
    B(j*.396,.932,.39,.386,1.864,.487,blue)
    for(let i=0;i<4;i++)B(j*.396,1.524+i*.052,.639,.239,.021,.019,ink)
    B(j*.396+.112,.99,.66,.037,.201,.049,iron)
   }
 }
 function reception(){
   B(0,.5,.531,2.454,.961,.626,wood);B(0,1.037,.54,2.56,.109,.767,oak)
   for(let i=-10;i<=10;i++)B(i*.11,.536,.868,.045,.862,.054,timber)
   S(0,1.918,.18,2.385,.438,m.b.kind==='hotel'?120:sign[kind]||120,undefined,late?.01:.26)
   S(0,1.492,.144,1.164,.462,109)
   for(let k of [-1,1])C(k*.898,1.129,.687,.069,.086,brass)
   B(.497,1.142,.617,.34,.102,.266,ink)
   B(.497,1.233,.617,.394,.083,.113,ink,rot(.16))
 }
 function picture(){
   B(0,1.62,.132,1.029,.698,.067,wood)
   S(0,1.62,.169,.956,.621,110)
 }
 function bench(){
   for(let j of [-1,1])B(j*.61,.211,.513,.077,.455,.446,iron)
   for(let j=0;j<4;j++)B(0,.46,.313+j*.134,1.723,.072,.117,oak)
   B(0,.72,.312,1.737,.406,.09,timber);for(const j of [-.5,.1,.62])b.seat(j,0,.52,-1)
 }
 if(kind==='foyer'&&m.b.id===357266685){
    const row=t+2.41
    obstacles.push([x-3.44,t+.12,x+3.44,row+.54])
    b.group(x,0,row,rot(),()=>{
     if(late){
       B(0,.473,0,6.61,.94,.673,stone)
       B(0,.981,0,6.86,.076,.77,s(0x847762,7,.956,.06,.4))
       for(let i=-21;i<=21;i++)if(rnd()<.46)B(i*.144,.41,.35,.072,.732,.047,wood,rot(0,0,rnd()*.084))
       // The key and bell are missing. Keep the split tray and the empty
       // bell mounting in the same sightline as the 1986 counter.
       const oxide=s(0x805238,22,.76,.22,.28),worn=s(0x725a4b,27,.88,.06,.45)
       b.group(-.351,1.019,.146,rot(-.18),()=>{
         for(let i=0;i<4;i++){
           const u=(i-1.5)*.078
           B(u,.009,0,.075,.018,.197,worn)
           if(i!==2)B(u,.019,0,.073,.003,.179,s(0x6f413b,28,.9,.03,.34))
         }
         B(0,.021,-.096,.318,.017,.009,oxide)
         B(-.153,.021,0,.009,.017,.191,oxide)
         B(-.094,.021,.097,.129,.017,.008,oxide)
         B(.103,.008,.137,.178,.009,.012,oxide,rot(-.23))
       })
       C(0,1.025,.117,.105,.012,oxide)
       C(0,1.033,.117,.097,.005,ink)
       C(0,1.042,.117,.093,.019,oxide,undefined,'ring')
       C(0,1.05,.117,.017,.034,iron)
       for(let i=0;i<3;i++){
         const angle=i*2*PI/3
         C(.065*sin(angle),1.039,.117+.065*cos(angle),.006,.009,iron)
       }
       for(const j of [-1,1]){
         const u=j*2.23
         for(const k of [-1,1])B(u+k*.986,1.05,-1.18,.089,2.10,.156,worn)
         for(let k=0;k<5;k++)if(k!==2+j)B(u,1.29+k*.205,-1.088,2.04,.024,.087,worn)
         for(let i=0;i<8;i++)if((i+j)%3)B(u+(i-3.5)*.261,1.59,-1.073,.018,.611,.084,oxide)
       }
       const flakes=rng(414)
       for(let i=0;i<82;i++){
         const u=flakes()*6.54-3.27,v=flakes()*.58-.29
         if(u>-.63&&u<.2&&v>-.05)continue
         const size=.022+.132*flakes()**2
         b.shape('stone'+i%3,u,1.023,v,size,.012+size*.13,size*.68,i%4?stone:worn,rot(flakes()*PI))
       }
       return
     }
     B(0,.57,0,6.68,1.113,.693,wood)
     B(0,1.146,0,6.872,.082,.92,oak)
     B(0,.127,.381,6.755,.187,.104,brass)
     for(let j=-37;j<=37;j++)B(j*.089,.627,.362,.056,.813,.062,oak)
     S(0,.653,.41,2.8,.426,120,undefined,late?.01:.367)
     for(const j of [-1,1]){
      b.group(2.71*j,1.187,-.04,rot(.12*j),()=>rotaryPhone(b))
      b.group(1.78*j,1.187,.06,rot(.15*j),()=>{
       B(0,.009,0,.55,.018,.352,velvet)
       for(const page of [-1,1]){
        const u=page*.132
        B(u,.027,0,.257,.019,.329,paper)
        B(u,.037,.114,.23,.002,.003,red)
        for(let line=0;line<10;line++)B(u,.037,.091-line*.023,.228,.001,.0015,blue)
        for(const col of [-.08,.063])B(u+col,.037,-.01,.0015,.001,.247,blue)
       }
       B(.034,.044,.014,.159,.009,.009,ink,rot(-.55))
      })
      for(const k of [-1,1])B(j*2.23+k*.986,1.11,-1.18,.091,2.22,.162,wood)
      C(1.151*j,1.221,-.131,.12,.074,brass)
      C(1.151*j,1.47,-.131,.022,.496,brass)
      C(1.151*j,1.69,-.131,.216,.226,lamp)
      B(j*2.23,1.42,-1.178,2.29,1.229,.28,wood)
      B(j*2.23,1.42,-1.021,2.18,1.112,.044,ink)
      for(let i=0;i<8;i++)for(let k=0;k<5;k++){
        const u=j*2.23+(i-3.5)*.261,v=1.42+(k-2)*.211
        B(u,v,-.989,.249,.194,.039,oak)
        C(u,v+.058,-.957,.012,.046,brass,rot(0,H))
        if(rnd()>.22){
          B(u,v-.013,-.94,.065,.109,.026,k%2?brass:cream)
          B(u+.041,v-.019,-.928,.011,.093,.013,iron)
        }
      }
     }
     // Spare key for room 414 on a felt-lined tray beside the service bell.
     b.group(-.346,1.187,.209,rot(.075),()=>{
       B(0,.009,0,.326,.018,.207,wood)
       B(0,.019,0,.308,.004,.189,velvet)
       for(const k of [-1,1]){
        B(k*.159,.024,0,.009,.018,.206,brass)
        B(0,.024,k*.099,.31,.018,.009,brass)
       }
       C(-.068,.026,0,.059,.009,brass)
       C(-.068,.031,0,.053,.003,blue)
       for(const x of [-.093,-.068,-.043]){
        B(x+.006,.033,0,.004,.001,.031,paper)
        if(x!==-.068){
         B(x-.007,.033,-.007,.004,.001,.017,paper)
         B(x,.033,.001,.019,.001,.004,paper)
        }
       }
       C(.002,.028,0,.022,.005,iron,undefined,'ring')
       C(.032,.025,0,.022,.006,brass,undefined,'ring')
       B(.088,.025,0,.079,.006,.012,brass)
       for(const i of [0,1,2])B(.099+i*.011,.025,-.008,.007,.006,i===1?.022:.031,brass)
     })
     C(0,1.204,.117,.106,.034,ink)
     C(0,1.226,.117,.094,.016,brass)
     b.shape('globe',0,1.244,.117,.165,.134,.165,brass)
     C(0,1.315,.117,.009,.041,iron)
     C(0,1.34,.117,.026,.012,brass)
     B(0,1.515,-1.24,2.18,1.411,.128,wood)
     B(0,.41,-1.24,2.18,.82,.128,wood)
     C(0,1.641,-1.156,.405,.049,ink,rot(0,H),'drum')
     B(0,2.413,-1.08,7.11,.39,.175,wood)
     S(0,2.413,-.982,5.144,.36,120,undefined,late?0:.591)
     S(0,1.641,-1.127,.813,.813,7)
    })
    for(const k of [-1,1]){
     const u=x+k*4.54
     for(const side of [-1,1]){
      C(u,1.46,z+side*1.84,.219,2.92,stone)
      for(const y of [.131,2.729])C(u,y,z+side*1.84,.277,.231,brass)
      obstacles.push([u-.265,z+side*1.84-.265,u+.265,z+side*1.84+.265])
     }
     b.group(u,0,z,rot(-k*H),()=>{
       if(late){B(0,.114,.364,1.7,.218,.396,stone,rot(.24));return}
       for(const j of [-1,1]){
         const x=j*.443
         B(x,.289,.415,.817,.441,.681,timber)
         padded(x,.476,.445,.817,.214,.683,sofa)
         padded(x,.79,.104,.829,.783,.148,sofa,rot(-.133))
         for(const a of [-1,1])B(x+a*.388,.644,.397,.064,.088,.589,oak)
       }
     })
     obstacles.push([u-(k>0?.829:.049),z-.911,u+(k<0?.829:.049),z+.911])
     for(let i=0;i<4;i++){
       const v=z+i*2.31-3.5
       C(x+k*2.72,2.612,v,.023,.629,brass)
       C(x+k*2.72,2.216,v,.259,.222,lamp)
       C(x+k*2.72,2.101,v,.267,.039,brass)
     }
     for(let j=0;j<3;j++){
       const u=x+k*(1.66+.76*j)
       B(u,1.42,end-.13,.66,2.68,.1,wood)
       B(u,1.41,end-.211,.58,2.49,.07,s(0x3a5e59,9,.162,.544))
     }
    }
    if(!late)S(x,.014,z,4.184,6.103,104,rot(0,-H))
    return
 }
 let boardWidth=2.54,drip=false
 const layouts={
   flat:[couch,tv,dresser,desk],bed:[bed,dresser,desk],bath:[basin],kitchen:[kitchen,basin],foyer:[reception,bench,desk],
   hotel:[bed,desk,dresser,tv],class:[school,desk,dresser],nursery:[dresser,bed,bench],ward:[bed,bed,basin],
   clinic:[desk,bed,locker,basin],office:[desk,dresser,desk],cafe:[reception,kitchen,bench],post:[reception,desk,shelves],
   lounge:[couch,tv,dresser],station:[reception,bench],shop:[reception,shelves],locker:[locker,bench],
   reading:[dresser,desk],music:[desk,couch,tv],gym:[bench,locker],work:[shelves,desk],store:[shelves],garden:[bench]
 }
 const sizes=new Map([[couch,[2.21,1.049]],[tv,[1.39,.843]],[dresser,[1.42,.941]],[desk,[1.586,Math.min(w,d)>3.88?1.306:.86]],[bed,[2.14,1.156]],[basin,[.692,.674]],[kitchen,[1.96,.872]],[school,[2.54,.35]],[locker,[1.29,.72]],[reception,[2.71,.956]],[bench,[1.856,.832]],[shelves,[1.47,.67]]])
 const list=layouts[kind]
 if(!list){decorate({b,m,c,kind,walls:m.walls.filter(q=>q.c===c),hung:[],late,f});return}
 let painted=false
 const wall=m.walls.filter(q=>q.c===c&&!(q===m.gate&&f===0)).sort((a,b)=>(a.window-b.window)*50+b.len-a.len)
 let next=0
 const hung=[],charts={class:['map','elements'],nursery:['alphabet'],clinic:['eyes','hands'],ward:['hands'],reading:['books'],office:['map'],work:['atom'],post:['atom'],cafe:['hands'],station:['atom']}[kind]||[]
 const pin=(W,at,name)=>b.group(W.x+at*cos(W.a),0,W.z-at*sin(W.a),rot(W.a),()=>{
   const wide=['map','elements','alphabet'].includes(name),pw=wide?1.62:.62,ph=wide?1.076:.823
   b.shape('sheet',0,1.86,.106,pw,ph,.001,poster(name),late?rot(0,0,.03*(at%1)):undefined)
   if(wide)for(const k of [-1,1])b.cyl(0,1.86+k*ph/2,.112,.014,pw+.07,wood,rot(0,0,H))
   else if(name==='eyes')for(const k of [-1,1]){B(k*.36,1.86,.13,.05,.9,.05,iron);B(0,1.86+k*.45,.13,.77,.05,.05,iron)}
 })
 for(const W of wall){
   const depth=W.side%2?w:d
   const positions=Math.min(6,Math.max(1,Math.floor(W.len/(kind==='foyer'?4.9:3.11))))
   for(let j=0;j<positions;j++){
    const offset=(j-(positions-1)/2)*W.len/positions
    const x=W.x+offset*cos(W.a),z=W.z-offset*sin(W.a)
    let fn=list[next]||(['shop','store','post','reading','garden'].includes(kind)?list.at(-1):picture)
    if(W.window&&![bed,desk,bench].includes(fn))continue
    let [u,v]=sizes.get(fn)||[1.14,0]
    if(fn===school)u=boardWidth=Math.max(2.54,Math.min(3.7,W.len/positions-.3))
    if(W.len/positions<u+.142||depth/2<v+.324||W.window&&depth<3.1){
      if(W.window||W.len<1.23)continue
      fn=kind==='bath'?basin:picture
      if(fn===basin&&depth<2.14)continue
      ;[u,v]=sizes.get(fn)||[1.14,0]
    }
    const X=x+sin(W.a)*v*.5,Z=z+cos(W.a)*v*.5,dx=W.side%2?v*.5:u*.5,dz=W.side%2?u*.5:v*.5
    if(fn===picture){
      if(painted||kind==='bath'||kind==='kitchen'||kind==='store'||kind==='work')continue
      painted=true
    }
    if(v){
      const candidate=[X-dx,Z-dz,X+dx,Z+dz]
      if(obstacles.some(([a,g,h,i])=>a<X+dx+.168&&h>X-dx-.168&&g<Z+dz+.168&&i>Z-dz-.168))continue
      if(m.doors.some(e=>(e.u===c.i||e.v===c.i)&&Math.abs(e.x-X)<dx+(e.a?.374:.706)&&Math.abs(e.z-Z)<dz+(e.a?.706:.374)))continue
      // Reserve the approaches from the jambs to the room's centre line.
      if(m.doors.some(e=>{
       if(e.u!==c.i&&e.v!==c.i)return false
       const aimX=e.a?c.x:e.x,aimZ=e.a?e.z:c.z
       return Math.abs(X-(aimX+e.x)/2)<dx+.349+Math.abs(aimX-e.x)/2&&
        Math.abs(Z-(aimZ+e.z)/2)<dz+.349+Math.abs(aimZ-e.z)/2
      }))continue
      if(!f&&m.gate.c===c&&Math.abs(X-m.gate.x)<dx+.82&&Math.abs(Z-m.gate.z)<dz+.82)continue
      if(m.stairs?.room===c&&Math.abs(X-m.stairs.x)<dx+4.09&&Math.abs(Z-m.stairs.z)<dz+1.88)continue
      obstacles.push(candidate)
    }
    // A teacher sits behind the desk and looks into the class.
    if(fn===desk&&kind==='class')b.group(x,0,z,rot(W.a),()=>b.group(0,0,1.33,rot(PI),fn));else b.group(x,0,z,rot(W.a),fn)
    hung.push([W,offset,[desk,bed,bench,basin].includes(fn)?-9:u])
    if(fn===list[next])next++
   }
 }
 // Charts hang where neither a door nor tall furniture is in the way.
 for(const name of charts){
   const pw=(['map','elements','alphabet'].includes(name)?1.75:.8)/2
   search:for(const W of wall)for(let k=0;k<W.len/.6;k++){
     const at=(k%2?1:-1)*Math.ceil(k/2)*.3,X=W.x+at*cos(W.a),Z=W.z-at*sin(W.a)
     if(W.window||Math.abs(at)>W.len/2-pw-.1||hung.some(([q,o,u])=>q===W&&Math.abs(o-at)<pw+u/2+.12))continue
     if(m.doors.some(e=>Math.hypot(e.x-X,e.z-Z)<pw+.85)||!f&&Math.hypot(m.gate.x-X,m.gate.z-Z)<pw+1.1)continue
     hung.push([W,at,pw*2]);pin(W,at,name);break search
   }
 }
 decorate({b,m,c,kind,walls:m.walls.filter(q=>q.c===c),hung,late,f})
 if(kind==='gym'&&w>8&&d>6){
   B(x,.011,z,.088,.022,d-.343,paper)
   b.shape('rim',x,.018,z,4,.021,4,paper)
   for(const a of [-1,1]){
     B(x+a*(w/2-.424),2.17,z,.106,1.05,1.72,paper)
     b.shape('ring',x+a*(w/2-.788),1.939,z,.577,.045,.577,red)
   }
 }
 if(['flat','bed','hotel'].includes(kind)&&w>2.4&&d>2.52){
    if(!late)b.shape('sheet',x,.009,z,Math.min(w*.49,2.147),Math.min(d*.61,1.62),.001,woven(1+f%2+c.i),rot(0,-H))
    for(const w of wall)if(w.window&&w.len>2){
      b.group(w.x,0,w.z,rot(w.a),()=>{
       if(late){
          b.group(-.295,.968,.173,rot(.51,0,H),()=>{
            C(0,0,0,.077,.117,wood);C(0,.059,0,.089,.022,oak)
          })
          return
       }
       if(kind==='flat'){
         const spines=[red,blue,oak]
         for(let j=0;j<3;j++){
           b.group(-.32,.915+j*.046,.159,rot(.1-j*.145),()=>{
             B(0,.016,0,.249,.036,.155,paper)
             for(const side of [-1,1])B(0,.016+side*.019,0,.258,.006,.161,spines[j])
             B(0,.016,.079,.257,.044,.009,spines[j])
             B(.04,.016,.085,.116,.007,.003,brass)
           })
         }
       }
       C(.265,.967,.16,.086,.131,wood)
       C(.265,1.046,.16,.102,.039,oak)
       for(let i=0;i<5;i++)S(.265,1.169,.16,.434,.426,28+i%4,rot(i*1.52))
      })
      break
    }
 }
 const rows=['class','cafe','station','shop','nursery','reading','garden','post','work','store'].includes(kind)
 if(!rows||d<5.6||w<5.7)return
 const nx=Math.min(10,Math.floor((w-2.91)/2.16)),nz=Math.min(12,Math.floor((d-2.71)/1.97))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const u=l+1.46+(w-2.92)*(i+.5)/nx,v=t+1.36+(d-2.72)*(j+.5)/nz
   if(Math.abs(u-x)<1.17||((kind!=='nursery'||nz>1)&&Math.abs(v-z)<1.03))continue
   if(m.stairs?.room===c&&Math.abs(u-x)<4.3&&Math.abs(v-z)<2.517)continue
   obstacles.push([u-.667,v-.684,u+.667,v+.687])
   b.group(u,0,v,rot(),()=>{
    if(kind==='station'){b.group(0,0,-.49,rot(),bench);return}
    if(['work','store','shop','garden','nursery'].includes(kind)){
      if(kind==='work'){
       C(0,.57,0,.498,1.137,blue)
       for(let a of [.143,.989])C(0,a,0,.52,.073,iron)
      }else if(kind==='garden'){
       B(0,.756,0,1.419,.133,1.166,wood);legs(0,.707,0,1.303,1.066)
       const terra=s(0xa8603c,3,.78,.04,.35),soil=s(0x473828,0,.95,0,.6)
       if(!late){
        for(let px=-.45;px<=.45;px+=.45)for(let pz=-.32;pz<=.32;pz+=.64){
         C(px,.91,pz,.12,.18,terra);C(px,1.0,pz,.1,.02,soil)
         const k=Math.abs(Math.round(px*10+pz*7+i+j))%3
         b.shape('bedLeaves'+k,px,1.14,pz,.28,.26,.28,s(0x4c7c48,28,.82,.02,.4))
         if((i+j+Math.round(px*5))%2===0)b.shape('bedBlooms'+k,px,1.22,pz,.24,.18,.24,s(k===0?0xc95542:k===1?0xe0b63e:0x8c68b8,28,.75,.02,.4))
        }
        // Watering can tucked below bench.
        if((i+j)%3===0){C(.22,.16,.1,.1,.26,blue);B(.36,.2,.1,.18,.04,.04,blue,rot(0,0,.5))}
       }else{
        C(-.38,.88,-.24,.11,.17,terra,rot(.4,H))
        C(.34,.91,.28,.12,.18,terra)
        b.tree('shrub',0,.78,0,1.05+.6*rnd(),{seed:c.i*17+i*7+j,autumn:.35,full:.75})
       }
      }else if(kind==='nursery'){
       // Low child-scale pastel play table, little chairs, wooden blocks & plush toy.
       const tbl=late?s(0x7c7b6f,4,.72,.08,.35):choice([s(0xd8b970,3,.48,.06,.35),s(0x88b4b8,3,.48,.06,.35),s(0xd8a8a0,3,.48,.06,.35)])
       B(0,.5,0,1.15,.045,.68,tbl);legs(0,.48,0,1.02,.56,oak)
       for(const sx of [-.34,.34]){
        b.group(sx,0,.44,rot(late?(rnd()-.5)*.9:PI),()=>{
         B(0,.26,0,.28,.035,.28,tbl);legs(0,.25,0,.24,.24,oak);B(0,.39,.13,.28,.24,.03,tbl)
        })
       }
       // Wooden toy blocks.
       for(const [bx,bz,col,ang] of [[-.28,-.12,red,.2],[-.08,-.16,blue,-.35],[.05,-.02,cream,.5]]){
        B(bx,.57,bz,.09,.09,.09,late?stone:col,rot(late?ang+.6:ang))
       }
       // Small plush bear/doll seated on the table (skipped or toppled when late).
       b.group(.32,.52,-.08,rot(late?1.1:.3,late?.5:0),()=>{
        b.shape('pillow',0,.09,0,.14,.16,.12,late?s(0x7a6856,28,.9,0,.5):s(0xb57c48,28,.85,.02,.5))
        b.shape('globe',0,.21,0,.11,.11,.11,late?s(0x7a6856,28,.9,0,.5):s(0xb57c48,28,.85,.02,.5))
        for(const ex of [-.04,.04])b.shape('globe',ex,.26,0,.04,.04,.04,late?stone:s(0x8e5c32,28,.85,.02,.5))
       })
      }else b.group(0,0,-.447,rot(),shelves)
      return
    }
    const canteen=kind==='cafe'
    // School bags hang on the desks or stand beside the chairs; an apple, a pencil case.
    if(kind==='class'&&!late)for(const e of [-1,1])if(rnd()<.8){const m=s([0x7b2f25,0x2f4a6b,0x5b4630,0x3e5a41,0xa3622c][Math.floor(rnd()*5)],3,.5,.02,.4),low=rnd()<.35;b.group(e*.76,low?.16:.47,low?.5:.12,rot(H+rnd()*.3-.15),()=>{B(0,0,0,.36,.29,.11,m);B(0,.06,.06,.37,.19,.014,tint(m,.8));for(const u of [-.1,.1])B(u,-.02,.07,.03,.05,.012,iron);b.link([-.09,.145,0],[-.05,.2,0],.012,m);b.link([.09,.145,0],[.05,.2,0],.012,m);b.link([-.05,.2,0],[.05,.2,0],.014,m)});if(rnd()<.5)B(e*.12,.8,-.16,.2,.03,.06,tint(m,1.3),rot(rnd()))}
    canteenTable(b,1.332,.7,canteen?white:oak,late,.772)
    for(let i of [-1,1]){
      chair(i*.344,.491,PI+(late?.45*i:0))
      if(canteen){chair(i*.344,-.501);if(late)cup(i*.37,.79,.047);else for(const q of [1,-1])if(rnd()<.72)b.group(i*.335,.786,q*.185,rot(q>0?0:PI),()=>placeSetting(b,rnd));else if(rnd()<.5)cup(i*.37,.79,q*.1)}
      else{const a=rnd()*.42-.2;B(i*.34,.792,.056,.34,.008,.23,paper,rot(a));if(!late||i>0)b.shape('sheet',i*.34,.7975,.056,.335,.223,.001,poster('notes'),rot(a+(a>.1?PI:0),-H));if(!late&&a<0)b.link([i*.34+.12,.803,.1],[i*.34+.19,.803,-.03],.007,i>0?red:blue)}
    }
    if(canteen&&!late)b.group(0,.786,0,rot(rnd()),()=>cruet(b,rnd))
   })
 }
 if(kind==='cafe'){
  // Coat stands and tubs with rubber plants on the floor that is left over, clear of the doors and of both aisles.
  const own=rng(m.b.id*13+c.i+f*31)
  let n=0;for(let i=0;i<420&&n<18;i++){const u=l+.7+own()*(w-1.4),v=t+.7+own()*(d-1.4)
   if(Math.abs(u-x)<1.4||Math.abs(v-z)<1.3||obstacles.some(o=>u>o[0]-.95&&u<o[2]+.95&&v>o[1]-.95&&v<o[3]+.95)||m.doors.some(q=>Math.hypot(q.x-u,q.z-v)<2.4)||m.stairs&&Math.abs(u-m.stairs.x)<4.3&&Math.abs(v-m.stairs.z)<2.05)continue
   n++;if(n%3===1){
    // High tables for those in a hurry, a napkin glass and cups on top.
    C(u,.56,v,.03,1.08,iron);C(u,.02,v,.23,.03,iron);C(u,1.105,v,.36,.03,white);C(u,1.105,v,.367,.018,brass);C(u,.34,v,.012,.44,iron,rot(0,0,H))
    if(!late)for(const [p,q] of [[.18,.05],[-.14,.16],[-.05,-.2]].slice(0,1+n%3))cup(u+p,1.12,v+q);b.group(u,1.12,v,rot(n),()=>{if(!late)cruet(b,rnd)});obstacles.push([u-.34,v-.34,u+.34,v+.34]);continue}
   if(n%3===0)coatStand(b,u,v,rnd,late);else housePlant(b,u,v,1.5+.5*own(),late);obstacles.push([u-.24,v-.24,u+.24,v+.24])}
 }
}


export function auditorium({B,b,S,C,late,m,f,h,obstacles},c,Y,base){
 const {x,z,w,d,l,t,r,b:end}=c
 const stage=t+4.11,width=w*.69
 const screen=m.b.kind==='cinema'&&m.b.id===84141486
 const count=screen?16:20,rows=screen?13:20
 if(!f)obstacles.push([x-width*.5,t+1.88,x+width*.5,stage])
 b.group(x,base,0,rot(),()=>{
   B(0,.366,stage-1.109,width,.732,2.27,oak)
   B(0,4.64,stage-2.178,width,8,.185,ink)
   B(0,4.619,stage-2.012,width*.69,6.59,.154,screen?paper:velvet)
   if(!screen){
    S(0,5.325,stage-1.613,10,2.158,92,undefined,.38)
    for(let j=-22;j<=22;j++)B(j*.392,3.91,stage-1.86,.266,6.611,.222,tint(velvet,j%2?1:.66))
   }
   for(const k of [-1,1]){
     for(let i=0;i<21;i++)C(k*(width*.36+i*.164),4.49,stage-1.064+.133*cos(i*1.84),.173,7.44,late?stone:velvet)
     for(let j=0;j<5;j++)B(k*(width/2+.961),.08+j*.146,stage-j*.291,1.54,.171,.318,wood)
   }
   B(0,8.175,stage-.741,width,.724,.407,late?stone:velvet)
   for(let j=0;j<7;j++){
     B(0,Y-.517,t+2+j*(d-4)/6,w-.238,.762,.297,wood)
     for(let k=-3;k<=3;k++)C(k*w*.116,Y-.948,t+2+j*(d-4)/6,.211,.172,lit(0xffd598,late?0:2.78))
   }
   for(let i=0;i<rows;i++){
     const v=stage+1.86+i*(d-8.76)/(rows-1)
     for(const k of [-1,1]){
      const start=1.25,step=Math.min(.689,(width/2-1.75)/count)
      const left=x+k*start,right=x+k*(start+step*count)
      if(!f)obstacles.push([Math.min(left,right),v-.297,Math.max(left,right),v+.299])
      for(let j=0;j<count;j++){
        const u=k*(start+step*(j+.5)),chair=late?wood:velvet
        b.group(u,0,v,rot(),()=>theatreSeat(b,step,chair,{late,wood:oak,up:late&&(i*7+j*3)%5<2,end:j===(k>0?count-1:0)}))
      }
     }
   }
 })
}
