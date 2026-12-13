import {porch} from './porch.js'
import {street} from './street.js'
import {bikes} from './bikes.js'
import {services} from './services.js'
import {vending} from './vending.js'
import {group,freeze} from './kit.js'
import {shop} from './store.js'
import {groceries} from './groceries.js'
import {town} from './town.js'
import {wetGlass,weather} from './weather.js'
import {noiseTex,floor} from './ground.js'
import {lightScene} from './render.js'

export const view=[9.52,13.44,1.60,1.78,0]
export function createModel(scene,reflection) {
  const clock={value:0}
  const blocks=[]
  const block=(x,z,w,d)=>blocks.push({x,z,w,d})
  const grain=noiseTex()
  const root=group(scene)
  const dynamic=group(root)
  const shopGroup=group(root)
  const door=shop(shopGroup,block,dynamic,wetGlass(grain,clock))
  const decorators=[]
  freeze(shopGroup)
  for(const make of [town,groceries,services,bikes,vending,street,porch]){
    const rig=group(root)
    const tick=make(rig,block,dynamic)
    if(typeof tick==='function')decorators.push(tick)
    freeze(rig)
  }
  lightScene(root)
  weather(scene,grain,clock)
  floor(scene,reflection,blocks,grain,clock)
  return {blocks,update(t,dt,x,z){
    clock.value=t
    for(const tick of decorators)tick(t,dt)
    return door(t,dt,x,z)
  }}
}