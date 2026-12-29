import test from 'node:test'
import assert from 'node:assert/strict'
import {depth,grade,pool,paceView,kitView,ringView,benchAction,coachView,trainingTimer,startingBlocks,laneView,divingAction,divingViews,divingView} from './src/azure.js'
import {buildHome,homeSpawn,homeBlocked} from './src/homes.js'
import {named,study} from './src/town-plans.js'
import {homes} from './src/arrivals.js'
import {recordAt} from './src/fieldbook.js'
const house=named(84141808)
const room=(f,k)=>study(house,f).rooms.find(c=>c.k===k)
const c=room(0,'pool')
function instances(batch,shape,kind){
 const points=batch.sets[shape]||[],out=[]
 for(let i=0;i<points.length;i+=20)if(points[i+3]===kind)out.push(points.slice(i,i+20))
 return out
}
test('Lasurnyj has a 25 m bath with a continuous, monotonic depth profile',()=>{
 assert.equal(2*pool.half,25)
 assert.equal(2*pool.side/pool.lane,5)
 assert.equal(depth(-12.5),1.2)
 assert.equal(depth(12.5),4)
 for(const [x,y] of grade)assert.ok(Math.abs(depth(x)-y)<1e-6)
 for(let j=-125;j<125;j++)assert.ok(depth(j*.1)<=depth((j+1)*.1))
})
test('Lasurnyj has one viewing gallery and an accessible sports wing',()=>{
 assert.ok(room(1,'pool'))
 for(const f of [2,3])assert.equal(room(f,'pool'),undefined)
 for(const k of ['gym','learner','locker','showers','foyer'])assert.ok(room(0,k))
 const gallery=homeSpawn(house,1,room(1,'pool'))
 assert.equal(recordAt(gallery,study(house,1)),1)
 assert.equal(recordAt(homeSpawn(house,0,room(0,'learner')),study(house,0)),2)
})
test('Modelled pools, starting blocks and deck are consistent across the three eras',()=>{
 for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(house.key,0,era)
   const water=instances(batch,'box',32)
   assert.deepEqual(water.map(t=>[t[0],t[10]]).sort((a,b)=>b[0]-a[0]),era===2?[]:[[25,12.5],[7.5,4.5]])
   const cables=instances(batch,'stick',2).filter(t=>Math.abs(t[4])===2*pool.half)
   const floats=[3,9].flatMap(kind=>instances(batch,'stick',kind)).filter(t=>t[10]===.108)
   assert.equal(cables.length,era===2?0:4)
   assert.equal(floats.length,98*cables.length)
   for(const cable of cables){
    const line=floats.filter(t=>t[14]===cable[14]&&t[13]===cable[13]).sort((a,b)=>a[12]-b[12])
    assert.equal(line.length,98)
    for(const [i,t] of line.entries())assert.ok(Math.abs(t[12]-c.x+pool.half-(i+1.5)*.25)<1e-6)
   }
   assert.ok(instances(batch,'pane',33).length>10)
   assert.deepEqual(barriers.lamps.basin,[c.x,pool.water,c.z,1])
   const p=homeSpawn(house,0,c),blocked=(x,z)=>homeBlocked(barriers,x,z,[],p)
   assert.ok(!blocked(p.x,p.z))
   assert.equal(!!barriers.lamps.timer,era!==2)
   for(const aspect of [.5,1.8]){
    for(const view of [kitView(c,aspect),ringView(c)])assert.ok(!blocked(view.x,view.z))
    assert.equal(benchAction(kitView(c,aspect),c),'toRing')
    assert.equal(benchAction(ringView(c),c),'toBenchSeat')
    assert.equal(benchAction({...kitView(c,aspect),yaw:0},c),undefined)
    const desk=coachView(c,aspect)
    assert.ok(!blocked(desk.x,desk.z))
    assert.ok(blocked(c.l+.58,desk.z))
   }
   const clock=paceView(c)
   assert.deepEqual(homes.trainingsuhr,[0,0,'pool'])
   assert.ok(!blocked(clock.x,clock.z))
   assert.equal(clock.yaw,-Math.PI/2)
   assert.ok(!blocked(c.r-1.37,c.z-4.88))
   assert.ok(!blocked(c.l+1.57,c.z+3.45))
   assert.ok(blocked(c.x,c.z))
   const plinths=instances(batch,'box',31).filter(t=>Math.abs(t[0]-.86)<.001&&Math.abs(t[10]-.92)<.001)
   assert.equal(plinths.length,8)
   for(const block of startingBlocks){
    const {u,v,slug,end}=block
    assert.deepEqual(homes[slug],[0,0,'pool',block])
    const view=laneView(c,block)
    assert.equal(view.z,c.z+v)
    assert.equal(Math.sin(view.yaw),-end)
    assert.ok(!blocked(view.x,view.z),slug)
    assert.ok(blocked(c.x+u,c.z+v))
    assert.ok(plinths.some(t=>Math.hypot(t[12]-c.x-u,t[14]-c.z-v)<.07))
   }
   for(const [slug,angle] of Object.entries(divingViews)){
    assert.deepEqual(homes[slug],[0,0,'pool'])
    const view=divingView(c,angle)
    assert.ok(!blocked(view.x,view.z),slug)
    assert.equal(divingAction(view,c),{turmprofil:'sprungbrett',sprungbrett:'stellrad',stellrad:'turmprofil'}[slug])
    assert.equal(divingAction({...view,yaw:view.yaw+Math.PI},c),'poolHistory')
   }
   for(const v of [0,2.93]){
    assert.ok(blocked(c.x+13.02,c.z+v))
    assert.ok(!plinths.some(t=>t[12]>c.x&&Math.abs(t[14]-c.z-v)<.9))
   }
   const {barriers:balcony}=buildHome(house.key,1,era)
   const q=homeSpawn(house,1,room(1,'pool'))
   assert.ok(!homeBlocked(balcony,q.x,q.z,[],q))
   assert.ok(homeBlocked(balcony,c.x,c.z,[],q))
 }
})
test('Backstroke markers span all five lanes five metres from both ends in 1986 only',()=>{
 for(const f of [0,1])for(const era of [0,1,2]){
  const {batch}=buildHome(house.key,f,era)
  const flags=(batch.sets.pennant||[])
  assert.equal(flags.length,era===2?0:78*20)
  const lanes=new Set()
  for(let i=0;i<flags.length;i+=20){
   const x=flags[i+12]-c.x,z=flags[i+14]-c.z
   assert.ok(Math.abs(pool.half-Math.abs(x)-5)<1e-6)
   assert.ok(Math.abs(z)<pool.side)
   lanes.add(Math.sign(x)+':'+Math.floor((z+pool.side)/pool.lane))
  }
  assert.equal(lanes.size,era===2?0:10)
 }
})
test('Learner pool benches leave the end aisle and the door approach open',()=>{
 const roomPlan=room(0,'learner'),p=homeSpawn(house,0,roomPlan)
 const {x,z,r,t}=roomPlan
 for(const era of [0,1,2]){
  const {barriers}=buildHome(house.key,0,era)
  const blocked=(u,v)=>homeBlocked(barriers,u,v,[],p)
  assert.ok(!blocked(p.x,p.z))
  assert.ok(!blocked(x,t+1))
  for(let j=-16;j<=16;j++)assert.ok(!blocked(r-1.45,z+j*.25))
  for(const offset of [-2.55,0,2.55])assert.ok(blocked(r-.52,z+offset))
 }
})

