import * as T from 'three'
import {EYE} from '../src/world/plan.js'

// All coordinates are metres. A Float32 position at x = 250 has an ulp
// of 15 µm. Allow two of these, not the millimetres used for real decals.
const gap=.000032,minArea=.00035
const point=v=>v.toArray().map(x=>Number(x.toFixed(5))||0)
const inside=()=>true
const tmp=new T.Vector3(),color=new T.Color()
function draws({scene,world,streetAt},stats){
  const list=[],paint=new Map()
  scene.traverseVisible(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.userData.coach)return
    const g=o.geometry,pos=g.attributes.position,index=g.index?.array
    if(!pos)return
    const lo=g.drawRange.start
    // Baked LODs may share a buffer. They are never drawn simultaneously.
    const hi=Math.min(index?.length??pos.count,lo+g.drawRange.count,g.userData.distant?.start??Infinity)
    const multi=Array.isArray(o.material)
    const groups=multi?g.groups:[{start:lo,count:hi-lo}]
    let owner=o,name=''
    while(owner&&owner!==scene){
      if(!name&&owner.name)name=owner.name
      if(owner.parent===world?.root||owner.parent===world?.subway||owner.parent===scene)break
      owner=owner.parent
    }
    const root=owner.parent,branch=(root===world?.subway?'地下':'场景')+' #'+root?.children.indexOf(owner)
    const label=owner.name||name||branch
    for(const group of groups){
      const mat=multi?o.material[group.materialIndex]:o.material
      if(!mat?.visible||mat.transparent||!mat.depthTest||!mat.depthWrite||!mat.colorWrite||mat.userData.leaf)continue
      // Dynamic displacement and alpha masks cannot be reconstructed by
      // the headless drawing canvas. Treat cutouts as uncertain evidence.
      if(mat.isShaderMaterial&&/\bworldTime\b/.test(mat.vertexShader))continue
      const start=Math.max(lo,group.start),end=Math.min(hi,group.start+group.count)
      if(end-start<3)continue
      let keep=inside
      if(o.userData.street&&streetAt)keep=p=>streetAt(p.x,p.z)
      if(mat.isShaderMaterial&&mat.fragmentShader.includes('uniform vec4 shoreWell')){
        const cut=mat.uniforms.shoreWell.value
        keep=p=>p.z>=world.nav.coast(p.x)&&!(p.x>cut.x&&p.x<cut.z&&p.z>cut.y&&p.z<cut.w)
      }
      const ink=mat.map??(mat.isShaderMaterial?mat:null)
      if(ink&&!paint.has(ink))paint.set(ink,paint.size+1)
      const texture=paint.get(ink)||0
      const signature=[mat.type,texture,mat.metalness??0,mat.emissive?.getHex()??0,mat.emissive?.getHex()?mat.emissiveIntensity:0].join('/')
      const count=o.isInstancedMesh?o.count:1
      for(let j=0;j<count;j++){
        let matrix=o.matrixWorld
        if(o.isInstancedMesh){
          matrix=new T.Matrix4()
          o.getMatrixAt(j,matrix)
          matrix.premultiply(o.matrixWorld)
        }
        const tint=mat.color?.clone()??new T.Color()
        if(o.instanceColor)tint.multiply(color.fromBufferAttribute(o.instanceColor,j))
        const flip=(matrix.determinant()<0)!==(mat.side===T.BackSide)
        list.push({pos,index,matrix,start,end,tint,colors:mat.vertexColors&&g.attributes.color,
          flip,double:mat.side===T.DoubleSide,label,branch,signature,keep,texture,
          masked:mat.alphaTest>0,bias:mat.polygonOffset&&(mat.polygonOffsetFactor||mat.polygonOffsetUnits)})
        stats.triangles+=Math.floor((end-start)/3)
      }
    }
  })
  stats.draws=list.length
  return list
}

