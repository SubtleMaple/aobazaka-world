import * as T from 'three'
import {group,box,cyl,rod,cord,paint,panel,label,random,luminous,light,shade,solid,glow} from './kit.js'
import {makeRoof} from './roof.js'
import {makeVending} from './vending.js'

const half=Math.PI/2, cream='#fff1d4', red='#bd2c2a', umber='#55373b', charcoal='#393043'
const rand=random(1208)

function tiles(w) {
  const n=Math.round(w/.207), s=32
  return paint(s*n,21*s,(c,W,H)=>{
    c.fillStyle='#baaca8'
    c.fillRect(0,0,W,H)
    for(let i=0;i<n;i++)for(let j=0;j<21;j++){
      const k=Math.floor(rand()*4)
      c.fillStyle=j<19?['#ede6db','#ebe3d6','#e5dfd6','#e9e3da'][k]:['#848492','#8b8991','#928b92','#838088'][k]
      c.fillRect(i*s+1,j*s+1,31,31)
      if(j<19) {
        c.fillStyle='#ffffff86'
        c.fillRect(i*s+2,j*s+1,29,1.6)
      }
    }
  })
}

function vertical(word,background,color,top='',extra='') {
  return paint(108,290,(c,w,h)=>{
    c.fillStyle=background
    c.fillRect(0,0,w,h)
    c.strokeStyle=color;c.lineWidth=3;c.strokeRect(5,5,w-10,h-10)
    if(top){
      c.fillStyle=color;c.fillRect(3,3,w-6,45)
      label(c,top,w/2,26,29,background,94)
    }
    const y=top?53:10, line=(h-y-(extra?52:14))/word.length
    for(let i=0;i<word.length;i++)label(c,word[i],w/2,y+line*(i+.55),Math.min(88,line+3),color,w-16)
    if(extra)label(c,extra,w/2,h-27,25,color,84)
  })
}
function poster(g,x,y,w,h,tex,z=.035,angle=0) {
  const ad=group(g,x,y,z)
  ad.rotation.z=angle
  box(ad,w+.026,h+.026,.028,0,0,0,'#746264',false)
  return panel(ad,w,h,0,0,.017,tex)
}
function brand() {
  return paint(816,132,(c,w,h)=>{
    c.fillStyle='#fff3d8'; c.fillRect(0,0,w,h)
    c.fillStyle='#af2927'
    c.fillRect(0,2,w,6); c.fillRect(0,h-8,w,6)
    c.beginPath();c.arc(74,66,49,0,2*Math.PI);c.fill()
    c.strokeStyle=cream;c.lineWidth=3
    c.beginPath();c.arc(74,66,42,0,2*Math.PI);c.stroke()
    label(c,'山',74,67,65,cream,68)
    for(let i=0;i<4;i++)label(c,'山田酒店'[i],211+i*134,68,100,'#862120',125)
    c.fillStyle='#32334c';c.fillRect(690,22,104,88)
    label(c,'創 業',742,46,35,cream,91)
    label(c,'昭和 38 年',742,87,30,cream,92)
  })
}
function frontSigns(g) {
  const sign=group(g,0,3.92,.082)
  box(sign,3.59,.632,.161,0,0,0,'#8e7667')
  luminous(panel(sign,3.545,.586,0,0,.083,brand()),.84,'#ffe1b8')
  for(const x of [-1.33,1.33]) {
    rod(sign,[x,.314,-.04],[x,.314,.295],.024,'#554e5b')
    box(sign,.23,.081,.094,x,.31,.3,'#a6a0a0')
    luminous(box(sign,.197,.033,.065,x,.262,.299,cream,false),1.5)
  }
  // The sloped canvas has a separately modelled, sewn front valance.
  const pitch=.42,len=1.26
  const canopy=group(g,0,3.55-Math.sin(pitch)*len/2,.112+Math.cos(pitch)*len/2)
  canopy.rotation.x=pitch
  box(canopy,3.79,.068,len,0,0,0,red)
  const lettering=paint(888,288,(c,w,h)=>{
    c.fillStyle='#bd2825';c.fillRect(0,0,w,h)
    for(let i=0;i<10;i++){
      c.fillStyle='#ffffff0d'; c.fillRect(w*i/10,0,3,h)
      c.fillStyle='#4a18201c';c.fillRect(w*i/10+4,0,2,h)
    }
    c.fillStyle='#9f2420';c.fillRect(0,0,w,16)
    c.fillStyle='#fae4bb'
    for(let i=8;i<875;i+=17)c.fillRect(i,h-13,12,4)
    for(let y=12;y<h-12;y+=15)for(const x of [13,w-18]) c.fillRect(x,y,4,10)
    for(let i=0;i<5;i++)label(c,'酒・たばこ'[i],139+150*i,143,126,'#ffeed4',112)
  })
  luminous(panel(canopy,3.79,len,0,.036,0,lettering,0,-half),.166,'#ffb485',0)
  for(const x of [-1.827,1.827]){
    rod(g,[x,2.83,.06],[x,3,1.22],.028,'#5a3942')
    rod(g,[x,3.55,.092],[x,3,1.25],.036,'#812023')
  }
  box(g,3.798,.228,.074,0,2.916,1.245,'#a62228')
  luminous(panel(g,3.78,.211,0,2.918,1.284,paint(920,52,(c,w,h)=>{
    c.fillStyle='#a92522';c.fillRect(0,0,w,h)
    label(c,'●   ビール   ・   日本酒   ・   焼酎   ・   ワイン   ・   配達承ります   ●',460,25,33,'#fff6cd',880)
    c.fillStyle='#e99b75';c.fillRect(0,47,w,3)
  })),.32)
  const blade=group(g,2.302,2.932,.175)
  for(const y of [-.793,.793])box(blade,.4,.061,.096,-.232,y,-.036,'#5f5766')
  box(blade,.513,2.035,.266,0,0,0,'#695f61')
  box(blade,.48,1.98,.277,0,0,0,'#ffefd7',false)
  const art=paint(132,512,(c,w,h)=>{
    c.fillStyle='#fff3d8';c.fillRect(0,0,w,h)
    c.fillStyle='#bb2e25';c.fillRect(0,0,w,141)
    label(c,'酒',66,72,103,'#fff1da',117)
    for(let i=0;i<3;i++)label(c,'やまだ'[i],66,211+i*115,95,'#282235',108)
  })
  for(const s of [-1,1]) luminous(panel(blade,.477,1.97,0,0,.141*s,art,s===1?0:Math.PI),1.02)
  glow(blade,0,.17,.147,1.12,2.34,'#ffc56e',.19)
  glow(sign,0,0,.097,4.372,1.31,'#ff9953',.23)
}

