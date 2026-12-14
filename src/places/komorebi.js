import * as T from 'three'
import {group,freeze,box,rod,glow,lamp} from '../kit.js'
import {SITES,clamp} from '../world/plan.js'
import {buildHouse} from '../districts/komorebi-glasshouse/house.js'
import {buildGlass} from '../districts/komorebi-glasshouse/glasshouse.js'
import {buildStreet} from '../districts/komorebi-glasshouse/street.js'
import {shopfront} from '../districts/komorebi-glasshouse/shopfront.js'
import {courtyard} from '../districts/komorebi-glasshouse/courtyard.js'
import {tree} from '../districts/komorebi-glasshouse/plants.js'
import {interior,salesTables} from '../districts/komorebi-glasshouse/nursery.js'
import {downstairs} from '../districts/komorebi-glasshouse/downstairs.js'
import {upstairs} from '../districts/komorebi-glasshouse/upstairs.js'
import {staircase} from '../districts/komorebi-glasshouse/stairs.js'

function rooms(n){
  const {block,floor,cover}=n
  const lower=(x,z,w,d)=>block(x+.025,z-2.865,w,d,0,2.93)
  const upper=(x,z,w,d)=>block(x+.025,z-2.865,w,d,3.113,6.18)
  cover(.025,-2.865,8.29,4.21,6.23,-.12,'home')
  block(-4.085,-2.865,.185,4.21,0,6.12)
  block(4.13,-2.865,.185,4.21,0,6.12)
  block(.025,-4.942,8.3,.224,0,6.12)
  block(-3.99,-.798,.332,.19,0,6.12)
  block(.68,-.798,7.035,.19,0,6.12)
  block(-3.36,-.798,.943,.19,3.03,6.12)
  floor(.025,-2.865,8.27,4.17,.24,'wood')
  floor(-3.365,-.41,1.48,.781,v=>.12,'stone')
  floor(-3.365,-.57,1.43,.489,.24,'wood')
  // A shorter horizontal run leaves a real landing at the foot of the stair.
  floor(-1.855,-4.228,2.477,1.04,x=>.24+2.93*clamp((x+3.09)/2.47),'wood')
  floor(1.797,-4.223,4.848,1.165,3.17,'wood')
  floor(.025,-2.286,8.11,2.797,3.17,'tatami')
  floor(-3.52,-4.223,.914,1.161,3.17,'wood')
  // The upper balustrade has a 90-degree return at the far end.
  block(-1.853,-3.762,2.6,.184,.264,4.14)
  block(-3.025,-4.191,.089,1.136,2.979,4.14)
  block(-.582,-4.136,.07,.982,.26,2.89)
  lower(-2.567,1.291,.372,1.225)
  lower(-3.752,.856,.248,.248)
  lower(-1.226,-.343,2.094,.792)
  lower(-2.417,-.445,.296,.296)
  lower(-1.184,.808,1.012,.618)
  lower(-.37,1.32,.35,.35)
  lower(.231,1.451,.352,.352)
  lower(2.11,-1.57,3.693,.748)
  lower(2.03,.637,1.961,1.237)
  lower(3.683,.631,.485,1.65)
  upper(-.851,-.484,1.304,.418)
  upper(-3.666,.66,.52,1.13)
  upper(-2.407,-.265,1.65,.785)
  upper(-2.342,.734,.547,.529)
  upper(-.939,.117,.262,.262)
  upper(.59,-.81,.10,1.219)
  upper(2.939,-.054,1.47,2.222)
  upper(1.392,.232,1.04,.865)
  upper(2.28,-1.665,3.361,.491)
}
function nursery(n){
  const {block,floor,cover}=n
  cover(.885,1.25,6.94,3.74,4.38,-.38,'flowers')
  floor(.885,1.25,6.94,3.74,.113,'wood')
  block(.885,-.62,6.94,.12)
  block(.885,3.12,6.94,.151)
  block(4.35,1.25,.145,3.74)
  for(const s of [-1,1])block(-2.58,1.25+s*1.245,.108,1.263)
  block(.885,2.711,6.79,.502)
  for(const x of [-1.07,2.34])block(x,-.11,2.81,.575)
  block(-1.876,1.971,.676,.61)
  block(-1.64,.516,.425,.377)
  block(-.82,1.52,.361,.346)
  block(1.15,1.32,2.047,.852)
  block(3.17,1.682,1.074,.465)
  block(3.739,.718,.311,.312)
}
function exterior(n){
  const {block,floor}=n
  floor(.427,-.52,12.69,11.242,0,'stone')
  // The rear condenser projects past the wall all the way to its fan guard.
  // Keep the strip between the guard and the garden fence walkable.
  block(3.489,-5.179,.864,.458,1.056,1.917,'木漏れ日・室外機')
  block(.8,4.86,7.2,.106)
  block(-5.72,-4.6,.11,2.26)
  block(-5.72,-.325,.11,4.17)
  for(const [x,z,w,d] of [
    [-4.88,2.68,.51,.51],[-4.55,4.69,.13,.13],[-5.49,3.85,.28,.28],[6.15,4.6,.28,.28],[-5.5,-3,.28,.28],
    [-3.825,3.405,1.236,.524],[-3.099,2.282,.613,.557],[-2.84,3.295,.4,1.079],
    [-2.898,.28,.24,.28],[-4.187,.141,.501,.675],[-2.126,3.633,.862,.441],
    [.887,3.554,4.42,.574],[3.425,4.047,1.741,.192],[3.78,3.58,.754,.392],
    [5.47,1.784,1.48,2.556],[5.537,3.754,2.319,.109],[5.944,-2.59,.77,2.94],
    [6.678,-1.161,.131,9.77],[.932,-6.035,11.64,.138],[-4.45,-1.591,.42,1.094],
    [-4.343,-3.496,.499,.902],[5.849,-5.475,.403,.39]
  ])block(x,z,w,d)
}
function sliding(ctx,site){
  // Reparent before static batching so the original leaf, opaque frame,
  // pull and the glass travel together without moving the wall or porch.
  const n=ctx.nav.local(SITES.komorebi,'木漏れ日 滑戸')
  const leaves=[]
  for(const [name,axis,amount,w,d] of [
    ['Morishita slider','x',1.109,1.022,.147],
    ['Nursery slider -1','z',-.583,.112,.598],
    ['Nursery slider 1','z',.583,.112,.598]
  ]){
    const leaf=site.getObjectByName(name)
    site.attach(leaf)
    const center=leaf.position.clone()
    freeze(leaf)
    const [x,z]=n.at(center.x,center.z)
    const door=ctx.nav.dynamic(x,z,w,d,.1,2.571,name)
    ctx.nav.openAt(...n.at(center.x+(axis==='x'?amount:0),center.z+(axis==='x'?-.021:amount)),w,d,.1,2.571)
    leaves.push({leaf,axis,amount,center,door,progress:0})
  }
  ctx.update.push((t,dt,view,p=view)=>{
    const [x,z]=n.back(p.x,p.z)
    for(const l of leaves){
      const {leaf,axis,amount,center,door}=l
      const home=axis==='x'
      const near=p.y<1.4&&p.y>-.1&&(home?Math.abs(x+3.365)<.838&&Math.abs(z+.78)<1.89:Math.abs(x+2.58)<1.51&&Math.abs(z-1.25)<.882)
      if(!!l.on!==near){
        l.on=near
        ctx.events.push({id:'slide',x:door.body.x,y:1.419,z:door.body.z,open:near})
      }
      l.progress=T.MathUtils.damp(l.progress,near?1:0,near?9.7:4.4,dt)
      leaf.position[axis]=center[axis]+amount*l.progress
      if(home)leaf.position.z=center.z-.021*l.progress
      door.move(...n.at(leaf.position.x,leaf.position.z))
    }
  })
}
export function komorebi(ctx){
  const [x,y,z]=SITES.komorebi
  const root=group(ctx.root,x,y,z),n=ctx.nav.local(SITES.komorebi,'木漏れ日')
  root.name='木漏れ日の家'
  const site=group(root),poles=group(root)
  site.name='花小路・店先'
  poles.name='花小路・架線'
  buildStreet(site,poles)
  const home=buildHouse(root)
  downstairs(home.base);upstairs(home.upper);staircase(home)
  const glass=buildGlass(root)
  interior(glass.nursery,glass.canopy)
  shopfront(site,glass.canopy)
  tree(site,5.498,0,1.70,5.03,345)
  salesTables(site);courtyard(site)
  rooms(n);nursery(n);exterior(n)
  sliding(ctx,root)
  for(const part of [site,poles,...Object.values(home),...Object.values(glass)])freeze(part)
  for(const [u,h,v,col,s,rad] of [
    [-3.87,2.16,-.48,'#ffcd82',2.25,3.59],[-3.04,2.45,1.25,'#ffdf94',1.67,3.02],
    [-1.14,2.39,1.3,'#ffcf87',1.67,3.15],[1.522,2.46,1.35,'#ffe4b2',1.99,3.33],[3.78,2.16,2.45,'#ffdb8b',1.61,3.37],
    [-2.67,1.237,3.92,'#f2b77a',.52,3.11],[-1.633,4.71,-.724,'#ffb358',.87,2.45]
  ])ctx.lamp(x+u,y+h,z+v,col,s,rad)
  const accents=group(root)
  for(const [u,h,v] of [[-3.999,1.92,-.6],[-1.07,2.55,1.25],[1.45,2.38,1.25],[3.34,2.38,1.25]])glow(accents,u,h,v,1.78,'#ffcf82',.32)
  box(accents,.115,.251,.133,-4.0,1.92,-.592,lamp('#ffdb92',1.61))
  for(const [u,h,v] of [[-1.17,2.52,-2.387],[1.854,2.56,-2.42],[1.53,5.565,-2.653],[-1.52,5.619,-2.346]]){
    rod(accents,[u,h+.075,v],[u,h+.421,v],.009,'#6c513d')
    box(accents,.611,.138,.482,u,h,v,lamp('#ffeaba',.82),.024)
    for(const s of [-1,1])box(accents,.63,.019,.514,u,h+s*.074,v,'#735135')
  }
  freeze(accents)
  ctx.range(accents,x,z,38)
  ctx.dry(glass.nursery)
  ctx.dry(home.base);ctx.dry(home.upper)
  ctx.range(root,x,z,82)
  // The roof, street-facing walls, racks and windows are always in sight.
  // The detailed indoor layers are grouped to keep the store off the hot path.
  ctx.range(glass.nursery,x,z+1,48)
}
