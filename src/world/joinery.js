import * as T from 'three'
import {paint,box,cyl,rod,mesh,group,random,surface,metal,HALF} from '../kit.js'

// Timber, copper and ceramic details shared by the torii, the tea pavilion
// and the old merchant street. Units are metres, the entrance faces +Z.
const stains=new Map()
export function wood(tint='#b16c43',vertical=false){
  const key=tint+vertical
  if(stains.has(key))return stains.get(key)
  const grain=paint(512,512,(c,w,h)=>{
    const r=random(5503)
    c.fillStyle='#f2eee6';c.fillRect(0,0,w,h)
    if(vertical){c.translate(512,0);c.rotate(HALF)}
    for(let i=0;i<770;i++){
      const y=r()*h,x=r()*w,u=r()*181
      c.lineWidth=.65+r()*1.9
      c.strokeStyle=r()>.56?'#42220d17':'#fff2cd42'
      for(const t of [0,-w]){
        c.beginPath();c.moveTo(t+x,y)
        c.bezierCurveTo(t+x+u*.21,y-1.61,t+x+u*.52,y+1.91,t+x+u,y);c.stroke()
      }
    }
    for(let i=0;i<9;i++){
      const x=r()*411+47,y=r()*488+12
      for(let j=0;j<4;j++){
        c.strokeStyle='#54301c2a';c.lineWidth=1
        c.beginPath();c.ellipse(x,y,2+j*5,1+j*.911,.01,0,6.29);c.stroke()
      }
    }
  })
  const m=surface('杉板',tint,.65,.04,grain,vertical?[.94,1.71]:[1.71,.94])
  stains.set(key,m)
  return m
}
export const brass=metal('#edb959',.32,.58)
export const oldGold=metal('#c5984c',.44,.49)
export const ink='#252829'
export const red='#c94123'
const roofMats=new Map()
function sheet(color){
  if(color?.isMaterial)return color
  if(!roofMats.has(color))roofMats.set(color,new T.MeshStandardMaterial({side:T.DoubleSide,color,roughness:.64,metalness:.21}))
  return roofMats.get(color)
}
export function quilt(p,divX,divY,sample,color){
  const xyz=[],uv=[],idx=[]
  for(let j=0;j<=divY;j++)for(let i=0;i<=divX;i++){
    const u=i/divX,v=j/divY
    xyz.push(...sample(u,v))
    uv.push(u,v)
    if(i&&j){
      const k=(divX+1)*j+i
      idx.push(k-divX-2,k-divX-1,k,k,k-1,k-divX-2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return mesh(p,geo,0,0,0,sheet(color))
}
export function beam(p,a,b,width,height,m,bevel=0){
  const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
  const center=new T.Vector3(...a).addScaledVector(delta,.5)
  const obj=box(p,width,height,delta.length()+.004,...center,m,bevel)
  obj.rotation.set(-Math.atan2(delta.y,Math.hypot(delta.x,delta.z)),Math.atan2(delta.x,delta.z),0,'YXZ')
  return obj
}
// Smooth bell-shaped hip, with a rising corner hip and a nearly horizontal
// ridge. Both the roof skin and the end-grain of the rafters are geometry.
export function hipRoof(p,options={}){
  const {
    at=[0,0,0],width=6,depth=4,rise=1.54,lift=.38,hip=.85,
    skin='#394d50',cap='#3b5253',rim='#282628',under='#743828',
    trim='#e8cb8f',ornament=true,detail=1
  }=options
  const g=group(p,...at),a=width*.5,b=depth*.5,c=a-b*hip
  const scale=detail===2?1.1:detail?.89:.68
  const step=detail===2?.329:detail?.409:.62
  const high=(u,t)=>rise*(.68*t+.32*t*t)+lift*(1.-.665*t)*Math.pow(Math.abs(u),3.52)
  const bump=(v,t)=>rise*(.68*t+.32*t*t)+lift*(1.-.665*t)*Math.pow(Math.abs(v),2.81)
  const side=(s,lat)=>(u,t,dy=0)=>{
    const k=u*2-1
    if(!lat)return [k*(a-b*t*hip),high(k,t)+dy,s*b*(1-t)]
    // The entire last row meets one ridge tip. Interpolate the distance
    // from centre so that the centre rafter (k=0) rises to that tip too.
    return [s*(a-b*t*hip),bump(Math.abs(k)*(1-t)+t,t)+dy,k*b*(1-t)]
  }
  function edge(sample,count,t,m,w,h,offset){
    for(let j=0;j<count;j++)beam(g,sample(j/count,t,offset),sample((j+1)/count,t,offset),w,h,m)
  }
  for(const s of [-1,1]){
    for(const lat of (hip>0?[false,true]:[false])){
      const sample=side(s,lat),span=lat?depth:width
      const count=Math.ceil(span/step)
      const cols=detail?18:10,rows=detail?7:4
      quilt(g,cols,rows,sample,skin)
      quilt(g,cols,rows,(u,t)=>sample(u,t,-.182*scale),under)
      edge(sample,cols,0,rim,.145*scale,.23*scale,-.093*scale)
      edge(sample,cols,0,trim,.154*scale,.028*scale,-.054*scale)
      edge(sample,cols,.029,cap,.192*scale,.057*scale,.01*scale)
      if(detail)edge(sample,cols,.152,under,.096*scale,.081*scale,-.251*scale)
      for(let j=1;j<count;j++){
        const u=j/count
        for(let k=0;k<rows;k++){
          const t=k/rows
          if(lat&&t>.52&&j%2===0)break
          const v0=sample(u,t,.022*scale),v1=sample(u,t+1/rows,.022*scale)
          beam(g,v0,v1,.042*scale,.048*scale,cap)
        }
        if(detail){
          const a=sample(u,.026,-.225*scale),b=sample(u,.34,-.228*scale)
          beam(g,a,b,.075*scale,.087*scale,under)
          box(g,lat?.068:.073,.083,lat?.073:.068,...a,trim)
        }
      }
      if(detail===2){
        for(let j=1;j<rows+2;j++){
          const t=j/(rows+2)
          if(!lat||t<.73)edge(sample,10,t,cap,.025,.018,.005)
        }
      }
    }
    for(const u of [0,1]){
      const sample=side(s,false)
      for(let j=0;j<10;j++)rod(g,sample(u,j/10,.049*scale),sample(u,(j+1)/10,.049*scale),.087*scale,cap,8)
      const [x,y,z]=sample(u,0,.039)
      if(ornament){
        cyl(g,.076*scale,.144*scale,x,y+.05*scale,z,oldGold,9)
        const ball=mesh(g,new T.SphereGeometry(.087*scale,8,6),x,y+.109*scale,z,brass)
        ball.scale.y=1.15
      }
    }
  }
  const ridge=t=>[(2*t-1)*(c+.22),high(t*2-1,1),0]
  for(let j=0;j<12;j++){
    const a=ridge(j/12),b=ridge((j+1)/12)
    beam(g,a,b,.34*scale,.332*scale,rim)
    a[1]+=.148*scale;b[1]+=.148*scale
    rod(g,a,b,.134*scale,cap,9)
  }
  if(ornament){
    for(const s of [-1,1]){
      const y=high(1,1)
      box(g,.148*scale,.53*scale,.386*scale,s*(c+.17),y+.117*scale,0,cap)
      for(const z of [-.126,.126]){
        cyl(g,.059*scale,.12*scale,s*(c+.187),y+.28*scale,z,brass,10).rotation.z=HALF
      }
    }
  }
  return g
}
export function norenPattern(label,base='#8f2821',print='#ffedc9',logo=''){
  return paint(768,512,(c,w,h)=>{
    const r=random(695)
    c.fillStyle=base;c.fillRect(0,0,w,h)
    for(let i=0;i<500;i++){
      c.fillStyle=r()<.5?'#160e160e':'#ffdac00e';c.fillRect(w*r(),0,1.71,h)
    }
    c.fillStyle=print;c.font='900 214px "Yu Mincho","MS Mincho","SimSun",serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(label,w/2,h*.58,671)
    c.strokeStyle=print;c.lineWidth=5;c.beginPath();c.moveTo(31,446);c.lineTo(w-31,446);c.stroke()
    if(logo){
      c.font='bold 53px serif';c.fillText(logo,w/2,98,641)
    }
  })
}

