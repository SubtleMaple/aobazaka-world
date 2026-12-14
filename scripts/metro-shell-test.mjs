import * as T from 'three'
import assert from 'node:assert/strict'
import {Navigation} from '../src/player/navigation.js'
import {COAST,EYE} from '../src/world/plan.js'
import './geometry-canvas.mjs'
import {metro} from '../src/places/metro/platform.js'

const nav=new Navigation()
const ctx={
  root:new T.Group(),subway:new T.Group(),nav,update:[],actions:[],events:[],
  uni:{trainPosition:{value:0}},lamp(){}
}
metro(ctx)
ctx.subway.updateMatrixWorld()

// In both street shaders the open rectangle is also the navigation cut.
// At the top tread a few millimetres of overlap used to put the pavement
// at the same depth as the stairs. Check both sides across the clear width.
assert.equal(nav.holes.length,3)
for(const [x,z,dx,dz] of [[4.72,16.20,0,1],[27.90,22.25,-1,0],[COAST,10.225,0,1]]){
  for(const side of [-.68,0,.68]){
    const u=x-dz*side,v=z+dx*side
    assert.ok(nav.ground(u-dx*.001,v-dz*.001),'Pavement ends too soon')
    assert.ok(!nav.ground(u+dx*.001,v+dz*.001),'Pavement covers the first tread')
    for(const t of [-.16,.01,.18]){
      const X=u+t*dx,Z=v+t*dz,y=nav.level(X,Z,0)
      assert.ok(Math.abs(y+Math.max(0,t)*1.565/2.79)<.002,'Incorrect threshold height')
      assert.ok(nav.canFit(X,Z,y),'Obstructed threshold')
    }
  }
}

// Test with the train absent so it cannot hide an opening into the sky.
// Skip decorative triangles smaller than 5 cm² and the extra distant LOD.
const faces=[]
for(const section of ctx.subway.children){
  if(section===ctx.stock)continue
  section.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent) return
    const {attributes:{position},index,drawRange}=mesh.geometry
    const count=Math.min(drawRange.count,index?.count??position.count)
    const vertex=i=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
    for(let i=drawRange.start;i<drawRange.start+count;i+=3){
      const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
      if(new T.Triangle(a,b,c).getArea()<.0005)continue
      const box=new T.Box3().setFromPoints([a,b,c])
      faces.push({mesh,a,b,c,box,center:box.getCenter(new T.Vector3())})
    }
  })
}

// Split the longest axis at the median. An early hit is enough for occlusion.
function partition(list){
  const box=new T.Box3()
  for(const f of list)box.union(f.box)
  if(list.length<=10)return {box,list}
  const {x,y,z}=box.getSize(new T.Vector3())
  const axis=x>y&&x>z?'x':y>z?'y':'z'
  list.sort((a,b)=>a.center[axis]-b.center[axis])
  const mid=list.length>>1
  return {box,left:partition(list.slice(0,mid)),right:partition(list.slice(mid))}
}
const tree=partition(faces)
const ray=new T.Ray(),point=new T.Vector3(),visible=new Set()
function blocked(node){
  if(!ray.intersectsBox(node.box))return false
  if(node.left)return blocked(node.left)||blocked(node.right)
  // Treat each ray as the centre of the view and use the larger of the
  // two camera near distances. Hidden station sections cannot seal a hole.
  for(const {mesh,a,b,c} of node.list){
    if(visible.has(mesh)&&ray.intersectTriangle(a,b,c,true,point)&&point.distanceToSquared(ray.origin)>=.01)return true
  }
  return false
}

