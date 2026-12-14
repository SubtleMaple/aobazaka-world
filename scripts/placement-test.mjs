import './geometry-canvas.mjs'
import * as T from 'three'
import assert from 'node:assert/strict'
import {freeze} from '../src/render/bake.js'
import {sight} from '../src/render/sight.js'
import {Navigation} from '../src/player/navigation.js'
import {inside} from '../src/world/plan.js'
import {garden as makeGarden} from '../src/world/trees.js'
import {strand,beachY,WATER} from '../src/places/shore/plan.js'
import {terrain} from '../src/places/shore/terrain.js'
import {shop} from '../src/districts/seven-rain/store.js'
import {town} from '../src/districts/seven-rain/town.js'
import {bus} from '../src/places/bus.js'
import {edges} from '../src/places/edges.js'
import {motors} from '../src/places/motors.js'
import {park} from '../src/places/park.js'
import {quarters} from '../src/places/quarters.js'
import {riverside} from '../src/places/river.js'
import {seafront} from '../src/places/shore/quay.js'
import {shrine} from '../src/places/shrine.js'
import {square} from '../src/places/square.js'
import {terrace} from '../src/places/shore/terrace.js'
import {village} from '../src/places/shore/village.js'

const nav=new Navigation(),root=new T.Group()
const noop=()=>{},petals=[],planterMeshes=[]
const plantings=makeGarden({nav,root:new T.Group(),dry:noop})
const scenery=new Proxy({},{get:()=>noop})
const stationGarden=new Proxy({
  tree(x,z,h,species,y,detail,solid){
    if(species==='sakura'&&solid===false)plantings.tree(x,z,h,species,y,detail,solid)
  },
  catchPetals(...parts){
    planterMeshes.push(...parts)
    plantings.catchPetals(...parts)
  }
},{get:(t,k)=>t[k]??noop})
const ctx={root,nav,garden:scenery,land:scenery,climate:{state:{}},stone:noop,scope:noop,
  lamp:noop,dry:noop,range:noop,uni:{},update:[],actions:[],events:[]}
terrain(ctx)
const rocks=[]
const seats=[],doors=[],riverSurfaces=[]
const rings=[
  {x:7.778,z:28.711,y:.463,r:1.718,n:26,start:0,parts:[]},
  {x:-7.246,z:48.978,y:.089,r:1.977,n:14,start:Math.PI/2,parts:[]},
  {x:-7.246,z:48.978,y:.188,r:1.977,n:14,start:Math.PI/2,parts:[]}
]
function collect(node){
  if(node.isMesh&&node.geometry.type==='BoxGeometry'){
    const m=node.matrixWorld.elements
    for(const ring of rings){
      if(Math.abs(m[13]-ring.y)<.0001&&Math.abs(Math.hypot(m[12]-ring.x,m[14]-ring.z)-ring.r)<.0001)
        ring.parts.push(node)
    }
  }
  if(node.name==='木製ベンチ')seats.push(node)
  if(node.name==='二丁目・通用口')doors.push(node)
}

// Snapshot the authored transforms at the last moment before batching.
// This hook is confined to this test process. Normal rendering is unchanged.
const clear=T.Group.prototype.clear
try{
  T.Group.prototype.clear=function(){
    this.traverse(collect)
    if(this.name.startsWith('木立 ')){
      for(const o of this.children)if(o.scale.y===.004)petals.push(o.position.clone())
    }
    if(this.name==='川辺の遊歩道'){
      this.traverse(o=>{
        if(o.isMesh&&o.geometry.type==='BoxGeometry')riverSurfaces.push(new T.Box3().setFromObject(o,true))
      })
    }
    return clear.call(this)
  }
  riverside(ctx,{})
  for(const make of [quarters,park,edges,square,bus,shrine,terrace,village,motors]){
    make(make===square||make===village?{...ctx,garden:stationGarden}:ctx)
  }
  plantings.finish()
  const garden=new Proxy({stone:(...args)=>rocks.push(args)},{get:(t,k)=>t[k]??noop})
  seafront({...ctx,garden})
}finally{
  delete T.Group.prototype.clear
}
// Check the four raised cherry trees at both stations. Fallen petals
// must rest on the actual planter surface or on the pavement beside it.
const drop=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
const counts=[0,0,0,0]
for(const {x,y,z} of petals){
  drop.ray.origin.set(x,1,z)
  const top=drop.intersectObjects(planterMeshes,false)[0]?.point.y??0
  assert.ok(y>=top&&y-top<.004,'Unsupported petal at '+[x,y,z])
  counts[(x>200?2:0)+(top>0?1:0)]++
}
assert.ok(counts.every(n=>n>0),'Missing pavement or planter petals at a station')
console.log(petals.length,'supported station petals',counts)
const blocks=(x,z,w,d,top=8)=>nav.block(x,z,w,d,-.3,top,'二丁目')
const district=new T.Group()
town(district,blocks,noop)
district.updateMatrixWorld(true)
district.traverse(collect)

