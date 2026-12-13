// A number of the source illustrations double as drawing atlases. They have
// to remain at their authoring size until the groceries, posters and vending
// machines have all taken their cutouts. Process the finished scene once.
const authored=new WeakMap()
const small=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches&&screen.width<1200

// Keep procedural paint away from the GPU canvas pool. The WebGL copy will
// live on the GPU after first use. The source stays available for restoration.
export function paper(canvas){
  return canvas.getContext('2d',{willReadFrequently:true})
}
function factor(w,h,kind){
  if(kind==='map-board')return small?.73:1
  if(kind==='marks')return small?.75:1
  if(kind==='shadowAO'||kind==='soil')return small?.625:.809
  if(kind==='bend')return small?.557:.75
  const unit=w*h
  if(unit<65536)return 1
  if(unit===256*800||h===216&&w===1110||w===768&&h>768)return small?.46:.554
  if(unit>3000000)return small?.5:.675
  if(unit>610000)return small?.578:.729
  if(unit>175000)return small?.47:.664
  return small?.67:.828
}
function optimise(tex,kind=''){
  if(!tex||!tex.isCanvasTexture||tex.userData.changing)return 0
  const original=tex.image
  if(authored.has(original)){
    const current=authored.get(original)
    if(current!==original)tex.image=current
    return 0
  }
  const {width:w,height:h}=original
  const f=factor(w,h,tex.userData.plate?'map-board':kind)
  if(f===1){authored.set(original,original);return 0}
  const target=document.createElement('canvas')
  target.width=Math.max(4,Math.ceil(w*f/4)*4);target.height=Math.max(4,Math.ceil(h*f/4)*4)
  const c=paper(target)
  c.imageSmoothingQuality='high'
  c.drawImage(original,0,0,target.width,target.height)
  authored.set(original,target);authored.set(target,target)
  tex.image=target
  // Release the backing store now instead of waiting for a major collection.
  original.width=1;original.height=1
  return w*h-target.width*target.height
}
export function develop(scene){
  const done=new Set()
  let trimmed=0
  scene.traverse(o=>{
    const m=o.material
    if(!m||done.has(m))return
    done.add(m)
    trimmed+=optimise(m.map)
    trimmed+=optimise(m.alphaMap)
    if(m.uniforms)for(const [id,v] of Object.entries(m.uniforms))trimmed+=optimise(v.value,id)
  })
  return trimmed
}

