import * as THREE from 'three'
import { group, box, solid, cyl, rod, cord, shade, random, paint, panel, label } from './kit.js'

const pi = Math.PI, half = pi / 2, tau = 2 * pi
const x0 = -8.35, x1 = 6.80, z0 = -6.15, z1 = 7.30
const radius = 1.58, cx = -5.95 + radius, cz = 5.10 - radius
const cream = '#f9efdb', steel = '#666677', cable = '#302e40'

function circle(c,x,y,r,col) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x,y,r,0,tau)
  c.fill()
}

// Centre and radius shared by the edge of the walk, gutter and road stripes.
function pavement(r) {
  const s = new THREE.Shape()
  s.moveTo(cx-r,-z0)
  s.lineTo(cx-r,-cz)
  s.absarc(cx,-cz,r,pi,1.5*pi,false)
  s.lineTo(x1,-cz-r)
  s.lineTo(x1,-z0)
  s.closePath()
  return s
}
function streetRibbon(c,r,width,col) {
  c.beginPath()
  c.moveTo(cx-r,z0)
  c.lineTo(cx-r,cz)
  c.arc(cx,cz,r,pi,half,true)
  c.lineTo(x1,cz+r)
  c.lineWidth=width
  c.strokeStyle=col
  c.stroke()
}
function asphalt(c,w,h) {
  const rand=random(1744)
  c.scale(w/(x1-x0),h/(z1-z0))
  c.translate(-x0,-z0)
  c.fillStyle='#696d79'
  c.fillRect(x0,z0,x1-x0,z1-z0)
  for(let i=0;i<110;i++) {
    const x=x0+rand()*15.1, z=z0+rand()*13.4
    if(x>-5.8 && z<4.9) continue
    c.fillStyle=rand()<.5?'#43476124':'#faf3e614'
    c.beginPath()
    for(let j=0;j<22;j++) {
      const a=j*tau/22, r=.08+rand()*.19
      c.lineTo(x+r*Math.cos(a),z+r*Math.sin(a)*.6)
    }
    c.fill()
  }
  // A narrow channel darkens towards the granite curb.
  streetRibbon(c,radius+.14,.32,'#575864')
  streetRibbon(c,radius+.135,.275,'#aba499')
  streetRibbon(c,radius+.055,.105,'#88837e')
  streetRibbon(c,radius+.012,.034,'#5e5960')
  for(let i=0;i<270;i++) {
    const t=rand()*.275
    c.fillStyle=i%2?'#d9d6cb77':'#53505652'
    c.fillRect(cx-radius-t,z0+rand()*(cz-z0),.012+rand()*.035,rand()*.08)
    c.fillRect(cx+rand()*(x1-cx),cz+radius+t,rand()*.08,.012+rand()*.035)
  }
  streetRibbon(c,radius+.48,.117,'#f4efdf')
  c.fillStyle='#f4efdf'
  c.fillRect(-4.32,5.58,.17,1.72)
  c.save()
  c.translate(-3.18,6.44)
  c.rotate(-half)
  c.scale(1,1.53)
  label(c,'30',0,0,1.03,'#eee9db',1.24,800,'Arial, sans-serif')
  c.restore()
  c.strokeStyle='#dfb75a'
  c.lineWidth=.045
  c.strokeRect(-7.16,-4.6,.58,.91)
  c.save()
  c.translate(-6.87,-4.145)
  c.rotate(-half)
  label(c,'消火栓',0,0,.26,'#efc557',.83)
  c.restore()
  // A loose, broken wash of off-frame leaf shadows, confined to the asphalt.
  const leaf=random(7038)
  for(const [x,z,r] of [[-8.59,3.6,1.87],[-8.24,5.1,1.62],[-8.26,6.55,1.52],
                         [-6.8,7.54,1.56],[5.83,7.51,1.72],[7.07,6.1,1.13]]){
    for(let j=0;j<24;j++){
      const a=leaf()*tau, reach=leaf()*r
      const px=x+Math.sin(a)*reach,pz=z+Math.cos(a)*reach
      c.fillStyle=j%2?'#33375618':'#46466926'
      c.beginPath()
      for(let i=0;i<23;i++){
        const angle=i*tau/23, size=r*(.1+leaf()*.196)
        c.lineTo(px+size*Math.cos(angle),pz+size*Math.sin(angle)*.79)
      }
      c.fill()
    }
  }
  // Small flecks break up the linework without coarse photographic asphalt.
  for(let i=0;i<46000;i++) {
    const x=x0+rand()*15.15,z=z0+rand()*13.45
    if(x>-5.7 && z<4.8) continue
    c.fillStyle=i%2?'#28243835':'#f3e7dc30'
    c.fillRect(x,z,.006+rand()*.021,.006+rand()*.017)
  }
}

