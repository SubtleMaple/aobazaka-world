import * as T from 'three'
import {BOUNDS,EYE,HOME,clamp} from '../world/plan.js'
import {airspace} from './airspace.js'
import {route} from './guide.js'

const speeds=[.25,.6,1.5,3,6,12,24,42]
const [west,east,north,south]=BOUNDS
const inside=(x,y,z)=>x>=west-6&&x<=east+6&&z>=north-6&&z<=south+6&&y>=-10&&y<=64

// Camera links carry just the lens position, orientation and optional sky.
// They never load game state, invoke an action or change the walker's feet.
export function viewHash({x,y,z},yaw,pitch,sky){
  const turn=Math.atan2(Math.sin(yaw),Math.cos(yaw))
  const values=[x,y,z,turn,pitch]
  if(sky)values.push(sky.hour,sky.weather)
  return '#view='+values.map((v,i)=>+v.toFixed(i<3?3:5)).join(',')
}
export function readView(hash){
  if(!hash.startsWith('#view=')||hash.length>150)return null
  const parts=hash.slice(6).split(',')
  if(![5,7].includes(parts.length)||parts.some(n=>!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(n)))return null
  const [x,y,z,yaw,pitch,hour,weather]=parts.map(Number)
  if(!inside(x,y,z)||Math.abs(yaw)>Math.PI+.00001||Math.abs(pitch)>Math.PI/2+.00001)return null
  if(hour!==undefined&&(hour<0||hour>24||![0,1,2].includes(weather)))return null
  return {x,y,z,yaw,pitch,hour,weather}
}
export function pointView([x,z,h],[tx,ty,tz]){
  return {x,y:h+EYE,z,yaw:Math.atan2(x-tx,z-tz),pitch:Math.atan2(ty-h-EYE,Math.hypot(x-tx,z-tz))}
}

// Take the highest surface below the lens. A rejected upper level must
// never fall through to a basement, a train floor or the other river bank.
export function landing(nav,{x,y,z}){
  if(nav.ride||!inside(x,y,z))return null
  let top=nav.ground(x,z)&&y>=0?0:-Infinity,kind=''
  for(const f of nav.surfaces.at(x,z)){
    if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue
    const h=typeof f.h==='function'?f.h(x,z):f.h
    if(h<=y&&h>top){top=h;kind=f.kind}
  }
  if(!Number.isFinite(top)||kind==='train'||!nav.canFit(x,z,top)||!nav.canFit(x,z,top,nav.radius,false))return null
  // Require space for both feet and a way back to the connected streets.
  // Test the route only on a landing request, never per animation frame.
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(!Number.isFinite(nav.level(x+u*.14,z+v*.14,top)))return null
  }
  const to=[x,z,top]
  return route(nav,[HOME[0],HOME[1],0],to)?to:null
}

// Hover with the same eye height as a walker, without gravity or head bob.
// Build the collision index on demand so walking never pays for flight.
export function freeCamera(camera,world){
  let solids
  const space=()=>solids??=airspace(world)
  const observer=new T.Vector3(),move=new T.Vector3()
  let level=4,lift=0,wheel=0
  function sync(){
    const p=camera.position
    p.x=clamp(p.x,west-6,east+6)
    p.y=clamp(p.y,-10,64)
    p.z=clamp(p.z,north-6,south+6)
    observer.copy(p)
    observer.y-=EYE
  }
  function faster(delta){level=clamp(level+delta,0,speeds.length-1)}
  function scroll(e){
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?100:1)
    if(delta*wheel<0)wheel=0
    wheel+=delta
    if(Math.abs(wheel)>=48){faster(-Math.sign(wheel));wheel=0}
  }
  function step(dt,yaw,pitch,dx,dz,dy,ratio){
    const s=Math.sin(yaw),c=Math.cos(yaw),forward=dz*Math.cos(pitch)
    move.set(c*dx-s*forward,dy+lift+dz*Math.sin(pitch),-s*dx-c*forward)
    const travel=clamp(speeds[level]*ratio,.08,56)*dt
    if(move.lengthSq()===0)return
    move.multiplyScalar(travel/Math.max(1,move.length()))
    space().move(camera.position,move)
    sync()
  }
  return {
    observer,sync,step,faster,scroll,
    canDescend:y=>space().canDescend(camera.position,y),
    get speed(){return speeds[level]},
    get atMin(){return !level},get atMax(){return level===speeds.length-1},
    rise(value){lift=value},stop(){lift=wheel=0}
  }
}
