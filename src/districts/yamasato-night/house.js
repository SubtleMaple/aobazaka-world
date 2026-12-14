import * as T from 'three'
import {box,group,cyl,rod,cable,metal,mesh,paint,panel,random,glow,freeze} from './kit.js'
import {beam,wood,upright,plaster,tin,stone,agedSteel,dark,glass,roofMetal,cableMat,downpipe} from './finishes.js'
import {kawara} from './kawara.js'

const rand=random(198)
const brass=metal('#ae9274',.58,.42)
const curtains=[0,1,2].map((v)=>{
  const tex=paint(384,300,(c,w,h)=>{
    const fall=c.createRadialGradient(w*.59,h*.24,1,w*.5,h*.33,w*.7)
    const colors=[['#777f7e','#414945','#23282a'],['#ffe9b5','#e3974f','#944927'],['#ffd89d','#d57c39','#612713']][v]
    fall.addColorStop(0,colors[0]);fall.addColorStop(.52,colors[1]);fall.addColorStop(1,colors[2])
    c.fillStyle=fall;c.fillRect(0,0,w,h)
    // Aged rice paper, shadow of the curtains along the sides.
    for(let i=0;i<w;i++) {
      const fold=.05+.075*(Math.sin(i*.157+Math.sin(i*.05))*.5+.5)+.11*rand()
      c.fillStyle='rgba(49,30,24,'+(i<w*.14||i>w*.85?fold*1.9:fold*.72)+')'
      c.fillRect(i,0,1,h)
    }
    for(let i=0;i<14000;i++){
      c.fillStyle=rand()>.5?'#fff8d412':'#150e100e'
      c.fillRect(w*rand(),h*rand(),1+rand()*2,rand()*3)
    }
    c.fillStyle='#251d1a30';c.fillRect(0,h*.78,w,h*.22)
    for(let i=0;i<4;i++)c.fillRect(rand()*w*.72,h-40-rand()*48,58,110)
  })
  const mat=new T.MeshStandardMaterial({map:tex,color:v?0x896144:0x697b7e,roughness:.48,
    emissive:v?0xffdeb1:0,emissiveMap:tex,emissiveIntensity:v===1?1.85:v===2?1.12:0})
  mat.name='Translucent paper '+v
  return mat
})
function shutters(p,w,h,x,y,z) {
  box(p,w,h,.051,x,y,z,beam)
  for(let j=0;j<Math.floor(h/.114);j++)
    box(p,w-.069,.092,.038,x,y+h/2-.079-j*.114,z+.045,wood).rotation.x=-.21
  for(const s of [-1,1])box(p,.046,h+.015,.055,x+s*(w-.05)/2,y,z+.055,upright)
}
function eave(parent,x,y,w,d=.55){
  const p=group(parent,x,y,.045)
  p.rotation.x=.175
  box(p,w,.065,d,0,0,d/2,beam)
  box(p,w+.066,.033,d+.06,0,.041,d/2,roofMetal)
  box(p,w+.066,.092,.041,0,.012,d+.025,roofMetal)
  for(let i=0;i<=Math.ceil(w/.42);i++)box(p,.022,.023,d+.04,w*(i/Math.ceil(w/.42)-.5),.069,d/2,tin)
  for(const s of [-1,1]){
    const x=(w/2-.22)*s
    box(p,.086,.107,d,x,-.062,d/2,wood)
    rod(p,[x,-.318,.013],[x,-.087,d-.085],.041,beam,6)
  }
}
function windowSet(parent,x,y,w,h,light,panes=3,rail=false) {
  const p=group(parent,x,y,0)
  if(!rail)box(p,w+.11,h+.154,.116,0,0,.044,beam)
  for(const s of [-1,1]){
    box(p,w+.27,.091,.228,0,s*(h/2+.035),.096,wood)
    box(p,.072,h+.11,.128,s*(w/2+.018),0,.105,upright)
  }
  const pw=w/panes
  for(let i=0;i<panes;i++){
    const sx=pw*(i+.5)-w/2
    const m=Array.isArray(light)?light[i]:light
    if(rail){
      // Retain the warm shoji at the edges while the central panes
      // give the guest room a real view onto the bend in the mountain road.
      const pane=curtains[m].clone()
      pane.transparent=true;pane.depthWrite=false;pane.side=T.DoubleSide
      pane.opacity=i===0||i===panes-1?.246:.033
      pane.emissiveIntensity=m?.43:0
      mesh(p,new T.PlaneGeometry(pw-.021,h),sx,0,.113,pane)
    }else box(p,pw-.026,h,.041,sx,0,.113,curtains[m])
    const dz=.151+.023*(i%2)
    for(const side of [-1,1]){
      box(p,.033,h,.049,sx+side*(pw/2-.016),0,dz,beam)
      box(p,pw,.042,.052,sx,side*(h/2-.015),dz,wood)
    }
    for(let j=1;j<4;j++)box(p,.014,h,.018,sx-pw*.5+pw*j/4,0,.142,wood)
    const n=m?6:3
    for(let j=1;j<n;j++)box(p,pw,.018,.021,sx,h*(j/n-.5),.141,wood)
    box(p,pw,.041,.042,sx,-h*.145,dz,beam)
    if(m)glow(p,sx,.08,.205,w*.93,0xffa84c,.053)
  }
  if(rail){
    const base=-h/2-.195
    box(p,w+.39,.107,.604,0,base,.3,beam)
    for(let j=0;j<3;j++)box(p,w+.42,.028,.127,0,base+.067,.215+j*.145,wood)
    for(const s of [-1,1]){
      box(p,.045,.93,.045,s*(w+.26)/2,base+.442,.566,tin)
      box(p,.046,.045,.55,s*(w+.26)/2,base+.91,.29,tin)
      rod(p,[s*w*.45,base-.39,.06],[s*w*.45,base-.041,.53],.029,agedSteel)
    }
    for(let j=0;j<=18;j++)box(p,.022,.82,.024,(j/18-.5)*(w+.24),base+.451,.566,roofMetal)
    for(const dy of [.09,.72,.907])box(p,w+.32,.044,.047,0,base+dy,.566,agedSteel)
  }
}
function timber(p,w,front=false,door=false) {
  if(door){
    const split=(h,d,y,z,m)=>{
      for(const [lo,hi] of [[-w/2,-1.104],[1.029,w/2]])box(p,hi-lo,h,d,(hi+lo)/2,y,z,m)
    }
    split(.49,.06,.381,0,stone)
    split(.1,.134,.614,.019,beam)
    split(.065,.133,1.261,.084,wood)
    for(const h of [3.105,3.34,5.91,6.14])box(p,w+.085,h===3.105?.173:.1,.134,0,h,.019,beam)
    for(let i=0;i<=4;i++){
      const x=w*(i/4-.5)
      if(i===2)box(p,.12,3.725,.13,x,4.316,.025,upright)
      else if(i===1){
        box(p,.12,2.991,.13,x,2.059,.025,upright)
        box(p,.12,.638,.13,x,5.855,.025,upright)
      }else box(p,.12,5.64,.13,x,3.35,.025,upright)
    }
    const n=Math.ceil(w/.183)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),m=rand()>.34?upright:beam
      if(x< -1.152||x>1.104)box(p,w/n-.006,.688,.076,x,.905,.057,m)
    }
    for(let i=0;i<3;i++)box(p,w,.036,.099,0,2.77+i*.092,.042,wood)
    return
  }
  box(p,w,.49,.06,0,.381,0,stone)
  for(const h of [.614,3.105,3.34,5.91,6.14])box(p,w+.085,h===3.105?.173:.1,.134,0,h,.019,beam)
  const count=front?4:3
  for(let i=0;i<=count;i++)box(p,.12,5.64,.13,w*(i/count-.5),3.35,.025,upright)
  // Dark timber skirt at the rain line.
  const n=Math.ceil(w/.183)
  for(let i=0;i<n;i++)box(p,w/n-.006,.688,.076,w*((i+.5)/n-.5),.905,.057,rand()>.34?upright:beam)
  box(p,w,.065,.133,0,1.261,.084,wood)
  for(let i=0;i<3;i++)box(p,w,.036,.099,0,2.77+i*.092,.042,wood)
}
function gable(p){
  for(let i=-17;i<=17;i++){
    const h=1.54-Math.abs(i)*.086
    box(p,.171,h,.16,i*.17,6.13+h/2,-.023,i%4===0?beam:upright)
  }
  for(const side of [-1,1]){
    box(p,3.432,.151,.203,side*1.49,6.866,.062,beam).rotation.z=-side*Math.atan(.506)
    box(p,.104,.724,.13,side*1.286,6.497,.082,wood)
    box(p,.098,1.041,.13,side*.81,6.684,.082,beam)
  }
  shutters(p,1.028,.543,0,6.675,.136)
  box(p,1.293,.075,.29,0,7.003,.172,beam)
  box(p,.118,.452,.142,0,7.317,.097,beam)
}
function condenser(p,x,y,z) {
  const housing=metal('#c0bdb1',.72,.08)
  const a=group(p,x,y,z)
  for(const s of [-1,1])box(a,.113,.163,.47,.343*s,-.375,0,stone)
  box(a,.99,.64,.389,0,0,0,housing,.015)
  box(a,.193,.516,.039,.347,0,.19,tin)
  for(let i=0;i<16;i++)box(a,.163,.011,.025,.35,.181-.026*i,.21,dark)
  cyl(a,.262,.032,-.122,0,.195,dark,26).rotation.x=Math.PI/2
  for(let i=0;i<6;i++){
    const g=group(a,-.122,0,.217)
    g.rotation.z=i*Math.PI/3
    box(g,.079,.176,.009,0,.135,0,agedSteel).rotation.z=.19
  }
  for(let i=0;i<8;i++)mesh(a,new T.TorusGeometry(.047+.03*i,.006,4,28),-.122,0,.237,housing)
  for(let i=0;i<5;i++)box(a,.012,.51,.012,-.122,0,.236,housing).rotation.z=i*Math.PI/5
  cyl(a,.041,.037,-.122,0,.232,tin,12).rotation.x=Math.PI/2
  box(a,.144,.04,.019,.346,.248,.194,metal('#485f77',.68,0))
  cable(a,[[.38,-.18,0],[.588,-.199,-.028],[.68,.33,-.26],[.72,1.71,-.26],[.72,1.94,-.38]],.033,housing)
}
function meter(p,x) {
  const a=group(p,x,0,0)
  box(a,.416,.636,.185,0,1.815,.184,tin,.013)
  box(a,.287,.224,.051,0,1.91,.289,dark)
  box(a,.224,.129,.031,0,1.91,.324,glass)
  for(let i=0;i<3;i++) box(a,.245,.015,.036,0,1.668-.046*i,.278,agedSteel)
  for(const s of [-1,1]){
    cyl(a,.022,1.32,.097*s,.87,.175,roofMetal)
    cable(a,[[.09*s,2.09,.183],[.09*s,2.39,.183],[.12*s+.07,2.58,.195],[.42,2.69,.121]],.016,cableMat)
  }
  rod(a,[.42,2.66,.121],[.42,5.86,.12],.026,tin)
}
function tag(p,x,y) {
  const tex=paint(94,238,(c,w,h)=>{
    c.fillStyle='#254f68'; c.fillRect(0,0,w,h)
    c.strokeStyle='#ccd3bc';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8)
    c.fillStyle='#eee2c2';c.textAlign='center';c.font='bold 44px "Yu Gothic",sans-serif'
    c.fillText('山',47,54);c.fillText('里',47,104);c.fillRect(13,122,68,2)
    c.font='bold 50px sans-serif';c.fillText('17',47,191)
  })
  box(p,.18,.459,.05,x,y,.104,beam)
  panel(p,.166,.42,x,y,.133,tex)
}
export function makeHouse(root) {
  const part=group(root)
  part.name='民家 · Cedar and lime plaster'
  const cx=-4.125,cz=-1.575
  box(part,6.07,.361,8.57,cx,.223,cz,stone)
  // Three continuous walls and a fourth face split at the genkan and
  // upstairs balcony. The exterior dimensions match the little diorama.
  box(part,.166,5.822,8.45,-7.017,3.298,cz,plaster)
  for(const z of [-5.723,2.577])box(part,5.95,5.822,.146,cx,3.298,z,plaster)
  const wall=(a,b,y0,y1)=>box(part,.162,y1-y0,b-a,-1.231,(y0+y1)/2,(b+a)/2,plaster)
  wall(-5.8,-2.582,.387,2.492)
  wall(-.489,2.65,.387,2.492)
  wall(-5.8,2.65,2.492,3.815)
  wall(-5.8,-1.395,3.81,5.5)
  wall(1.841,2.65,3.81,5.5)
  wall(-5.8,2.65,5.5,6.209)
  // Fill the attic behind the gable.
  const tri=new T.Shape()
  tri.moveTo(-2.975,0);tri.lineTo(2.975,0);tri.lineTo(0,1.53);tri.closePath()
  mesh(part,new T.ExtrudeGeometry(tri,{depth:8.43,bevelEnabled:false}),cx,6.13,-5.79,beam)
  const face=group(part,-1.15,0,cz)
  face.rotation.y=Math.PI/2
  timber(face,8.45,true,true)
  windowSet(face,-1.8,4.655,3.26,1.698,[2,1,1,2],4,true)
  windowSet(face,2.091,4.655,2.16,1.562,0)
  shutters(face,1.009,1.76,3.732,4.655,.107)
  shutters(face,.801,1.76,.378,4.655,.107)
  eave(face,-1.8,5.689,3.87,.592)
  eave(face,2.091,5.689,3.107,.514)
  tag(face,-3.85,2.232)
  windowSet(face,3.669,1.95,.726,.808,0,1)
  const near=group(part,cx,0,2.65)
  timber(near,5.95)
  gable(near)
  windowSet(near,.731,4.66,2.72,1.508,[0,2,2],3)
  shutters(near,1.448,1.639,-1.451,4.662,.14)
  eave(near,.117,5.612,4.827,.61)
  windowSet(near,-.424,1.862,3.064,1.45,0,4)
  for(let i=0;i<21;i++)box(near,.032,1.58,.043,-1.93+i*.15,1.86,.213,beam)
  eave(near,-.426,2.796,3.657,.61)
  downpipe(near,-2.684,.171,5.92,.388)
  meter(near,1.774)
  condenser(near,1.56,.609,.447)
  box(near,.216,.343,.1,2.548,1.581,.04,dark)
  box(near,.277,.426,.172,2.548,1.581,.168,terracottaRed(),.011)
  box(near,.29,.035,.188,2.548,1.62,.209,dark)
  box(near,.186,.079,.012,2.548,1.552,.257,plaster)
  cable(near,[[2.193,5.64,.154],[2.413,4.621,.173],[2.442,3.418,.197],[2.488,2.744,.125],[2.68,2.641,.114]],.014,dark)
  const back=group(part,-7.1,0,cz)
  back.rotation.y=-Math.PI/2
  timber(back,8.45,true)
  for(const x of [-2,2]){
    windowSet(back,x,4.62,2.55,1.49,0)
    windowSet(back,x,1.928,2.38,1.197,0)
    eave(back,x,2.812,2.837,.43)
    shutters(back,.84,1.58,x+.879,4.62,.188)
  }
  condenser(back,-.2,.548,.471)
  const far=group(part,cx,0,-5.8)
  far.rotation.y=Math.PI
  timber(far,5.95); gable(far)
  windowSet(far,-.765,4.581,2.52,1.483,0)
  windowSet(far,1.393,1.971,1.635,.988,0,2)
  box(far,1.37,2.365,.133,-1.576,1.327,.127,beam)
  for(let i=0;i<9;i++)box(far,.13,2.218,.032,-2.17+i*.148,1.32,.21,upright)
  box(far,.046,.27,.087,-1.161,1.244,.249,brass)
  box(far,1.74,.163,.744,-1.576,.0815,.416,stone)
  eave(far,-1.576,2.792,1.877,.74)
  kawara(root,part)
  return freeze(part)
}
function terracottaRed(){return metal('#883728',.7,.06)}