function displayWindow() {
  return paint(756,456,(c,w,h)=>{
    c.fillStyle='#352c40'; c.fillRect(0,0,w,h)
    const bottles=['#d5a355','#c36d33','#72985e','#497866','#c06341','#879481','#ab7f43']
    for(let j=0;j<4;j++){
      const y=108+j*114
      c.fillStyle='#744943';c.fillRect(0,y-99,w,95)
      c.fillStyle='#986341';c.fillRect(0,y-99,w,45)
      c.fillStyle='#ffcf7a';c.fillRect(0,y-99,w,14)
      for(let i=0;i<26;i++){
        const x=12+28*i,H=56+Math.round(rand()*24)
        c.fillStyle='#492f35';c.fillRect(x+3,y-H+8,23,H)
        c.fillStyle=bottles[Math.floor(rand()*bottles.length)]
        c.fillRect(x,y-H+20,20,H-20)
        c.fillRect(x+6,y-H,8,21)
        c.fillRect(x+3,y-H+15,14,9)
        c.fillStyle=rand()>.2?'#fff0bc':'#ffb433'
        c.fillRect(x+5,y-H,10,7)
        c.fillRect(x,y-35,20,26)
        c.fillStyle='#ad4736';c.fillRect(x+5,y-29,10,8)
        c.fillStyle='#fff1b263';c.fillRect(x+3,y-H+21,3,H-27)
      }
      c.fillStyle='#321f2c';c.fillRect(0,y,w,9)
      c.fillStyle='#f6c982';c.fillRect(0,y,w,3)
    }
    // Blue sky reflected in the storefront glazing.
    c.fillStyle='#28395852';c.fillRect(0,0,w,h)
    for(const x of [48,86,432,601]){
      const thickness=x===86?106:27
      c.fillStyle='#f6fdff29'
      c.beginPath();c.moveTo(x+115,0);c.lineTo(x+115+thickness,0)
      c.lineTo(x+thickness-88,h);c.lineTo(x-88,h);c.fill()
    }
  })
}

