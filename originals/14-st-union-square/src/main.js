import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {createModel,view} from './model.js'
import {makeService,controller} from './service.js'

const canvas=document.querySelector('canvas')
const message=document.getElementById('message')
function warn(text){
  message.hidden=false
  message.textContent=text
}

// HDR softboxes with dark gaps supply directional reflections without a visible background.
function studio(renderer) {
  const room=new T.Scene()
  room.background=new T.Color().setRGB(.107,.124,.15)
  const wall=(p,w,h,color)=>{
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setRGB(...color),side:T.DoubleSide}))
    panel.position.set(...p)
    panel.lookAt(0,0,0)
    room.add(panel)
  }
  wall([-3,11,5],17,8,[2.68,2.44,2.26])
  wall([12,6,-2],9,8,[1.93,2.24,2.61])
  wall([0,7,-11],20,4,[2.91,3.22,3.48])
  wall([-6,2,10],20,1.58,[3.11,3.21,3.36])
  wall([-6,-3,9],16,2.87,[1.53,1.49,1.43])
  wall([-14,2,-3],7,12,[2,1.91,1.73])
  wall([-5,-10,-1],18,11,[.065,.062,.054])
  const gen=new T.PMREMGenerator(renderer)
  const env=gen.fromScene(room,.018,.1,55)
  gen.dispose()
  room.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  return env.texture
}

