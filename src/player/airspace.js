import * as T from 'three'
import {EYE,WATER_LEVEL,RIVER,POND,SEAM,BOUNDS,clamp} from '../world/plan.js'

// A flying visitor has shoulders and feet. The walking obstacle grid is
// deliberately taller than many buildings, so use the rendered solids here.
// Structural shader materials opt in. Water, mist, leaves,
// light cones, particles and auxiliary render passes must remain permeable.
const radius=.18,base=.208,head=EYE-.05,margin=.00003
const pageSize=32*3
const pages=new WeakMap()
function blocks(g){
  if(pages.has(g))return pages.get(g)
  const p=g.attributes.position,ids=g.index?.array
  // A distance mesh may share the end of this index buffer. Its draw
  // range changes for every mirror. Physics always uses the full detail.
  const end=g.userData.distant?.start??(ids?.length??p.count)
  const bounds=new Float32Array(Math.ceil(end/pageSize)*6)
  for(let i=0,k=0;i<end;i+=pageSize,k+=6){
    let a=Infinity,b=Infinity,c=Infinity,d=-Infinity,e=-Infinity,f=-Infinity
    for(let j=i,stop=Math.min(i+pageSize,end);j<stop;j++){
      const id=ids?ids[j]:j,x=p.getX(id),y=p.getY(id),z=p.getZ(id)
      a=Math.min(a,x);b=Math.min(b,y);c=Math.min(c,z)
      d=Math.max(d,x);e=Math.max(e,y);f=Math.max(f,z)
    }
    bounds[k]=a;bounds[k+1]=b;bounds[k+2]=c
    bounds[k+3]=d;bounds[k+4]=e;bounds[k+5]=f
  }
  const result={bounds,end,p,ids}
  pages.set(g,result)
  return result
}
function solid(o){
  if(!o.isMesh||o.userData.skipSight||o.userData.street)return false
  const m=o.material
  if(!m||!m.visible||m.userData.leaf||m.userData.decal||m.blending===T.AdditiveBlending)return false
  if(m.isShaderMaterial)return !!(m.userData.paver||m.userData.solid)
  return m.opacity>.08&&m.alphaTest<.5
}

// In the interior of a vertical capsule the nearest point of a triangle
// is on an edge. The two end spheres account for the rest, including the
// interior of sloping roofs. Never depend on the winding or face culling.
const foot=new T.Vector3(),skull=new T.Vector3(),closest=new T.Vector3(),push=new T.Vector3()
function edge(p,a,b,min){
  const dx=b.x-a.x,dz=b.z-a.z,sq=dx*dx+dz*dz
  if(!sq&&(Math.max(a.y,b.y)<foot.y||Math.min(a.y,b.y)>skull.y))return min
  const t=sq?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/sq):0
  const y=a.y+t*(b.y-a.y)
  if(sq&&(y<foot.y||y>skull.y))return min
  const x=p.x-a.x-t*dx,z=p.z-a.z-t*dz,d=x*x+z*z
  if(d>=min)return min
  push.set(x,0,z)
  return d
}
function resolve(p,t,delta){
  const box=t.bounds
  if(p.x<box.min.x||p.x>box.max.x||p.z<box.min.z||p.z>box.max.z||
    p.y+head<box.min.y||p.y+base>box.max.y)return false
  foot.set(p.x,p.y+base,p.z)
  skull.set(p.x,p.y+head,p.z)
  let best=radius*radius
  if(foot.y<box.max.y){
    t.closestPointToPoint(foot,closest)
    const d=closest.distanceToSquared(foot)
    if(d<best){best=d;push.subVectors(foot,closest)}
  }
  if(skull.y>box.min.y){
    t.closestPointToPoint(skull,closest)
    const d=closest.distanceToSquared(skull)
    if(d<best){best=d;push.subVectors(skull,closest)}
  }
  best=edge(p,t.a,t.b,best)
  best=edge(p,t.b,t.c,best)
  best=edge(p,t.c,t.a,best)
  if(best>=radius*radius||best<1e-14||push.dot(delta)>=0)return false
  const d=Math.sqrt(best)
  p.addScaledVector(push,(radius+margin-d)/d)
  return true
}

