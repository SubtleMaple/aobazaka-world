import * as THREE from 'three'
import {group,box,cyl,rod,mesh,panel,paint,metal,lamp,M} from './kit.js'

// All dimensions in metres. Both flights share a stringer profile and a landing.
const bottom = 1.14, top = 5.27, mid = (top + bottom) / 2
const rise = (top-bottom) / 24
const west = -1.91, east = 1.83, run = (east-west) / 11
const apron = -4.24, cut = 3.66
const north = -6.18, south = -1.76, near = -3.906, far = -4.034
const frontWidth = south-near, rearWidth = far-north

// A rectangular beam with an upright transverse axis, including for sloped runs.
function beam(p,a,b,h,d,mat) {
  const [dx,dy,dz] = b.map((val,k)=>val-a[k])
  const bar = box(p,Math.hypot(dx,dy,dz),h,d,
    a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,mat)
  bar.rotation.order = 'YXZ'
  bar.rotation.y = Math.atan2(-dz,dx)
  bar.rotation.z = Math.atan2(dy,Math.hypot(dx,dz))
  return bar
}

function makeMaterials() {
  const paintBlack = metal('#27292a',.52,.62)
  const nosing = metal('#868783',.5,.65)
  const marking = new THREE.MeshStandardMaterial({color:'#d1a64c',roughness:.78})
  const grit = paint(192,640,(ctx,w,h)=>{
    const img = ctx.createImageData(w,h)
    let seed = 9347
    for(let j=0; j<h; j++) for(let i=0; i<w; i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      const grain=((seed>>>24)-128)*.19
      // Darker intersections at the riser and along the steel cheeks.
      const v = 132 + grain - Math.max(0,19-j,h-j<20 ? 20-h+j : 0)*1.1
        - Math.max(0,25-i)*.89
      const ix=(i+j*w)*4
      img.data[ix]=v+2
      img.data[ix+1]=v+1
      img.data[ix+2]=v-2
      img.data[ix+3]=255
    }
    ctx.putImageData(img,0,0)
  })
  const treads = new THREE.MeshStandardMaterial({map:grit,roughness:.93})
  return {paintBlack,nosing,marking,treads}
}

// The guard has a flat steel top runner, a lower runner, welded narrow pickets
// and a separate tubular handrail supported by black square newels.
function guard(p,a,b,spans,mat) {
  const lerp=(t,k)=>a[k]+(b[k]-a[k])*t
  const at=(t,y)=>[lerp(t,0),lerp(t,1)+y,lerp(t,2)]
  const picks=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/spans/.127)
  for(const h of [.157,.939])beam(p,at(0,h),at(1,h),.037,.04,mat.paintBlack)
  rod(p,at(0,1.026),at(1,1.026),.0235,M.steel,12)
  for(let i=0;i<=picks*spans;i++){
    const t=i/(picks*spans)
    if(i%picks===0){
      box(p,.056,1.043,.056,...at(t,.501),M.black)
      box(p,.085,.027,.085,...at(t,.027),mat.paintBlack)
      box(p,.074,.055,.074,...at(t,.062),mat.paintBlack)
      box(p,.063,.029,.063,...at(t,.997),mat.nosing)
    } else {
      box(p,.016,.78,.016,...at(t,.547),mat.paintBlack)
    }
  }
}

function flight(p,z0,width,datum,dir,mat) {
  const x0 = dir<0 ? east : west
  const x=k=>x0+dir*k*run
  const y=k=>datum+rise*(k+1)
  const z=z0+width*.5
  // Monolithic saw-tooth slab with a continuous sloping soffit.
  const profile=new THREE.Shape()
  profile.moveTo(x(0),datum)
  for(let k=0;k<11;k++){
    profile.lineTo(x(k),y(k))
    profile.lineTo(x(k+1),y(k))
  }
  profile.lineTo(x(11),y(11))
  profile.lineTo(x(11),y(11)-.334)
  const start=dir<0 ? (.334-rise)/rise : 0
  profile.lineTo(x(start),y(start)-.334)
  profile.closePath()
  const slab=new THREE.ExtrudeGeometry(profile,{depth:width-.074,bevelEnabled:false})
  mesh(p,slab,0,0,z0+.037,M.floor)

  for(let k=0;k<=11;k++){
    const level=y(k), lip=x(k), clear=width-.146
    if(k<11) {
      const tread=box(p,run-.008,.025,clear,x(k+.5),level+.009,z,mat.treads)
      if(dir>0)tread.rotation.y=Math.PI
    }
    // Replaceable cast nosings and inset anti-slip grooves.
    const strip=(dx,w,h,depth,col)=>box(p,w,h,clear+.003,lip+dir*dx,level+depth,z,col)
    strip(.045,.105,.026,.013,mat.nosing)
    strip(-.004,.017,.037,-.005,mat.nosing)
    strip(.019,.039,.003,.027,mat.marking)
    for(const off of [.051,.069,.087]) strip(off,.009,.003,.027,M.rubber)
    if(k===0||k===11)strip(-.014,.004,.027,-.005,mat.marking)
  }

  for(const side of [-1,1]) {
    const face=z+side*(width/2-.041)
    const edge=(k,h)=>[x(k),y(k)+h,face]
    beam(p,edge(start,-.144),edge(11,-.144),.291,.053,mat.paintBlack)
    beam(p,edge(0,.008),edge(11,.008),.029,.103,M.black)
    beam(p,edge(start,-.289),edge(11,-.289),.027,.091,M.black)
    if(dir<0){
      // The steel toe extends beyond the concrete face of the bottom riser.
      box(p,run+.008,.159,.052,x(.5),bottom+.08,face,mat.paintBlack)
      box(p,.401,.026,.124,x(.47),bottom+.014,face,M.black)
    }
    for(let k=1;k<=10;k++){
      for(const offset of [-.054,-.219]){
        const head=cyl(p,.0165,.012,x(k),y(k)+offset,face+side*.031,mat.nosing,6)
        head.rotation.x=Math.PI/2
      }
    }
    guard(p,edge(0,.021),edge(11,.021),3,mat)
    if(dir<0) {
      const handY=y(0)+1.047
      // A short returning handrail projects beyond the bottom riser.
      const pts=[[east,handY,face],[east+.253,handY,face],
        [east+.293,handY-.036,face],[east+.293,handY-.17,face],
        [east+.256,handY-.208,face],[east,handY-.208,face]]
      for(let i=0;i<pts.length-1;i++)rod(p,pts[i],pts[i+1],.022,M.steel,12)
    }
  }
}