function paving(c,w,h) {
  const rand=random(7933)
  c.scale(w/(x1-x0),h/(z1-z0))
  c.translate(-x0,-z0)
  c.fillStyle='#a39b96'
  c.fillRect(x0,z0,x1-x0,z1-z0)
  const tints=['#c9c1b5','#d2c8b9','#cec4b7','#d0c6bc','#c9bfb4','#cdc2b6']
  function tile(x,z,w,d) {
    c.fillStyle=tints[Math.floor(rand()*tints.length)]
    c.fillRect(x+.006,z+.006,w-.012,d-.012)
    c.fillStyle='#e6dfcf'
    c.fillRect(x+.009,z+.009,w-.018,.009)
  }
  for(let j=0;j<26;j++)
    for(let i=0;i<23;i++) tile(-6.39+(j%2)*.32+i*.64,z0+j*.48,.64,.48)
  streetRibbon(c,radius-.255,.209,'#8e8782')
  for(let t=cx;t<x1;t+=.225) tile(t,4.761,.225,.175)
  for(let t=cz-.225;t>z0-.23;t-=.225) tile(-5.787,t,.175,.225)
  for(let i=0;i<10;i++) {
    c.save()
    c.translate(cx,cz)
    c.rotate(-(i+.5)*pi/20)
    tile(-1.415,-.104,.18,.208)
    c.restore()
  }
  for(let i=0;i<30000;i++) {
    c.fillStyle=i%2?'#7567662c':'#fff6df58'
    c.fillRect(x0+rand()*15.15,z0+rand()*13.45,.008+rand()*.03,.012)
  }
}

function pavementAndRoad(p) {
  const w=x1-x0, d=z1-z0, x=(x0+x1)*.5, z=(z0+z1)*.5
  const body = new THREE.ExtrudeGeometry(pavement(radius-.13),{depth:.14,bevelEnabled:false,curveSegments:18})
  solid(p,body,0,-.144,0,'#a49a91',false).rotation.x=-half
  const top = new THREE.ShapeGeometry(pavement(radius-.13),18)
  const pos = top.getAttribute('position'), uv = top.getAttribute('uv')
  for(let i=0;i<pos.count;i++) uv.setXY(i,(pos.getX(i)-x0)/w,1+(pos.getY(i)+z0)/d)
  const walk = new THREE.MeshLambertMaterial({map:paint(2304,2048,paving)})
  solid(p,top,0,0,0,walk,false).rotation.x=-half

  const curbTints=['#c6bdb1','#d7cdbd','#ccc1ae','#d4cabc']
  const straight=(x1-cx)/17, side=(cz-z0)/15
  for(let i=0;i<17;i++) box(p,straight-.005,.15,.154,cx+straight*(i+.5),-.07,5.023,curbTints[i%4])
  for(let i=0;i<15;i++) box(p,.154,.15,side-.005,-5.873,-.07,z0+side*(i+.5),curbTints[i%4])
  for(let i=0;i<5;i++) {
    const a=pi+i*pi/10+.002, b=a+pi/10-.004
    const segment=new THREE.Shape()
    segment.absarc(cx,-cz,radius,a,b,false)
    segment.absarc(cx,-cz,radius-.154,b,a,true)
    segment.closePath()
    const g=new THREE.ExtrudeGeometry(segment,{depth:.15,bevelEnabled:false,curveSegments:6})
    solid(p,g,0,-.145,0,curbTints[i%4]).rotation.x=-half
  }
  function grate(x,z,ry) {
    const g=group(p,x,-.097,z)
    g.rotation.y=ry
    box(g,.59,.009,.257,0,.002,0,'#595559')
    box(g,.547,.007,.209,0,.009,0,'#363545',false)
    for(let i=-6;i<=6;i++) box(g,.017,.009,.2,i*.041,.015,0,'#77747b',false)
    for(const t of [-1,1]) box(g,.55,.008,.013,0,.02,t*.073,'#a19b93',false)
  }
  for(const px of [-2.37,1.09,4.77]) grate(px,5.23,0)
  for(const pz of [-4.55,-.87,2.32]) grate(-6.083,pz,half)

  // Two cast covers, with a five-petal motif and a tactile tile strip on the walk.
  const lid=paint(256,256,c=>{
    for(const [r,col] of [[127,'#3c3946'],[119,'#8a8582'],[115,'#4a4955'],[84,'#878183'],[80,'#595762']]) circle(c,128,128,r,col)
    c.translate(128,128)
    for(let i=0;i<40;i++){
      c.rotate(tau/40)
      c.fillStyle='#838288'
      c.fillRect(-3,-108,6,18)
    }
    for(let i=0;i<5;i++){
      c.rotate(tau/5)
      c.beginPath()
      c.moveTo(0,-12)
      c.quadraticCurveTo(-47,-44,-10,-71)
      c.lineTo(0,-56)
      c.lineTo(10,-71)
      c.quadraticCurveTo(47,-44,0,-12)
      c.fillStyle='#a29f9a'
      c.fill()
    }
    circle(c,0,0,9,'#a29f9a')
  })
  panel(p,.69,.69,4.36,-.1,6.37,lid,0,-half)
  panel(p,.49,.49,-7.34,-.1,2.46,lid,0,-half)
  for(let i=0;i<3;i++) {
    const tx=-4.19+.313*i
    box(p,.302,.009,.302,tx,.005,4.56,'#d8ac53',false)
    for(let j=0;j<5;j++) for(let k=0;k<5;k++)
      cyl(p,.011,.006,tx+(j-2)*.053,.012,4.56+(k-2)*.053,'#f7cd66',6,false)
  }
}

