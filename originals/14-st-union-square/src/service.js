import * as T from 'three'
import {freeze,group} from './kit.js'
import {makeTrain,carNumberTexture} from './train.js'
import {trackZ} from './track.js'
import {leadX} from './model.js'
import {captureSolids,makeCutFace} from './cutaway.js'

export const length=18.28, count=10, edge=13.8
export const travel=edge-leadX+(count-.5)*length+.015
const acceleration=1.22,speed=7.85,ramp=speed/acceleration
export const duration=travel/speed+ramp/2

// Distances are in metres. A constant acceleration blends into uniform motion.
export function distanceAt(t) {
  return t<=0 ? 0 : Math.min(travel,t<ramp ? .5*acceleration*t*t : speed*(t-ramp/2))
}
export function makeService(parent){
  const planes=[new T.Plane(new T.Vector3(-1,0,0),edge),new T.Plane(new T.Vector3(1,0,0),edge)]
  const materials=new Map()
  function template(role) {
    const prototype=new T.Group()
    makeTrain(prototype,role)
    const solids=captureSolids(prototype)
    freeze(prototype)
    // The platform shares several steel finishes with the train. Never attach
    // train clipping planes to the original station materials.
    for(const node of prototype.children){
      const m=node.material
      if(!materials.has(m)){
        const copy=m.clone()
        copy.clippingPlanes=planes
        copy.clipShadows=true
        materials.set(m,copy)
      }
      node.material=materials.get(m)
    }
    return {prototype,solids}
  }
  const lead=template('lead'),middle=template('middle'),tail=template('tail')
  const consist=group(parent)
  consist.name='Q · Broadway Express'
  const cars=Array.from({length:count},(_,i)=>{
    const source=i===0?lead:i===count-1?tail:middle
    const car=source.prototype.clone()
    const number=9468+i
    car.name='Q · '+number
    const halos=[]
    for(const obj of car.children) {
      if(obj.isSprite)halos.push(obj)
      if(obj.material.userData.carNumber){
        obj.material=obj.material.clone()
        obj.material.map=carNumberTexture(number)
      }
    }
    consist.add(car)
    return {car,halos,solids:source.solids}
  })
  const cuts=[-edge,edge].map(x=>({x,draw:makeCutFace(consist,x,trackZ)}))
  function place(distance){
    for(let i=0;i<count;i++){
      const {car,halos}=cars[i]
      const x=leadX+distance-i*length
      car.position.set(x,0,trackZ)
      car.visible=Math.abs(x)<edge+length/2
      for(const light of halos)light.visible=car.visible && Math.abs(x+light.position.x)<=edge
    }
    for(const cut of cuts){
      const vehicle=cars.find(({car})=>car.visible && Math.abs(cut.x-car.position.x)<length/2)
      if(vehicle)cut.draw(vehicle.solids,cut.x-vehicle.car.position.x)
      else cut.draw(null,0)
    }
  }
  place(0)
  return {planes,place}
}

export function controller(service,invalidate) {
  const play=document.getElementById('run'),reset=document.getElementById('reset')
  const title=play.querySelector('span')
  const labels={ready:'开始行驶',running:'暂停行驶',paused:'继续行驶',finished:'再次行驶'}
  let state='ready',elapsed=0,lastTime=null
  const setState=next=>{
    state=next
    play.dataset.state=state
    title.textContent=labels[state]
    reset.disabled=state==='ready'
    invalidate()
  }
  function toggle(){
    if(state==='running'){
      setState('paused')
    }else{
      if(state==='finished'){
        elapsed=0
        service.place(0)
      }
      lastTime=performance.now()
      setState('running')
    }
  }
  function rewind(){
    elapsed=0
    service.place(0)
    setState('ready')
  }
  function update(t){
    if(state!=='running'||document.hidden)return false
    if(lastTime!==null)elapsed+=Math.max(0,t-lastTime)*.001
    lastTime=t
    service.place(distanceAt(elapsed))
    if(elapsed>=duration)setState('finished')
    return true
  }
  play.addEventListener('click',e=>{
    toggle()
    if(e.detail>0)play.blur()
  })
  reset.addEventListener('click',rewind)
  document.addEventListener('visibilitychange',()=>{
    lastTime=null
    if(!document.hidden)invalidate()
  })
  return {update,get running(){return state==='running'}}
}
