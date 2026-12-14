// Headless scene tests exercise the original geometry, transforms and
// navigation. Canvas drawing has no effect on their spatial assertions.
import assert from 'node:assert/strict'
globalThis.Path2D=class {}
globalThis.document={
  createElement(tag){
    assert.equal(tag,'canvas')
    const canvas={}
    const gradient=()=>({addColorStop(){}})
    const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
    canvas.getContext=()=>new Proxy({
      canvas,createImageData:image,getImageData:(_x,_y,w,h)=>image(w,h),createLinearGradient:gradient,createRadialGradient:gradient,
      measureText:s=>({width:s.length*12})
    },{get:(target,key)=>target[key]??(()=>{})})
    return canvas
  }
}
