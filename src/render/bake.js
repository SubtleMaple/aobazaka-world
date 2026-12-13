import * as T from 'three'
import {localBins,withDistant} from './detail.js'
import {compact} from './indexed.js'

// One allocation per material, with the original indices retained. The source
// dioramas expanded every instance to triangle soup before batching. Here a
// station tread, a roof tile or a bottle keeps its compact vertex buffer.
const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.025})
const steel=new T.MeshStandardMaterial({vertexColors:true,metalness:.64})
const foliage=new WeakMap()
const scratch=new T.Vector3()
const normal=new T.Matrix3()
export function freeze(root){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  const buckets=new Map(),keep=[]
  let parts=0,triangles=0
  root.traverse(obj=>{
    if(obj===root||obj.isGroup)return
    const matrix=new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld)
    if(obj.userData.keep||obj.isInstancedMesh||(!obj.isMesh&&!obj.isLineSegments)||Array.isArray(obj.material)){
      if(!obj.isLight)keep.push([obj,matrix])
      return
    }
    let m=obj.material
    const geometry=obj.geometry
    if(!m.map&&!m.transparent&&!m.vertexColors&&m.side===0&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial)&&!m.emissive.getHex()){
      m=m.metalness>.38?steel:paint
    }
    if(obj.userData.paving)m=obj.userData.paving
    if(m.userData.leaf){
      if(!foliage.has(m.map)){
        const shared=m.clone()
        shared.color.set(0xffffff);shared.vertexColors=true
        foliage.set(m.map,shared)
      }
      m=foliage.get(m.map)
    }
    let bin=buckets.get(m)
    if(!bin){
      bin={points:0,indices:0,items:[],lines:obj.isLineSegments,order:obj.renderOrder}
      buckets.set(m,bin)
    }
    const count=geometry.index?.count??geometry.attributes.position.count
    bin.points+=geometry.attributes.position.count
    bin.indices+=count
    bin.items.push([obj,matrix])
    parts++
    if(!obj.isLineSegments)triangles+=count/3
  })
  root.clear()
  for(const [mat,batch] of buckets)for(const bin of localBins(batch,mat)){
    const {points,indices,items,lines,order}=bin
    if(!points)continue
    const g=new T.BufferGeometry()
    const attr=(name,array,size,normalized=false)=>{
      const a=new T.BufferAttribute(array,size,normalized)
      g.setAttribute(name,a)
      return a
    }
    const pos=attr('position',new Float32Array(points*3),3)
    const norm=!lines&&!mat.isMeshBasicMaterial&&attr('normal',new Int16Array(points*3),3,true)
    const uv=(mat.map||mat.isShaderMaterial)&&attr('uv',new Float32Array(points*2),2)
    const color=mat.vertexColors&&attr('color',new Uint16Array(points*3),3,true)
    const index=points<65536?new Uint16Array(indices):new Uint32Array(indices)
    const period=mat.userData.period
    const lod=items.length>32&&!mat.transparent&&!lines
    if(lod){
      for(const entry of items){
        const [src,xf]=entry
        const shape=src.geometry
        if(!shape.boundingSphere)shape.computeBoundingSphere()
        const radius=shape.boundingSphere.radius*xf.getMaxScaleOnAxis()
        entry.push(radius<.062?3:radius<.135?2:radius<.235?1:0)
      }
      items.sort((a,b)=>a[2]-b[2])
    }
    const ranges=[0,0,0,0]
    let offset=0,cursor=0
    for(const [obj,matrix,tier] of items){
      const src=obj.geometry
      const {position:P,uv:U,color:C}=src.attributes
      if(norm&&!src.attributes.normal)src.computeVertexNormals()
      const N=src.attributes.normal
      const rgb=obj.material.color
      if(norm)normal.getNormalMatrix(matrix)
      for(let j=0;j<P.count;j++){
        const k=offset+j
        scratch.fromBufferAttribute(P,j).applyMatrix4(matrix)
        const {x,y,z}=scratch
        pos.setXYZ(k,x,y,z)
        if(norm){
          scratch.fromBufferAttribute(N,j).applyNormalMatrix(normal)
          norm.setXYZ(k,scratch.x,scratch.y,scratch.z)
        }
        if(uv){
          if(period){
            const a=Math.abs(scratch.x),b=Math.abs(scratch.y),c=Math.abs(scratch.z)
            uv.setXY(k,(a>c&&a>b?z:x)/period[0],(b>c&&b>a?z:y)/period[1])
          }else if(U)uv.setXY(k,U.getX(j),U.getY(j))
        }
        if(color){
          if(C)color.setXYZ(k,C.getX(j),C.getY(j),C.getZ(j))
          else color.setXYZ(k,rgb.r,rgb.g,rgb.b)
        }
      }
      const id=src.index?.array,n=id?.length??P.count,flip=!lines&&matrix.determinant()<0
      for(let j=0;j<n;j++){
        const k=flip&&j%3!==2?(j%3?j-1:j+1):j
        index[cursor++]=offset+(id?id[k]:k)
      }
      offset+=P.count
      if(lod)for(let k=tier;k<4;k++)ranges[k]=cursor
    }
    if(lod&&ranges[0]<ranges[3])g.userData.ranges=ranges
    const indexed=lod?withDistant(g,items,index):index
    g.setIndex(new T.BufferAttribute(compact(g,indexed,indices),1))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    if(!Number.isFinite(g.boundingSphere.radius))throw Error('Non-finite geometry in '+root.name)
    const item=lines?new T.LineSegments(g,mat):new T.Mesh(g,mat)
    item.renderOrder=order
    item.name=mat.name||root.name
    root.add(item)
  }
  for(const [obj,matrix] of keep){
    matrix.decompose(obj.position,obj.quaternion,obj.scale)
    root.add(obj)
  }
  return {parts,triangles}
}