function rail(p,x,z,length,ry,count,streetTag=false) {
  const g=group(p,x,0,z)
  g.rotation.y=ry
  const white='#f4efe1', clasp='#afa99e'
  const corner=.105, height=.788
  for(let i=0;i<=count;i++) {
    const u=length*i/count
    cyl(g,.071,.023,u,.012,0,'#807d79',14,false)
    cyl(g,.052,.04,u,.035,0,clasp,14)
    cyl(g,.034,height-corner,u,(height-corner)/2,0,white,12,false)
    for(const y of [.23,.481]) {
      cyl(g,.041,.052,u,y,0,clasp,12,false)
      cyl(g,.043,.032,u,y,0,white,12,false)
      box(g,.017,.019,.09,u,y,0,steel,false)
    }
    if(i!==0 && i!==count) {
      cyl(g,.034,corner,u,height-corner/2,0,white,12,false)
      cyl(g,.043,.058,u,height-.053,0,clasp,12,false)
      cyl(g,.045,.034,u,height-.053,0,white,12,false)
    }
  }
  for(const y of [.23,.481]) rod(g,[0,y,0],[length,y,0],.021,white,10)
  rod(g,[corner,height,0],[length-corner,height,0],.034,white,12)
  for(const s of [-1,1]) {
    const x=s<0?length:0
    const line=Array.from({length:6},(_,i)=>[x+s*corner*(1-Math.cos(i*pi/10)),height-corner+corner*Math.sin(i*pi/10),0])
    cord(g,line,.034,white,8)
  }
  if(streetTag) {
    const tag=paint(360,92,(c,w,h)=>{
      c.fillStyle='#e2dfce'
      c.fillRect(0,0,w,h)
      c.fillStyle='#376786'
      c.fillRect(5,5,w-10,h-10)
      label(c,'スクールゾーン',180,46,49,'#ebf4ee',313)
    })
    const px=length*.384
    for(const a of [-.16,.16]) rod(g,[px+a,.68,.012],[px+a,.811,.012],.014,steel)
    box(g,.475,.131,.022,px,.705,.034,'#858280')
    panel(g,.456,.116,px,.705,.049,tag)
  }
}

