import test from 'node:test'
import assert from 'node:assert/strict'
import {getSettings,defaults,controls} from './src/optics.js'
import {camera,spawn} from './src/walk.js'

test('Optics keep only finite settings within the range of the controls',()=>{
 assert.deepEqual(getSettings(null),defaults)
 assert.deepEqual(getSettings({grain:Infinity,ev:'-0.2',bodycam:0,camera:'x'}),defaults)
 const saved=getSettings({bodycam:false,lens:-.17,ev:2,grain:.05})
 assert.equal(saved.lens,0)
 assert.equal(saved.ev,1.5)
 assert.equal(saved.grain,.05)
 assert.equal(saved.bodycam,false)
 assert.equal(defaults.bodycam,true)
 for(const [name,,min,max] of controls)assert.ok(defaults[name]>=min&&defaults[name]<=max)
})
test('Saved sharpness is independent of render scale, camera mode and detail tier',()=>{
 const old={tier:3,bodycam:false,scale:.75}
 assert.equal(getSettings(old).sharpness,1)
 for(const [value,expected] of [[-1,0],[0,0],[1.3,1.3],[2,1.5],[NaN,1]]){
   assert.deepEqual(getSettings({...old,sharpness:value}),{...defaults,...old,sharpness:expected})
 }
})
test('No bob, lean or yaw drift at zero step movement in either camera mode',()=>{
 for(const mode of [true,false]){
  const p=spawn()
  const reference=camera(p,mode,0)
  for(const pace of [.45,1.5,2.3,4.7]){
    const moving={...p,pace,bob:1,lean:.02}
    assert.deepEqual(camera(moving,mode,0),reference)
  }
 }
})
test('Default camera movement is subtle and does not accumulate over time',()=>{
 const p=spawn()
 const reference=camera(p,true,defaults.motion)[0]
 for(let i=0;i<100;i++){
  const [pos,dir,roll]=camera({...p,bob:1,pace:i/10,lean:.021},true,defaults.motion)
  assert.ok(Math.abs(pos[1]-reference[1])<.015)
  assert.ok(Math.abs(roll)<.01)
  assert.ok(Math.abs(Math.hypot(...dir)-1)<1e-7)
 }
 assert.deepEqual(camera(p,true)[0],reference)
})

test('The integrated GPU preset round-trips without changing sharpness or scale',()=>{
 const settings={...defaults,tier:4,scale:1.05,sharpness:1.2}
 assert.deepEqual(getSettings(JSON.parse(JSON.stringify(settings))),settings)
 assert.equal(getSettings({tier:5}).tier,5)
 assert.equal(getSettings({tier:6}).tier,-1)
})
