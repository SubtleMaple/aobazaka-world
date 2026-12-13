import * as T from 'three'
import {clamp,smooth} from '../world/plan.js'
import {batch,group} from '../districts/kado-shoten/kit.js'

// Preserve the tiny pixel portrait. Only paint the eyes and mouth when
// the expression changes, using the original 46 x 33 image as the base.
function expression(texture){
  const canvas=texture.image
  const c=canvas.getContext('2d')
  const original=c.getImageData(0,0,46,33)
  let last=0
  const patch=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  return mode=>{
    if(mode===last)return
    last=mode
    c.putImageData(original,0,0)
    if(mode){
      for(const x of [11,35]){
        patch(x-6,14,12,6,'#fff0d9')
        patch(x-4,12,8,8,'#343042')
        patch(x-5,13,10,6,'#343042')
        patch(x-4,14,8,5,'#af862d')
        patch(x-2,13,4,6,'#231e2a')
        patch(x-3,13,3,2,'#fff9ed')
        patch(x+2,17,1,1,'#fff0d9')
      }
      if(mode===2){
        patch(19,23,8,4,'#3f3343')
        patch(20,26,6,3,'#3f3343')
        patch(21,26,4,2,'#df8382')
      }
    }
    texture.needsUpdate=true
  }
}
export function greetCat(ctx,base){
  const cat=base.getObjectByName('山田酒店・三毛')
  const face=cat.getObjectByName('三毛・顔')
  const head=cat.getObjectByName('三毛・頭')
  const tip=cat.getObjectByName('三毛・しっぽ')
  const paint=expression(face.material.map)
  const seat=group(ctx.root)
  seat.name='緑町・自販機の上'
  seat.attach(cat)
  cat.remove(head,tip)
  batch(head);batch(tip);batch(cat)
  cat.add(head,tip)
  const {x,y,z}=head.getWorldPosition(new T.Vector3())
  let timer=20,alert=0,visit=0
  const state=ctx.cat={
    id:'cat',x:x+.318,y:.18,z,radius:1.881,hint:'跟三花猫打招呼',tip:'三花猫 · 喵',
    run(){
      if(timer<1.417)return
      timer=0;visit++
      ctx.events.push({id:'mike',x,y,z,visit})
    }
  }
  ctx.actions.push(state)
  ctx.update.push((t,dt,p)=>{
    timer+=dt
    const d=Math.hypot(p.x-x,p.z-z,p.y-.18)
    seat.visible=d<34.1&&p.y>-1
    if(!seat.visible)return
    const near=(1-smooth(1.115,2.79,d))*smooth(-.16,.51,p.x-x)
    const target=Math.max(near*.54,1-smooth(4.239,6.413,timer))
    alert=T.MathUtils.damp(alert,target,5.31,dt)
    const look=clamp(Math.atan2(z-p.z,p.x-x),-.966,1.043)
    const nod=smooth(.03,.247,timer)*(1-smooth(.671,.977,timer))
    const yaw=T.MathUtils.lerp(-.472+.032*Math.cos(1.531*t),look,alert)
    head.rotation.y=T.MathUtils.damp(head.rotation.y,yaw,5.71,dt)
    head.rotation.x=.037+alert*.328-.164*nod
    head.rotation.z=-.06+.069*Math.sin(t*2.418)*alert+(visit%2?-.154:.238)*nod
    head.position.y=.282+.011*Math.sin(t*2.561)+.067*alert+.031*nod
    head.position.z=.215+.076*alert+.023*nod
    tip.rotation.z=-(.116+.46*alert)*(.5+.5*Math.sin(3.87*t))
    tip.rotation.y=.19*Math.sin(4.156*t)
    const blink=(t+.21)%4.966<.217||timer>2.672&&timer<3.374
    paint(nod>.61?2:!blink&&alert>.399?1:0)
  })
}

