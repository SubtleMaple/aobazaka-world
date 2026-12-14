import * as T from 'three'
import {mesh,box,rod,cyl,cable,group,random,freeze,paint,panel,HALF,metal} from '../../kit.js'
import {mansion,dwelling} from '../../world/houses.js'
import {streetlamp,directions,railFence} from '../../world/streetkit.js'
import {badge,board,practical,text,rectangle,circle,arrow,poly} from '../../world/graphics.js'
import {oldGold,brass} from '../../world/joinery.js'
import {clockFace} from '../../world/clocks.js'
import {infrastructure} from '../../districts/seven-rain/street.js'
import {bikePort,bike} from '../square.js'
import {bench} from '../park.js'
import {slope} from '../hillside.js'
import {seaMosaic} from '../metro/coast.js'
import {tactile} from '../metro/access.js'
import {COAST} from '../../world/plan.js'

const cream='#e6e6d4',red='#bf4434',teal='#256374',navy='#293e46'
const concrete='#847f74',slate='#5c666c',blue='#26518c',sand='#c3ad8b'
const ivory='#f5edcf',char='#262834',yellow='#edaf34',steel=metal('#777e7d'),pale=practical('#d9f8ff',1.416)
const warm=practical('#ffe9a8',1.731),patina=metal('#5b7c73',.568,.478)
const pi=Math.PI,tau=2*pi
const homes=[
  [162.288,13.843,2,6.489,7.838,1,'井 口','cabin',2.496],
  [170.107,13.621,2,6.909,7.276,3,'野 沢','tile',2.521],
  [192.432,14.334,2,6.764,7.703,2,'滝 川','tile',2.812],
  [250.243,13.52,2,7.183,8.588,5,'浜 本','modern',2.563],
  [163.434,35.787,2,6.913,7.472,3,'佐 伯','tile',2.314],
  [172.217,35.743,2,7.918,7.193,1,'深 田','cabin',2.374],
  [181.581,35.795,2,8.087,7.363,6,'池 井','tile',2.681],
  [193.458,39.671,1,7.153,5.967,0,'藤 岡','cabin',2.445],
  [210.209,35.486,2,7.823,7.814,0,'小 川','modern',2.231],
  [219.434,35.593,2,8.265,7.672,4,'橋 本','tile',2.491],
  [239.92,36.771,2,7.021,6.649,2,'浜 田','cabin',2.938],
  [249.147,36.344,2,8.481,7.189,0,'森 口','tile',2.24]
]
const buildings=[
  // Leave a pedestrian passage between the rear stoop and the station planter.
  {site:[206.012,0,17.243,-1],w:9.328,d:4.371,floors:2,name:'海辺の家',v:3},
  {site:[230.227,0,35.448,2],w:9.639,d:8.412,floors:3,name:'しおかぜ荘',v:6}
]
function rim(ctx){
  const g=ctx.garden,r=random(6801)
  slope(ctx,[[256.686,-4.774,6.249,13.33],[255.233,1.428,4.153,15.594],[255.654,12.814,6.789,14.6],
    [256.356,24.321,5.326,14.378],[256.208,36.474,8.666,17.314],[254.231,48.47,7.128,16.778],
    [246.384,51.247,10.163,18.726],[232.381,50.912,9.152,22.382],
    [221.521,51.572,8.457,19.661],[206.917,52.081,7.442,18.391],[196.93,51.841,8.6,17.102],
    [174.214,49.97,9.173,18.331],[164.671,51.083,7.324,18.24]],985)
  for(let j=0;j<84;j++){
    const x=164.594+r()*89.143,z=46.79+r()*3.202
    if(x>196&&x<205)continue
    if(j%3===0)g.tree(x,z,4.161+r()*4.724,j%9?'green':'maple',0,0)
    else if(j%3===2)g.bamboo(x,z,5.731+r()*3.651)
    else g.pine(x,z,6.52+r()*6.682,0,0)
    g.shrub(x-.284,z-.278,.893+r()*.897,.734+r()*.831)
    if(j%3===1)g.stone(x+.23,z-.189,.659+r(),.49+r()*.55)
  }
  for(const [x,z,h] of [[157.692,20.497,6.377],[160.031,23.953,5.614],[171.035,24.169,7.713],[187.026,24.121,6.318],
    [195.127,23.411,8.018],[210.322,23.27,6.42],[247.791,24.594,6.33],[252.414,23.841,7.308],[254.319,44.471,6.317]]){
    if(x===210.322)continue
    g.tree(x,z,h,x>200?'green':'sakura',0,1)
    for(let i=0;i<8;i++)g.shrub(x+r()*2.118-.971,z+r()*1.426-.761,.786+r()*.37,.499+r()*.671)
  }
  // The only opening in the inland ridge is Hachiman tunnel.
  ctx.nav.rail(75.321,18.994,103.821,13.52,.191,-.24,15,'八幡森')
  ctx.nav.rail(75.316,1.871,103.729,1.122,.171,-.24,15,'八幡森')
  const p=group(ctx.root)
  for(const [x,z,w] of [[200.495,49.963,6.591],[251.96,6.183,6.871],[254.56,29.034,5.414]]){
    const q=x<160?1:x>248?-1:2
    railFence(ctx,p,[x,0,z,q],w,cream,.896)
    const b=group(p,x,0,z);b.rotation.y=q*HALF
    for(let i=-2;i<=2;i++){
      const u=w*(i/5)
      box(b,.327,.214,.122,u,.677,.065,yellow,.011)
      for(let k=0;k<4;k++)box(b,.033,.214,.129,u+(k-1.5)*.071,.677,.069,char).rotation.z=-.42
    }
    board(b,1.42,.451,0,1.237,0,badge('この先 行止り','NO THROUGH ROAD',blue,cream,{ratio:3.1}),0,.438)
    for(const s of [-1,1])cyl(b,.031,.621,s*.621,1.023,0,steel,8)
  }
  freeze(p)
}
function electric(ctx){
  const poleId=badge('水 ノ 宮　三 丁 目','MIZUNOMIYA  •  3',teal,ivory,{ratio:3.19})
  for(const [rotation,row] of [
    [pi,[[158.792,9.983],[173.271,10.032],[188.636,10.068],[195.689,10.032],[206.989,10.072],[224.76,10.04],[244.121,10.102],[252.749,10.161]]],
    [0,[[158.988,25.373],[174.571,25.52],[188.672,25.418],[204.817,25.377],[222.476,25.509],[239.519,25.455],[252.224,25.431]]],
    [-HALF,[[204.397,13.722],[204.366,22.326],[204.262,36.371],[204.413,48.776]]]
  ]){
    const p=group(ctx.root)
    p.name='海岸通り・電線'
    infrastructure(p,(x,z,w,d)=>ctx.nav.block(x,z,w,d,-.287,8.36,'電柱'),{label:poleId,rows:[row],rotations:[rotation],lamp:ctx.lamp})
    freeze(p)
  }
}
function drains(p,x,z,w,rot=0){
  const q=group(p,x,0,z);q.rotation.y=rot
  const n=Math.ceil(w/1.291)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    box(q,w/n-.018,.091,.177,u,.022,0,i%3?'#978f7f':'#a39e91')
    if(i%4===1){
      box(q,.726,.022,.277,u,.007,.268,navy)
      for(let j=-6;j<=6;j++)box(q,.033,.009,.266,u+j*.054,.021,.268,steel)
      box(q,.741,.01,.027,u,.024,.267,steel)
    }
  }
  box(q,w,.014,.033,0,.006,.521,slate)
}
function street(ctx){
  electric(ctx)
  const p=group(ctx.root),n=ctx.nav
  p.name='水ノ宮三丁目・海岸通り'
  const crest=paint(368,368,(c,w,h)=>{
    circle(c,184,184,183,navy)
    for(const r of [79,133,149,168]){
      c.lineWidth=6;c.strokeStyle='#809191';c.beginPath();c.arc(184,184,r,0,tau);c.stroke()
    }
    for(let i=0;i<24;i++){
      c.save();c.translate(184,184);c.rotate(i*tau/24);rectangle(c,-6,99,12,26,'#91a099');c.restore()
    }
    text(c,'水ノ宮',184,179,42,'#b1bdbd',131)
  })
  for(const [x,z] of [[166.33,6.379],[178.54,4.689],[202.22,6.434],[225.794,7.793],[244.22,3.472],
    [179.74,30.375],[198.948,21.389],[200.512,36.81],[219.31,29.586],[241.458,28.33]]){
    panel(p,.746,.746,x,.009,z,crest,0,-HALF,.086)
  }
  for(const [a,b] of [[157,161.114],[164.078,195.428],[205.995,216.305],[219.467,251.389]]){
    drains(p,(a+b)/2,2.731,b-a)
    drains(p,(a+b)/2,9.516,b-a,pi)
  }
  for(const [a,b] of [[159.7,196.427],[204.171,253.227]]){
    for(const z of [26.1,31.805])drains(p,(a+b)/2,z,b-a,z<29?0:pi)
  }
  for(const [a,b] of [[12.971,22.764],[35.114,48.792]]){
    drains(p,197.394,(a+b)/2,b-a,HALF);drains(p,203.596,(a+b)/2,b-a,-HALF)
  }
  for(const x of [168.234,178.212,189.714,208.731,223.164,236.618,247.003]){
    railFence(ctx,p,[x,0,2.342,0],x>220?5.627:6.355,cream,.751)
    streetlamp(ctx,p,x-2.135,1.939,0,0,4.831)
  }
  for(const x of [160.76,184.463,195.697,214.481,231.838,248.202]){
    streetlamp(ctx,p,x,32.291,2,0,4.691)
  }
  for(const x of [167.487,182.699,208.914,231.755,244.845])streetlamp(ctx,p,x,23.734,2,1,3.741)
  for(const [x,z,h] of [[159.682,1.323,4.674],[173.744,1.126,5.347],[183.834,1.235,6.591],[193.253,1.196,5.859],
    [206.458,1.259,6.149],[213.562,1.132,4.69],[225.278,1.117,6.771],[241.682,1.178,4.683],[251.112,1.257,5.139]]){
    box(p,1.974,.332,1.227,x,.16,z,concrete)
    box(p,1.852,.013,1.147,x,.332,z,'#6c6348')
    n.block(x,z,1.974,1.226,-.247,.411,'松の植木鉢')
    ctx.garden.pine(x,z,h,.329,1,false)
    for(let k=-2;k<=2;k++){
      ctx.garden.shrub(x+.339*k,z-.193,.625,.467,.275)
      ctx.garden.tuft(x+.362*k,z-.413,.414,.311,.269)
    }
  }
  const stopPlate=new T.Shape()
  stopPlate.moveTo(-.336,.291);stopPlate.lineTo(.336,.291);stopPlate.lineTo(0,-.298);stopPlate.closePath()
  const stopBack=new T.ExtrudeGeometry(stopPlate,{depth:.024,bevelEnabled:false})
  for(const [x,z,ry] of [[195.514,2.136,-HALF],[205.391,9.952,HALF],[197.081,25.327,0],[203.891,32.739,pi]]){
    const s=group(p,x,0,z);s.rotation.y=ry
    cyl(s,.054,2.441,0,1.197,0,slate,9)
    const stop=paint(304,292,(c,w,h)=>{
      poly(c,[[2,17],[300,17],[151,278]],ivory);poly(c,[[21,29],[282,29],[151,257]],red)
      text(c,'止まれ',151,84,61,'#fff6d9',178)
      text(c,'STOP',151,149,33,'#fff6db',108)
    })
    mesh(s,stopBack,0,2.406,.037,steel)
    panel(s,.676,.65,0,2.406,.064,stop,0,0,.273)
    n.rail(x,z,x,z,.076,-.22,2.741,'止まれ')
  }
  directions(ctx,p,[161.022,0,1.846,0],[['潮見台','SHIOMIDAI',pi],['水ノ宮駅','Q15  MIZUNOMIYA',0,blue],['漁港・灯台','PORT & LIGHTHOUSE',0,teal]])
  directions(ctx,p,[219.847,0,1.913,0],[['水ノ宮灯台','LIGHTHOUSE',0,teal],['東浜口','BEACH',pi],['八幡隧道','HACHIMAN',pi,blue]])
  directions(ctx,p,[221.39,0,10.631,2],[['水ノ宮漁港','FISHING PORT',pi,teal],['潮見台','SHIOMIDAI',0]])
  directions(ctx,p,[195.391,0,25.028,0],[['灯台','LIGHTHOUSE',0,teal],['八幡隧道','HACHIMAN',pi]])
  freeze(p)
}

