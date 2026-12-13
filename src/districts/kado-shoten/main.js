import * as THREE from 'three'
import {group, batch, light, lights, lit, glow, glows} from './kit.js'
import {makeStreet,makePole} from './street.js'
import {makeShop} from './shop.js'
import {makeTaxi} from './taxi.js'

const el=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
let renderer
try {
  renderer=new THREE.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:'high-performance'})
} catch(err) {
  el('error').hidden=false
  throw err
}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new THREE.Scene()
const camera=new THREE.OrthographicCamera(-8,8,6,-6,.2,90)
const world=group(scene)
makeStreet(world)
makeShop(world)
makePole(world)
const taxi=group(world,3.543,.006,-2.595)
makeTaxi(taxi)
for(const x of [-.668,.668]){
  glow(taxi,x,.694,1.919,1.23,.881,'#ffcf7e',.498)
  glow(taxi,x,.01,2.718,1.286,2.406,'#ffd38b',.502,true)
}
light(world,3.533,.641,-.24,'#ffe2a6',1.566,2.68)
batch(world)

const sky=new THREE.HemisphereLight(0xfff9ff,0xebdbff,2.09)
const sun=new THREE.DirectionalLight(0xffedcf,1.86)
sun.position.set(-4,10,7)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-8.6,right:8.6,top:9.5,bottom:-7.65,near:.45,far:32})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.018
sun.shadow.bias=-.0002
const fill=new THREE.DirectionalLight(0xe5ecff,.565)
fill.position.set(5,1.34,-1.8)
scene.add(sky,sun,fill)
scene.background=new THREE.Color()
const color=hex=>new THREE.Color(hex)
const palette=[
  [scene.background,color('#e6e1e8'),color('#25273f')],
  [sky.color,color('#fff9ff'),color('#7f90e5')],
  [sky.groundColor,color('#ebe0ff'),color('#9a6da7')],
  [sun.color,color('#ffedda'),color('#a3b8ff')],
  [fill.color,color('#e5ecff'),color('#8bafff')]
]
function lighting(n) {
  for(const [dst,a,b] of palette) dst.lerpColors(a,b,n)
  sky.intensity=2.12-n*.89
  sun.intensity=1.86-n*.96
  fill.intensity=.53-n*.08
  for(const {l,power} of lights)l.intensity=power*n
  for(const {mat,strength,day} of lit)mat.emissiveIntensity=day+(strength-day)*n
  for(const {obj,strength} of glows) {
    obj.visible=n>.002
    obj.material.opacity=n*strength
  }
}

