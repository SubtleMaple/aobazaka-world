import * as T from 'three'
import {box,group,cyl,mesh,rod,cable,paint,freeze,random,HALF,metal} from '../kit.js'
import {beam,wood,quilt} from '../world/joinery.js'
import {text,circle,rectangle,board,practical} from '../world/graphics.js'
import {clockFace} from '../world/clocks.js'
import {curbBlock} from '../world/streetkit.js'
import {smooth,clamp} from '../world/plan.js'

const red='#d95332',ochre='#ed9a32',cream='#fae6b8',yellow='#efbb3f',teal='#268989'
const darkRed='#a13e2a',clay='#c74930',lightRed='#e97549',ink='#1d2530'
const pewter=metal('#a3abac',.274,.69),steel=metal('#697378',.344,.54),iron='#304942'
const granite='#948d80',sand='#b29d76',old='#65402f'
const woodSlat=wood('#9b653d')
const pane=practical('#ffe2a4',1.334)
const ball=new T.SphereGeometry(1,20,13)
const local=[-13.792,0,45.756,2],h=2.039
function sphere(p,x,y,z,k,v,w,tint){
  const o=mesh(p,ball,x,y,z,tint)
  o.scale.set(k,v,w);return o
}
function tentacle(p,n,path,r,scale){
  const curve=new T.CatmullRomCurve3(path.map(pt=>new T.Vector3(...pt)))
  const N=29,sides=13,pts=[],idx=[],norm=new T.Vector3(),bin=new T.Vector3()
  const pos=new T.Vector3()
  let last=null
  for(let i=0;i<=N;i++){
    const u=i/N,a=curve.getPointAt(u),d=curve.getTangentAt(u)
    const radius=scale*(.526-.281*u+.214*Math.cos(u*HALF)**3)*Math.sqrt(clamp((1-u)*7.911))
    norm.set(-d.z,0,d.x).normalize()
    bin.crossVectors(norm,d)
    for(let j=0;j<sides;j++){
      const v=j/sides*Math.PI*2
      pos.copy(a).addScaledVector(norm,radius*Math.sin(v)).addScaledVector(bin,radius*Math.cos(v))
      const k=pts.length/3
      pts.push(...pos.toArray())
      if(i){
        const b=k+(j+1===sides?1-sides:1)
        idx.push(k-sides,k,b,b,b-sides,k-sides)
      }
    }
    if(i%4===0){
      if(last)n.rail(last.x,last.z,a.x,a.z,Math.max(.168,radius*.89),-.29,1.684)
      last=a
    }
    if(i%3===1&&i>8){
      const point=a.clone().addScaledVector(bin,-radius*.883).addScaledVector(norm,radius*.229)
      sphere(p,point.x,point.y,point.z,radius*.257,.036,radius*.233,lightRed)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geom.setIndex(idx);geom.computeVertexNormals()
  mesh(p,geom,0,0,0,new T.MeshStandardMaterial({color:red,side:T.DoubleSide,roughness:.692}))
}
function sculpture(ctx){
  const [x,,z]=local
  const p=group(ctx.root,x,0,z),n=ctx.nav.local(local,'たこ滑り台')
  p.name='みどり児童公園 ・ たこ山';p.rotation.y=Math.PI
  // The centre is open front-to-back. The shell is an arch over a genuine
  // raised landing, with steps on the rear and a walkable curved chute.
  box(p,1.746,h-.062,2.813,0,h*.5-.031,0,clay)
  box(p,1.441,.106,2.899,0,h-.053,0,ochre)
  n.floor(0,0,1.566,2.842,h,'stone')
  // Lift the canopy and both entrance arches as one piece. The landing
  // height and the curved chute stay aligned with the stairs.
  const lift=.36,canopy=group(p,0,lift,0)
  n.cover(0,0,3.365,2.463,4.324+lift,-.2,'eave')
  const r=random(1973)
  for(const s of [-1,1]){
    const half=group(p);half.scale.x=s
    sphere(half,1.207,1.954,0,.557,1.972,1.427,clay)
    sphere(half,1.195,2.976+lift/2,0,.501,1.374+lift/2,1.344,red)
    sphere(half,1.064,1.127,0,.873,1.348,1.721,red)
    n.block(1.244*s,0,1.153,2.574,-.239,4.181+lift)
    n.block(1.418*s,0,1.057,3.117,-.239,2.274)
    // Sculpt three curled arms per side. The two red chute cheeks make eight.
    tentacle(half,nSigned(n,s),[[1.201,1.332,.147],[1.867,.767,.719],[2.123,.344,1.814],[2.851,.361,2.306],[3.452,.718,1.928],[3.268,1.122,1.568],[2.976,1.219,1.686]],r,.911)
    tentacle(half,nSigned(n,s),[[1.229,1.024,-.316],[1.812,.317,-.361],[2.915,.321,-.002],[3.846,.248,-.177],[4.016,.629,-.886],[3.773,.943,-1.249]],r,.945)
    tentacle(half,nSigned(n,s),[[1.239,1.355,-.788],[1.712,.418,-1.347],[2.522,.316,-2.239],[2.208,.368,-3.046],[1.661,.698,-3.065],[1.726,.951,-2.825]],r,.867)
    const face=group(canopy);face.scale.x=s
    for(const a of [-1,1]){
      const curve=[]
      for(let k=0;k<=8;k++){
        const t=k/8
        curve.push([.806*Math.cos(t*HALF),3.247+.721*Math.sin(t*HALF),a*(1.234-.054*t)])
      }
      cable(face,curve,.137,lightRed,12)
      rod(half,[.805,1.898,a*1.236],[.805,3.247+lift,a*1.236],.139,lightRed,12)
    }
    for(const z of [.734,.431,.127,-.201])sphere(half,1.67,3.021+.19*r(),z,.066,.094,.085,ochre)
    sphere(face,.881,4.018,.884,.467,.546,.392,red)
    sphere(face,.899,4.008,1.097,.359,.411,.244,cream)
    sphere(face,.854,4.018,1.286,.179,.246,.109,ink)
    sphere(face,.811,4.082,1.377,.054,.051,.034,cream)
    sphere(face,1.338,3.589,1.002,.191,.086,.08,lightRed)
  }
  sphere(canopy,0,4.369,0,1.699,.638,1.333,red)
  const rim=group(canopy,0,4.968,0);rim.rotation.z=.123
  cyl(rim,.682,.113,0,.046,0,yellow,25)
  cyl(rim,.457,.217,0,.153,0,teal,25)
  cyl(rim,.469,.066,0,.234,0,yellow,25)
  const flat=practical('#ffde93',1.159)
  for(const v of [-.594,.654])box(canopy,.589,.088,.194,0,3.802,v,flat)
  ctx.lamp(x,3.548+lift,z,'#ffd29a',1.693,3.13)
  ctx.lamp(x,2.891,z-3.969,'#ffe4b9',.987,5.076)
  const dz=.289,count=12,start=1.398
  const hand=v=>h+.889+(v+1.234)*(h+.889-.773)/(4.811-1.234)
  for(let i=0;i<count;i++){
    const y=h*(count-i-1)/count,v=-start-dz*(i+.5)
    const height=Math.max(.037,y)
    box(p,1.092,height+.022,dz,0,height*.5-.037,v,clay)
    box(p,1.224,.052,dz+.006,0,height-.024,v,i%2?ochre:yellow)
    box(p,1.111,.012,.044,0,height+.008,v-.114,cream)
    n.floor(0,v,1.255,dz+.006,height,'stone')
    for(const s of [-1,1]){
      const u=s*.642
      box(p,.192,height+.294,dz,u,(height+.294)*.5,v,red)
      if(i%3===1)rod(p,[u,height+.262,v],[u,hand(v),v],.037,pewter)
    }
  }
  for(const s of [-1,1]){
    const a=s*.642
    rod(p,[a,h+.889,-1.234],[a,.773,-4.811],.046,pewter)
    rod(p,[a,.773,-4.811],[a,.276,-4.811],.046,pewter)
    n.rail(a,-1.284,a,-4.818,.081,-.11,3.294)
  }
  const begin=1.369,end=4.786
  const top=v=>h-(h-.192)*smooth(begin,end,v)
  const grid=(u,v)=>[(.5-u)*1.161,top(begin+v*(end-begin))+.024+.039*(2*u-1)**4,begin+v*(end-begin)]
  quilt(p,12,34,grid,'#e3dac9')
  for(let i=0;i<24;i++){
    const a=begin+(end-begin)*i/24,b=begin+(end-begin)*(i+1)/24
    const middle=(a+b)/2,H=top(middle)
    beam(p,[0,top(a)-.151,a],[0,top(b)-.151,b],1.161,.172,clay)
    box(p,1.163,Math.max(.096,H-.176),b-a,0,Math.max(.048,H*.5-.088),middle,red)
    for(const s of [-1,1]){
      const x=s*.637
      const edge=v=>top(v)+.326+.083*Math.cos((v-begin)*.936)
      beam(p,[x,edge(a)-.247,a],[x,edge(b)-.247,b],.189,.492,clay)
      rod(p,[x,edge(a),a],[x,edge(b),b],.109,red,10)
    }
  }
  n.floor(0,(begin+end)/2,1.194,end-begin,(u,v)=>top(v),'stone')
  for(const s of [-1,1]){
    const x=.647*s
    n.rail(x,1.283,x,end,.103,-.141,2.716)
    sphere(p,x,.246,4.736,.166,.201,.19,red)
  }
  freeze(p)
  ctx.land.disk(x,z,5.419,'sand')
}
function nSigned(n,s){
  return {rail:(x,z,u,v,...params)=>n.rail(x*s,z,u*s,v,...params)}
}

function swings(ctx,p){
  const x=-21.841,z=49.14
  const g=group(p,x,0,z)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const bottom=[s*2.077,.088,t*.979],top=[s*1.956,2.643,0]
      rod(g,bottom,top,.073,teal,10)
      cyl(g,.129,.146,s*2.077,.073,t*.979,granite,9)
      if(t===1)ctx.nav.rail(x+2.057*s,z-.979,x+2.057*s,z+.979,.081,-.13,2.87,'ブランコ')
    }
    rod(g,[s*2.042,1.087,-.593],[s*2.042,1.087,.601],.05,yellow,9)
    for(const t of [-1,1])rod(g,[s*1.373,2.644,0],[s*2.015,1.899,t*.278],.04,teal,8)
  }
  rod(g,[-2.23,2.671,0],[2.23,2.671,0],.094,ochre,13)
  for(const s of [-1,1]){
    sphere(g,s*2.26,2.671,0,.117,.117,.117,yellow)
    const X=x+s*.854
    const swing=group(ctx.root,X,2.591,z)
    for(const j of [-1,1]){
      const u=j*.296
      rod(swing,[u,0,0],[u,-2.136,0],.017,steel,7)
      cyl(swing,.096,.11,u,.048,0,steel,12).rotation.z=HALF
      for(let k=0;k<29;k++){
        const y=-.049-.072*k
        const o=mesh(swing,chain,u,y,0,steel)
        o.rotation.y=(k%2)*HALF;o.scale.set(.719,1.319,.924)
      }
      for(const t of [-1,1])rod(swing,[u,-1.829,0],[u,-2.114,.143*t],.017,steel,8)
    }
    box(swing,.672,.069,.331,0,-2.133,0,s<0?red:yellow,.021)
    for(let i=-2;i<=2;i++)box(swing,.661,.01,.011,0,-2.099,.055*i,s<0?darkRed:ochre)
    freeze(swing)
    ctx.range(swing,x,z,38)
    ctx.nav.block(X,z,.808,1.182,-.221,2.731,'ブランコ')
    ctx.update.push(t=>{swing.rotation.x=(s*.081*Math.sin(1.883*t+s*2.1)+.043*Math.sin(t*.828))*(.42+ctx.climate.state.rain*.512)})
    ctx.land.disk(X,z,.981,'earth')
  }
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
      const a=i*1.877,b=s*1.844
      // Leave an entry gap on the north side.
      if(i===0&&s<0)continue
      const color=i===0?red:teal
      for(const j of [-1,1])cyl(g,.033,.559,a+j*.746,.266,b,color,9)
      rod(g,[a-.746,.533,b],[a+.746,.533,b],.038,color,9)
      ctx.nav.rail(x+a-.746,z+b,x+a+.746,z+b,.036,-.136,.589,'囲い')
    }
  }
}
const chain=new T.TorusGeometry(.024,.006,4,7)
function springRide(ctx,p,x,z,rot,hue,horse){
  const g=group(p,x,0,z);g.rotation.y=rot
  cyl(g,.239,.087,0,.042,0,granite)
  cyl(g,.119,.059,0,.102,0,steel)
  const path=[]
  for(let j=0;j<=46;j++){
    const a=j*.748
    path.push([.103*Math.cos(a),.115+j*.0078,.103*Math.sin(a)])
  }
  cable(g,path,.019,ink,65)
  sphere(g,0,.566,0,.441,.193,.237,hue)
  box(g,.416,.067,.316,-.075,.722,0,ink,.031)
  rod(g,[.271,.591,0],[.349,.931,0],.144,hue,11)
  sphere(g,.362,.941,0,.217,.174,.146,hue)
  sphere(g,.479,.914,0,.139,.093,.133,horse?cream:yellow)
  rod(g,[.278,.843,-.294],[.278,.843,.294],.021,ink)
  rod(g,[.123,.376,-.298],[.123,.376,.298],.033,steel)
  for(const s of [-1,1]){
    sphere(g,.392,.992,s*.126,.033,.038,.017,ink)
    sphere(g,-.274,.382,s*.119,.117,.051,.061,horse?ink:yellow)
    if(horse)sphere(g,.288,1.067,s*.081,.052,.091,.034,hue).rotation.z=.231
    box(g,.143,.026,.076,.119,.381,s*.261,black)
  }
  sphere(g,-.375,.681,0,.17,.071,.087,horse?ink:hue).rotation.z=-.556
  ctx.nav.block(x,z,.818,.636,-.11,1.161,'スプリング遊具')
}
const black='#2b2c2f'
function sandBox(ctx,p){
  const x=-7.246,z=48.978,r=1.977
  const g=group(p,x,0,z)
  const n=14
  const curb=curbBlock(n,r,.191,.244,.005),cap=curbBlock(n,r,.028,.258,.012)
  for(let k=0;k<n;k++){
    const a=k*Math.PI*2/n
    const u=r*Math.cos(a),v=r*Math.sin(a)
    const edge=group(g,u,.089,v);edge.rotation.y=HALF-a
    mesh(edge,curb,0,0,0,k%2?granite:'#b8b0a1')
    mesh(edge,cap,0,.099,0,k%2?teal:ochre)
  }
  ctx.land.disk(x,z,2.066,'sand')
  cyl(g,r,.073,0,.052,0,sand,14)
  // The circle's trim is a fourteen-sided curb, not a square step.
  ctx.nav.floor(x,z,2*r+.25,2*r+.25,(u,v)=>{
    const theta=Math.atan2(v-z,u-x),k=Math.PI/7
    const d=Math.hypot(u-x,v-z)*Math.cos(theta-k*Math.round(theta/k))
    return d<r-.12 ? .089 : d<=r+.122 ? .202 : 0
  },'sand')
  sphere(g,.713,.079,-.366,.686,.347,.643,'#cbae7f')
  const cup=group(g,.372,.369,-.375);cup.rotation.z=.357
  cyl(cup,.136,.221,0,.117,0,red,10)
  cyl(cup,.144,.038,0,.218,0,yellow,11)
  cyl(cup,.115,.024,0,.234,0,darkRed)
  rod(g,[-.715,.129,.381],[.209,.128,.472],.032,ochre)
  box(g,.278,.044,.27,-.801,.117,.375,teal,.016)
  box(g,.186,.054,.128,.245,.124,.475,red,.023)
  const rand=random(1018),grains=[]
  for(let i=0;i<120;i++){
    const a=rand()*6.28,r=1.785*rand()
    const u=r*Math.cos(a),v=r*Math.sin(a)
    const k=.008+rand()*.046
    // Reserve each rotated square's circumcircle on the flat sand.
    if(grains.some(([x,z,w])=>Math.hypot(u-x,v-z)<(k+w)*Math.SQRT1_2))continue
    grains.push([u,v,k])
    box(g,k,.012,k,u,.092,v,i%2?'#d1b780':'#987556').rotation.y=a
  }
}
function fountain(ctx,p){
  const x=-6.171,z=40.553
  const g=group(p,x,0,z);g.rotation.y=-.594
  box(g,.775,.876,.577,0,.429,0,granite,.053)
  box(g,.855,.139,.697,0,.864,0,teal,.059)
  sphere(g,0,.932,0,.359,.024,.259,steel)
  cyl(g,.049,.018,0,.958,0,ink,11)
  for(let i=-1;i<=1;i++)box(g,.064,.009,.008,0,.971,.018*i,steel)
  cable(g,[[.292,.94,-.016],[.298,1.087,0],[.238,1.153,0],[.176,1.124,0]],.029,pewter,11)
  rod(g,[.29,1.011,-.016],[.339,1.008,.044],.018,steel,8)
  cyl(g,.034,.041,.339,1.008,.044,teal,8)
  box(g,.447,.081,.387,0,.04,.536,pewter)
  for(let i=0;i<8;i++)box(g,.341,.013,.016,0,.08,.407+i*.038,black)
  cable(g,[[0,.613,.263],[0,.612,.44],[0,.457,.441]],.026,pewter,9)
  cyl(g,.017,.047,0,.631,.387,steel,9)
  cyl(g,.047,.046,0,.657,.387,teal)
  ctx.nav.block(x,z,.972,.919,-.18,1.249,'水飲み場')
  const stream=group(ctx.root,x,0,z);stream.rotation.y=-.594
  const splash=new T.MeshBasicMaterial({color:'#bee4ed',transparent:true,opacity:.63})
  for(let i=0;i<3;i++){
    const a=mesh(stream,new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.176,1.124,0),new T.Vector3(.114,1.033,.01*i),new T.Vector3(.106,.945,.012*i)]),9,.0078,5),0,0,0,splash)
    ctx.dry(a)
  }
  const water={t:-100}
  stream.visible=false
  ctx.actions.push({id:'tap',x,z,y:.048,radius:1.776,hint:'打开饮水台',tip:'清水流过石台',run(){
    water.t=ctx.climate.state.elapsed
    ctx.events.push({id:'tap',x,z,y:1.05})
  }})
  ctx.update.push(t=>{stream.visible=(t-water.t)<4.82})
}
export function bench(p,x,y,z,w=2.34,rotation=0){
  const g=group(p,x,y,z);g.rotation.y=rotation
  g.name='木製ベンチ'
  // Seat faces +Z. Keep one end frame just inside each end of the boards.
  // The rear stiles run behind the sloped slats, never through their faces.
  const frameX=w/2-.105,lean=.037/.123
  const backZ=h=>-.197-(h-.526)*lean
  for(const s of [-1,1]){
    const u=s*frameX
    for(const t of [-1,1]){
      box(g,.074,.35,.071,u,.196,t*.17,iron)
      box(g,.124,.038,.12,u,.019,t*.17,iron,.008)
    }
    box(g,.084,.074,.474,u,.361,-.006,iron)
    beam(g,[u,.352,backZ(.352)-.062],[u,.911,backZ(.911)-.062],.061,.066,iron)
    // The independent armrest bridges two posts above the seat, staying
    // clear of the curved back at the level of the elbow.
    for(const z of [-.112,.164])box(g,.044,.194,.046,u,.55,z,iron)
    box(g,.067,.039,.383,u,.657,.022,iron,.009)
    box(g,.085,.029,.409,u,.685,.022,woodSlat,.012)
  }
  for(let j=0;j<4;j++){
    box(g,w,.064,.114,0,.429,j*.128-.191,woodSlat,.011)
    const y=.526+j*.123
    box(g,w,.106,.061,0,y,backZ(y),woodSlat,.012).rotation.x=-Math.atan(lean)
    for(const s of [-1,1])
      cyl(g,.01,.025,s*frameX,y,backZ(y)+.023,steel,8).rotation.x=HALF-Math.atan(lean)
  }
  return g
}

