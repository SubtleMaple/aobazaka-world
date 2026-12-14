// Runs in the offline Playwright tab. Keep the world still, including
// the rain, trains and LOD choice. Only the render camera moves.
export function installMotionProbe(eyeHeight){
  const q=window.qa,{renderer,camera}=q,gl=renderer.getContext()
  q.stop()
  q.audio.mute(true)
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,n=w*h
  // Capture the existing full-screen depth pass once. Its distAt() reads
  // the appropriate convention even if the two builds differ in depth mode.
  let scene,flat,quad
  const render=renderer.render
  renderer.render=function(s,c,...args){
    if(!this.getRenderTarget()&&s.children[0]?.material?.uniforms?.depth){
      scene=s;flat=c;quad=s.children[0]
    }
    return render.call(this,s,c,...args)
  }
  try{q.render()}finally{renderer.render=render}
  if(!quad)throw Error('No final depth pass')
  const post=quad.material,fs=post.fragmentShader
  const main=fs.lastIndexOf('void main()')
  if(main<0||!fs.includes('float distAt('))throw Error('No depth linearisation')
  const depth=post.clone()
  depth.uniforms=post.uniforms
  depth.fragmentShader=fs.slice(0,main)+
    'void main(){float d=distAt(v);gl_FragColor=vec4(step(8.,d),step(20.,d),0.,1.);}'
  const rgba=new Uint8Array(n*4)
  const read=()=>gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
  const colors=Array.from({length:9},()=>new Uint8Array(n)),still=new Uint8Array(n)
  function luma(frame){
    for(let i=0,k=0;i<n;i++,k+=4)frame[i]=(54*rgba[k]+183*rgba[k+1]+19*rgba[k+2]+128)>>8
  }
  function encode(bytes){
    let s=''
    for(let k=0;k<bytes.length;k+=8192)s+=String.fromCharCode(...bytes.subarray(k,k+8192))
    return btoa(s)
  }
  window.sampleMotion=({x,y,z,yaw,pitch,hour,weather})=>{
    q.sky.state.elapsed=3.219
    q.sky.state.flow=false
    q.world.ctx.train.t=6.5
    q.sky.hour(hour,true)
    q.sky.weather(weather,true)
    q.stand(x,z,x-Math.sin(yaw),y+Math.tan(pitch),z-Math.cos(yaw),y-eyeHeight,true)
    q.raw(.015)
    // Share the exact lens, even when a repaired floor has a new height.
    const eye=camera.position.set(x,y,z).clone()
    camera.rotation.set(pitch,yaw,0,'YXZ')
    const direction=eye.clone().set(-Math.sin(yaw),0,-Math.cos(yaw))
    q.render()
    const distance=new Uint8Array(n)
    try{
      quad.material=depth
      renderer.render(scene,flat)
      read()
      for(let i=0;i<n;i++)distance[i]=+(rgba[i*4]>127)+(rgba[i*4+1]>127)
    }finally{quad.material=post}
    const frames=[]
    for(let j=0;j<colors.length;j++){
      camera.position.copy(eye).addScaledVector(direction,(j-4)*.005)
      q.render()
      read()
      luma(colors[j])
      // JPEGs are for review only. Scores use the uncompressed framebuffer.
      frames.push(renderer.domElement.toDataURL('image/jpeg',.955).split(',')[1])
    }
    camera.position.copy(eye)
    q.render()
    read()
    luma(still)
    const swing=new Uint8Array(n)
    let noise=0
    for(let i=0;i<n;i++){
      if(Math.abs(still[i]-colors[4][i])>2)noise++
      let prev=colors[1][i]-colors[0][i]
      for(let j=2;j<colors.length;j++){
        const next=colors[j][i]-colors[j-1][i]
        // Require a peak or trough. Use the smaller change on its two
        // sides, so monotonic pans and single sharp steps do not count.
        if(next*prev<0)swing[i]=Math.max(swing[i],Math.min(Math.abs(prev),Math.abs(next)))
        prev=next
      }
    }
    return {frames,noise,error:gl.getError(),distance:encode(distance),swing:encode(swing)}
  }
  return {w,h,reversed:!!camera.reversedDepth,near:camera.near}
}

// Distances are classified in the centre frame of each build. Count only
// the common far pixels. The overlay uses top-left image coordinates.
export function compareMotion(width,height,before,after){
  const pixels=[]
  const make=()=>({sample:0,before:0,after:0,cleared:0,added:0})
  const far=make(),remote=make()
  for(const data of [before,after]){
    if(data.distance.length!==width*height||data.swing.length!==width*height)throw Error('Wrong buffer size')
  }
  for(let i=0;i<width*height;i++){
    const range=Math.min(before.distance[i],after.distance[i])
    if(!range)continue
    far.sample++
    if(range===2)remote.sample++
    const left=before.swing[i],right=after.swing[i]
    if(Math.max(left,right)<12)continue
    const index=(height-1-Math.floor(i/width))*width+i%width
    pixels.push(index,left,right,range)
    for(const row of (range===2?[far,remote]:[far])){
      row.before+=left>=12
      row.after+=right>=12
      row.cleared+=left>=12&&right<12
      row.added+=left<12&&right>=12
    }
  }
  return {far,remote,pixels}
}
