import * as T from 'three'
import {box,cyl,rod,mesh,panel,group,paint,freeze,metal,HALF,M} from '../kit.js'
import {rectangle,text,circle,line,badge,board,practical} from '../world/graphics.js'
import {infrastructure} from '../districts/seven-rain/street.js'
import {basket} from './shore/fishing.js'
import {streetlamp,cone} from '../world/streetkit.js'

const paper='#f3ead6',cream='#eae3ca',slate='#263440',iron=metal('#9a9d9e',.36,.42)
const charcoal=metal('#32373e',.73,.16),rubber=M.rubber,warning='#f1b52b',red='#b62922',ink='#2d343b'
const seal=metal('#404147',.58,.24),lens=metal('#d4e3d6',.21,.58)
const glass=new T.MeshStandardMaterial({color:'#344960',roughness:.182,metalness:.325,transparent:true,opacity:.427,depthWrite:false,side:T.DoubleSide})
const tire=new T.TorusGeometry(.205,.084,8,20)
const steering=new T.TorusGeometry(.166,.017,6,16)
const pi=Math.PI
function plate(index,east,commercial){
  return paint(330,165,(c,w,h)=>{
    const a=commercial?'#28292a':'#f9c72c',b=commercial?'#ffc433':'#293038'
    rectangle(c,0,0,w,h,a)
    c.strokeStyle=b;c.lineWidth=3;c.strokeRect(5,5,w-10,h-10)
    text(c,(east?'湘 南':'練 馬')+'   '+(commercial?'480':'580'),165,35,36,b,204)
    text(c,commercial?'り':'す',36,104,35,b)
    text(c,['62-45','19-36','44-12','38-50','23-28','67-81','30-07','81-63','95-26'][index],179,105,91,b,227,'center','Arial')
    for(const x of [29,301])circle(c,x,33,7,'#9e9985')
  })
}
function wheels(p){
  for(const s of [-1,1])for(const z of [1.086,-1.021]){
    const w=group(p,.647*s,.289,z)
    w.rotation.y=s*HALF
    mesh(w,tire,0,0,0,rubber)
    cyl(w,.236,.113,0,0,.005,rubber,18).rotation.x=HALF
    cyl(w,.159,.155,0,0,-.011,iron,16).rotation.x=HALF
    cyl(w,.121,.016,0,0,.071,seal,16).rotation.x=HALF
    cyl(w,.057,.028,0,0,.084,iron,10).rotation.x=HALF
    for(let i=0;i<6;i++){
      const a=i*pi/3
      const g=group(w,0,0,.083);g.rotation.z=a
      box(g,.043,.097,.018,0,.079,0,iron)
      cyl(g,.01,.013,0,.04,.023,charcoal,5).rotation.x=HALF
    }
    box(w,.058,.202,.144,.324*s,-.038,0,charcoal)
  }
}
function seats(p){
  for(const i of [-1,1]){
    const x=i*.346
    box(p,.516,.259,.56,x,.798,.881,ink,.032)
    box(p,.542,.632,.134,x,.985,.535,slate,.029).rotation.x=-.146
    for(const s of [-1,1])cyl(p,.013,.17,x+.091*s,1.307,.492,iron,6)
    box(p,.298,.217,.13,x,1.411,.467,ink,.04)
  }
  box(p,1.394,.119,.343,0,.983,1.352,charcoal,.02)
  rod(p,[-.35,.761,1.393],[-.35,1.155,1.138],.034,seal,8)
  mesh(p,steering,-.35,1.164,1.141,rubber).rotation.x=-.68
  box(p,.314,.043,.039,-.35,1.165,1.138,slate)
  box(p,.086,.075,.046,-.35,1.158,1.128,rubber,.009)
  box(p,.213,.071,.036,0,1.568,1.299,ink,.009)
  cyl(p,.014,.122,0,1.634,1.305,rubber,6)
}
function bed(p,fish){
  box(p,1.346,.097,1.839,0,.674,-.686,iron)
  for(let i=-5;i<=5;i++)box(p,.071,.033,1.817,i*.112,.731,-.68,'#7c858b')
  for(const s of [-1,1]){
    box(p,.064,.421,1.897,s*.69,.885,-.689,paper)
    for(const y of [.694,.876,1.073])box(p,.077,.042,1.871,s*.701,y,-.692,paper)
    for(const z of [-1.516,-.706,.154]){
      box(p,.043,.073,.147,s*.739,.706,z,iron)
      rod(p,[s*.734,.773,z-.041],[s*.757,.691,z+.051],.014,slate,6)
    }
    for(const z of [-1.608,.234])box(p,.036,.401,.046,s*.716,.879,z,seal)
  }
  box(p,1.417,.409,.054,0,.882,-1.613,paper)
  for(const y of [.702,1.053])box(p,1.439,.043,.046,0,y,-1.646,paper)
  for(const x of [-.461,.461])box(p,.256,.094,.025,x,.732,-1.674,iron)
  box(p,1.309,.58,.064,0,.953,.246,cream)
  for(let j=-2;j<=2;j++)box(p,.031,.661,.045,j*.264,1.433,.231,iron)
  box(p,1.294,.052,.046,0,1.751,.229,iron)
  if(fish){
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const rack=group(p,(i-.5)*.608,.754,-.251-j*.858);rack.rotation.y=HALF
      basket(rack,0,0,0,i?'#e09722':'#31707c')
      if(i!==j)basket(rack,0,.314,0,j?'#7bb2a7':'#c98826')
    }
    // Tie each row over the lip of the higher crate and back down to
    // the opposite side of the bed, keeping both rope ends on a hook.
    for(const s of [-1,1]){
      const z=s>0?-.251:-1.109
      const path=[[-.751,.892],[-.751,1.105],[-.704,1.126],[.037,1.398],
        [.561,1.398],[.705,1.128],[.751,1.106],[.751,.892]]
      const at=([x,y])=>[s*x,y,z]
      for(let i=1;i<path.length;i++)rod(p,at(path[i-1]),at(path[i]),.019,'#b49267',8)
      for(const x of [-.745,.745])box(p,.061,.078,.084,x,.896,z,iron,.012)
    }
  }else{
    for(const [x,z,w,d,h] of [[.271,-.545,.698,.733,.466],[-.301,-1.274,.61,.576,.38],[-.316,-.307,.371,.486,.632]]){
      box(p,w,h,d,x,.743+h*.5,z,'#b58351')
      box(p,.056,h+.009,d+.007,x,.746+h*.5,z,'#dec5a4')
      box(p,.209,.115,.009,x-.064,.755+h*.6,z-d/2-.004,'#fff2cd')
    }
  }
}
function body(p,color,service,truck,contents){
  box(p,1.439,.384,1.174,0,.468,.044,color)
  box(p,1.374,.271,2.971,0,.379,.032,charcoal)
  box(p,1.415,.135,3.174,0,.657,.008,color)
  // A solid block here used to fill the footwells and bury the seats.
  // Keep the body panels outside the cabin and glaze each opening once.
  box(p,1.371,.408,.135,0,.828,1.543,color,.026)
  for(const z of [-1.51,1.493])box(p,1.397,.417,.246,0,.473,z,color,.037)
  wheels(p)
  seats(p)
  const rear=truck?.313:-1.584
  const length=1.38-rear
  box(p,1.435,.111,length+.083,0,1.732,1.376-length*.5,truck?color:paper,.041)
  box(p,1.394,.175,length+.167,0,1.627,1.423-length*.5,color,.026)
  mesh(p,new T.PlaneGeometry(1.321,.664),0,1.322,1.495,glass).rotation.x=-.289
  box(p,1.456,.062,.116,0,1.004,1.565,color,.017)
  for(const s of [-1,1]){
    box(p,.068,.414,1.269,.6985*s,.832,.972,color,.019)
    box(p,.076,.701,.092,.667*s,1.335,1.492,color,.017).rotation.x=-.289
    box(p,.084,.726,.103,s*.674,1.311,.387,color)
    const sideWindow=new T.Shape()
    sideWindow.moveTo(-.571,-.304)
    sideWindow.lineTo(.584,-.304);sideWindow.lineTo(.396,.304)
    sideWindow.lineTo(-.571,.304);sideWindow.closePath()
    mesh(p,new T.ShapeGeometry(sideWindow),s*.676,1.311,.984,glass).rotation.y=-HALF
    box(p,.044,.03,1.091,s*.696,1.034,.914,charcoal)
    for(const z of [.356,1.401])box(p,.014,.354,.014,s*.735,.823,z,seal)
    box(p,.024,.031,.162,s*.738,.935,.549,iron,.009)
    box(p,.037,.063,.943,s*.73,.533,.033,seal)
    rod(p,[s*.684,1.149,1.378],[s*.838,1.243,1.389],.023,rubber,7)
    box(p,.163,.202,.086,s*.846,1.276,1.401,seal,.023)
    box(p,.137,.163,.041,s*.846,1.276,1.365,iron,.021)
    const u=.32*s
    rod(p,[u-.228,1.024,1.619],[u+.129,1.177,1.565],.013,ink,5)
    rod(p,[u-.096,1.114,1.587],[u+.285,1.211,1.557],.015,rubber,6)
  }
  if(service){
    const name=service==='post'?'〒　郵 便':service==='fish'?'水ノ宮漁協':'緑町青果店'
    const mark=badge(name,'',service==='post'?red:paper,service==='post'?paper:'#245260',{ratio:3.374,rim:false})
    for(const s of [-1,1])panel(p,.713,.209,s*.736,.786,.883,mark,s*HALF)
  }
  if(truck){
    box(p,1.413,.427,.094,0,.935,.34,color)
    mesh(p,new T.PlaneGeometry(1.378,.56),0,1.363,.348,glass)
    bed(p,contents)
  }else{
    const postal=service==='post'
    mesh(p,new T.PlaneGeometry(1.346,.641),0,1.31,-1.593,glass)
    for(const s of [-1,1]){
      box(p,.073,.412,1.982,.695*s,.817,-.626,color,.019)
      box(p,.083,.723,.086,.67*s,1.29,-1.562,color)
      box(p,.009,.357,.012,s*.735,.815,-.696,seal)
      box(p,.021,.031,.154,s*.737,.929,.161,ink)
      box(p,.016,.027,1.946,s*.735,.657,-.633,iron)
      box(p,.019,.036,.912,s*.733,.917,-1.132,seal)
      if(postal){
        box(p,.072,.624,1.893,s*.678,1.317,-.585,color)
        panel(p,1.336,.442,s*.717,1.288,-.657,badge('ゆ う パ ッ ク','JP   ・   AOBAZAKA',red,paper,{ratio:3.026,rim:false}),s*HALF)
        box(p,.027,.046,1.907,.733*s,.805,-.634,cream)
      }else{
        box(p,.083,.723,.086,.67*s,1.29,-.641,color)
        for(const [from,to] of [[-1.526,-.675],[-.605,.349]]){
          mesh(p,new T.PlaneGeometry(to-from,.56),s*.676,1.285,(from+to)/2,glass).rotation.y=s*HALF
        }
        box(p,.296,.173,.117,s*.339,1.266,-.731,slate,.039)
      }
    }
    if(!postal){
      box(p,1.026,.217,.581,0,.806,-.481,slate,.031)
      box(p,1.172,.483,.139,0,.957,-.729,ink,.027)
    }
    box(p,1.354,.084,.13,0,1.642,-1.607,color)
    box(p,1.442,.422,.069,0,.818,-1.614,color,.027)
    box(p,.248,.042,.057,0,.899,-1.656,seal)
    rod(p,[.336,1.017,-1.628],[-.194,1.171,-1.631],.017,ink,7)
    box(p,.349,.065,.054,0,1.614,-1.681,red)
  }
}
function motor(ctx,x,z,q,index,col,service='',truck=false){
  const site=[x,0,z,q],p=group(ctx.root,x,0,z);p.rotation.y=q*HALF
  const color=metal(col,.311,.25)
  p.name=truck?'軽トラック':service?'郵便の車':'軽ワゴン'
  ctx.nav.local(site,p.name).block(0,0,1.484,3.357,-.151,1.78)
  body(p,color,service,truck,service==='fish')
  box(p,.813,.243,.083,0,.774,1.616,charcoal,.026)
  for(let i=-1;i<=1;i++)box(p,.77,.017,.057,0,.773+i*.061,1.653,iron)
  cyl(p,.065,.031,0,.772,1.678,lens,9).rotation.x=HALF
  for(const s of [-1,1]){
    box(p,.283,.243,.093,s*.549,.783,1.604,seal,.032)
    box(p,.217,.176,.088,s*.53,.782,1.621,lens,.027)
    for(let i=0;i<4;i++)box(p,.173,.012,.012,s*.534,.726+.039*i,1.663,'#ebddba')
    box(p,.052,.117,.082,s*.669,.781,1.619,warning,.011)
    box(p,.266,.181,.075,s*.549,.551,-1.613,seal,.023)
    box(p,.163,.126,.073,s*.509,.549,-1.628,red,.014)
    box(p,.066,.128,.077,s*.63,.549,-1.625,warning)
    box(p,1.459,.174,.138,0,.376,s*1.616,seal,.037)
    box(p,1.391,.033,.074,0,.417,s*1.659,iron)
    for(const q of [-1,1])box(p,.127,.059,.038,.59*q,.377,s*1.674,slate)
  }
  const reg=plate(index,x>92,!!service)
  for(const s of [-1,1]){
    box(p,.357,.195,.046,0,.489,s*1.676,charcoal)
    panel(p,.33,.165,0,.491,s*1.702,reg,s===1?0:pi,0,.149)
  }
  rod(p,[.342,.278,-1.254],[.342,.23,-1.651],.039,seal,9)
  freeze(p)
  ctx.range(p,x,z,68)
}