function start() {
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true,alpha:false})
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.15
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.VSMShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const scene=new T.Scene()
  scene.background=new T.Color(0)
  scene.environment=studio(renderer)
  scene.environmentIntensity=.71
  const cam=new T.PerspectiveCamera(13,1,.5,315)
  const d=Math.PI/180, az=view.azimuth*d, el=view.elevation*d
  const target=new T.Vector3(...view.target)
  const startPos=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(view.distance).add(target)
  cam.position.copy(startPos)
  cam.lookAt(target)
  renderer.localClippingEnabled=true
  const model=createModel({throughService:true})
  const service=makeService(model)
  scene.add(model)
  const key=new T.DirectionalLight('#fff1dc',1.67)
  key.position.set(-9,20,10)
  key.castShadow=true
  const lim=Math.min(2048,renderer.capabilities.maxTextureSize)
  key.shadow.mapSize.set(lim,lim)
  key.shadow.radius=5.5
  key.shadow.blurSamples=10
  key.shadow.intensity=.82
  Object.assign(key.shadow.camera,{left:-16,right:16,top:17,bottom:-15.35,near:2,far:51})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias=-.000163;key.shadow.normalBias=.009
  scene.add(key)
  const rim=new T.DirectionalLight('#d2e1f5',.74)
  rim.position.set(2,7,-11)
  scene.add(rim)
  const fill=new T.DirectionalLight('#d0e4fc',.685)
  fill.position.set(14,3.6,1)
  scene.add(fill)
  for(const [x,z,power] of [[-10.6,-3.364,12],[-6,.15,7],[9.39,-4.824,12],[10,.24,6],[.52,-2.3,5]]) {
    const light=new T.PointLight(0xffedd6,power,6.8,2)
    light.position.set(x,4.815,z)
    scene.add(light)
  }

  // Multisampling preserves narrow railings. Ambient occlusion is resolved after navigation.
  const useAO=renderer.extensions.has('EXT_color_buffer_float')
  let composer,ao
  if(useAO){
    const out=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)})
    composer=new EffectComposer(renderer,out)
    composer.addPass(new RenderPass(scene,cam))
    ao=new GTAOPass(scene,cam,16,16,undefined,{radius:.88,thickness:1.1,distanceExponent:1.55,samples:16},{radius:7,samples:16})
    ao.blendIntensity=.85
    // The normal prepass uses a single override material, so it also needs the cut planes.
    // Give only the depth prepass a millimetre of clearance, keeping the
    // station end faces and the coplanar carriage cross section fully intact.
    ao.normalMaterial.clippingPlanes=service.planes.map(p=>new T.Plane(p.normal,p.constant+.001))
    // Lens halos are additive sprites. Keep them out of the depth and normal prepass.
    const halos=[]
    model.traverse(o=>{if(o.isSprite)halos.push(o)})
    const drawAO=ao.render.bind(ao)
    ao.render=(...args)=>{
      const shown=halos.filter(o=>o.visible)
      shown.forEach(o=>o.visible=false)
      try{drawAO(...args)}finally{shown.forEach(o=>o.visible=true)}
    }
    composer.addPass(ao)
    composer.addPass(new OutputPass())
  }
  const controls=new OrbitControls(cam,canvas)
  controls.target.copy(target)
  controls.enableDamping=true
  controls.dampingFactor=.148
  controls.rotateSpeed=.65
  controls.minPolarAngle=.085
  controls.maxPolarAngle=Math.PI*.493
  controls.minDistance=12.6
  controls.maxDistance=161
  controls.zoomToCursor=true
  controls.autoRotateSpeed=.84
  controls.update()
  controls.saveState()
  let raf=0,last=0,dragging=false
  function request(){
    if(!raf)raf=requestAnimationFrame(frame)
  }
  const drive=controller(service,()=>{
    renderer.shadowMap.needsUpdate=true
    request()
  })
  function frame(t) {
    raf=0
    const step=Math.min((t-last)*.001,.06)
    last=t
    if(drive.update(t))renderer.shadowMap.needsUpdate=true
    const changed=controls.update(step)
    if(changed||dragging||controls.autoRotate||drive.running){
      renderer.render(scene,cam)
      if(changed||controls.autoRotate||drive.running)request()
    }else{
      if(composer)composer.render()
      else renderer.render(scene,cam)
      canvas.dataset.ready='true'
    }
  }
  function resize(){
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
    const ratio=Math.min(Math.max(devicePixelRatio,1.29),2,Math.sqrt(4600000/(w*h)))
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
    cam.aspect=w/h
    const height=Math.max(view.height,view.width/cam.aspect)
    cam.fov=T.MathUtils.radToDeg(2*Math.atan(height/(2*view.distance)))
    cam.updateProjectionMatrix()
    composer?.setSize(canvas.width,canvas.height)
    request()
  }
  function home(){
    controls.autoRotate=false
    controls.enableDamping=false
    controls.update()
    controls.reset()
    controls.enableDamping=true
    request()
  }
  // Unobtrusive keyboard views for inspecting details without labels over the model.
  function inspect(x,y,z,yaw,pitch,span) {
    home()
    controls.target.set(x,y,z)
    const dist=span/Math.max(1,cam.aspect*.69)/(2*Math.tan(cam.fov*d/2))
    cam.position.setFromSphericalCoords(Math.max(controls.minDistance,dist),Math.PI/2-pitch*d,yaw*d)
      .add(controls.target)
    controls.update()
    request()
  }
  controls.addEventListener('start',()=>{controls.autoRotate=false;dragging=true})
  controls.addEventListener('end',()=>{dragging=false;request()})
  controls.addEventListener('change',request)
  canvas.addEventListener('dblclick',home)
  window.addEventListener('resize',resize)
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code==='Space' && e.target instanceof HTMLButtonElement)return
    if(e.code==='Space'){
      e.preventDefault()
      controls.autoRotate=!controls.autoRotate
      request()
    }
    if(e.key==='0'||e.key==='Home')home()
    if(e.key==='1')inspect(2.54,2.01,3.53,48,19,6.26)
    if(e.key==='2')inspect(-.42,3.45,-3.39,23,37,7.68)
    if(e.key==='3')inspect(9.74,2.75,-3.053,5,9.5,6.72)
    if(e.key==='4')inspect(9.62,.053,3.82,27,41,5.76)
    if(e.key==='5')inspect(13.36,1.926,3.64,72,9.5,5.04)
    const a={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(a) {
      controls.autoRotate=false
      const sph=new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target))
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')sph.theta+=a*Math.PI/18
      else sph.phi=T.MathUtils.clamp(sph.phi-a*Math.PI/32,.085,Math.PI*.493)
      cam.position.setFromSpherical(sph).add(controls.target)
      controls.update()
      request()
    }
  })
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();warn('图形设备正在恢复…')})
  canvas.addEventListener('webglcontextrestored',()=>location.reload())
  document.querySelector('.controls').hidden=false
  resize()
}
try{start()}catch(err){
  warn('无法启动三维场景，请使用开启硬件加速并支持 WebGL 2 的浏览器打开。')
  throw err
}