function storefront(g) {
  const frame='#674844'
  box(g,3.57,.105,.482,0,.054,.145,'#cac3bd')
  // The original pixel-painted bottle sheet now lines the deep rear display.
  luminous(panel(g,3.39,2.133,0,1.614,-5.013,displayWindow()),.59,'#ffdb94',.24)
  for(let i=0;i<4;i++) {
    if(i===1||i===2)continue
    const x=(i-1.5)*.865
    box(g,.846,.49,.128,x,.348,-.077,frame)
    box(g,.711,.331,.03,x,.35,-.006,'#96644f',false)
    box(g,.624,.253,.022,x,.349,.014,'#72483f',false)
    for(let k=-1;k<=1;k++) box(g,.021,.244,.028,x+.148*k,.351,.032,frame,false)
    for(const y of [.615,1.287,2.45])box(g,.866,.053,.086,x,y,-.081,'#4b393d',false)
  }
  for(const k of [-2,-1,1,2])box(g,.079,2.53,.118,k*.865,1.37,-.063,frame)
  for(const s of [-1,1]){
    box(g,.112,2.652,.404,s*1.72,1.42,-.096,frame)
  }
  // Roll-up shutter housing, number plate and shop notices.
  box(g,3.653,.423,.266,0,2.763,.011,'#a8a2a4')
  for(let i=0;i<6;i++)box(g,3.58,.033,.039,0,2.564+i*.064,.148,'#e5d6bd',false)
  const paper=paint(216,128,(c,w,h)=>{
    c.fillStyle='#ffd469';c.fillRect(0,0,w,h)
    label(c,'地酒',w/2,51,81,'#a62f2b',200)
    label(c,'入荷しました',w/2,106,30,'#54383b',202)
  })
  poster(g,-1.286,1.509,.573,.347,paper,-.03,.052)
  poster(g,1.31,1.49,.52,.79,vertical('冷酒','#1a6983','#fff3d2','夏季限定'),.013,.044)
  // Half-height lacquered lintel and the hanging lantern.
  box(g,3.58,.096,.207,0,2.466,.013,'#482d35')
  const lant=group(g,-1.63,2.14,.515)
  cyl(lant,.021,.66,0,.61,0,charcoal,8,false)
  for(let i=-4;i<=4;i++){
    const radius=.26-.0062*i*i
    luminous(cyl(lant,radius,.082,0,i*.08,0,i%2?'#dc4029':'#ed5231',12,false),1.25,'#ff966f',.17)
  }
  for(const s of [-1,1])cyl(lant,.154,.071,0,s*.377,0,'#452a32')
  luminous(panel(lant,.346,.389,0,0,.267,paint(90,96,c=>label(c,'酒',45,48,82,cream,90))),1)
  glow(lant,-.055,.025,.29,1.55,1.66,'#ff5428',.54)
  glow(g,0,1.6,.064,4.27,2.595,'#ff8844',.22)
  glow(g,-.34,.014,.808,4.35,1.791,'#ff9648',.287,true)
  light(g,-.58,1.628,.611,'#ffad65',3.78,3.7)
}