function read(draw,i,a,b,c){
  const {pos,index,matrix}=draw
  a.fromBufferAttribute(pos,index?index[i]:i).applyMatrix4(matrix)
  b.fromBufferAttribute(pos,index?index[i+1]:i+1).applyMatrix4(matrix)
  c.fromBufferAttribute(pos,index?index[i+2]:i+2).applyMatrix4(matrix)
}
function tint(d,i){
  if(!d.colors)return d.tint.getHex()
  return color.fromBufferAttribute(d.colors,d.index?d.index[i]:i).multiply(d.tint).getHex()
}

// A compact spatial hierarchy handles triangle pairs and camera rays. Keep
// references into existing batches instead of expanding the entire city
// to a second triangle soup. Pages avoid a worst-case allocation up front.
const stride=11,offset=id=>(id&32767)*stride
function indexScene(list,stats){
  const pages=[],a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone()
  let count=0
  for(let j=0;j<list.length;j++){
    const d=list[j]
    for(let i=d.start;i+2<d.end;i+=3){
      read(d,i,a,b,c)
      n.subVectors(b,a).cross(tmp.subVectors(c,a))
      if(n.lengthSq()<4*minArea*minArea)continue
      n.normalize()
      if(d.flip)n.negate()
      if(!(count&32767))pages.push(new Float32Array(32768*stride))
      const page=pages[count>>>15],k=offset(count++)
      page[k]=Math.min(a.x,b.x,c.x);page[k+3]=Math.max(a.x,b.x,c.x)
      page[k+1]=Math.min(a.y,b.y,c.y);page[k+4]=Math.max(a.y,b.y,c.y)
      page[k+2]=Math.min(a.z,b.z,c.z);page[k+5]=Math.max(a.z,b.z,c.z)
      n.toArray(page,k+6)
      page[k+9]=j;page[k+10]=i
    }
  }
  stats.indexedTriangles=count
  const ids=new Uint32Array(count)
  for(let i=0;i<count;i++)ids[i]=i
  function build(start,end){
    const box=new T.Box3()
    const lo=box.min,hi=box.max
    for(let i=start;i<end;i++){
      const id=ids[i],p=pages[id>>>15],k=offset(id)
      lo.min(tmp.fromArray(p,k));hi.max(tmp.fromArray(p,k+3))
    }
    box.expandByScalar(gap)
    const node={start,end,box,left:null,right:null}
    const w=box.getSize(tmp),axis=w.x>=w.z&&w.x>=w.y?0:w.y>=w.z?1:2
    // A ground triangle sharing a leaf with small local props would make
    // those props candidates for every building in the same district.
    if(end-start<=1||end-start<=10&&w.getComponent(axis)<6)return node
    const split=lo.getComponent(axis)+hi.getComponent(axis)
    let mid=start
    for(let i=start;i<end;i++){
      const id=ids[i],p=pages[id>>>15],k=offset(id)+axis
      if(p[k]+p[k+3]<split){
        ids[i]=ids[mid];ids[mid++]=id
      }
    }
    if(mid===start||mid===end)mid=(start+end)>>>1
    node.left=build(start,mid)
    node.right=build(mid,end)
    return node
  }
  return {list,pages,ids,tree:build(0,count)}
}

