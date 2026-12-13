import {ensemble} from './ensemble.js'
import {bridge,interludes,movementAt,movements,weatherParts} from './songbook.js'
import {smooth} from '../world/plan.js'

export const defaultMusic=72
export function caption(state,part=movementAt(state.hour)){
  return movements[part].name+' · '+weatherParts[state.weather]
}

// Shared 6/8 transport. Change the orchestration below a sounding phrase,
// but wait for a barline to change the harmony. No overlapping song clocks.
export function score(kit,state,mix){
  const {play,sustain,volume,depth,colour}=ensemble(kit)
  let part=movementAt(state.hour),request=part,since=0
  let bar=-1,pulse=0,next=null,pass=0,interlude=0,measure
  let length=20/movements[part].tempo,joining=false
  const status={part,bar,duck:1,joining:false}
  function begin(at){
    if(joining){
      part=request;bar=-1;pass=0;joining=false
    }else if(request!==part&&at-since>.93)joining=true
    if(!joining){
      bar++
      if(bar===32){bar=0;pass++}
    }
    if(bar===24)interlude=state.weather
    measure=joining?bridge:bar<24?movements[part].bars[bar]:interludes[interlude][bar-24]
    Object.assign(status,{part,bar,joining})
  }
  function perform(at,i){
    const {chord:c,notes}=measure
    const {rain,cloud}=state
    const mist=Math.min(1,cloud/.74)*(1-rain),sun=(1-rain)*(1-mist)
    const noon=part===1,dawn=part===0,night=part===3
    const link=bar>=24||joining,phrase=bar%8
    // Lean into longer notes and breathe at the end of an eight-bar phrase.
    const breath=phrase===7?.82:phrase===4?1.06:1
    const v=breath*(joining?.63:bar>=24?.81:1)*(.96+.055*Math.cos(bar*1.87+pass))
    const beat=length
    const lift=(6-i)*beat
    const strum=(noon?.93:dawn?.64:night?.09:.33)*sun
    const space=mist*.52+rain*.2
    if(!i){
      play('felt',at,c[0],.121*v,beat*5.56,-.16)
      // Inner voices with staggered bows. The two upper parts breathe
      // independently of the plucked ostinato.
      const bow=v*(.009+mist*.009+(part===2?.01:0)+rain*.003)
      if(phrase!==7||joining)sustain(at+.03,c[2],bow,beat*4.91,-.37)
      if(!link&&(bar>=8||part===2||mist>.3))
        sustain(at+.21,c[3],bow*.79,beat*4.8,.39)
    }
    // Right and left hands exchange the line on alternate returns.
    const pattern=joining?[0,1,0,3,0,0]:link?[0,0,2,0,3,0]:
      (bar+pass)%4===2?[0,1,3,2,0,1]:noon?[0,1,2,3,2,1]:
      (bar+pass)%2?[0,1,0,3,2,0]:[0,1,2,0,3,0]
    const pick=pattern[i]
    if(pick&&!(phrase===7&&i>2)){
      const n=c[pick],touch=(i===3?.088:.069)*v*(1-space)
      const t=at+.01*Math.sin(at*1.38)+.015
      play('felt',t,n,touch*(1-strum),lift+.11,-.28)
      play('nylon',t,n,touch*strum,lift,.29)
    }
    if(!joining&&i===3&&phrase!==7){
      // Ripples in the rain, a second, lighter offbeat in the sun.
      if(bar%2===0||!link)play('glass',at+.074,c[3]+12,.058*rain*v,1.47,.41)
      if(noon||dawn)play('nylon',at+.034,c[2],.058*sun*v,beat*2.18,-.46)
    }
    if(i===5&&bar%4===1&&!joining)play('glass',at,c[2]+12,.033*rain*v,1.3,-.52)
    const note=notes[i]
    if(note<=0)return
    let held=1
    while(notes[i+held]===-1)held++
    const strength=v*(i===0||i===3?1:.83)*(held>1?1:.83)*(.95+.08*Math.cos(bar*3+i*2))
    const enter=at+.036+.021*Math.sin(bar*1.37+i)+(held>=3?.029:0)
    const duration=held*beat
    const answer=bar>=8&&bar<16
    const wind=joining?0:Math.min(.91,mist*.66+(answer?.38:0)+(dawn?.29:0)+(pass%2&&bar>=16?.26:0))
    const pluck=(noon&&!answer?.64:.26)*sun*(pass%2?1:.52)
    const melody=.183*strength
    play('felt',enter,note,melody*(1-pluck)*(1-wind*.83),duration+.42,.13)
    play('nylon',enter+.008,note,melody*pluck*(1-wind*.83),duration+.07,.2)
    sustain(enter-.009,note,.046*strength*wind,duration*.91,.11,true)
    if(held>=2&&!joining){
      if(night||rain>.1)
        play('glass',enter+.012,note,.044*strength*(night?.85:rain),duration+.32,-.08)
      // An octave echo at the summit, never on the cadence.
      if(bar>=16&&bar<22&&note<=71&&i===0)
        play('glass',enter+beat*1.49,note+12,.031*strength,1.55,-.47)
    }
  }

  function tick(t,ear,recordLevel){
    const want=movementAt(state.hour)
    if(request!==want){request=want;since=t}
    if(next===null){part=want;next=t+.12}
    const {rain,cloud}=state
    const mist=cloud*(1-rain)
    const duck=1-smooth(.012,.18,recordLevel)
    const level=mix.music/100
    const target=level*duck*(.76+.38*rain+.1*mist)*(1-.25*ear.level)
    volume(target,t,duck<status.duck?.091:duck>status.duck?1.67:.18)
    status.duck=duck
    depth(.19+.097*mist+.061*rain,t,1.35)
    colour(5350-1130*rain-1530*mist-800*ear.level,t,1.18)
    // Schedule against audio time (including offline renders). If the page
    // stalls, skip expired notes rather than firing them all on one frame.
    if(next<t-3)next=t+.04
    while(next<t+.39){
      if(!pulse)begin(next)
      const bpm=movements[part].tempo-3*rain-5*mist
      length+=(20/bpm-length)*.109
      if(next>=t-.035&&level&&duck>.001)perform(Math.max(next,t+.005),pulse)
      const relax=bar%8===7&&pulse>=3?1.067:1
      next+=length*relax*(1+.014*Math.cos(pulse*2.094)+.016*Math.sin(.7*bar))
      pulse=(pulse+1)%6
    }
  }
  return {tick,status}
}