const pi=Math.PI, clamp=THREE.MathUtils.clamp
const initial={azimuth:pi/4, elevation:pi/6, zoom:1, panX:0, panY:0}
const view={...initial,night:0}, target={...view}
let spin=false,frame=0,lastTime=0,aspect=1,headroom=0
const peaks=[]
world.updateMatrixWorld(true)
// Cache the model's actual highest features so that the wires stay in frame while orbiting.
world.traverse(obj=>{
  if(!obj.isMesh)return
  const pts=obj.geometry.attributes.position, p=new THREE.Vector3()
  for(let i=0;i<pts.count;i++){
    p.fromBufferAttribute(pts,i).applyMatrix4(obj.matrixWorld)
    if(p.y>4.37)peaks.push(p.x,p.y,p.z)
  }
})
function aim() {
  const a=view.azimuth, el=view.elevation
  const s=Math.sin(a), c=Math.cos(a), up=Math.sin(el), fwd=Math.cos(el)
  const bottom=-.62*fwd-5*up*(Math.abs(s)+Math.abs(c))
  let top=0
  for(let i=0;i<peaks.length;i+=3) {
    top=Math.max(top,peaks[i+1]*fwd-(peaks[i]*s+peaks[i+2]*c)*up)
  }
  const h=Math.max(15.22/aspect,(top-bottom+.89)/(1-headroom),12.65/(1-headroom))
  const mid=(top+bottom)*.5+h*(view.panY-headroom*.5/view.zoom)
  const focus=new THREE.Vector3(-s*up*mid+c*h*view.panX,fwd*mid,-c*up*mid-s*h*view.panX)
  camera.position.set(s*fwd,up,c*fwd).multiplyScalar(30).add(focus)
  camera.lookAt(focus)
  Object.assign(camera,{left:-h*aspect/2,right:h*aspect/2,top:h/2,bottom:-h/2,zoom:view.zoom})
  camera.updateProjectionMatrix()
}
function draw(t) {
  frame=0
  const dt=lastTime?Math.min(.084,(t-lastTime)/1000):.016
  lastTime=t
  if(spin)target.azimuth+=.23*dt
  let moving=spin
  for(const k in view){
    const delta=target[k]-view[k]
    if(Math.abs(delta)<.00008)view[k]=target[k]
    else {
      view[k]+=delta*(1-Math.exp(-dt*(k==='night'?8:pointers.size?40:13)))
      moving=true
    }
  }
  aim()
  lighting(view.night)
  renderer.render(scene,camera)
  if(moving)update()
  else lastTime=0
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
function resize() {
  const w=canvas.clientWidth,h=canvas.clientHeight
  aspect=w/h
  const navTop=document.querySelector('nav').getBoundingClientRect().top
  headroom=Math.min(.24,(h-navTop+3)/h)
  // Keep a stable pixel grid on high-DPI displays.
  const scale=Math.min(devicePixelRatio, Math.max(1, 680/Math.min(w,h)), 1.85, 1400/h)
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
  update()
}
const pointers=new Map()
const gap=()=>{
  const [a,b]=pointers.values()
  return Math.hypot(a.x-b.x,a.y-b.y)
}
function setSpin(active) {
  spin=active
  el('auto').setAttribute('aria-pressed',String(spin))
  el('auto').dataset.tip=spin?'暂停旋转':'自动旋转'
  update()
}
function turn(steps,elev=0) {
  setSpin(false)
  target.azimuth+=steps*pi/2
  target.elevation=clamp(target.elevation+elev,.13,1.3)
}
function pan(dx,dy) {
  const range=.56*Math.max(0,1-1/target.zoom)
  target.panX=clamp(target.panX+dx,-range*Math.min(1.23,aspect),range*Math.min(1.23,aspect))
  target.panY=clamp(target.panY+dy,-range*Math.min(1,aspect),range*Math.min(1,aspect))
  update()
}
function zoom(factor,x=canvas.clientWidth/2,y=canvas.clientHeight*(1-headroom)/2){
  const prev=target.zoom
  target.zoom=clamp(prev*factor,.62,3.3)
  const delta=(1/prev-1/target.zoom)/canvas.clientHeight
  pan((x-canvas.clientWidth/2)*delta,(canvas.clientHeight*(1-headroom)/2-y)*delta)
}
function reset(){
  setSpin(false)
  const angle=target.azimuth
  Object.assign(target,initial)
  target.azimuth+=Math.round((angle-target.azimuth)/(2*pi))*2*pi
}
function toggleNight(){
  target.night=1-target.night
  el('stage').classList.toggle('dark',Boolean(target.night))
  el('night').setAttribute('aria-pressed',String(Boolean(target.night)))
  el('night').dataset.tip=target.night?'切换日景':'切换夜景'
  el('night').setAttribute('aria-label',el('night').dataset.tip)
  update()
}
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.button!==2)return
  setSpin(false)
  target.azimuth=view.azimuth
  target.elevation=view.elevation
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
})
canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  const prev=pointers.get(e.pointerId)
  const dist=pointers.size===2?gap():0
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const shift=1/(target.zoom*canvas.clientHeight)
  if(pointers.size===1 && (e.shiftKey || (e.buttons&2))) {
    pan((prev.x-e.clientX)*shift,(e.clientY-prev.y)*shift)
  } else if(pointers.size===1) {
    const rate=5.1/Math.min(canvas.clientWidth*1.22,canvas.clientHeight)
    target.azimuth-=(e.clientX-prev.x)*rate
    target.elevation=clamp(target.elevation+(e.clientY-prev.y)*rate*.66,.13,1.3)
    update()
  }else if(dist>1) {
    const [a,b]=pointers.values()
    zoom(gap()/dist,(a.x+b.x)/2,(a.y+b.y)/2)
    pan((prev.x-e.clientX)*.5*shift,(e.clientY-prev.y)*.5*shift)
  }
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId))
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?20:1),-150,150)*.00155),e.clientX,e.clientY)
},{passive:false})
canvas.addEventListener('dblclick',reset)
el('home').onclick=reset
el('left').onclick=()=>turn(-1)
el('right').onclick=()=>turn(1)
el('auto').onclick=()=>setSpin(!spin)
el('night').onclick=toggleNight
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const actions={
    ArrowLeft:()=>turn(-.125),ArrowRight:()=>turn(.125),ArrowDown:()=>turn(0,-.065),ArrowUp:()=>turn(0,.065),
    '+':()=>zoom(1.15),'=':()=>zoom(1.15),'-':()=>zoom(1/1.15),'0':reset,Home:reset,n:toggleNight,N:toggleNight,
  }
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
})
window.addEventListener('resize',resize)
canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;update()})
resize()
