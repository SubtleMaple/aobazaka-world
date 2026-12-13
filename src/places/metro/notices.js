import {group,box,panel,paint,M,HALF,random} from '../../kit.js'
import {circle,line,rectangle,text,poly,serif,travelPrint} from '../../world/graphics.js'
import {COAST,clamp} from '../../world/plan.js'

const carbon='#172b35',gold='#ffcd45',ivory='#fff5d9',moss='#204544',vermillion='#d45a38',bone='#f8efdc'

// A small local poster series for the cards strung across the aisle.
// At normal eye height the lower edge remains above the view ahead.
function banner(index){
  return paint(992,272,(c,w,h)=>{
    const r=random(6913+74*index)
    const sea=index===0,hot=index===1,vinyl=index===2
    const paper=[ivory,'#abd4d5','#ef9978','#b8ce9c'][index]
    const ink=[moss,'#123449','#392645',moss][index]
    const accent=['#c85337','#da4b2c','#92364a','#f3db72'][index]
    rectangle(c,0,0,w,h,paper)
    rectangle(c,0,0,17,h,accent)
    if(vinyl){
      rectangle(c,684,0,w,h,'#eeb761')
      for(let j=0;j<14;j++)rectangle(c,684+j*23,0,4,h,ivory)
      circle(c,827,186,182,ink)
      for(let j=0;j<23;j++){
        c.strokeStyle=j%4?'#56314b':'#875263';c.lineWidth=2.5
        c.beginPath();c.arc(827,186,75+j*4.36,0,Math.PI*2);c.stroke()
      }
      circle(c,827,186,64,gold);circle(c,827,186,48,accent);circle(c,827,186,6,ivory)
      rectangle(c,78,196,442,4,ink)
      text(c,'33  ⅓     /     STEREO      •      LISTENING ROOM',77,228,23,ink,561,'left','Georgia')
    }else if(hot){
      circle(c,754,92,61,vermillion)
      for(let i=1;i<5;i++)rectangle(c,543-i*21,101+i*10,270+i*9,4,ivory)
      const ridge=[[409,251],[600,197],[680,158],[797,117],[823,78],[864,78],[893,104],[992,158],[992,279],[386,279]]
      poly(c,ridge,'#38578a')
      poly(c,[[754,133],[797,117],[823,78],[864,78],[893,104],[967,143],[880,119],[861,139],[841,109],[826,135],[813,121]],bone)
      for(let i=0;i<5;i++){
        const pts=Array.from({length:89},(_,j)=>[j*14,222+i*11+Math.sin(j*.41+i)*8])
        poly(c,[[0,300],...pts,[1091,300]],i%2?'#297ca1':ink)
        line(c,pts,ivory,3)
      }
      text(c,'緑町　・　年中無休　　入浴無料',72,183,27,ink,431,'left')
    }else if(sea){
      circle(c,762,86,71,accent)
      for(const [x,y] of [[583,91],[881,54],[611,67]]){
        line(c,[[x-28,y-6],[x-12,y-5],[x,y+6],[x+14,y-5],[x+31,y-4]],ink,4)
      }
      poly(c,[[489,239],[624,184],[682,199],[731,178],[769,193],[992,79],[992,290],[412,290]],'#518d89')
      rectangle(c,17,225,w,49,'#216176')
      for(let j=0;j<36;j++)rectangle(c,410+r()*551,228+r()*42,9+r()*68,2,ivory)
      poly(c,[[642,245],[851,179],[992,145],[992,293],[601,295]],ink)
      poly(c,[[871,198],[891,52],[924,52],[946,198]],bone)
      rectangle(c,886,91,44,21,accent);rectangle(c,878,157,61,20,accent)
      rectangle(c,880,49,56,9,ink);rectangle(c,890,25,35,25,ink);rectangle(c,896,31,23,17,gold)
      poly(c,[[881,25],[907,7],[933,25]],ink)
      text(c,'Q15    水ノ宮駅　 B1出口',74,188,27,ink,496,'left')
      text(c,'M I Z U N O M I Y A     •     S E A S I D E',71,250,19,ivory,472,'left','Arial')
    }else{
      circle(c,797,126,113,ivory)
      for(let i=0;i<3;i++){
        const pts=Array.from({length:42},(_,j)=>[415+j*16,125+i*52+Math.sin(.17*j+i*.67)*40+16*r()])
        poly(c,[[411,317],...pts,[1075,312]],['#a4b28b','#4e7966',ink][i])
      }
      for(let j=0;j<2;j++){
        const x=714+j*146
        poly(c,[[x,98],[x+13,98],[x+27,262],[x-21,262]],vermillion)
      }
      for(const y of [87,119])rectangle(c,676,y,234,14,vermillion)
      poly(c,[[654,67],[791,80],[932,67],[923,88],[790,94],[665,88]],carbon)
      rectangle(c,779,95,25,41,gold)
      text(c,'青葉坂駅　　川沿いの散歩道',74,208,26,ink,442,'left')
    }
    text(c,['海を、見に。','富士乃湯','青葉レコード','八幡の森へ'][index],69,112,85,ink,508,'left',serif,900)
    text(c,['AOBA LINE  //  海岸旅行','ゆ　　緑 町 の 足 湯','AOBA  RECORDS     •     45','青 葉 八 幡 宮'][index],74,36,26,ink,516,'left')
    for(let j=0;j<1543;j++)rectangle(c,r()*w,r()*h,1.6+r()*3,1.8,r()>.42?'#f6ecc81e':'#311c231a')
    c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(1,1,w-2,h-2)
  })
}
function paintRoute(tex,train,prog){
  const c=tex.image.getContext('2d')
  const w=tex.image.width,h=tex.image.height
  rectangle(c,0,0,w,h,'#f7f5e9')
  rectangle(c,0,0,197,h,carbon)
  circle(c,49,h/2,35,gold)
  text(c,'Q',49,h/2,45,carbon,55)
  text(c,'青葉線',138,51,31,ivory,103)
  text(c,'AOBA',138,88,21,gold,97)
  text(c,'青葉坂',285,40,42,moss,148);text(c,'水ノ宮',931,40,42,moss,151)
  text(c,'Aobazaka',285,109,26,carbon,137);text(c,'Mizunomiya',931,109,25,carbon,151)
  rectangle(c,217,68,775,14,'#eab126')
  const here=train.station?1:0
  for(const i of [0,1]){
    const x=285+i*646
    circle(c,x,75,17,carbon);circle(c,x,75,10,i===here&&train.velocity<.06?vermillion:ivory)
  }
  const u=285+646*prog
  c.save();c.translate(u,75);if(here)c.scale(-1,1)
  poly(c,[[-19,-17],[23,0],[-19,17],[-12,0]],vermillion);c.restore()
  text(c,'Q14',397,38,31,carbon,74);text(c,'Q15',818,38,31,carbon,76)
  rectangle(c,472,16,271,43,carbon)
  text(c,here?'◀　青葉坂ゆき':'水ノ宮ゆき　▶',607,38,30,gold,251)
  text(c,'川　　｜　　八幡隧道　　｜　　海',613,109,22,moss,409)
  tex.needsUpdate=true
}
function paintDisplay(tex,train,ext){
  const c=tex.image.getContext('2d'),w=tex.image.width,h=tex.image.height
  const home=train.station,lang=home?'青葉坂':'水ノ宮'
  const arriving=train.mode==='arriving',stopped=['hold','stopped','dwell','opening'].includes(train.mode)
  const warn=train.mode==='bell'||train.mode==='closing'
  rectangle(c,0,0,w,h,'#0a1717')
  if(ext){
    text(c,'Q   急 行   '+lang,w/2,h/2,83,'#ffb550',w-47)
  }else{
    const local=stopped?(home?'水ノ宮':'青葉坂'):lang
    const index=stopped?home:1-home
    const status=warn?'ご注意':stopped?'ただいま':arriving?'まもなく':'次は'
    text(c,status,112,61,51,warn?'#ff8654':'#8bf8ae',193)
    text(c,warn?'ドアが閉まります':local,387,58,68,'#ffc96c',313)
    if(!warn){
      rectangle(c,579,19,141,74,'#ffcc39')
      text(c,index?'Q15':'Q14',650,56,55,'#142124',129)
      text(c,index?'Mizunomiya':'Aobazaka',888,59,43,'#fbf3cb',263)
    }else text(c,'Doors closing',805,56,44,'#ff946b',366)
  }
  for(let x=0;x<w;x+=5)rectangle(c,x,0,1,h,'#00000067')
  for(let y=0;y<h;y+=5)rectangle(c,0,y,w,1,'#00000067')
  tex.needsUpdate=true
}


