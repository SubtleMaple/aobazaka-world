import {clamp,smooth} from '../world/plan.js'
import {instruments} from './instruments.js'
import {score,defaultMusic} from './score.js'
import {foley} from './foley.js'
import {recordShop} from './records.js'
import {shoreline} from './shore.js'
import {railSound} from './rail.js'
import {phonograph as phonographForHouse} from './record.js'

function listener(nav){
  const ear={x:0,y:0,z:0,kind:'open',level:0,exposure:1,interior:false}
  let right=1,sin=0
  ear.move=walk=>{
    const {x,y,z}=walk.observer??walk.feet
    ear.flying=!!walk.flying
    ear.x=x;ear.y=y;ear.z=z;right=Math.cos(walk.yaw);sin=Math.sin(walk.yaw)
    const kind=nav.shelter(x,y+1.351,z)
    const level=nav.ride&&!ear.flying?1:x<34||x>178&&z>10?smooth(-.181,-4.72,y):0
    ear.level=level;ear.kind=kind
    ear.interior=!['open','eave','entrance','underbridge'].includes(kind)
    ear.exposure=(1-level)*(kind==='open'?1:kind==='eave'?.61:kind==='entrance'?.45:
      kind==='underbridge'?.35:kind==='flowers'?.39:kind==='arcade'?.279:kind==='cafe'?.222:kind==='tea'?.28:kind==='bus'?.26:.134)
  }
  ear.azimuth=(x,z)=>clamp(((x-ear.x)*right-(z-ear.z)*sin)/Math.max(.3,Math.hypot(x-ear.x,z-ear.z)),-.86,.86)
  ear.near=(x,z,r,y=0,drop=0)=>1-smooth(drop,r,Math.hypot(x-ear.x,z-ear.z,y-ear.y))
  return ear
}

