import {writeFile} from 'node:fs/promises'
export async function sceneReport(page,filename){
 const data=await page.evaluate(()=>{
   const {scene,world,renderer}=window.qa
   const geometry=new Map(),texture=new Map(),materials=new Map()
   const prefix=o=>{
     let name=''
     for(let parent=o;parent;parent=parent.parent)if(parent.name&&parent.name!==name)name=parent.name+(name?' / '+name:'')
     return name||o.type
   }
   const addTexture=(map,k,source='map')=>{
     if(!map||texture.has(map))return
     const src=map.image
     const w=src?.width||0,h=src?.height||0,d=src?.depth||1
     texture.set(map,{name:k,source,w,h,d,units:w*h*d,kind:src?.constructor.name,rt:map.isRenderTargetTexture})
   }
   const nodes=[]
   let total=0,vertices=0,triangles=0
   scene.traverse(o=>{
     if(!o.geometry)return
     const shape=o.geometry
     const name=prefix(o)
     if(!geometry.has(shape)){
       const vert=shape.attributes.position?.count||0,idx=shape.userData.distant?.start??shape.index?.count??vert
       const bytes=Object.values(shape.attributes).reduce((s,a)=>s+a.array.byteLength,shape.index?.array.byteLength||0)
       const item={name,id:shape.id,vert,faces:Math.floor(idx/3),bytes,refs:0,triangles:0,ranges:shape.userData.ranges,reduced:shape.userData.distant?.ranges}
       geometry.set(shape,item);total+=bytes;vertices+=vert;triangles+=item.faces
     }
     const g=geometry.get(shape);g.refs++;g.triangles+=g.faces*(o.count||1)
     for(const mat of Array.isArray(o.material)?o.material:[o.material]){
       if(!mat)continue
       materials.set(mat.type,(materials.get(mat.type)||0)+1)
       for(const key of ['map','alphaMap','bumpMap','normalMap','roughnessMap','emissiveMap','aoMap','metalnessMap'])addTexture(mat[key],name,key)
       if(mat.uniforms)for(const [key,val] of Object.entries(mat.uniforms))if(val.value?.isTexture)addTexture(val.value,name,key)
     }
     nodes.push({name,faces:g.faces,refs:g.refs,instances:o.count||1})
   })
   for(const [k,v] of Object.entries(world.ctx.uni))if(v?.value?.isTexture)addTexture(v.value,'shared',k)
   const textures=[...texture.values()].sort((a,b)=>b.units-a.units)
   const geom=[...geometry.values()].sort((a,b)=>b.bytes-a.bytes)
   const times=performance.getEntriesByType('mark').filter(m=>m.name.startsWith('build.')).map(m=>[m.name.slice(6),Math.round(m.startTime)])
   return {times,metrics:{trimmed:world.ctx.trimmedPixels,nodes:nodes.length,textures:textures.length,pixels:textures.reduce((a,b)=>a+b.units,0),triangles,vertices,geometries:geom.length,total,
     drawTriangles:geom.reduce((a,b)=>a+b.triangles,0),materials:Object.fromEntries(materials),programs:renderer.info.programs.length,megabytes:Math.round(performance.memory.usedJSHeapSize/1e6)},textures,geom}
 })
 console.log(data.metrics)
 await writeFile(filename,JSON.stringify(data,null,1))
}

export async function trace(page,filename){
 const result=await page.evaluate(()=>{
   const {scene,camera}=window.qa
   let list=[]
   const name=o=>{const a=[];for(;o;o=o.parent)if(o.name)a.unshift(o.name);return a.join('/')||'unnamed'}

   const listeners=[]
   scene.traverse(o=>{
     if(!o.geometry)return
     const group=name(o),original=o.onBeforeRender
     o.onBeforeRender=function(renderer,scene,eye,g,m){
       original.apply(this,arguments)
       const face=Math.ceil(Math.min(g.index?.count||g.attributes.position.count,g.drawRange.count)*(o.count||1)/(o.isLineSegments?2:3))
       const extent=g.boundingBox?.clone().applyMatrix4(o.matrixWorld)
       list.push({group,object:o.id,geometry:g.id,kind:o.type,face,screen:eye===camera,map:m.map?.uuid,side:m.side,depth:m.depthWrite,lod:g.drawRange.start,box:extent&&[...extent.min,...extent.max].map(v=>Math.round(v*10)/10)})
     }
     listeners.push(()=>o.onBeforeRender=original)
   })
   qa.render()
   for(const reset of listeners)reset()
   return list.sort((a,b)=>b.face-a.face)
 })
 await writeFile(filename,JSON.stringify(result,null,1))
}

