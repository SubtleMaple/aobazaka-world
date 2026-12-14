import assert from 'node:assert/strict'
import * as T from 'three'
import './geometry-canvas.mjs'
import {bench} from '../src/places/park.js'
import {freeze} from '../src/render/bake.js'
import {createSupportAudit} from './support-audit.mjs'

// Small, reproducible scenes with no DOM, real mesh transformations and
// the same geometry merger as the game. Names are for assertions only.
const scene=new T.Scene(),audit=createSupportAudit(),mat=new T.MeshStandardMaterial()
function add(p,node,x,y,z){
  p.add(node)
  node.position.set(x,y,z)
  return node
}
function group(parent,x,y,z,name){
  const g=add(parent,new T.Group(),x,y,z)
  g.name=name
  return g
}
function box(p,x,y,z,w,h,d){
  return add(p,new T.Mesh(new T.BoxGeometry(w,h,d),mat),x,y,z)
}
function seat(x,y,z,name){
  const g=group(rig,x,y,z,name)
  g.rotation.y=.47
  for(const s of [-1,1])for(const t of [-1,1]){
    box(g,.6*s,.235,.2*t,.06,.41,.06)
    box(g,.6*s,.017,.2*t,.095,.034,.095)
  }
  box(g,0,.47,0,1.42,.08,.62)
}
function stool(x,y,z,name){
  const g=group(rig,x,y,z,name)
  for(const [h,r,thickness] of [[.025,.227,.05],[.315,.044,.57],[.631,.247,.081]]){
    add(g,new T.Mesh(new T.CylinderGeometry(r,r,thickness,12),mat),0,h,0)
  }
}

const rig=group(scene,0,0,0,'test')
const street=box(scene,0,-.15,0,24,.3,20)
street.userData.street=true
seat(-5,0,1,'stable')
seat(-2,.38,1,'inAir')
box(scene,1,.18,1,1.7,.36,2)
seat(1,.36,1,'platform')
box(scene,3.5,.18,1,1,.36,2)
seat(4,.36,1,'overhang')
seat(8,0,1,'well')
stool(-5,0,-2,'pedestal')
stool(-2,.063,-2,'highBase')
// The actual slatted bench, with rounded feet, in a transformed parent.
const park=group(rig,1,0,-5,'park')
park.rotation.y=.24
bench(park,0,0,0).name='parkGround'
bench(park,3,.26,0).name='parkRaised'
box(group(rig,-7,.33,4,'twoSided'),0,0,0,.21,.24,.32).material=
  new T.MeshStandardMaterial({side:T.DoubleSide})
// The same bench can be supported by a single instanced platform.
const deck=add(scene,new T.InstancedMesh(new T.BoxGeometry(3,.28,1.5),mat,1),3,.14,5)
deck.setMatrixAt(0,new T.Matrix4())
bench(rig,3,.28,5).name='instancedDeck'
const hanging=group(rig,-2,0,3,'mounted')
box(hanging,0,.77,0,.55,.25,.23)
box(hanging,0,1.37,0,.02,1,.02)
box(scene,-2,1.91,3,1.32,.13,1)
box(group(rig,0,.42,3,'loose'),0,0,0,.26,.39,.31)
box(group(rig,2,.15,3,'crate'),0,0,0,.48,.30,.321)
scene.updateMatrixWorld(true)
audit.onGroup(rig)
freeze(rig)
scene.updateMatrixWorld(true)
const {stats,findings}=audit.scan({scene,world:{},streetAt:x=>x<7})
const byName=new Map(findings.map(f=>[f.source,f]))
assert.deepEqual([...byName.keys()].sort(),['highBase','inAir','loose','overhang','parkRaised','twoSided','well'])
assert.equal(findings.length,byName.size)
assert.equal(stats.legAssemblies,8)
assert.equal(stats.pedestals,2)
assert.equal(byName.get('inAir').severity,'error')
assert.ok(byName.get('inAir').contacts.every(c=>c.gap===.38))
assert.equal(byName.get('overhang').contacts.filter(c=>c.gap===.36).length,2)
assert.equal(byName.get('highBase').contacts[0].gap,.063)
assert.equal(byName.get('loose').contacts[0].gap,.225)
assert.equal(byName.get('twoSided').contacts[0].gap,.21)
assert.equal(byName.get('parkRaised').contacts.length,4)
assert.ok(byName.get('parkRaised').contacts.every(c=>c.gap===.26))
assert.ok(byName.get('well').contacts.every(c=>c.gap===null))
console.log('Support audit fixtures passed',stats)
