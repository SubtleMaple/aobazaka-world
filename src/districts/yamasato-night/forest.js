import * as T from 'three'
import { paint, random } from './kit.js'
import { footwayEdge } from './road.js'

const V = (x,y,z) => new T.Vector3(x,y,z)
const radial = (p,a,r,h=0) => V(p.x+Math.cos(a)*r,p.y+h,p.z+Math.sin(a)*r)
const color = (hex,k=1) => new T.Color(hex).multiplyScalar(k)
const tau = Math.PI*2
const sat = x => Math.min(1,Math.max(0,x))
const edge = z => 7.55-.047*Math.max(0,z-1)**2

// The needle sprays and leaflets have separate cutout masks. The texture's
// lower edge attaches to the stem, while its upper edge grows towards the tip.
function sprayTexture(needles) {
  const rng = random(needles ? 912 : 3198)
  const ink = v => 'rgb('+v+','+v+','+v+')'
  return paint(256,256,c=>{
    function stroke(ax,ay,bx,by,w,l) {
      c.strokeStyle=ink(l)
      c.lineWidth=w
      c.beginPath()
      c.moveTo(ax,ay)
      c.lineTo(bx,by)
      c.stroke()
    }
    function leaf(x,y,a,l,w) {
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.fillStyle=ink(Math.floor(175+rng()*80))
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(w*.95,-l*.2,0,-l)
      c.quadraticCurveTo(-w*.92,-l*.32,0,0)
      c.fill()
      c.restore()
    }
    stroke(128,256,128,17,4,126)
    const n = needles? 21:10
    for(let i=0;i<n;i++) {
      for(const s of [-1,1]) {
        const t=(i+rng()*.84)/n
        const y=247-221*t
        const width=(98-78*t*t)*(.58+.46*rng())*Math.min(.5+t*4,1)
        const tx=128+s*width, ty=y-13-width*(.1+.52*rng())
        stroke(128,y,tx,ty,2.5,156)
        const count=Math.ceil(width/(needles?3:9))+2
        for(let j=0;j<count;j++) {
          const d=j/count
          const x=128+(tx-128)*d, by=y+(ty-y)*d
          const l=(needles? 13:23)*(.65+rng()*.86)*Math.min(1,1.3-t)
          if(needles) {
            const a=s*(.1+.86*rng()+(j%2)*.92)
            stroke(x,by,x+Math.sin(a)*l,by-Math.cos(a)*l,3+rng()*3,Math.floor(155+rng()*100))
            leaf(x,by,a+.22,l*1.24,3.5)
          } else {
            leaf(x,by,s*(j%2?1.4:.21)+.5*(rng()-.5),l,l*.63)
          }
        }
      }
    }
    leaf(128,26,.1,24,needles?7:14)
  })
}

// Three shared draw calls for the woodland, with per-face albedo and baked
// variation under the canopies. The outer branches cast cutout shadows.
class Batch {
  constructor(name,map=null) {
    this.name=name
    this.map=map
    this.pos=[]
    this.col=[]
    this.uv=[]
  }
  tri(a,b,c,tint,uvA,uvB,uvC) {
    this.pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    const {r,g,b:blue}=tint
    this.col.push(r,g,blue,r,g,blue,r,g,blue)
    if(this.map) this.uv.push(...uvA,...uvB,...uvC)
  }
  quad(a,b,c,d,tint,v0=0,v1=1) {
    this.tri(a,b,d,tint,[0,v0],[1,v0],[0,v1])
    this.tri(b,c,d,tint,[1,v0],[1,v1],[0,v1])
  }
  addTo(root) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(this.col,3))
    if(this.map) geom.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geom.computeVertexNormals()
    geom.computeBoundingSphere()
    const mat = new T.MeshStandardMaterial({
      side:T.DoubleSide, vertexColors:true, roughness:.96, metalness:0,
      map:this.map, alphaTest:this.map ? .32 : 0
    })
    const mesh = new T.Mesh(geom,mat)
    mesh.name=this.name
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
  }
}

function elevation(x,z) {
  const back = x<1
  const t = back ? sat((-z-7.6)/3.3) : sat((x-edge(z))/2.4)
  const r = back ? .35 : .43+.35*sat((3-z)/6)
  const shape = .74+.14*Math.sin(2.15*x+z)+.095*Math.cos(1.7*z-.7*x)+.046*Math.sin(4*x+3.55*z)
  return .012+r*t*shape
}

