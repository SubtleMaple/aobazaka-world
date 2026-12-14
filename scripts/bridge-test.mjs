import './geometry-canvas.mjs'
import * as T from 'three'
import assert from 'node:assert/strict'
import {Navigation} from '../src/player/navigation.js'
import {infrastructure} from '../src/districts/seven-rain/street.js'
import {riverside} from '../src/places/river.js'
import {bridgeHeight,ROAD_BRIDGE} from '../src/world/plan.js'
import {streetGeometry} from '../src/render/ground.js'

const nav=new Navigation(),root=new T.Group(),noop=()=>{}
const garden={stone:noop,shrub:noop,tree:noop}
riverside({nav,root,garden,land:{disk:noop},lamp:noop,dry:noop,uni:{}},{})
// The western approaches share sidewalks with the utility poles.
infrastructure(root,(x,z,w,d)=>nav.block(x,z,w,d,-.3,8,'電柱'))
root.updateMatrixWorld(true)
const solids=[]
root.traverse(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)})
const ray=new T.Raycaster()
function cast(x,y,z,dy,targets=solids){
  ray.ray.origin.set(x,y,z)
  ray.ray.direction.set(0,dy,0)
  return ray.intersectObjects(targets,false).map(hit=>hit.point.y)
}

// Sample both portals, all crossbeams and the lights over the quay.
const quay=-2.44
let low=Infinity,where
for(const x of [38.31,38.64,39.27,39.895,40.15]){
  for(let i=0;i<=107;i++){
    const z=4.15+i*.1
    const [ceiling]=cast(x,quay+.02,z,1)
    if(z>=4.6&&z<=14.4)assert.ok(Number.isFinite(ceiling),`missing deck at ${x}, ${z}`)
    if(ceiling-quay<low){low=ceiling-quay;where=[x,z]}
  }
}
assert.ok(low>=2.78,`quay clearance ${low.toFixed(3)} m at ${where}, expected ≥ 2.78 m`)

// Walk out and back with the same feet. Never reset y at a layer crossing.
function traverse(x,z,endX,endZ,height){
  const n=Math.ceil(Math.hypot(endX-x,endZ-z)/.12)
  const p=new T.Vector3(x,height(x),z)
  for(let i=0;i<=2*n;i++){
    const t=1-Math.abs(i/n-1)
    const u=x+(endX-x)*t,v=z+(endZ-z)*t
    nav.move(p,u-p.x,v-p.z)
    assert.ok(Math.hypot(p.x-u,p.z-v,p.y-height(u))<1e-5,`blocked or wrong level at ${u}, ${v}: ${p.toArray()}`)
  }
}
for(const x of [38.31,39.27,40.15]){
  traverse(x,-4.8,x,22.54,()=>quay)
  for(let z=-4.8;z<=22.54;z+=.8){
    assert.ok(Math.abs(cast(x,quay+.2,z,-1)[0]-quay)<.01,`bad paving at ${x}, ${z}`)
  }
}

// Check every hit in the asphalt pass. A hidden flat sheet would cut the tunnel.
const {west,east,curb}=ROAD_BRIDGE
const asphalt=new T.Mesh(streetGeometry())
asphalt.material.side=T.DoubleSide
for(const z of [5.22,9.5,13.78]){
  const height=x=>bridgeHeight(x)+(z!==9.5&&x>=west&&x<=east?curb:0)
  traverse(west-1.25,z,east+.4,z,height)
  assert.equal(nav.shelter(39.27,quay,z),'underbridge')
  assert.equal(nav.shelter(39.27,height(39.27),z),'open')
  assert.equal(nav.level(39.27,z,0),-Infinity,'phantom floor between levels')
  for(let x=west-.29;x<east+.4;x+=.41){
    const hits=cast(x,2,z,-1,[asphalt])
    assert.ok(hits.length&&hits.every(y=>Math.abs(y-bridgeHeight(x))<.001),`bad asphalt at ${x}, ${z}`)
    if(z!==9.5&&x>west&&x<east)assert.ok(Math.abs(cast(x,2,z,-1)[0]-height(x))<.01,`bad sidewalk at ${x}, ${z}`)
  }
}
console.log(`Bridge clearance ${low.toFixed(3)} m, quay and deck crossings OK`)
