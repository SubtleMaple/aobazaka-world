import * as T from 'three'
import {group,mesh,rod,freeze} from '../kit.js'
import {clamp,smooth} from './plan.js'
import {DOCK,DOCK_Y} from '../places/shore/plan.js'

// All dimensions in metres. Local -Z is the bill. The elbow, wrist and
// primaries have separate axes so a glide can blend into a downstroke.
const white='#fff9e9',mist='#dce5e5',mantle='#839599',coal='#253344',yellow='#eab341',rust='#dc6d29'
const ball=new T.SphereGeometry(1,10,7)
const tau=2*Math.PI
const oval=(g,x,y,z,a,b,c,color)=>{
  const q=mesh(g,ball,x,y,z,color)
  q.scale.set(a,b,c)
  return q
}
function torso(p){
  oval(p,0,0,0,.081,.087,.207,mist).rotation.x=-.092
  oval(p,0,.042,.027,.083,.064,.164,mantle)
  oval(p,0,.021,-.117,.077,.089,.094,white)
  for(let j=-2;j<=2;j++){
    const k=oval(p,j*.024,.023,.207,.023,.012,.119,white)
    k.rotation.set(-.159,.167*j,0)
  }
}
function face(p){
  oval(p,0,.009,0,.068,.067,.077,white)
  oval(p,0,-.035,.042,.059,.064,.066,white)
  for(const s of [-1,1]){
    oval(p,s*.058,.018,-.032,.009,.012,.012,yellow)
    oval(p,s*.062,.018,-.032,.008,.008,.008,'#15121c')
    oval(p,s*.066,.021,-.037,.0033,.003,.003,white)
  }
  oval(p,0,-.007,-.103,.015,.015,.063,yellow).rotation.x=-.043
  oval(p,0,-.02,-.107,.011,.007,.049,'#d39036')
  oval(p,0,-.017,-.148,.012,.01,.016,rust)
}
function feet(p){
  for(const s of [-1,1]){
    const x=.034*s
    rod(p,[x,0,.033],[x,-.07,.072],.009,rust,6)
    rod(p,[x,-.07,.072],[x,-.137,.028],.007,yellow,6)
    oval(p,x,-.147,.008,.024,.006,.041,yellow)
  }
}
function folded(p){
  for(const s of [-1,1]){
    oval(p,s*.062,.026,.059,.033,.065,.171,'#88989b').rotation.x=-.066
    oval(p,s*.064,.029,.166,.025,.023,.104,coal).rotation.x=-.114
    for(let j=0;j<4;j++){
      oval(p,s*(.085-j*.0024),.032-j*.008,.224-.023*j,.006,.007,.017,mist)
    }
  }
}
function foil(p,s,tip){
  const rows=tip?[[0,.004,-.146,.082],[.056,.007,-.126,.094],[.146,.003,-.087,.122],[.233,.009,-.026,.136],[.308,.019,.041,.143],[.393,.062,.142,.152]]:
    [[0,0,-.067,.137],[.109,.003,-.072,.142],[.19,.009,-.106,.117],[.274,.006,-.139,.084],[.312,0,-.146,.082]]
  const pos=[],idx=[],colors=[]
  for(let i=0;i<rows.length;i++){
    const [x,y,north,south]=rows[i]
    for(let j=0;j<6;j++){
      const k=[0,.25,.71,1,.71,.25][j]
      const h=[0,.021,.007,0,-.012,-.006][j]
      pos.push(s*x,y+h*(tip?1-.168*i:1),north+(south-north)*k)
      colors.push(...new T.Color(tip&&i>2?coal:j===3||j>=4?white:mantle).toArray())
      if(!i)continue
      const a=i*6+j,b=i*6+(j+1)%6,c=a-6,d=b-6
      if(s===1)idx.push(c,d,a,d,b,a)
      else idx.push(c,a,d,d,a,b)
    }
  }
  const plane=new T.BufferGeometry()
  plane.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  plane.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  plane.setIndex(idx)
  plane.computeVertexNormals()
  mesh(p,plane,0,0,0,new T.MeshStandardMaterial({vertexColors:true}))
}
const nests=[
  [128.477,1.5355,-3.127,.973],
  [DOCK[0]-1.956,DOCK_Y+.9725,-8.643-2.091*3,.838],
  [DOCK[0]-6.22+13.198*5/7,DOCK_Y+.9725,-32.131,1.018]
]
const flights=[
  [133,-21,6.552,18.372,9.667,20.17,.731],
  [129,-20,6.997,17.487,10.182,21.34,.578],
  [164,-27,5.091,16.024,8.477,16.681,2.287],
  [186,-31,5.414,20.127,6.131,21.981,.193],
  [192,-28,6.55,19.228,9.021,23.376,.394],
  [202,-25,6.852,17.041,9.114,19.419,.634],
  [220,-39,5.283,12.417,13.677,17.933,1.136],
  [231,-48,6.297,10.358,10.381,18.169,3.142],
  [240,-25,7.928,15.368,7.014,16.777,4.728]
]
function flock(parent,name,build){
  const p=new T.Group()
  build(p)
  freeze(p)
  const source=p.children[0]
  const piece=new T.InstancedMesh(source.geometry,source.material,nests.length+flights.length)
  piece.name='海猫・'+name
  piece.instanceMatrix.setUsage(T.DynamicDrawUsage)
  piece.userData.skipSight=true
  piece.frustumCulled=false
  piece.layers.set(2)
  piece.count=0
  parent.add(piece)
  return piece
}
const smoothAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
function lift(x,y,z,i){
  const start=new T.Vector3(x,y,z)
  const way=[
    start,new T.Vector3(x+(i===1?1.23:.87),y+(i===1?2.069:1.53),z-2.28),
    new T.Vector3(x+1.42,y+4.372,z-7.622),
    new T.Vector3(x+5.621,y+7.987,z-14.379),
    new T.Vector3(x-2.213,y+8.784,z-21.482),
    new T.Vector3(x-9.683,y+7.649,z-13.242),
    new T.Vector3(x-4.874,y+4.722,z-5.872),
    new T.Vector3(x-(i===1?.291:.831),y+(i===1?2.617:1.843),z-1.962),start
  ]
  return new T.CatmullRomCurve3(way)
}
export function gulls(ctx){
  const root=group(ctx.root)
  root.name='水ノ宮・海猫の群れ'
  const body=flock(root,'胴',torso),head=flock(root,'頭',face),legs=flock(root,'脚',feet),wings=flock(root,'羽',folded)
  const sides=[1,-1].map(k=>[flock(root,'次列',p=>foil(p,k,false)),flock(root,'初列',p=>foil(p,k,true)),k])
  const fixed=new T.Object3D(),part=new T.Object3D(),end=new T.Object3D()
  fixed.add(part);part.add(end)
  const state=nests.map(([x,y,z,k],i)=>{
    const h=y+.232*k
    return {x,y:h,z,k,air:0,calm:true,path:lift(x,h,z,i),yaw:[1.508,1.197,2.898][i]}
  })
  const here=new T.Vector3(),dir=new T.Vector3()
  function place(batch,o){
    o.updateWorldMatrix(true,false)
    batch.setMatrixAt(batch.count++,o.matrixWorld)
  }
  function pose(x,y,z,yaw,tilt,bank,size,wing,beat,t,near){
    fixed.position.set(x,y,z)
    fixed.rotation.set(tilt,yaw,bank,'YXZ')
    fixed.scale.setScalar(size)
    place(body,fixed)
    if(near||wing>.03){
      part.scale.setScalar(1)
      part.position.set(0,.096-wing*.047,-.174-.027*wing)
      part.rotation.set(-tilt*.68+.076*Math.sin(t*3.1),(.91* Math.sin(.881*t)+.222*Math.sin(t*3))*(1-wing),-.58*bank,'YXZ')
      place(head,part)
    }
    if(wing<.924){
      part.position.set(0,-.079,0)
      part.rotation.set(-1.13*wing,0,0)
      part.scale.setScalar(1-wing*.66);place(legs,part)
      part.position.set(0,0,0);part.rotation.set(0,0,0)
      part.scale.setScalar(1-smooth(.091,.9,wing))
      place(wings,part)
    }
    if(wing>.012){
      const flap=beat*Math.sin(t)
      const elbow=.211+.733*flap-.19*beat
      const wrist=-.372+beat*(.51*Math.sin(t-.91)-.12)
      for(const [inner,outer,s] of sides){
        part.position.set(.054*s,.039,-.035)
        part.rotation.set(.057*beat*Math.sin(t+1.08),-s*(1-wing)*1.047,s*elbow,'YZX')
        part.scale.set(wing,wing,.74+.26*wing)
        place(inner,part)
        end.position.set(s*.312,0,0)
        end.rotation.set(.193*beat*Math.sin(t),-.092*s,wrist*s,'ZXY')
        place(outer,end)
      }
    }
  }
  const birds=ctx.gulls=[]
  ctx.update.push((t,dt,p)=>{
    birds.length=0
    root.visible=p.x>95&&p.y> -3.1&&p.z<42
    if(!root.visible)return
    for(const m of root.children)m.count=0
    for(let i=0;i<state.length;i++){
      const o=state[i],d=Math.hypot(o.x-p.x,o.z-p.z,o.y-1.062-p.y)
      if(d>3.45||o.air&&d>2.71)o.calm=true
      if(!o.air&&o.calm&&d<1.784&&dt>0){
        o.calm=false
        o.air=.001
        ctx.events.push({id:'wings',x:o.x,y:o.y,z:o.z})
      }
      if(o.air){
        o.air+=dt
        if(o.air>13.3)o.air=0
      }
      if(d>69)continue
      const a=clamp((o.air-.264)/12.46),ease= a*a*(3-2*a)
      o.path.getPointAt(ease,here)
      o.path.getTangentAt(ease,dir)
      const wing=smooth(0,.416,o.air)*(1-smooth(12.791,13.253,o.air))
      const yaw=smoothAngle(o.yaw,Math.atan2(-dir.x,-dir.z),smooth(0,.966,o.air)*(1-smooth(12.526,13.288,o.air)))
      const beat=wing*(1-.714*smooth(1.7,3.3,o.air)*(1-smooth(10.381,11.523,o.air)))
      const lift=.196*wing*Math.cos(tau*o.air*.266)+.242*wing
      const bank=Math.sin(a*tau)*wing*.413
      pose(here.x,here.y+lift,here.z,yaw,Math.asin(dir.y)*.233*wing,bank,o.k,wing,beat,wing?o.air*21.35:t+i,true)
    }
    const day=ctx.climate.state.day
    // At twilight the flock moves offshore. The three harbour birds stay.
    const distance=1-smooth(.062,.85,day)
    for(let i=0;i<flights.length;i++){
      const [u,v,h,rx,rz,period,b]=flights[i]
      const a=t/period*tau+b
      const x=u+rx*Math.sin(a),z=v+rz*Math.cos(a)-distance*(84+6*i)
      const y=h+Math.sin(a*2.72+.284)*1.731+2.27*(1-day)
      const d=Math.hypot(p.x-x,p.z-z)
      if(d>107)continue
      const k=.873+.076*(i%4)
      const dir=Math.atan2(-rx*Math.cos(a),rz*Math.sin(a))
      const flap=smooth(.09,.718,Math.sin(a*3.168+i))
      const bank=.209+.207*Math.cos(2*a)
      pose(x,y,z,dir,.073*Math.cos(a*2.72),-bank,k,1,flap,t*18.531+5*b,false)
      birds.push([x,y,z])
    }
    for(const m of root.children)m.instanceMatrix.needsUpdate=true
  })
}