function plant(p,x,y,z,scale,color) {
  const pot=group(p,x,y,z)
  pot.scale.setScalar(scale)
  shade(pot,.78,.65,0,.004,0)
  solid(pot,new T.CylinderGeometry(.234,.172,.343,8),0,.177,0,color)
  cyl(pot,.254,.074,0,.35,0,color,8)
  cyl(pot,.214,.041,0,.38,0,'#49333b',8,false)
  for(let i=0;i<17;i++){
    const a=rand()*2*Math.PI, len=.23+rand()*.41
    const branch=group(pot,0,.36,0)
    branch.rotation.y=a
    const green=['#486948','#32634c','#719644','#7a995b','#355b46'][i%5]
    const tilt=i<6?.24+rand()*.4:rand()+.64
    rod(branch,[0,0,0],[Math.sin(tilt)*len,Math.cos(tilt)*len,0],.019,green,5)
    const leaf=solid(branch,new T.OctahedronGeometry(1),Math.sin(tilt)*len,Math.cos(tilt)*len,0,green,false)
    leaf.scale.set(.082,.242,.055)
    leaf.rotation.z=-tilt
  }
}
function crate(p,x,y,z,col,full=true) {
  const g=group(p,x,y,z)
  box(g,.801,.352,.545,0,.195,0,col)
  box(g,.743,.01,.502,0,.374,0,'#523443',false)
  for(const sign of [-1,1]){
    box(g,.42,.067,.014,0,.26,.273*sign,'#4c303b',false)
    box(g,.012,.069,.241,.4*sign,.26,0,'#422e3f',false)
  }
  for(const h of [.06,.349]) box(g,.851,.051,.578,0,h,0,col,false)
  for(let i=-2;i<=2;i++)box(g,.029,.229,.567,.175*i,.154,0,col,false)
  if(full)for(let i=-1;i<=1;i++)for(const s of [-1,1]){
    const x=i*.226,z=s*.132
    cyl(g,.078,.189,x,.442,z,'#4b5531',8,false)
    cyl(g,.036,.168,x,.599,z,'#34452c',8,false)
    cyl(g,.044,.04,x,.697,z,'#ebc563',8,false)
    cyl(g,.081,.082,x,.441,z,'#ffe5ae',8,false)
  }
}

