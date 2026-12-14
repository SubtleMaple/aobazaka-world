import * as T from 'three'

// Only closed, opaque sections are allowed to occlude other meshes. A window
// or missing shop wall is never silently promoted to a full building.
function blocked(x,y,z,tx,ty,tz,w){
  const dx=tx-x||.000001,dy=ty-y||.000001,dz=tz-z||.000001
  const i=(w.x0-x)/dx,j=(w.x1-x)/dx
  const k=(w.z0-z)/dz,l=(w.z1-z)/dz
  const from=Math.max(.0001,Math.min(i,j),Math.min(k,l))
  const to=Math.min(.9999,Math.max(i,j),Math.max(k,l))
  if(from>=to)return false
  const a=(w.bottom-y)/dy,b=(w.top-y)/dy
  return Math.max(from,Math.min(a,b))<Math.min(to,Math.max(a,b))
}
function hidden(p,eye,b,w){
  const {min:m,max:M}=b,x=p.x,z=p.z
  // Walking obstacles extend beyond the cladding. A mesh touching or
  // intersecting its occluder may be the facade itself, even if all eight
  // sight lines enter the padded box just before reaching the corners.
  if(m.x<=w.x1&&M.x>=w.x0&&m.z<=w.z1&&M.z>=w.z0&&m.y<=w.top&&M.y>=w.bottom)return false
  // A convex box hides a target only when every corner is behind it.
  return blocked(x,eye,z,m.x,M.y,m.z,w)&&blocked(x,eye,z,M.x,M.y,M.z,w)
    &&blocked(x,eye,z,M.x,M.y,m.z,w)&&blocked(x,eye,z,m.x,M.y,M.z,w)
    &&blocked(x,eye,z,m.x,m.y,m.z,w)&&blocked(x,eye,z,M.x,m.y,M.z,w)
    &&blocked(x,eye,z,M.x,m.y,m.z,w)&&blocked(x,eye,z,m.x,m.y,M.z,w)
}
// Rooms with three blank walls and a glazed front. Leave the whole frontage
// open, including the sliding door. Boxes touching the room are never culled.
// Use the same test from the shop floor in every viewing direction.
const rooms=[
  [-49.08,-41.48,-4.22,3.88,3.32,1],
  [-65.39,-53.16,-37.07,-21.998,5.74,1],
  [-23.578,-13.95,16.37,24.61,3.073,-1],
  [-52.51,-43.72,16.45,25.36,3.377,-1],
  [-39.23,-35.26,-.781,4.21,3.49,1]
]
function shopView(p,y){
  for(const [l,r,a,b,h,sign] of rooms){
    if(p.x<=l||p.x>=r||p.z<=a||p.z>=b||p.y<-.12||y>h)continue
    const depth=sign>0?b-p.z:p.z-a
    if(depth<.338)return null
    const left=(l-p.x-.122)/depth,right=(r-p.x+.122)/depth,top=(h-y+.3)/depth
    return ({min:m,max:M})=>{
      if(m.x<r+.842&&M.x>l-.842&&m.z<b+.812&&M.z>a-.812)return false
      const far=sign>0?M.z-p.z:p.z-m.z
      if(far<depth)return true
      return M.x<p.x+left*far||m.x>p.x+right*far||m.y>y+top*far
    }
  }
  return null
}

