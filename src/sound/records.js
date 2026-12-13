import {clamp} from '../world/plan.js'

// Original records in a window-side shop. Rows hold a four-note piano
// voicing, an eight-pulse melody and, optionally, a bass pick-up. Zero rests.
const shore=[
  [[41,52,57,60,67],[69,0,72,74,0,72,69,67],45],
  [[40,50,55,59,64],[67,0,64,62,0,0,0,60],40],
  [[38,48,53,57,64],[62,65,69,0,0,67,65,62],38],
  [[36,47,52,55,62],[64,0,59,60,0,0,59,0],36],
  [[34,45,50,53,60],[62,0,65,69,0,65,62,60],38],
  [[33,43,48,52,58],[60,0,64,67,0,0,65,64],37],
  [[38,48,53,57,64],[62,0,65,69,72,0,74,0],38],
  [[36,46,50,53,60],[72,0,0,67,69,0,64,67],40]
]
const express=[
  [[40,50,55,59,66],[0,64,67,71,74,0,71,67],38],
  [[45,55,59,61,66],[69,0,61,66,0,64,0,61],43],
  [[38,48,53,57,64],[62,0,65,69,72,0,74,0],41],
  [[43,53,57,59,64],[71,0,0,67,69,0,62,60],35],
  [[36,47,52,55,62],[59,60,62,64,67,0,64,62],40],
  [[41,52,57,60,67],[65,0,0,60,64,0,65,69],39],
  [[42,52,57,60,66],[0,66,0,69,72,0,66,64],42],
  [[35,45,51,55,60],[63,0,60,59,0,0,62,63],39]
]
const august=[
  [[37,48,53,56,63],[65,0,68,0,0,72,0,70],39],
  [[39,53,58,63,66],[68,0,66,65,0,63,0,0],43],
  [[41,51,56,60,65],[60,0,0,63,0,65,0,68],37],
  [[34,44,50,53,60],[70,0,72,73,0,70,0,68],38],
  [[39,49,54,58,65],[66,0,70,73,0,78,0,77],44],
  [[44,54,60,63,68],[75,0,72,0,0,68,70,72],44],
  [[37,48,53,56,63],[73,0,68,0,65,0,63,65],41],
  [[44,54,56,60,63],[63,0,60,0,0,63,0,0],36]
]
const records=[shore,express,august]
const hz=note=>440*2**((note-69)/12)
export function recordShop(kit){
  const {gain,pan,filter,mod,room,band,noise,rustle,tone,rand}=kit
  const balance=pan(room),channel=gain(balance),toneArm=filter(channel,'lowpass',4000,-3)
  const music=filter(toneArm,'highpass',56,-3)
  const volume=mod(channel.gain,.002),direction=mod(balance.pan,.019),muffle=mod(toneArm.frequency,18)
  const crackle=band(music,1514,.616,.752,noise)
  let last=0,start=0,cursor=0,scratch=0
  function keys(t,n,a,len,side,lead=false){
    const f=hz(n)*(1+.0017*Math.sin(3.49*t))
    tone(t,f,len,a,side,music,f*.999,'sine',.012)
    tone(t+.006,f*1.003,len*.82,a*.171,side,music,f,'sine',.026)
    tone(t,f*2.007,len*.484,a*(lead?.309:.182),side,music)
    tone(t,f*4.023,.557,a*.074,side,music)
    if(!lead)return
    tone(t,f*3.001,len*.611,a*.055,side,music)
    tone(t+.037,f*1.998,len*1.21,a*.089,side,music,f*2.006,'sine',.081)
    rustle(t,1801,.133,a*.219,side,music,855)
  }
  function pulse(k,pos,at,beat){
    const bar=Math.floor(pos/8),i=pos%8,repeat=Math.floor(bar/8)%2
    const [chord,melody,pickup]=records[k][bar%8]
    const fast=k===1,latin=k===2
    const len=beat*4.61
    if(!i||i===4||i===7&&bar%2===1){
      const root=i===7?pickup:!i?chord[0]:chord[0]+(latin?7:12)
      const f=hz(root)
      tone(at,f,len*1.244,.078,-.144,music,f*.985,'triangle',.034)
      tone(at,f*2.002,len*.69,.027,-.061,music,f*1.998,'sine',.023)
      rustle(at,277,.159,.048,-.097,music,126)
    }
    if((latin?i===0||i===3||i===6:i===0||i===5)||(fast&&i===2)){
      for(let j=1;j<=4;j++)keys(at+.008*j,chord[j],.021-(j-1)*.002,len*(i?.98:1.713),-.267+j*.076)
    }
    const note=melody[i]
    if(note){
      const sustain=melody[i+1]?.931:1.413
      const accent=i===0||i===4?1.097:.884
      keys(at+.019,note,.051*accent,len*sustain,.169,true)
      if(repeat&&i%2===0){
        keys(at+.081,note-(latin?12:0),.023*accent,len*1.517,-.336)
        if(note>66&&i===4)keys(at+beat*.261,chord[3]+12,.017,len*.813,-.346)
      }
    }
    const lateral=.331+rand()*.071
    if(i===0||i===4||fast&&i===7){
      tone(at,111,.344,.039,0,music,51)
      rustle(at,481,.118,.094,0,music,109)
    }
    if(i===2||i===6){
      rustle(at+.014,1781,.384,fast?.079:.042,-.413,music,897,.573,.033)
      tone(at+.014,193,.135,.013,-.342,music,161)
    }
    if(i%2===0||fast||i===3||i===7){
      rustle(at,6412,i===3?.379:.151,i%2?.024:.018,lateral,music,4287,.66,.013)
    }
  }
  return (t,state,ear)=>{
    const {count,selection,x,z}=state
    if(!count&&!last)return
    const inside=ear.kind==='records'
    const a=ear.near(x,z,14.97,.132,2.11)*(inside?1:.143)
    const p=ear.azimuth(x,z)*.521
    if(count!==last){
      last=count;cursor=0;start=t+.32;scratch=t+.138
      rustle(t+.1,1641,.348,.076*a,p,room,578,.687,.047)
      tone(t,233,.091,.021*a,p,room,172)
    }
    volume(selection?clamp(a):0,t,.124)
    if(!selection)return
    const k=selection-1,beat=30/[79,117,94][k]
    if(a<.01){
      cursor=Math.max(0,Math.ceil((t-start)/beat))
      return
    }
    muffle(inside?4688:1312,t,.09)
    direction(p,t,.113)
    crackle(t,.013)
    if(t>=scratch){
      rustle(t,3176,.028,.036,-.174,music,2271)
      scratch=t+1.8
    }
    // A small amount of swing on the offbeats of the express.
    const time=()=>start+(cursor+(cursor%2)*[.022,.172,0][k])*beat
    while(t+.064>=time()){
      pulse(k,cursor,Math.max(t,time()),beat)
      cursor++
    }
    return a
  }
}

