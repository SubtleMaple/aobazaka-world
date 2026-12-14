import * as T from 'three'
import {mesh,cyl,rod,group,random,freeze,HALF,paint,panel,glow} from '../../kit.js'
import {torii,toro} from '../shrine.js'
import {beachY,sandLine,WATER} from './plan.js'
import {practical,rectangle} from '../../world/graphics.js'
const tau=Math.PI*2
const rock=['#504e4c','#69635e','#545655','#55605e','#707673','#77716c']
const leaves=['#4c7143','#426137','#364f32','#3a573b','#2e523e']
const tide=['#394345','#444946','#303c3d','#454c4e','#3e4c4b','#3c444b']
function cape(ctx,x,z,rx,rz,height,seed,density=1){
  const r=random(seed),g=ctx.garden
  const xyz=[],indices=[],rgb=[]
  const set=(x,y,z,palette)=>{
    xyz.push(x,y,z)
    rgb.push(...new T.Color(palette[Math.floor(r()*palette.length)]).toArray())
  }
  const rings=[1,.937,.862,.747,.604,.451,.294,.071]
  const levels=[-.275,.099,.267,.514,.739,.871,.954,1]
  const n=36
  const grain=Array.from({length:n},()=>r())
  for(let j=0;j<rings.length;j++){
    for(let i=0;i<n;i++){
      const a=i*tau/n
      const pitch=1+.073*Math.sin(3*a+.34*seed)+.049*Math.cos(a*7+.719*seed)+.144*(grain[i]-.47)
      const size=rings[j]*pitch+.058*(r()-.61)
      const u=x+rx*(Math.sin(a)*size+j*.012)
      const v=z+rz*(Math.cos(a)*size+j*.011)
      const h=WATER+height*levels[j]*(.927+.093*r()+.103*Math.sin(4*a)*rings[j])
      const leaf=j>4||j>2&&r()>.588
      set(u,h,v,leaf?leaves:j<2?tide:rock)
      if(j>0){
        const k=j*n+i,q=j*n+(i+1)%n
        indices.push(k-n,q-n,k,k,q-n,q)
      }
      if(j>3&&j<7&&r()<.58*density)g.tips(u,v,Math.min(height*.71,3.21+r()*6.018),h-.879)
      if(j===2&&r()<.59*density)g.stone(u,v,rx*(.11+r()*.16),height*.41,h-.14*height)
    }
  }
  for(let i=1;i<n-1;i++)indices.push(7*n,7*n+i,7*n+i+1)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  const faceted=geometry.toNonIndexed()
  faceted.computeVertexNormals();geometry.dispose()
  const wall=mesh(ctx.root,faceted,0,0,0,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
  wall.name='島影'
}
function iwashima(ctx){
  const g=ctx.garden,p=group(ctx.root)
  p.name='波切の磯・水ノ宮'
  const r=random(686)
  // The seaward toe of Hachiman continues below the water instead of
  // ending in a vertical sheet at road level.
  const spine=[[103,4.091],[103.743,1.11],[103.272,-3.349],[101.447,-8.612],[97.869,-12.621],[95.357,-17.391],[91.847,-24.711]]
  for(const [j,[x,z]] of spine.entries()){
    for(let i=0;i<11;i++){
      const w=(j===0?.54:1)*(2.82+3.63*r()),h=j>4?4+r()*6:4+r()*3
      const u=x+1.37-3*r(),v=z-3.441*r()-(j===0?1.27:0)
      g.stone(u,v,w,h,WATER-.22)
      for(let k=0;k<3;k++)g.stone(u+r()*4.533,v+r()*2.95-1.46,1.137+r()*2.121,1.169+r()*1.96,WATER-.412)
      if(i%2===1)g.shrub(u,v,2.26,2.51,h*.52-1.846)
    }
  }
  cape(ctx,94.1,-22.813,11.46,15.78,13.251,71)
  cape(ctx,118.953,-56.794,16.61,9.674,9.451,73)
  cape(ctx,168.381,-79.364,19.72,12.973,11.593,78)
  cape(ctx,182.874,-78.489,7.639,6.374,5.542,79,.44)
  cape(ctx,207.671,-118.731,19.218,11.162,11.241,724,.61)
  cape(ctx,258.812,-108.065,17.939,10.32,8.924,725,.59)
  cape(ctx,291.229,-43.672,23.31,14.731,12.614,783)
  cape(ctx,278.629,-12.617,23.518,24.49,16.948,716)
  cape(ctx,265.113,-11.89,6.027,10.927,6.194,190,.418)
  for(let i=0;i<28;i++)g.stone(255.78+r()*6.81,-5.211-r()*22,1.512+r()*3.934,1.747+r()*3.748,WATER)
  const X=190.127,Z=-44.221
  for(let j=0;j<35;j++){
    const a=r()*tau,d=1.155+r()*5.756
    g.stone(X+d*Math.sin(a),Z+d*Math.cos(a)*.67,2.231+r()*1.692,3.971-.459*d+r()*1.089,WATER-.599)
  }
  g.stone(X,Z-.11,6.932,2.25,WATER-.113)
  g.stone(X-2.292,Z-.359,2.227,2.848,WATER-.046)
  g.stone(X+2.336,Z+.03,2.55,2.948,WATER-.163)
  g.stone(X+4.532,Z-1.653,3.019,4.22,WATER-.149)
  g.tree(X+4.596,Z-1.738,4.932,'green',.489,1,false)
  torii(ctx,p,X,-.81,Z,.062,1.091,'水ノ宮')
  toro(ctx,p,X-2.938,-.573,Z+1.514,.736)
  toro(ctx,p,X+2.981,-.527,Z+1.241,.719)
  for(const a of [-1,1]){
    const x=X+a*2.422
    ctx.lamp(x,1.666,Z+2.19,'#ffbb80',3.231,6.353,1.339)
    glow(p,x,2.67,Z,3.311,'#ff9341',.235)
  }
  freeze(p)
  // Buoys mark the inlet. Their height and roll follow the same swells as the sea.
  const red=practical('#ff6040',2.866),lime=practical('#8bf8cf',1.89)
  for(const [i,[x,z]] of [[136,-27],[154,-38],[174,-46],[211,-50],[228,-59],[258,-55],[270,-31]].entries()){
    const q=group(ctx.root,x,WATER,z),hot=i%2===0,tint=hot?'#de4326':'#357560'
    const light=hot?red:lime
    cyl(q,.449,.359,0,.071,0,tint,9)
    cyl(q,.462,.084,0,.151,0,'#e9e8d9',9)
    cyl(q,.119,.871,0,.673,0,tint,8)
    cyl(q,.139,.191,0,1.137,0,light,9)
    cyl(q,.153,.051,0,1.256,0,tint,10)
    for(let j=0;j<4;j++)rod(q,[0,1,0],[.361*Math.sin(HALF*j),.231,.361*Math.cos(HALF*j)],.027,tint,6)
    const dot=glow(q,0,1.221,0,2.271,hot?'#ff5939':'#88ffca',.757)
    dot.userData.animated=true
    freeze(q)
    ctx.update.push(t=>{
      q.position.y=WATER+.046*Math.sin(.531*x-1.06*z+t*1.04)+.057*Math.sin(.328*z-.947*t)+.032*Math.sin(.671*z-1.31*t+.762*x)
      q.rotation.z=.148*Math.sin(t*1.128+x)
      dot.material.opacity=(.117+.819*ctx.uni.streetLamps.value)*(.07+.93*Math.max(0,Math.sin(t*1.554+i))**4)
    })
  }
}
function beachcomb(ctx){
  const r=random(4033)
  const p=group(ctx.root);p.name='貝殻・流木・海辺の足跡'
  const pebble=new T.IcosahedronGeometry(1,0)
  const shell=['#f8dfbd','#e9cab9','#755e58','#92736b','#684c3e','#998475','#edd4ad','#c88965','#9b835d']
  for(let j=0;j<66;j++){
    const x=158.612+r()*62.364
    let z=-5.111-r()*1.526
    if(j%2===0)z=sandLine(x)+1.142+r()*5.787
    if(j%5===0)z=-5.53-r()*10.182
    for(let i=0;i<4+r()*7;i++){
      const u=x+r()*1.179-.58,v=z+r()-.494
      const m=mesh(p,pebble,u,beachY(u,v),v,shell[Math.floor(r()*shell.length)])
      const w=.027+r()*.079
      m.scale.set(w,.52*w,w*.718);m.rotation.set(r()*.337,r()*tau,.221*r())
      if(i===0&&j%7===0){
        const h=group(p,u,beachY(u,v)+.028,v)
        for(let q=0;q<5;q++){
          const a=group(h)
          a.rotation.y=tau*q/5
          const o=mesh(a,new T.CylinderGeometry(.034,.006,.137,5),0,0,.054,'#bd5c36')
          o.rotation.x=-1.389
          for(let k=0;k<3;k++)cyl(a,.005,.016,0,.024-k*.004,.019+.026*k,'#f8cea0',5)
        }
      }
    }
  }
  for(let j=0;j<24;j++){
    const x=160.384+r()*58.24,z=sandLine(x)+3.642+r()*4.557
    const w=.326+r()*.89,a=r()*.791-.283
    const radius=.018+r()*.06
    const y0=beachY(x,z)+radius*.68,y1=beachY(x+w,z+a)+radius*.54
    rod(p,[x,y0,z],[x+w,y1,z+a],radius,'#7b5b42',6)
    rod(p,[x+.26*w,y0+.26*(y1-y0),z+.26*a],[x+.51*w,(y0+y1)*.5+.061,z+.53*a-.137],.016,'#654c37',5)
  }
  const tread=paint(84,176,(c,w,h)=>{
    c.beginPath();c.ellipse(42,44,31,41,.11,0,tau);c.fillStyle='#9c7956';c.fill()
    c.beginPath();c.ellipse(49,105,21,65,.032,0,tau);c.fill()
    c.globalCompositeOperation='destination-out'
    for(let i=1;i<14;i++)rectangle(c,4,i*12,72,2,'#222')
  })
  // Keep each print tangent to the local slope as the shoreline bends.
  const up=new T.Vector3(0,1,0),normal=new T.Vector3(),tilt=new T.Quaternion()
  for(let i=0;i<56;i++){
    const u=214.344-.463*i-.291*Math.cos(i*.74),v=-9.017-.201*i+Math.sin(i*.234)*.691+(i%2?.095:-.12)
    const piece=panel(p,.124,.291,u,beachY(u,v)+.004,v,tread,0,-HALF)
    piece.rotation.z=1.172+.157*Math.sin(.198*i)
    normal.set(beachY(u-.05,v)-beachY(u+.05,v),.1,beachY(u,v-.05)-beachY(u,v+.05)).normalize()
    piece.quaternion.premultiply(tilt.setFromUnitVectors(up,normal))
  }
  for(const x of [158.293,221.742]){
    for(let i=0;i<38;i++){
      const z=-6.794-r()*7.246
      const u=x+(x<180?1:-1)*r()*1.926
      ctx.garden.stone(u,z,r()*.552+.195,.123+r()*.377,beachY(u,z)-.063)
    }
  }
  freeze(p);ctx.range(p,190,-12,55)
}
export function inlet(ctx){
  iwashima(ctx)
  beachcomb(ctx)
}

