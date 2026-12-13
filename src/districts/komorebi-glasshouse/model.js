import * as THREE from 'three'
import { batch, group, box } from './kit.js'
import { buildHouse } from './house.js'
import { buildGlass } from './glasshouse.js'
import { buildStreet } from './street.js'
import { shopfront } from './shopfront.js'
import { courtyard } from './courtyard.js'
import { tree } from './plants.js'
import { interior, salesTables } from './nursery.js'
import { downstairs } from './downstairs.js'
import { upstairs } from './upstairs.js'
import { staircase } from './stairs.js'
import { makeAssembly } from './assembly.js'

export const view = { azimuth: -16.6, elevation: 22, distance: 38 }
export function createModel(){
  const root = new THREE.Group()
  root.name='木漏れ日 ｜ 日式独栋与玻璃花房'
  const site=group(root), poles=group(root)
  buildStreet(site,poles)
  const home=buildHouse(root)
  downstairs(home.base)
  upstairs(home.upper)
  staircase(home)
  const glass=buildGlass(root)
  interior(glass.nursery,glass.canopy)
  shopfront(site,glass.canopy)
  tree(site,5.498,0,1.70,5.03,345)
  salesTables(site)
  courtyard(site)
  // Set-out surfaces below each building become visible as the floor lifts.
  for(const [x,z,w,d,c] of [[.025,-2.865,8.217,4.132,'#a29585'],[.885,1.25,6.88,3.706,'#c2a18a']]){
    box(site,w,.024,d,x,-.006,z,c,false)
    for(const s of [-1,1]){
      box(site,w,.013,.113,x,.011,z+s*(d/2-.061),'#dccdb2',false)
      box(site,.116,.013,d-.226,x+s*(w/2-.063),.011,z,'#dccdb2',false)
    }
    for(let i=-2;i<=2;i++)box(site,.018,.008,d-.23,x+i*w/6,.009,z,'#998b79',false)
  }
  const parts={site,poles,...home,...glass}
  for(const part of Object.values(parts))batch(part)
  return {root, assembly:makeAssembly(root,parts)}
}

