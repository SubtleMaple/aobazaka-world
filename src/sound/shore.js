import {clamp,smooth} from '../world/plan.js'
import {quay,sandLine} from '../places/shore/plan.js'

// Two separate breakers listen to the crests used in the foreshore shader.
// Their direction follows the coast as one rounds the point into the harbour.
export function shoreline(kit){
  const {bus,garden,room,rand,rustle,band,noise,tone}=kit
  const tide=band(bus,149,.77,.287)
  const splash=[band(bus,461,.528,.697),band(bus,671,.653,.88)]
  const wash=band(bus,1882,.536,.517,noise)
  const whistle=band(garden,584,3.67,.481)
  const sizzling=band(room,3377,.743,.92,noise)
  const draft=band(room,197,1.04,.457)
  let gull=1.7,ropes=0,pops=0,harbour=4.2
  function cry(t,a,p){
    const k=.88+.19*rand()
    for(const [offset,hz,time,vol] of [[0,1087,.784,1],[.71,831,.51,.623],[1.15,842,.48,.303]]){
      const start=t+offset,f=hz*k,b=vol*a
      tone(start,f*.718,.24,.011*b,p,garden,f,'triangle',.114)
      tone(start+.092,f,time,.022*b,p,garden,f*.704,'triangle',.045)
      tone(start+.117,f*2.02,time*.87,.0048*b,p,garden,f*1.62,'sine',.057)
      rustle(start,f*1.59,time,.044*b,p,garden,f*.97,5,.174)
    }
  }
  function wings(t,a,p){
    for(let i=0;i<5;i++){
      const k=a*(1-.173*i),b=t+i*.284
      rustle(b,1156,.179,k*.109,p,garden,382,.584,.03)
      rustle(b+.089,2314,.122,k*.076,p,garden,934,.768,.046)
    }
    cry(t+.427,.617*a,p)
  }
  function frame(t,state,ear,flock){
    const {x,y,z,near,level,kind,azimuth}=ear
    const east=smooth(81,111,x)*(1-level)
    const inside=kind==='tower'?.241:kind==='arcade'?.5:kind==='tunnel'?.45:kind==='cafe'?.192:1
    const sea=east*inside*(1-smooth(1.5,41,z-quay(x)))*(1-.31*smooth(3,10,y))
    const seaX=clamp(x,104,259),seaZ=Math.min(z-6.8,quay(x)-7)
    const shore=smooth(147,166,x)*smooth(229,217,x)
    const onSand=shore*smooth(-.722,-2.43,y)
    const direction=azimuth(seaX,seaZ)
    const world=state.elapsed
    let wave=0
    for(let i=0;i<2;i++){
      const u=seaX+(i?5.71:-5.71)
      const k=.5+.317*Math.sin(.826*world+u*.27)+.182*Math.sin(1.264*world-u*.233)
      wave+=k*.5
      const pan=azimuth(u,Math.min(z-4,quay(u)-2.42))
      splash[i](t,(.12+.217*k*k)*sea*(.594+.694*onSand),pan*.818,359+477*k,.225)
    }
    tide(t,sea*(.228+.202*wave),direction*.31,129+41*wave,.32)
    const foam=1-smooth(0,14,Math.abs(z-sandLine(x)))
    wash(t,sea*(.012+wave*.038)*(.316+onSand*.543+foam*shore*.456),direction*.647,1133+1171*wave,.275)
    const harbourWall=near(246,-37.89,33,5,4)
    whistle(t,harbourWall*inside*(.02+.073*(.52+.46*Math.sin(.428*t))**2),-.23,619+62*Math.sin(.419*t),.492)
    const grill=near(241.918,17.78,7.37,0,1.571)*(kind==='arcade'?1:.28)
    const side=azimuth(241.918,17.78)
    sizzling(t,.028*grill,side*.739,2743+233*Math.sin(1.927*t))
    draft(t,Number(kind==='tunnel')*.162,.231,179+18*Math.sin(.314*t))
    if(grill>.11&&t>pops){
      rustle(t,1647+rand()*1323,.1,.039*grill,side,room,3239)
      tone(t+.003,486,.056,.006*grill,side,room,1024)
      pops=t+.056+rand()*.381
    }
    if(t>gull&&sea>.13&&state.day>.37){
      let bx=seaX+rand()*31-15.5,bz=seaZ-4.3,best=46
      for(const [u,h,v] of flock??[]){
        const d=Math.hypot(u-x,h-y,v-z)
        if(d<best){bx=u;bz=v;best=d}
      }
      cry(t,sea*(.49+.45*rand())*state.day*(1-.63*state.rain),azimuth(bx,bz))
      gull=t+6.46+rand()*14.64
    }
    const boats=near(229.35,-19.91,25,-1.804,6)
    if(boats>.011&&t>ropes){
      const pan=azimuth(rand()>.5?225.377:233.668,z+.531)
      const a=(.27+.57*rand())*boats
      rustle(t,449,.618,.137*a,pan,garden,148,.76,.113)
      tone(t,217,.37,.024*a,pan,garden,154,'triangle',.067)
      tone(t+.329,331,.514,.009*a,pan,garden,624,'triangle',.133)
      rustle(t+.437,873,.759,.095*a,pan,garden,263,.69,.184)
      ropes=t+1.31+rand()*4.47
    }
    if(sea>.22&&t>harbour){
      const pan=azimuth(232,-84),f=138.6+rand()*6
      for(const [i,v] of [[1,.012],[2,.004],[3,.0035],[4.02,.00084],[5,.00062]]){
        tone(t,f*i,5.443,v*sea,pan,garden,f*i*.986,'sine',1.579)
      }
      harbour=t+31+rand()*49
    }
  }
  function brew(t,a,p){
    for(const [hz,v] of [[1466,.02],[3292,.006],[721,.009]]){
      tone(t,hz,.571,a*v,p,room)
      tone(t+.116,hz*.962,.46,a*v*.64,p,room)
    }
    for(let i=0;i<18;i++){
      const at=t+.119+i*.361
      const k=a*Math.min(1,(i+1)*.16,(18-i)*.22)
      rustle(at,1766+rand()*731,1.116,k*.043,p,room,3164,.55,.433)
      rustle(at,422,1.29,k*.093,p,room,716,.657,.473)
      for(let j=0;j<4;j++){
        const f=267+rand()*424
        tone(at+.343*rand(),f,.12,k*.013,p,room,f*(1.34+.27*rand()),'sine',.019)
      }
    }
    for(const k of [1,2.12])tone(t+6.91,k*1037,.769,.019*a/k,p,room)
  }
  function scope(t,a,p){
    tone(t,1138,.188,.017*a,p,bus,759)
    rustle(t,738,.372,.123*a,p,bus,253,1.123,.089)
    tone(t+.147,172,.137,.017*a,p,bus,106)
  }
  return {frame,scope,brew,wings}
}

