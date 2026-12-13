import * as T from 'three'
import { group, box, cyl, rod, paint, label, solid, panel, shade, random, luminous, light, cord, glow } from './kit.js'

const pi=Math.PI, half=pi/2, dark='#443d51', iron='#857d88'
const flat = (p,w,d,x,y,z,map) => panel(p,w,d,x,y,z,map,0,-half)
const rand=random(784)
function asphalt() {
  return paint(1200,1200,(c,w,h)=>{
    c.fillStyle='#777588'
    c.fillRect(0,0,w,h)
    for(let i=0;i<50000;i++){
      c.fillStyle=rand()>.5?'#35263f19':'#e7dade18'
      c.fillRect(rand()*w,rand()*h,2+rand()*4,2+rand()*2)
    }
    c.save()
    c.scale(120,120)
    c.translate(5,5)
    c.fillStyle='#fff9e9'
    c.fillRect(-5,2.94,5.75,.115)
    c.fillRect(.69,2.94,.13,2.06)
    c.fillRect(2.32,-5,.11,5.92)
    c.fillRect(2.32,.81,2.68,.11)
    for(let i=0;i<4;i++) c.fillRect(2.22+.725*i,1.18,.385,1.64)
    for(let i=0;i<2;i++) c.fillRect(-5,3.5+i*.74,.48,.35)
    c.restore()
    c.save()
    c.translate(646,1076)
    c.rotate(pi/2)
    for(let i=0;i<3;i++)label(c,'止まれ'[i],0,i*98,111,'#fff9e9',159)
    c.restore()
    // Narrow cracks and flecks in the white paint.
    for(const [x,y] of [[812,995],[403,1168],[960,370],[1140,700],[80,962],[440,950]]){
      c.beginPath()
      c.moveTo(x,y)
      for(let i=0;i<10;i++) c.lineTo(x+6*i,y+rand()*11)
      c.strokeStyle='#433d5757'
      c.lineWidth=2
      c.stroke()
    }
    for(let i=0;i<11000;i++){
      c.fillStyle='#544c6935'
      c.fillRect(rand()*w,rand()*h,2,2+rand()*5)
    }
  })
}

