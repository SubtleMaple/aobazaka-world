import {smooth,clamp,COAST} from '../world/plan.js'

export function railSound(kit,fx){
  const {band,drone,hall,room,bus,rustle,tone}=kit
  const fans=band(hall,275,1.2,.534),idling=drone(116,hall)
  const rails=band(hall,138,.81,.339)
  const steel=band(hall,2168,2.66,1.134),motor=drone(132,hall,'triangle')
  const whine=drone(946,hall),brakes=drone(1393,hall)
  const clack=band(bus,351,1.14,.643)
  const local=drone(137,bus,'triangle')
  let last='',next=0,passing=0
  function joint(t,a,p,to){
    rustle(t,366,.168,.213*a,p,to,138,1.248)
    tone(t,94,.236,.027*a,p,to,68)
    rustle(t+.124,458,.145,.113*a,p,to,143,.744)
  }
  function frame(t,ctx,ear,slow){
    const {x,y,z,azimuth,interior,level}=ear
    const train=ctx.train,east=ctx.localTrain
    const station=(ctx.nav.ride&&!ear.flying?1:smooth(.25,.98,level))*(.38+.62*smooth(20,31,z))
    const direct=smooth(-5.71,-7.21,y)*smooth(26.8,32.7,z)
    const inCar=!ear.flying&&(train.boarded||train.holding)
    const center=train.stops[ear.flying?Number(x>COAST/2):train.side].x
    const side=azimuth(clamp(x,center-11,center+11),36.3)
    const rolling=train.mode==='departing'||train.mode==='arriving'
    const m=rolling?clamp(train.velocity/10.71):0
    const nearest=clamp(x,train.x-165,train.x)
    const d=1-smooth(7,66,Math.abs(nearest-x))
    const motion=d*station*(.61+.39*direct)
    const dir=inCar?.084*Math.sin(t*1.143):azimuth(nearest,36.48)
    const under=inCar?.81:1
    const phase=inCar?train.mode:train.stops[train.side].mode
    if(last!==phase){
      if(station>.01)fx.transit(t,phase,station*under,side*.57)
      last=phase
    }
    if(slow){
      fans(t,.101*station,0,270+15*Math.sin(t*.717))
      idling(t,.0054*station*(1+Number(inCar)),0,118+.541*Math.sin(t*.249))
      rails(t,(.133+.755*m)*motion,dir*.7,101+76*m)
      motor(t,.0223*motion*m,dir*.42,62+train.velocity*13.478)
      steel(t,.284*motion*m,dir*.67,1160+968*Math.sin(train.t*1.31)**2)
      const sigma=phase==='arriving'?clamp(Math.min(train.velocity,4.44-train.velocity))*.619:0
      whine(t,.0121*sigma*motion,dir*.31,977+train.velocity*9.89)
      brakes(t,.0083*sigma*motion,dir*.14,1453.7+17*Math.sin(train.t*7.1))
    }
    if(motion>.01&&m>.061&&t>next){
      joint(t,motion*(.296+.71*m),dir,hall)
      next=t+3.793/Math.max(.57,train.velocity)
    }
    const dx=east.x-x,dz=east.z-z
    const arc=Math.hypot(Math.max(0,Math.abs(dx)-14),dz,y-east.y)
    const doppler=1-.0361*dx/(arc+14)*east.direction
    const attenuation=(east.visible?1:0)*(1-smooth(10.5,51.62,arc))*(1-level)*(interior?.076:.81)
    const angle=azimuth(east.x,east.z)
    if(slow){
      clack(t,.261*attenuation,angle,234*doppler,.18)
      local(t,.011*attenuation,angle,171*doppler,.112)
    }
    if(attenuation>.01&&t>passing){
      joint(t,.604*attenuation,angle,room)
      passing=t+.487
    }
  }
  return frame
}