function dynamic(w,h){
  const q=paint(w,h,()=>{})
  q.userData.changing=true
  return q
}
export function carNotices(){
  const led=dynamic(720,112),route=dynamic(1034,128),screen=dynamic(1040,112)
  const cards=[0,1,2,3].map(banner)
  const plate=paint(298,79,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#f3ead3')
    rectangle(c,0,0,64,h,vermillion)
    text(c,'!',32,42,62,bone,49)
    text(c,'ドアにご注意',182,22,28,carbon,222)
    text(c,'Stand clear of doors',181,58,19,carbon,225)
  })
  const label=paint(212,109,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#233c5a')
    for(let j=0;j<3;j++){
      c.save();c.translate(j*67+38,33)
      circle(c,0,-15,8,ivory)
      line(c,[[-17,14],[0,14],[1,23],[20,23]],ivory,6)
      line(c,[[0,-5],[-2,13],[14,14],[19,29]],ivory,7)
      if(j===0)circle(c,7,6,9,gold)
      if(j===1)line(c,[[6,0],[20,4],[20,33]],gold,4)
      if(j===2)circle(c,8,-1,5,gold)
      c.restore()
    }
    text(c,'優  先  席',w*.5,87,31,ivory,w-13)
  })
  function gallery(parent,role){
    const car=group(parent)
    for(const [i,x] of [-5.34,-1.518,.875,4.994].entries()){
      const g=group(car,x,3.17,0)
      g.rotation.y=HALF
      box(g,1.115,.021,.043,0,.142,0,M.iron)
      box(g,1.04,.278,.004,0,-.002,0,bone)
      box(g,1.044,.008,.009,0,-.143,0,M.steel)
      for(const s of [-1,1]){
        const id=(i+(s<0?2:0)+(role==='middle'?1:0))%4
        panel(g,1.04,.277,0,-.003,s*.0031,cards[id],s>0?0:Math.PI,0,.273)
      }
    }
    for(const s of [-1,1]){
      const u=group(car)
      if(s>0)u.rotation.y=Math.PI
      for(const x of [-6.36,-2.12,2.12,6.36]){
        box(u,1.308,.149,.041,x,3.113,-1.297,M.iron)
        panel(u,1.202,.132,x,3.113,-1.274,screen,0,0,.924)
        for(const k of [-1,1]){
          box(u,.044,.118,.007,x+k*.622,3.113,-1.274,carbon)
          for(let l=-2;l<=2;l++)box(u,.024,.003,.003,x+k*.622,3.113+l*.018,-1.268,M.steel)
          box(u,.049,.013,.386,x+k*.646,1.148,-1.118,gold)
        }
        box(u,1.276,.009,.044,x,1.148,-1.299,gold)
      }
      for(const x of [-4.24,0,4.24]){
        for(const k of [-1,1]){
          const v=x+k*1.249
          for(const h of [2.29,2.954])box(u,.069,.02,.068,v,h,-.757,carbon)
          box(u,.034,.537,.046,v,2.623,-.757,'#d59223')
        }
      }
      panel(u,.31,.159,s*4.735,2.113,-1.402,label,0,0,.271)
    }
    for(const j of [-1,1]){
      const q=group(car,j*(role==='lead'&&j>0||role==='tail'&&j<0?7.162:8.694),0,0)
      q.rotation.y=-HALF*j
      for(const s of [-1,1]){
        const x=s*.889
        box(q,.621,.907,.021,x,2.446,0,M.iron)
        panel(q,.59,.873,x,2.446,.012,travelPrint((j===1?2:0)+(s>0?1:0)),0,0,.239)
        for(const y of [3.094,3.14,3.186])box(q,.461,.024,.018,x,y,.008,M.iron)
      }
      if(role==='middle'||j<0){
        box(q,.901,2.065,.022,0,2.193,.021,M.iron)
        box(q,.815,1.963,.038,0,2.193,.037,M.steel)
        box(q,.641,.937,.043,0,2.478,.047,carbon,.042)
        box(q,.081,.029,.087,.273,1.862,.087,M.chrome)
        box(q,.19,.037,.026,.222,1.862,.121,M.iron)
      }
    }
  }
  let last='',lastDot=-1,station=-1
  function update(train){
    const phase=train.station+train.mode
    if(phase!==last){
      if(station!==train.station)paintDisplay(led,train,true)
      paintDisplay(screen,train,false)
      station=train.station
      last=phase
      lastDot=-1
    }
    const dot=Math.round(clamp((train.x-.78)/COAST)*150)
    if(lastDot!==dot){
      paintRoute(route,train,dot/150);lastDot=dot
    }
  }
  return {gallery,led,screen,route,plate,update}
}