function sideWall(g) {
  const pipe='#ada3a1'
  for(const x of [-2.458,2.415]){
    cyl(g,.064,4.24,x,2.12,.073,pipe)
    for(const y of [.14,1.27,3.62,4.04])cyl(g,.079,.062,x,y,.072,'#796e78',10,false)
  }
  const ads=[
    [-1.99,2.75,.415,1.23,'地酒','#8e2023','#fff2ce','全国'],
    [-1.502,2.893,.485,1.12,'生ビール','#f7c044','#352632','冷えてます'],
    [-.951,3.052,.446,.859,'梅酒','#f6e7bb','#3f3843','紀州'],
    [-.335,3.047,.538,.796,'祭','#ffeed4','#a4291f','夏の'],
    [.279,3.099,.5,.79,'焼酎','#403846','#f9d373','本格'],
    [.904,3.244,.542,.55,'お酒','#f9ecd5','#b6382b','未成年禁止'],
  ]
  for(const [x,y,w,h,txt,bg,fg,header] of ads)poster(g,x,y,w,h,vertical(txt,bg,fg,header),.026,(rand()-.5)*.042)
  box(g,.749,.205,.138,-1.744,3.654,.094,'#b1a59b')
  luminous(box(g,.674,.064,.111,-1.744,3.54,.134,'#fff0dc',false),1.04)
  const ac=group(g,1.558,3.124,.289)
  for(const x of [-.48,.48]) {
    box(ac,.072,.069,.68,x,-.411,-.011,'#8e8894')
    rod(ac,[x,-.758,-.23],[x,-.407,.119],.023,'#82798a')
  }
  box(ac,1.388,.77,.53,0,0,0,'#e2dbd1')
  const fan=paint(300,168,(c,w,h)=>{
    c.fillStyle='#ebe3d9';c.fillRect(0,0,w,h)
    c.fillStyle='#514b5a'; c.beginPath();c.arc(192,84,71,0,Math.PI*2);c.fill()
    c.save(); c.translate(192,84)
    for(let i=0;i<4;i++){
      c.rotate(half);c.fillStyle='#9694a2';c.beginPath();c.ellipse(39,0,25,15,-.45,0,2*Math.PI);c.fill()
    }
    c.strokeStyle='#e1d9d4';c.lineWidth=3
    for(let i=0;i<9;i++){c.rotate(Math.PI/9);c.fillRect(-68,-1,136,2)}
    for(let i=0;i<6;i++){c.beginPath();c.arc(0,0,11+i*11,0,Math.PI*2);c.stroke()}
    c.restore()
    c.fillStyle='#848999';c.fillRect(11,21,64,16)
    c.fillStyle='#efbb3e';c.fillRect(31,72,38,12)
    for(let i=0;i<3;i++){c.fillStyle='#9c8e8b';c.fillRect(17,114+i*10,50,4)}
  })
  panel(ac,1.355,.729,0,0,.268,fan)
  for(let i=0;i<5;i++)box(ac,.013,.041,.357,-.698,.05*i,.01,'#918994',false)
  cord(g,[[.878,3.263,.231],[.664,3.112,.226],[.657,2.717,.12],[.396,2.63,.078],[.396,2.137,.078]],.037,'#847e87')
  for(const x of [-1.7,.086,1.924])box(g,.077,.186,.201,x,3.95,.086,'#514b5d')
  for(let i=0;i<2;i++)cord(g,[[-2.458,4.09,.079],[-1.7,3.98,.201],[-.82,3.865-i*.083,.187],[.086,3.955,.176],[1.013,3.891-i*.068,.195],[1.924,3.968,.159],[2.411,4.045,.1]],.021,'#4c4353')
  // For the service meters beside the drink machines.
  for(const [x,y] of [[-2.108,1.519],[2.017,1.33]]){
    box(g,.311,.459,.074,x,y,.026,'#716b74',false)
    box(g,.375,.542,.209,x,y,.159,'#96919f')
    box(g,.286,.169,.044,x,y+.12,.271,'#474354')
    box(g,.158,.062,.048,x,y+.129,.277,'#baceb0',false)
    const top=y-.262
    for(const s of [-1,1]){
      cyl(g,.028,top+.008,x+.073*s,(top-.008)/2,.109,'#817982',8,false)
      cyl(g,.037,.047,x+.073*s,top-.026,.109,'#655f68',8,false)
    }
  }
  poster(g,-2.161,.72,.36,.718,vertical('たばこ','#294d88',cream),.168)
  const machines=group(g,.022,0,.083)
  makeVending(machines)
  for(const x of [-.27,1.005])glow(machines,x,1.29,.893,2.061,1.851,'#baeaff',.17)
  glow(machines,.411,.025,1.157,3.69,1.954,'#7bd8ff',.29,true)
  light(machines,.28,1.135,1.126,'#9fdbff',1.64,2.25)
  plant(g,2.024,0,.371,.89,'#ac6047')
}