// B1 is a straight descent. The platform should already fill the view
// through the stairwell from the pavement, before the first step.
let approach=0
for(const distance of [-3,-1.6,-.4,0,.67,1.32,1.49,2.47]){
  const z=10.225+distance,y=-Math.max(0,distance)*1.565/2.79
  for(const side of [-.63,0,.63]){
    const feet=new T.Vector3(COAST+side,y,z)
    for(const update of ctx.update)update(0,0,feet)
    visible.clear()
    ctx.subway.traverseVisible(o=>{if(o.isMesh)visible.add(o)})
    ray.origin.copy(feet);ray.origin.y+=EYE
    for(let j=0;j<=12;j++)for(let k=-4;k<=4;k++){
      ray.direction.set(k*.15-side,-7.2-j*.15,30-z).normalize()
      assert.ok(blocked(tree),'Missing B1 view through the stairs from '+feet.toArray())
      approach++
    }
  }
}
console.log(approach,'B1 approach rays passed')

// World X/Z and approximate floor level. Navigation selects the actual
// height where the platform and the upper landing occupy the same X/Z.
const routes={
  A1:[[4.72,22.7,-2.8],[4.72,24.6,-3.13],[4.72,27.87,-3.13],[3.31,27.95,-3.13],
      [.22,27.95,-4.02],[-3.11,28.51,-5.195],[-2.92,30.21,-5.195],[.4,30.2,-6.42],
      [1.8,30.2,-7.26],[12,32.77,-7.26],[3.1,32.23,-7.26]],
  A2:[[21.42,22.25,-2.78],[20.59,22.25,-3.13],[17,22.25,-3.13],[15,22.25,-3.78],
      [13.6,22.25,-4.6],[11.76,22.24,-4.98],[11.76,23.92,-5.29],[11.79,25.91,-6.59],
      [11.83,27.21,-7.26],[11.92,29.09,-7.26]],
  B1:[[COAST,16.71,-2.79],[COAST,17.93,-3.13],[COAST,19.75,-3.65],[COAST,21.4,-4.62],
      [COAST,22.91,-5.2],[COAST,24.61,-5.87],[COAST,26.72,-7.04],[COAST,28.54,-7.26],
      [COAST-1,32,-7.26],[COAST+9,32,-7.26]]
}
const samples=Number(process.argv[2]??4096)
assert.ok(Number.isSafeInteger(samples)&&samples>0,'Pass a positive integer sample count')
const goldenAngle=Math.PI*(3-Math.sqrt(5))
let total=0
for(const [route,points] of Object.entries(routes)){
  for(const [step,[x,z,hint]] of points.entries()){
    const floor=nav.level(x,z,hint)
    const label=route+' at '+x+', '+z
    assert.ok(Number.isFinite(floor),'Missing floor on '+label)
    assert.ok(nav.canFit(x,z,floor,nav.radius,false),'Unplayable camera on '+label)
    const feet=new T.Vector3(x,floor,z)
    for(const update of ctx.update)update(0,0,feet)
    visible.clear()
    ctx.subway.traverseVisible(o=>{if(o.isMesh)visible.add(o)})
    ray.origin.set(x,floor+EYE,z)
    // The first point lies inside a real street opening. Keep it open.
    if(step===0){
      ray.direction.set(0,1,0)
      assert.ok(!blocked(tree),'Capped entrance on '+label)
    }
    let leaks=0
    for(let i=0;i<samples;i++){
      // Fibonacci sphere, testing both above and below eye level.
      const dy=2*(i+.5)/samples-1,r=Math.sqrt(1-dy*dy),angle=goldenAngle*i
      ray.direction.set(Math.sin(angle)*r,dy,Math.cos(angle)*r)
      if(blocked(tree))continue
      if(dy>0){
        const hit=ray.at(-ray.origin.y/dy,point)
        if(nav.holes.some(h=>hit.x>h.x0-.01&&hit.x<h.x1+.01&&hit.z>h.z0-.01&&hit.z<h.z1+.01))continue
      }
      leaks++
    }
    assert.equal(leaks,0,'Rays escaped the metro shell on '+label)
    total+=samples
  }
}
console.log('Metro shell OK, '+total+' rays tested across A1, A2 and B1')