test('Training clock preserves minutes across revolutions, freezes on stop and resets',()=>{
 const t=trainingTimer(1,2,3)
 assert.equal(t.label(50),'Trainingsuhr starten')
 t.press(100)
 assert.equal(t.label(75100),'1:15,0 · Stopp')
 assert.ok(Math.abs(t.dial[3]-Math.PI/2)<1e-8)
 t.press(75899)
 assert.equal(t.label(98000),'1:15,7 · Zurücksetzen')
 t.press(99000)
 assert.equal(t.read(100000),0)
 assert.deepEqual(t.dial,[1,2,3,0])
})

test('Split times follow the running dial without interrupting it',()=>{
 const t=trainingTimer(0,0,0)
 t.mark(1)
 assert.equal(t.splitLabel,'')
 t.press(200)
 t.mark(1350)
 assert.equal(t.splitLabel,'Zwischenzeit 1 · 0:01,1')
 t.mark(63400)
 assert.equal(t.splitLabel,'Zwischenzeit 2 · 1:03,2')
 t.press(65200)
 t.mark(70000)
 assert.equal(t.running,false)
 assert.equal(t.splitLabel,'Zwischenzeit 2 · 1:03,2')
 assert.equal(t.read(80000),65000)
 t.press(81000)
 assert.equal(t.splitLabel,'')
})

test('The coach sheet records cumulative and interval times and retains the last twelve marks',()=>{
 const timer=trainingTimer(0,0,0)
 timer.press(500)
 timer.mark(1850)
 timer.mark(3070)
 const first=timer.snapshot(4000)
 assert.deepEqual(first.rows,[
  {number:1,total:'0:01,3',interval:'0:01,3'},
  {number:2,total:'0:02,5',interval:'0:01,2'}
 ])
 for(let i=1;i<=12;i++)timer.mark(3070+i*1000)
 timer.press(16000)
 const final=timer.snapshot(17000)
 assert.equal(final.running,false)
 assert.equal(final.count,14)
 assert.equal(final.rows.length,12)
 assert.equal(final.rows[0].number,3)
 assert.equal(final.elapsed,'0:15,5')
 timer.press(18000)
 assert.equal(timer.snapshot(20000).rows.length,0)
 assert.equal(first.rows.length,2)
})

test('Displayed intervals add up across tenths and minute boundaries',()=>{
 const timer=trainingTimer(0,0,0)
 timer.press(0)
 timer.mark(59995)
 timer.mark(60101)
 assert.deepEqual(timer.snapshot(60101).rows[1],{number:2,total:'1:00,1',interval:'0:00,2'})
})
