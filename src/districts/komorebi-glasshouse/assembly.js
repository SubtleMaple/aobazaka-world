import * as T from 'three'
const ease=(p,a,b)=>T.MathUtils.smootherstep(p,a,b)
const V=T.Vector3
const zero=new V()
const selections={base:'一层',upper:'二层',nursery:'花房'}

// Store a small hull per rigid part. This also makes the camera track continuous
// while pierced walls, furniture, roof ornaments and cables change their extents.
function hull(part){
  part.updateWorldMatrix(true,true)
  const limits=new Map(),v=new V()
  part.traverse(o=>{
    const pos=o.geometry?.attributes.position
    if(!pos||o.isLineSegments||o.material?.transparent)return
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      const bin=Math.floor((v.x+.6)*2)*1000+Math.floor((v.z-.45)*2)
      let cell=limits.get(bin)
      if(!cell)limits.set(bin,cell=new T.Box3())
      cell.expandByPoint(v)
    }
  })
  const points=[]
  for(const {min:a,max:b} of limits.values()){
    for(const x of [a.x,b.x])for(const y of [a.y,b.y])for(const z of [a.z,b.z])points.push(new V(x,y,z))
  }
  return points
}

// Fine registration lines follow the same joints in both directions.
function registration(root,parts) {
  const joints=[]
  function join(a,ax,ay,az,b,bx,by,bz){
    joints.push([parts[a],new V(ax,ay,az),parts[b],new V(bx,by,bz)])
  }
  for(const x of [-4.04,4.09])for(const z of [-4.877,-.85]){
    join('base',x,3.045,z,'upper',x,3.045,z)
    join('upper',x,6.14,z,'roof',x,6.14,z)
    join('site',x,.03,z,'base',x,0,z)
  }
  for(const x of [-2.55,4.32])for(const z of [-.59,3.09]){
    join('nursery',x,.1,z,'walls',x,.1,z)
    join('walls',x,2.8,z,'canopy',x,2.8,z)
  }
  for(const [a,b,y] of [['front','base',.26],['upperFront','upper',3.16]]){
    for(const h of [y,y+2.70])join(a,4.15,h,-.78,b,-4.1,h,-.78)
  }
  const geometry=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(new Float32Array(joints.length*6),3)
  const arc=new T.Float32BufferAttribute(new Float32Array(joints.length*2),1)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('lineDistance',arc)
  const material=new T.LineDashedMaterial({color:0x356050,dashSize:.115,gapSize:.104,transparent:true,depthWrite:false})
  const lines=new T.LineSegments(geometry,material)
  lines.frustumCulled=false
  root.add(lines)
  const start=new V(),end=new V()
  return (p,focus)=>{
    lines.visible=!focus&&p>.15
    if(!lines.visible)return
    material.opacity=.62*ease(p,.15,.60)
    joints.forEach(([a,u,b,v],i)=>{
      start.addVectors(u,a.position);end.addVectors(v,b.position)
      if(a===parts.front||a===parts.upperFront){
        if(end.x<start.x)end.copy(start)
      }
      pos.setXYZ(i*2,...start);pos.setXYZ(i*2+1,...end)
      arc.setX(i*2+1,start.distanceTo(end))
    })
    pos.needsUpdate=arc.needsUpdate=true
  }
}

function poleFade(poles){
  const entries=[]
  poles.traverse(obj=>{
    if(!obj.material)return
    const src=obj.material,m=src.clone()
    m.onBeforeCompile=src.onBeforeCompile
    obj.material=m
    entries.push({m,source:src,obj,shadow:obj.castShadow})
  })
  return opacity=>{
    poles.visible=opacity>0
    for(const {m,source,obj,shadow} of entries){
      const transparent=source.transparent||opacity<1
      if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true}
      m.depthWrite=source.depthWrite&&!transparent
      m.opacity=opacity*source.opacity
      obj.castShadow=shadow&&opacity>.5
    }
  }
}

export function makeAssembly(root,parts){
  const hulls=Object.entries(parts).map(([id,part])=>({id,part,points:hull(part)}))
  const guides=registration(root,parts)
  const utilities=poleFade(parts.poles)
  const contacts=[]
  for(const obj of [parts.base,parts.walls,parts.nursery])obj.traverse(o=>{
    if(o.renderOrder===1&&o.material?.transparent && (obj!==parts.base || o.geometry.parameters?.width>8))
      contacts.push([o.material,o.material.opacity])
  })
  const shift=new V(),sample=new V(),r=new T.Box2()
  const invert=new T.Quaternion()
  let progress=0,focus=''
  function place(value,only=''){
    progress=T.MathUtils.clamp(value,0,1)
    focus=only in selections?only:''
    const t=progress
    const {base,front,upper,upperFront,roof,nursery,walls,canopy}=parts
    // Lift the glazed roof first. Keep the nursery above the tree crown
    // while transferring it to its own column, then settle it onto the datum.
    const side=ease(t,.337,.735)
    const nx=10.42*side
    // Clear the protruding window hoods before passing the second floor.
    const out=1.22*ease(t,.18,.287)*(1-ease(t,.59,.82))
    const canopyLead=.77*ease(t,0,.118)*(1-ease(t,.188,.247))
    const lift=5.46*ease(t,.117,.35)
    const clearance=1.27*ease(t,.61,.94)
    nursery.position.set(nx,lift-4.28*ease(t,.662,.991),out)
    walls.position.set(nx,lift+clearance,out)
    canopy.position.set(nx,lift+clearance+1.85*ease(t,0,.231)+2.16*ease(t,.497,.88),out+canopyLead)
    // A storey inherits the displacement below it, so a reversal never
    // closes a floor through the furniture or leaves a detached rain pipe.
    const ground=1.43*ease(t,.46,.84)
    const top=ground+3.27*ease(t,.18,.62)
    const cap=top+3.45*ease(t,0,.41)
    base.position.set(0,ground,0)
    upper.position.set(0,top,0)
    roof.position.set(0,cap,0)
    for(const [storey,height,delay] of [[front,ground,.085],[upperFront,top,0]]){
      const slip=ease(t,.48+delay,.904+delay)
      const forward=ease(t,.376+delay,.527+delay)
      storey.position.set(-10.34*slip,height+1.62*slip,.485*forward)
    }
    for(const {id,part} of hulls)part.visible=!focus||id===focus
    utilities(focus?0:1-ease(t,.012,.155))
    for(const [m,o] of contacts)m.opacity=focus?0:o*(1-ease(t,.08,.165))
    guides(t,focus)
  }
  function bounds(quaternion,anchor,distance){
    r.makeEmpty()
    invert.copy(quaternion).invert()
    for(const {id,part,points} of hulls){
      if(!part.visible&&(focus||id!=='poles'))continue
      shift.copy(focus?zero:part.position).sub(anchor)
      for(const v of points){
        sample.addVectors(v,shift).applyQuaternion(invert)
        sample.multiplyScalar(distance/(distance-sample.z))
        r.expandByPoint(sample)
      }
    }
    return r
  }
  place(0)
  return {place,bounds,parts,selections,get progress(){return progress},get focus(){return focus}}
}

