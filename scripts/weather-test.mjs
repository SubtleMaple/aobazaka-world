// Read the actual roof texture with the same depth equation as the rain
// vertex shader. Compare the result with every named walk target and its
// acoustic shelter, and sample light levels across districts and hours.
import {atlasGL} from '../src/render/depth.js'
import {open} from './session.mjs'
import {writeFile} from 'node:fs/promises'
import {places} from '../src/player/places.js'
import {views} from './views.mjs'
import assert from 'node:assert/strict'
const {page,browser,network,errors}=await open({width:752,height:423})
try{
 const targets=places.flatMap(p=>p.points.map(([label,pt],i)=>[p.id+i,label,...pt]))
 const scenes=['first','yamada','glass','hill','metro','shrine','canal','seaStation','seaMetro','waveRock','dock','tramSide'].map(k=>[k,views[k]])
 const result=await page.evaluate(({targets,scenes,atlasGL})=>{
   const q=window.qa,{world,sky,scene,camera,renderer}=q,{nav,ctx}=world
   const gl=renderer.getContext()
   const bad=[]
   const check=(b,desc)=>{if(!b)bad.push(desc)}
   const vault=scene.children.find(o=>o.isMesh&&o.geometry.type==='SphereGeometry'&&o.material.uniforms?.zenith)
   const curtain=scene.children.find(o=>o.isLineSegments&&o.material.uniforms?.rain)
   const {roofProject,roofMap}=curtain.material.uniforms
   check(curtain.material.uniforms.rain===sky.uni.rain&&sky===ctx.climate,'Shared rain')
   check(vault.material.uniforms.worldTime===sky.uni.worldTime,'Shared clock')
   const marks=targets.map(([key,title,x,z,y])=>camera.position.clone().set(x,y+1.455,z))
   const count=marks.length
   const shader=new curtain.material.constructor({
     uniforms:{roofProject,roofMap,mark:{value:marks}},side:2,depthWrite:false,depthTest:false,
     vertexShader:'void main(){gl_Position=vec4(uv*2.-1.,0.,1.);}',
     fragmentShader:`${atlasGL}
       uniform mat4 roofProject;uniform sampler2D roofMap;uniform vec3 mark[${count}];
       void main(){
         int i=int(mod(gl_FragCoord.x,${count}.));
         vec3 uv=atlasCoords(roofProject,mark[i]);
         float openSky=float(uv.z-.00008<atlasDepth(roofMap,uv.xy));
         gl_FragColor=vec4(openSky,1.,1.-openSky,1.);
       }`
   })
   const probe=new scene.constructor()
   const plane=new vault.constructor(vault.geometry,shader)
   plane.frustumCulled=false
   probe.add(plane)
   renderer.setRenderTarget(null);renderer.render(probe,camera)
   const pixels=new Uint8Array(count*4)
   gl.readPixels(0,Math.floor(gl.drawingBufferHeight/2),count,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   const roofs=targets.map(([key,title,x,z,y],i)=>{
    const kind=nav.shelter(x,y+1.455,z)
    const exposed=pixels[i*4]>122
    check(pixels[i*4+1]===255&&pixels[i*4]+pixels[i*4+2]===255,'Invalid roof sample '+key)
    const beneath=y+1.585<=-.5&&!(x>34&&x<53||x>95&&z<6)
    check(!(exposed&&kind!=='open'&&!beneath),'Shelter leak '+key+' ('+kind+')')
    return {key,title,kind,exposed,beneath}
   })
   shader.dispose()
   const outdoors=roofs.filter(o=>o.exposed&&!o.beneath)
   check(outdoors.length>8,'No rain in open spaces')
   for(const key of ['seven0','glass0','hill0','yamada2','coast1','metro0','tea0','records0']){
      const r=roofs.find(o=>o.key===key)
      check(r.kind!=='open'&&(!r.exposed||r.beneath),'Uncovered '+key)
   }
   const frame=document.createElement('canvas')
   frame.width=58;frame.height=32
   const c=frame.getContext('2d',{willReadFrequently:true})
   const luminance=()=>{
     c.drawImage(renderer.domElement,0,0,58,32)
     const data=c.getImageData(0,0,58,32).data
     let light=0
     for(let i=0;i<data.length;i+=4)light+=(data[i]*.213+data[i+1]*.715+data[i+2]*.072)
     return +(light*4/data.length).toFixed(2)
   }
   const samples=[]
   sky.state.flow=false
   const states=[[20.25,2],[7.35,1],[12.5,0],[17.65,0],[12.5,2],[20.25,0]]
   for(const [hour,weather] of states){
     sky.hour(hour,true);sky.weather(weather,true)
     const sites={}
     for(const [name,pose] of scenes){
       world.ctx.train.t=name==='seaMetro'?64:6
       q.stand(...pose);q.raw(.04);q.render()
       check(Math.abs(sky.state.hour-hour)<1e-8&&sky.state.weather===weather,'Clock mismatch at '+name)
       check(sky.uni.rain.value===(weather===2?1:0),'Rain mismatch at '+name)
       check(sky.uni.fogDensity.value===scene.fog.density,'Fog mismatch at '+name)
       if(['metro','seaMetro'].includes(name))check(!curtain.visible,'Rain underground at '+name)
       else check(curtain.visible===(weather===2),'Weather curtain at '+name)
       const light=sites[name]=luminance()
       check(light>5&&light<237,'Brightness '+name+' '+light)
     }
     samples.push({hour,weather,day:sky.state.day,lamps:sky.uni.streetLamps.value,sites})
   }
   for(const name of ['first','glass','shrine','waveRock','dock']){
     check(samples[2].sites[name]>samples[0].sites[name]+9,'No day/night contrast at '+name)
   }
   const transition=[]
   sky.hour(23.99,true);sky.state.flow=true;sky.weather(2,true);sky.weather(0)
   for(const interval of [0,.3,.4,1.1,2.7,8.2,18.4]){
     q.step(interval)
     const {hour,rain,wet}=sky.state
     transition.push({hour,rain,wet})
   }
   check(transition[2].hour<.1,'Midnight rollover')
   check(transition[4].wet>.4&&transition[4].rain<.03,'Delayed drying')
   check(transition.at(-1).wet<.02,'Road stays wet')
   sky.state.flow=false
   sky.weather(2)
   q.step(.6)
   const after={rain:sky.state.rain,wet:sky.state.wet}
   check(after.rain>after.wet&&after.wet>.15,'Wetting transition')
   check(gl.getError()===gl.NO_ERROR,'WebGL errors')
   return {roofs,exposed:outdoors.length,samples,transition,after,bad}
 },{targets,scenes,atlasGL})
 console.log('Roof points',result.roofs.length,'exposed',result.exposed,'readbacks',result.samples.length*scenes.length,result.bad)
 console.table(result.samples.map(o=>({hour:o.hour,weather:o.weather,...o.sites})))
 await writeFile('work/tests/weather.json',JSON.stringify({...result,errors,network},null,2))
 assert.deepEqual([...result.bad,...errors,...network],[])
}finally{await browser.close()}

