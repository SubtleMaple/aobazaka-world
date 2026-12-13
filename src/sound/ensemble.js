// A small chamber ensemble, synthesized locally. None of the resonances
// or room responses consume the random stream used by street ambience.
const hz=n=>440*2**((n-69)/12)
const tau=2*Math.PI
function noise(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
}

// Exponentially damped modes. A pair of recurrences avoids evaluating
// trigonometric functions per sample. Share each sound across a minor third.
function stringSample(ctx,kind,key){
  const rate=24000,f=hz(key),rand=noise(key+371)
  const felt=kind==='felt',glass=kind==='glass'
  const life=glass?3.9:felt?5.6:3.45
  const b=ctx.createBuffer(1,Math.round(life*rate),rate),y=b.getChannelData(0)
  function mode(ratio,amp,decay,phase=0){
    const w=tau*f*ratio/rate
    if(w>2.7)return
    const r=Math.exp(-1/(decay*rate)),a=2*r*Math.cos(w),d=r*r
    const count=Math.min(y.length,Math.ceil(decay*rate*8))
    let u=Math.sin(phase)*amp,v=Math.sin(phase-w)*amp/r
    for(let i=0;i<count;i++){
      y[i]+=u
      const next=a*u-d*v
      v=u;u=next
    }
  }
  if(glass){
    // Muted tine, including quiet inharmonic modes.
    mode(1,.83,.76);mode(1.0022,.19,.53)
    mode(2.006,.24,.35);mode(3.985,.146,.22);mode(5.38,.075,.049)
    mode(6.72,.031,.038)
  }else{
    const spectrum=felt?[1,.52,.39,.126,.139,.092,.053,.024,.047,.039,.018,.019,.022,.008,.012,.006]:
      [.92,.74,.21,.109,.26,.088,.058,.022,.096,.066,.014,.027]
    const length=(felt?1.49:.62)*(220/f)**.27
    for(let h=1;h<=spectrum.length;h++){
      // Stretch of the upper partials increases towards the treble.
      const ratio=h*Math.sqrt(1+(h*h-1)*(felt?.00013:.000037)*(1+f/730))
      const amp=spectrum[h-1]*(1+.092*rand())*(h===1&&key<45?.7:1)
      const decay=length/(1+.27*(h-1)**1.23)
      const phase=rand()*2.73
      // A short, brighter attack before the strings settle into unison.
      if(h>2)mode(ratio*1.002,amp*(felt?.89:1.45),felt?.081:.056,phase-.1)
      if(felt){
        mode(ratio*.99919,amp*.57,decay*.71,phase)
        mode(ratio*1.00092,amp*.35,decay*1.12,phase+.22)
        mode(ratio*1.00154,amp*.15,decay*.43,phase-.43)
      }else{
        mode(ratio,amp,decay,phase)
        mode(ratio*1.004,amp*.11,.091,phase)
      }
    }
    // Body and soundboard vibrations after hammer or finger contact.
    for(const body of felt?[121,244,401,612,957]:[101,206,376,482,729])
      mode(body/f,.048,.029+.017*rand(),rand())
  }
  let low=0
  for(let i=0;i<y.length;i++){
    const t=i/rate
    low+=.26*(rand()-low)
    const hit=t<.13?low*(glass?.036:felt?.24:.27)*Math.exp(-t*51):0
    y[i]=(y[i]+hit)*Math.min(1,t/(felt?.009:.003),(life-t)*9)*.43
  }
  return b
}