function anchor(ctx,p,x,z){
  const g=group(p,x,0,z)
  cyl(g,1.841,.213,0,.081,0,concrete,16)
  cyl(g,1.523,.263,0,.282,0,slate,16)
  cyl(g,1.365,.281,0,.512,0,sand,16)
  cyl(g,1.218,.137,0,.681,0,concrete,16)
  ctx.nav.rail(x,z,x,z,1.716,-.26,4.462,'錨の碑')
  const mast=group(g,0,.64,0)
  mast.rotation.set(-.079,-.436,-.235,'YXZ')
  cyl(mast,.136,2.616,0,1.445,0,patina,14)
  mesh(mast,new T.TorusGeometry(.294,.091,9,20),0,3.084,0,patina)
  rod(mast,[-1.274,2.259,0],[1.273,2.259,0],.103,patina,12)
  for(const s of [-1,1]){
    cyl(mast,.142,.159,1.199*s,2.259,0,patina,10).rotation.z=HALF
    cable(mast,[[0,.18,0],[s*.649,.39,0],[s*.994,.622,0],[s*1.307,1.263,0]],.127,patina,16)
    mesh(mast,new T.ConeGeometry(.365,.512,4),s*1.307,1.409,0,patina).rotation.z=.144*s
    cyl(mast,.149,.065,0,2.067+.38*s,0,oldGold,9)
    const g1=group(g);g1.rotation.y=pi*.5*(1-s)
    board(g1,1.213,.284,0,.486,1.319,badge('海 と 生 き る','PORT OF MIZUNOMIYA',navy,ivory,{ratio:4.19,mincho:true}),0,.417,false,brass)
    box(g,.284,.114,.248,s*1.26,.265,1.038,warm)
    ctx.lamp(x+s*1.536,1.037,z+1.226,'#ffdc93',1.273,4.726)
  }
  for(let j=0;j<21;j++){
    const a=j/20
    const o=mesh(mast,new T.TorusGeometry(.101,.024,6,9),.176-.074*a+Math.sin(a*tau)*.222,3.202-a*2.951,.072+.216*a+.117*Math.sin(pi*a),oldGold)
    o.rotation.y=HALF*(j%2)
    o.scale.set(.773,1.224,.91)
  }
}
function stationSquare(ctx){
  const p=group(ctx.root)
  p.name='水ノ宮・駅前広場'
  const n=ctx.nav,g=ctx.garden
  const X=214.418,Z=10.739
  cyl(p,.089,3.937,X,1.946,Z,navy,11)
  cyl(p,.224,.278,X,.143,Z,slate,11)
  for(const h of [.47,1.471,2.996])cyl(p,.117,.097,X,h,Z,oldGold,10)
  for(const s of [-1,1])clockFace(ctx,p,X,3.57,Z+.073*s,.531,s>0?0:pi,'水ノ宮駅')
  n.rail(X,Z,X,Z,.173,-.193,4.451,'水ノ宮駅時計')
  ctx.lamp(X,3.14,Z,'#ffe6bb',1.337,5.137)
  const art=group(p,223.317,0,13.535)
  art.rotation.y=pi
  for(const s of [-1,1]){
    box(art,.151,2.881,.142,1.688*s,1.38,0,teal)
    box(art,.273,.353,.287,1.688*s,.18,0,concrete)
    box(art,.181,.718,.111,1.688*s,1.232,0,brass)
  }
  box(art,3.876,.136,.947,0,2.828,0,teal)
  box(art,3.942,.076,.989,0,2.931,0,navy)
  for(const v of [-1,1])box(art,2.713,.044,.128,0,2.742,.336*v,pale)
  board(art,3.297,.856,0,2.131,0,seaMosaic(),0,.396,true,navy)
  const guide=reverse=>paint(1196,326,(c,w,h)=>{
    rectangle(c,0,0,w,h,navy);rectangle(c,8,8,w-16,h-16,cream)
    rectangle(c,16,16,w-32,60,teal)
    text(c,'水 ノ 宮  駅 前 案 内　　•　　MIZUNOMIYA',w/2,47,34,ivory,w-85)
    for(const [i,[jp,en,arrowAngle]] of [['漁港・灯台','LIGHTHOUSE',pi],['白砂浜','BEACH',0],['八幡隧道','HACHIMAN',0]].entries()){
      const x=202+395*i
      arrow(c,x,142,reverse?pi-arrowAngle:arrowAngle,red,79);text(c,jp,x,218,59,teal,305)
      text(c,en,x,271,28,navy,282)
      if(i)rectangle(c,x-192,101,3,181,'#aac1b8')
    }
  })
  board(art,3.295,.86,0,1.158,0,guide(false),0,.225,guide(true),navy)
  n.block(223.317,13.535,3.614,.246,-.245,2.89,'駅前案内')
  n.cover(223.317,13.535,3.899,.984,2.931)
  ctx.lamp(223.317,2.536,12.935,'#e1f4ff',.712,4.39)
  ctx.actions.push({id:'map',x:223.317,z:12.971,y:0,radius:1.992,hint:'展开海滨地图',tip:'水ノ宮駅前',run(){ctx.events.push({id:'map'})}})
  board(p,2.458,.636,218,2.417,17.609,seaMosaic(),0,.279,false,navy)
  board(p,2.016,.39,218,1.582,17.611,badge('水 ノ 宮 駅','MIZUNOMIYA   /   Q 15',teal,cream,{ratio:5.2}),0,.448,false,teal)
  for(const s of [-1,1])box(p,.091,2.901,.098,218+s*1.291,1.452,17.613,teal)
  bikePort(ctx,p,[222.613,0,23.249,2],6)
  const westTree=213.391
  for(const [x,z,h] of [[westTree,14.436,6.262],[222.981,17.385,6.766],[214.719,23.598,5.887]]){
    const b=group(p,x,0,z)
    cyl(b,1.26,.326,0,.163,0,concrete,12)
    const rim=cyl(b,1.332,.131,0,.371,0,'#aca594',12)
    const soil=cyl(b,1.171,.045,0,.447,0,'#584638',12)
    g.catchPetals(rim,soil)
    n.rail(x,z,x,z,1.251,-.164,.503,'駅の植樹桝')
    g.tree(x,z,h,x>220?'sakura':'green',.432,1,false)
    for(let i=0;i<9;i++)g.shrub(x+.811*Math.cos(i*tau/9),z+.803*Math.sin(i*tau/9),.563,.573+.088*Math.sin(i*1.71),.417)
  }
  for(const [x,z,q] of [[westTree,12.549,2],[westTree+1.846,14.461,1],[221.137,17.239,-1],[222.953,19.237,0],[216.561,23.641,1]]){
    bench(p,x,0,z,2.109,HALF*q)
    n.local([x,0,z,q],'駅前ベンチ').block(0,-.064,2.133,.666,-.117,1.038)
  }
  anchor(ctx,p,215.214,19.774)
  for(const [x,z] of [[214.368,16.138],[220.786,14.721],[220.198,21.644],[211.514,22.587],[225.876,16.141]])streetlamp(ctx,p,x,z,2,1,3.535)
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const z=10.516+j*1.285
      box(p,.152,.022,1.241,218+s*2.246,.006,z,teal)
      box(p,.131,.017,.246,218+s*2.246,.014,z,pale)
    }
  }
  // The station already has warning tiles between the road and the
  // first step. Place the guide ribs on the opposite sidewalk only.
  tactile(p,COAST,0,2.485,2.11)
  for(let j=1;j<=6;j++)for(const s of [-1,1]){
    const x=COAST+s*.15,z=2.485-j*.3
    box(p,.295,.014,.294,x,.005,z,'#e5a330')
    for(const u of [-.099,-.033,.033,.099])box(p,.028,.008,.25,x+u,.014,z,yellow)
  }
  freeze(p)
}
export function village(ctx){
  for(const [i,house] of homes.entries())dwelling(ctx,house,71+i)
  for(const b of buildings)mansion(ctx,{...b,sub:'MIZUNOMIYA   •   RESIDENCE'})
  rim(ctx)
  street(ctx)
  stationSquare(ctx)
  // Park on the pavement side of each wall, outside gates and planter beds.
  for(const [x,z,a,variant] of [
    [160.926,10.742,.064,1],
    [174.018,14.571,1.593,2],
    [190.533,10.924,3.089,3],
    [241.261,33.226,.107,5]
  ])bike(ctx,x,z,a,variant)
}

