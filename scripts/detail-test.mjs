import * as T from 'three'
import assert from 'node:assert/strict'
import {withDistant} from '../src/render/detail.js'
import {compact} from '../src/render/indexed.js'
import {freeze} from '../src/render/bake.js'

// Pure geometry check independent of the graphics driver. The reduced index
// has to be in range for every shape, including caps and mirrored geometry.
const curve=new T.CatmullRomCurve3([new T.Vector3(1,5,-6),new T.Vector3(1,4,-1),new T.Vector3(1,5,4)])
const m=new T.MeshBasicMaterial()
let before=0,after=0,checks=0
for(const r of [6,7,8,10,11,12,13,16,17,24,32])for(const shape of [
  new T.CylinderGeometry(.05,.1,2,r),new T.CylinderGeometry(.045,.045,1,r,1,true),
  new T.CylinderGeometry(0,.065,1,r),new T.CylinderGeometry(.065,0,1,r),new T.ConeGeometry(.05,1,r),
  new T.TorusGeometry(.15,.019,7,r),new T.TubeGeometry(curve,13,.02,r),
  new T.SphereGeometry(.05,r,11),new T.SphereGeometry(.076,r,9,0,Math.PI,0,Math.PI*.48)
]){
  const n=shape.index.count,points=shape.attributes.position.count
  const count=Math.max(35,Math.ceil(9900/n))
  const a=new Uint32Array(n*count)
  const entries=Array.from({length:count},(_,j)=>{
    for(let i=0;i<n;i++)a[j*n+i]=shape.index.array[i]+j*points
    return [new T.Mesh(shape,m),new T.Matrix4().makeScale(j%2?-1:1,1,1),j%4]
  })
  const geo=new T.BufferGeometry()
  const indexed=withDistant(geo,entries,a)
  const far=geo.userData.distant
  if(!far)continue
  const indices=indexed.subarray(far.start),per=indices.length/count
  before+=n;after+=per
  assert.equal(indices.length,far.ranges[3])
  assert.equal(per%3,0)
  assert.ok(per<n)
  if(shape.type==='TubeGeometry'){
    // Every authored bend must still have a ring in the distant mesh.
    const {radialSegments,tubularSegments}=shape.parameters
    const rings=new Set()
    for(const i of indices.subarray(0,per))rings.add(Math.floor(i/(radialSegments+1)))
    assert.equal(rings.size,tubularSegments+1,'distant cable skipped a centreline sample')
  }
  const v=(i,att='position')=>new T.Vector3().fromBufferAttribute(shape.attributes[att],i)
  for(let i=0;i<per;i+=3){
    const [x,y,z]=indices.subarray(i,i+3)
    assert.ok(x<points&&y<points&&z<points,shape.type)
    const face=new T.Triangle(v(x),v(y),v(z))
    const norm=face.getNormal(new T.Vector3())
    const mean=v(x,'normal').add(v(y,'normal')).add(v(z,'normal'))
    if(face.getArea()>1e-8)assert.ok(norm.dot(mean)>-.016,'Winding '+shape.type+' '+r)
    assert.deepEqual(Array.from(indices.subarray(per+i,per+i+3)),[y+points,x+points,z+points])
  }
  checks++
}
const root=new T.Group()
const col=new T.MeshStandardMaterial({color:0x002211})
for(let j=0;j<890;j++){
  const item=new T.Mesh(new T.CylinderGeometry(.083,.083,1,16),col)
  item.position.set(j%48,.5,Math.floor(j/48));root.add(item)
}
freeze(root)
assert.ok(root.children.length>1)
for(const {geometry:g} of root.children){
  assert.ok(g.userData.distant)
  const p=g.attributes.position.count
  assert.ok(g.index.array.every(i=>i<p))
  const arr=compact(g,g.index.array)
  assert.ok(arr.every(i=>i<g.attributes.position.count))
}
assert.ok(checks>74)
console.log(checks,'radial patterns checked. Submitted indices at distance',Math.round(100*after/before)+'%.',root.children.length,'spatial batches.')

