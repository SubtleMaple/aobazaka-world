import {random} from '../kit.js'
import {rainBuffer} from '../districts/seven-rain/sound.js'
import {clamp} from '../world/plan.js'

// Buses are persistent. A short sound allocates only its local envelope,
// source and optional filter. Reverb tails share the room's early reflections.
export function instruments(ctx){
  const rand=random(781)
  const rain=rainBuffer(ctx,rand)
  const noise=ctx.createBuffer(1,48000,24000)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=rand()*2-1
  const join=(node,output)=>{node.connect(output);return node}
  function gain(out,v=0){
    const g=join(ctx.createGain(),out)
    g.gain.value=v
    return g
  }
  function filter(out,type,freq,q=1){
    const f=join(ctx.createBiquadFilter(),out)
    f.type=type;f.frequency.value=freq;f.Q.value=q
    return f
  }
  function pan(out,value=0){
    const p=join(ctx.createStereoPanner(),out)
    p.pan.value=clamp(value,-1,1)
    return p
  }
  const master=gain(ctx.destination)
  const mix=join(ctx.createDynamicsCompressor(),master)
  mix.threshold.value=-12;mix.ratio.value=4;mix.knee.value=12;mix.attack.value=.004;mix.release.value=.19
  const output=filter(mix,'highpass',48,-3)
  const bus=gain(output,1)
  function echoes(taps,cutoff){
    const feed=gain(bus,1)
    for(const [dt,balance,level] of taps){
      const damp=filter(pan(gain(bus,level),balance),'lowpass',cutoff,-3)
      const delay=join(ctx.createDelay(.5),damp)
      delay.delayTime.value=dt
      feed.connect(delay)
    }
    return feed
  }
  const hall=echoes([[.049,-.56,.285],[.079,.54,.258],[.118,-.4,.185],[.18,.69,.118],[.241,-.53,.072],[.289,.27,.05]],2496)
  const room=echoes([[.024,-.46,.183],[.043,.58,.178],[.085,.26,.067]],3648)
  const garden=echoes([[.089,.42,.147],[.154,-.53,.098],[.246,.17,.048]],3159)
  function loop(out,buffer,rate,start=0){
    const s=join(ctx.createBufferSource(),out)
    s.buffer=buffer;s.loop=true;s.playbackRate.value=rate
    s.start(0,start)
    return s
  }
  const ramp=(parameter,value,t,tau=.083)=>parameter.setTargetAtTime(value,t,tau)
  // Skip changes below the audible increment. This also bounds the event
  // count in an OfflineAudioContext during a several-minute walk.
  function mod(param,difference=.00031){
    let before
    return (value,t,tau)=>{
      if(before===undefined||Math.abs(value-before)>difference||!value&&before!==value){
        before=value
        ramp(param,value,t,tau)
      }
    }
  }
  function band(out=bus,freq=711,q=.68,rate=1,source=rain,type='bandpass'){
    const channel=pan(out)
    const level=gain(channel)
    const eq=filter(level,type,freq,q)
    loop(eq,source,rate,rand()*source.duration)
    const volume=mod(level.gain),balance=mod(channel.pan,.015),tune=mod(eq.frequency,6)
    return (t,amp,side=0,pitch=freq,tau=.153)=>{
      volume(amp,t,tau)
      if(amp<.0001)return
      balance(side,t,.08);tune(pitch,t,tau)
    }
  }
  function drone(frequency,out=bus,type='sine'){
    const channel=pan(out)
    const level=gain(channel)
    const o=join(ctx.createOscillator(),level)
    o.frequency.value=frequency;o.type=type;o.start()
    const volume=mod(level.gain,.00009),balance=mod(channel.pan,.02),tune=mod(o.frequency,.211)
    return (t,amp,side=0,freq=frequency,tau=.144)=>{
      volume(amp,t,tau)
      if(amp<.00001)return
      balance(side,t,tau);tune(freq,t,tau)
    }
  }
  function envelope(t,seconds,amp,attack,side,out){
    const v=gain(Math.abs(side)<.02?out:pan(out,side))
    const end=t+seconds
    const a=v.gain
    a.setValueAtTime(0,t)
    a.linearRampToValueAtTime(amp,t+Math.min(seconds*.57,attack))
    a.exponentialRampToValueAtTime(Math.max(.0000005,amp*.0027),end-.001)
    a.linearRampToValueAtTime(0,end)
    return v
  }
  function tone(t,hz,length,amp,pos=0,out=bus,to=hz,type='sine',attack=.003){
    if(amp<.00005)return
    const v=envelope(t,length,amp,attack,pos,out)
    const o=join(ctx.createOscillator(),v)
    o.type=type
    o.frequency.setValueAtTime(hz,t)
    if(hz!==to)o.frequency.exponentialRampToValueAtTime(to,t+length*.49)
    o.start(t);o.stop(t+length+.002)
  }
  function rustle(t,hz,length,amp,pos=0,out=bus,to=hz,q=.83,attack=.005){
    if(amp<.0004)return
    const v=envelope(t,length,amp,attack,pos,out)
    const air=filter(v,'bandpass',hz,q)
    air.frequency.setValueAtTime(hz,t)
    if(to!==hz)air.frequency.exponentialRampToValueAtTime(to,t+length*.79)
    const s=join(ctx.createBufferSource(),air)
    s.buffer=noise;s.loop=true
    s.start(t,rand()*1.9);s.stop(t+length+.003)
  }
  return {rand,rain,noise,master,output,bus,room,hall,garden,band,drone,tone,rustle,gain,filter,loop,pan,ramp,mod}
}

