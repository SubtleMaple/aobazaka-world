import assert from 'node:assert/strict'
import * as T from 'three'
import {Navigation} from '../src/player/navigation.js'
import {auditSurfaces} from './surface-audit.mjs'

const paint=(color,params={})=>new T.MeshBasicMaterial({color,...params})
const red=paint('red'),blue=paint('blue')
function plane(material,x=0,z=0,size=1){
  const obj=new T.Mesh(new T.PlaneGeometry(size,size),material)
  obj.position.set(x,0,z)
  return obj
}
function box(material,w,h,d,x,y,z){
  const obj=new T.Mesh(new T.BoxGeometry(w,h,d),material)
  obj.position.set(x,y,z)
  return obj
}
let tests=0
function audit(list,extra={}){
  const scene=new T.Scene()
  scene.add(...list)
  scene.updateMatrixWorld(true)
  const result=auditSurfaces({scene,...extra})
  assert.deepEqual(JSON.parse(JSON.stringify(result)),result,'report must be JSON-safe')
  tests++
  return result.findings
}
function check(name,count,list,extra){
  const findings=audit(list,extra)
  assert.equal(findings.length,count,name+': '+JSON.stringify(findings))
  return findings
}

check('same finish',0,[plane(red),plane(red)])
check('real clearance',0,[plane(red),plane(blue,0,.0001)])
check('float tolerance',1,[plane(red),plane(blue,0,.000024)])
check('edge contact',0,[plane(red),plane(blue,1)])
check('opaque cover',0,[plane(red),plane(blue),plane(paint('black'),0,.002,2)])
check('transparent cover',1,[plane(red),plane(blue),plane(paint('black',{transparent:true}),0,.002,2)])
check('hidden object',0,[plane(red),Object.assign(plane(blue),{visible:false})])
check('opposite culled faces',0,[plane(red),plane(paint('blue',{side:T.BackSide}))])
check('opposite double face',1,[plane(red),plane(paint('blue',{side:T.DoubleSide})).rotateY(Math.PI)])
check('depth bias',0,[plane(red),plane(paint('blue',{polygonOffset:true,polygonOffsetUnits:-1}))])
check('shallow intersection',0,[plane(red),plane(blue).rotateY(.001)])
const mirror=plane(blue)
mirror.scale.x=-1
check('reflected mesh',1,[plane(red),mirror])
const instances=new T.InstancedMesh(new T.PlaneGeometry(),blue,2)
instances.setMatrixAt(0,new T.Matrix4())
instances.setMatrixAt(1,new T.Matrix4().makeTranslation(3,0,0))
check('instances',2,[plane(red),plane(red,3),instances])

const tilted=new T.Group()
tilted.add(plane(red),plane(blue,.12,0,.93).rotateZ(.67))
tilted.rotation.set(.67483,.6472,.172)
tilted.position.set(221,-6.82,7.539)
const [contact]=check('tilted face',1,[tilted])
assert.ok(contact.area>.5&&contact.area<.9)
const street=plane(red)
street.userData.street=true
check('surface cut',0,[street,plane(blue)],{streetAt:()=>false})
const [rim]=check('partial cut',1,[street,plane(blue)],{streetAt:x=>x>.32})
assert.ok(rim.position[0]>.32)
const skipped=plane(blue)
skipped.geometry.setDrawRange(0,0)
check('empty draw range',0,[plane(red),skipped])
const world={nav:new Navigation()}
const first=check('player eye',1,[plane(red),plane(blue)],{world})
assert.equal(Object.hasOwn(world.nav,'lastKind'),false)
world.nav.lastKind='wood'
assert.deepEqual(check('repeatable eye',1,[plane(red),plane(blue)],{world}),first)
assert.equal(world.nav.lastKind,'wood')
check('underground',0,[plane(red).rotateX(Math.PI/2),plane(blue).rotateX(Math.PI/2)],{world})
check('inside solid',0,[plane(red),plane(blue),box(paint('green'),2,2,2,0,0,0)],{world})

const roofPair=[plane(red),plane(blue)]
for(const roof of roofPair){roof.rotateX(-Math.PI/2);roof.position.y=8}
check('roof hidden from footpaths',0,roofPair,{world})
const [roofHit]=check('roof visible from flight',1,roofPair,{world,flightViews:true})
assert.equal(roofHit.flying,true)
assert.ok(roofHit.eye[1]>8)
check('no free eye inside a roof sandwich',0,[...roofPair,box(paint('black'),90,.2,90,0,8.44,0)],{world,flightViews:true})

// A clipped polygon must keep its own vertices after the next triangles
// have been read. Probe a partially covered patch away from the last pair.
const partial=check('partially covered',2,[plane(red),plane(blue),plane(paint('black'),0,.001,.8),
  plane(red,15),plane(blue,15)])
assert.ok(partial.some(({position:[x,y]})=>Math.abs(x)<=.5&&Math.max(Math.abs(x),Math.abs(y))>.4))

const batch=new T.BufferGeometry()
batch.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0, 0,0,0,1,0,0,0,1,0],3))
batch.setAttribute('color',new T.Float32BufferAttribute([1,0,0,1,0,0,1,0,0, 0,0,1,0,0,1,0,0,1],3))
check('vertex colors within one batch',1,[new T.Mesh(batch,paint('white',{vertexColors:true}))])
batch.addGroup(0,3,1);batch.addGroup(3,3,0)
check('multi-material draw',1,[new T.Mesh(batch,[red,blue])])
batch.userData.distant={start:3}
check('alternative LOD not drawn together',0,[new T.Mesh(batch,[red,blue])])

// Reproduce the quay before the masonry was inset under the pavement.
const stone=paint('#8e9291'),wall=paint('#7d8c7a',{map:new T.Texture()})
const quay=new Navigation(),y=-2.44,width=2.58,lo=-10.05+15*.328,hi=27.96-15*.328,mid=(lo+hi)/2
quay.hole(43,mid,10,hi-lo)
quay.floor(39.29,mid,width,hi-lo,y)
const paving=()=>box(stone,width,.088,hi-lo,39.29,y-.044,mid)
const old=audit([box(wall,width,.89,hi-lo,39.29,y-.445,mid),paving()],{world:{nav:quay}})
assert.ok(old.some(f=>f.area>70&&f.normal[1]>.99&&Math.abs(f.position[1]-y)<.00001))
check('inset masonry',0,[box(wall,width-.032,.809,hi-lo-.022,39.29,y-.4925,mid),paving()],{world:{nav:quay}})

// The former convenience store canopy intersected at both exposed ends.
// Check an actual visible end, not just the horizontal strip on its front.
const edge=paint('#333440'),cream=paint('#e6dfc8'),alloy=paint('#748085')
const depth=1.259,w=9.035+8.17,x=(9.035-8.17)/2
const caps=audit([box(cream,w,.21,depth,x,3.004,depth/2),box(edge,w,.982,depth,x,3.552,depth/2),
  box(alloy,w,.078,depth+.06,x,4.036,depth/2),box(alloy,w,.074,.112,x,3.063,depth)],{world})
assert.ok(caps.some(f=>f.position[0]===-8.17&&f.normal[0]<-.99))
const layers=[[2.899,3.026,0,cream],[3.026,3.1,.044,alloy],[3.1,3.997,0,edge],[3.997,4.075,.03,alloy]]
check('flush canopy',0,layers.map(([a,b,over,m])=>
  box(m,9.044+over+8.19,b-a,depth+over,(9.044+over-8.19)/2,(b+a)/2,(depth+over)/2)),{world})
console.log('Surface audit checked '+tests+' fixtures, including the quay and store fascia.')