function postbox(parent) {
  const p=group(parent,-4.88,0,2.68)
  p.rotation.y=-.59
  const red='#df3525', dark='#8e2728', bright='#f35232'
  shade(p,1,.91,0,0,0,.36)
  cyl(p,.203,.084,0,.042,0,'#656067',24)
  cyl(p,.147,.107,0,.116,0,'#47434a',20)
  cyl(p,.101,.279,0,.246,0,'#52494b',20)
  cyl(p,.197,.05,0,.372,0,dark,22)
  const profile=[[.07,.356],[.211,.407],[.231,.448],[.231,1.205],[.254,1.216],[.254,1.254],[.23,1.295],[.197,1.337],[.13,1.371],[.058,1.39],[.001,1.39]]
  solid(p,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),32),0,0,0,red,false)
  for(const [y,r,col] of [[.429,.238,dark],[.46,.235,bright],[1.197,.236,dark],[1.245,.261,bright]]) cyl(p,r,.024,0,y,0,col,28)
  cyl(p,.029,.028,0,1.4,0,bright,14,false)
  box(p,.304,.104,.07,0,1.11,.211,dark)
  box(p,.283,.069,.018,0,1.105,.242,'#40323a',false)
  box(p,.328,.04,.134,0,1.17,.216,red).rotation.x=.09
  box(p,.265,.428,.063,0,.753,.207,red)
  box(p,.014,.074,.028,.099,.715,.244,steel,false)
  const face=paint(180,252,(c,w,h)=>{
    label(c,'〒',90,42,86,cream,112)
    label(c,'P O S T',90,101,25,cream,130)
    c.fillStyle=cream
    c.fillRect(17,138,146,99)
    label(c,'取集時刻',90,155,19,dark,121)
    for(let i=0;i<3;i++) label(c,['09:15　09:35','13:30　14:00','16:20　16:40'][i],90,177+20*i,16,steel,117)
  })
  panel(p,.211,.331,0,.766,.242,face)
  for(const y of [.597,.883]) box(p,.024,.063,.039,-.122,y,.232,dark,false)
}

function streetMirror(parent) {
  const p=group(parent,-4.55,0,4.69)
  p.rotation.y=-.92
  const orange='#e78231'
  shade(p,.47,.43,0,.009,0,.34)
  cyl(p,.093,.038,0,.02,0,'#8b8176')
  cyl(p,.044,2.78,0,1.39,0,orange,16)
  cyl(p,.048,.044,0,2.789,0,'#eda14a')
  for(const y of [1.63,1.68,2.31,2.58]) cyl(p,.051,.035,0,y,0,'#f5dfad',12,false)
  // Leave the rim clear of the pole and join the clamps behind the mirror.
  const mount=-.465
  for(const y of [2.31,2.58]) rod(p,[0,y,0],[mount,2.438,-.067],.027,steel)
  cyl(p,.091,.095,mount,2.438,-.039,steel,14).rotation.x=half+.135
  const g=group(p,mount,2.438,.043)
  g.rotation.x=.135
  cyl(g,.356,.081,0,0,0,orange,48).rotation.x=half
  cyl(g,.321,.021,0,0,.04,'#4c464a',48,false).rotation.x=half
  const mirror=paint(384,384,(c,w,h)=>{
    const gr=c.createLinearGradient(0,0,0,h)
    gr.addColorStop(0,'#7ca2b5')
    gr.addColorStop(.51,'#dfeadf')
    gr.addColorStop(.52,'#b3b0a7')
    gr.addColorStop(1,'#768598')
    c.fillStyle=gr
    c.fillRect(0,0,w,h)
    c.fillStyle='#9f8f83'
    c.beginPath()
    c.moveTo(0,51)
    c.lineTo(135,141)
    c.lineTo(156,199)
    c.lineTo(0,249)
    c.fill()
    for(let i=0;i<12;i++) circle(c,184+i*18,180-i*8,18+i*4,i%2?'#6d8672':'#86a188')
    c.strokeStyle='#faf3ce'
    c.lineWidth=13
    c.beginPath()
    c.moveTo(77,377)
    c.quadraticCurveTo(103,254,315,211)
    c.stroke()
    c.fillStyle='#f0fbfb76'
    c.rotate(.54)
    c.fillRect(196,-185,44,550)
    c.fillRect(259,-185,12,550)
    c.resetTransform()
    c.globalCompositeOperation='destination-in'
    circle(c,192,192,192,'#fff')
  })
  panel(g,.601,.601,0,0,.056,mirror)
  const hood=new THREE.CylinderGeometry(.362,.362,.134,24,1,true,-1.17,2.34)
  hood.rotateX(-half)
  const rim=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:orange})
  solid(g,hood,0,0,.065,rim,true)
  for(const t of [-.97,0,.97])
    cyl(g,.014,.086,.345*Math.sin(t),.345*Math.cos(t),.019,orange,7).rotation.x=half
  box(p,.118,.408,.02,0,1.33,.05,'#f6db8b')
  const warning=paint(90,307,(c,w,h)=>{
    c.fillStyle='#ffefca'
    c.fillRect(0,0,w,h)
    ;[...'注　意'].forEach((ch,i)=>label(c,ch,45,63+i*92,70,'#c94228',71))
    circle(c,45,151,10,'#cd4533')
  })
  panel(p,.11,.395,0,1.33,.064,warning)
}

