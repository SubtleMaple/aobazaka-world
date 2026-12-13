import * as T from 'three'

// Keep each closed piece separate, before material batching. This lets the slicer
// fill a seat, a wall or a wheel without ever plugging the entire passenger aisle.
export function captureSolids(car) {
  car.updateWorldMatrix(true,true)
  const inverse=car.matrixWorld.clone().invert()
  const parts=[]
  car.traverse(obj=>{
    if(!obj.isMesh || obj.material.transparent || obj.material.alphaTest>0)return
    const src=obj.geometry
    // The two rolled roof skins are open sweeps. Their cavity has its own section.
    if(!['BoxGeometry','RoundedBoxGeometry','CylinderGeometry','ExtrudeGeometry'].includes(src.type))return
    const g=src.index?src.toNonIndexed():src.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld))
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    const col=obj.material.color
    const tint=col.clone().multiplyScalar(.60).addScalar(.109)
    if(obj.material.emissiveIntensity && obj.material.emissive?.getHex())tint.copy(col)
    parts.push({start:min.x,end:max.x,pos:g.attributes.position.array,tint})
    g.dispose()
  })
  return parts
}

function roofSection(){
  const s=new T.Shape()
  for(let i=0;i<=72;i++){
    const theta=(i/72-.5)*Math.PI
    const z=1.491*Math.sin(theta),y=3.33+.408*Math.cos(theta)
    if(i===0)s.moveTo(z,y)
    else s.lineTo(z,y)
  }
  for(const [z,y] of [[1.491,3.13],[1.42,3.105],[1.36,3.185],[1.08,3.236],[.86,3.345],[-.86,3.345],[-1.08,3.236],[-1.36,3.185],[-1.42,3.105],[-1.491,3.13]])s.lineTo(z,y)
  s.closePath()
  // Open the longitudinal duct cavities without changing the exterior crown.
  const slots=[]
  for(const side of [-1,1]){
    for(const [a,b,y1,y2,y3,y4] of [
      [.029,.534,3.45,3.45,3.641,3.664],
      [.573,.823,3.45,3.45,3.579,3.626],
      [.874,1.26,3.371,3.304,3.464,3.593]
    ]){
      const loop=[[a,y1],[b,y2],[b,y3],[a,y4]].map(([z,y])=>new T.Vector2(z*side,y))
      s.holes.push(new T.Path(loop))
      slots.push(new T.Shape(loop))
    }
  }
  const geo=new T.ShapeGeometry(s)
  const vertices=geo.toNonIndexed().attributes.position
  geo.dispose()
  const ducts=new T.ShapeGeometry(slots)
  const inner=ducts.toNonIndexed().attributes.position
  ducts.dispose()
  return {vertices,inner}
}
const roof=roofSection()
const roofColor=new T.Color('#949ba0')
const ductColor=new T.Color('#353d44')

// Intersect the solid with x = k. Between consecutive vertex heights the cut
// edges are linear, so each even/odd pair is exactly one filled trapezoid.
// This also handles the separated bands above and below punched door windows.
function section(part,k,emit) {
  const edges=[],levels=[],p=part.pos
  let startY,startZ
  for(let i=0;i<p.length;i+=9){
    const a=p[i]<k,b=p[i+3]<k,c=p[i+6]<k
    if(a===b && b===c)continue
    let first=true
    for(let j=0;j<9;j+=3){
      const v=i+j,u=i+(j+3)%9
      if((p[v]<k)===(p[u]<k))continue
      const t=(k-p[v])/(p[u]-p[v])
      const y=p[v+1]+(p[u+1]-p[v+1])*t
      const z=p[v+2]+(p[u+2]-p[v+2])*t
      if(first){startY=y;startZ=z;first=false}
      else if(Math.abs(y-startY)>1e-7){
        const y0=Math.min(y,startY),y1=Math.max(y,startY)
        const z0=y<startY?z:startZ
        edges.push({y0,y1,z0,m:(z-startZ)/(y-startY)})
        levels.push(y0,y1)
      }
    }
  }
  levels.sort((a,b)=>a-b)
  const row=[]
  for(let i=1;i<levels.length;i++){
    const lo=levels[i-1],hi=levels[i]
    if(hi-lo<1e-7)continue
    row.length=0
    const yMid=(lo+hi)/2
    for(const e of edges){
      if(yMid<e.y0||yMid>e.y1)continue
      e.left=e.z0+(lo-e.y0)*e.m
      e.right=e.z0+(hi-e.y0)*e.m
      row.push(e)
    }
    row.sort((a,b)=>(a.left+a.right)-(b.left+b.right))
    for(let e=0;e+1<row.length;e+=2){
      const a=row[e],b=row[e+1]
      if(b.left-a.left+b.right-a.right<1e-7)continue
      emit(lo,a.left,part.tint);emit(hi,a.right,part.tint);emit(lo,b.left,part.tint)
      emit(lo,b.left,part.tint);emit(hi,a.right,part.tint);emit(hi,b.right,part.tint)
    }
  }
}

export function makeCutFace(parent,limit,z) {
  const geometry=new T.BufferGeometry()
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthFunc:T.LessDepth})
  const face=new T.Mesh(geometry,mat)
  face.position.set(limit,0,z)
  face.frustumCulled=false
  face.name='Exposed carriage section'
  face.visible=false
  parent.add(face)
  let n=0,pos,colors
  function buffers(size) {
    const make=()=>new T.BufferAttribute(new Float32Array(size*3),3).setUsage(T.DynamicDrawUsage)
    const p=make(),c=make()
    if(pos){
      p.array.set(pos.array);c.array.set(colors.array)
      geometry.dispose()
    }
    pos=p;colors=c
    geometry.setAttribute('position',pos)
    geometry.setAttribute('color',colors)
    const normals=new T.BufferAttribute(new Float32Array(size*3),3)
    for(let i=0;i<size;i++)normals.setX(i,1)
    geometry.setAttribute('normal',normals)
  }
  buffers(16384)
  function emit(y,z,color){
    if(n===pos.count)buffers(n*2)
    pos.setXYZ(n,0,y,z)
    colors.setXYZ(n,color.r,color.g,color.b)
    n++
  }
  return (pieces,k)=>{
    face.visible=!!pieces
    if(!pieces)return
    n=0
    if(Math.abs(k)<8.716){
      for(let i=0;i<roof.vertices.count;i++)emit(roof.vertices.getY(i),roof.vertices.getX(i),roofColor)
      for(let i=0;i<roof.inner.count;i++)emit(roof.inner.getY(i),roof.inner.getX(i),ductColor)
    }
    for(const part of pieces)if(k>part.start&&k<part.end)section(part,k,emit)
    geometry.setDrawRange(0,n)
    for(const attr of [pos,colors]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,n*3)
      attr.needsUpdate=true
    }
    face.visible=n>0
  }
}
