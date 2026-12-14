import * as T from 'three'

// Contact is evaluated against the actual upward triangles, not the navigation
// boxes. The latter intentionally include barriers, ramps and invisible limits.
// All dimensions in this file are metres.
const JOIN=.006, TOLERANCE=.018, CELL=2
const rounded=n=>Math.round(n*10000)/10000
const location=p=>[p.x,p.y,p.z].map(rounded)
const solid=o=>o.isMesh&&!o.isInstancedMesh&&!o.userData.skipSight&&o.material?.visible!==false&&
  !o.material?.userData?.leaf&&!o.material?.userData?.decal&&
  !(o.material?.transparent&&o.material.opacity<.1)
const bounds=new T.Box3(),v=new T.Vector3()

// Store numbers only. Retaining authored meshes here would defeat batching
// and keep all of the source geometry and materials alive during the audit.
function part(o,name){
  if(!solid(o)||o.userData.street||o.material?.isShaderMaterial)return
  const type=o.geometry.type
  if(type==='PlaneGeometry'||type==='BufferGeometry')return
  // A seat and its legs can be parent and children. Do not include the
  // children's vertices when measuring the seat itself.
  const vertices=o.geometry.attributes.position
  if(!vertices?.count)return
  bounds.makeEmpty()
  for(let i=0;i<vertices.count;i++)bounds.expandByPoint(v.fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld))
  const {min:a,max:b}=bounds,w=b.x-a.x,h=b.y-a.y,d=b.z-a.z
  if(Math.min(w,h,d)<.004||!Number.isFinite(w+h+d))return
  const m=o.matrixWorld.elements
  const upright=Math.abs(m[5])>.94*Math.hypot(m[4],m[5],m[6])
  const flat=upright&&/^(Box|RoundedBox|Cylinder|Lathe)Geometry$/.test(type)
  let x=(a.x+b.x)/2,z=(a.z+b.z)/2
  // The middle of a tilted leg is not its foot. Average the low vertices of
  // the end cap, including the high edge of a slightly slanted cut.
  if(flat&&Math.abs(m[1])+Math.abs(m[9])>.0001&&h>.08&&Math.max(w,d)<.32){
    const p=o.geometry.attributes.position
    let n=0,sx=0,sz=0
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
      if(v.y<a.y+.012){sx+=v.x;sz+=v.z;n++}
    }
    if(n){x=sx/n;z=sz/n}
  }
  return {left:a.x,right:b.x,front:a.z,back:b.z,x,z,y:a.y,top:b.y,flat,
    light:!!o.material?.emissive?.getHex(),name,furniture:false}
}
const width=p=>p.right-p.left,depth=p=>p.back-p.front,height=p=>p.top-p.y
const short=p=>Math.min(width(p),depth(p)),long=p=>Math.max(width(p),depth(p))
const close=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.072

// A supported seat can still have two legs hanging over a ledge. Find leg
// assemblies independently of the connected-component pass below.
function furniture(parts,start){
  if(parts.length-start<4||parts.length-start>128)return
  const a=parts.slice(start)
  if(a.some(p=>p.furniture||long(p)>4.2||height(p)>2.35))return
  const bottom=Math.min(...a.map(p=>p.y)),feet=[]
  for(const p of a){
    if(!p.flat||p.y>bottom+.115||height(p)<.127||height(p)>1.28||
       long(p)>.266||short(p)<.018||height(p)<long(p)*1.24)continue
    let foot=p
    for(const pad of a)if(pad.flat&&pad.y<foot.y&&pad.top>=p.y-JOIN&&
      long(pad)<.279&&short(pad)>.018&&close(p,pad))foot=pad
    if(!feet.some(f=>close(f,foot)))feet.push(foot)
  }
  if(feet.length<3||feet.length>8)return
  const [origin,...rest]=feet
  if(!rest.some(p=>rest.some(q=>Math.abs((p.x-origin.x)*(q.z-origin.z)-
    (p.z-origin.z)*(q.x-origin.x))>.033)))return
  // A chair seat may be made from several narrow slats.
  if(!a.some(p=>p.flat&&long(p)>.275&&long(p)<3.64&&short(p)>.08&&
    height(p)<.235&&p.y-bottom>.165&&p.y-bottom<1.36))return
  for(const p of a)p.furniture=true
  return feet
}