// Clip in the planes perpendicular to the edges of A, keeping the original
// positions on B. This works for tilted roofs, bevels and arbitrary rotations.
// A crossed pair with a coincident midpoint must not pass the plane test.
function intersection(a,b,normal){
  const edge=new T.Vector3(),inward=edge.clone()
  let poly=b
  for(let i=0;i<3;i++){
    const pivot=a[i]
    inward.crossVectors(normal,edge.subVectors(a[(i+1)%3],pivot))
    const output=[]
    let prev=poly.at(-1),s=inward.dot(tmp.subVectors(prev,pivot))
    for(const v of poly){
      const t=inward.dot(tmp.subVectors(v,pivot))
      if(t*s<0)output.push(prev.clone().lerp(v,s/(s-t)))
      if(t>=0)output.push(v)
      prev=v;s=t
    }
    if(output.length<3)return
    poly=output
  }
  const center=new T.Vector3()
  let area=0,delta=0,perimeter=0
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length]
    delta=Math.max(delta,Math.abs(normal.dot(tmp.subVectors(p,a[0]))))
    if(delta>gap)return
    perimeter+=p.distanceTo(q)
    const triangle=.5*edge.subVectors(p,poly[0]).cross(tmp.subVectors(q,poly[0])).length()
    center.addScaledVector(tmp.copy(p).add(q).add(poly[0]),triangle/3)
    area+=triangle
  }
  // Reject shared edges and sub-millimetre slivers on long aligned walls.
  if(area<minArea||area*2<perimeter*.0008)return
  center.divideScalar(area)
  return {area,delta,center,poly:poly.map(p=>p.clone())}
}
function overlaps({list,pages,ids,tree},stats){
  const hits=[]
  const raw=()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  const a=raw(),b=raw(),normal=new T.Vector3()
  function leaf(A,B){
    for(let i=A.start;i<A.end;i++){
      const id=ids[i],p=pages[id>>>15],k=offset(id),d=list[p[k+9]],ia=p[k+10]
      const x0=p[k]-gap*2,x1=p[k+3]+gap*2,y0=p[k+1]-gap*2,y1=p[k+4]+gap*2,z0=p[k+2]-gap*2,z1=p[k+5]+gap*2
      const ax=Math.abs(p[k+6]),ay=Math.abs(p[k+7]),az=Math.abs(p[k+8])
      const u=ax>=ay&&ax>=az?1:ay>=az?2:0,v=(u+1)%3
      for(let j=A===B?i+1:B.start;j<B.end;j++){
        const jd=ids[j],q=pages[jd>>>15],l=offset(jd)
        if(q[l]>x1||q[l+3]<x0||q[l+1]>y1||q[l+4]<y0||q[l+2]>z1||q[l+5]<z0)continue
        const dot=p[k+6]*q[l+6]+p[k+7]*q[l+7]+p[k+8]*q[l+8]
        if(Math.abs(dot)<.999995)continue
        const e=list[q[l+9]],ib=q[l+10]
        if(d===e&&!d.colors)continue
        if((dot<0&&!d.double&&!e.double)||d.bias!==e.bias)continue
        // A planar patch projects to at least 1/sqrt(3) of its area on
        // the dominant plane. Reject edge contacts before polygon clipping.
        const w=Math.min(p[k+u+3],q[l+u+3])-Math.max(p[k+u],q[l+u])
        const h=Math.min(p[k+v+3],q[l+v+3])-Math.max(p[k+v],q[l+v])
        if(w<=0||h<=0||w*h<minArea*.56)continue
        if(d.signature===e.signature&&tint(d,ia)===tint(e,ib))continue
        read(d,ia,...a);read(e,ib,...b)
        normal.subVectors(a[1],a[0]).cross(tmp.subVectors(a[2],a[0])).normalize()
        const shape=intersection(a,b,normal)
        if(!shape)continue
        const n=normal.clone()
        if(d.flip)n.negate()
        if(dot<0&&d.double)n.negate()
        const describe=(draw,index)=>({name:draw.label,group:draw.branch,texture:draw.texture,
          color:'#'+tint(draw,index).toString(16).padStart(6,'0'),material:draw.signature})
        const first=describe(d,ia),second=describe(e,ib)
        const pair=[first,second].sort((a,b)=>JSON.stringify(a)<JSON.stringify(b)?-1:1)
        hits.push({...shape,n,pair,both:d.double&&e.double,masked:d.masked||e.masked,
          keep:v=>d.keep(v)&&e.keep(v)})
      }
    }
  }
  function visit(a,b){
    if(!a.box.intersectsBox(b.box))return
    if(!a.left&&!b.left)return leaf(a,b)
    if(a===b){
      visit(a.left,a.left);visit(a.right,a.right);visit(a.left,a.right)
    }else if(a.left&&(!b.left||a.end-a.start>=b.end-b.start)){
      visit(a.left,b);visit(a.right,b)
    }else{
      visit(a,b.left);visit(a,b.right)
    }
  }
  visit(tree,tree)
  stats.overlappingPairs=hits.length
  return hits
}