function manhole() {
  return paint(180,180,c=>{
    c.translate(90,90)
    for(const [r,col] of [[90,'#433f4a'],[86,'#908895'],[81,'#3e394b'],[76,'#6b6677'],[65,'#403d51'],[42,'#737584'],[38,'#363547']]){
      c.beginPath();c.arc(0,0,r,0,pi*2);c.fillStyle=col;c.fill()
    }
    for(let i=0;i<20;i++){
      c.rotate(pi/10)
      c.fillStyle='#918998'
      c.fillRect(-4,45,9,13)
      c.fillStyle='#39374f'
      c.fillRect(6,61,6,11)
    }
    for(let i=0;i<5;i++) {
      c.rotate(.4*pi)
      c.fillStyle='#ce9c92'
      c.beginPath();c.ellipse(0,20,8,13,0,0,2*pi);c.fill()
    }
    label(c,'水',0,1,18,'#efd5ab',24)
  })
}
function pavement(p) {
  // The plinth is cut away at the intersection to expose the curb ramps.
  const outline=[[-5,-5],[2.04,-5],[2.04,2.22],[1.55,2.71],[-5,2.71]]
  const sh=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ExtrudeGeometry(sh,{bevelEnabled:false,depth:.175})
  geo.rotateX(-half)
  solid(p,geo,0,.005,0,'#cac0c1')
  const paving=paint(824,908,(c,w,h)=>{
    const side=52
    c.fillStyle='#b9afbc'; c.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=side)for(let j=0;j<h;j+=side){
      c.fillStyle=['#dcd6d5','#e1dbd7','#e6dfde','#e0d9d8','#dcd6d8'][Math.floor(rand()*5)]
      c.fillRect(i+1,j+1,side-1.5,side-1.5)
      c.fillStyle='#ffffff78'
      c.fillRect(i+2,j+2,side-3,1.6)
    }
    for(let i=0;i<3800;i++) {
      c.fillStyle='#8673832b'
      c.fillRect(rand()*w,rand()*h,rand()*5,rand()*3)
    }
    c.globalCompositeOperation='destination-out'
    c.beginPath(); c.moveTo(w,h-59); c.lineTo(w,h); c.lineTo(w-59,h); c.fill()
  })
  flat(p,7.04,7.71,-1.48,.182,-1.145,paving)
  const curb=group(p)
  for(let i=0;i<10;i++){
    box(curb,.647,.198,.18,-4.6725+.655*i,.099,2.634,i%3===0?'#dbd5d9':'#d1cacf',false)
    box(curb,.18,.198,.714,1.962,.099,-4.639+.722*i,i%3===1?'#d1cacf':'#dbd5d9',false)
  }
  box(curb,.688,.198,.18,1.739,.099,2.41,'#d7cfd4',false).rotation.y=pi/4
  for(let i=0;i<10;i++){
    box(curb,.014,.15,.18,-5+.655*i,.104,2.635,'#958e9e',false)
    box(curb,.18,.15,.014,1.963,.104,-5+.722*i,'#958e9e',false)
  }
  // Raised tactile guidance tiles.
  const mustard=['#f6bc35','#fac747','#ffcd4f']
  for(let i=0;i<17;i++){
    const z=-4.78+.411*i, col=mustard[i%3]
    box(p,.405,.026,.404,1.26,.198,z,col,false)
    for(let k=-1;k<=1;k++) box(p,.055,.018,.31,1.26+k*.107,.219,z,'#ffdf67',false)
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=1.26+.411*i,z=2.207-.411*j
    box(p,.406,.024,.404,x,.198,z,'#ffca3e',false)
    for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++)
      cyl(p,.029,.02,x+k*.114,.215,z+l*.114,'#ffe777',6,false)
  }
  // Road access covers.
  const lid=manhole()
  flat(p,.85,.85,-2.62,.009,3.96,lid)
  flat(p,.42,.42,.82,.188,-3.56,lid)
  flat(p,.25,.25,1.7,.189,.28,lid)
  for(let i=0;i<2;i++) {
    const g=group(p,i?2.19:-1.04,0,i?-.11:2.848)
    if(i)g.rotation.y=half
    box(g,.76,.018,.203,0,.006,0,'#494556',false)
    for(let k=-5;k<=5;k++) box(g,.021,.019,.19,k*.067,.016,0,'#9e94a2',false)
  }
  box(p,.46,.019,.26,-4.34,.007,4.36,'#f0bf54')
  box(p,.16,.025,.044,-4.34,.013,4.36,'#675a5c',false)
}

