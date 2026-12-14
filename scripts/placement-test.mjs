import './geometry-canvas.mjs'
import * as T from 'three'
import assert from 'node:assert/strict'
import {Navigation} from '../src/player/navigation.js'
import {inside} from '../src/world/plan.js'
import {strand} from '../src/places/shore/plan.js'
import {terrain} from '../src/places/shore/terrain.js'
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
const noop=()=>{},scenery=new Proxy({},{get:()=>noop})
const ctx={root,nav,garden:scenery,land:scenery,climate:{state:{}},stone:noop,scope:noop,
  lamp:noop,dry:noop,range:noop,uni:{},update:[],actions:[],events:[]}
terrain(ctx)
const rocks=[]
const seats=[],doors=[],riverSurfaces=[]
function collect(node){
  if(node.name==='木製ベンチ')seats.push(node)
  if(node.name==='二丁目・通用口')doors.push(node)
}

// Snapshot the authored transforms at the last moment before batching.
// This hook is confined to this test process. Normal rendering is unchanged.
const clear=T.Group.prototype.clear
try{
  T.Group.prototype.clear=function(){
    this.traverse(collect)
    if(this.name==='川辺の遊歩道'){
      this.traverse(o=>{
        if(o.isMesh&&o.geometry.type==='BoxGeometry')riverSurfaces.push(new T.Box3().setFromObject(o,true))
      })
    }
    return clear.call(this)
  }
  riverside(ctx,{})
  for(const make of [quarters,park,edges,square,bus,shrine,terrace,village,motors])make(ctx)
  const garden=new Proxy({stone:(...args)=>rocks.push(args)},{get:(t,k)=>t[k]??noop})
  seafront({...ctx,garden})
}finally{
  delete T.Group.prototype.clear
}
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
// The two full-length boxes used to draw different materials at the
// exact same height. Sample both approaches as well as under the span.
let tiles=0
for(const x of [38.641,39.27,40.084])for(let z=-4.809;z<22.96;z+=.199){
  const y=nav.level(x,z,-2.44,.03)
  const tops=riverSurfaces.filter(b=>x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z&&Math.abs(y-b.max.y)<.001)
  check(tops.length===1,'riverside surface count '+tops.length,new T.Vector3(x,y,z))
  tiles++
}
// The wave grid must transition from the raised strand to open water
// inside the wet footing. A wider grid cell makes an exposed water ramp.
const sea=root.getObjectByName('水ノ宮海岸 ・ 潮の満ち引き')
const pos=sea.geometry.attributes.position
const stride=sea.geometry.parameters.widthSegments+1
const walls=nav.blocks.filter(b=>b.label==='離岸堤')
assert.equal(walls.length,2)
for(const edge of strand){
  const wall=walls.find(w=>w.x0<edge&&edge<w.x1)
  assert.ok(wall)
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
console.log({benches:seats.length,feet,bikes:bikes.length,doors:entrances.length,pavement:tiles,armour:armour.length})
assert.equal(rocks.length,52)
assert.equal(armour.length,rocks.length)
assert.equal(seats.length,40)
assert.equal(entrances.length,32)
assert.ok(bikes.length>=17)
assert.deepEqual(failures,[])
