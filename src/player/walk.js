import * as T from 'three'
import {EYE,HOME,clamp} from '../world/plan.js'
import {freeCamera,landing,viewHash} from './flight.js'

// Seven's pointer-lock, drag and two-finger controls, with a separate foot
// position for stairs. The camera eases over kerbs without moving the body.
export function walker(canvas,camera,nav,options={}){
  const keys=new Set(),down=new Map(),touch={x:0,y:0}
  const feet=new T.Vector3()
  let yaw=0,pitch=0,pace=0,distance=0,sway=0,height=0,lastStep=0,stepIndex=0
  const flight=freeCamera(camera,options.world)
  let paused=false,origin=null
  function orient(){camera.rotation.set(pitch,yaw,0,'YXZ')}
  function look(x,y){
    const limit=origin?Math.PI/2:1.41
    yaw-=x;pitch=clamp(pitch-y,-limit,limit)
    orient()
  }
  function pan(dx,dy){look(dx/camera.zoom,dy/camera.zoom)}
  function stop(){
    keys.clear();down.clear();flight.stop()
    pace=touch.x=touch.y=0
    options.touch?.(null)
  }
  function stand(x,z,tx,ty,tz,y=0,free=false){
    if(origin){origin=null;stop();options.changed?.()}
    nav.ride=null
    const ground=nav.level(x,z,y)
    y=free||!Number.isFinite(ground)?y:ground
    feet.set(x,y,z)
    height=y
    yaw=Math.atan2(x-tx,z-tz)
    pitch=Math.atan2(ty-y-EYE,Math.hypot(x-tx,z-tz))
    camera.position.set(x,y+EYE,z)
    sway=pace=distance=lastStep=0
    orient()
  }
  function fly(pose){
    if(nav.ride)return false
    stop()
    if(!origin){
      origin={yaw,pitch}
      options.trip?.cancel()
    }
    if(pose){
      camera.position.set(pose.x,pose.y,pose.z)
      yaw=pose.yaw;pitch=clamp(pose.pitch,-Math.PI/2,Math.PI/2)
    }
    flight.sync()
    orient()
    options.changed?.()
    return true
  }
  function exitFlight(here=false){
    if(!origin)return false
    if(here){
      const target=landing(nav,camera.position)
      if(!target||!flight.canDescend(target[2]))return false
      feet.set(target[0],target[2],target[1])
      pitch=clamp(pitch,-1.41,1.41)
    }else{
      nav.level(feet.x,feet.z,feet.y)
      if(nav.lastKind==='train'){
        const platform=options.world.train?.platformAt(feet.x)
        if(!platform)return false
        feet.fromArray(platform)
      }
      if(!nav.canFit(feet.x,feet.z,feet.y)){home();return true}
      yaw=origin.yaw;pitch=origin.pitch
    }
    stop()
    origin=null
    height=feet.y;sway=0
    camera.position.copy(feet);camera.position.y+=EYE
    orient()
    options.changed?.()
    return true
  }
  stand(...HOME)
  function home(){stop();stand(...HOME);options.reset?.()}
  const accepted=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyI','KeyK','Space','ShiftLeft','ShiftRight'])
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||paused)return
    if(e.code==='Home'||e.code==='KeyR'){
      home()
      e.preventDefault()
    }
    if(!accepted.has(e.code)&&!(origin&&(e.code==='KeyE'||e.code==='KeyQ')))return
    if(!e.repeat)options.start?.()
    if(!origin&&!e.code.startsWith('Shift')&&e.code!=='Space')options.trip?.override()
    keys.add(e.code);e.preventDefault()
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',stop)
  document.addEventListener('visibilitychange',stop)
  document.addEventListener('pointerlockchange',()=>{down.clear();options.touch?.(null)})
  canvas.addEventListener('wheel',e=>{
    if(!origin||paused||e.ctrlKey||e.metaKey||e.altKey)return
    e.preventDefault()
    flight.scroll(e)
  },{passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    if(paused)return
    options.start?.()
    if(document.pointerLockElement)return
    canvas.setPointerCapture(e.pointerId)
    const move=e.pointerType==='touch'&&e.clientX<innerWidth*.48
    down.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:false,travel:0,move})
    if(move)options.touch?.([e.clientX,e.clientY,0,0])
  })
  canvas.addEventListener('pointermove',e=>{
    const start=down.get(e.pointerId)
    if(paused||!start||document.pointerLockElement)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    start.travel+=Math.abs(dx)+Math.abs(dy)
    if(start.travel>3){start.moved=true;options.trip?.override()}
    if(start.move){
      const div=Math.max(52,Math.hypot(dx,dy))
      touch.x=dx/div;touch.y=-dy/div
      options.touch?.([start.x,start.y,touch.x*37,-touch.y*37])
    }else{
      const rate=e.pointerType==='touch'?2.7/innerWidth:.0044
      pan(dx*rate,dy*rate)
      start.x=e.clientX;start.y=e.clientY
    }
  })
  function release(e){
    const start=down.get(e.pointerId)
    if(start?.move){
      touch.x=touch.y=0;options.touch?.(null)
    }
    if(!paused&&e.type==='pointerup'&&start&&!start.moved&&e.pointerType==='mouse'&&e.button===0){
      const result=canvas.requestPointerLock?.()
      result?.catch(()=>{})
    }
    down.delete(e.pointerId)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release)
  document.addEventListener('mousemove',e=>{
    if(!paused&&document.pointerLockElement===canvas){
      if(Math.abs(e.movementX)+Math.abs(e.movementY)>1)options.trip?.override()
      pan(e.movementX*.00228,e.movementY*.00228)
    }
  })
  function frame(dt){
    if(paused)return
    const key=k=>keys.has(k)?1:0
    pan((key('ArrowRight')-key('ArrowLeft'))*dt*1.56,(key('KeyK')-key('KeyI'))*dt)
    const dx=key('KeyD')-key('KeyA')+touch.x
    const dy=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')+touch.y
    if(origin){
      const multiplier=key('Space')?.12:key('ShiftLeft')||key('ShiftRight')?4:1
      flight.step(dt,yaw,pitch,dx,dy,key('KeyE')-key('KeyQ'),multiplier)
      return 0
    }
    if(nav.ride){
      const rail=options.trip?.ride?.(dt,yaw,pitch)
      if(rail)look(-rail.turn*(1-Math.exp(-6*dt)),-rail.tilt*(1-Math.exp(-5*dt)))
      pace=0
      return 0
    }
    const strength=Math.hypot(dx,dy)
    const fast=key('ShiftLeft')||key('ShiftRight')||Math.hypot(touch.x,touch.y)>.99
    const speed=key('Space')?.62:fast?3.38:1.63
    const lead=options.trip?.frame(dt,feet,yaw,pitch,speed)
    pace=T.MathUtils.damp(pace,lead?lead.speed||0:speed*Math.min(strength,1),15,dt)
    let moved=0
    if(lead){
      const limit=(options.trip?.state.tour==='express'?1.85:2.526)*dt
      const spin=clamp(lead.turn*(1-Math.exp(-5.961*dt)),-limit,limit)
      const tilt=clamp(lead.tilt*(1-Math.exp(-5.763*dt)),-1.626*dt,1.626*dt)
      look(-spin,-tilt)
      if(lead.length>0){
        const step=Math.min(pace*dt,lead.length)
        moved=nav.move(feet,lead.x*step,lead.z*step)
        distance+=moved
      }
    }else if(strength>.004){
      const s=pace*dt/strength
      moved=nav.move(feet,(dx*Math.cos(yaw)-dy*Math.sin(yaw))*s,(-dy*Math.cos(yaw)-dx*Math.sin(yaw))*s)
      distance+=moved
    }
    if(distance-lastStep>.66+(fast?.115:0)){
      lastStep=distance
      options.step?.(feet,nav.lastKind,stepIndex++%2,pace)
    }
    sway=T.MathUtils.damp(sway,moved>.0001&&!options.steady?.()?.017:0,9,dt)
    height=T.MathUtils.damp(height,feet.y,23,dt)
    camera.position.copy(feet)
    camera.position.y=height+EYE+Math.sin(distance*8.22)*sway
    return moved
  }
  return {stand,home,feet,frame,stop,look,flight,fly,exitFlight,
    get flying(){return !!origin},get observer(){return origin?flight.observer:feet},
    get eye(){return camera.position},link:sky=>viewHash(camera.position,yaw,pitch,sky),
    get yaw(){return yaw},get pitch(){return pitch},get pace(){return pace},
    pause(v){paused=v;stop();if(v&&document.pointerLockElement)document.exitPointerLock?.()}}
}