function clusters(hits){
  const groups=new Map()
  for(const hit of hits.sort((a,b)=>b.area-a.area)){
    const key=JSON.stringify(hit.pair)
    if(!groups.has(key))groups.set(key,[])
    const group=groups.get(key),box=new T.Box3().setFromPoints(hit.poly)
    // Triangulations often disagree. Group adjacent fragments only if they
    // describe the same physical plane and paint pair.
    const expanded=box.clone().expandByScalar(.21)
    let cluster=group.find(c=>c.bounds.intersectsBox(expanded)&&c.n.dot(hit.n)>.99999&&
      Math.abs(c.n.dot(tmp.subVectors(c.center,hit.center)))<.00012)
    if(!cluster){
      cluster={n:hit.n,center:hit.center,bounds:box,hits:[],area:0}
      group.push(cluster)
    }
    cluster.hits.push(hit)
    cluster.bounds.union(box)
    cluster.area+=hit.area
  }
  return [...groups.values()].flat().sort((a,b)=>b.area-a.area)
}

// Cast from the actual eye, not from the suspect face. In particular, a
// narrow air gap between the outside of a room and the next building does
// not establish that a player could have seen the contact.
function visibility({tree,list,pages,ids},stats){
  const ray=new T.Ray(),a=new T.Vector3(),b=a.clone(),c=a.clone(),p=a.clone()
  let distance
  function blocked(node){
    if(!ray.intersectBox(node.box,p)||(!node.box.containsPoint(ray.origin)&&p.distanceToSquared(ray.origin)>distance*distance))return false
    if(node.left)return blocked(node.left)||blocked(node.right)
    for(let i=node.start;i<node.end;i++){
      const id=ids[i],data=pages[id>>>15],k=offset(id),d=list[data[k+9]]
      if(d.masked)continue
      if(!d.double&&ray.direction.dot(tmp.fromArray(data,k+6))>=0)continue
      read(d,data[k+10],a,b,c)
      if(!ray.intersectTriangle(a,b,c,false,p))continue
      const t=p.distanceToSquared(ray.origin)
      if(t>distance*distance||t<.039*.039||!d.keep(p))continue
      return true
    }
    return false
  }
  return (eye,target,n)=>{
    stats.rays++
    ray.origin.copy(eye)
    ray.direction.subVectors(target,eye)
    distance=ray.direction.length()
    ray.direction.normalize()
    distance-=gap*1.2/Math.abs(n.dot(ray.direction))
    return !blocked(tree)
  }
}

function *eyes(p,n,nav){
  // Pure geometry fixtures with no navigation can still test occlusion.
  if(!nav?.surfaces?.at){
    yield p.clone().addScaledVector(n,1.5)
    return
  }
  const base=Math.atan2(n.x,n.z)
  for(const radius of [1.65,.65,3.3,5.8,9.4,15.2]){
    for(let i=0;i<16;i++){
      const angle=base+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8
      const x=p.x+radius*Math.sin(angle),z=p.z+radius*Math.cos(angle)
      const floors=[]
      if(nav.ground(x,z))floors.push(0)
      for(const f of nav.surfaces.at(x,z)){
        if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue
        const y=typeof f.h==='function'?f.h(x,z):f.h
        if(Number.isFinite(y)&&!floors.includes(y))floors.push(y)
      }
      for(const y of floors){
        const eye=new T.Vector3(x,y+EYE,z)
        tmp.subVectors(eye,p)
        if(n.dot(tmp)<.105*tmp.length()||Math.abs(tmp.y)>radius*2.5+.42)continue
        if(!nav.canFit(x,z,y,nav.radius,false))continue
        yield eye
      }
    }
  }
}
function *samples(hit){
  yield hit.center
  if(hit.area>.002){
    for(const v of hit.poly)yield v.clone().lerp(hit.center,.21)
  }
}