function speedLimit(p) {
  const g=group(p,-.287,2.94,.185)
  g.rotation.y=-.26
  for(const y of [-.48,.025]) {
    cyl(p,.136,.046,0,2.94+y,0,'#8a8175',14,false)
    box(g,.45,.037,.039,.103,y,-.04,steel)
    rod(p,[0,2.94+y,.191],[0,2.94+y,.055],.024,steel)
  }
  cyl(g,.33,.043,0,0,0,'#a09993',44).rotation.x=half
  const sign=paint(352,352,c=>{
    circle(c,176,176,176,'#d44b37')
    circle(c,176,176,140,'#fff9e5')
    label(c,'30',176,182,176,'#344a6f',233,800,'Arial, sans-serif')
  })
  panel(g,.652,.652,0,0,.025,sign)
  const note=paint(216,80,(c,w,h)=>{
    c.fillStyle='#fdf1da'
    c.fillRect(0,0,w,h)
    label(c,'ここから',108,41,45,'#4e4854',177)
  })
  box(g,.483,.193,.044,0,-.469,0,'#756e6e')
  panel(g,.458,.171,0,-.469,.025,note)
}

function transformer(p) {
  const x=-.335, z=.118
  const g=group(p,x,5.985,z)
  for(const h of [5.63,6.28]) {
    cyl(p,.12,.066,0,h,0,steel,16)
    box(p,.343,.057,.094,-.152,h,.048,steel)
  }
  cyl(g,.244,.773,0,0,0,'#aaa69c',24)
  for(let i=0;i<16;i++) {
    const a=tau*i/16
    box(g,.023,.608,.058,.256*Math.sin(a),-.03,.256*Math.cos(a),'#85827f',false).rotation.y=a
  }
  for(const y of [-.376,.37,.405]) cyl(g,.261,.03,0,y,0,'#88868a',24)
  cyl(g,.242,.024,0,.431,0,'#c4bfb4',24,false)
  for(const s of [-1,1]) {
    const u=.113*s
    cyl(g,.043,.157,u,.506,0,'#77717a')
    for(let j=0;j<3;j++) cyl(g,.056,.019,u,.456+.038*j,0,cream,12,false)
    cord(g,[[u,.564,0],[u-.023,.715,0],[u+.086,.792,s*.064],[.319,.793,s*.216],[.332,1.05,s*.22]],.013,cable)
  }
  cord(g,[[.181,-.273,.142],[.285,-.42,.173],[.364,-.427,.025],[.478,-.269,-.036],[.448,-.054,-.077]],.013,cable)
  const tag=paint(116,82,(c,w,h)=>{
    c.fillStyle='#e7e3d8'
    c.fillRect(0,0,w,h)
    label(c,'10',58,45,67,'#535156',88)
  })
  panel(g,.106,.072,0,.053,.29,tag)
}

