import {shop} from '../districts/seven-rain/store.js'
import {groceries} from '../districts/seven-rain/groceries.js'
import {porch} from '../districts/seven-rain/porch.js'
import {street,bridgePoles} from '../districts/seven-rain/street.js'
import {bikes} from '../districts/seven-rain/bikes.js'
import {vending} from '../districts/seven-rain/vending.js'
import {town} from '../districts/seven-rain/town.js'
import {services} from '../districts/seven-rain/services.js'
import {wetGlass} from '../render/weather.js'
import {group,freeze} from '../kit.js'

export function seven(ctx){
  const {root,nav,uni,lamp,update,range}=ctx
  const store=group(root)
  store.name='雨宿り・青葉坂二丁目'
  const dynamic=group(store)
  const shopGroup=group(store)
  const block=(x,z,w,d,height=8)=>nav.block(x,z,w,d,-.3,height,'二丁目')
  const door=shop(shopGroup,block,dynamic,wetGlass(uni.grain.value,uni.worldTime,uni.humidity))
  freeze(shopGroup)
  const leaves=[-1,1].map(dir=>nav.dynamic(1.6+dir*.516,.083,1.032,.095,0,2.4,'Seven door'))
  for(const x of [.084,3.116])nav.openAt(x,.083,1.032,.095,0,2.4)
  for(const make of [groceries,services,bikes,vending,porch,street]){
    const rig=group(make===street?root:store)
    if(make===street)rig.name='二丁目・交差点と架線'
    const tick=make(rig,block,dynamic,make===porch?ctx:null)
    if(typeof tick==='function')update.push(tick)
    freeze(rig)
    if(make===services||make===groceries){ctx.dry(rig);range(rig,0,-5,33)}
  }
  const neighborhood=group(root)
  neighborhood.name='二丁目・町並み'
  town(neighborhood,block,lamp)
  freeze(neighborhood)
  nav.floor(0,-5.7,15.84,11.42,.006,'tile')
  nav.cover(0,-5.81,16.26,11.72,3.89,-.3,'store')
  nav.cover(.39,.64,17.2,1.28,3.02)
  nav.cover(8.5,-3.08,1.05,6.16,3.04)
  for(const [x,z] of [[-41,5.64],[-24,5.64],[-9.23,5.64],[10.54,5.64],[1.23,13.39],[19.46,13.39],[17.6,-.85],[10.8,-10.5],[10.8,-24],[10.8,23],[-15.521,13.3],[17.6,17]])lamp(x,4.88,z,'#a4dcff',2.2,8.4,1.29)
  for(const [i,[x,z]] of bridgePoles.entries())lamp(x,4.88,z+(i===2?-1.03:1.03),'#a4dcff',2.2,8.4,1.29)
  update.push((t,dt,view,{x,y,z}=view)=>{
    const s=door(t,dt,x,y<-.5?90:z)
    ctx.opening=s
    leaves[0].move(1.084-s,.083);leaves[1].move(2.116+s,.083)
  })
}