// A person can now look down on the roofs. Require a clear descent from
// open sky for the visitor's full height and shoulder span, not just an eye
// inside a sealed room. Geometry hidden under the roof stays out of scope.
function *airEyes(p,n,nav){
  if(!nav?.bounds||p.y<-.1)return
  const [west,east,north,south]=nav.bounds
  const base=Math.atan2(n.x,n.z)
  for(const r of [1.9,4.2,9.6]){
    for(const da of [0,1,-1,2,-2,3]){
      const x=p.x+r*Math.sin(base+da),z=p.z+r*Math.cos(base+da)
      if(x<=west+.2||x>=east-.2||z<=north+.2||z>=south-.2)continue
      const y=Math.max(EYE+.22,p.y+(n.y<-.35?-.91:r*.73+.96))
      const eye=new T.Vector3(x,y,z)
      if(y>=63||n.dot(tmp.subVectors(eye,p))<.115*tmp.length())continue
      yield eye
    }
  }
}
const overhead=new T.Vector3(0,1,0)
const shoulders=[[0,0],[.17,0],[-.17,0],[0,.17],[0,-.17]]
function openAbove(eye,clear){
  const a=new T.Vector3(),b=new T.Vector3()
  for(const [dx,dz] of shoulders){
    a.set(eye.x+dx,64,eye.z+dz)
    b.set(a.x,eye.y-EYE,a.z)
    if(!clear(a,b,overhead))return false
  }
  return true
}
function confirm(cluster,nav,clear,flying=false){
  const {hits}=cluster
  // Test the largest overlap first, then spread probes across longer runs.
  const limit=Math.min(5,hits.length)
  for(let i=0;i<limit;i++){
    const h=hits[Math.round(i*(hits.length-1)/Math.max(1,limit-1))]
    for(const n of h.both?[h.n,h.n.clone().negate()]:[h.n]){
      for(const p of samples(h)){
        if(!h.keep(p))continue
        for(const eye of (flying?airEyes:eyes)(p,n,nav)){
          if(!clear(eye,p,n)||flying&&!openAbove(eye,clear))continue
          const severity=!h.masked&&cluster.area>=.004?'error':'warning'
          const mm=+(h.delta*1000).toFixed(5)
          const area=+cluster.area.toFixed(6)
          const names=[...new Set(h.pair.map(m=>m.name))].join('、')
          return {kind:'surface',severity,position:point(p),normal:point(n),eye:point(eye),flying,
            message:'「'+names+'」存在视线可达的异色或异材质重面，候选面积 '+area+' 平方米'+(h.masked?'，需核对贴图透明区':'')+'。',
            area,areaAtSample:+h.area.toFixed(6),maxGapMmAtSample:mm,pairs:hits.length,materials:h.pair,
            bounds:[point(cluster.bounds.min),point(cluster.bounds.max)],alphaTest:h.masked}
        }
      }
    }
  }
}

export function auditSurfaces(input){
  const stats={triangles:0,rays:0,minOverlapM2:minArea,maxSeparationMm:gap*1000}
  const index=indexScene(draws(input,stats),stats)
  const groups=clusters(overlaps(index,stats))
  stats.clusters=groups.length
  stats.flightChecks=!!input.flightViews
  stats.airborne=0
  const clear=visibility(index,stats),findings=[],nav=input.world?.nav
  // Navigation.canFit queries the current floor and writes lastKind. Leave
  // the navigation object unchanged for subsequent checks and retries.
  const hadKind=nav&&Object.hasOwn(nav,'lastKind'),lastKind=nav?.lastKind
  try{
    for(const c of groups){
      const finding=confirm(c,nav,clear)||(input.flightViews&&confirm(c,nav,clear,true))
      if(finding?.flying)stats.airborne++
      if(finding)findings.push(finding)
    }
  }finally{
    if(hadKind)nav.lastKind=lastKind
    else if(nav)delete nav.lastKind
  }
  stats.visibleClusters=findings.length
  return {stats,findings}
}
