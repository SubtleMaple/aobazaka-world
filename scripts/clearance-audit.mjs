import * as T from 'three'
import {EYE,HOME} from '../src/world/plan.js'
import {places} from '../src/player/places.js'

// The player collision cylinder is 1.67 m tall. Start at shoulder height so
// the underside of a seat or table isn't mistaken for a low ceiling.
const spacing=.14,shoulder=EYE-.34,head=1.67,warning=1.9
const rounded=v=>Math.round(v*1000)/1000
const destinations=[[HOME[0],HOME[1],0],...places.flatMap(p=>p.points.map(([,point])=>point))]

// A surface returned by level() is not necessarily reachable. For example,
// a stair can have a second, sealed-off ground plane inside its solid base.
// Flood from the spawn and map destinations with sliding doors parked open.
function routes(nav,grid,starts){
  const {x0,z0,width,depth,first,next,feet,stats}=grid
  const seen=new Uint8Array(stats.standing+1)
  const cells=new Uint32Array(stats.standing),slots=new Uint32Array(stats.standing)
  let n=0
  function visit(x,z,h){
    if(x<0||x>=width||z<0||z>=depth)return
    const cell=x+z*width
    for(let i=first[cell];i;i=next[i]){
      if(seen[i]||Math.abs(feet[i]-h)>.28)continue
      if((next[first[cell]]||feet[i]!==h)&&
          Math.abs(nav.level(x0+spacing*x,z0+spacing*z,h)-feet[i])>.001)continue
      seen[i]=1
      cells[n]=cell
      slots[n++]=i
    }
  }
  for(const [x,z,y] of starts){
    visit(Math.round((x-x0)/spacing),Math.round((z-z0)/spacing),y)
  }
  if(!n)return null // Isolated fixtures can be outside the town.
  for(let i=0;i<n;i++){
    const x=cells[i]%width,z=Math.floor(cells[i]/width),h=feet[slots[i]]
    visit(x+1,z,h);visit(x-1,z,h);visit(x,z+1,h);visit(x,z-1,h)
  }
  stats.reachable=n
  return seen
}

export function auditClearance({scene,world,starts=destinations}){
  const {nav}=world,lastKind=nav.lastKind
  try{return scan(scene,nav,starts)}
  finally{nav.lastKind=lastKind}
}

