import assert from 'node:assert/strict'
import * as T from 'three'
import {airspace} from '../src/player/airspace.js'
import {readView,viewHash} from '../src/player/flight.js'
import {Navigation} from '../src/player/navigation.js'
import {EYE} from '../src/world/plan.js'

// Frame skips, two-sided mirrors, an opening door and an overhanging roof.
// Launch at the wall with displacements larger than the entire fixture.
const root=new T.Group(),nav=new Navigation()
const sheet=(x,y,z,w,h,rotation=0)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial())
  m.position.set(x,y,z)
  m.rotation.x=rotation
  m.layers.mask=0
  root.add(m)
  return m
}
const door=sheet(0,1.5,0,5,3)
door.scale.x=-1
sheet(0,3,0,6,6,Math.PI/2)
const pillar=sheet(-4,1.5,0,6,3)
pillar.rotation.y=Math.PI/2
const trim=sheet(5,.81,0,3,.045)
trim.material.transparent=true
trim.material.opacity=.27
const glass=sheet(9,2,0,4,4)
glass.material=new T.ShaderMaterial({transparent:true,userData:{solid:true}})
const slope=sheet(16,2,0,5,6,Math.PI/2-.33)
const cube=new T.InstancedMesh(new T.BoxGeometry(2,4,.01),new T.MeshStandardMaterial(),2)
for(const [i,x] of [22,25].entries())cube.setMatrixAt(i,new T.Matrix4().makeTranslation(x,2,0))
root.add(cube)
const physics=airspace({root,nav}),p=new T.Vector3()
function move(origin,step){
  p.fromArray(origin);p.y+=EYE
  physics.move(p,new T.Vector3(...step))
  p.y-=EYE
  assert.ok(p.toArray().every(Number.isFinite))
  return p
}
for(const x of [-2,-1.19,0,.32,1.26,2,5.24,9,22,25]){
  for(const speed of [.14,.411,1.82,7.392,14]){
    for(const side of [-1,1]){
      const gap=Math.max(.191,Math.min(.18+speed*.4,2))
      const q=move([x,.03,side*gap],[0,0,-side*speed])
      assert.ok(Math.abs(side*q.z-(x>=22?.185:.18))<.001,'thin wall '+[x,speed,side,q.z])
    }
  }
}
assert.ok(move([0,0,1],[0,6,0]).y+EYE<2.91,'ceiling')
assert.ok(move([0,12,1],[0,-14,0]).y>2.96,'roof')
assert.ok(move([0,.2,1],[0,-6,0]).y>=0,'street')
assert.ok(!physics.canDescend(new T.Vector3(0,7,1),0),'landing through roof')
assert.ok(physics.canDescend(new T.Vector3(0,2,1),0))
assert.ok(move([0,4,1],[0,0,-4]).z< -2.99,'overflight')
assert.ok(move([-3,.04,1],[-2,0,-1.8]).x> -3.83&&p.z<-.74,'glance along wall')
door.position.x=-10
assert.ok(move([0,.04,1],[0,0,-2]).z<-.99,'opening')
assert.ok(move([16,5,0],[0,-5,0]).y>slope.position.y-1,'sloped surface')
const link=viewHash({x:17.58429,y:1.675,z:-8.12},56.5,-Math.PI/2,{hour:12,weather:1})
const saved=readView(link)
assert.equal(saved.x,17.584)
assert.equal(saved.weather,1)
for(const invalid of ['#qa','#view=1,2,3,4,5','#view=NaN,0,0,0,0','#view=1000,0,0,0,0','#view=5,2,3,2,0,-1,2','#view=4,4,4,1,0,23,8','#view=1,2,3,1,0,22','#view=1,,2,3,0',link+'<'])assert.equal(readView(invalid),null)
console.log('Flight collision tests passed. 100 fast approaches, roof, slope, landing, glazing, sliding and framing.')
