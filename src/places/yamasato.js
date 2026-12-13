import {makeGround} from '../districts/yamasato-night/ground.js'
import {makeRoad} from '../districts/yamasato-night/road.js'
import {makeHouse} from '../districts/yamasato-night/house.js'
import {makeEntrance} from '../districts/yamasato-night/entrance.js'
import {makeAnnex} from '../districts/yamasato-night/annex.js'
import {makeForest} from '../districts/yamasato-night/forest.js'
import {makePoles} from '../districts/yamasato-night/poles.js'
import {minshuku} from './minshuku.js'
import {group,glow} from '../kit.js'
import {SITES} from '../world/plan.js'

export function yamasato(ctx){
  const [x,y,z]=SITES.hill
  const p=group(ctx.root,x,y,z);p.rotation.y=Math.PI
  p.name='山里の夜 ｜ 山道'
  const n=ctx.nav.local(SITES.hill,'山里')
  for(const make of [makeGround,makeRoad,makeHouse,makeEntrance,makeAnnex,makeForest,makePoles])make(p)
  for(const child of p.children){
    if(child.name.startsWith('敷地')){ctx.dry(child);ctx.range(child,x,z,42)}
    if(child.name.startsWith('軒下'))ctx.range(child,x,z,52)
  }
  minshuku(ctx,p)
  ctx.range(p,x,z,96)
  n.cover(-4.12,-1.567,7.04,9.39,7.226,-.3,'house')
  n.cover(-.259,-2.171,1.827,5.049,2.621)
  n.floor(-.303,-1.63,2.044,8.65,.155,'stone')
  n.floor(-.371,-2.175,1.638,4.88,.294,'stone')
  n.floor(.544,-1.473,.439,2.24,.225,'stone')
  n.floor(-4.039,3.301,6.69,1.416,.151,'stone')
  for(let i=0;i<88;i++){
    const v=-11+(i+.5)*.25
    const dx=-.8*Math.min(v,0)/121-.11*Math.max(v-1,0)
    const edge=4.65-.4*(Math.min(v,0)/11)**2-.055*Math.max(v-1,0)**2-2.42*Math.hypot(1,dx)
    n.floor(edge-.829,v,1.65,.252,.142,'stone')
  }
  for(const b of [
    [-7.65,7.475,4.703,4.182],
    [.489,-3.781,.107,1.632],[-.282,-4.535,1.604,.124],[-.54,.181,1.091,.117],
    [.479,.186,.105,.133],[-.48,1.31,.947,1.22],[-.215,-5.61,.748,.611],
    [-9.3,1.22,.234,7.199],[-5.741,4.753,7.21,.274],[-10.38,-1.834,.156,10.083],
    [-5.388,-6.812,10.014,.186],[-.277,-8.406,.182,4.267],[-8.049,10.39,4.7,.236],
    [-2,8.65,.315,.315],[1.24,-6.65,.338,.338],[7.8,-3.3,.336,.336],
    [-8.68,1.26,1.343,6.233],[-8.75,-4.76,1.584,1.741],[-8.71,-9.161,3.286,1.399],
    [-4.63,8.68,1.323,2.161],[-8.06,4.263,2.43,.939],[-6.69,4.367,1.322,1.041],
    [-3.052,-9.445,1.03,1.046],[-6,-9.44,1.243,1.217]
  ])n.block(...b)
  for(const [a,b,c,d] of [[7.76,-10.99,7.89,.8],[7.89,.8,7.12,4.7],[7.12,4.7,4.87,8.65],[4.87,8.65,2.947,11]])n.rail(a,b,c,d,.108)
  for(const [u,h,v,col,power,r] of [
    [-.064,4.711,.02,'#ffaa5e',1.43,3.64],[-3.228,4.571,3.331,'#ffa055',.81,2.676],
    [.139,2.192,-1.26,'#ffc77e',3.91,4.96],[.418,1.32,1.516,'#e1f3ff',2.32,2.88],
    [-.16,4.38,8.65,'#ffd387',3.72,7.88],[6.42,4.7,-3.3,'#ffebbc',3.074,7.34]
  ])ctx.lamp(x-u,y+h,z-v,col,power,r,1.26)
  for(const [a,h,b] of [[-.16,5.699,8.65],[6.42,5.941,-3.3]]){
    glow(p,a,h-.06,b,2.904,'#ffd088',.32)
    glow(p,a,h-.07,b,.786,'#ffecb4',.38)
  }
}
