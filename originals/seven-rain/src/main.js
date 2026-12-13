import * as T from 'three'
import {createModel} from './model.js'
import {pipeline} from './render.js'
import {ambience} from './sound.js'
import {walker} from './walk.js'

const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false})
const scene=new T.Scene()
scene.background=new T.Color('#263d70')
scene.fog=new T.FogExp2('#354f85',.025)
const camera=new T.PerspectiveCamera(57,1,.034,100)
const pass=pipeline(renderer,scene,camera)
const world=createModel(scene,pass.reflection)
const walk=walker(canvas,camera,world)
const tickAudio=ambience(canvas)
let scale=1
function resize(){
  const w=innerWidth,h=innerHeight
  camera.aspect=w/h
  camera.fov=T.MathUtils.clamp(54+Math.max(0,1.48-camera.aspect)*27,53,83)
  camera.updateProjectionMatrix()
  const density=Math.min(devicePixelRatio,1.6,Math.sqrt(3200000/(w*h)))*scale
  pass.resize(Math.round(w*density),Math.round(h*density))
}
resize()
addEventListener('resize',resize)
let last=performance.now(),t=0,count=0,opening=0,avg=.02
let pause=false
function frame(now){
  if(pause||document.hidden){last=now;return}
  const dt=Math.max(.001,Math.min(.1,(now-last)*.001))
  last=now
  t+=dt
  opening=walk.frame(dt,t)
  tickAudio(camera.position.x,camera.position.z,opening)
  pass.render()
  count++
  if(count===1)canvas.dataset.ready='true'
  avg=.035*dt+.965*avg
  if(count%140===0&&scale>.65&&avg>.034&&!qa){
    scale*=.84;resize()
  }
}
const qa=location.hash==='#qa'
if(qa)window.qa={
  stand(...args){walk.stand(...args);opening=walk.frame(0,t);pass.render()},
  capture(args,dt){walk.stand(...args);t+=dt;opening=walk.frame(dt,t);pass.render();return canvas.toDataURL('image/jpeg',.958)},
  step(dt){t+=dt;opening=walk.frame(dt,t)},
  stop(b=true){pause=b},
  render(){pass.render()},
  state:()=>({xyz:camera.position.toArray(),angles:camera.rotation.toArray(),opening,t,count,avg,blocks:world.blocks,calls:renderer.info.render.calls})
}
renderer.setAnimationLoop(frame)