function poles(p) {
  const goldBands=paint(512,512,(c,w,h)=>{
    c.fillStyle='#2c2939'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#f2c748'
    c.lineWidth=38
    for(let i=-5;i<=6;i++){
      c.beginPath()
      c.moveTo(0,i*102.4)
      c.lineTo(w,i*102.4+409.6)
      c.stroke()
    }
  })
  const stripes=new THREE.MeshLambertMaterial({map:goldBands})
  const id=paint(116,280,(c,w,h)=>{
    c.fillStyle='#434f69'
    c.fillRect(0,0,w,h)
    c.strokeStyle=cream
    c.lineWidth=3
    c.strokeRect(6,6,w-12,h-12)
    label(c,'二',58,57,59,cream,87)
    label(c,'ノ',58,125,51,cream,87)
    label(c,'七',58,185,53,cream,87)
    label(c,'10–8',58,241,28,cream,87)
  })
  function mast(x,z,h,guard=true) {
    const g=group(p,x,0,z)
    shade(g,.77,.76,0,.009,0,.26)
    cyl(g,.202,.043,0,.023,0,'#94897e',22)
    solid(g,new THREE.CylinderGeometry(.086,.137,h,20),0,h*.5,0,'#d3cbb9')
    cyl(g,.09,.047,0,h+.018,0,'#877f7b',16)
    if(guard) {
      solid(g,new THREE.CylinderGeometry(.145,.151,.925,36,1,true),0,.538,0,stripes,false)
      for(const y of [.076,1.008]) cyl(g,.152,.033,0,y,0,cable,24,false)
      cyl(g,.14,.075,0,1.294,0,'#d37247',20,false)
      cyl(g,.14,.023,0,1.335,0,cream,20,false)
    }
    const plaque=group(g)
    plaque.rotation.y=-.6
    box(plaque,.145,.36,.019,0,1.952,.13,steel)
    panel(plaque,.134,.342,0,1.952,.143,id)
    for(const y of [1.646,2.362,3.839,4.139,4.66,5.303,5.565,6.024,h-.542,h-.355]) {
      const r=.148-y*.0065
      cyl(g,r,.039,0,y,0,'#898784',18,false)
      cyl(g,r+.003,.013,0,y+.016,0,'#b0a79b',18,false)
      box(g,.044,.059,.041,0,y,r,steel,false)
    }
    for(let j=0;j<6;j++){
      const y=3.35+j*.484, s=j%2 ? -1:1
      rod(g,[0,y,0],[s*.23,y,0],.012,steel)
      cyl(g,.017,.025,s*.225,y+.004,0,steel,8,false)
    }
    return g
  }
  function arm(g,ry,h,span) {
    const b=group(g,0,h,0)
    b.rotation.y=ry
    box(b,2*span+.18,.072,.085,0,0,0,'#726e73')
    for(const s of [-1,1]){
      const u=s*span
      rod(b,[0,-.325,0],[u,0,0],.018,steel)
      cyl(b,.023,.256,u,.149,0,steel,10,false)
      for(const y of [.087,.139,.193])
        cyl(b,.05,.021,u,y,0,'#ece5d8',12,false)
      cyl(b,.033,.049,u,.242,0,cable,10,false)
    }
  }
  const a=mast(-5.49,3.85,7.63)
  const b=mast(6.15,4.60,7.77,false)
  const c=mast(-5.5,-3,7.32,false)
  transformer(a)
  speedLimit(c)
  // Upper wires and telephone cable terminate on the same porcelain hardware.
  arm(a,half,7.318,.457)
  arm(b,half,7.45,.457)
  arm(a,0,6.987,.464)
  arm(c,0,7.00,.464)
  for(const s of [-1,1]) {
    const off=.457*s
    cord(p,[[-5.49,7.56,3.85+off],[-2.7,7.21,4+off],[.33,7.127,4.23+off],[3.1,7.278,4.43+off],[6.15,7.692,4.6+off]],.0105,cable,32)
    cord(p,[[-5.49+.464*s,7.229,3.85],[-5.495+.464*s,6.917,.47],[-5.5+.464*s,7.242,-3]],.011,cable,24)
  }
  for(const g of [a,b,c]) {
    box(g,.53,.057,.053,-.093,6.57,0,steel)
    box(g,.059,.059,.4,0,6.57,.189,steel)
    for(const [x,z] of [[-.286,0],[0,.32]]) cyl(g,.044,.11,x,6.616,z,'#6f7079',10,false)
  }
  cord(p,[[-5.49,6.63,4.17],[-2.51,6.219,4.34],[.77,6.12,4.55],[3.2,6.241,4.73],[6.15,6.63,4.92]],.015,cable,32)
  cord(p,[[-5.776,6.63,3.85],[-5.78,6.19,.4],[-5.786,6.63,-3]],.015,cable,22)
  cord(a,[[-.286,6.63,0],[-.31,6.546,.278],[-.103,6.643,.354],[0,6.63,.32]],.014,cable)
  cord(b,[[0,6.63,.32],[-.112,6.56,.274],[-.112,6.071,.166],[-.157,5.714,.172],[-.226,5.568,.188]],.014,cable)
  for(const u of [0,.024]) {
    const loop=new THREE.TorusGeometry(.206+u,.014,6,32)
    solid(b,loop,-.221,5.36,.189,cable,false)
  }
  box(b,.119,.257,.121,-.064,5.811,.141,'#928c82')
  for(const y of [4.145,4.672,5.306]) rod(b,[0,y,.1],[-.088,y,.142],.018,steel)
  rod(b,[-.088,4.145,.142],[-.088,5.81,.142],.015,cable)
}

export function buildStreet(parent,utilities) {
  const p=group(parent)
  p.name='角の道 ｜ 路面与公共设施'
  pavementAndRoad(p)
  rail(p,-2.8,4.86,7.2,0,3,true)
  rail(p,-5.72,-3.47,2.26,half,1)
  rail(p,-5.72,1.76,4.17,half,2)
  postbox(p)
  streetMirror(p)
  poles(utilities)
}