function cone(p,x,z) {
  const g=group(p,x,0,z)
  shade(g,.72,.56,0,0,0)
  box(g,.45,.07,.45,0,.043,0,'#393341')
  for(let i=0;i<5;i++) {
    const a=.176-i*.0285
    solid(g,new T.CylinderGeometry(a-.0285,a,.15,8),0,.147+i*.15,0,i%2?'#fff6e7':'#f34c44',false)
  }
  cyl(g,.035,.035,0,.835,0,'#b3343c',8,false)
}
export function makeStreet(p) {
  box(p,9.95,.36,9.95,0,-.435,0,'#756779')
  box(p,9.98,.067,9.98,0,-.275,0,'#a69ba9',false)
  box(p,10,.245,10,0,-.125,0,'#8e8698')
  flat(p,10,10,0,.001,0,asphalt())
  for(const [axis,x,r] of [[0,3.99,.142],[0,3.09,.081],[1,-2.92,.106],[1,2.25,.154],[2,1,.152],[3,2.37,.12]]) {
    const side=group(p); side.rotation.y=axis*half
    cyl(side,r,.038,x,-.415,4.988,'#c9bdc0').rotation.x=half
    cyl(side,r*.7,.04,x,-.415,4.997,'#40394a',12,false).rotation.x=half
  }
  pavement(p)
  // Painted barriers and bollards around the turn.
  for(const [x,z,h] of [[-.65,2.41,.87],[.12,2.41,.87],[1.79,-.61,.81]]) {
    shade(p,.56,.49,x,.185,z)
    cyl(p,.113,.052,x,.215,z,'#403b53')
    cyl(p,.069,h,x,.207+h/2,z,'#363246')
    for(let i=0;i<3;i++)cyl(p,.072,.115,x,.36+i*.248,z,'#ffcc46',10,false)
    cyl(p,.075,.04,x,.208+h,z,'#ffda5b',10,false)
  }
  for(const [x,z,len,r] of [[-3.24,2.37,2.26,0],[1.8,-2.68,1.9,half]]) {
    const g=group(p,x,.18,z)
    g.rotation.y=r
    for(const sign of [-1,1]){
      const end=sign*len*.5
      cyl(g,.078,.061,end,.034,0,'#514b5e')
      cyl(g,.032,.78,end,.399,0,'#f9f5e9',10,false)
      for(let i=0;i<2;i++)cyl(g,.033,.19,end,.31+i*.39,0,'#bc3939',10,false)
    }
    rod(g,[-len*.5,.797,0],[len*.5,.797,0],.038,'#d3423d')
    rod(g,[-len*.5,.323,0],[len*.5,.323,0],.023,'#eee5df')
  }
  cone(p,-3.62,3.24);cone(p,-1.88,3.24)
  for(let i=0;i<11;i++)rod(p,[-3.6+i*.156,.694,3.24],[-3.444+i*.156,.694,3.24],.019,i%2?'#3d364c':'#ffc043')
  crossing(p)
}

function crossing(p) {
  const post=group(p,.897,.18,2.23)
  const housing='#464356'
  shade(post,.57,.61,0,.006,0)
  cyl(post,.131,.109,0,.056,0,'#87808c')
  cyl(post,.071,2.715,0,1.37,0,'#b4b1ba')
  for(const y of [.366,1.309,1.81,2.52,2.703])cyl(post,.084,.049,0,y,0,'#736977',10,false)
  const signal=group(post,.127,2.184,-.021)
  signal.rotation.y=half
  box(signal,.523,1,.282,0,0,.048,housing)
  box(signal,.461,.931,.047,0,0,.207,'#242437',false)
  for(const y of [-.226,.22]){
    box(signal,.502,.043,.219,0,y+.223,.297,'#393448')
    const face=paint(48,48,(c,w,h)=>{
      c.fillStyle='#1b1a2a'
      c.fillRect(0,0,w,h)
      c.fillStyle=y>0?'#ff4435':'#2c4347'
      for(const [x,top,width,height] of [[20,4,10,9],[17,13,15,4],[18,15,13,13],[12,15,4,12],[32,15,4,12],[18,28,5,14],[26,28,5,14]]){
        c.fillRect(x,top,width,height)
      }
    })
    const lens=panel(signal,.421,.416,0,y,.233,face)
    if(y>0)luminous(lens,1.54,'#ff8774',.41)
  }
  glow(signal,0,.21,.285,.53,.58,'#ff2422',.39)
  box(post,.248,.436,.217,0,.945,.119,'#f4b82d')
  cyl(post,.089,.036,0,.894,.246,housing).rotation.x=half
  cyl(post,.059,.033,0,.894,.272,'#ec5736',12,false).rotation.x=half
  box(post,.177,.047,.016,0,1.086,.228,'#fff4dc',false)
}