// A broad base, central shaft and seat or tabletop can be siblings in one
// large room group, so search them by footprint rather than by group name.
function pedestals(parts,items){
  const shafts=parts.filter(p=>!p.furniture&&p.flat&&long(p)<.184&&height(p)>.174&&height(p)<1.14)
  const tops=parts.filter(p=>!p.furniture&&p.flat&&short(p)>.166&&long(p)<2.5&&height(p)<.174)
  const bins=new Map(),cell=p=>Math.floor(p.x*4)+65536*Math.floor(p.z*4)
  for(const p of tops){
    const k=cell(p)
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(p)
  }
  for(const post of shafts){
    const near=[],k=cell(post)
    for(const dx of [-1,0,1])for(const dz of [-65536,0,65536]){
      const list=bins.get(k+dx+dz)
      if(list)for(const p of list)if(!p.furniture&&close(post,p))near.push(p)
    }
    const pad=near.find(p=>p.y<=post.y+.006&&p.top>=post.y-JOIN&&
      p.top<post.top-.12&&long(p)<.76&&short(p)>long(post)*1.32)
    if(!pad||!near.some(p=>Math.abs(p.y-post.top)<.091&&p.top>post.top-.022&&
      p.y>pad.top+.137&&short(p)>long(post)*1.4))continue
    pad.furniture=true
    items.push({feet:[pad],size:3,name:post.name,multi:true})
  }
}
// A conservative contact graph suppresses brackets, wall-mounted fixtures,
// trim and supported props. Overlap alone never signals a floating object.
function islands(parts){
  const sorted=parts.slice().sort((a,b)=>a.left-b.left)
  const parent=Int32Array.from(sorted,(_,i)=>i)
  function find(i){
    while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
    return i
  }
  for(let i=0;i<sorted.length;i++){
    const p=sorted[i]
    for(let j=i+1;j<sorted.length;j++){
      const q=sorted[j]
      if(q.left>p.right+JOIN)break
      if(q.y>p.top+JOIN||q.top<p.y-JOIN||q.front>p.back+JOIN||q.back<p.front-JOIN)continue
      const a=find(i),b=find(j)
      if(a!==b)parent[b]=a
    }
  }
  const groups=new Map()
  for(let i=0;i<sorted.length;i++){
    const root=find(i)
    if(!groups.has(root))groups.set(root,[])
    groups.get(root).push(sorted[i])
  }
  return groups
}

function base(group){
  if(group.length>220||group.some(p=>p.furniture||p.light))return
  const foot=group.reduce((p,q)=>p.y<q.y?p:q)
  const h=Math.max(...group.map(p=>p.top))-foot.y
  if(h<.088||h>3.6)return
  // A narrow stem running into a support above is a likely hanger.
  if(group.some(p=>short(p)<.037&&height(p)>.3*h&&p.y>foot.y+.04&&p.top>foot.y+.8*h))return
  const pads=group.filter(p=>p.flat&&p.y<foot.y+.011&&short(p)>.037&&long(p)<3.65)
  if(!pads.length||pads.length>12)return
  if(group.length===1&&(short(foot)<.127||long(foot)>2.9))return
  if(!pads.some(p=>short(p)>.093&&long(p)>.116)&&pads.length<3)return
  return pads
}

// Invert the usual ray loop. Index only the few bottom contact samples and
// stream the final triangle buffers once, without duplicating the world.
function probe(scene,world,streetAt,points){
  const bins=new Map(),key=(x,z)=>x+65536*z
  for(const p of points){
    const k=key(Math.floor(p.x*CELL),Math.floor(p.z*CELL))
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push(p)
  }
  let triangles=0
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),mat=new T.Matrix4()
  const active=(x0,x1,z0,z1)=>{
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)if(bins.has(key(x,z)))return true
    return false
  }
  function visit(o,m){
    const g=o.geometry,pos=g.attributes.position,indices=g.index?.array
    if(!pos)return
    if(!g.boundingBox)g.computeBoundingBox()
    bounds.copy(g.boundingBox).applyMatrix4(m)
    const {min,max}=bounds
    if(!active(Math.floor(min.x*CELL),Math.floor(max.x*CELL),Math.floor(min.z*CELL),Math.floor(max.z*CELL)))return
    const start=g.drawRange.start,end=Math.min(start+g.drawRange.count,
      g.userData.distant?.start??Infinity,indices?.length??pos.count)
    const orientation=Math.sign(m.determinant())
    const side=o.material?.side===T.DoubleSide?0:
      (o.material?.side===T.BackSide?-1:1)*orientation
    const cut=o.material?.uniforms?.shoreWell?.value
    const mask=o.userData.street?streetAt:
      cut&&o.material.fragmentShader.includes('uniform vec4 shoreWell')?
      (x,z)=>z>=world.nav.coast(x)&&!(x>cut.x&&x<cut.z&&z>cut.y&&z<cut.w):null
    for(let i=start;i+2<end;i+=3){
      a.fromBufferAttribute(pos,indices?indices[i]:i).applyMatrix4(m)
      b.fromBufferAttribute(pos,indices?indices[i+1]:i+1).applyMatrix4(m)
      c.fromBufferAttribute(pos,indices?indices[i+2]:i+2).applyMatrix4(m)
      const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z
      const area=bz*cx-bx*cz
      if(Math.abs(area)<1e-9||side*area<0)continue
      triangles++
      const x0=Math.floor(Math.min(a.x,b.x,c.x)*CELL),x1=Math.floor(Math.max(a.x,b.x,c.x)*CELL)
      const z0=Math.floor(Math.min(a.z,b.z,c.z)*CELL),z1=Math.floor(Math.max(a.z,b.z,c.z)*CELL)
      const bottom=Math.min(a.y,b.y,c.y)
      for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
        const bin=bins.get(key(x,z))
        if(!bin)continue
        for(const p of bin){
          if(bottom>p.limit)continue
          const dx=p.x-a.x,dz=p.z-a.z,u=(dz*cx-dx*cz)/area,v=(bz*dx-bx*dz)/area
          if(u< -1e-6||v< -1e-6||u+v>1.000001)continue
          const y=a.y+u*(b.y-a.y)+v*(c.y-a.y)
          if(y>p.limit||y<=p.surface||mask&&!mask(p.x,p.z))continue
          // Two-sided solids must not count their own downward-facing
          // undersides. Keep two-sided planes and lower terrain surfaces.
          if(!side&&area*orientation<0&&max.y-min.y>.001&&Math.abs(y-p.base)<.0001)continue
          p.surface=y
        }
      }
    }
  }
  if(points.length)scene.traverseVisible(o=>{
    if(!o.isMesh||o.material?.userData?.leaf||o.material?.userData?.decal||o.userData.skipSight)return
    if(o.material?.visible===false||o.material?.transparent||
       o.material?.isShaderMaterial&&/\bworldTime\b/.test(o.material.vertexShader))return
    if(o.isInstancedMesh){
      for(let i=0;i<o.count;i++){o.getMatrixAt(i,mat);visit(o,mat.premultiply(o.matrixWorld))}
    }else visit(o,o.matrixWorld)
  })
  return triangles
}

