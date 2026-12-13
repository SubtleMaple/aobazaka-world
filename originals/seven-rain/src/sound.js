// Small stereo rain bed. Two time scales of filtered noise cover the distant
// wash and individual impacts. No network requests or audio files are needed.
function rainBuffer(ctx){
  const rate=24000, frames=rate*9
  const buffer=ctx.createBuffer(2,frames,rate)
  for(let channel=0;channel<2;channel++){
    const samples=buffer.getChannelData(channel)
    let low=0,mid=0
    for(let i=0;i<frames;i++){
      const n=Math.random()*2-1
      low+=.03*(n-low)
      mid+=.34*(n-mid)
      samples[i]=1.75*low+.26*mid+.048*n
    }
    // A diffuse layer of irregular splashes, shared neither in time nor pan.
    for(let count=0;count<1350;count++){
      const start=Math.floor(Math.random()*frames)
      const length=90+Math.floor(Math.random()*640)
      const amp=.019+.119*Math.pow(Math.random(),3)
      let water=0
      for(let j=0;j<length;j++){
        water+=.57*(Math.random()*2-1-water)
        const env=1-j/length
        samples[(start+j)%frames]+=amp*water*env*env
      }
    }
    // Ease the loop boundary to suppress periodic ticks.
    for(let i=0;i<192;i++){
      samples[i]*=i/192
      samples[frames-1-i]*=i/192
    }
  }
  return buffer
}

function makeScene(ctx){
  const buffer=rainBuffer(ctx)
  function volume(target,value=0){
    const v=ctx.createGain()
    v.gain.value=value
    v.connect(target)
    return v
  }
  function filter(target,type,freq,q){
    const f=ctx.createBiquadFilter()
    f.type=type
    f.frequency.value=freq
    f.Q.value=q
    f.connect(target)
    return f
  }
  const master=volume(ctx.destination)
  const rain=volume(master,.05)
  const shade=filter(rain,'lowpass',1300,-3)
  const rumble=filter(shade,'highpass',79,-4)
  // Unequal rates keep the texture changing as the listener stops to look.
  for(const rate of [.906,1.137]){
    const src=ctx.createBufferSource()
    src.buffer=buffer
    src.playbackRate.value=rate
    src.loop=true
    src.connect(rumble)
    src.start(0,rate===.906 ? 0 : 3.3)
  }
  function drip(t,strength){
    const env=volume(master)
    const tone=ctx.createOscillator()
    const pitch=520+Math.random()*645
    tone.frequency.setValueAtTime(pitch,t)
    tone.frequency.exponentialRampToValueAtTime(pitch*1.56,t+.036)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(.017*strength,t+.003)
    env.gain.exponentialRampToValueAtTime(.00005,t+.125)
    tone.connect(env)
    tone.start(t)
    tone.stop(t+.13)
    tone.onended=()=>{tone.disconnect();env.disconnect()}
  }
  function slide(t,strength){
    const env=volume(master)
    const air=filter(env,'bandpass',1200,.78)
    const src=ctx.createBufferSource()
    src.buffer=buffer
    src.connect(air)
    air.frequency.exponentialRampToValueAtTime(420,t+.51)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(.144*strength,t+.114)
    env.gain.linearRampToValueAtTime(.115*strength,t+.34)
    env.gain.linearRampToValueAtTime(0,t+.57)
    src.start(t,Math.random()*7,.59)
    src.onended=()=>{src.disconnect();air.disconnect();env.disconnect()}
  }
  let nextDrop=0,lastSlide=-2,previous=0,exposure=-1
  function move(x,z,opening,active){
    const t=ctx.currentTime
    const started=previous<=.04&&opening>.04
    previous=opening
    if(!active||ctx.state!=='running')return
    const door=Math.hypot(x-1.6,z)
    const near=Math.max(0,1-door/4)
    const inside=Math.abs(x)<7.95&&z<=0&&z>-11.46
    const front=Math.hypot(Math.max(0,Math.abs(x)-8.17),z-1.26)
    const side=Math.hypot(x-9.05,Math.max(0,-6.28-z,z-1.26))
    const eave=Math.max(0,1-Math.min(front,side)/2.45)
    const outside=inside ? .095+near*opening*.78 : 1-.19*eave
    if(Math.abs(outside-exposure)>.008){
      exposure=outside
      // Shut out the sharp rain first as the sliding doors come together.
      rain.gain.setTargetAtTime(.018+.115*outside,t,.19)
      shade.frequency.setTargetAtTime(585+4180*outside,t,.12)
    }
    if(started&&near>0&&t-lastSlide>1.2){
      slide(t+.01,near)
      lastSlide=t
    }
    if(t>nextDrop){
      const level=eave*outside
      if(level>.12)drip(t+.01,level*(.48+Math.random()*.52))
      nextDrop=t+.36+Math.random()*1.52
    }
  }
  return {master,move}
}

export function ambience(canvas){
  let ctx,scene,timer,muted=false,failed=false,focused=document.hasFocus()
  const audible=()=>focused&&!document.hidden&&!muted
  function disable(){
    failed=true
    clearTimeout(timer)
    try{ctx?.close().catch(()=>{})}catch{}
  }
  function sync(){
    if(!scene||failed)return
    try{
      clearTimeout(timer)
      const playing=audible()
      if(playing&&ctx.state!=='running')ctx.resume().catch(()=>{})
      const gain=scene.master.gain
      gain.cancelScheduledValues(ctx.currentTime)
      gain.setTargetAtTime(playing ? 1 : 0,ctx.currentTime,playing ? .23 : .025)
      if(!playing)timer=setTimeout(()=>{
        try{if(!audible())ctx.suspend().catch(()=>{})}catch{}
      },180)
    }catch{disable()}
  }
  function unlock(){
    if(failed||muted||document.hidden)return
    focused=true
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext
        if(!Audio){failed=true;return}
        ctx=new Audio()
        scene=makeScene(ctx)
        sync()
      }else if(ctx.state!=='running')sync()
    }catch{disable()}
  }
  canvas.addEventListener('pointerdown',unlock)
  canvas.addEventListener('pointerup',unlock)
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code==='KeyM'){
      muted=!muted
      sync()
    }else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code))unlock()
  })
  addEventListener('focus',()=>{focused=true;sync()})
  addEventListener('blur',()=>{focused=false;sync()})
  document.addEventListener('visibilitychange',()=>{focused=document.hasFocus();sync()})
  return function tick(x,z,opening){
    if(!scene||failed)return
    try{scene.move(x,z,opening,audible())}catch{disable()}
  }
}
