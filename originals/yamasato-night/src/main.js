import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createModel, illuminate, view } from './model.js'
import {nightFilm} from './night.js'
const canvas = document.querySelector('canvas')
let renderer
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference:'high-performance' })
} catch (err) {
  document.getElementById('failure').hidden = false
  throw err
}
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = .972
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x141c29)
const world = createModel()
scene.add(world)
if (world.name) document.title = world.name

// 动态物体或离场编组可使用固定的取景包围盒。
const bounds = view.bounds ? new THREE.Box3(...view.bounds.map(v => new THREE.Vector3(...v))) :
  new THREE.Box3().setFromObject(world)
const center = bounds.getCenter(new THREE.Vector3())
const span = bounds.getSize(new THREE.Vector3()).length()
if (!(span > 0 && Number.isFinite(span))) throw Error('模型包围盒无效')
const target = view.target ? new THREE.Vector3(...view.target) : center.clone()
const rad = THREE.MathUtils.degToRad
const direction = new THREE.Vector3().setFromSphericalCoords(1,
  rad(90 - (view.elevation)), rad(view.azimuth))
const distance = view.distance ?? span * 2
const camera = new THREE.OrthographicCamera()
camera.near = span / 1500
camera.far = distance * 6 + span
camera.position.copy(target).addScaledVector(direction, distance)
camera.lookAt(target)
camera.updateMatrixWorld()

// 按高度缓存轮廓范围，避免用整个底座的宽度估算塔尖和架空线。
const slices = Array.from({length:40*24}, () => new THREE.Box3())
const point = new THREE.Vector3()
if (view.bounds) slices[0].copy(bounds)
else {
  world.updateMatrixWorld(true)
  const dy = Math.max(bounds.max.y - bounds.min.y, .00001)
  world.traverseVisible(obj => {
    if (obj.isInstancedMesh || obj.isSkinnedMesh || obj.isBatchedMesh) {
      slices[0].expandByObject(obj)
      return
    }
    const pos = obj.geometry?.attributes.position
    if (!pos || obj.isSprite) return
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld)
      const k = THREE.MathUtils.clamp(Math.floor((point.y-bounds.min.y)/dy*24),0,23)*40+THREE.MathUtils.clamp(Math.floor((point.x+11)/22*40),0,39)
      slices[k].expandByPoint(point)
    }
  })
}
const outline = []
for (const box of slices) {
  if (box.isEmpty()) continue
  for (const x of [box.min.x,box.max.x])
    for (const y of [box.min.y,box.max.y])
      for (const z of [box.min.z,box.max.z]) outline.push(new THREE.Vector3(x,y,z).sub(target))
}
// 只用相机朝向重算基准构图，手动缩放、平移仍然生效。
function frame() {
  const inverse = camera.quaternion.clone().invert()
  const rect = new THREE.Box2()
  for (const p of outline) {
    point.copy(p).applyQuaternion(inverse)
    rect.expandByPoint(point)
  }
  const mid = view.target ? new THREE.Vector2() : rect.getCenter(new THREE.Vector2())
  const width = 2 * Math.max(rect.max.x - mid.x, mid.x - rect.min.x)
  const height = 2 * Math.max(rect.max.y - mid.y, mid.y - rect.min.y)
  return { mid, width, height }
}
const initial = frame()
const width = view.width ?? initial.width * 1.057
const height = view.height ?? initial.height * 1.071

illuminate(scene)
const expose=nightFilm(renderer,scene,camera)

const controls = new OrbitControls(camera,canvas)
controls.target.copy(target)
controls.enableDamping = true
controls.rotateSpeed = .68
controls.dampingFactor = .209
controls.minPolarAngle = rad(5)
controls.maxPolarAngle = rad(89)
controls.minDistance = span * .38
controls.maxDistance = distance * 3
controls.minZoom = .35
controls.maxZoom = 10
controls.update()
controls.saveState()

let aspect = 1
function project() {
  const fit = view.autoFit !== false
  const {mid,width:fw,height:fh} = fit ? frame() : initial
  const hWorld = Math.max(height,width/aspect,fit ? 1.04 * Math.max(fh,fw/aspect) : 0)
  const half = hWorld / 2
  Object.assign(camera, { left:mid.x-half*aspect, right:mid.x+half*aspect, top:mid.y+half, bottom:mid.y-half })
  camera.updateProjectionMatrix()
}
function resize() {
  const w = Math.max(canvas.clientWidth,1), h = Math.max(canvas.clientHeight,1)
  aspect = w / h
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4850000/(w*h))))
  renderer.setSize(w,h,false)
  invalidate()
}

let scheduled = false
function invalidate() {
  if (!scheduled) {
    scheduled = true
    requestAnimationFrame(draw)
  }
}
function draw() {
  scheduled = false
  controls.update()
  project()
  expose()
  canvas.dataset.ready = 'true'
}
function reset() {
  controls.enableDamping = false
  controls.update()
  controls.reset()
  controls.enableDamping = true
  invalidate()
}
controls.addEventListener('change',invalidate)
canvas.addEventListener('dblclick',reset)
const views = {
  1: [54,20.5,[.06,1.63,-.585],4.44],
  2: [30,25,[-3.46,6.24,.37],2.052],
  3: [27,17,[1.53,2.36,2.08],1.72],
  4: [220,29,[0,0,0],1],
  5: [9,72,[0,0,0],1]
}
function preset([az,el,focus,zoom]){
  reset()
  camera.position.setFromSphericalCoords(distance,rad(90-el),rad(az)).add(target)
  controls.update()
  if(zoom!==1){
    const {mid}=frame()
    const offset=new THREE.Vector3(mid.x,mid.y,0).applyQuaternion(camera.quaternion)
    const shift=new THREE.Vector3(...focus).sub(target).sub(offset)
    controls.target.add(shift)
    camera.position.add(shift)
  }
  camera.zoom=zoom
  controls.update()
  invalidate()
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Home'||e.key==='0')reset()
  if(views[e.key])preset(views[e.key])
})
window.addEventListener('resize',resize)
// Touch browsers don't consistently synthesize a double click on a WebGL canvas.
const contacts=new Set()
let tap=null,previous=null
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return
  contacts.add(e.pointerId)
  tap=contacts.size===1 ? e : null
  if(!tap)previous=null
})
canvas.addEventListener('pointercancel',e=>{
  contacts.delete(e.pointerId)
  tap=previous=null
})
canvas.addEventListener('pointerup',e=>{
  if(!contacts.delete(e.pointerId))return
  const near=(a,b)=>Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)
  if(tap && e.timeStamp-tap.timeStamp<260 && near(tap,e)<9){
    if(previous && e.timeStamp-previous.timeStamp<350 && near(e,previous)<24){
      reset()
      previous=null
    } else previous=e
  } else previous=null
  tap=null
})
resize()
