import * as T from 'three'
import {clamp,smooth,ease} from './plan.js'

export const times=[7.35,12.5,17.65,20.25]
export const weatherNames=['晴','薄雾','雨']
const wrap=x=>(x%24+24)%24
const lerp=T.MathUtils.lerp
const color=hex=>new T.Color(hex)
const dawn=color('#ffb783'),afternoon=color('#ffe4b4'),night=color('#90b5ff')
const clear=color('#a7d8ed'),rose=color('#f6a675'),midnight=color('#354e7d')
const gray=color('#a5b9ca'),deep=color('#243760')
const dayTop=color('#387dbe'),twilight=color('#4f5a92'),nightTop=color('#091534')
const evening=color('#ef9578')
export function climate(){
  const state={hour:20.25,flow:true,rate:1/60,weather:2,rain:1,cloud:1,wet:1,day:0,dusk:0,elapsed:0}
  const blend={h:state.hour,target:state.hour,start:state.hour,t:1}
  const uni={
    worldTime:{value:0}, daylight:{value:0}, twilight:{value:0}, streetLamps:{value:1},
    rain:{value:1}, clouds:{value:1}, humidity:{value:1}, fogDensity:{value:.023},
    horizon:{value:new T.Color()}, zenith:{value:new T.Color()}, fogTint:{value:new T.Color()},
    sunDir:{value:new T.Vector3()}, sunHue:{value:new T.Color()},
    skyFill:{value:new T.Color()},groundFill:{value:new T.Color()},
  }
  function update(dt){
    if(dt)state.elapsed+=dt
    if(blend.t<1){
      blend.t=clamp(blend.t+dt/2.8)
      state.hour=wrap(lerp(blend.start,blend.target,ease(blend.t)))
    }else if(state.flow)state.hour=wrap(state.hour+state.rate*dt)
    const wantRain=state.weather===2?1:0,wantCloud=state.weather===0?0:state.weather===1?.74:1
    state.rain=T.MathUtils.damp(state.rain,wantRain,1.08,dt)
    state.cloud=T.MathUtils.damp(state.cloud,wantCloud,.65,dt)
    state.wet=T.MathUtils.damp(state.wet,wantRain,wantRain>state.wet?.48:.135,dt)
    const h=state.hour,a=(h-6)*Math.PI/12
    const alt=Math.sin(a),day=smooth(-.174,.235,alt)
    const dusk=1-smooth(.005,.39,Math.abs(alt-.021)),morning=h<12
    const sky=uni.zenith.value,hor=uni.horizon.value
    state.day=day;state.dusk=dusk
    const cloud=state.cloud
    sky.copy(nightTop).lerp(dayTop,day).lerp(twilight,dusk*.74)
    sky.lerp(day>.5?gray:deep,cloud*.33*Math.abs(day-.5)*2)
    hor.copy(midnight).lerp(clear,day).lerp(morning?dawn:rose,dusk*.86)
    hor.lerp(gray,day*cloud*.71)
    uni.fogTint.value.copy(midnight).lerp(gray,day).lerp(hor,.32)
    uni.fogDensity.value=.0111+.004*(1-day)+cloud*.0047+state.rain*.0013+.003*(1-state.rain)*cloud
    uni.daylight.value=day
    uni.twilight.value=dusk
    uni.rain.value=state.rain
    uni.clouds.value=cloud
    uni.humidity.value=state.wet
    uni.streetLamps.value=1-smooth(-.06,.29,alt)
    uni.sunDir.value.set(Math.cos(a),alt,.39+.35*alt).normalize()
    uni.sunHue.value.copy(night).lerp(afternoon,day).lerp(morning?dawn:evening,dusk*.89)
    uni.skyFill.value.setRGB(.026,.055,.143).lerp(daySky,day).lerp(duskSky,dusk*.49)
    uni.groundFill.value.setRGB(.019,.032,.082).lerp(dayEarth,day).lerp(duskEarth,dusk*.45)
    uni.worldTime.value=state.elapsed
  }
  const daySky=new T.Color(.75,.84,.97),dayEarth=new T.Color(.43,.39,.4)
  const duskSky=new T.Color(.39,.39,.5),duskEarth=new T.Color(.25,.137,.14)
  function hour(value,instant=false){
    if(instant){state.hour=wrap(value);blend.t=1}
    else{
      blend.start=state.hour
      let delta=wrap(value-state.hour)
      if(delta>12)delta-=24
      blend.target=state.hour+delta;blend.t=0
    }
    update(0)
  }
  function weather(id,instant=false){
    state.weather=Number(id)
    if(instant){
      state.rain=state.wet=id===2?1:0
      state.cloud=id===0?0:id===1?.74:1
    }
    update(0)
  }
  function nextTime(){
    const h=blend.t<1?wrap(blend.target):state.hour
    hour(times.find(t=>t>h+.38)??times[0])
  }
  function nextWeather(){weather((state.weather+1)%3)}
  update(0)
  return {state,uni,update,hour,weather,nextTime,nextWeather}
}
export const clockText=h=>[Math.floor(h),Math.floor(h*60)%60].map(x=>String(x).padStart(2,'0')).join(':')