const failures=[]
const point=(m,x,z,y=0)=>new T.Vector3(x,y,z).applyMatrix4(m.matrixWorld)
const check=(ok,why,pos)=>{
  if(!ok)failures.push(why+' at '+pos.toArray().map(v=>v.toFixed(3)).join(', '))
}
const hits=(p,r)=>nav.blocks.filter(b=>nav.project(p.clone(),b,r))
const labels=list=>list.map(b=>b.label).join(' / ')
let feet=0
for(const bench of seats){
  const center=point(bench,0,0)
  const parts=bench.children.map(m=>new T.Box3().setFromObject(m,true))
  const pads=parts.filter(bb=>Math.abs(bb.min.y-center.y)<.002)
  check(pads.length===4,'expected four contact patches',center)
  const collision=hits(center,.015)
  check(collision.length===1,'bench collision: '+labels(collision),center)
  for(const bb of pads){
    const {x,z}=bb.getCenter(new T.Vector3())
    const foot=new T.Vector3(x,bb.min.y,z)
    check(Math.abs(nav.level(x,z,bb.min.y,.28)-bb.min.y)<.004,'foot off floor',foot)
    const blockers=hits(foot,.045)
    check(blockers.length===1&&blockers[0]===collision[0],'foot in another object: '+labels(blockers),foot)
    feet++
  }
  // Arm pads belong at the ends, over the feet and forward of the back.
  const inner=bench.matrixWorld.clone().invert()
  const extent=Math.max(...parts.map(b=>b.clone().applyMatrix4(inner).max.x))
  const arms=bench.children.map(o=>o.position).filter(v=>v.y>.66&&v.y<.73&&Math.abs(v.x)>.1)
  check(arms.length===2&&arms[0].x*arms[1].x<0&&arms.every(v=>
    v.z>0&&extent-Math.abs(v.x)<.16&&extent-Math.abs(v.x)>.044),'misaligned armrest',center)
  for(const x of [-.53,0,.53]){
    const front=point(bench,x,.745)
    check(nav.canFit(front.x,front.z,front.y,nav.radius,false),'obstructed approach: '+labels(hits(front,nav.radius)),front)
  }
}
// These are post-bake clones. Test the tyre and stand datum, then look
// for walls penetrating a wheel or the handlebar. A wheel rack is expected.
root.updateMatrixWorld(true)
const bikes=root.children.filter(o=>o.name==='駅の自転車')
for(const bicycle of bikes){
  const bb=new T.Box3().setFromObject(bicycle,true)
  const {x,z}=bicycle.position
  check(Math.abs(nav.level(x,z,0)-bb.min.y)<.003,'bicycle off floor',bicycle.position)
  for(const [u,v,r] of [[-.57,0,.036],[.57,0,.036],[-.812,0,.069],[-.25,.252,.023],[-.25,-.252,.023]]){
    const target=point(bicycle,u,v)
    const occupied=hits(target,r).filter(b=>b.label!=='自転車'&&b.label!=='駐輪場')
    check(!occupied.length,'bicycle in '+labels(occupied),target)
  }
}

// A distant facade south of the playable boundary is scenery.
const entrances=doors.filter(d=>{
  const {x,z}=point(d,0,.596)
  return inside(x,z,nav.bounds)
})
for(const door of entrances){
  for(const x of [-.31,0,.31]){
    const pos=point(door,x,.596)
    check(nav.canFit(pos.x,pos.z,0,.218,false),'blocked blue door: '+labels(hits(pos,.218)),pos)
  }
}
// At a grazing angle the original lightbox and soffit drew competing
// end faces. Check both open ends and the underside of the L-shaped bend.
const store=new T.Group()
shop(store,noop,new T.Group(),new T.MeshBasicMaterial())
store.updateMatrixWorld(true)
const capProbe=new T.Raycaster(),parts=[]
store.traverse(o=>{if(o.isMesh)parts.push(o)})
function cap(point,dir,distance){
  capProbe.set(new T.Vector3(...point),new T.Vector3(...dir))
  const faces=capProbe.intersectObjects(parts,false).filter(h=>Math.abs(h.distance-distance)<.001)
  assert.equal(new Set(faces.map(h=>h.object)).size,1,'overlap or missing piece at fascia '+point)
}
for(const h of [2.95,3.04,3.073,3.105,3.94,4.016,4.065]){
  cap([8.667,h,-7.28],[0,0,1],1)
  cap([-9.19,h,.72],[1,0,0],1)
}
cap([8.881,1.899,.68],[0,1,0],1)

