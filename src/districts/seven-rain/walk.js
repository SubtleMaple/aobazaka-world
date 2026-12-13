import * as T from 'three'
import {view} from './model.js'

export function walker(canvas,camera,world){
  const keys=new Set()
  let yaw=0,pitch=0,pace=0,distance=0,opening=0,sway=0
  const position=camera.position
  camera.rotation.order='YXZ'
  function orient(){
    camera.rotation.set(pitch,yaw,0,'YXZ')
  }
  function stand(x,z,tx,y,tz){
    yaw=Math.atan2(x-tx,z-tz)
    pitch=Math.atan2(y-1.585,Math.hypot(x-tx,z-tz))
    position.set(x,1.585,z)
    sway=pace=distance=0
    orient()
  }
  stand(...view)
  const touch={x:0,y:0}
  const down=new Map()
  function look(x,y){
    yaw-=x;pitch=T.MathUtils.clamp(pitch-y,-1.41,1.41)
    orient()
  }
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Home'||e.code==='KeyR')stand(...view)
    keys.add(e.code)
    if(e.code.startsWith('Arrow'))e.preventDefault()
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  function stop(){keys.clear();down.clear();pace=touch.x=touch.y=0}
  addEventListener('blur',stop)
  document.addEventListener('visibilitychange',stop)
  canvas.addEventListener('pointerdown',e=>{
    if(document.pointerLockElement)return
    canvas.setPointerCapture(e.pointerId)
    down.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:false,move:e.pointerType==='touch'&&e.clientX<innerWidth*.48})
  })
  canvas.addEventListener('pointermove',e=>{
    const start=down.get(e.pointerId)
    if(!start||document.pointerLockElement)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(Math.abs(dx)+Math.abs(dy)>2)start.moved=true
    if(start.move){
      touch.x=T.MathUtils.clamp(dx/52,-1,1)
      touch.y=T.MathUtils.clamp(-dy/52,-1,1)
    }else{
      const rate=e.pointerType==='touch'?2.7/innerWidth:.0044
      look(dx*rate,dy*rate)
      start.x=e.clientX;start.y=e.clientY
    }
  })
  function release(e){
    const start=down.get(e.pointerId)
    if(start?.move)touch.x=touch.y=0
    if(e.type==='pointerup'&&start&&!start.moved&&e.pointerType==='mouse'&&e.button===0){
      const result=canvas.requestPointerLock?.()
      result?.catch(()=>{})
    }
    down.delete(e.pointerId)
  }
  for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release)
  document.addEventListener('mousemove',e=>{
    if(document.pointerLockElement===canvas)look(e.movementX*.00228,e.movementY*.00228)
  })
  const radius=.228
  // Sweep in short steps. Resolve the circle against each closest point to slide along corners.
  function slide(dx,dz){
    let x=T.MathUtils.clamp(position.x+dx,-19.6,23.7)
    let z=T.MathUtils.clamp(position.z+dz,-21.4,19.3)
    function collide(cx,cz,w,d) {
      const u=x-cx,v=z-cz
      if(Math.abs(u)>w/2+radius||Math.abs(v)>d/2+radius)return
      const a=u-T.MathUtils.clamp(u,-w/2,w/2),b=v-T.MathUtils.clamp(v,-d/2,d/2)
      const dist=Math.hypot(a,b)
      if(dist<radius&&dist>1e-6){
        x+=a*(radius/dist-1);z+=b*(radius/dist-1)
      }
    }
    for(const {x,w,d,z} of world.blocks)collide(x,z,w,d)
    if(Math.abs(z)<.6)for(let dir of [-1,1])collide(1.6+dir*(.516+opening),.083,1.032,.095)
    const traveled=Math.hypot(position.x-x,position.z-z)
    position.x=x;position.z=z;distance+=traveled
    return traveled
  }
  function frame(dt,t){
    opening=world.update(t,dt,position.x,position.z)
    const key=k=>keys.has(k)?1:0
    look((key('ArrowRight')-key('ArrowLeft'))*dt*1.56,(key('KeyK')-key('KeyI'))*dt)
    const dx=key('KeyD')-key('KeyA')+touch.x,dy=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')+touch.y
    const strength=Math.hypot(dx,dy)
    const speed=key('ShiftLeft')||key('ShiftRight')?2.47:key('Space')?.62:1.49
    pace=T.MathUtils.damp(pace,speed*Math.min(strength,1),15,dt)
    let moved=0
    if(strength>.004){
      const steps=Math.max(1,Math.ceil(dt*speed/.055))
      const s=pace*dt/(steps*strength)
      for(let i=0;i<steps;i++)moved+=slide((dx*Math.cos(yaw)-dy*Math.sin(yaw))*s,(-dy*Math.cos(yaw)-dx*Math.sin(yaw))*s)
    }
    sway=T.MathUtils.damp(sway,moved>.0001?.016:0,9,dt)
    position.y=1.585+Math.sin(distance*8.22)*sway
    return opening
  }
  return {stand,frame}
}