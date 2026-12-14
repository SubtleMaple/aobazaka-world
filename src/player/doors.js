import * as T from 'three'
import {freeze} from '../kit.js'
import {axes} from '../world/plan.js'

// Base orientation is a front facing +Z. The frame and the collider move
// as one panel. Its sensor reaches far enough ahead for a running approach.
export function slider(ctx,site,leaf,{width=1.23,amount=1.31,depth=.116,height=2.268,label='引き戸',sound='slide',offset=0,linkX=null}={}){
  const {at,back,size,y}=axes(site),center=leaf.position.clone()
  freeze(leaf)
  const collider=ctx.nav.dynamic(...at(center.x,center.z),...size(width,depth),y-.03,y+height,label)
  ctx.nav.openAt(...at(center.x+amount,center.z+offset),...size(width,depth),y-.03,y+height)
  const ctrl={opening:0,enabled:true}
  let on=false
  ctx.update.push((t,dt,view,p=view)=>{
    const [u,v]=back(p.x,p.z)
    const near=p.y>y-.53&&p.y<y+1.23&&Math.abs(v-center.z)<(on?1.71:1.476)&&Math.abs(u-(linkX??center.x))<width*.5+(on?.71:.382)+(linkX===null?0:.356)
    if(near!==on){
      on=near
      const [x,z]=at(center.x,center.z)
      ctx.events.push({id:sound,x,y:y+1.32,z,open:on})
    }
    const target=on&&ctrl.enabled?1:0
    if(Math.abs(ctrl.opening-target)<.0001&&ctrl.opening===target)return
    const next=T.MathUtils.damp(ctrl.opening,target,on?7.7:4.46,dt)
    ctrl.opening=Math.abs(next-target)<.0001?target:next
    leaf.position.x=center.x+amount*ctrl.opening
    leaf.position.z=center.z+offset*Math.min(1,ctrl.opening*5)
    collider.move(...at(leaf.position.x,leaf.position.z))
  })
  return ctrl
}

