// One unbroken first-person shot using the same 'express' tour as the map.
// No scene replacement, intermediate pose setting or changes to the timetable
// after frame zero. Node and ffmpeg only encode what the renderer submits.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {open} from './session.mjs'
import {saveTrack} from './audio-out.mjs'

const env=process.env
const film=!!env.MOVIE,preview=!!env.STILLS&&!film,sound=(film||!!env.AUDIO)&&!env.SILENT
const fps=+env.FPS||30
const stem=env.OUT||'work/journey'
const step=film?1:preview?Math.max(1,Math.round(fps*(+env.STILLS||2))):fps*3
await mkdir(stem,{recursive:true})
const {page,browser,network,errors}=await open({width:+env.W||(film?1920:864),height:+env.H||(film?1080:486)})
let result,ff,code
const epoch=Date.now()
const mark=()=>Math.round((Date.now()-epoch)*.001)+'s'
const isHead=env.FROM!=='home'
const record=opts=>{
  const {fps,head,hour,timetable,sound,stay,rate,hud,mode}=opts
  const q=window.qa,{world,walk,sky,travel}=q,p=walk.feet,train=world.ctx.train
  if(hud)q.ui.show()
  const s=travel.state
  const events=[],points=[],stops=[],bad=[]
  const log=(id,note='')=>{
    events.push({id,sec:+(frame/fps).toFixed(3),clock:+sky.state.hour.toFixed(3),train:+train.t.toFixed(3),
      position:p.toArray().map(n=>+n.toFixed(3)),yaw:+walk.yaw.toFixed(3),note})
  }
  const dt=1/fps
  let frame=0,finished=false,tail=0,walked=0,riding=0,taken=false,phase='',leg=-1,started=0,peak=0,maxY=0
  world.ctx.train.t=timetable
  if(head){
    const [,[x,z,y],aim]=q.lookup('hill').points[0]
    q.stand(x,z,...aim,y)
  }else walk.home()
  sky.state.elapsed=0;sky.state.flow=true;sky.state.rate=rate
  sky.hour(hour,true);sky.weather(2,true)
  q.handlers.arrive=(place,title)=>{
    stops.push(place.id)
    log('stop',place.id+' '+title)
  }
  if(!travel.startTour(p,'express'))throw Error('Cannot start the tour')
  if(sound)q.audio.capture(sound)
  q.raw(0)
  log('start')
  const tick=()=>{
    const x=p.x,y=p.y,z=p.z,had=!!world.nav.ride
    q.raw(dt)
    if(hud)q.ui.frame(dt)
    frame++
    const moving=!!world.nav.ride
    const step=Math.hypot(p.x-x,p.z-z)
    if(moving||had)riding+=step
    else walked+=step
    const speed=step*fps
    peak=Math.max(peak,speed)
    maxY=Math.max(maxY,Math.abs(p.y-y))
    const fail=msg=>bad.push({frame,msg,pos:p.toArray(),phase,goal:s.goal?.id})
    if(!world.nav.canFit(p.x,p.z,p.y,.185))fail('obstruction')
    if(speed>(moving||had?12.25:3.84))fail('discontinuous position')
    if(Math.abs(p.y-y)>.277)fail('discontinuous height')
    if(Math.abs(q.camera.position.x-p.x)>.01||Math.abs(q.camera.position.z-p.z)>.01)fail('camera detached')
    if(Math.abs(q.camera.rotation.z)>.001)fail('camera roll')
    if(!Number.isFinite(walk.yaw+walk.pitch+p.x+p.z+p.y))fail('invalid orientation')
    if(s.goal&&!s.auto)fail('guidance stopped')
    if(s.leg!==leg){log('leg',s.goal?.id);leg=s.leg}
    if(s.transfer!==phase){
      phase=s.transfer
      log(phase||'walk')
      if(phase==='ride'){
        taken=true;started=frame
      }
    }
    if(taken&&frame-started===12*fps&&mode!=='rain')sky.weather(0)
    if(!s.goal&&++tail>stay*fps){finished=true;log('finish')}
    if(frame%fps===0)points.push([frame/fps,...p.toArray().map(n=>+n.toFixed(3)),+walk.yaw.toFixed(4),+walk.pitch.toFixed(4)])
    if(bad.length>=8||frame>490*fps)finished=true
  }
  window.captureWalk=(n,img,quality)=>{
    for(let j=0;j<n&&!finished;j++)tick()
    let frameData=''
    if(img){
      q.render()
      frameData=q.renderer.domElement.toDataURL('image/jpeg',quality).slice(23)
    }
    return {finished,frame,frameData,leg,phase,report:finished?{frame,events,points,stops,bad,taken,walked,riding,maxY,peak}:null}
  }
}
try{
  if(film){
    const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an',
      '-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
      '-threads','5','-c:v','libx264','-preset',env.PRESET||'fast','-crf',env.CRF||'16','-movflags','+faststart',stem+'/journey.mp4']
    ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit'],windowsHide:true})
    code=once(ff,'exit')
  }
  const options={fps,head:isHead,hour:+env.HOUR||4.05,timetable:+env.TRAIN||21,sound:sound?+env.SECONDS||260:0,
    stay:+env.TAIL||3,rate:+env.RATE||1/60,hud:!!env.HUD,mode:env.SKY||'dawn'}
  await page.evaluate(record,options)
  let checkpoint=-1,log='',idx=0
  for(;;){
    const {frame,finished,report,frameData,leg,phase}=await page.evaluate(([n,img,q])=>window.captureWalk(n,img,q),[step,film||preview,film?.958:.906])
    if(frameData){
      const data=Buffer.from(frameData,'base64')
      if(film&&!ff.stdin.write(data))await once(ff.stdin,'drain')
      if(preview||frame%(fps*4)===0)await writeFile(stem+'/'+String(frame).padStart(5,'0')+'.jpg',data)
    }
    if(log!==leg+' '+phase||frame/fps>checkpoint+10){
      log=leg+' '+phase;checkpoint=frame/fps
      console.log(mark(),frame,leg+1,phase||'walking')
    }
    idx++
    if(finished){
      result={...report,options,network,errors}
      break
    }
  }
  if(ff){ff.stdin.end();assert.equal((await code)[0],0);ff=null}
  await writeFile(stem+'/journey.json',JSON.stringify(result,null,2))
  const {frame,walked,riding,maxY,peak,stops,bad,taken,events}=result
  console.log({frame,seconds:frame/fps,walked,riding,peak,maxY,stops,taken,bad,images:idx})
  console.table(events.map(({id,sec,clock,train,note})=>({id,sec,clock,train,note})))
  assert.equal(taken,true)
  assert.deepEqual(stops,['hill','seven','metro','metro','coast','coast','beach'])
  assert.ok(Math.abs(riding-218)<.019)
  assert.deepEqual(bad,[])
  if(sound){
    console.log(mark(),'rendering stereo')
    assert.ok(options.sound>=frame/fps)
    const audio=await saveTrack(page,stem+'/journey.wav')
    console.log(mark(),'audio ready',audio.size)
    await writeFile(stem+'/journey-audio.json',JSON.stringify(audio))
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
}finally{
  if(ff)ff.stdin.end()
  await browser.close()
}