function landing(p,x0,x1,z0,z1,y,mat) {
  const cx=(x0+x1)*.5,cz=(z0+z1)*.5, w=x1-x0,d=z1-z0
  box(p,w,.224,d,cx,y-.112,cz,M.floor,.009)
  for(const sz of [-1,1]){
    const z=cz+sz*(d/2-.043)
    // Step the channel and its top and bottom flanges at each exposed end.
    box(p,w+.012,.275,.053,cx,y-.128,z,mat.paintBlack)
    for(const sy of [0,-.253])box(p,w+.02,.026,.1,cx,y+sy,z,M.black)
    for(let j=0;j<3;j++){
      const x=x0+.106+(w-.212)*j/2
      box(p,.125,.221,.014,x,y-.126,z+.032*sz,mat.paintBlack)
      for(const sy of [-.066,-.193]){
        cyl(p,.017,.027,x,y+sy,z+.042*sz,mat.nosing,6).rotation.x=Math.PI/2
      }
    }
  }
  for(const end of [-1,1]){
    const x=cx+end*(w/2-.208)
    box(p,.186,.221,d-.093,x,y-.287,cz,M.black)
    box(p,.235,.029,d-.081,x,y-.408,cz,mat.paintBlack)
    for(const sz of [-1,1]){
      const z=cz+sz*(d/2-.21)
      const colH=y-bottom-.42, cy=bottom+colH/2
      box(p,.135,colH,.036,x,cy,z,mat.paintBlack)
      for(const s of [-1,1])box(p,.024,colH,.168,x+s*.075,cy,z,mat.paintBlack)
      for(const level of [bottom+.025,y-.446]) {
        box(p,.277,.05,.26,x,level,z,M.black)
        for(const dx of [-.107,.107])for(const dz of [-.096,.096]){
          cyl(p,.017,.086,x+dx,level,z+dz,mat.nosing,6)
        }
      }
      beam(p,[x,y-.94,z],[x,y-.398,z-sz*.49],.084,.102,mat.paintBlack)
      beam(p,[x,y-.94,z],[x-end*.493,y-.257,z],.091,.099,mat.paintBlack)
    }
  }
  // Flush mounted strip under each landing.
  box(p,.139,.063,d*.694,cx,y-.255,cz,mat.nosing)
  box(p,.1,.022,d*.68,cx,y-.292,cz,lamp('#fff2d7',1.6))
}

function wayfinding(p) {
  const map=paint(1024,248,(c,w,h)=>{
    c.fillStyle='#0c0e0f';c.fillRect(0,0,w,h)
    c.fillStyle='#ededec';c.fillRect(0,26,w,5)
    c.strokeStyle='#f7f6f1'; c.lineWidth=21
    c.beginPath(); c.moveTo(113,207); c.lineTo(113,80)
    c.moveTo(53,141); c.lineTo(113,80); c.lineTo(173,141); c.stroke()
    c.textAlign='center'; c.textBaseline='middle'
    c.font='bold 121px Arial, sans-serif'
    c.fillStyle='#ffce32';c.fillRect(216,51,210,164)
    c.fillStyle='#15181a';c.fillText('A1',321,141)
    c.fillStyle='#fff';c.fillText('出口',677,140)
    c.font='bold 55px Arial';c.fillText('Exit',897,140)
  })
  const x=(apron+west)/2, y=mid+.653
  box(p,2.039,.517,.086,x,y,south+.023,M.black,.009)
  panel(p,2.003,.478,x,y,south+.068,map,0,0,.15)
}

export function makeStairs(parent) {
  const g=group(parent)
  g.name='Union Square · transfer stairs'
  const mat=makeMaterials()
  landing(g,apron,west,north,south,mid,mat)
  landing(g,east,cut,north,far,top,mat)
  flight(g,near,frontWidth,bottom,-1,mat)
  flight(g,north,rearWidth,mid,1,mat)

  const upperY=top+.021, landingY=mid+.021
  for(const z of [north+.041,far-.041])guard(g,[east,upperY,z],[cut,upperY,z],2,mat)
  for(const z of [north+.041,south-.041])guard(g,[apron+.041,landingY,z],[west,landingY,z],2,mat)
  guard(g,[apron+.041,landingY,north+.041],[apron+.041,landingY,south-.041],4,mat)

  // Join the two rails at the turn with a rising return.
  for(const [a,b] of [[north+.041,north+.041],[near+.041,far-.041]]){
    const rail=mid+1.047
    rod(g,[west,rail,a],[west,rail+rise,b],.024,M.steel,12)
  }
  wayfinding(g)
  return g
}
