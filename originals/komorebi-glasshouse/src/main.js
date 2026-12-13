import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createModel, view } from './model.js'
import { celMaterials, illustration } from './style.js'
import { playback } from './playback.js'

const canvas=document.querySelector('canvas')
let renderer
try {
  renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
} catch(err){
  document.getElementById('failure').hidden=false
  throw err
}
renderer.setClearColor(0x000000,0)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(), {root,assembly}=createModel()
document.title=root.name
celMaterials(root)
scene.add(root)
const sky=new T.HemisphereLight(0xcbdfff,0xbcaeea,1.94)
const key=new T.DirectionalLight(0xffedc9,2.43)
key.target.position.set(0,1.85,.35)
key.position.set(-15,21,15)
key.castShadow=true
const dim=Math.min(4096,renderer.capabilities.maxTextureSize)
key.shadow.mapSize.set(dim,dim)
key.shadow.normalBias=.009
key.shadow.bias=-.000062
scene.add(sky,key,key.target)

const V=T.Vector3
const camera=new T.PerspectiveCamera(20,1,.7,180), eye=camera.clone()
const present=illustration(renderer,scene,eye)
const home=new V(-.6,3,.45), rad=T.MathUtils.degToRad
const controls=new OrbitControls(camera,canvas)
controls.minDistance=7
controls.maxDistance=90
controls.minPolarAngle=rad(4)
controls.maxPolarAngle=rad(89)
controls.dampingFactor=.23
controls.screenSpacePanning=true
const views=[
  view,
  {azimuth:3.5,elevation:23,distance:24.6,target:[.05,2.70,1.5]},
  {azimuth:-68,elevation:21,distance:view.distance},
  {azimuth:151,elevation:25,distance:view.distance}
]
const separated={azimuth:-13,elevation:29,distance:view.distance}
const detail={
  base:{target:[.025,1.48,-2.865],azimuth:-16,elevation:36},
  upper:{target:[.025,4.55,-2.865],azimuth:-16,elevation:38},
  nursery:{target:[.885,1.20,1.25],azimuth:-24,elevation:32}
}
let current=0, scripted=null, previous=null, offsetWeight=0
function capture(){
  const r=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  return {target:controls.target.toArray(),distance:r.radius,azimuth:T.MathUtils.radToDeg(r.theta),
          elevation:90-T.MathUtils.radToDeg(r.phi),index:current,offsetWeight}
}
function pose(v){
  current=v.index??0
  offsetWeight=v.offsetWeight??(current===1?1:0)
  controls.enableDamping=false
  controls.update()
  if(v.target)controls.target.fromArray(v.target)
  else controls.target.copy(home)
  camera.position.setFromSphericalCoords(v.distance??view.distance,rad(90-v.elevation),rad(v.azimuth)).add(controls.target)
  controls.update()
  controls.enableDamping=true
}
function follow(){
  if(!scripted||assembly.focus)return
  const t=T.MathUtils.smootherstep(assembly.progress,0,.46), v=scripted
  if(t===1){pose(separated);return}
  const mix=(a,b)=>T.MathUtils.lerp(a,b,t)
  const yaw=T.MathUtils.euclideanModulo(separated.azimuth-v.azimuth+180,360)-180
  pose({azimuth:v.azimuth+yaw*t,elevation:mix(v.elevation,separated.elevation),
    target:home.clone().lerp(new V(...v.target),1-t).toArray(),distance:mix(v.distance,view.distance),
    offsetWeight:v.offsetWeight*(1-t)})
}
pose(view)

