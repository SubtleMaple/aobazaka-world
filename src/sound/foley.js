import {clamp} from '../world/plan.js'

export function foley(kit){
  const {bus,garden,hall,room,tone,rustle,rand}=kit
  function drip(t,a,p,target=bus){
    const pitch=480+rand()*731
    tone(t,pitch,.117,.014*a,p,target,pitch*1.56)
    rustle(t+.011,2340,.113,.023*a,p,target,4517,.691)
  }
  function slide(t,a,p,automatic=false){
    const to=automatic?470:246
    const length=automatic?.51:.362
    rustle(t,automatic?1095:638,length*1.49,.104*a,p,room,to,1.04,.113)
    rustle(t+length*.49,861,.36,.055*a,p,room,451,2,.027)
    tone(t,automatic?213:151,length,.009*a,p,room,automatic?375:185,'triangle',.08)
    tone(t+length,132,.123,.024*a,p,room,91)
    rustle(t+length,370,.144,.11*a,p,room,227)
    if(!automatic)for(let j=0;j<5;j++)rustle(t+j*.071,411,.057,.026*a,p,room,237)
  }
  function chime(t,hz,a,p,out=room,duration=1.632){
    tone(t,hz,duration,.037*a,p,out,hz,'sine',.007)
    tone(t+.003,hz*2.008,duration*.59,.009*a,p,out)
    tone(t+.001,hz*3.998,duration*.37,.005*a,p,out)
  }
  function arrival(t,pan){
    for(const [j,hz] of [659.25,493.88,554.37,369.99].entries())chime(t+j*.178,hz,.67,pan)
  }
  function bell(t,a,p){
    for(const [delay,force] of [[0,1],[.24,.64],[.621,.86],[.911,.33],[1.361,.206]]){
      const at=t+delay
      const strength=force*a
      rustle(at,1994,.255,.064*strength,p,garden,3110)
      rustle(at,597,.236,.162*strength,p,garden,1249)
      const freq=473+rand()*7
      for(const [ratio,amp,len] of [[.5,.027,3.46],[1,.068,3.165],[1.013,.039,2.676],[1.562,.022,2.672],[2.09,.033,1.481],[2.742,.014,1.037],[3.332,.019,.684],[4.139,.015,1.112],[5.181,.008,.664]]){
        tone(at,freq*ratio,len,amp*strength,p,garden)
      }
    }
  }
  function foot(t,{kind,index,pace},wet,subterranean,indoors){
    const out=subterranean?hall:indoors?room:bus
    const p=(index?1:-1)*(.074+rand()*.08)
    const a=clamp(.37+.28*pace,.417,1.18)*(.883+rand()*.152)
    const wood=kind==='wood',hard=['tile','stair','stone','train','bus'].includes(kind)
    const grit=kind==='gravel'||kind==='sand',soft=kind==='tatami'
    const pitch=.919+rand()*.16
    const vol=a*(soft?.44:grit?.65:.92)
    const freq=(wood?154:hard?213:122)*pitch
    const body=wood?.206:hard?.155:.131
    const heel=a*(wood?.048:hard?.033:.026)
    tone(t,freq,body,heel,p,out,freq*.57)
    rustle(t,freq*1.22,.174,.238*vol,p,out,121,.647)
    if(wood){
      tone(t+.004,319*pitch,.116,.017*vol,p,out,272*pitch)
      tone(t+.012,577*pitch,.127,.0091*vol,p,out)
      if(rand()>.72)tone(t+.047,602*pitch,.19,.004*vol,p,room,753*pitch,'triangle',.048)
    }
    if(hard)rustle(t+.004,2178*pitch,.066,.046*a,p,out,1211)
    const toe=.058+rand()*.039
    rustle(t+toe,grit?3314:soft?2003:869,.179,.075*a,p,out,hard?1280:423,.73,.017)
    rustle(t+toe+.026,hard?621:317,.154,.109*vol,p,out,166)
    if(grit)for(let i=0;i<11;i++)rustle(t+rand()*.131,1102+rand()*2601,.046,.033*a,p,out)
    if(wet>.052){
      rustle(t+.013,897,.234,.106*a*wet,p,out,3461,.627,.025)
      for(let j=0;j<4;j++){
        const f=741+rand()*1593
        tone(t+.013+rand()*.153,f,.037+rand()*.087,.004*wet*a,p+rand()*.073,out,f*(1.21+rand()*.32))
      }
    }
  }
  function bamboo(t,a,p){
    rustle(t,688,.147,.174*a,p,garden,1509)
    for(const [delay,hz,len,amp] of [[0,413,.287,.067],[.004,1026,.234,.033],[0,1437,.165,.015],[.052,445,.118,.026],[.118,247,.297,.019]]){
      tone(t+delay,hz,len,amp*a,p,garden,hz*.939)
    }
    drip(t+.73,a,p)
  }
  function bird(t,a,p){
    const pitch=.836+rand()*.253
    const notes=rand()<.5?[[0,1910,2468,.19],[.19,1891,3614,.201],[.381,2768,1757,.233],[.58,2217,2834,.098]]:
      [[0,2468,1638,.29],[.34,2041,3167,.097],[.436,2037,3136,.117],[.561,2027,3195,.141]]
    for(const [d,hz,to,len] of notes){
      tone(t+d,pitch*hz,len,.013*a,p,garden,pitch*to,'sine',len*.22)
      tone(t+d+.003,pitch*hz*1.99,len,.0017*a,p,garden,pitch*to*2,'sine',len*.21)
    }
  }
  function cricket(t,a,p){
    const count=3+Math.floor(rand()*4),pitch=3759+rand()*1232
    for(let j=0;j<count;j++){
      const at=t+j*.13
      for(let i=0;i<4;i++)tone(at+i*.018,pitch,.028,.0041*a,p,bus,pitch*(1+rand()*.021),'sine',.009)
    }
  }
  function transit(t,type,a=1,p=0){
    if(type==='gate'){
      tone(t,1148,.112,.024*a,p,hall,1159,'sine',.029)
      tone(t+.083,1538,.127,.022*a,p,hall,1538,'sine',.024)
      rustle(t+.045,737,.198,.087*a,p,hall,373)
    }else if(type==='opening'||type==='closing'){
      rustle(t,670,.663,.144*a,p,hall,2132,.72,.079)
      rustle(t+.242,384,1.571,.19*a,p,hall,178,.926,.183)
      tone(t+.172,type==='opening'?221:377,1.342,.017*a,p,hall,type==='opening'?447:217,'triangle',.31)
      const dt=type==='opening'?1.549:1.332
      rustle(t+dt,243,.242,.347*a,p,hall,132)
      tone(t+dt,112,.301,.043*a,p,hall,73)
    }else if(type==='bell'){
      for(const [i,hz] of [783.99,659.25,587.33,493.88,587.33,392].entries())chime(t+.218*i,hz,.81*a,p,hall,1.484)
    }else if(type==='stopped'){
      rustle(t,2686,1.318,.104*a,p,hall,446,.79,.096)
      tone(t,122,.577,.036*a,p,hall,74)
    }else if(type==='till'){
      rustle(t,468,.113,.056*a,p,room,188)
      for(const [hz,k,d] of [[1190,.027,2.071],[1204,.018,1.527],[2593,.009,1.61],[3661,.006,.818]]){
        tone(t+.049,hz,d,k*a,p,room)
      }
    }else if(type==='tram'){
      // A pair of strikes on the brass gong with a beating upper partial.
      rustle(t,471,.113,.063*a,p,room,193)
      for(const [delay,g] of [[.043,1],[.317,.79]]){
        rustle(t+delay,953,.07,.067*a*g,p,room,382)
        for(const [hz,amp,len] of [[587,.033,2.19],[871,.011,.64],[1139,.017,1.781],[1144,.012,1.452],[1975,.009,1.117],[2776,.008,.498]]){
          tone(t+delay,hz,len,amp*a*g,p,room)
        }
      }
    }else if(type==='bus'){
      chime(t,698.46,a,p);chime(t+.38,523.25,a,p,room,2.39)
      rustle(t,1212,.078,.089*a,p,room,238)
    }
  }
  function tap(t,a,p){
    rustle(t,246,.163,.11*a,p)
    tone(t,482,.131,.035*a,p,bus,271)
    for(let j=0;j<18;j++){
      const at=t+.071+j*.291
      rustle(at,788+rand()*337,.942,.113*a,p,bus,1661,.51,.324)
      if(j%2===0)drip(at+rand()*.236,a,p)
    }
  }
  function fish(t,a,p){
    for(let i=0;i<18;i++){
      const at=t+rand()*(i<6?.42:4.33)
      drip(at,.81*a,p+rand()*.26-.13)
      rustle(at,794,.24,.06*a,p,garden,1337,.52,.056)
    }
  }
  function meow(t,a,p,visit){
    // A pitched call with a breathy onset, two moving formants and a
    // dropping tail. Use a continuous pitch envelope to avoid clicks.
    const speed=visit%2?1:.813
    const root=visit%2?401:439
    const {pan,gain}=kit
    const mix=pan(room,p),ctx=mix.context
    for(const [i,v] of [[1,.031],[2,.018],[3,.007],[4,.0032],[6,.0024]]){
      const out=gain(mix)
      const source=ctx.createOscillator()
      source.connect(out)
      out.gain.setValueAtTime(0,t)
      source.frequency.setValueAtTime(root*i*.9,t)
      for(const [at,n,am] of [[0,.897,0],[.038,1.136,.42],[.119,1.294,1],[.204,1.316,.94],
        [.251,1.307,.937],[.284,1.332,.78],[.351,1.248,.783],[.451,1.191,.633],
        [.543,.908,.265],[.639,.82,.04],[.704,.736,0]]){
        const tone=Math.sin(39.4*at+.761)*.011
        const k=i===1?.5+at:i===2?1.19-at*.648:i===3?.63+Math.sin(at*5.73)*.544:1-at
        source.frequency.linearRampToValueAtTime(root*i*(n+tone),t+speed*at)
        out.gain.linearRampToValueAtTime(a*v*am*k,t+at*speed)
      }
      source.start(t);source.stop(t+.712*speed)
    }
    rustle(t+.018,2721,.414,.016*a,p,room,1368,1.829,.114)
    rustle(t+.437*speed,447,.321,.027*a,p,room,223,1.521,.088)
  }
  return {meow,drip,slide,arrival,bell,foot,bamboo,bird,cricket,transit,tap,fish}
}