export function soundscape(audio,world,mix={music:defaultMusic,street:74}){
  const {ctx,nav}=world,state=ctx.climate.state
  const kit=instruments(audio),fx=foley(kit)
  const rail=railSound(kit,fx)
  const shore=shoreline(kit)
  const player=recordShop(kit)
  const phonograph=phonographForHouse(kit)
  const ear=listener(nav)
  const music=score(kit,state,mix)
  const {master,rand,bus,room,garden,band,drone,rustle,tone,filter,gain,loop,mod,noise,rain}=kit
  bus.gain.value=mix.street/100
  const streetVolume=mod(bus.gain)
  // Keep the original Seven rain bed, including its two slightly unequal
  // playback rates and the low-pass sweep behind the glass sliding door.
  const rainVol=gain(bus)
  const shade=filter(rainVol,'lowpass',1300,-3)
  const rumble=filter(shade,'highpass',79,-4)
  for(const rate of [.906,1.137])loop(rumble,rain,rate,rate===.906?0:3.3)
  const wash=mod(rainVol.gain),cut=mod(shade.frequency,12)
  const wind=band(bus,393,.664,.519)
  const vinyl=band(bus,1033,1.464,.911,noise)
  let nextBead=0
  const branches=band(garden,2711,.726,.897)
  const gutters=band(bus,1944,1.628,1.189)
  const glass=band(room,3285,1.16,1.23,noise)
  const flow=band(garden,757,.47,1.166)
  const bubbles=band(garden,2037,1.44,1.072,noise)
  const bath=band(room,1365,.7,1.18)
  const tea=band(bus,1694,.574,.964)
  const fire=band(room,612,.648,.717)
  const fridge=band(room,196,1.18,.574)
  const cooling=drone(96,room)
  const laundry=band(room,205,.604,.47)
  const drum=drone(106,room)
  const hum=drone(64,bus)
  const village=band(bus,123,.63,.328)
  let storeOpen=false,nextChime=-1,nextDrop=0,nextGrove=.28,nextHearth=1,nextGlass=.2,nextWater=1,nextTick=0
  let lastDoor=-2,nextWash=-1,lastStation='open'
  function event(t,e){
    if(e.x==null)return
    const {near,azimuth}=ear
    const a=near(e.x,e.z,e.id==='bamboo'?19:10,e.y-1.25,1.53)
    const p=azimuth(e.x,e.z)
    if(a<.001)return
    if(e.id==='slide'&&t-lastDoor>.184){lastDoor=t;fx.slide(t,a,p)}
    if(e.id==='bell')fx.bell(t,a,p)
    if(e.id==='tram'||e.id==='bus'||e.id==='gate'||e.id==='till')fx.transit(t,e.id,a,p)
    if(e.id==='bamboo')fx.bamboo(t,a,p)
    if(e.id==='fish')fx.fish(t,a,p)
    if(e.id==='tap')fx.tap(t,a,p)
    if(e.id==='brew')shore.brew(t,a,p)
    if(e.id==='scope')shore.scope(t,a,p)
    if(e.id==='wings')shore.wings(t,a,p)
    if(e.id==='mike')fx.meow(t+.13,a,p,e.visit)
    if(e.id==='fold'){
      rustle(t,684,.34,.107,.35,bus,e.open?2043:421,.771,.137)
      rustle(t+.168,1271,.229,.043,.19,bus,468,.923,.088)
      tone(t+.267,e.open?895:671,.08,.014,.25,bus,417,'triangle',.004)
      rustle(t+.252,346,.144,.092,.31,bus,117)
    }
  }
  function climate(t){
    const {x,y,z,level,kind,near,azimuth,interior}=ear
    const rain=state.rain,day=state.day
    const front=near(1.6,.07,4.248)
    const exposure=clamp(ear.exposure+(kind==='store'?front*ctx.opening*.789:0))
    const umbrella=ctx.umbrella.amount
    const covered=rain*umbrella*(1-level)
    wash((.0058*(1-level)+.127*exposure)*rain*(1-.237*umbrella),t,.192)
    cut(441+4470*exposure*(1-.41*umbrella),t,.142)
    vinyl(t,.052*covered,.14,1023+137*Math.sin(t*2.461),.13)
    if(covered>.08&&t>nextBead){
      const pos=rand()*1.602-.756
      const amp=covered*(.273+rand()*.827)
      rustle(t,912+1884*rand(),.067,.038*amp,pos,bus,571,1.931)
      const hz=463+731*rand()
      tone(t,hz,.073,.008*amp,pos,bus,hz*.613,'sine',.003)
      nextBead=t+.021+rand()*.094
    }
    const eave=['eave','underbridge','entrance'].includes(kind)
    const breeze=.57+.213*Math.sin(.379*t)+.166*Math.sin(.616*t+.631)
    const forest=clamp(Math.max(smooth(-20,-41,z),smooth(41,61,x),near(-16,44,15)))*(1-smooth(89,121,x))
    const air=exposure*(1-rain*.742)
    wind(t,(.028+.052*breeze)*air,Math.sin(t*.339)*.51,189+121*breeze,.36)
    branches(t,.056*forest*air*breeze,-.22,1691+880*breeze,.347)
    gutters(t,.12*Number(eave)*rain*(1-level),.31)
    glass(t,.077*Number(kind==='flowers')*rain,-.12,1911+breeze*470)
    village(t,(day?.072:.051)*(1-forest*.69)*exposure,azimuth(2,9.5)*.49)
    if(t>nextDrop){
      if((eave||front>.17)&&rain>.083)fx.drip(t,rain*(.433+rand()*.483),rand()*1.4-.7)
      nextDrop=t+.292+rand()*1.13
    }
    if(t>nextGlass){
      if(kind==='flowers'&&rain>.14){
        const pos=rand()*1.62-.81
        rustle(t,2816,.056,rain*.021,pos,room,1044)
        tone(t,747+rand()*781,.106,.0054*rain,pos,room)
      }
      nextGlass=t+.027+rand()*.217
    }
    if(t>nextGrove){
      const alive=(.242+.737*forest)*air*(1-smooth(99,161,x))
      const location=rand()*1.65-.82
      if(day>.38)fx.bird(t,day*alive,location)
      else fx.cricket(t,alive,location)
      nextGrove=t+(day>.38?1.86+rand()*4.721:.561+rand()*3.011)
    }
    const river=(1-smooth(3,17,Math.abs(x-43)))*(1-level)*(interior?.19:1)
    const side=azimuth(43,z+.82)
    flow(t,river*(.153+.044*breeze),side*.612,477+114*breeze)
    bubbles(t,river*(y< -1.2?.102:.034),side*.74,1190)
    const fall=near(-59.4,-34.91,14,.243,2.1)*Number(kind==='bath')
    const fish=near(60.8,24,10,.19,2.74)
    const spray=near(7.78,28.71,8,.1,1.8)
    const gardenTap=near(67.33,-14.81,5.19,.168,.75)
    const pours=Math.max(fish*.533,spray,gardenTap)
    const waterDir=fish>0?azimuth(59.7,25.4):spray>0?azimuth(7.78,28.71):azimuth(67.33,-14.81)
    tea(t,pours*.136,waterDir*.79,1811)
    bath(t,fall*.184,azimuth(-59.4,-34.91),1267)
    if(t>nextWater){
      if(pours>.039)fx.drip(t,pours*.61,waterDir)
      if(fall>.031)fx.drip(t,fall*.83,rand()*1.21-.63,room)
      nextWater=t+.11+rand()*.799
    }
  }
  function appliances(t){
    const {kind,near,azimuth}=ear
    const hearth=near(21.98,-43.36,5.147,.58,1.26)*(kind==='house'?1:.073)
    const hearthSide=azimuth(21.98,-43.36)
    fire(t,hearth*.094,hearthSide)
    if(t>nextHearth){
      if(hearth>.061){
        rustle(t,1991+rand()*731,.07,.079*hearth,hearthSide,room,720,.634)
        tone(t,417+rand()*301,.057,.012*hearth,hearthSide,room,243)
      }
      nextHearth=t+.026+rand()*.56
    }
    const vending=near(-34.93,1.47,4.618,.175)+near(18.12,-45.65,3.994)
    const cold=kind==='store'?(.29+.71*near(-4.3,-10.741,9.234)):kind==='noodles'?.721:kind==='liquor'?.831:.467*vending
    const cabinet=(kind==='liquor'?azimuth(-38.63,2.148):azimuth(-4.3,-10.741))*.61
    fridge(t,.143*cold,cabinet,148+6*Math.sin(t*1.88))
    cooling(t,.0084*cold,cabinet,99+.15*Math.sin(t*3.23))
    const motor=kind==='laundry'?1:near(-48.1,16.45,3.58)*.43
    const pos=azimuth(-48.53,23.61)
    const throb=Math.sin(t*3.21)*.5+.5
    laundry(t,(.193+.084*throb)*motor,pos,251+161*throb,.067)
    drum(t,.012*throb*motor,pos,86+9*throb)
    if(t>nextWash){
      if(motor>.15){
        rustle(t,148,.563,.297*motor,pos,room,444,1,.066)
        tone(t,107,.234,.026*motor,pos,room,71)
      }
      nextWash=t+1.94
    }
    const busEngine=near(68.81,11.546,8,.36,1.789)
    hum(t,(.012+.0026*Math.sin(t*12.473))*busEngine,azimuth(65.613,11.546),65+.362*Math.sin(t*11.29))
  }
  function tick(t,walk,events,steps){
    ear.move(walk)
    const {kind,level,near,azimuth}=ear
    const slow=t>=nextTick||lastStation!==kind
    for(const e of events)event(t,e)
    for(const step of steps){
      fx.foot(t,step,state.wet*clamp((ear.exposure-.292)*1.493),level>.487,ear.interior)
    }
    const store=ctx.opening>.038
    if(store!==storeOpen){
      storeOpen=store
      const closeness=near(1.6,.083,4.42,0,1.02)
      const pos=azimuth(1.6,.08)
      if(closeness>.02)fx.slide(t,closeness,pos,true)
      if(store&&t>nextChime&&closeness>.1){fx.arrival(t+.143,pos*.51);nextChime=t+2.977}
    }
    rail(t,ctx,ear,slow)
    const shop=ctx.jukebox
    let recordLevel=shop?player(t,shop,ear)||0:0
    const disc=ctx.disc
    if(disc){
      const amount=near(disc.x,disc.z,10.27,disc.y-1.3,.752)*(kind==='house'?1:.097)*(ear.y>2?1:.37)
      if(disc.play)recordLevel=Math.max(recordLevel,amount)
      phonograph(t,disc,amount,azimuth(disc.x,disc.z)*.78)
    }
    streetVolume(mix.street/100,t,.095)
    music.tick(t,ear,recordLevel*Math.min(1,mix.street/35))
    if(slow){
      climate(t);appliances(t);shore.frame(t,state,ear,ctx.gulls)
      nextTick=t+.041;lastStation=kind
    }
  }
  return {master,tick,music:music.status}
}