// OrbitControls stays in the assembled coordinate system. A second camera
// follows the moving centre, retaining the user's zoom and pan at any separation.
const anchor=new V(), shift=new V(), mid=new T.Vector2(), size=new T.Vector2()
let aspect=1, scheduled=false, dragging=false, animating=false, timer, player
let prevP=-1,prevFocus=null, prevQuality=false
function frame(){
  const p=assembly.progress, focus=assembly.focus
  const open=T.MathUtils.smoothstep(p,0,.56)
  const part=focus?assembly.parts[focus]:null
  if(focus){
    anchor.fromArray(detail[focus].target)
    shift.copy(part.position)
  }else{
    shift.set(0,4.05*open,0)
    anchor.copy(home).add(shift)
  }
  const distance=focus?25:view.distance+25*open
  eye.position.copy(camera.position).sub(controls.target).multiplyScalar(distance/view.distance)
    .add(controls.target).add(shift)
  eye.quaternion.copy(camera.quaternion)
  const rect=assembly.bounds(camera.quaternion,anchor,distance)
  rect.getSize(size)
  rect.getCenter(mid)
  mid.multiplyScalar(1-offsetWeight)
  // Reserve a small safe area for the floating playback tools, including on phones.
  const dock=player.deckHeight
  const ui=focus?1:T.MathUtils.smoothstep(p,0,.16)
  const pad=dock?Math.min(.4,ui*(dock+18)/canvas.clientHeight):0
  const h=1.093*Math.max(size.y/(1-pad),size.x/aspect)
  const w=h*aspect
  mid.y-=h*pad*.5
  eye.fov=T.MathUtils.radToDeg(2*Math.atan(h/(distance*2)))
  eye.setViewOffset(w,h,mid.x,-mid.y,w,h)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(h/(view.distance*2)))
  camera.aspect=aspect
  camera.updateProjectionMatrix()
  if(prevP!==p||prevFocus!==focus||prevQuality!==animating){
    prevP=p;prevFocus=focus;prevQuality=animating
    // Refit shadow space to the exploded envelope. Keep contact shadows in the
    // two interiors and leave no copy of the roof shadow on the pavement.
    const center=focus?anchor.clone().add(shift):new V(0,1.85+5.5*open,.35)
    const range=focus?6.9:11+8.6*open
    key.position.set(-15,19.15,14.65).add(center)
    key.target.position.copy(center)
    const cam=key.shadow.camera
    Object.assign(cam,{left:-range,right:range,top:range,bottom:-range,near:3,far:60})
    cam.updateProjectionMatrix()
    key.shadow.intensity=focus?.81:1-.36*open
    sky.intensity=focus?2.20:1.94+open*.13
    renderer.shadowMap.needsUpdate=true
  }
}
function invalidate(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(now=>{
    player.tick(now)
    if(prevP!==assembly.progress)follow()
    const changed=controls.update()
    frame()
    present()
    canvas.dataset.ready='true'
    canvas.dataset.pose=String(Math.round(assembly.progress*1000))
    scheduled=false
    if(player.running||changed)invalidate()
  })
}
function resize(){
  const w=canvas.clientWidth||1,h=canvas.clientHeight||1
  aspect=w/h
  const ratio=Math.min(Math.max(devicePixelRatio,1.4),2,3000/w,2450/h)
  const pr=dragging||animating?Math.min(1,ratio,1480/w,1100/h):ratio
  if(renderer.getPixelRatio()!==pr||canvas.width!==Math.floor(w*pr)||canvas.height!==Math.floor(h*pr)){
    renderer.setPixelRatio(pr)
    renderer.setSize(w,h,false)
  }
  invalidate()
}
function select(id){
  if(id){
    if(!previous)previous=capture()
    pose(detail[id])
  }else if(previous){
    pose(previous);previous=null
  }
  invalidate()
}
player=playback({assembly,redraw:invalidate,quality:m=>{if(m!==animating){animating=m;resize()}},
  select,openView(){scripted=capture()},restoreView(){if(scripted)pose(scripted);scripted=null}})
controls.addEventListener('change',invalidate)
controls.addEventListener('start',()=>{
  if(!assembly.focus)scripted=null
  clearTimeout(timer)
  if(!dragging){dragging=true;resize()}
})
controls.addEventListener('end',()=>{
  clearTimeout(timer)
  timer=setTimeout(()=>{dragging=false;resize()},260)
})
function recall(i=0){
  if(assembly.focus&&i===0)pose(detail[assembly.focus])
  else{
    player.focus('')
    scripted=null
    pose(i===0&&player.active?separated:{...views[i],index:i})
  }
  invalidate()
}
canvas.addEventListener('dblclick',()=>recall())
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Home'&&e.target.type!=='range')recall()
  if(/^[1-4]$/.test(e.key)){
    if(assembly.focus)player.focus('')
    recall(Number(e.key)-1)
  }
})
window.addEventListener('resize',resize)
resize()

