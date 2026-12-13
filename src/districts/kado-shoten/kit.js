import * as THREE from 'three'
export {freeze as batch} from '../../render/bake.js'

const solids = new Map()
const ink = new THREE.LineBasicMaterial({color:0x302944, transparent:true, opacity:0.24, depthWrite:false})
ink.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z -= 0.0000008 * gl_Position.w;')
}

export function group(parent, x=0, y=0, z=0) {
  const g = new THREE.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}

function matte(color) {
  if(color?.isMaterial) return color
  if(!solids.has(color)) {
    const m = new THREE.MeshLambertMaterial({color, flatShading:true})
    m.userData.batch = true
    solids.set(color, m)
  }
  return solids.get(color)
}

export function solid(parent, geometry, x,y,z, color, outline=true, crease=35) {
  const mesh = new THREE.Mesh(geometry, matte(color))
  mesh.castShadow = mesh.receiveShadow = true
  mesh.position.set(x,y,z)
  if(outline) {
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, crease), ink)
    lines.renderOrder = 2
    mesh.add(lines)
  }
  parent.add(mesh)
  return mesh
}
export const box = (p,w,h,d,x,y,z,c,o=true) => solid(p,new THREE.BoxGeometry(w,h,d),x,y,z,c,o)
export const cyl = (p,r,h,x,y,z,c,n=12,o=true) => solid(p,new THREE.CylinderGeometry(r,r,h,n),x,y,z,c,o,50)
export function rod(p,a,b,r,color,n=8) {
  const v = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(v)
  const mid = v.addScaledVector(d,0.5)
  const mesh = cyl(p,r,d.length(),mid.x,mid.y,mid.z,color,n,false)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())
  return mesh
}
export function cord(p, points, r=.018, color='#373042', steps=18) {
  const path = new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)))
  return solid(p,new THREE.TubeGeometry(path,steps,r,6,false),0,0,0,color,false)
}
export function paint(w,h,draw) {
  const el = document.createElement('canvas')
  el.width=w; el.height=h
  const ctx = el.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingEnabled = false
  draw(ctx,w,h)
  const tex = new THREE.CanvasTexture(el)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.anisotropy = 4
  return tex
}
const panels = new WeakMap()
export function panel(p,w,h,x,y,z,texture,ry=0,rx=0) {
  if(!panels.has(texture)) panels.set(texture, new THREE.MeshLambertMaterial({map:texture, alphaTest:0.28}))
  const m = panels.get(texture)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h), m)
  mesh.position.set(x,y,z)
  mesh.rotation.order='YXZ'
  mesh.rotation.set(rx,ry,0)
  mesh.receiveShadow = true
  p.add(mesh)
  return mesh
}
export function label(ctx,str,x,y,px,fill,maxW,weight=900,font='"Yu Gothic", "MS Gothic", "Noto Sans CJK JP", "Microsoft Yahei", sans-serif') {
  ctx.fillStyle=fill
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font=weight+' '+px+'px '+font
  ctx.fillText(str,x,y,maxW)
}
export const lit = []
export function luminous(obj, strength=.6, tint='#ffdfab', day=0.06) {
  const m = obj.material
  obj.material=m.clone()
  const mat=obj.material
  mat.userData.batch=false
  mat.emissive.set(tint)
  if(mat.map) mat.emissiveMap=mat.map
  else mat.emissive.multiply(mat.color)
  mat.emissiveIntensity=day
  lit.push({mat,strength,day})
  return obj
}
export const lights = []
export function light(p,x,y,z,color,power,distance) {
  const l = new THREE.PointLight(color,0,distance,1.5)
  l.position.set(x,y,z)
  lights.push({l,power})
  p.add(l)
  return l
}
const contactTex = paint(128,128,c=>{
  const gradient=c.createRadialGradient(64,64,5,64,64,64)
  gradient.addColorStop(0,'#fff')
  gradient.addColorStop(.55,'#ffffff9c')
  gradient.addColorStop(1,'#ffffff00')
  c.fillStyle=gradient
  c.fillRect(0,0,128,128)
})
// Soft spill around a bulb and projected pools on the street use the same additive falloff.
const halo=paint(128,128,c=>{
  const gr=c.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,1],[.13,.68],[.32,.32],[.6,.085],[1,0]])
    gr.addColorStop(r,'rgba(255,255,255,'+a+')')
  c.fillStyle=gr
  c.fillRect(0,0,128,128)
})
export const glows=[]
export function glow(p,x,y,z,w,h,color,strength,floor=false) {
  const params={map:halo,color,blending:THREE.AdditiveBlending,opacity:0,transparent:true,depthWrite:false}
  const obj=floor ? new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial(params)) : new THREE.Sprite(new THREE.SpriteMaterial(params))
  if(floor)obj.rotation.x=-Math.PI/2
  obj.position.set(x,y,z)
  obj.scale.set(w,h,1)
  obj.renderOrder=3
  p.add(obj)
  glows.push({obj,strength})
  return obj
}
export function shade(p,w,d,x,y,z,opacity=.42) {
  const mat = new THREE.MeshBasicMaterial({map:contactTex, color:0x251830, transparent:true, depthWrite:false, opacity})
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat)
  mesh.position.set(x,y+.004,z)
  mesh.rotation.x=-Math.PI/2
  mesh.renderOrder=1
  p.add(mesh)
  return mesh
}
export function random(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// Geometry is batched in the shared world renderer.
