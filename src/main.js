import * as T from 'three'
import {createModel} from './model.js'
import {climate} from './world/climate.js'
import {createView} from './render/pipeline.js'
import {lookup} from './player/places.js'
import {trip} from './player/trip.js'
import {route} from './player/guide.js'
import {umbrella} from './player/umbrella.js'
import {walker} from './player/walk.js'
import {smooth} from './world/plan.js'
import {ambience} from './sound/index.js'
import {journal} from './ui/journal.js'

const canvas=document.querySelector('#world')
const qa=location.hash==='#qa'
const screen=document.querySelector('#loading')
async function progress(p,label){
  if(qa)performance.mark('build.'+p)
  document.querySelector('#stage').textContent=label
  document.querySelector('#bar').style.width=p+'%'
  screen.querySelector('[role="progressbar"]').setAttribute('aria-valuenow',String(p))
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
}
async function start(){
  const scene=new T.Scene()
  scene.background=new T.Color('#263d70');scene.fog=new T.FogExp2('#354f85',.021)
  const sky=climate()
  const {renderer,camera,pass}=createView(canvas,scene,sky)
  const world=await createModel(renderer,scene,pass,sky,progress)
  const handlers={}
  const travel=trip(world.nav,handlers,world.ctx)
  const audio=ambience(world)
  const walk=walker(canvas,camera,world.nav,{
    world:world.ctx,trip:travel,reset:()=>handlers.reset?.(),start:()=>handlers.start?.(),
    touch:p=>handlers.thumb?.(p),steady:()=>handlers.steady?.(),
    changed:()=>handlers.viewChanged?.(),
    step:(p,kind,index,pace)=>audio.step(p,kind,index,pace)
  })
  function snapshot(compose){
    const w=canvas.width,h=canvas.height
    const k=Math.max(1,Math.min(1920/Math.max(w,h),Math.sqrt(2380000/(w*h))))
    // Draw into the card immediately, before WebGL discards the frame.
    // This avoids holding a second full-size 2D canvas on mobile.
    const enlarge=k>1.01
    try{
      if(enlarge)pass.resize(Math.round(w*k),Math.round(h*k))
      pass.render()
      return compose(canvas)
    }finally{
      if(enlarge){pass.resize(w,h,display.mode==='fast');pass.render()}
    }
  }
  let scale=1
  const display={
    mode:'auto',
    set(mode){
      if(!['auto','fast','fine'].includes(mode))return
      display.mode=mode;scale=1
      if(!qa)try{localStorage.setItem('aobazaka.detail',mode)}catch{}
      resize()
    }
  }
  if(!qa)try{
    const last=localStorage.getItem('aobazaka.detail')
    if(last==='fast'||last==='fine')display.mode=last
  }catch{}
  const parasol=umbrella(scene,camera,world)
  const ui=journal({walk,travel,sky,world,audio,handlers,snapshot,qa,display})
  world.ctx.notice=handlers.notice
  function resize(){
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
    camera.aspect=w/h
    camera.fov=T.MathUtils.clamp(55+Math.max(0,1.48-camera.aspect)*27,54,83)
    camera.updateProjectionMatrix()
    const fast=display.mode==='fast',fine=display.mode==='fine'
    const budget=fast?898560:fine?4194304:qa?11000000:2550000
    const native=fine?Math.max(devicePixelRatio,1.29):devicePixelRatio
    const density=Math.min(native,fast?1.08:fine?2:1.6,Math.sqrt(budget/(w*h)))*scale
    pass.resize(Math.max(1,Math.round(w*density)),Math.max(1,Math.round(h*density)),fast)
  }
  resize()
  addEventListener('resize',resize)
  let last=performance.now(),count=0,avg=.02,pause=false
  let focus=0,arc=0,rise=0,calm=0
  function lens(dt){
    const scope=world.ctx.scope
    if(walk.flying){
      scope.active=false
      if(focus){focus=0;camera.zoom=1;camera.updateProjectionMatrix()}
      return
    }
    const old=focus,goal=scope.active?1:0
    if(goal===focus)return
    const {x,y,z}=camera.position
    if(goal&&!old){
      const angle=Math.atan2(x-190.127,z+44.221)-walk.yaw
      arc=Math.atan2(Math.sin(angle),Math.cos(angle))
      rise=Math.atan2(1.074-y,Math.hypot(x-190.127,z+44.221))-walk.pitch
    }
    focus=T.MathUtils.damp(focus,goal,8.14,dt)
    if(Math.abs(focus-goal)<.001)focus=goal
    if(goal)walk.look(arc*(old-focus),rise*(old-focus))
    camera.zoom=1+3.6*focus*focus
    camera.updateProjectionMatrix()
  }
  function step(dt){
    sky.update(dt)
    walk.frame(dt)
    const riding=!!world.nav.ride
    // Door sensors, lighting, rain and the train all follow the visitor
    // in the air. The saved takeoff point is only used for an explicit return.
    world.frame(sky.state.elapsed,dt,walk.observer)
    if(riding&&!walk.flying)camera.position.x=walk.feet.x
    lens(dt)
    parasol(dt,walk,ui.steady)
    if(focus||walk.flying){
      const lift=walk.flying?smooth(8,57,camera.position.y):0
      sky.uni.fogDensity.value*=1-.398*focus-.52*lift
      scene.fog.density=sky.uni.fogDensity.value
    }
    audio.tick(walk,dt)
  }
  function frame(now){
    const delta=Math.max(.001,(now-last)*.001)
    last=now
    if(pause||document.hidden)return
    const dt=Math.min(.132,delta)
    step(dt)
    ui.frame(dt)
    pass.render()
    count++
    if(count===1){
      if(qa)performance.mark('build.100')
      document.querySelector('#bar').style.width='100%'
      screen.classList.add('done')
      if(qa)screen.remove()
      else{ui.show();setTimeout(()=>screen.remove(),900)}
      canvas.dataset.ready='true'
    }
    avg=.035*dt+.965*avg
    if(!qa&&display.mode==='auto'&&!ui.view){
      if(avg<.0197&&scale<.99)calm+=dt
      else calm=0
      if(count%82===0&&scale>.637&&avg>.0348){
        scale=Math.max(.633,scale*.862)
        resize()
      }else if(calm>10.7){
        scale=Math.min(1,scale/.862);calm=0
        resize()
      }
    }
  }
  if(qa)window.qa={
    world,scene,camera,sky,pass,renderer,walk,travel,lookup,handlers,ui,audio,display,
    raw:step,
    route:(a,b)=>route(world.nav,a,b),
    stand(...args){walk.stand(...args);world.frame(sky.state.elapsed,0,walk.feet)},
    capture(args,dt){this.stand(...args);step(dt);pass.render();return canvas.toDataURL('image/jpeg',.97)},
    step(dt){const n=Math.max(1,Math.ceil(dt*60));for(let j=0;j<n;j++)step(dt/n)},
    stop(b=true){pause=b},
    render(){pass.render()},
    state:()=>({xyz:camera.position.toArray(),feet:walk.feet.toArray(),flying:walk.flying,angles:camera.rotation.toArray(),opening:world.ctx.opening,
      t:sky.state.elapsed,climate:{...sky.state},count,avg,stats:{...pass.stats},memory:renderer.info.memory,
      fit:world.nav.canFit(walk.feet.x,walk.feet.z,walk.feet.y)})
  }
  renderer.setAnimationLoop(frame)
}
start().catch(err=>{
  screen.remove()
  const failure=document.querySelector('#failure')
  failure.hidden=false
  if(!/WebGL/i.test(err.message))failure.textContent='青葉坂载入失败，详情见控制台。'
  console.error(err)
})
