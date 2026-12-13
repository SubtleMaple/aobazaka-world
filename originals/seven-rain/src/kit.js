import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const mats=new Map()
export function random(seed=1781) {
  return () => (seed=Math.imul(1664525,seed)+1013904223>>>0) / 4294967296
}
export function paint(w,h,fn) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=8
  return t
}
function tile(t) {
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}
export function metal(hex,roughness=.36,metalness=.78) {
  const key='m'+hex+'-'+roughness+'-'+metalness
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:hex,roughness,metalness}))
  return mats.get(key)
}
export function lamp(hex,intensity=2) {
  const key='l'+hex+'-'+intensity
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:intensity,roughness:.32}))
  return mats.get(key)
}
export function material(value) {
  if(value && value.isMaterial)return value
  return metal(value,.59,.06)
}
export function surface(name,color,roughness,metalness,texture,period,bump=.001,extra={}) {
  const mat=new T.MeshStandardMaterial({color,roughness,metalness,map:tile(texture),bumpMap:texture,bumpScale:bump,...extra})
  mat.name=name
  mat.userData.period=period
  return mat
}
// Periodic noise at multiple scales, with fine sugar grain and occasional pores.
export function mineral(seed,contrast=1) {
  const r=random(seed)
  return paint(1024,1024,(c,w,h)=>{
    const scales=[8,19,61,127,350].map(n=>({n,a:Float32Array.from({length:n*n},()=>r()-.5)}))
    const pix=c.createImageData(w,h)
    const p=pix.data
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let v=0
      for(let i=0;i<scales.length;i++){
        const {n,a}=scales[i]
        const u=x*n/w,b=y*n/h,X=Math.floor(u),Y=Math.floor(b),k=u-X,f=b-Y
        const ix=(X+1)%n,iy=(Y+1)%n
        v+=((1-f)*((1-k)*a[X+n*Y]+k*a[ix+n*Y])+f*((1-k)*a[X+n*iy]+k*a[ix+n*iy]))*(10+i*1.22)
      }
      const gray=212+(v+(r()-.5)*25+(r()-.5)*15-(r()>.995?43:0))*contrast
      const j=(x+y*w)*4
      p[j]=gray;p[j+1]=gray-.8;p[j+2]=gray-2;p[j+3]=255
    }
    c.putImageData(pix,0,0)
    for(let i=0;i<3200;i++){
      const x=r()*w,y=r()*h
      c.fillStyle=r()>.68?'rgba(255,255,255,.21)':'rgba(42,34,30,.17)'
      c.beginPath();c.arc(x,y,r()*1.55,0,Math.PI*2);c.fill()
    }
  })
}
const rng=random(871)
const brushed=paint(1024,512,(ctx,w,h)=>{
  ctx.fillStyle='#e7e7e7';ctx.fillRect(0,0,w,h)
  for(let j=0;j<9200;j++){
    ctx.fillStyle=rng()>.5?'rgba(50,50,50,.049)':'rgba(255,255,255,.27)'
    ctx.fillRect(rng()*w*1.29-w*.29,Math.floor(rng()*h),rng()*w*.34,1)
  }
})
const ss=surface('No.4 stainless steel','#e9edf0',.305,.8,brushed,[2.1,.85],.000145)
ss.userData.brushed=true
export const M={
  steel:ss,chrome:metal('#e6eaec',.18,.94),iron:metal('#424345',.45,.7),
  black:metal('#262829',.38,.52),rubber:metal('#121418',.77,.025),
  bronze:metal('#b7894a',.36,.83),yellow:metal('#dcaa36',.51,.14),
  glass:new T.MeshPhysicalMaterial({color:0x384751,metalness:.29,roughness:.13,opacity:.78,transparent:true,depthWrite:false,clearcoat:.83,clearcoatRoughness:.12}),
  floor:surface('Concrete platform','#a09f9b',.79,.016,mineral(103,.8),[3.2,3.2],.0035),
  concrete:surface('Board-formed concrete','#625d58',.89,.016,mineral(744,1.42),[2.8,2.8],.0115)
}
M.glass.name='Tinted transit glass'
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
export function mesh(parent,geometry,x,y,z,mat) {
  const obj=new T.Mesh(geometry,material(mat))
  obj.position.set(x,y,z)
  obj.castShadow=!obj.material.transparent && !obj.material.emissive?.getHex()
  obj.receiveShadow=true
  parent.add(obj)
  return obj
}
const templates=new Map()
export function box(parent,w,h,d,x,y,z,mat,bevel=0) {
  const key=[w,h,d,bevel].join('_')
  if(!templates.has(key)){
    const geo=bevel>0?new RoundedBoxGeometry(w,h,d,bevel>.055?3:bevel>.023?2:1,bevel):new T.BoxGeometry(w,h,d)
    templates.set(key,geo)
  }
  return mesh(parent,templates.get(key),x,y,z,mat)
}
export function cyl(parent,r,h,x,y,z,mat,n=16) {
  const key='c'+[r,h,n].join('_')
  if(!templates.has(key))templates.set(key,new T.CylinderGeometry(r,r,h,n))
  return mesh(parent,templates.get(key),x,y,z,mat)
}
export function rod(p,a,b,r,mat,n=10) {
  const start=new T.Vector3(...a), end=new T.Vector3(...b)
  const delta=end.sub(start),length=delta.length()
  const obj=cyl(p,r,length,...start.addScaledVector(delta,.5),mat,n)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
  return obj
}
export function cable(p,points,r,mat,steps=20) {
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  return mesh(p,new T.TubeGeometry(path,steps,r,8),0,0,0,mat)
}
const decals=new Map()
export function panel(p,w,h,x,y,z,t,ry=0,rx=0,emission=0) {
  const key=t.uuid+'-'+emission
  if(!decals.has(key))decals.set(key,new T.MeshStandardMaterial({
    map:t,roughness:.46,metalness:.045,alphaTest:.38,
    emissive:emission?0xffffff:0, emissiveMap:emission?t:null,emissiveIntensity:emission
  }))
  const m=mesh(p,new T.PlaneGeometry(w,h),x,y,z,decals.get(key))
  m.rotation.set(rx,ry,0,'YXZ')
  m.castShadow=false
  return m
}
const halo=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,1],[.062,.84],[.18,.38],[.39,.1],[.71,.02],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function glow(p,x,y,z,diameter,hex,opacity) {
  const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,color:hex,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
  sprite.position.set(x,y,z);sprite.scale.set(diameter,diameter,1)
  sprite.renderOrder=5;p.add(sprite)
  return sprite
}
function planar(g,period) {
  const {normal,position,uv}=g.attributes
  for(let i=0;i<position.count;i+=3){
    const a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i)),c=Math.abs(normal.getZ(i))
    for(let j=i;j<i+3;j++)uv.setXY(j,(a>c&&a>b?position.getZ(j):position.getX(j))/period[0],(b>c&&b>a?position.getZ(j):position.getY(j))/period[1])
  }
}
// Consolidate rigid parts by finish. World-space UVs retain the same scale from a brace to a slab.
const bareMetal=new T.MeshStandardMaterial({vertexColors:true,metalness:.66}),painted=new T.MeshStandardMaterial({vertexColors:true,metalness:.015})
export function freeze(root) {
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  const buckets=new Map()
  const keep=[]
  let parts=0,triangles=0
  root.traverse(obj=>{
    if(obj===root || obj.isGroup) return
    const matrix=new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld)
    if(obj.userData.keep || obj.isInstancedMesh || !obj.isMesh || Array.isArray(obj.material)) {keep.push([obj,matrix]);return}
    let m=obj.material
    const g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
    g.applyMatrix4(matrix)
    if(matrix.determinant()<0) {
      for(const attr of Object.values(g.attributes)) {
        for(let i=0;i<attr.count;i+=3)for(let k=0;k<attr.itemSize;k++){
          const j=attr.itemSize*i+k,b=j+attr.itemSize
          const tmp=attr.array[j];attr.array[j]=attr.array[b];attr.array[b]=tmp
        }
      }
    }
    for(const key in g.attributes)if(!['uv','normal','position'].includes(key))g.deleteAttribute(key)
    if(!g.attributes.normal)g.computeVertexNormals()
    if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
    if(m.userData.period)planar(g,m.userData.period)
    if (m.isMeshStandardMaterial && !m.map && !m.transparent && !m.emissive.getHex() && m.side===0) {
      const ca=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<ca.length;i+=3)m.color.toArray(ca,i)
      g.setAttribute('color',new T.BufferAttribute(ca,3))
      m=m.metalness>.38?bareMetal:painted
    }
    if(!buckets.has(m))buckets.set(m,[])
    buckets.get(m).push(g)
    parts++;triangles+=g.attributes.position.count/3
  })
  root.clear()
  for(const [mat,geos] of buckets) {
    const g=mergeGeometries(geos)
    g.computeBoundingSphere()
    if(!Number.isFinite(g.boundingSphere.radius)) throw new Error('Geometry error in '+root.name+' '+mat.name)
    const obj=mesh(root,g,0,0,0,mat)
    obj.name=mat.name||root.name+' '+mat.color?.getHexString()
    if(mat.alphaTest>0||mat.transparent)obj.castShadow=false
    geos.forEach(g=>g.dispose())
  }
  for(const [obj,matrix] of keep){
    matrix.decompose(obj.position,obj.quaternion,obj.scale)
    root.add(obj)
  }
  templates.clear()
  return {parts,triangles}
}
