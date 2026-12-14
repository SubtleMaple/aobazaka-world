import * as T from 'three'
import {box,cyl,mesh,rod,group,paint,glow,random,HALF,surface} from '../kit.js'
import {text,rectangle,line,circle,serif} from './graphics.js'
import {wood,beam,ink,brass} from './joinery.js'

const softBlack='#312b2b',tile='#42494c',shadow='#383734',old='#715343'
const cedar=wood('#875238'),frame=wood('#71472e',true)
const ash='#52433b'
const signMats=new Map()

const lanternShape=(()=>{
  const profile=[]
  for(let i=0;i<=24;i++){
    const t=i/24,y=(t-.5)*1.31
    const r=.35+.149*Math.pow(Math.max(.001,Math.sin(t*Math.PI)),.44)
    profile.push(new T.Vector2(r-(i%2?.009:0),y))
  }
  return new T.LatheGeometry(profile,22)
})()
function paper(text0,pale,lit){
  const key='lantern:'+text0+pale+lit
  if(!signMats.has(key)){
    const t=paint(512,256,(c,w,h)=>{
      const tint=pale?'#fde2a8':'#f44824'
      const fill=c.createLinearGradient(0,0,0,h)
      fill.addColorStop(0,pale?'#8f6443':'#62241d')
      fill.addColorStop(.2,tint)
      fill.addColorStop(.48,pale?'#fff1b6':'#ff512d')
      fill.addColorStop(.77,tint)
      fill.addColorStop(1,pale?'#9f794d':'#831a12')
      rectangle(c,0,0,w,h,fill)
      for(let j=0;j<27;j++){
        rectangle(c,0,j*10,w,1.3,'#43170e7a')
        rectangle(c,0,j*10+1.9,w,.7,'#ffefb741')
      }
      for(const y of [15,22,233,240])rectangle(c,0,y,w,3,'#322426')
      const chars=Array.from(text0)
      const size=Math.min(88,175/chars.length)
      for(let j=-1;j<2;j++){
        const x=256+j*210
        chars.forEach((ch,i)=>{
          const y=134+(i-(chars.length-1)/2)*size
          if(!pale)text(c,ch,x+2.47,y+1.39,size*.99,'#ffddab',97,'center',serif,900)
          text(c,ch,x,y,size*.97,'#1b1410',96,'center',serif,900)
        })
      }
    })
    const m=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:lit?(pale?.881:1.107):.09})
    m.userData.practical=true
    signMats.set(key,m)
  }
  return signMats.get(key)
}
export function chochin(p,x,y,z,diam=.36,word='',pale=false,drop=.24,light=true){
  const g=group(p,x,y,z);g.scale.setScalar(diam)
  const o=mesh(g,lanternShape,0,0,0,paper(word,pale,light));o.rotation.y=Math.PI
  for(const s of [-1,1]){
    cyl(g,.309,.147,0,.663*s,0,softBlack,16)
    cyl(g,.329,.032,0,.696*s,0,'#492d21',16)
  }
  cyl(g,.046,.134,0,.779,0,ink,8)
  if(drop>0)cyl(p,.009,drop,x,y+.753*diam+drop*.5,z,ink,6)
  if(light&&diam>.39)glow(p,x,y,z,diam*2.85,pale?'#ffd697':'#ff7245',.252)
  return g
}
function cotton(tex){
  const m=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.88,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.216})
  m.userData.cloth=true
  return m
}
// A single hand-painted panel is divided into split flaps. The original
// texture coordinates keep the marks aligned across the gaps.
export function noren(p,x,y,z,w,h,count,print,withPole=true){
  const g=group(p,x,y,z)
  const m=cotton(print)
  if(withPole)rod(g,[-.5*w-.099,.059,0],[.5*w+.099,.059,0],.024,'#997149',9)
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    const geo=new T.PlaneGeometry(w/count-.019,h,9,6)
    const {position,uv}=geo.attributes
    for(let k=0;k<position.count;k++){
      const a=uv.getX(k),v=uv.getY(k)
      position.setZ(k,(.021+.012*(1-v))*Math.cos(a*8.51+i*2.131)+.026*(1-v)**2)
      position.setY(k,position.getY(k)+.008*Math.cos(a*7.24+i)*(1-v))
      uv.setX(k,(i+a)/count)
    }
    geo.computeVertexNormals()
    mesh(g,geo,u,-h*.5,0,m)
    for(const s of [-1,1])box(g,.044,.101,.016,u+s*.308*w/count,.031,0,'#4c2823')
  }
  return g
}
export function clothArt(words,code='',color='#8f2b1e',accent='#ffedcf',circleSeal=true){
  const key=words+color+accent+code
  if(!signMats.has(key)){
    signMats.set(key,paint(1024,256,(c,w,h)=>{
      const r=random(151)
      rectangle(c,0,0,w,h,color)
      for(let i=0;i<w;i++){
        c.fillStyle=r()<.4?'#08091214':'#fffad412';c.fillRect(r()*w,0,1.263,h)
      }
      rectangle(c,0,231,w,4,accent);rectangle(c,0,241,w,2,accent)
      if(code)text(c,code,w/2,45,33,accent,w*.7,'center',serif,700)
      const chars=Array.from(words)
      const spread=chars.length<=5?w*.706:w*.943
      chars.forEach((ch,i)=>text(c,ch,w/2+((i+.5)/chars.length-.5)*spread,code?148:123,code?128:146,accent,spread/chars.length*.893,'center',serif,900))
      if(circleSeal&&chars.length<=5)for(const x of [78,946]){
        circle(c,x,121,49,accent)
        circle(c,x,121,42,color)
        for(let i=0;i<6;i++)circle(c,x+20*Math.sin(i*1.047),121+20*Math.cos(i*1.047),10,accent)
        circle(c,x,121,7,accent)
      }
    }))
  }
  return signMats.get(key)
}
const tiles=new Map()
function ceramic(col){
  if(tiles.has(col))return tiles.get(col)
  const tex=paint(512,512,(c,w,h)=>{
    const r=random(3107)
    rectangle(c,0,0,w,h,col)
    for(let i=0;i<8;i++){
      const x=i*w/8,roll=c.createLinearGradient(x,0,x+64,0)
      roll.addColorStop(0,'#08090c95');roll.addColorStop(.09,'#fffde345')
      roll.addColorStop(.31,'#9eb7bc25');roll.addColorStop(.46,'#1a24325c')
      roll.addColorStop(.71,'#28292e29');roll.addColorStop(1,'#2c30454e')
      rectangle(c,x,0,64,h,roll)
    }
    for(let i=0;i<7;i++){
      for(let j=0;j<8;j++){
        const y=i*512/7,x=j*64
        rectangle(c,x,y,64,4,'#171211a0')
        rectangle(c,x,y+6,64,2,'#f6fde128')
        rectangle(c,x,y,64,73,r()>.67?'#2322352b':'#c7d2d30b')
      }
    }
  })
  const m=surface('いぶし瓦','#ffffff',.51,.21,tex,[1.912,2.16])
  tiles.set(col,m)
  return m
}
export function awning(p,w,d,x,y,z,options={}){
  const {pitch=.257,color='#454e54',full=true,gutter=true,rafters=true}=options
  const g=group(p,x,y,z)
  const sloped=group(g);sloped.rotation.x=pitch
  const length=d/Math.cos(pitch)
  box(sloped,w,.11,length,0,.019,0,old)
  box(sloped,w+.052,.072,length+.063,0,.102,.018,ceramic(color))
  box(sloped,w+.021,.147,.093,0,.03,length*.5+.063,shadow)
  const count=Math.max(3,Math.round(w/.234))
  for(let i=0;i<count;i++){
    const a=((i+.5)/count-.5)*w
    if(full||i%2===0){
      cyl(sloped,.043,length+.109,a,.134,.008,color,7).rotation.x=HALF
      if(full)cyl(sloped,.064,.081,a,.108,length*.5+.068,tile,10).rotation.x=HALF
    }
    if(i%2===0&&rafters){
      // The rafter meets the underside at -.036 without sharing a rear
      // cap with the roof board, even under an exposed corner.
      box(sloped,.073,.084,length,a,-.078,0,frame)
      box(sloped,.082,.076,.019,a,-.078,length*.5,'#a57b51')
    }
  }
  if(gutter){
    const y=-Math.tan(pitch)*d*.5-.045
    rod(g,[-w*.5,y,d*.5+.122],[w*.5,y,d*.5+.122],.049,'#62544a',9)
    for(let i=0;i<=Math.ceil(w/1.17);i++){
      const a=w*(i/Math.ceil(w/1.17)-.5)
      box(g,.039,.052,.247,a,y-.043,d*.5+.038,ink)
    }
  }
  return g
}
export function gable(p,w,d,x,y,z,opts={}){
  const {rise=1.557,color='#444d52',fill='#b3a386',full=false,run=.47}=opts
  const g=group(p,x,y,z)
  for(const s of [-1,1]){
    const slope=group(g);slope.rotation.y=s<0?Math.PI:0
    const len=d/2+run
    awning(slope,w+.539,len,0,rise/2,len/2,{pitch:Math.atan2(rise,len),color,full,gutter:true})
    const geo=new T.BufferGeometry()
    // Close the ends at the actual slope over the wall, inside the fascia.
    const X=s*(w/2-.021),edge=rise*run/len
    const verts=[X,-.036,-d/2, X,edge,-d/2, X,rise,0, X,edge,d/2, X,-.036,d/2]
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setIndex(s>0?[0,1,2,0,2,4,4,2,3]:[0,2,1,0,4,2,4,3,2]);geo.computeVertexNormals()
    mesh(g,geo,0,0,0,fill)
    box(g,.128,rise,.123,s*(w*.5+.036),rise/2,0,frame)
    box(g,.132,.148,d+.265,s*(w*.5+.026),.087,0,old)
    for(const f of [-1,1])beam(g,[s*w*.5,rise-.044,0],[s*w*.5,edge-.056,f*d*.51],.144,.132,old)
    box(g,.101,.416,.283,s*(w/2+.193),rise+.178,0,color)
  }
  box(g,w+.62,.202,.281,0,rise+.137,0,tile)
  rod(g,[-w/2-.388,rise+.258,0],[w/2+.388,rise+.258,0],.113,color,8)
  return g
}