function streetBanner(p,str,bg,fg,h) {
  const tex=paint(86,368,(c,w,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,H)
    c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(5,5,w-10,H-10)
    for(let j=0;j<str.length;j++)label(c,str[j],w/2,14+(H-22)*(j+.5)/str.length,62,fg,65)
  })
  return panel(p,.41,1.7,.161,h,0,tex,half)
}
export function makePole(scene) {
  const pole=group(scene,1.63,.18,-4.3)
  shade(pole,.82,.83,0,.004,0)
  const post='#c5c1bf',wire='#373144'
  cyl(pole,.15,7.59,0,3.8,0,post,12)
  cyl(pole,.17,.13,0,7.58,0,'#9d999d')
  for(const y of [.07,1.46,2.1,3.8,4.48,5.67,6.48,7.11])
    cyl(pole,.159,.078,0,y,0,iron)
  for(let i=0;i<11;i++)cyl(pole,.166,.126,0,.167+i*.126,0,i%2?'#323042':'#f5bc3e',12,false)
  streetBanner(pole,'緑町二丁目','#236451','#f2f2d9',2.61)
  const tag=group(pole,.005,0,.02)
  tag.rotation.y=-half
  streetBanner(tag,'緑町商店街','#315383','#ffffed',3.36)
  for(let i=0;i<5;i++)rod(pole,[0,4.69+i*.31,0],[.298*(-1)**i,4.69+i*.31,0],.027,dark)
  box(pole,2.09,.086,.117,0,7.19,.028,iron)
  for(const s of [-1,1]) {
    rod(pole,[0,6.66,0],[s*.85,7.18,0],.031,iron)
    for(const x of [s*.91,s*.51]){
      cyl(pole,.04,.217,x,7.33,0,dark)
      for(let i=0;i<2;i++)cyl(pole,.072,.051,x,7.365+i*.073,0,'#eee8d7')
    }
  }
  // Step-down transformer.
  cyl(pole,.248,.7,-.44,6.31,.066,'#aaa9b4',12)
  for(const y of [5.96,6.62,6.71]) cyl(pole,.27,.048,-.44,y,.066,'#898593')
  for(const x of [-.57,-.32]) {
    cyl(pole,.059,.198,x,6.83,.07,'#5e5967')
    cord(pole,[[x,6.89,.07],[x-.12,7.08,.31],[-.16,7,.06]],.013)
  }
  box(pole,.17,.107,.015,-.44,6.24,.314,'#ebc943',false)
  // Street lamp and lamp arm.
  rod(pole,[0,4.55,0],[1.17,4.55,0],.038,iron)
  rod(pole,[0,4.14,0],[.78,4.55,0],.02,iron)
  box(pole,.59,.114,.243,1.17,4.55,0,'#e3ddd8')
  luminous(box(pole,.53,.054,.198,1.17,4.472,0,'#fff6d5',false),1.6)
  glow(pole,1.17,4.409,.055,1.88,1.31,'#ffcb74',.55)
  light(pole,1.18,4.34,0,'#ffce7d',5.8,5.5)
  box(pole,.128,.124,.985,0,5.885,0,iron)
  for(let i=-1;i<=1;i++){
    const z=i*.365
    cyl(pole,.05,.18,0,6,z,'#50495a')
    cord(pole,[[0,6.07,z],[1,5.78,z+.03],[2.05,5.57,z+.043],[3.18,5.5,z+.08]],.019,wire)
    if(i===1)rod(pole,[2.24,5.557,z+.046],[2.91,5.51,z+.068],.054,wire)
  }
  // Insulated feeders are tied off to the mast behind the tank.
  const mast=group(scene,-3.272,4.49,-3.684)
  cyl(mast,.047,2.057,0,1.029,0,iron,10,false)
  box(mast,.661,.061,.084,0,1.978,0,dark)
  for(let i=0;i<2;i++){
    const x=.72+.4*i, offset=-.2+.4*i
    cyl(mast,.058,.159,offset,2.068,0,'#818092',8,false)
    cord(scene,[[x,7.626,-4.3],[x-1.193,7.09,-4.09],[x-2.857,6.639,-3.839],[-3.272+offset,6.621,-3.684]],.015,wire)
  }
  const p=group(scene,-.12,4.38,1.13)
  cyl(p,.043,.6,0,.36,0,'#625765')
  for(let i=0;i<3;i++) {
    const y=4.72+i*.084
    cyl(p,.058,.045,0,y-4.38,0,'#443e4c',10,false)
    cord(scene,[[-.12,y,1.13],[.18,4.52+i*.089,-.58],[.68,4.59+i*.137,-2.26],[1.63,5.18+i*.22,-4.3]],.02,wire)
  }
}


