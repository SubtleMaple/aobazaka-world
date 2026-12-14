// A sign in front of a wall must stay legible regardless of submission
// order. Exercise the actual renderer, MSAA resolve and postprocessing.
// This fixture needs neither the full district nor a prebuilt HTML file.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const {outputFiles}=await build({
  stdin:{contents:`
    export {Scene,Mesh,PlaneGeometry,MeshBasicMaterial,Texture} from 'three'
    export {panel} from './src/kit.js'
    export {lighting} from './src/render/lighting.js'
    export {createView} from './src/render/pipeline.js'
  `,resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',globalName:'probe',minify:true
})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-webgl','--ignore-gpu-blocklist']})
try{
  for(const fallback of [false,true]){
    const page=await browser.newPage({offline:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.addScriptTag({content:outputFiles[0].text})
    const result=await page.evaluate(fallback=>{
      // Simulate a browser without EXT_clip_control on this test page only.
      if(fallback){
        const proto=WebGL2RenderingContext.prototype,get=proto.getExtension
        proto.getExtension=function(name){return name==='EXT_clip_control'?null:get.call(this,name)}
      }
      const {Scene,Mesh,PlaneGeometry,MeshBasicMaterial,createView}=probe
      const scene=new Scene()
      const {renderer,camera,pass}=createView(document.createElement('canvas'),scene,{state:{wet:0}})
      const gl=renderer.getContext()
      const supported=gl.getSupportedExtensions().includes('EXT_clip_control')
      const reverse=renderer.capabilities.reversedDepthBuffer
      // Take the depth state from a real world panel after the lighting
      // material conversion. Flat unlit colours isolate occlusion.
      const print=probe.panel(scene,1,1,0,0,0,new probe.Texture())
      probe.lighting({},reverse).apply(scene)
      scene.remove(print)
      const plane=new PlaneGeometry()
      const sign=new Mesh(plane,new MeshBasicMaterial({color:0x00ff00}))
      const wall=new Mesh(plane,new MeshBasicMaterial({color:0xff0000}))
      scene.add(sign,wall)
      camera.position.y=1.585
      const bad=[],pixels=new Uint8Array(16*16*4)
      let checks=0
      for(const size of [160,257]){
        pass.resize(size,size)
        for(const decal of [false,true]){
          sign.material.polygonOffset=decal&&print.material.polygonOffset
          sign.material.polygonOffsetFactor=print.material.polygonOffsetFactor
          sign.material.polygonOffsetUnits=print.material.polygonOffsetUnits
          for(const d of [.125,.207,1.5,9,22,60,120,240,310]){
            // Test bare surfaces at the precision of their depth format.
            // Real printed layers have a fixed two-millimetre separation.
            const gap=reverse||decal ? .002 : Math.max(.002,d*d*.000002)
            for(const order of [-1,1]){
              sign.renderOrder=order
              sign.position.set(0,1.585,-d)
              wall.position.set(0,1.585,-d-gap)
              sign.scale.setScalar(d*.4)
              wall.scale.setScalar(d*.8)
              pass.render()
              const offset=(size>>1)-8
              gl.readPixels(offset,offset,16,16,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
              let wrong=0
              for(let i=0;i<pixels.length;i+=4)if(pixels[i+1]<pixels[i]+90)wrong++
              if(wrong)bad.push({d,order,gap,size,decal,wrong})
              checks++
            }
          }
        }
      }
      // Shift a one-pixel fluorescent strip across all four phases of
      // the bloom downsample. The halo must not alternate on and off.
      if(pass.hdr){
        const size=288,unit=20*Math.tan(camera.fov*Math.PI/360)/size
        pass.resize(size,size)
        wall.visible=false
        sign.material.color.setRGB(4,4,4)
        sign.scale.set(222*unit,unit,1)
        const halo=[]
        for(let row=0;row<4;row++){
          sign.position.set(0,camera.position.y+(row+.5)*unit,-10)
          pass.render()
          gl.readPixels(size/2-8,size/2+row+4,16,16,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          let sum=0
          for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]
          halo.push(sum/256)
        }
        if(Math.min(...halo)<10||Math.max(...halo)-Math.min(...halo)>16)bad.push({halo})
      }
      return {supported,reverse,checks,bad,error:gl.getError()}
    },fallback)
    await page.close()
    console.log(fallback?'Without clip control':'Native',result)
    assert.deepEqual(errors,[])
    assert.equal(result.reverse,!fallback&&result.supported)
    assert.equal(result.error,0)
    assert.deepEqual(result.bad,[])
  }
}finally{await browser.close()}