function chamber(ctx){
  const rand=noise(1743),rate=ctx.sampleRate
  const b=ctx.createBuffer(2,Math.round(rate*2.95),rate)
  for(let s=0;s<2;s++){
    const a=b.getChannelData(s)
    let soft=0,body=0
    for(let i=0;i<a.length;i++){
      const t=i/rate
      soft+=.39*(rand()-soft)
      body+=.12*(soft-body)
      a[i]=Math.max(0,Math.min(1,(t-.023)*19))*(soft*Math.exp(-t*4.9)+body*Math.exp(-t*2.43))
    }
    for(const dt of [.028,.043,.055,.075,.094])a[Math.round((dt+rand()*.006)*rate)]+=.93*rand()
  }
  const room=ctx.createConvolver()
  // Normalize the diffuse tail ourselves for consistent mix across sample rates.
  room.normalize=false
  for(let s=0;s<2;s++){
    const a=b.getChannelData(s)
    let energy=0
    for(const x of a)energy+=x*x
    const factor=.94/Math.sqrt(energy)
    for(let i=0;i<a.length;i++)a[i]*=factor
  }
  room.buffer=b
  return room
}

export function ensemble(kit){
  const {output,gain,filter,pan,mod}=kit,ctx=output.context
  const main=gain(output),dry=filter(main,'lowpass',4300,-3)
  const room=chamber(ctx),wet=gain(main,.32)
  room.connect(wet)
  const stage=gain(dry,1)
  stage.connect(room)
  const sampleBank=new Map()
  const volume=mod(main.gain,.0001),depth=mod(wet.gain,.002),colour=mod(dry.frequency,12)
  function play(kind,t,n,v,hold,side){
    if(v<.00025)return
    const key=Math.round(n/3)*3,id=kind+key
    if(!sampleBank.has(id))sampleBank.set(id,stringSample(ctx,kind,key))
    const src=ctx.createBufferSource()
    src.buffer=sampleBank.get(id)
    src.playbackRate.value=hz(n)/hz(key)
    const amp=gain(pan(stage,side),v),a=amp.gain
    const end=Math.min(src.buffer.duration/src.playbackRate.value,hold)
    const release=kind==='felt'?.81:.57
    a.setValueAtTime(v,t+end)
    a.exponentialRampToValueAtTime(v*.002,t+end+release-.01)
    a.linearRampToValueAtTime(0,t+end+release)
    src.connect(amp);src.start(t);src.stop(t+end+release+.01)
  }
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials))
  const bow=wave([0,1,.54,.35,.22,.152,.08,.105,.033,.025,.017,.025,.021,.009])
  const flute=wave([0,1,.17,.071,.016,.014,.008])
  function sustain(t,n,v,length,side,wind=false){
    if(v<.00025)return
    const amp=gain(pan(stage,side)),a=amp.gain
    const attack=Math.min(length*.4,wind?.149:.69),tail=wind?.45:.88
    a.setValueAtTime(0,t)
    a.linearRampToValueAtTime(v,t+attack)
    a.linearRampToValueAtTime(.72*v,t+length*.8)
    a.exponentialRampToValueAtTime(.001*v,t+length+tail)
    a.linearRampToValueAtTime(0,t+length+tail+.01)
    const end=t+length+tail+.02
    const lfo=ctx.createOscillator(),waver=ctx.createGain()
    lfo.frequency.value=(wind?4.65:3.72)+.29*Math.sin(t*7)
    waver.gain.value=0;waver.gain.setTargetAtTime(wind?6:3,t+attack,.23)
    lfo.connect(waver);lfo.start(t);lfo.stop(end)
    for(const cents of wind?[0]:[-5.7,1,5.3]){
      const o=ctx.createOscillator()
      o.setPeriodicWave(wind?flute:bow)
      o.frequency.value=hz(n)
      o.detune.setValueAtTime(cents-(wind?18:5),t)
      o.detune.setTargetAtTime(cents,t,.05)
      waver.connect(o.detune)
      o.connect(amp);o.start(t);o.stop(end)
    }
    if(wind){
      const air=filter(amp,'bandpass',hz(n)*3,1.3)
      const breath=ctx.createBufferSource()
      breath.buffer=kit.noise;breath.loop=true
      breath.connect(gain(air,.22));breath.start(t,t%1.73);breath.stop(end)
    }
  }
  return {play,sustain,volume,depth,colour}
}
