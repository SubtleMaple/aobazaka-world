import assert from 'node:assert/strict'
import * as T from 'three'
import {Navigation} from '../src/player/navigation.js'
import {HOME} from '../src/world/plan.js'
import {auditClearance} from './clearance-audit.mjs'

// A basement, ground floor and gallery occupy the same footprint.
const scene=new T.Scene(),nav=new Navigation()
nav.bounds=[-5,8,-4,10]
nav.floor(0,0,4,4,-3)
nav.floor(0,0,4,4,4)
nav.floor(4,4,3,4,(x,z)=>3+.27*z)
function beam(name,x,y,z,w=1,d=1){
  const o=new T.Mesh(new T.BoxGeometry(w,.12,d))
  o.name=name
  o.position.set(x,y+.06,z)
  scene.add(o)
  return o
}
beam('underpass',0,-1.49,0,2,2)
beam('lintel',0,1.45,0,2,2)
beam('gallery',0,5.8,0,2,2)
beam('ramp',4,5.67,4,2,1)
beam('mirrored',-3,1.47,6).scale.x=-1
beam('soffit',-3,1.53,1.5,.84,.62).rotation.x=.39
// Both touch one grid point. Only the lamp spans the four fine probes.
beam('pendant',.11,1.57,3.07,.105,.105)
beam('trim',-2.69,1.57,8.11,.025,.025)
beam('high',4,2.7,0)
beam('blocked',6,1.48,8)
nav.block(6,8,2,2)
beam('closed leaf',6,1.45,6)
nav.dynamic(6,6,1.4,1.4,0,2.5)
nav.openAt(6,4,1.4,1.4,0,2.5)
beam('hidden',1,1.4,6).visible=false
beam('overlay',1,1.45,8).material.transparent=true
beam('empty draw',-3,1.47,3).geometry.setDrawRange(0,0)
scene.updateMatrixWorld(true)

const starts=[[0,0,0],[0,0,-3],[0,0,4],[4,4,4.08]]
const input={scene,world:{nav},starts}
nav.lastKind='previous'
const {stats,findings}=auditClearance(input)
assert.equal(nav.lastKind,'previous')
assert.deepEqual(auditClearance(input),{stats,findings})
assert.equal(stats.maxLayers,3)
assert.ok(stats.fineRays>=4)
assert.deepEqual(findings.map(f=>f.object).sort(),['gallery','lintel','mirrored','pendant','ramp','soffit','underpass'])
for(const f of findings){
  const [x,y,z]=f.position
  assert.ok(nav.canFit(x,z,y))
  assert.equal(f.severity,f.object==='gallery'?'warning':'error')
  if(f.object==='pendant')assert.equal(f.samples,1)
  else assert.ok(f.samples>1,'adjacent hits should be merged')
  if(f.object==='underpass')assert.equal(f.clearance,1.51)
  if(f.object==='ramp')assert.ok(Math.abs(y-3-.27*z)<.001)
}

// A navigable sample inside a sealed stair base is not a reachable route.
const [x,z]=HOME
scene.clear()
nav.bounds=[x-2,x+6,z-3,z+3]
beam('open',x+1.5,1.52,z)
beam('sealed',x+4,1.48,z)
for(const s of [-1,1]){
  nav.block(x+4+s,z,.18,2.5)
  nav.block(x+4,z+s,2.5,.18)
}
scene.updateMatrixWorld(true)
assert.ok(nav.canFit(x+4,z,0))
assert.deepEqual(auditClearance({scene,world:{nav}}).findings.map(f=>f.object),['open'])
console.log('Clearance audit OK, stacked floors, slope, mirror, small lamp, doors and route exclusions')
