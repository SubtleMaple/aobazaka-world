import * as T from 'three'
import {makeHouse} from './house.js'
import {makeForest} from './forest.js'
import {makeRoad} from './road.js'
import {makeEntrance} from './entrance.js'
import {makeGround} from './ground.js'
import {makeAnnex} from './annex.js'
import {makePoles} from './poles.js'
import {glow} from './kit.js'

export function createModel(){
  const world = new T.Group()
  world.name='山里の夜 · Yamasato'
  makeGround(world)
  makeRoad(world)
  makeHouse(world)
  makeAnnex(world)
  makeForest(world)
  makeEntrance(world)
  makePoles(world)
  return world
}

export function illuminate(scene) {
  const point=(pos,color,power,range)=>{
    const l=new T.PointLight(color,power,range,2)
    l.position.set(...pos)
    scene.add(l)
    return l
  }
  const spot=(pos,at,color,power,range,angle,shadow=0)=>{
    const l=new T.SpotLight(color,power,range,angle,.77,2)
    l.position.set(...pos); l.target.position.set(...at)
    scene.add(l,l.target)
    if(shadow){
      l.castShadow=true
      l.shadow.mapSize.set(shadow,shadow)
      l.shadow.camera.near=.14
      l.shadow.bias=-.00035
      l.shadow.normalBias=.011
    }
    return l
  }
  const sky=new T.HemisphereLight(0xa1c2ff,0x6a7083,.48)
  const moon=new T.DirectionalLight(0xaecfff,.62)
  moon.position.set(-7,18,-9)
  moon.castShadow=true
  moon.shadow.mapSize.set(2048,2048)
  Object.assign(moon.shadow.camera,{left:-16,right:16,top:17,bottom:-16,near:.25,far:48})
  moon.shadow.camera.updateProjectionMatrix()
  moon.shadow.normalBias=.019
  moon.shadow.bias=-.00013
  const fill=new T.DirectionalLight(0xb1c6df,.235)
  fill.position.set(8,6,9)
  scene.add(sky,moon,fill)
  // Short range bounce on the plaster, below the eaves and around the vending display.
  point([-.064,4.711,.02],0xffaa5e,1.43,3.64)
  point([-3.228,4.571,3.331],0xffa055,.491,2.676)
  const porch=point([.139,2.192,-1.26],0xffc77e,4.59,4.96)
  porch.castShadow=true
  porch.shadow.mapSize.set(512,512)
  porch.shadow.camera.near=.08
  porch.shadow.normalBias=.006
  porch.shadow.bias=-.0002
  spot([.375,2.385,-1.29],[1.3,.02,-1.248],0xffd991,15,6.4,1.142,1024)
  point([.418,1.32,1.516],0xe1f3ff,1.041,3.65)
  spot([-.059,1.44,1.416],[.934,.021,1.514],0xe7faff,3.2,4.005,1.072)
  // The two roadside fixtures have different ages and colour temperatures.
  spot([-.16,5.56,8.65],[.291,0,8.06],0xffd387,61,10.42,.801,1024)
  point([-.16,5.54,8.61],0xffc376,1.2,4.693)
  spot([6.42,5.79,-3.3],[5.593,.02,-3.454],0xffebbc,36,10.1,.811,512)
  point([6.42,5.712,-3.3],0xffe6bf,.813,4.51)
  for(const [x,y,z] of [[-.16,5.699,8.65],[6.42,5.941,-3.3]]){
    glow(scene,x,y-.06,z,2.904,0xffd088,.32)
    glow(scene,x,y-.07,z,.786,0xffecb4,.38)
  }
}
export const view={azimuth:42,elevation:31.5}