export function createSupportAudit(){
  const parts=[],items=[],visited=new WeakSet()
  function capture(o,parentName=''){
    if(visited.has(o)||!o.visible)return
    const start=parts.length,name=o.name||parentName
    if(o.isMesh){
      const p=part(o,name)
      if(p)parts.push(p)
    }
    for(const child of o.children)capture(child,name)
    if(o.isGroup){
      const feet=furniture(parts,start)
      if(feet)items.push({feet,name,size:parts.length-start,multi:true})
    }
  }
  function onGroup(group){
    // Detached templates have not been placed in the scene yet.
    if(!group.parent)return
    let name=''
    for(let p=group.parent;p&&!name;p=p.parent)name=p.name
    capture(group,name)
    visited.add(group)
  }
  function scan({scene,world,streetAt}){
    capture(scene)
    pedestals(parts,items)
    const groups=islands(parts)
    for(const group of groups.values()){
      const feet=base(group)
      if(feet)items.push({feet,name:feet[0].name,size:group.length,multi:false})
    }
    const points=[]
    for(const item of items){
      item.samples=item.feet.map(p=>{
        // All five points stay inside the centre of a circular or rectangular pad.
        const r=Math.min(short(p)*.24,.065)
        // Allow a shallow embed into paving without hitting the top of
        // the object being tested. This also covers sloping terrain.
        const limit=p.y+Math.min(height(p)*.8,.083)
        const samples=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([x,z])=>({x:p.x+x,z:p.z+z,base:p.y,limit,surface:-Infinity}))
        points.push(...samples)
        return samples
      })
    }
    const triangles=probe(scene,world,streetAt,points)
    const findings=[]
    for(const {feet,name,size,multi,samples} of items){
      const gaps=feet.map((p,i)=>p.y-Math.max(...samples[i].map(q=>q.surface)))
      const missing=feet.filter((_,i)=>gaps[i]>TOLERANCE)
      if(!missing.length||!multi&&missing.length<feet.length)continue
      const gap=Math.min(...gaps.filter(x=>x>TOLERANCE))
      const subject=name||'未命名组合'
      const prefix=!multi?'独立物件底部':feet.length===1?'单柱底座':'多脚物件 '+missing.length+'/'+feet.length+' 处底脚'
      const description=Number.isFinite(gap)?'距下方表面至少 '+Math.round(gap*1000)+' 毫米':'下方未找到承托面'
      findings.push({kind:'support',severity:multi&&gap>.045?'error':'warning',position:location(missing[0]),
        message:subject+' · '+prefix+description,source:subject,parts:size,contacts:feet.map((p,i)=>({
          position:location(p),gap:Number.isFinite(gaps[i])?rounded(gaps[i]):null
        }))})
    }
    const stats={primitives:parts.length,components:groups.size,objects:items.length,
      legAssemblies:items.filter(o=>o.multi&&o.feet.length>1).length,
      pedestals:items.filter(o=>o.multi&&o.feet.length===1).length,
      contacts:points.length/5,probes:points.length,triangles}
    // This snapshot is consumed once, before running the other audits.
    parts.length=items.length=0
    return {stats,findings}
  }
  return {onGroup,scan}
}