// The two full-length boxes used to draw different materials at the
// exact same height. Sample both approaches as well as under the span.
let tiles=0
for(const x of [38.641,39.27,40.084])for(let z=-4.809;z<22.96;z+=.199){
  const y=nav.level(x,z,-2.44,.03)
  const tops=riverSurfaces.filter(b=>x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z&&Math.abs(y-b.max.y)<.001)
  check(tops.length===1,'riverside surface count '+tops.length,new T.Vector3(x,y,z))
  tiles++
}
// Probe both the inner and outer ends of every joint. An untapered
// block overlaps its neighbour on the inside and leaves a gap outside.
const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1)
let joints=0
for(const {x,y,z,r,n,start,parts} of rings){
  assert.equal(parts.length,n)
  for(let i=0;i<n;i++){
    const angle=start+(i+.5)*2*Math.PI/n
    const u=Math.sin(angle),v=Math.cos(angle)
    for(const edge of [-.1,.1])for(const offset of [-.01,0,.01]){
      const radius=(r+edge)/Math.cos(Math.PI/n)
      down.ray.origin.set(x+radius*u+offset*v,y+.25,z+radius*v-offset*u)
      const hits=down.intersectObjects(parts,false)
      check(hits.length===(offset===0?0:1),'overlap or gap in the curb',down.ray.origin)
    }
    joints++
  }
}
// The wave grid must transition from the raised strand to open water
// inside the wet footing. A wider grid cell makes an exposed water ramp.
const sea=root.getObjectByName('水ノ宮海岸 ・ 潮の満ち引き')
const pos=sea.geometry.attributes.position
const stride=sea.geometry.parameters.widthSegments+1
const sand=root.getObjectByName('水ノ宮 ・ 白砂の浜')
const walls=nav.blocks.filter(b=>b.label==='離岸堤')
assert.equal(walls.length,2)
for(const edge of strand){
  const wall=walls.find(w=>w.x0<edge&&edge<w.x1)
  assert.ok(wall)
  // Beyond the wall, look horizontally through gaps in the armour at
  // low tide. The sand must turn down into the sea, not end in mid-air.
  const side=edge===strand[0]?-1:1
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(-side,0,0),.01,1.5)
  let checks=0
  for(let z=wall.z0-.073;z>wall.z0-9;z-=.19){
    const shore=beachY(edge,z)
    if(shore<WATER-.108)continue
    ray.ray.origin.set(edge+side*1.15,(shore+WATER-.135)/2,z)
    assert.ok(ray.intersectObject(sand,false).length,'Open sand edge at '+edge+', '+z)
    checks++
  }
  assert.ok(checks>4)
  for(let i=0;i<pos.count;i+=stride){
    let last=-Infinity,covered=false
    for(let j=0;j<stride;j++){
      const x=pos.getX(i+j)+sea.position.x
      assert.ok(x>last)
      if(last<edge&&edge<x)covered=last>wall.x-.253&&x<wall.x+.253
      last=x
    }
    assert.ok(covered,'Exposed wave transition at '+edge)
  }
}
const armour=nav.blocks.filter(b=>b.label==='消波石')
for(const [x,z,w,h,y] of rocks){
  const rock=armour.find(b=>b.x===x&&b.z===z)
  const center=new T.Vector3(x,y+.41*h,z)
  check(rock&&rock.r>=.55*w&&rock.r<=.65*w&&rock.top>=center.y+.6*w&&rock.bottom<=center.y-.6*w,
    'missing or misaligned breakwater stone',center)
}
for(const [x,z] of [[160.747,-19.717],[219.098,-18.491]]){
  const y=nav.level(x,z,-2.7,.33)
  check(Number.isFinite(y)&&nav.canFit(x,z,y,nav.radius,false),'blocked beach',new T.Vector3(x,y,z))
}
console.log({benches:seats.length,feet,bikes:bikes.length,doors:entrances.length,pavement:tiles,armour:armour.length,joints})
assert.equal(rocks.length,52)
assert.equal(armour.length,rocks.length)
assert.equal(seats.length,40)
assert.equal(entrances.length,32)
assert.ok(bikes.length>=17)
assert.deepEqual(failures,[])

// The corner flats by the bookstore have a separate cladding batch.
// Their padded walking obstacle used to cull the walls beyond 4.5 m,
// even though the windows, sills and pipes were still rendered.
freeze(district)
const facades=district.children.filter(o=>o.material?.userData.period)
const behind=new T.Mesh(new T.BoxGeometry(.3,.3,.3))
behind.position.set(-2,3,49)
district.add(behind)
const cull=sight({root:district,nav,noMirror:new WeakSet()})
const lens=new T.Raycaster()
lens.layers.enable(1)
let probes=0
for(const [dx,dz] of [[.74,-.673],[1,0],[0,-1]]){
  for(const d of [3.5,4.4,4.7,5,7,9,14]){
    const feet=new T.Vector3(8.94+d*dx,0,38.48+d*dz)
    cull(feet)
    if(dx&&dz)assert.equal(behind.layers.mask,0,'A building must still hide objects behind it')
    for(const y of [2.8,5.8,8.6,11.5]){
      if(dx)checkWall([8.94,y,43.04],[-1,0,0])
      if(dz)checkWall([4,y,38.48],[0,0,1])
    }
    function checkWall(point,normal){
      const vector=new T.Vector3(...normal)
      lens.set(new T.Vector3(...point).addScaledVector(vector,-1),vector)
      const hit=lens.intersectObjects(facades,false)[0]
      assert.ok(hit&&Math.abs(hit.distance-1)<.001,'Missing wall at '+point+' from '+feet.toArray())
      probes++
    }
  }
}
console.log(probes,'corner facade visibility probes passed')
