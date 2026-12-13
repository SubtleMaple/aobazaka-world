// Photographs of the assembled model from above. The normal build keeps
// its street-level far plane. Only this export opens the distance gates.
import assert from 'node:assert/strict'
import {copyFile,mkdir,writeFile} from 'node:fs/promises'
import {open} from './session.mjs'
import {places} from '../src/player/places.js'
const folder=process.env.OUT||'work/survey'
const factor=Number(process.env.SCALE)||1
const all=[
 // name, width, height, x, z, ground width, camera distance, elevation, yaw, time
 ['south',2720,1072,93,0,343,275,65,0,12.1,0,.115],
 ['amber',2640,976,94,-2,337,271,70,0,16.52,0,.132],
 ['hilltop',2256,1320,-14,-11,112,121,59,6,16.2,0,.125],
 ['blue',2280,1368,-13,-12,106,103,46,-6,18.65,0,.154],
 ['town',2240,1472,-10,-10,127,149,61,-2.4,15.87,0,.128],
 ['skyline',2560,1344,177,1,148,164,46,-4,15.42,0,.124],
 ['sun',3000,1110,94,-5.4,329,267,73,-.4,15.53,0,.156],
 ['pink',3000,1110,94,-5.4,329,267,73,-.4,17.87,0,.17],
 ['rise',3000,1110,94,-5.4,329,267,73,-.4,6.024,0,.158],
 ['film',2880,1008,95,-4.7,327,268,79,.01,14.44,0,.116],
 ['wide',2880,1056,94,-10,341,258,68,0,14.5],
 ['evening',2880,1056,94,-10,341,258,68,0,18.48],
 ['zenith',2800,1016,94,-5.5,330,271,85,0,12.74],
 ['west',2032,1440,3.6,-6.7,149,146,63,0,15.5],
 ['east',2080,1280,181.4,-7.5,163,164,59,-.8,15.8],
 ['green',1920,1080,-13,-9,97,103,49,-6,15.44],
 ['dawn',1920,1080,-10,-9,92,98,51,4,6.35],
 ['lights',2048,1152,-11.7,-10,95,94,48,3,19.31],
 ['village',1920,1080,207,-7,115,117,52,-165,17.5],
 ['arch',1920,1080,93,2,136,144,59,-3,14.22],
 ['shoutengai',1920,1080,-25,-1.7,71,73,43,-4,17.93],
 ['five',2240,1344,-12,-12.1,108,127,55,-14,13.5]
]
const publish=process.argv.includes('--publish')
const lens=[3552,1280,92.74,-2.82,334.5,271,68.45,-.26]
const selected=[
 ['overview',...lens,15.95,0,.121,3.4],
 ['lanterns',...lens,18.53,0,.139,3.4],
 ['neighbours',2640,1584,-11.78,-10.26,112.8,127,51.42,-2.93,18.52,0,.143,1.74]
]
const list=publish?selected:process.env.SURVEY?JSON.parse(process.env.SURVEY):process.argv[2]?all.filter(o=>process.argv.slice(2).includes(o[0])):all
await mkdir(folder,{recursive:true})
const {page,browser,network,errors}=await open({width:1056,height:594})
const data=[]
try{
 await page.evaluate(locations=>{
   const q=window.qa
   const {root}=q.world
   q.sky.state.flow=false
   // The postprocess reconstructs world distances from the depth buffer.
   // Give this QA export the aerial near/far values even on its first frame.
   const draw=q.renderer.render.bind(q.renderer)
   q.renderer.render=(scene,eye)=>{
     if(eye.isOrthographicCamera){
       const post=scene.children[0]?.material?.uniforms
       if(post?.nearPlane&&post?.farPlane){
         post.nearPlane.value=q.camera.near
         post.farPlane.value=q.camera.far
       }
     }
     draw(scene,eye)
   }
   // At 6–22 pixels per metre even a whole wall sign is very small.
   // Scale down just the camera copy of painted labels before the full
   // district upload. Keep the shadow/light atlases and changing clocks.
   const reduced=new Map()
   const resizeLabel=tex=>{
     if(!tex?.isCanvasTexture||tex.userData.changing)return
     const img=tex.image
     if(reduced.has(img)){
       tex.dispose();tex.image=reduced.get(img);tex.needsUpdate=true
       return
     }
     const f=Math.min(1,392/Math.max(img.width,img.height),Math.sqrt(35200/(img.width*img.height)))
     if(f>.985)return
     const small=document.createElement('canvas')
     small.width=Math.ceil(img.width*f);small.height=Math.ceil(img.height*f)
     const c=small.getContext('2d',{willReadFrequently:true})
     c.imageSmoothingQuality='high'
     c.drawImage(img,0,0,small.width,small.height)
     reduced.set(img,small)
     tex.dispose();tex.image=small;tex.needsUpdate=true
   }
   const cameras=new Set()
   root.traverse(o=>{
      if(!o.material||cameras.has(o.material))return
      const m=o.material
      cameras.add(m)
      resizeLabel(m.map)
      if(m.fragmentShader?.includes('smoothstep(94.,145.,d)')){
        m.fragmentShader=m.fragmentShader.replace('smoothstep(94.,145.,d)','smoothstep(340.,464.,d)')
        m.needsUpdate=true
      }
   })
   reduced.clear()
   // In a survey the surface is lit from exactly the same uniforms. The
   // atmospheric horizon and the geometry falloff move past the far shore.
   window.survey=([name,w,h,x,z,span,r,tilt,heading,hour,weather=0,haze=.21,clip=1.65])=>{
     const {camera,renderer,scene,sky,pass}=q
     const a=heading*Math.PI/180,b=tilt*Math.PI/180
     const loc=x>156?133:36
     q.stand(loc,8.3,loc+2,1.63,8.3)
     sky.hour(hour,true);sky.weather(weather,true)
     q.step(.125)
     sky.uni.fogDensity.value=scene.fog.density=haze/r
     root.visible=true
     q.world.subway.visible=false
     const tier=span/w>.087?0:span/w>.042?1:2
     root.traverse(o=>{
       // The street view also ranges whole neighbourhood groups. Lift
       // those distance limits while leaving the backdrop mountains out.
       if(o.isGroup&&o.name!=='山手電鉄 二両編成'){
         o.visible=!o.children.some(child=>child.material?.vertexShader?.includes('ridgePos'))
       }
       if(o.isMesh||o.isLineSegments||o.isSprite){
         o.layers.set(1)
         if(!o.isInstancedMesh&&!o.isSprite&&o.geometry?.boundingSphere?.radius*o.matrixWorld.getMaxScaleOnAxis()<span/w*.91)o.layers.mask=0
       }
       const g=o.geometry
       if(!g?.userData)return
       const {ranges,distant}=g.userData
       if(distant||ranges){
         const count=(distant?.ranges||ranges)[tier]
         if(count===0)o.layers.mask=0
         o.onBeforeRender=()=>g.setDrawRange(distant?.start||0,count)
       }
     })
     camera.position.set(x+r*Math.cos(b)*Math.sin(a),r*Math.sin(b),z+r*Math.cos(b)*Math.cos(a))
     camera.lookAt(x,0,z)
     camera.near=clip
     camera.far=Math.max(340,r+176)
     camera.fov=360/Math.PI*Math.atan(span*.5*h/(w*r))
     camera.aspect=w/h
     camera.updateMatrixWorld()
     camera.updateProjectionMatrix()
     pass.resize(w,h)
     q.render()
     const sites=locations.map(({id,pin:[u,v],index})=>{
       const raw=camera.position.clone().set(u,1.28,v).project(camera)
       return {id,index,x:+(raw.x*.5+.5).toFixed(5),y:+(.5-raw.y*.5).toFixed(5)}
     })
     const matrix=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).toArray()
     const uri=renderer.domElement.toDataURL('image/jpeg',.974).split(',')[1]
     const gl=renderer.getContext()
     return {uri,meta:{w,h,name,x,z,span,r,tilt,heading,hour,sites,matrix,error:gl.getError(),stats:pass.stats}}
   }
 },places)
 for(const view of list){
   const args=publish?view:view.map((v,k)=>k===1||k===2?Math.round(v*factor):v)
   const {uri,meta}=await Promise.race([
     page.evaluate(args=>window.survey(args),args),
     new Promise((_,reject)=>setTimeout(()=>reject(Error('Capture timed out '+args[0])),57000).unref())
   ])
   assert.equal(meta.error,0)
   assert.ok(uri&&uri.length>10000)
   data.push(meta)
   console.log(meta.name,meta.w,meta.h,uri.length,meta.stats)
   await writeFile(folder+'/'+meta.name+'.jpg',Buffer.from(uri,'base64'))
 }
 assert.deepEqual([...errors,...network],[])
 await writeFile(folder+'/survey.json',JSON.stringify(data,null,2))
 if(publish){
    assert.deepEqual(data[0].matrix,data[1].matrix)
    await mkdir('renders/gallery',{recursive:true})
    for(const view of data)await copyFile(folder+'/'+view.name+'.jpg','renders/'+view.name+'.jpg')
    await writeFile('renders/gallery/aerial.json',JSON.stringify({...data[0],path:'overview.jpg',night:'lanterns.jpg',nightHour:data[1].hour},null,2)+'\n')
 }
}finally{await browser.close()}

