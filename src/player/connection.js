import {COAST,smooth} from '../world/plan.js'

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const doorway=2.9,stopLine=34.042,seat=36.428
const pi=Math.PI

// The guided crossing uses exactly the same aperture and trip action as a
// person waiting on Q14. No invisible walkway in the tunnel or train reset.
export function connection(nav,ctx,guide,arrived,notify){
  const train=ctx.train
  const action=ctx.actions.find(a=>a.id==='ride')
  let elapsed=0,free=false
  function phase(id){
    guide.transfer=id
    guide.counter++
    elapsed=0
  }
  function start(){
    free=false;guide.meters=3.93
    phase('line')
  }
  function control(){
    if(nav.ride){free=true;return true}
    return false
  }
  function frame(dt,feet,yaw,pitch){
    const {x,z}=feet,stop=train.stops[0]
    elapsed+=dt
    function face(angle,p=-.062){
      const turn=wrap(angle-yaw)
      guide.angle=-turn
      return {turn,tilt:p-pitch,length:0,speed:0}
    }
    function walk(u,v){
      const a=u-x,b=v-z,d=Math.hypot(a,b)
      const look=face(Math.atan2(-a,-b),-.076)
      const turn=1-smooth(.734,1.667,Math.abs(look.turn))
      return {...look,length:d,x:a/(d||1),z:b/(d||1),speed:1.596*turn}
    }
    switch(guide.transfer){
      case 'line':
        guide.prompt='前往候车线'
        if(Math.hypot(x-doorway,z-stopLine)<.017)phase('wait')
        else return walk(doorway,stopLine)
        return face(-pi)
      case 'wait':{
        const available=stop.opening>.996&&stop.mode==='dwell'&&stop.remaining>=6
        if(available&&elapsed>.682)phase('board')
        const late=stop.mode==='bell'||stop.mode==='closing'||stop.mode==='dwell'&&stop.remaining<6
        const seconds=stop.remaining+(late?85:0)
        guide.prompt=available?'车门已开 · 准备上车':stop.mode==='opening'||stop.mode==='stopped'?'等候开门':'候车 · 约 '+seconds+' 秒'
        const side=stop.mode==='arriving'?1.042:Math.sin(elapsed*.202)*.77
        return face(-pi+(available?0:side))
      }
      case 'board':
        if(z<34.544&&stop.opening<.997){phase('line');return face(-pi)}
        guide.prompt='上车 · 开往水之宫'
        if(Math.hypot(x-doorway,z-seat)<.017)phase('turn')
        else return walk(doorway,seat)
        return face(pi*.734)
      case 'turn':
        guide.prompt='即将发车'
        if(elapsed>2.54&&action.enabled){
          action.run()
          if(nav.ride){
            phase('ride');guide.prompt='乘车中'
            notify('下一站 · 水之宫    可自由环顾')
          }
        }
        return face(pi*.487*(1-smooth(.645,2.492,elapsed)),-.041)
      case 'ride':
        // The walker's feet remain on the train until the doors open.
        if(!nav.ride)phase('alight')
        return face(0)
      case 'alight':
        guide.prompt='水之宫站 · 下车'
        if(Math.hypot(x-doorway-COAST,z-33.517)<.019){
          phase('');guide.prompt=''
          arrived(feet)
          return face(0)
        }
        return walk(COAST+doorway,33.517)
    }
  }
  function ride(dt,yaw,pitch){
    if(!nav.ride||free||guide.halted||guide.transfer!=='ride')return null
    elapsed+=dt
    // Hold the window as the station disappears, look down the coach in
    // the bore, then face the same doors again as the next platform arrives.
    const arc=smooth(7.832,14.39,elapsed)*(1-smooth(20.75,26.125,elapsed))
    return {turn:wrap(-.012+arc*1.572-yaw),tilt:-.049+arc*.063-pitch}
  }
  return {start,control,frame,ride}
}