function scan(scene,nav,starts){
  const [west,east,north,south]=nav.bounds
  const width=Math.ceil((east-west)/spacing),depth=Math.ceil((south-north)/spacing)
  const x0=west+spacing/2,z0=north+spacing/2
  const stats={spacing,shoulder,head,warning,columns:width*depth,standing:0,multilevel:0,
    maxLayers:0,meshes:0,triangles:0,candidateSamples:0,fineRays:0}

  // Each grid column holds a linked list of valid feet heights. The ground,
  // station, ramps and separate turns of a spiral can all share one column.
  const first=new Uint32Array(width*depth)
  const capacity=1+first.length+nav.floors.reduce((n,f)=>n+
    (1+Math.ceil(f.w/spacing))*(1+Math.ceil(f.d/spacing)),0)
  const next=new Uint32Array(capacity),feet=new Float32Array(capacity)
  const clearance=new Float32Array(capacity).fill(warning),owner=new Uint32Array(capacity)
  function sample(cell,x,z,h){
    if(!Number.isFinite(h))return
    const y=nav.level(x,z,h)
    if(!Number.isFinite(y))return
    let layers=1
    for(let i=first[cell];i;i=next[i]){
      if(Math.abs(feet[i]-y)<.001)return
      layers++
    }
    if(!nav.canFit(x,z,y,nav.radius,false))return
    const i=++stats.standing
    if(layers===2)stats.multilevel++
    stats.maxLayers=Math.max(stats.maxLayers,layers)
    feet[i]=y
    next[i]=first[cell]
    first[cell]=i
  }
  for(let row=0;row<depth;row++)for(let col=0;col<width;col++){
    const x=x0+col*spacing,z=z0+row*spacing,cell=row*width+col
    sample(cell,x,z,0)
    for(const f of nav.surfaces.at(x,z)){
      if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue
      sample(cell,x,z,typeof f.h==='function'?f.h(x,z):f.h)
    }
  }
  const reachable=routes(nav,{x0,z0,width,depth,first,next,feet,stats},starts)

  // Project downward-facing triangles onto the lattice. Barycentric y at
  // a grid point is the exact intersection of its upward ray with this face.
  const faces=new Map(),meshes=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  function project(id,side){
    const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z
    const det=bx*cz-bz*cx
    if(Math.abs(det)<1e-10||side*det<0)return
    // A steep flank of a pole, rock or planter is not an overhead span.
    const by=b.y-a.y,cy=c.y-a.y
    if((by*cz-bz*cy)**2+(bx*cy-by*cx)**2>det*det)return
    const left=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-x0)/spacing))
    const right=Math.min(width-1,Math.floor((Math.max(a.x,b.x,c.x)-x0)/spacing))
    if(left>right)return
    const top=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-z0)/spacing))
    const bottom=Math.min(depth-1,Math.floor((Math.max(a.z,b.z,c.z)-z0)/spacing))
    for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
      const start=first[row*width+col]
      if(!start)continue
      const x=x0+col*spacing-a.x,z=z0+row*spacing-a.z
      const u=(x*cz-z*cx)/det,v=(z*bx-x*bz)/det
      if(u<0||v<0||u+v>1)continue
      const y=a.y+u*(b.y-a.y)+v*(c.y-a.y)
      for(let i=start;i;i=next[i]){
        if(reachable&&!reachable[i])continue
        const h=y-feet[i]
        if(h<shoulder||h>=clearance[i])continue
        // Routes pass through open doors, but the scene contains the closed
        // leaves. Don't diagnose a standing position inside a moving leaf.
        if(!nav.canFit(x+a.x,z+a.z,feet[i]))continue
        clearance[i]=h
        owner[i]=id
        faces.set(i,{dx:(by*cz-bz*cy)/det,dz:(bx*cy-by*cx)/det})
      }
    }
  }
  scene.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.userData.coach||o.userData.street)return
    const m=o.material
    // Alpha-cut sprays, their solid tree proxies and sky/water programs are
    // not physical soffits. The wet tile shader still draws solid paving.
    if(m.transparent||m.alphaTest>.01||!m.visible||m.isShaderMaterial&&!m.userData.paver)return
    if(m.userData.leaf||o.name&&o.parent?.children.some(a=>a.name===o.name&&a.material?.userData?.leaf))return
    // Double-sided terrain still has an upward winding. Its visible back
    // face is not a ceiling. Use the authored normals for these meshes.
    const side=(m.side===T.BackSide?-1:1)*Math.sign(o.matrixWorld.determinant())
    let named=o
    while(named&&!named.name)named=named.parent
    const id=++stats.meshes
    meshes[id]={object:o,label:named?.name||'未命名构件'}
    const {attributes:{position},index,drawRange}=o.geometry
    // drawRange excludes the lower-detail copy appended to baked indices.
    const end=Math.min(index?.count??position.count,drawRange.start+drawRange.count)
    const vertex=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld)
    for(let i=drawRange.start;i+2<end;i+=3){
      vertex(a,i);vertex(b,i+1);vertex(c,i+2)
      project(id,side)
      stats.triangles++
    }
  })
  // A small lamp can fit in a single grid cell. Verify that its underside
  // really spans the head, excluding grazing hits at the edge of a railing.
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,.05)
  const offsets=[[-.045,0],[.045,0],[0,-.045],[0,.045]]
  function smallFixture(x,z,j,dx,dz){
    if(clearance[j]>=head||Math.hypot(dx,dz)>.15)return false
    for(const [u,v] of offsets){
      const px=x0+x*spacing+u,pz=z0+z*spacing+v
      if(!nav.canFit(px,pz,feet[j]))return false
      ray.ray.origin.set(px,feet[j]+clearance[j]+dx*u+dz*v-.025,pz)
      stats.fineRays++
      if(!ray.intersectObject(meshes[owner[j]].object,false).length)return false
    }
    return true
  }

  // Combine nearby hits on the same walking level. Report a real standing
  // position at the lowest clearance, rather than a possibly blocked centroid.
  const findings=[],seen=new Uint8Array(stats.standing+1)
  for(let cell=0;cell<first.length;cell++)for(let i=first[cell];i;i=next[i]){
    if(!owner[i]||seen[i])continue
    const queue=[[cell,i]]
    seen[i]=1
    let worst=0,at=cell
    for(const [p,j] of queue){
      const x=p%width,z=Math.floor(p/width)
      const {dx,dz}=faces.get(j)
      let span=0
      for(let v=Math.max(z-6,0);v<=Math.min(z+6,depth-1);v++){
        for(let u=Math.max(x-6,0);u<=Math.min(x+6,width-1);u++){
          const q=v*width+u
          for(let k=first[q];k;k=next[k]){
            if(!owner[k]||Math.abs(feet[k]-feet[j])>.31)continue
            // Require a coherent underside spanning three samples within
            // a head-sized neighbourhood, allowing for curved light shades.
            if(owner[k]===owner[j]&&Math.abs(u-x)<=1&&Math.abs(v-z)<=1){
              const f=faces.get(k),rise=spacing*((u-x)*dx+(v-z)*dz)
              const actual=feet[k]+clearance[k]-feet[j]-clearance[j]
              if(Math.abs(rise-actual)<.02&&Math.hypot(f.dx-dx,f.dz-dz)<.25)span++
            }
            if(seen[k])continue
            // A row of identical hanging lamps is one situation to inspect.
            if((u-x)**2+(v-z)**2>9&&(owner[k]!==owner[j]||Math.abs(clearance[k]-clearance[j])>.03))continue
            seen[k]=1
            queue.push([q,k])
          }
        }
      }
      if(clearance[j]<clearance[worst]&&(span>=3||smallFixture(x,z,j,dx,dz))){worst=j;at=p}
    }
    stats.candidateSamples+=queue.length
    if(!worst)continue
    const h=rounded(clearance[worst]),object=meshes[owner[worst]].label
    const position=[x0+at%width*spacing,feet[worst],z0+Math.floor(at/width)*spacing].map(rounded)
    const severity=h<head?'error':'warning'
    findings.push({kind:'clearance',severity,position,object,clearance:h,samples:queue.length,
      message:`「${object}」下方净高 ${h} 米，${h<head?'低于角色身高':'头顶余量较小'}。`})
  }
  findings.sort((a,b)=>a.clearance-b.clearance||b.samples-a.samples)
  return {stats,findings}
}