function fence(ctx,p,x,z,d,along=false){
  const g=group(p,x,0,z)
  if(along)g.rotation.y=HALF
  const count=Math.ceil(d/1.516)
  for(let i=0;i<=count;i++){
    const a=(i/count-.5)*d
    cyl(g,.039,.794,a,.396,0,iron,9)
    cyl(g,.044,.04,a,.801,0,ochre,9)
  }
  for(const y of [.18,.726])rod(g,[-d*.5,y,0],[d*.5,y,0],.036,iron,9)
  const n=Math.ceil(d/.227)
  for(let j=0;j<n;j++)cyl(g,.014,.533,(j/n-.5)*d,.451,0,teal,6)
  const u=along?0:d*.5,v=along?d*.5:0
  ctx.nav.rail(x-u,z-v,x+u,z+v,.051,-.186,.848,'公園の柵')
}
function entry(ctx,p){
  const info=paint(896,376,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#f6f1d1');rectangle(c,0,0,w,112,teal)
    text(c,'みどり児童公園',w*.5,63,76,cream,w*.86)
    text(c,'みんなの公園です',w*.5,169,51,iron,w*.85)
    for(const [i,label] of ['ごみは持ち帰る','夜は静かに','ペットはリード'].entries()){
      const x=w*(i+.5)/3
      circle(c,x,248,32,i===2?teal:red)
      text(c,String(i+1),x,252,43,cream,51)
      text(c,label,x,322,35,iron,241)
    }
  })
  const x=-19.584,z=38.784
  for(const s of [-1,1]){
    box(p,.137,1.905,.123,x+s*1.13,.947,z,old)
    ctx.nav.block(x+s*1.13,z,.184,.184,-.12,1.983,'案内板')
  }
  box(p,2.84,.108,.484,x,1.957,z,iron).rotation.x=-.149
  board(p,2.486,1.041,x,1.238,z,info,Math.PI,.255,true,old)
  ctx.nav.block(x,z,2.658,.164,-.11,2.011,'公園の案内板')
  for(const x of [-17.144,-15.386]){
    cyl(p,.054,.633,x,.309,z,teal,12)
    sphere(p,x,.637,z,.059,.058,.059,yellow)
    ctx.nav.rail(x,z,x,z,.069,-.12,.694,'車止め')
  }
  const k=-14.404
  cyl(p,.083,3.661,k,1.876,z,iron,10)
  cyl(p,.144,.416,k,.203,z,iron)
  for(const a of [0,Math.PI])clockFace(ctx,p,k,3.697,z+.07*Math.cos(a),.535,a,'緑町')
  ctx.nav.rail(k,z,k,z,.127,-.11,4.358,'公園の時計')
  ctx.lamp(k,3.323,z,'#ffe4a6',1.147,4.787)
}
function light(ctx,p,x,z){
  cyl(p,.07,3.441,x,1.711,z,iron,10)
  cyl(p,.121,.366,x,.172,z,iron)
  cyl(p,.277,.064,x,3.312,z,iron,12)
  cyl(p,.221,.476,x,3.571,z,pane,10)
  mesh(p,new T.ConeGeometry(.381,.251,10),x,3.87,z,iron)
  for(let j=0;j<6;j++)cyl(p,.017,.482,x+.221*Math.cos(j*Math.PI/3),3.602,z+.221*Math.sin(j*Math.PI/3),iron,5)
  ctx.nav.rail(x,z,x,z,.081,-.16,4.142,'公園灯')
  ctx.lamp(x,3.437,z,'#ffe0a7',2.918,7.623)
}
export function park(ctx){
  const p=group(ctx.root)
  p.name='みどり児童公園'
  ctx.land.rect(-26.948,-3.449,38.251,52.908,'moss')
  ctx.land.rect(-25.997,-4.751,39.346,51.981,'sand')
  ctx.land.line([[-26.549,44.238],[-23.748,44.238],[-18.763,44.409],[-16.209,42.299],[-16.21,37.731]],2.264,'path')
  ctx.land.line([[-8.998,43.491],[-5.844,43.537],[-3.175,43.388]],2.488,'path')
  ctx.land.line([[-13.441,50.165],[-16.469,50.23],[-21.961,47.13]],1.733,'path')
  sculpture(ctx)
  entry(ctx,p)
  swings(ctx,p)
  fountain(ctx,p)
  sandBox(ctx,p)
  springRide(ctx,p,-21.111,42.781,.316,teal,true)
  springRide(ctx,p,-22.761,43.055,-.781,ochre,false)
  for(const [x,z,a] of [[-23.046,40.239,0],[-6.138,45.949,-HALF],[-7.746,51.973,Math.PI],[-25.342,45.926,HALF]]){
    bench(p,x,0,z,2.194,a)
    ctx.nav.block(x,z,Math.abs(a)===HALF?.594:2.253,Math.abs(a)===HALF?2.253:.594,-.131,1.064,'公園のベンチ')
  }
  for(const [x,z] of [[-18.51,41.474],[-9.293,40.07],[-16.231,51.224],[-24.514,48.891],[-7.998,46.603]])light(ctx,p,x,z)
  const g=ctx.garden,r=random(741)
  for(const [x,z,d,a] of [[-22.12,38.638,8.92,false],[-9.353,38.638,10.093,false],
    [-26.571,40.799,4.442,true],[-26.571,49.048,7.426,true],
    [-4.323,40.461,3.608,true],[-4.323,48.775,7.985,true],[-15.445,52.74,22.254,false]]){
    fence(ctx,p,x,z,d,a)
    for(let i=0;i<d/.84;i++){
      const delta=i*.84-d*.5+.198
      const u=a?x+.123:x+delta,v=a?z+delta:z+(z<40?.196:-.202)
      if(r()>.276)g.shrub(u,v,.491+r()*.338,.361+r()*.401)
      else g.tuft(u,v,.494,.476)
    }
  }
  for(const [x,z,h,t] of [[-25.36,39.729,6.534,'sakura'],[-21.438,39.277,5.56,'green'],[-11.615,39.503,6.782,'sakura'],[-5.41,39.265,5.43,'green'],[-25.719,49.052,6.357,'green'],[-17.773,51.892,6.64,'sakura'],[-6.155,52.394,5.321,'maple'],[-4.933,46.211,5.164,'green']]){
    g.tree(x,z,h,t)
    for(let j=0;j<6;j++)g.tuft(x+.41*Math.sin(j),z+.408*Math.cos(j),.487,.18+r()*.288)
  }
  freeze(p)
}