const posts=[-50.791,-48.201,-45.611]
const users=[-41.067,-38.477,-35.887]
// The two blue doors open onto pedestrian paths, clear of parked vehicles.
const parking=[-22.23,-19.64,-17.05,-14.46]
const blocks=[-8.596,-6.006]
const slots=[[posts,29.046],[users,29.046],[parking,30.125],[blocks,29.036]]
export function parkingLines(c){
  const rect=(x,z,w,d)=>{
    c.fillStyle='#d6d6bf';c.fillRect(x-w/2,z-d/2,w,d)
  }
  for(const [bays,z] of slots){
    const len=bays===parking?4.12:4.484
    for(const x of [...bays,bays.at(-1)+2.59]){
      rect(x-1.295,z,.087,len)
      rect(x-1.295,z+len/2,.34,.085)
    }
    bays.forEach((x,i)=>{
      rect(x,z-len*.5,2.59,.078)
      c.save();c.translate(x,z+len*.5-.324);c.scale(.0363,.031)
      const number=i+1+(bays===blocks?parking.length:0)
      text(c,(bays===users?'〒':bays===posts?'洗':'P')+' 0'+number,0,0,21,'#d0d6ca',48)
      c.restore()
    })
  }
  for(const [x,z] of [[-24.784,31.157],[-11.186,30.536]]){
    c.save();c.translate(x,z);c.lineCap='round'
    const white='#d6d6bf'
    circle(c,.071,-.461,.102,white)
    line(c,[[-.355,-.032],[-.24,-.22],[.023,-.25],[.185,-.056],[.33,-.032]],white,.084)
    line(c,[[.023,-.25],[-.048,.087],[-.361,.479]],white,.127)
    line(c,[[-.048,.087],[.171,.228],[.252,.493]],white,.107)
    c.restore()
  }
}
function meter(ctx,p,x,z){
  const n=ctx.nav.local([x,0,z,0],'精算機')
  const yellow='#e7ab22',dark='#205953',light=practical('#ffeab1',1.147),go=practical('#88ffbc',1.527)
  box(p,.681,1.518,.429,x,.762,z,yellow,.047)
  box(p,.704,.119,.451,x,.058,z,slate)
  box(p,.493,.486,.104,x,1.123,z+.179,ink,.031)
  panel(p,.426,.211,x,1.193,z+.234,badge('駐車番号を入力','PARKING No.',slate,'#94ffcf',{ratio:2.233,rim:false}),0,0,.767)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    box(p,.044,.036,.04,x-.173+i*.064,1.049-j*.055,z+.228,i===3?warning:cream)
  }
  const keys=paint(384,270,c=>{
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      text(c,['1','2','3','×','4','5','6','0','7','8','9','→'][4*j+i],48+i*96,45+j*90,39,ink,51)
    }
  })
  panel(p,.256,.165,x-.077,.994,z+.25,keys)
  box(p,.144,.09,.036,x+.139,1.008,z+.246,go)
  panel(p,.119,.061,x+.139,1.008,z+.266,badge('精 算','','#88ffbc',dark,{ratio:1.95,rim:false}),0,0,.33)
  box(p,.441,.157,.053,x,.693,z+.212,ink,.016)
  box(p,.316,.021,.021,x,.69,z+.241,cream)
  box(p,.176,.147,.04,x-.098,.46,z+.232,slate,.019)
  box(p,.096,.089,.025,x+.136,.445,z+.224,go)
  for(const s of [-1,1]){
    cyl(p,.033,2.289,x+s*.417,1.141,z,iron,9)
    cyl(p,.064,.122,x+s*.417,.059,z,slate,9)
  }
  board(p,.972,.51,x,1.925,z,badge('精 算 機','PARKING • 24H',dark,paper,{ratio:2.07}),0,.718,true)
  box(p,1.194,.083,1.083,x,2.317,z+.116,slate,.014)
  box(p,.873,.049,.117,x,2.257,z+.437,light)
  n.block(0,0,.913,.468,-.22,2.35)
  ctx.lamp(x,2.057,z+.821,'#ffce77',1.74,5.207,1.201)
}
function parkingSign(ctx,p,x,z){
  const q=group(p,x,0,z);q.rotation.y=.324
  cyl(q,.096,1.614,0,.806,0,iron,11)
  cyl(q,.073,.371,0,2.484,0,iron,11)
  cyl(q,.146,.894,0,.45,0,slate,10)
  for(const y of [.115,.26,.736])cyl(q,.156,.061,0,y,0,warning,10)
  const t=paint(428,501,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#174a49');rectangle(c,10,10,w-20,h-20,'#ffd35b')
    text(c,'P',w/2,157,326,'#14383d',w*.791,'center','Arial',800)
    text(c,'青葉坂パーク',w/2,335,55,'#173b37',w*.896)
    rectangle(c,20,386,w-40,97,'#103535')
    text(c,'空　24 h',w/2,438,68,'#a0ffd4',w*.87)
  })
  board(q,1.171,1.379,0,3.324,0,t,0,.879,true,slate,.187)
  board(q,1.221,.761,0,1.974,0,badge('30分 100円','最大  800 円　／　24 時間','#feefc9','#bd4332',{ratio:1.694}),0,.582,true,slate,.214)
  ctx.lamp(x,2.836,z+.53,'#ffcd78',1.764,5.428,1.112)
  ctx.nav.block(x,z,1.25,.567,-.189,4.06,'駐車場看板')
}
function backstreet(ctx){
  const g=group(ctx.root);g.name='南通りの車止め'
  for(const [bays,z] of slots){
    for(const x of bays){
      for(const s of [-1,1]){
        box(g,.578,.103,.181,x+.609*s,.05,z-1.351,'#9a9686',.013)
        box(g,.171,.086,.036,x+.609*s,.053,z-1.266,'#d6b35f')
      }
    }
  }
  meter(ctx,g,-26.396,28.923)
  parkingSign(ctx,g,-26.396,31.231)
  for(const [x,z] of [[-42.604,29.682],[-42.632,28.178],[-52.288,29.392],[-26.855,30.43]]){
    cone(g,x,z,false,.879)
    ctx.nav.rail(x,z,x,z,.127,-.117,.72,'工事用コーン')
  }
  const post=badge('関係者専用','STAFF PARKING','#aa3729',paper,{ratio:3.146})
  for(const x of [posts[0],users[2]]){
    for(const s of [-1,1])cyl(g,.027,1.593,x+s*.591,.794,26.566,iron,8)
    board(g,1.519,.497,x,1.327,26.566,x< -44?badge('お客様駐車場','COIN LAUNDRY','#176761',paper,{ratio:3.146}):post,0,.349)
    ctx.nav.block(x,26.566,1.397,.09,-.117,1.607,'駐車場注意')
  }
  for(const [x,z,q,h] of [[-42.362,26.612,0,3.847],[-49.496,26.585,0,3.837],[-9.891,26.604,0,3.047],[-34.287,-14.144,2,4.731],[-15.697,-21.581,0,4.58]]){
    streetlamp(ctx,g,x,z,q,0,h)
  }
  freeze(g)
  const rows=[
    [0,[[-59.323,32.049],[-52.701,32.049],[-37.492,32.049],[-26.864,32.049],[-12.796,32.049],[-4.043,32.049],[8.906,32.049]]],
    [HALF,[[-33.478,-44.787],[-33.478,-32.701],[-33.478,-21.869],[-33.478,-4.243],[-33.478,14.966],[-33.478,24.427],[-33.478,38.927],[-33.478,47.478]]],
    [pi,[[-53.981,-14.351],[-40.614,-14.436],[-26.671,-14.454],[-16.397,-14.594],[-1.314,-14.592],[7.613,-14.607]]]
  ]
  // The pole kit mounts its horizontal decal a quarter turn clockwise.
  // Pre-rotate the artwork so the Japanese characters read top to bottom.
  const label=paint(768,248,(c,w,h)=>{
    c.translate(0,h);c.rotate(-HALF)
    rectangle(c,0,0,h,w,'#236b60')
    c.lineWidth=5;c.strokeStyle=paper;c.strokeRect(10,10,h-20,w-20)
    for(const [i,letter] of [...'南通り・西町'].entries())text(c,letter,124,79+i*99,95,paper,175)
    text(c,'MINAMI',124,661,36,paper,187)
    text(c,'NISHI',124,706,36,paper,187)
  })
  for(const [rotation,row] of rows){
    const rig=group(ctx.root);rig.name='山手町・架線'
    infrastructure(rig,(x,z,w,d)=>ctx.nav.block(x,z,w,d,-.231,8.3,'電柱'),{rows:[row],rotations:[rotation],label,lamp:ctx.lamp})
    for(const [x,z] of row){
      const plate=group(rig,x,0,z);plate.rotation.y=rotation
      box(plate,.243,.724,.052,.067,1.98,.125,slate)
    }
    freeze(rig)
  }
}
function endLane(ctx){
  const p=group(ctx.root)
  for(const z of [3.193,4.323,5.426]){
    cyl(p,.091,.932,156.846,.459,z,slate,10)
    for(const h of [.677,.776,.863])cyl(p,.094,.064,156.846,h,z,warning,10)
    ctx.nav.rail(156.846,z,156.846,z,.103,-.168,.932,'車止め')
  }
  cyl(p,.051,2.331,156.848,1.161,3.192,iron,10)
  board(p,1.658,.541,156.848,2.292,3.192,badge('歩行者・自転車','PEDESTRIANS & BICYCLES','#286c88',paper,{ratio:3.231}),HALF,.432,true)
  freeze(p)
}
export function motors(ctx){
  backstreet(ctx)
  endLane(ctx)
  // The front and rear axles are at different distances from the centre.
  // Leave the same small clearance to the wheel stop in either direction.
  function parked(row,slot,q,...options){
    const [bays,z]=slots[row]
    motor(ctx,bays[slot],z+(q===2?.073:.008),q,...options)
  }
  parked(0,1,2,0,'#659399')
  parked(1,0,0,1,red,'post')
  parked(1,1,2,2,red,'post')
  parked(2,0,0,3,'#edc26e')
  parked(2,3,2,4,'#364a64')
  parked(3,0,0,5,paper,'fruit',true)
  motor(ctx,190.914,23.964,1,6,'#a33136')
  motor(ctx,242.956,24.71,-1,7,paper,'fish',true)
  motor(ctx,164.413,23.664,1,8,'#b4c0b8')
}