export function airspace({root,subway,nav,train}){
  const nodes=[],pool=[],active=[]
  const worldBox=new T.Box3(),query=new T.Box3(),local=new T.Box3()
  const inv=new T.Matrix4(),xf=new T.Matrix4(),v=new T.Vector3(),normal=new T.Vector3()
  let count=0
  const roots=[root,subway].filter(Boolean)
  for(const branch of roots)branch.traverse(o=>{
    if(!solid(o))return
    const g=o.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    nodes.push({o,box:g.boundingBox,matrix:new T.Matrix4(),bounds:new T.Box3()})
  })
  function collect(g,m){
    local.copy(query).applyMatrix4(inv.copy(m).invert())
    const {bounds,end,p,ids}=blocks(g),a=local.min,b=local.max
    for(let i=0,k=0;i<end;i+=pageSize,k+=6){
      if(bounds[k]>b.x||bounds[k+1]>b.y||bounds[k+2]>b.z||
        bounds[k+3]<a.x||bounds[k+4]<a.y||bounds[k+5]<a.z)continue
      const stop=Math.min(i+pageSize,end)
      for(let j=i;j<stop;j+=3){
        let t=pool[count]
        if(!t){
          t=pool[count]=new T.Triangle()
          t.bounds=new T.Box3()
        }
        t.a.fromBufferAttribute(p,ids?ids[j]:j).applyMatrix4(m)
        t.b.fromBufferAttribute(p,ids?ids[j+1]:j+1).applyMatrix4(m)
        t.c.fromBufferAttribute(p,ids?ids[j+2]:j+2).applyMatrix4(m)
        const box=t.bounds
        box.min.copy(t.a).min(t.b).min(t.c)
        box.max.copy(t.a).max(t.b).max(t.c)
        if(!query.intersectsBox(box)||t.getNormal(normal).lengthSq()<.5)continue
        box.expandByScalar(radius)
        count++
      }
    }
  }
  function nearby(p,q,pad=radius+.01){
    query.min.copy(p).min(q).addScalar(-pad)
    query.max.copy(p).max(q).addScalar(pad)
    query.min.y+=base;query.max.y+=head
    count=0
    for(const {o,box,bounds} of active){
      if(o.isInstancedMesh){
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,xf)
          xf.premultiply(o.matrixWorld)
          if(query.intersectsBox(worldBox.copy(box).applyMatrix4(xf)))collect(o.geometry,xf)
        }
      }else if(query.intersectsBox(bounds)){
        collect(o.geometry,o.matrixWorld)
      }
    }
  }
  const pos=new T.Vector3(),step=new T.Vector3(),start=new T.Vector3(),target=new T.Vector3()
  function refresh(p,length){
    // Render culling, mirrors and LOD must not decide which walls are
    // physical. Update moving doors too, even between two visual frames.
    for(const o of roots)o.updateMatrixWorld()
    active.length=0
    const reach=length+head+radius+.2
    for(const node of nodes){
      const {o,matrix,box,bounds}=node
      if(!o.visible||!o.parent?.visible)continue
      if(o.isInstancedMesh){active.push(node);continue}
      if(bounds.isEmpty()||!matrix.equals(o.matrixWorld)){
        matrix.copy(o.matrixWorld)
        bounds.copy(box).applyMatrix4(matrix)
      }
      if(bounds.distanceToPoint(p)<=reach)active.push(node)
    }
  }
  function move(eye,delta){
    const length=delta.length()
    if(!length)return
    refresh(eye,length)
    pos.copy(eye);pos.y-=EYE
    const n=Math.ceil(length/(radius*.47))
    step.copy(delta).multiplyScalar(1/n)
    // Sliding along a wall can change the direction of travel. Rebuild
    // the small candidate set at least every few tenths of a metre.
    for(let i=0;i<n;i++){
      if(i%6===0){
        const stride=Math.min(6,n-i)
        target.copy(pos).addScaledVector(step,stride)
        nearby(pos,target,radius+step.length()*stride*.65+.015)
      }
      start.copy(pos)
      pos.add(step)
      for(let j=0;j<4;j++){
        let hit=false
        for(let k=0;k<count;k++)if(resolve(pos,pool[k],step))hit=true
        if(!hit)break
      }
      train?.constrainFlight(pos,radius)
      // Ground cutouts are made in the street shader. Follow the same
      // station wells and water edges instead of colliding with a full
      // map-sized rectangle spanning every entrance.
      if(nav.ground(pos.x,pos.z)){
        if(start.y>=-.035&&pos.y<0)pos.y=0
        else if(start.y+EYE<-.08&&pos.y+EYE>-.08)pos.y=-EYE-.08
      }
      if((pos.x>RIVER[0]&&pos.x<RIVER[1]||pos.x>SEAM&&pos.z<(nav.coast?.(pos.x)??-Infinity))&&start.y>=WATER_LEVEL-.1){
        pos.y=Math.max(WATER_LEVEL,pos.y)
      }
      if(Math.hypot((pos.x-POND[0])/POND[2],(pos.z-POND[1])/POND[3])<1&&start.y>-.3)pos.y=Math.max(-.115,pos.y)
      pos.x=clamp(pos.x,BOUNDS[0]+.01,BOUNDS[1]-.01)
      pos.z=clamp(pos.z,BOUNDS[2]+.01,BOUNDS[3]-.01)
    }
    eye.copy(pos);eye.y+=EYE
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
  // A connected floor can still be behind a roof, table or bridge.
  // Never move the visitor through one of these on a landing request.
  function canDescend(eye,y){
    const from=eye.y-EYE
    if(from<y-.275)return false
    if(from-y<.135)return true
    refresh(eye,from-y)
    start.set(eye.x,from,eye.z);target.set(eye.x,y,eye.z)
    nearby(start,target,radius+.03)
    for(const [dx,dz] of [[0,0],[.13,0],[-.13,0],[0,.13],[0,-.13]]){
      ray.origin.set(eye.x+dx,from+base,eye.z+dz)
      // On stairs the walker follows a continuous ramp, the rendered
      // treads are discrete. Compare each foot to its own local step.
      const {x,z}=ray.origin,localFloor=nav.level(x,z,y)
      let limit=y+.135
      for(const f of nav.surfaces.at(x,z)){
        if(!f.riser||x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue
        const h=typeof f.h==='function'?f.h(x,z):f.h
        if(Math.abs(h-localFloor)<.001)limit=h+f.riser+.032
      }
      for(let k=0;k<count;k++){
        const t=pool[k]
        if(ray.intersectTriangle(t.a,t.b,t.c,false,v)&&v.y>limit)return false
      }
    }
    return true
  }
  return {move,canDescend}
}
