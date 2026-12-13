import * as T from 'three'
import { group, box, cyl, rod, cord, solid, shade, paint, panel, label } from './kit.js'
import { pot } from './plants.js'
const pi=Math.PI, green='#315549', pine='#243f39', rim='#547569', cream='#fff2d9'
const dark='#3c3833', bronze='#ce9e54'
const serif='"Yu Mincho","SimSun",serif'
const board=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)

function flower(c,x,y,r,col,core='#b85945',n=7){
  c.save()
  c.translate(x,y)
  for(let i=0;i<n;i++){
    c.rotate(2*pi/n)
    c.fillStyle=col
    c.beginPath();c.ellipse(0,-.57*r,.26*r,.49*r,.13,0,pi*2);c.fill()
  }
  c.fillStyle=core
  c.beginPath();c.arc(0,0,r*.27,0,2*pi);c.fill()
  c.restore()
}
function leaf(c,x,y,a,r,col){
  c.save()
  c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.445*r,-.75*r,0,-r)
  c.quadraticCurveTo(.47*r,-.53*r,0,0);c.fillStyle=col;c.fill();c.restore()
}
function notice(c,w,h){
  c.fillStyle='#617965';c.fillRect(0,0,w,h)
  c.fillStyle='#eee9d6';c.fillRect(0,0,w,61)
  label(c,'花 だ よ り　・　町 内 掲 示 板',w*.5,32,37,'#26423b',w*.94,700,serif)
  // Individually pinned flyers with typesetting and botanical drawings.
  function flyer(x,y,W,H,a,col,fn){
    c.save();c.translate(x,y);c.rotate(a)
    c.fillStyle='#254432';c.fillRect(6,8,W,H)
    c.fillStyle=col;c.fillRect(0,0,W,H)
    fn(W,H)
    for(const u of [16,W-16]){
      c.fillStyle='#8c6941';c.beginPath();c.arc(u,13,5,0,2*pi);c.fill()
      c.fillStyle='#ecd7b0';c.fillRect(u-2,10,4,3)
    }
    c.restore()
  }
  flyer(32,96,297,308,-.041,'#f9edbe',(w,h)=>{
    c.fillStyle='#c15a48';c.fillRect(0,0,w,64)
    label(c,'夏 の 花 市',w*.5,36,39,cream,227,700,serif)
    for(let j=0;j<3;j++){
      c.fillStyle=green;c.fillRect(78+j*66,136,4,78)
      leaf(c,80+j*66,205,j%2?-.8:.8,48,'#68944c')
      flower(c,80+j*66,143-22*(j%2),39,j===1?'#e28171':'#ecae36','#86503c',10)
    }
    label(c,'7.13    —    7.14',w/2,249,35,'#6c4432',242,800,'Georgia')
    label(c,'午前 9 時　花屋の庭',w/2,281,20,'#714939',256)
  })
  flyer(363,87,302,249,.018,'#f4f0dc',w=>{
    c.fillStyle='#728ca4';c.fillRect(0,0,w,56)
    label(c,'お 知 ら せ',w*.5,31,30,'#fff',240)
    label(c,'資源回収の日',w*.5,93,33,'#44555d',272)
    label(c,'毎月 第２土曜日',w*.5,141,27,'#4d504e',266,500)
    c.fillStyle='#eadd84';c.fillRect(18,176,w-36,43)
    label(c,'朝 8 時まで',w*.5,198,25,dark,223)
  })
  flyer(714,103,221,296,.028,'#fff8dc',w=>{
    label(c,'朝 顔',w/2,48,34,green,170,700,serif)
    for(let i=0;i<5;i++)leaf(c,w/2,224,(i-2)*.52,79+i*13,i%2?'#88a76a':'#89b287')
    flower(c,78,125,41,'#8185c6','#f5e7c0',5)
    flower(c,151,167,36,'#b58baf','#f5e7c0',5)
    label(c,'苗 を 配 布 中',w/2,256,24,green,180)
  })
  flyer(42,434,239,155,.025,'#f5e0d5',w=>{
    flower(c,64,79,46,'#cb7776','#8b532e')
    label(c,'手 作 り',166,54,23,'#994652',111)
    label(c,'教 室',166,101,32,'#77464e',108,800,serif)
  })
  flyer(322,385,316,211,-.026,'#f9f2bd',w=>{
    label(c,'小さな音楽会',w/2,49,37,'#81573b',270,700,serif)
    label(c,'♪  ピアノと歌  ♪',w/2,104,25,green,269,500)
    c.fillStyle='#85a982';c.fillRect(32,133,w-64,49)
    label(c,'日曜 の 午後',w/2,158,24,cream,225)
  })
  flyer(673,445,305,143,-.041,'#ebeddb',w=>{
    label(c,'ご 協 力 く だ さ い',w/2,41,24,dark,253)
    label(c,'通 学 路  徐 行',w/2,99,29,'#ad4938',260)
  })
}
function bulletin(p){
  const q=group(p,3.425,0,4.047)
  const w=1.865
  for(const s of [-1,1]){
    const u=(w/2-.032)*s
    box(q,.054,2.176,.071,u,1.088,0,green)
    box(q,.102,.124,.118,u,.062,0,'#8b9282')
    for(const y of [.13,1.952,2.105])board(q,.076,.036,.089,u,y,0,rim)
    rod(q,[u,1.97,0],[u,2.167,.184],.016,pine)
  }
  box(q,w,1.126,.081,0,1.52,0,pine)
  for(let s of [-1,1]){
    box(q,w,.05,.102,0,1.52+s*.568,.019,rim)
    board(q,.042,1.128,.054,s*.897,1.52,.04,rim)
    for(let v of [-1,1])rod(q,[.892*s,1.52+.566*v,.071],[.892*s,1.52+.566*v,.081],.012,bronze)
  }
  panel(q,1.724,1.073,0,1.52,.046,paint(1000,625,notice))
  const canopy=group(q,0,2.192,.041)
  canopy.rotation.x=.135
  box(canopy,2.012,.049,.396,0,0,0,green)
  for(const s of [-1,1]){
    board(canopy,2.022,.079,.018,0,-.021,.192*s,pine)
    board(canopy,.023,.021,.4,s*.973,.024,0,rim)
  }
  for(let i=-2;i<=2;i++)flatRib(canopy,i*.328)
  shade(q,2.5,.68,0,0,0,.39)
}
function flatRib(p,x){
  board(p,.012,.017,.384,x,.028,0,'#426257')
}
function bench(p){
  const q=group(p,-3.825,0,3.405)
  const slats=['#b67d4e','#c89358','#ba8555','#cda267','#aa764b']
  for(let i=0;i<5;i++)box(q,1.574,.037,.083,0,.444+.006*Math.abs(i-2),.093*(i-2),slats[i])
  for(let i=0;i<4;i++)box(q,1.58,.085,.042,0,.567+i*.101,-.222-i*.018,slats[(i+2)%5]).rotation.x=-.167
  for(const s of [-1,1]){
    const x=s*.649
    rod(q,[x,.406,-.22],[x,.923,-.30],.021,dark)
    rod(q,[x,.408,-.245],[x,.408,.238],.028,dark)
    for(let v of [-1,1]){
      rod(q,[x,.027,v*.216],[x,.409,v*.157],.021,dark)
      box(q,.073,.025,.089,x,.0125,v*.216,dark,false)
    }
    cord(q,[[x,.124,.216],[x,.37,.250],[x,.598,.186],[x,.659,.107],[x,.656,-.146],[x,.608,-.246]],.022,dark,18)
    cord(q,[[x,.188,-.189],[x,.309,-.094],[x,.329,.027],[x,.298,.064],[x,.254,.037]],.013,dark,9)
    for(let i=0;i<4;i++)rod(q,[x,.567+i*.101,-.222-i*.018],[x,.567+i*.101,-.195-i*.018],.009,bronze)
  }
  rod(q,[-.638,.238,-.188],[.638,.238,-.188],.016,dark)
  shade(q,2.21,.96,0,0,0,.58)
}
function blade(p){
  const q=group(p,-2.609,0,1.275)
  const plate=paint(320,896,(c,w,h)=>{
    c.fillStyle='#fff4cf';c.fillRect(0,0,w,h)
    c.strokeStyle='#cda15c';c.lineWidth=7;c.strokeRect(17,17,w-34,h-34)
    c.fillStyle='#43685a';c.beginPath();c.arc(160,181,104,0,pi*2);c.fill()
    label(c,'花',160,185,155,'#fff4db',218,700,serif)
    label(c,'と',160,411,118,green,184,600,serif)
    label(c,'緑',160,615,152,green,193,700,serif)
    flower(c,160,785,45,'#d18b63','#77442c')
    leaf(c,115,802,-1.2,58,'#688059')
    leaf(c,205,802,1.2,58,'#688059')
  })
  box(q,.079,1.452,.092,0,3.877,0,pine)
  for(const v of [3.172,4.592]){
    box(q,.81,.049,.061,-.36,v,0,pine)
    for(const u of [-.25,-.564])cyl(q,.018,.135,u,v+(v>4?-.064:.064),0,bronze,8,false)
  }
  cord(q,[[-.023,4.241,0],[-.096,4.425,0],[-.243,4.549,0],[-.358,4.592,0]],.026,pine,10)
  box(q,.536,1.221,.11,-.413,3.878,0,green)
  for(const s of [-1,1])panel(q,.45,1.142,-.413,3.878,.058*s,plate,s===1?0:pi).receiveShadow=false
}
function chalk(p){
  const texture=paint(362,520,(c,w,h)=>{
    c.fillStyle='#24463c';c.fillRect(0,0,w,h)
    c.strokeStyle='#ead89b';c.lineWidth=3;c.strokeRect(13,13,w-26,h-26)
    label(c,'OPEN',182,85,84,'#fff8d7',316,700,'Georgia')
    label(c,'10:00 ~ 18:00',181,164,43,'#ffdc93',308,500,'Georgia')
    c.strokeStyle='#a5bd7c';c.lineWidth=6
    for(const [x,y] of [[94,276],[181,251],[251,296]]){
      c.beginPath();c.moveTo(181,409);c.lineTo(x,y);c.stroke()
      flower(c,x,y,45,x===181?'#f0af9d':'#eaeabc','#e4bb55')
    }
    for(let i=0;i<5;i++)leaf(c,182,409,-1.26+i*.63,84,'#abc488')
    label(c,'季 節 の 花',181,455,40,cream,308,600,serif)
  })
  const a=group(p,-3.099,0,2.282)
  a.rotation.y=-.69
  for(const s of [-1,1]){
    const b=group(a,0,.482,.11*s)
    b.rotation.x=-.225*s
    for(const v of [-1,1])box(b,.038,1.003,.043,.277*v,0,0,'#976443')
    for(const h of [-.286,.423])box(b,.596,.05,.045,0,h,0,'#c88a53')
    box(b,.519,.696,.027,0,.073,0,green)
    panel(b,.505,.672,0,.073,s*.017,texture,s>0?0:pi)
  }
  shade(a,1,.877,0,0,0)
}
export function shopfront(p,canopy){
  const q=group(p)
  q.name='花店门口 · 木漏れ日'
  bulletin(q)
  blade(canopy)
  bench(q)
  chalk(q)
  for(const [j,[x,z,h,kind]] of [
    [-2.835,3.28,1.126,'hydrangea'],[-2.937,3.67,.476,'fern'],[-2.791,2.829,.663,'rose'],
    [-2.898,.28,.682,'daisy'],[-3.986,.041,.787,'hydrangea'],[-4.252,.389,.63,'fern'],
    [-4.284,.022,.893,'rose'],[4.035,3.573,.88,'hydrangea'],[3.574,3.58,.59,'fern']
  ].entries()){
    pot(q,x,0,z,h,kind,390+j)
    shade(q,h*.766,h*.744,x,0,z,.46)
  }
}



