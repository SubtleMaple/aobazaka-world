import {group,batch,lit,glow,glows,lights} from '../districts/kado-shoten/kit.js'
import {makeShop} from '../districts/kado-shoten/shop.js'
import {makeTaxi} from '../districts/kado-shoten/taxi.js'
import {makePole,makeStreet} from '../districts/kado-shoten/street.js'
import {greetCat} from './mike.js'
import {cellar} from './cellar.js'
import {SITES} from '../world/plan.js'

export function yamada(ctx){
  const [x,y,z]=SITES.yamada
  const p=group(ctx.root,x,y,z)
  p.name='山田酒店｜緑町二丁目'
  makeStreet(p);makeShop(p);makePole(p)
  const taxi=group(p,3.543,.006,-2.595)
  makeTaxi(taxi)
  for(const x of [-.668,.668]){
    glow(taxi,x,.694,1.919,1.23,.881,'#ffcf7e',.498)
    glow(taxi,x,.01,2.718,1.286,2.406,'#ffd38b',.502,true)
  }
  const n=ctx.nav.local(SITES.yamada,'山田酒店')
  n.floor(-1.48,-1.145,7.04,7.71,.18,'stone')
  n.cover(-2.25,-1.46,4.11,5.23,4.53,.061,'liquor')
  n.cover(-2.25,1.83,4.32,1.33,3.441)
  for(const b of [
    [-3.593,1.673,.927,.771],
    [-.898,1.56,.871,.723],[.335,-1.693,1.051,3.951],[1.63,-4.3,.33,.33],
    [-.65,2.41,.15,.15],[.12,2.41,.15,.15],[1.79,-.61,.15,.15],[.897,2.23,.191,.19],
    [-3.639,2.37,1.484,.102],[1.80,-2.68,.082,1.98],[-3.647,3.24,2.197,.42],
    [3.543,-2.595,1.866,4.124],[-4.529,-3.312,.61,.77]
  ])n.block(...b)
  for(const {mat,strength} of lit){
    mat.emissiveIntensity=strength
    mat.userData.night=true
  }
  for(const {obj,strength} of glows)obj.material.opacity=strength
  p.updateMatrixWorld(true)
  for(const {l,power} of lights){
    const pos=l.getWorldPosition(l.position.clone())
    ctx.lamp(pos.x,pos.y,pos.z,l.color,power*.91,l.distance*1.21)
  }
  ctx.lamp(x+3.54,.653,z-.343,'#ffdd92',1.49,2.75)
  ctx.lamp(x-2.66,2.237,z+1.518,'#ffcc78',1.7,3.154)
  greetCat(ctx,p)
  batch(p)
  cellar(ctx)
  ctx.range(p,x,z,83)
}
