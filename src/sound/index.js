import {defaultMusic,caption} from './score.js'
import {soundscape} from './mix.js'

// The same mix also runs on a virtual clock for offline walkthroughs.
export function ambience(world){
  let ctx,scene,timer,muted=false,failed=false,focused=document.hasFocus()
  const pending=[]
  const mix={music:defaultMusic,street:74}
  let recording
  const audible=()=>focused&&!document.hidden&&!muted
  function disable(err){
    failed=true
    clearTimeout(timer)
    console.warn('Audio unavailable',err)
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
      gain.setTargetAtTime(playing?1:0,ctx.currentTime,playing?.22:.018)
      if(!playing)timer=setTimeout(()=>{
        try{if(!audible())ctx.suspend().catch(()=>{})}catch{}
      },160)
    }catch(err){disable(err)}
  }
  function unlock(){
    if(failed||muted||document.hidden||recording)return
    focused=true
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext
        if(!Audio){failed=true;return}
        ctx=new Audio({latencyHint:'interactive'})
        scene=soundscape(ctx,world,mix)
        sync()
      }else if(ctx.state!=='running')sync()
    }catch(err){disable(err)}
  }
  function mute(value){
    muted=!!value
    if(!muted)unlock()
    sync()
  }
  addEventListener('pointerdown',unlock)
  addEventListener('pointerup',unlock)
  addEventListener('keydown',e=>{if(!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey)unlock()})
  addEventListener('focus',()=>{focused=true;sync()})
  addEventListener('blur',()=>{focused=false;sync()})
  document.addEventListener('visibilitychange',()=>{focused=document.hasFocus();sync()})
  function tick(walk,dt){
    const events=world.ctx.events
    if(recording){
      recording.scene.tick(recording.t,walk,events,pending)
      recording.t+=dt
    }else if(scene&&!failed&&audible()&&ctx.state==='running'){
      try{scene.tick(ctx.currentTime,walk,events,pending)}catch(err){disable(err)}
    }
    events.length=0
    pending.length=0
  }
  function step(p,kind,index,pace){
    if(recording||scene)pending.push({kind,index,pace})
  }
  function capture(seconds,sampleRate=44100){
    const target=new OfflineAudioContext(2,Math.ceil(seconds*sampleRate),sampleRate)
    const scene=soundscape(target,world,mix)
    scene.master.gain.setTargetAtTime(1,0,.177)
    recording={scene,target,t:0}
  }
  async function finish(){
    const {target,t,scene}=recording
    recording=null
    scene.master.gain.setTargetAtTime(0,Math.max(.17,t-.36),.09)
    return target.startRendering()
  }
  return {mute,tick,step,capture,finish,
    get music(){return mix.music},
    set music(value){if(Number.isFinite(value))mix.music=Math.max(0,Math.min(100,value))},
    get street(){return mix.street},
    set street(value){if(Number.isFinite(value))mix.street=Math.max(0,Math.min(100,value))},
    get track(){
      const playing=(recording?.scene||scene)?.music
      if(muted||!mix.street&&!mix.music)return '已静音'
      if(!mix.music)return '仅环境声'
      if(playing?.duck<.1)return '正在聆听唱片'
      if(playing?.joining)return '间奏'
      return caption(world.ctx.climate.state,playing?.part)
    },
    get muted(){return muted},get state(){return failed?'failed':ctx?.state||'silent'}}
}