export function makeForest(root) {
  const rng=random(753904)
  const rnd=(a,b)=>a+rng()*(b-a)
  const pick=list=>list[Math.floor(rng()*list.length)]
  const hard=new Batch('林床 · 苔石と幹')
  const sprays=new Batch('杉 · 葉先',sprayTexture(true))
  const leaves=new Batch('雑木 · 葉群',sprayTexture(false))
  const ground = (x,z) => V(x,elevation(x,z),z)

  // [x,z,height above soil,spread,proportion of bare trunk]
  const cedars=[
    [9.42,-9.68,6.18,1.08,.12], [8.28,-8.13,7.45,1.12,.19],
    [9.79,-7.01,9.3,1.39,.14], [8.60,-5.62,7.97,1.20,.17],
    [9.83,-4.22,6.58,1.05,.24], [9.54,-2.02,8.19,1.38,.19],
    [8.5,-.46,5.65,.95,.21],
    [-9.24,-9.61,3.49,.92,.13], [-7.99,-8.96,4.35,1.03,.16],
    [-6.44,-9.83,3.07,.85,.14]
  ]
  const hardwoods=[
    [9.32,2.92,4.25,1.23], [8.74,7.22,2.75,1.21], [5.74,9.53,2.11,.93],
    [-2.75,-9.58,2.82,1.16]
  ]
  const trees=[...cedars,...hardwoods]
  function undergrowthShade(p) {
    let shade=1
    for(const [x,z,,r] of trees){
      const d=((x-p.x)**2+(z-p.z)**2)/(r*r)
      if(d<2) shade*=.41+.59*sat(d*.66)
    }
    return shade
  }

  // Both banks follow the cut edges of the miniature. The roadside edge
  // fades to a low uneven lip, with dark soil exposed on the vertical cut.
  function bank(back) {
    const cols=back?44:23, rows=back?16:88
    const at=(i,j)=>{
      const z=back?-11+3.4*j/rows:-11+22*j/rows
      // Follow the narrow end of the bend instead of burying the paving.
      const x=back?-11+(11+Math.min(.30,footwayEdge(z)))*i/cols:edge(z)+(11-edge(z))*i/cols
      return ground(x,z)
    }
    function cut(a,b) {
      hard.quad(a,b,V(b.x,0,b.z),V(a.x,0,a.z),color('#4a433c',rnd(.8,1.06)))
    }
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++) {
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1)
      const soil=sat(.42+.28*Math.cos(2*a.z+a.x)+.21*Math.sin(3*a.x)+rng()*.25)
      const tint=color('#6c5941').lerp(color('#48503a'),soil)
        .multiplyScalar(undergrowthShade(a)*rnd(.77,1.18))
      hard.tri(a,d,b,tint)
      hard.tri(d,c,b,tint.multiplyScalar(rnd(.86,1.13)))
      if(i===0) cut(a,d)
      if(i===cols-1) cut(b,c)
      if(j===0) cut(a,b)
      if(j===rows-1) cut(d,c)
    }
  }

  function timber(base,tip,r,s,n=5) {
    const axis=tip.clone().sub(base).normalize()
    const u=V(0,0,1).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const ring=(a,p,rad)=>p.clone().addScaledVector(u,Math.cos(a)*rad).addScaledVector(v,Math.sin(a)*rad)
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n
      hard.quad(ring(a,base,r),ring(b,base,r),ring(b,tip,s),ring(a,tip,s),color('#675143',rnd(.5,1.08)))
    }
  }

  function roots(p,r) {
    for(let i=0;i<6;i++){
      const a=i*tau/6+rng()*.4
      const foot=radial(p,a,r*rnd(2.3,3.2))
      foot.y=elevation(foot.x,foot.z)-.04
      timber(radial(p,a,r*.53,r*1.3),foot,r*.61,.012,4)
    }
  }

  // Overlapping whorls are made of curved sprays with a drooping mid-span
  // and rising tips. Narrow shaded volumes hold the interior of each crown.
  function cedar(x,z,h,r,bare) {
    const p=ground(x,z)
    const heading=tau*rng()
    const pivot=t=>radial(p,heading,Math.max(0,t)**1.72*h*.026,t*h)
    const radius=.023*h
    roots(p,radius)
    timber(pivot(-.02),pivot(.35),radius,radius*.61,8)
    timber(pivot(.35),pivot(.99),radius*.62,.009,7)
    const tiers=Math.floor(10+h*.91)
    const tint=color(pick(['#496958','#445d50','#4d6c58','#53665a']))
    for(let k=0;k<tiers;k++) {
      const t=k/tiers
      const y=bare+t*(1-bare)
      const wind=heading+2.4*k
      const w=r*(1-t)**.71*(.76+.36*sat(t*4))*rnd(.9,1.09)
      const n=8-Math.floor(3*t)
      const inner=pivot(y+.105*(1-y)+.03)
      const hollow=pivot(y-.08*(1-y))
      const bounce=.64+.44*t
      const ring=Array.from({length:n},(_,i)=>radial(pivot(y),wind+i*tau/n,w*rnd(.37,.67),rnd(-.28,.05)*w))
      for(let i=0;i<n;i++) {
        const a=wind+i*tau/n
        const b=ring[i],c=ring[(i+1)%n]
        hard.tri(inner,b,c,tint.clone().multiplyScalar(bounce*rnd(.41,.77)))
        hard.tri(hollow,c,b,tint.clone().multiplyScalar(bounce*.34))
        const len=w*rnd(.77,1.21)
        const dy=-(.40+rng()*.23)*(1-t)+.24*t
        const u=pivot(y+rnd(-.011,.013))
        const mid=radial(u,a,len*.52,len*dy*.77)
        const tip=radial(u,a+rnd(-.15,.15),len,len*dy)
        if(k<5) timber(u,mid,.032*(1-t),.012,3)
        const hue=tint.clone().multiplyScalar(rnd(.87,1.56)*bounce)
        for(const face of [0,1]) {
          const skew=face?rnd(.7,1.44):rnd(-.49,.17)
          const spread=w*(face ? .43 : .54)
          const wing=(center,side,f)=>radial(center,a+tau/4,side*Math.cos(skew)*f*spread,side*Math.sin(skew)*f*spread)
          const l=wing(mid,-1,1),rr=wing(mid,1,1)
          sprays.quad(wing(u,-1,.35),wing(u,1,.35),rr,l,hue,0,.52)
          sprays.quad(l,rr,wing(tip,1,.62),wing(tip,-1,.62),hue,.52,1)
        }
      }
    }
    for(let i=0;i<6;i++){
      const a=tau*i/6
      const foot=pivot(.935)
      const pt=radial(pivot(1.015),a,r*.093)
      const stripe=(p,s)=>radial(p,a+tau/4,s*r*.18)
      sprays.quad(stripe(foot,-1),stripe(foot,1),stripe(pt,1),stripe(pt,-1),tint)
    }
  }


  function tuft(p,a,r,h,tint) {
    const bend=rnd(.05,.6)
    const width=r*rnd(.48,.91)
    const top=radial(p,a,r,h)
    const wing=(center,s,f)=>radial(center,a+tau/4,s*width*f,s*width*bend*f)
    leaves.quad(wing(p,-1,.85),wing(p,1,.85),wing(top,1,1),wing(top,-1,1),tint)
  }
  function cluster(p,r,tint,n) {
    for(let i=0;i<n;i++) {
      const dir=tau*i/n+rng()*.66
      const base=radial(p,dir,rnd(-.19,.04)*r,rnd(-.21,.05)*r)
      const rise=rnd(-.26,.84)
      tuft(base,dir,r*rnd(.57,1.13),r*rise,tint.clone().multiplyScalar(rnd(.68,1.20)+rise*.21))
    }
    // Tiny folded leaves break up the silhouette and catch side lighting.
    for(let i=0;i<n*2;i++) {
      const dir=rng()*tau
      const base=radial(p,dir,r*rnd(.23,.86),r*rnd(-.24,.51))
      const mid=radial(base,dir,r*.113,r*.03)
      const end=radial(base,dir,r*.22,r*rnd(-.08,.15))
      const hue=tint.clone().multiplyScalar(rnd(.56,1.46))
      hard.tri(base,radial(mid,dir-tau/4,r*.072),end,hue)
      hard.tri(base,end,radial(mid,dir+tau/4,r*.061,-r*.034),hue)
    }
  }
  function hardwood(x,z,h,r) {
    const p=ground(x,z)
    const ang=rng()*tau
    const a=radial(p,ang,.068*h,.29*h)
    const b=radial(a,ang+1.8,.088*h,.29*h)
    const d=radial(b,ang+1.04,.058*h,.19*h)
    const t=h*.033
    const tint=color(pick(['#738655','#708051','#607943','#607455']))
    roots(p,t)
    timber(radial(p,0,0,-.08),a,t,t*.71,8)
    timber(a,b,t*.73,t*.51)
    timber(b,d,t*.52,t*.24)
    for(let i=0;i<10;i++) {
      const dir=ang+2.4*i
      const f=i/10
      const fork=f<.6?a.clone().lerp(b,f/.6):b.clone().lerp(d,(f-.6)/.4)
      const w=(1-.59*f)*r*rnd(.74,1.08)
      const knee=radial(fork,dir-rnd(-.5,.34),w*.45,h*rnd(.055,.17))
      const elbow=radial(knee,dir,w*.34,h*.086)
      timber(fork,knee,t*(.45-.2*f),t*.23)
      timber(knee,elbow,t*.25,t*.17)
      for(let j=0;j<4;j++) {
        const u=dir+(j-1.5)*.97
        const n=j===0?knee:elbow
        const tip=radial(n,u,w*rnd(.2,.46),h*rnd(.04,.148))
        timber(n,tip,.036,.008,4)
        cluster(tip,r*rnd(.26,.415),tint.clone().multiplyScalar(rnd(.66,1.13)+f*.21),11)
      }
    }
  }

  const rockGeo=new T.IcosahedronGeometry(1,0)
  function rock(p,r) {
    const source=rockGeo.attributes.position
    const a=tau*rng(),height=rnd(.45,.96)*r
    function warp(i) {
      const x=source.getX(i),y=source.getY(i),z=source.getZ(i)
      return V(p.x+r*(x*Math.cos(a)-.74*z*Math.sin(a)),p.y+height*(y+.19*x*z),
               p.z+r*(x*Math.sin(a)+.74*z*Math.cos(a)))
    }
    const moss=rng()>.38
    for(let i=0;i<source.count;i+=3){
      const a=warp(i),b=warp(i+1),c=warp(i+2)
      const top=(a.y+b.y+c.y)/3>p.y+.19*height
      const tint=top&&moss?'#5d643e':'#65605a'
      hard.tri(a,b,c,color(tint,rnd(.68,1.12)*(top?1:.57)))
    }
  }
  function grass(p,h,shade) {
    for(let k=0;k<7;k++){
      const a=tau*rng()
      const base=radial(p,a,h*rnd(.03,.25),-.022)
      const f=rnd(.44,1.22)*h
      const mid=radial(base,a,h*.24,f*.72)
      const end=radial(base,a+(.5-rng())*.6,h*rnd(.34,.83),f)
      const side=a+tau*.25
      const tint=color(pick(['#8e864b','#73804c','#617442','#52683b']),shade*rnd(.7,1.17))
      const w=h*rnd(.05,.092)
      hard.tri(base,radial(base,side,w),mid,tint)
      hard.tri(mid,radial(base,side,w),radial(mid,side,w*.72),tint)
      hard.tri(mid,radial(mid,side,w*.72),end,tint)
    }
  }
  function scatter(back,n) {
    for(let i=0;i<n;i++) {
      const z=back?rnd(-10.72,-7.93):rnd(-10.72,10.72)
      const x=back?rnd(-10.72,-.07):edge(z)+.14+(10.7-edge(z))*rng()**1.5
      if(Math.hypot(x-7.8,z+3.3)<.49) continue
      const p=ground(x,z)
      const shade=undergrowthShade(p)
      const room=Math.min(10.99-Math.abs(x),10.99-Math.abs(z),back?-7.6-z:x-edge(z))
      const choice=rng()
      if(choice<.09 && room>.21) {
        rock(p,Math.min(room,rnd(.08,.48)))
      } else if(choice<.13 && room>.31 && shade>.53) {
        const hue=color(pick(['#596440','#526433','#6f7349','#455e4d']),shade)
        const w=Math.min(room*.71,rnd(.31,.76))
        cluster(radial(p,0,0,w*.15),w,hue,14)
        cluster(radial(p,0,0,w*.45),w*.71,hue,10)
      } else if(choice<.69) {
        const factor=.5+.46*Math.cos(x*3.5-z)+.34*Math.sin(z*2+x*2)
        grass(p,Math.min(room*.86,rnd(.08,.20)+Math.max(0,factor)*.15),shade)
      } else {
        for(let j=0;j<4;j++){
          const a=rng()*tau
          const m=radial(p,a,rng()*.09)
          m.y=elevation(m.x,m.z)+.013
          const s=rnd(.018,.043)
          const tint=color(pick(['#9b704c','#7a6037','#ad9060']),shade*rnd(.59,1.22))
          hard.tri(radial(m,a,s*1.4),radial(m,a+2,s),radial(m,a-2,s,.022),tint)
        }
      }
    }
  }
  bank(false)
  bank(true)
  for(const args of cedars) cedar(...args)
  for(const args of hardwoods) hardwood(...args)
  scatter(false,1480)
  scatter(true,490)
  rockGeo.dispose()

  const woodland=new T.Group()
  woodland.name='峠の森'
  for(const part of [hard,sprays,leaves])part.addTo(woodland)
  root.add(woodland)
  return woodland
}

