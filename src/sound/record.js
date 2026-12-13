import {clamp} from '../world/plan.js'

// 坂の向こう · original 16-bar miniature for the upstairs phonograph.
// Each bar is six eighth notes. A negative pitch lets the previous note ring.
const score=[
  [[38,45,54,61], [66,-1,69,73,-1,71]],
  [[37,45,52,61], [69,-1,-1,64,66,69]],
  [[35,42,50,57], [62,-1,66,-1,69,71]],
  [[30,42,49,57], [68,-1,-1,-1,64,61]],
  [[31,38,47,54], [62,-1,66,69,71,74]],
  [[33,40,49,56], [73,-1,-1,69,-1,64]],
  [[35,42,50,57], [66,-1,64,62,-1,59]],
  [[33,45,50,56], [61,-1,-1,-1,62,64]],
  [[38,45,54,61], [66,-1,69,73,76,78]],
  [[37,45,52,61], [76,-1,-1,73,71,69]],
  [[35,42,50,57], [71,-1,74,78,-1,76]],
  [[30,42,49,57], [73,-1,-1,-1,69,68]],
  [[31,38,47,54], [66,-1,69,74,-1,71]],
  [[28,40,47,55], [69,-1,66,64,-1,59]],
  [[33,40,49,55], [61,-1,64,69,66,64]],
  [[38,45,50,54], [62,-1,-1,-1,-1,-1]]
]
const roots=[0,2,3,1,2,3]
const hz=note=>220*2**((note-57)/12)
export function phonograph(kit){
  const {room,pan,filter,gain,tone,mod,band,rustle,noise}=kit
  const right=pan(room),level=gain(right)
  const eq=filter(filter(level,'lowpass',3250,-4),'highpass',122,-3)
  const setPan=mod(right.pan,.011),volume=mod(level.gain,.003)
  const vinyl=band(eq,1930,.66,.737,noise)
  const beat=.3674
  let on=false,start=0,cursor=0,skip=0
  function hammer(t,freq,a,tail){
    for(const [k,u,len,delay] of [[1,1,1,0],[1.003,.35,.87,.006],[2.004,.31,.72,0],[2.998,.105,.46,.002],[4.061,.068,.34,0]]){
      const f=freq*k
      tone(t+delay,f,tail*len,a*u,0,eq,f*1.002,'sine',.013)
    }
    rustle(t,1791,.071,a*.319,0,eq,872)
  }
  return (t,disc,amount,side)=>{
    if(!!disc.play!==on){
      on=disc.play
      if(on){start=t+.27;cursor=0;skip=t+.152}
      rustle(t,2160,.231,.044*amount,side,room,529)
      tone(t,267,.137,.023*amount,side,room,163)
    }
    volume(on?clamp(amount):0,t,on?.127:.051)
    if(!on)return
    setPan(side,t,.096)
    vinyl(t,.015)
    if(amount<.008){
      cursor=Math.max(0,Math.ceil((t-start)/beat))
      return
    }
    if(t>skip){
      rustle(t,3243,.022,.035,0,eq,1600)
      skip=t+1.796
    }
    while(t+.042>=start+cursor*beat){
      const bar=Math.floor(cursor/6)%score.length,i=cursor%6
      const [chord,melody]=score[bar]
      const note=melody[i],at=start+cursor*beat
      const wow=1+.003*Math.sin(at*3.49)
      if(note>=0)hammer(at,hz(note)*wow,.069*(i===0?1.09:.839),2.419)
      if(i!==4&&i!==5||bar%2===1)hammer(at+.023,hz(chord[roots[i]])*wow,i===0?.067:.035,i?1.725:3.47)
      cursor++
    }
  }
}