function rearView(g,left) {
  const frame='#544859'
  const ww=left?2.244:1.789,off=left?.126:.737
  box(g,ww+.17,1.62,.093,off,2.145,.066,frame)
  luminous(panel(g,ww,1.486,off,2.146,.119,displayWindow()),.73,'#ffe299',.12)
  glow(g,off,2.146,.193,ww*1.45,1.893,'#ff9545',.252)
  for(let i=-2;i<=2;i++)box(g,.056,1.53,.087,off+i*ww/5,2.15,.14,'#6e5960',false)
  box(g,ww+.31,.102,.25,off,1.322,.123,'#96817a')
  box(g,ww+.38,.123,.469,off,3.104,.19,'#386664').rotation.x=.18
  for(const i of [-1,0,1])plant(g,off+i*.51,0,.32,.91+i*.088,i?'#bd6b4e':'#586785')
  if(!left){
    const door=group(g,-1.016,0,.045)
    box(door,1.281,2.616,.117,0,1.308,.014,frame)
    box(door,1.149,2.497,.066,0,1.263,.076,'#909fa1')
    box(door,.916,.596,.044,0,1.98,.138,'#48626d')
    for(let i=-2;i<=2;i++)box(door,.021,.622,.044,.16*i,1.98,.167,'#98969d',false)
    box(door,.048,.237,.092,.45,1.143,.172,'#e4c47e')
    poster(door,0,1.252,.52,.284,paint(144,76,(c,w,h)=>{
      c.fillStyle='#fff2d0';c.fillRect(0,0,w,h);label(c,'関係者',72,19,30,red,128);label(c,'以外禁止',72,56,32,red,128)
    }),.127)
    box(door,1.532,.105,.716,0,2.748,.244,'#477c74').rotation.x=.164
    poster(g,.167,3.72,2.582,.422,brand())
  } else {
    for(let i=0;i<2;i++)crate(g,1.859,.387*i,.334,i?'#ba3129':'#455d85',i===1)
    for(let i=0;i<2;i++)cyl(g,.052,4.31,-2.28+i*.173,2.15,.092,'#9a8884')
    for(const y of [1.685,2.19])box(g,.598,.058,.118,-1.692,y,.042,'#817982',false)
    box(g,.69,.72,.31,-1.692,1.938,.243,'#c4beb6')
    for(let i=0;i<5;i++)box(g,.477,.062,.056,-1.692,1.731+i*.103,.417,'#776d74',false)
    poster(g,1.891,2.505,.7,1.53,vertical('清酒','#23445d',cream,'本醸造'))
    poster(g,-1.713,.984,.518,.772,vertical('禁煙','#fff7d8',red))
  }
}

export function makeShop(p) {
  // Shell with a recessed display at the front and full service facades around the back.
  const shop=group(p,-2.25,.18,-1.45)
  box(shop,4.1,1.49,4.843,0,3.565,-.1785,'#e6d9c7')
  for(const s of [-1,1])box(shop,.119,2.857,4.872,s*1.99,1.427,-.172,'#e6d9c7',false)
  box(shop,4.011,2.874,.141,0,1.428,-2.526,'#e6d9c7',false)
  box(shop,4.1,1.49,.36,0,3.565,2.42,'#eee3d2',false)
  for(const s of [-1,1])box(shop,.298,2.84,.36,s*1.901,1.41,2.42,'#eee3d2',false)
  for(let n=0;n<4;n++){
    const face=group(shop)
    face.rotation.y=half*n
    const wall=group(face,0,0,n%2?2.05:2.6)
    if(n)panel(wall,n%2?5.195:4.095,4.298,0,2.15,.003,tiles(n%2?5.2:4.1))
    box(wall,n%2?5.218:4.117,.097,.065,0,4.226,.011,'#cbbeb5')
    if(n===0) {
      storefront(wall)
      frontSigns(wall)
      shade(wall,4.6,1.134,0,.008,.18,.42)
      crate(wall,-1.28,0,.528,'#f3b735',false)
      crate(wall,-1.28,.388,.528,'#b73229')
      crate(wall,-1.317,.769,.536,'#445e84')
      plant(wall,1.567,0,.42,1.16,'#435985')
      plant(wall,1.132,0,.475,.771,'#d08749')
      poster(wall,-1.919,1.25,.243,.893,vertical('たばこ',cream,red),.035)
      poster(wall,1.925,1.7,.243,.774,vertical('緑町','#244e66',cream,'二丁目'),.021)
    } else if(n===1)sideWall(wall)
    else rearView(wall,n===3)
  }
  makeRoof(group(shop,0,4.31,0))
}