export function sight(ctx){
  const {root,nav,noMirror}=ctx
  const solids=nav.blocks.filter(b=>b.w>4&&b.d>4&&['二丁目','町家','住居','集合住宅','郵便局'].includes(b.label)).map(b=>({...b,top:b.label==='二丁目'?Math.min(b.top,12):b.top,bottom:.04}))
  const wall=(x0,x1,z0,z1,top,bottom=.01)=>solids.push({x0,x1,z0,z1,bottom,top})
  wall(-7.96,-7.91,-11.44,-.11,3.66)
  wall(-7.9,7.9,-11.45,-11.41,3.64)
  wall(7.93,7.98,-11.44,-6.07,3.64)
  wall(-25.39,-17.5,-29.79,-25.97,6.17,2.68)
  wall(-25.39,-17.5,-29.79,-29.73,6.17)
  wall(-25.59,-25.54,-29.71,-25.93,6.17)
  wall(-17.43,-17.398,-29.72,-25.91,6.17)
  wall(-39.25,-35.24,-.88,-.78,4.48,.18)
  wall(-39.25,-39.21,-.81,4.213,4.48,.18)
  wall(-35.303,-35.24,-.81,4.213,4.48,.18)
  wall(25.228,25.328,-49.57,-41.34,6.12,.17)
  wall(19.459,25.301,-49.57,-49.521,6.12,.17)
  wall(19.459,25.301,-41.446,-41.392,6.12,.17)
  wall(-52.58,-52.51,16.429,25.351,3.266)
  wall(-43.721,-43.634,16.429,25.351,3.266)
  wall(-52.58,-43.665,25.359,25.43,3.299)
  wall(75.17,102.14,-1.32,6.242,5.712)
  wall(75.17,102.14,10.41,16.519,5.712)
  wall(75.17,102.14,6.242,10.41,6.183,4.741)
  wall(116.65,148.561,22.681,39.121,4.249)
  for(const [l,r,a,b,h,sign] of rooms.slice(0,3)){
    wall(l,l+.026,a,b,h)
    wall(r-.026,r,a,b,h)
    const back=sign>0?a:b
    wall(l,r,back-.011,back+.011,h)
  }
  wall(174.972,187.171,22.421,22.487,3.615)
  for(const x of [174.981,187.194])wall(x-.042,x+.042,17.188,22.376,3.61)
  const items=[]
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh&&!o.isSprite&&!o.isLineSegments)return
    if(o.userData.skipSight)return
    const g=o.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld)
    const size=bounds.getSize(new T.Vector3()).length()
    let limit=124
    if(o.isSprite)limit=48
    else if(o.isLineSegments)limit=22
    else if(size<.4)limit=30
    else if(size<.95)limit=43
    else if(size<3.2)limit=66
    const noRefl=o.isLineSegments||o.userData.belowRoad||bounds.max.y<.05||o.material.isShaderMaterial||noMirror.has(o)
    if(size>49&&!noRefl&&!g.userData.ranges&&!g.userData.distant){
      // Large skyline geometry must stay visible but is outside the useful
      // reflection footprint except at its near end.
      limit=222
    }
    const occlude=!o.isSprite&&!o.isLineSegments&&size<39
    const water=(bounds.min.x<53&&bounds.max.x>33||bounds.max.x>91&&bounds.min.z<18)&&bounds.max.y>=-2.96&&!o.material.isShaderMaterial&&!noMirror.has(o)
    const sea=o.name==='水ノ宮海岸 ・ 潮の満ち引き'
    const item={water,o,bounds,g,size,limit,noRefl,occlude,sea,distance:0}
    const near=g.userData.ranges,far=g.userData.distant
    if(near||far){
      // drawRange is read after onBeforeRender for each camera. Mirrors
      // use their own pixel density. A telescope retains full detail.
      o.onBeforeRender=(_renderer,_scene,eye)=>{
        const d=item.distance/eye.zoom*(eye.layers.isEnabled(1)?1:1.721)
        const cheap=far&&d>17.9
        const ranges=cheap?far.ranges:near
        const tier=d>53?0:d>29?1:d>14?2:3
        g.setDrawRange(cheap?far.start:0,ranges?ranges[tier]:far.start)
      }
    }
    items.push(item)
  })
  const point=new T.Vector3(),origin=new T.Vector3()
  let refresh=0
  return function test(p){
    // In a closed room and in the deep station the whole town is overhead.
    root.visible=!(p.y< -4.45&&p.z>24.01)
    if(!root.visible)return
    if(refresh++&&p.distanceToSquared(origin)<.008)return
    origin.copy(p)
    const eye=p.y+1.585,room=shopView(p,eye)
    const candidates=solids.filter(w=>Math.max(w.x0-p.x,p.x-w.x1,w.z0-p.z,p.z-w.z1)<45)
    for(const item of items){
      const {water,o,bounds,size,limit,noRefl,occlude,sea}=item
      const d=bounds.clampPoint(p,point).distanceTo(p)
      item.distance=d
      let visible=d<limit&&(!sea||p.x>73.9||eye>9.011)
      if(visible&&d>1.22&&room&&room(bounds))visible=false
      if(visible&&occlude&&d>4.5){
        for(const w of candidates){
          if(hidden(p,eye,bounds,w)){visible=false;break}
        }
      }
      // Layer 0 is shared with the wet mirror. Small distant props only
      // reach the full-resolution camera, which also sees layer 1.
      const reflect=!noRefl&&d<36&&d<size*11+6
      o.layers.mask=visible?(reflect?1:water?4:2):0
    }
  }
}