const screens=new Map()
export function lattice(p,w,h,x,y,z,lit=1,style=0,open=false){
  const g=group(p,x,y,z)
  const hue=['#30313c','#f6b465','#f5d0a7','#a6c4d2','#a58260'][lit]
  const key=lit*10+style
  if(!screens.has(key)){
    const tex=paint(256,256,(c,w,h)=>{
      const r=random(848+key)
      const grad=c.createLinearGradient(0,0,0,256)
      grad.addColorStop(0,'#695d55')
      grad.addColorStop(.36,lit?'#fff8ec':'#b9bbd2')
      grad.addColorStop(.91,lit?'#beb4a3':'#5a5f6b');grad.addColorStop(1,'#48434c')
      rectangle(c,0,0,w,h,grad)
      if(style!==1){
        for(let j=0;j<21;j++)rectangle(c,j*12.8,0,1+r()*6,256,j%3?'#4833251f':'#806f5c1f')
      }
      if(style===2){
        for(let j=0;j<11;j++){
          const a=256*r()
          line(c,[[156,272],[a,226-r()*64]],'#2e201a6c',2)
          c.beginPath();c.ellipse(a,199,14+r()*8,5+r()*3,.835*(r()-.5),0,6.29)
          c.fillStyle='#28252657';c.fill()
        }
      }
      for(let i=0;i<3800;i++)rectangle(c,w*r(),h*r(),2,1,r()>.39?'#13140a10':'#fffad710')
    })
    const m=new T.MeshStandardMaterial({color:hue,map:tex,emissive:hue,emissiveMap:tex,emissiveIntensity:lit?.96:.026,roughness:.38,metalness:lit?.04:.31})
    m.userData.practical=true
    screens.set(key,m)
  }
  if(!open)box(g,w,h,.055,0,0,0,screens.get(key))
  for(const s of [-1,1]){
    box(g,.074,h+.062,.091,w*.5*s,0,.035,frame)
    box(g,w+.11,.076,.102,0,h*.5*s,.043,cedar)
  }
  const count=Math.max(2,Math.round(w/(style===2?.224:style?.107:.171)))
  for(let i=1;i<count;i++)box(g,i===count/2?.047:.021,h,.036,(i/count-.5)*w,0,.052,ash)
  if(style!==1){
    const count=Math.max(2,Math.round(h/(style===2?.468:.376)))
    for(let i=1;i<count;i++)box(g,w-.031,.033,.05,0,(i/count-.5)*h,.051,ash)
  }
  return g
}
export function ac(p,x,y,z,k=1){
  const a=group(p,x,y,z);a.scale.setScalar(k)
  box(a,.871,.621,.318,0,0,0,'#b6b6ae',.022)
  box(a,.761,.43,.045,0,.014,.153,'#777870')
  cyl(a,.229,.053,-.107,.011,.169,'#434449',14).rotation.x=HALF
  for(let i=0;i<4;i++){
    const b=group(a,-.107,.011,.205);b.rotation.z=i*HALF+.47
    box(b,.106,.169,.013,0,.101,0,'#6d7071',.01).rotation.z=-.36
  }
  cyl(a,.049,.078,-.107,.011,.179,'#646562',10).rotation.x=HALF
  for(const x of [-.381,.284])box(a,.022,.416,.057,x,.016,.188,'#a6a89f')
  for(let i=-6;i<=6;i++)box(a,.684,.011,.024,-.043,.016+i*.031,.216,'#bfbfb7')
  box(a,.204,.507,.062,.276,.017,.176,'#c6c3b7')
  box(a,.111,.036,.022,.295,.217,.209,'#376b99')
  for(const u of [-.257,.257])box(a,.115,.073,.391,u,-.342,.017,'#69676a')
  rod(a,[.389,-.036,.095],[.535,-.036,.095],.026,'#a19d8e',7)
  return a
}
// z is measured outwards from the wall. Support both isolation strips
// on steel angles instead of leaving the indoor-facing feet in midair.
export function wallAC(p,x,y,z,k=1){
  const a=ac(p,x,y,z,k),back=-z/k
  for(const u of [-.257,.257]){
    box(a,.08,.594,.053,u,-.316,back+.021,'#676965')
    box(a,.089,.052,.203-back,u,-.403,(back+.203)*.5,'#80827e')
    rod(a,[u,-.571,back+.037],[u,-.421,.111],.019,ash,6)
  }
  rod(a,[.535,-.036,.095],[.535,-.036,back-.01],.026,'#a19d8e',7)
  return a
}
export function utilities(p,w,d,h,variant=0,n){
  const g=group(p)
  const x=w/2,z=d/2
  for(const u of [-1,1]){
    const a=group(g,x*u,0,0);a.rotation.y=u*HALF
    // The two side walls look in opposite directions. Stagger their
    // condensers along the alley so facing service panels remain clear.
    const bay=u>0?-.62:.62,pos=bay-.535
    for(const j of [-1,1]){
      const f=(z-.117)*j
      cyl(a,.049,h+.022,f,h*.5,.093,'#544842',8)
      for(let y=.51;y<h-.06;y+=1.46){
        cyl(a,.064,.039,f,y,.093,'#8d806f',8)
        box(a,.058,.041,.093,f,y,.04,ash)
      }
    }
    if(h>4.3)lattice(a,1.297,1.01,bay,4.43,.023,(variant+(u>0?1:3))%5,2)
    lattice(a,.898,.734,-bay*1.73,1.779,.023,variant%2?3:0,2)
    box(a,1.243,.091,.304,-bay*1.73,2.222,.126,ash)
    wallAC(a,pos,2.627,.236,.82)
    const line=pos+.535*.82
    cyl(a,.027,2.611,line,1.294,.108,'#9c9586',8)
    rod(a,[line,1.455,.108],[pos+.878,1.455,.108],.023,'#a59f8f',8)
    for(const y of [.411,1.942])box(a,.077,.035,.129,line,y,.061,'#88857f')
    box(a,.308,.397,.218,pos+.878,1.455,.103,'#6d7070')
    box(a,.238,.123,.024,pos+.878,1.511,.221,'#393c3e')
    // The meter projects past the wall up to its glass face at .233.
    // n uses the front door as origin, the model uses the building centre.
    n?.block(u*(x+.1165),-z-u*(pos+.878),.233,.308,1.2565,1.6535,'電力量計')
    if(d>6.45){
      const fx=-Math.sign(bay)*(z-1.29)
      box(a,.739,.249,.218,fx,2.373,.094,ink)
      for(let j=0;j<5;j++)box(a,.699,.012,.038,fx,2.269+.054*j,.215,'#99928c')
    }
  }
  const back=group(g,0,0,-z-.014);back.rotation.y=Math.PI
  if(w>3.6){
    box(back,.999,2.16,.111,-w*.21,1.131,0,'#64564d')
    box(back,.903,1.985,.091,-w*.21,1.151,.044,'#8d7d65')
    box(back,.083,.051,.089,-w*.21+.323,1.021,.126,brass)
    awning(back,1.41,.608,-w*.21,2.299,.261,{full:false,gutter:false})
    box(back,w*.311-.025,.869,.107,w*.206,1.739,.026,shadow)
    lattice(back,w*.311,.893,w*.206,1.739,.077,1,0)
    ac(back,w*.234,.3785*.94,.224,.94)
    const port=w*.234+.535*.94
    rod(back,[port,.322,.315],[port,.322,-.025],.025,'#a19d8e',7)
    if(h>4.9){
      for(const t of [-.228,.24])box(back,w*.277-.02,1.149,.092,w*t,4.45,.02,shadow)
      lattice(back,w*.277,1.162,-w*.228,4.45,.066,variant%3,2)
      lattice(back,w*.278,1.162,w*.24,4.45,.066,variant%3===1?4:0,1)
    }
  }
  return g
}
export function levelTwo(p,w,d,y=3.407,options={}){
  const {wall='#b5a287',variant=1,balcony=false}=options
  const h=2.61,z=d/2
  const g=group(p,0,y,0)
  box(g,w,h,d,0,h/2,0,wall)
  for(const x of [-w/2+.096,0,w/2-.096]){
    box(g,.119,h,.108,x,h/2,z+.056,frame)
  }
  for(const s of [-1,1]){
    box(g,w+.117,.121,d+.086,0,1.305+s*1.252,0,cedar)
    for(const t of [-1,1])box(g,.139,h-.039,.141,(w/2-.063)*s,h/2,(z-.034)*t,frame)
    box(g,w*.339-.02,1.251,.086,s*w*.235,1.353,z+.02,shadow)
    lattice(g,w*.339,1.271,s*w*.235,1.353,z+.063,(variant+(s>0?1:0))%5,variant%3)
    box(g,w*.399,.089,.299,s*w*.235,2.089,z+.126,ash)
  }
  for(let j=0;j<5;j++)box(g,w-.024,.011,.036,0,.082+j*.107,z+.013,'#90755e')
  if(balcony){
    box(g,w*.878,.17,.737,0,.19,z+.362,ash)
    for(const h of [.378,1.065])box(g,w*.907,.068,.067,0,h,z+.736,cedar)
    const count=Math.ceil(w/.18)
    for(let j=0;j<=count;j++){
      const a=(j/count-.5)*w*.862
      box(g,.032,.866,.036,a,.671,z+.736,frame)
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)box(g,.035,.868,.032,w*.433*s,.671,z+.175*i,ash)
      box(g,.063,.066,.756,w*.433*s,1.065,z+.359,cedar)
    }
  }
  gable(g,w,d,0,h,0,{rise:1.311+(variant%5)*.141,fill:wall,color:['#343e49','#63524c','#4a5257','#4b494b','#8b5546'][variant%5]})
  return g
}
const inks=['#b54b30','#e17a41','#718244','#8a934a','#508268','#627049']
export function pot(p,x,y,z,size=.68,i=1){
  const g=group(p,x,y,z);g.scale.setScalar(size)
  const color=['#b56349','#ce8763','#868983','#3b696c'][i%4]
  mesh(g,new T.CylinderGeometry(.337,.241,.551,10),0,.2755,0,color)
  cyl(g,.361,.094,0,.557,0,color,10)
  cyl(g,.309,.021,0,.601,0,'#413833',12)
  for(let j=0;j<11;j++){
    const a=j*2.4,k=.434+.352*Math.sin(a*i+.3),d=.232+.052*j*.435
    const end=[Math.sin(a)*d,.821+k*.649,Math.cos(a)*d]
    rod(g,[0,.539,0],end,.018,'#526837',4)
    const q=mesh(g,new T.IcosahedronGeometry(1,0),...end,inks[2+(i+j)%4])
    q.scale.set(.125,.237,.125);q.rotation.set(.862,a,0,'YXZ')
    if(i%3===2&&j%2===1){
      const o=mesh(g,new T.IcosahedronGeometry(1,0),end[0],end[1]+.108,end[2],inks[j%2])
      o.scale.set(.093,.101,.083)
    }
  }
  return g
}

