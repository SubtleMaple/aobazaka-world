import * as THREE from 'three'
import { group, cyl, solid, random } from './kit.js'

// Normalised to total height, from the foot of the pot to the top of its foliage.
const vessels = {
  rose: [.35, .28], hydrangea: [.38, .295], sunflower: [.25, .295],
  daisy: [.34, .29], fern: [.40, .31], monstera: [.33, .29],
  succulent: [.68, .465], cactus: [.49, .38], vine: [.62, .415]
}
const pottery = [
  ['#bc6944','#df8655','#854d38'], ['#eeead8','#fff3d5','#ad8973'],
  ['#d88b5e','#edaa73','#a15e45'], ['#7eaba2','#adcab9','#526e68'],
  ['#eee0b9','#f4eddb','#709287'], ['#ba6440','#d47a57','#874c3f'],
  ['#cb8460','#f29e70','#9f5c4e'], ['#b6c7bf','#dae0d4','#788993']
]
const leafGreens = [
  ['#235342','#286541','#468143','#76a04b','#9db74b'],
  ['#235044','#336947','#608c4d','#79a058','#a7bd64'],
  ['#1e5142','#316443','#4a8544','#68a250','#9cc456'],
  ['#204f46','#2f7256','#4d8d5a','#71a064','#9eb65b']
]
const TAU = 2 * Math.PI
const golden = 2.39996323
const sin = Math.sin, cos = Math.cos
const v = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z)
const up = v(0,1,0)
const polar = (a,r,y=0) => v(r*sin(a),y,r*cos(a))
const add = (p,u,s=1) => p.clone().addScaledVector(u,s)
const lerp = (p,q,f) => p.clone().lerp(q,f)
const choose = (items,rng) => items[Math.floor(rng()*items.length)]
const colors = new Map()
const botanical = new THREE.MeshLambertMaterial({
  vertexColors: true, side: THREE.DoubleSide, flatShading: true
})
function colorOf(key) {
  if (!colors.has(key)) colors.set(key,new THREE.Color(key))
  return colors.get(key)
}

// A local drawing buffer keeps each plant in one mesh independent of flower count.
// Two transverse axes orient leaves, florets and branches around their own stems.
function axes(n) {
  const x = (Math.abs(n.y)>.96 ? v(0,0,1) : v(0,1,0)).cross(n).normalize()
  return [x,n.clone().cross(x).normalize()]
}
function radial(x,y,a) {
  return x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a))
}
class Foliage {
  constructor(seed) {
    this.rnd = random((Math.imul(seed, 0x45d9f3b) ^ 0xa1d583) >>> 0)
    this.greens = choose(leafGreens,this.rnd)
    this.positions = []
    this.colors = []
  }
  tri(a,b,c,color) {
    const {r,g,b:blue} = colorOf(color)
    this.positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    this.colors.push(r,g,blue,r,g,blue,r,g,blue)
  }
  quad(a,b,c,d,color) {
    this.tri(a,b,d,color)
    this.tri(d,b,c,color)
  }
  // A tapered branch, open at its ends where other forms overlap.
  stem(a,b,r,R,col,sides=5) {
    const n = b.clone().sub(a).normalize()
    const [x,y] = axes(n)
    let prev = add(a,x,r), top = add(b,x,R)
    for (let i=1;i<=sides;i++) {
      const d = radial(x,y,i*TAU/sides)
      const base = add(a,d,r), end = add(b,d,R)
      this.quad(prev,base,end,top,Array.isArray(col) ? col[i%col.length] : col)
      prev = base; top = end
    }
  }
  ellipsoid(p,n,r,h,col,sides=8,stacks=4,irregular=0) {
    const [x,y] = axes(n)
    let last = [add(p,n,-h)]
    for (let j=1;j<=stacks;j++) {
      const a = (j/stacks-.5)*Math.PI
      const ring = []
      const center = add(p,n,h*sin(a))
      for (let i=0;i<sides;i++) {
        const d = radial(x,y,(i+.37*(j%2))*TAU/sides)
        ring.push(add(center,d,r*cos(a)*(1+irregular*(this.rnd()-.5))))
      }
      for (let i=0;i<sides;i++) {
        const k=(i+1)%sides
        const c = Array.isArray(col) ? choose(col,this.rnd) : col
        if (j===1) this.tri(last[0],ring[k],ring[i],c)
        else if (j===stacks) this.tri(last[i],last[k],center,c)
        else this.quad(last[i],last[k],ring[k],ring[i],c)
      }
      last = ring
    }
  }
  // A creased, pointed blade. Its folded halves carry different ink washes.
  leaf(base,tip,w,c1,c2=c1,arch=.35,tilt=0) {
    const u = tip.clone().sub(base).normalize()
    const [x,z] = axes(u)
    const side = radial(x,z,tilt)
    const normal = u.clone().cross(side)
    if (normal.y<0) normal.negate()
    const spine = add(lerp(base,tip,.46),normal,arch*w)
    const rib = add(spine,normal,-.26*w)
    for (const sign of [-1,1]) {
      const a = add(rib,side,sign*w)
      const b = add(lerp(rib,tip,.5),side,sign*w*.72)
      this.tri(base,a,spine,sign<0?c1:c2)
      this.tri(spine,a,b,sign<0?c1:c2)
      this.tri(spine,b,tip,sign<0?c1:c2)
    }
  }
  finish(owner) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3))
    g.computeVertexNormals()
    solid(owner,g,0,0,0,botanical,false)
  }
}

function vessel(p,B,kind,detail) {
  const [diameter,h] = vessels[kind]
  const r = diameter*.5, n = detail ? 16 : 12
  const [body,lip,base] = choose(pottery,B.rnd)
  const foot = r*(.63+.16*B.rnd())
  const bevel = kind==='vine'?.47:foot/r
  cyl(p,r*bevel,h*.08,0,h*.04,0,base,n,false)
  solid(p,new THREE.CylinderGeometry(r*.94,r*bevel,h*.81,n),0,h*.46,0,body,false)
  cyl(p,r*.949,h*.064,0,h*.805,0,base,n,false)
  cyl(p,r,h*.155,0,h*.9225,0,lip,n,true)
  cyl(p,r*.88,h*.025,0,h*1.003,0,'#54352b',n,false)
  if (detail && B.rnd()<.4) {
    const radius = (f) => r*(bevel+(.94-bevel)*(f-.055)/.81+.006)
    for (const f of [.3,.4]) {
      const g = new THREE.CylinderGeometry(radius(f+.019),radius(f-.019),.038*h,n,1,true)
      solid(p,g,0,h*f,0,lip,false)
    }
  }
  if (detail) for (let i=0;i<9;i++) {
    const a = i*golden
    B.ellipsoid(polar(a,r*(.4+B.rnd()*.35),h*1.016),up,r*(.04+.045*B.rnd()),r*.034,
      choose(['#896346','#bb9871','#a06e4e'],B.rnd),5,2)
  }
  return h
}

// Ray florets are all built around the same inclined flower disk. A few tilted
// heads break up the silhouette and leave the backs of the flower heads legible.
function composite(B,p,n,r,sun,detail) {
  const [x,y] = axes(n)
  const disk = sun ? .48 : .31
  const N = sun ? 17 : 10
  const palette = sun ? ['#f5a526','#ffc535','#ffd953','#ffe078'] : ['#ffd9bf','#fff1db','#fffbe5','#fff5d1']
  B.ellipsoid(add(p,n,-r*.12),n,r*disk*1.12,r*.19,'#5e823f',N,3)
  for (let i=0;i<N;i++) {
    const a = (i+B.rnd()*.2)*TAU/N
    const d = radial(x,y,a)
    const side = radial(x,y,a+Math.PI/2)
    const q = add(p,d,r*disk*.65)
    const t = add(add(p,d,r*(.93+.16*B.rnd())),n,r*(B.rnd()*.25-.04))
    const m = add(lerp(q,t,.61),n,r*(i%2?.095:.04))
    const w = r*(sun?.153:.205)
    const L = add(m,side,-w), R = add(m,side,w)
    const k = add(m,n,r*.06)
    const c = choose(palette.slice(1),B.rnd)
    B.tri(q,L,k,palette[0]); B.tri(q,k,R,palette[1])
    B.tri(L,t,k,c); B.tri(k,t,R,palette[2])
  }
  B.ellipsoid(add(p,n,r*.048),n,r*disk,r*.19,sun?'#6f3c27':'#ffb327',sun?14:8,3)
  if (sun) {
    B.ellipsoid(add(p,n,r*.118),n,r*.375,r*.148,'#442c23',12,3)
    const seeds = detail ? 26 : 12
    for (let i=0;i<seeds;i++) {
      const a = i*golden
      const d = radial(x,y,a)
      const w = radial(x,y,a+Math.PI/2)
      const u = .95*Math.sqrt(i/seeds)
      const t = add(add(p,n,r*(.112+.148*Math.sqrt(1-u*u))),d,r*u*.4)
      B.tri(add(t,w,r*.045),add(t,w,-r*.045),add(t,d,r*.087),i%2?'#b67727':'#e8a63f')
    }
  }
}

function rose(B,p,n,r,palette) {
  const [x,y] = axes(n)
  B.ellipsoid(add(p,n,-r*.27),n,r*.71,r*.44,palette[0],9,3)
  for (let j=0;j<3;j++) {
    const count = 7-2*j
    for(let i=0;i<count;i++) {
      const a = i*TAU/count+j*.54
      const d = radial(x,y,a)
      const side = radial(x,y,a+Math.PI/2)
      const w = r*(.52-j*.107), height = r*(.35+j*.16+.12*B.rnd())
      const start = add(p,n,-r*.52)
      const center = add(add(p,d,r*(.78-.29*j)),n,height*.52)
      const mid = add(add(center,n,height*.5),d,r*(.22-j*.074))
      const L = add(center,side,-w), R = add(center,side,w)
      const topL = add(add(mid,side,-w*.64),n,-r*.1)
      const topR = add(add(mid,side,w*.65),n,-r*.075)
      const c = palette[3-j]
      B.tri(start,L,R,palette[1])
      B.tri(L,topL,R,c)
      B.tri(topL,mid,R,c)
      B.tri(mid,topR,R,palette[2])
    }
  }
  B.ellipsoid(add(p,n,r*.42),n,r*.22,r*.29,palette[1],7,3)
}

function hydrangea(B,p,n,r,palette,detail) {
  const [x,y] = axes(n)
  B.ellipsoid(p,n,r*.91,r*.825,palette.slice(0,2),9,5,.19)
  const N = detail?29:20
  for(let i=0;i<N;i++) {
    // Fibonacci distribution of the four-petalled florets on each mophead.
    const t=1-1.55*(i+.5)/N
    const d=add(radial(x,y,i*golden).multiplyScalar(Math.sqrt(1-t*t)),n,t)
    const q=add(p,d,.884*r)
    const [a,b]=axes(d)
    const size=(.28+B.rnd()*.13)*r*(detail?1:1.19)
    const color=palette[Math.floor(B.rnd()*2.5+(t>.01?1:0))]
    for(let j=0;j<4;j++) {
      const angle=j*Math.PI*.5+i
      const f=radial(a,b,angle), s=radial(a,b,angle+Math.PI/2)
      const tip = add(add(q,f,size),d,size*.36)
      const m=lerp(q,tip,.6)
      B.quad(q,add(m,s,-size*.47),tip,add(m,s,size*.47),color)
    }
    const dot=add(q,d,size*.145)
    B.tri(add(dot,a,size*.19),add(dot,a,-size*.19),add(dot,b,size*.19),'#ffedbb')
  }
}

const roses = [
  ['#9f3756','#d44763','#f57c8c','#ffb3b7'],
  ['#ad4d6d','#e05781','#f68ead','#ffc2c6'],
  ['#b54346','#dd5656','#f18372','#ffba94']
]
const hydrangeas = [
  ['#665594','#8170c6','#ab9be8','#d7c6f2'],
  ['#535ca2','#7185d5','#9baff0','#c7dcfb'],
  ['#915689','#c075af','#e798cc','#fac6e6'],
  ['#3d67a4','#5b91cb','#8cc8eb','#c3e3f1']
]
function bouquet(B,h,kind,detail) {
  const rng = B.rnd, greens = B.greens
  const sun = kind==='sunflower', hyd = kind==='hydrangea'
  const isRose = kind==='rose'
  const palette = choose(isRose?roses:hydrangeas,rng)
  const faces = sun ? (detail?3:2) : hyd ? 4 : isRose ? (detail?7:5) : (detail?9:6)
  const offset = rng()*TAU
  const spread = sun?.17:hyd?.25:isRose?.275:.26
  // Basal foliage spills over the pot edge and closes gaps between long stems.
  for (let i=0;i<10;i++) {
    const a=i*golden+offset, len=spread*(.72+.39*rng())
    B.leaf(polar(a,.044,h),polar(a,len,h+.045+.158*rng()),len*.33,
      greens[i%3],greens[1+i%3],.63,rng()-.5)
  }
  const w = sun?.11:hyd?.152:isRose?.086:.069
  for (let i=0;i<faces;i++) {
    const a = offset+i*golden
    const r = w*(.84+.19*rng())
    const distance = i===0 ? .04 : spread*(.64+.37*rng())
    const top = (i===0 ? 1 : .72+.17*rng())-r*(hyd?.97:isRose?.89:.94)
    const p = polar(a,distance,top)
    const base = polar(a,distance*.29,h)
    const bend = add(lerp(base,p,.55),polar(a+.27,.022))
    B.stem(base,bend,.012,.009,greens[1])
    B.stem(bend,p,.009,.006,greens[2])
    // Most heads turn towards the shopfront. Leave the other side interesting too.
    const azimuth = sun ? -.35+1.09*(i===0?rng()-.5:i===1?-1:1) : a
    const n = polar(azimuth,sun?1:.7,sun?.27+rng()*.4:.39+rng()*.53).normalize()
    if (hyd) hydrangea(B,p,n,r,palette,detail)
    else if (isRose) rose(B,p,n,r,palette)
    else composite(B,p,n,r,sun,detail)
    const leaves = (sun||hyd)?7:4
    for (let j=0;j<leaves;j++) {
      const b = (j+1)/(leaves+1)*(sun?.79:.68)
      const start = b<.55 ? lerp(base,bend,b/.55) : lerp(bend,p,(b-.55)/.45)
      const angle = a+j*golden+rng()*.7
      const size = (sun?.19:hyd?.216:.145)*(.62+.45*rng())
      const end = add(start,polar(angle,size,.02+size*(rng()-.29)))
      const tone = Math.floor(rng()*2+.8*b)
      B.leaf(start,end,size*(hyd?.44:.35),greens[tone],greens[tone+1],.65,rng()-.5)
    }
  }
}

function fern(B,h,detail) {
  const g=B.greens
  const n=detail?15:11
  for (let i=0;i<n;i++) {
    const a = i*golden + B.rnd()*.45
    const tall = (i+.5)/n
    const length = (.42-.32*tall)*(.83+.31*B.rnd())
    const base = polar(a,.065,h)
    const end = polar(a,length+.059,h+.047+.64*tall)
    const pairs=detail?8:6
    let q=base
    for(let j=1;j<=pairs;j++) {
      const f=j/pairs
      const t=add(lerp(base,end,f),up,.174*sin(f*Math.PI)*(1-.71*tall))
      B.stem(q,t,.005,.003,g[2],3)
      q=t
      const color = Math.floor(.23+1.52*tall+B.rnd()*1.48)
      const sz=(.04+.109*sin(f*Math.PI))*(1-.31*tall)
      for(const s of [-1,1]) {
        const tip=add(q,polar(a+s*(.91+B.rnd()*.28),sz,sz*(.35+tall*.31-f*.61)))
        const left=polar(a,sz*.21)
        const m=lerp(q,tip,.47)
        B.quad(q,add(m,left),tip,add(m,left,-1),g[color+(s===1?1:0)])
      }
    }
  }
}

function monstera(B,h) {
  const greens = B.greens
  for(let i=0;i<10;i++) {
    const a = i*golden+B.rnd()*.37
    const t = i/10
    const base = polar(a,.047,h)
    const neck = polar(a,.19-.11*t,.53+t*.407)
    const L = .285 + B.rnd()*.089
    const ax = polar(a,1,t*.9-.8).normalize()
    const side = polar(a+Math.PI/2,1)
    const mid = add(add(neck,ax,L*.45),up,.046)
    const end = add(add(neck,ax,L),up,-.038)
    B.stem(base,neck,.011,.007,greens[2])
    B.stem(neck,mid,.006,.004,greens[3],4)
    B.stem(mid,end,.004,.002,greens[3],4)
    const c = Math.floor(B.rnd()*1.5+t*1.53)
    const spine = (u) => u<.45?lerp(neck,mid,u/.45):lerp(mid,end,(u-.45)/.55)
    // Lobe cutouts through a continuous basal strip.
    for(const sign of [-1,1]) for(let j=0;j<6;j++) {
      const u=j/6, next=(j+1)/6
      const width = L*[.24,.39,.41,.35,.27,.16,0][j]
      const w2 = L*[.39,.41,.35,.27,.16,0][j]
      const lobe=(u,w) => add(add(add(spine(u),side,sign*w),up,-w*.34),ax,L*(.42*u-.115))
      const start = spine(u), finish = spine(next)
      const cut = add(finish,side,w2*sign*(.32+B.rnd()*.18))
      const inner = j===0?neck:add(start,side,width*sign*.44)
      const edge = lobe(u,width)
      const tip = j===5 ? end : lobe(next-.043,w2)
      const color = greens[c+(sign===1?1:0)]
      if(j===0) B.tri(start,edge,tip,color)
      else B.tri(inner,edge,tip,color)
      if(j!==5) {
        B.tri(inner,tip,cut,color)
        B.tri(inner,cut,finish,color)
      }
      if(j>0) B.tri(start,inner,finish,color)
    }
  }
}

function succulent(B,h) {
  const bands = choose([
    ['#284f46','#457066','#7ca885','#b2cd91','#dbe3a4'],
    ['#4e403d','#80504e','#af746b','#db9c81','#ffd696'],
    ['#305058','#457a71','#74a390','#9bc7ad','#deb9af']
  ],B.rnd)
  for (let j=0;j<4;j++) {
    const count=11-2*j
    for(let i=0;i<count;i++) {
      const a=i*TAU/count+j*golden
      const core=polar(a,.043,h+j*.046)
      const tip=polar(a,(.47-j*.117)*(.92+.14*B.rnd()),h+.155+j*.121)
      const m=lerp(core,tip,.67)
      const mid=add(m,up,-.022)
      const side=polar(a+Math.PI/2,.143-j*.024)
      const top=add(m,up,.049), under=add(m,up,-.137)
      const L=add(mid,side), R=add(mid,side,-1)
      B.quad(core,L,tip,top,bands[j+1])
      B.quad(core,top,tip,R,bands[j+1])
      B.quad(core,under,tip,L,bands[j])
      B.quad(core,R,tip,under,bands[j])
    }
  }
  B.ellipsoid(v(0,h+.224,0),up,.115,.236,bands.slice(2),7,3)
}

function cactus(B,h,detail) {
  const a = Math.PI*.5 + (B.rnd()-.5)*1.15
  for(let i=0;i<3;i++) {
    const angle=a+i*Math.PI
    const base=polar(angle,i===0?.02:.092,h)
    const end=polar(angle,i===0?.02:.21,i===0?.936:.614+.142*B.rnd())
    const n=end.clone().sub(base).normalize(), [x,y]=axes(n)
    const r = i===0?.139:.093
    const p=lerp(base,end,.46),H=base.distanceTo(end)*.52
    B.ellipsoid(p,n,r,H,['#598b54','#689750','#76a654'],10,6)
    if (detail || i===0) for(let j=0;j<7;j++) {
      const d=radial(x,y,j*TAU/7)
      let q=base
      for(let k=1;k<=5;k++) {
        const b= k*.52-1.53
        const spot = add(add(p,n,H*sin(b)),d,r*cos(b))
        B.stem(q,spot,.01,.009,'#90b75c',3)
        const spike = add(add(spot,d,.023),n,.023)
        B.tri(add(spot,n,-.009),add(spot,n,.011),spike,'#ffe9ad')
        q=spot
      }
    }
    if(i===0) {
      const flower=add(p,n,H)
      rose(B,flower,up,.079,roses[2])
    }
  }
}

function vine(B,h) {
  const rng=B.rnd, g=B.greens
  for(let i=0;i<9;i++) {
    const a=i*golden
    const levels=5+Math.floor(rng()*5)
    let q=polar(a,.131,h)
    for(let j=1;j<=levels;j++) {
      const d=a+.13*sin(j+i)
      const base=polar(d,.32+.029*sin(i+j),h+.12-.16*(j-1))
      B.stem(q,base,.009,.007,g[1],4)
      for(const s of [-1,1]) {
        const t=add(base,polar(d+s*(.92+rng()*.63),.165,.02-rng()*.181))
        const c=Math.floor(rng()*2.85)
        B.leaf(base,t,.072,g[c],g[c+1],.46,s*.4)
      }
      q=base
    }
  }
  for(let j=0;j<23;j++) {
    const a=j*golden, f=j/23
    const p=polar(a,.122,h), end=polar(a,.41-.29*f,h+.188+.405*f)
    const c=Math.floor(B.rnd()*2+f*1.7)
    B.leaf(p,end,.12,g[c],g[c+1],.75)
  }
}

export function pot(p,x,y,z,h,kind,seed=1) {
  const root=group(p,x,y,z)
  root.scale.setScalar(h)
  root.name=kind
  const B=new Foliage(seed)
  const detail=h>.46
  const lip=vessel(root,B,kind,detail)
  const plant={fern,monstera,succulent,cactus,vine}[kind]
  if (plant) plant(B,lip,detail)
  else bouquet(B,lip,kind,detail)
  B.finish(root)
  return root
}

// Each branch supports its own cloud of leaf sprays. Darker, low-relief interior
// surfaces close gaps near the stem, leaving an irregular, airy silhouette.
const canopy = [
  ['#183f34','#235139','#306641','#457d40','#619342','#80a943','#a9c558'],
  ['#1d4839','#255637','#306538','#447940','#598a40','#76a443','#a1ba4c'],
  ['#16463d','#285944','#306949','#418247','#5e974a','#7cab4b','#a9bf51']
]
function spray(B,p,width,height,count,grade,palette) {
  const rng=B.rnd
  const center=add(p,up,-.06*height)
  B.ellipsoid(center,up,width*.8,height*.82,palette.slice(grade,grade+2),9,6,.41)
  for(let i=0;i<count;i++) {
    const t=2*(i+.5)/count-1
    const a=i*golden+rng()*.28
    const d=polar(a,Math.sqrt(1-t*t)*width,t*height)
    const q=add(p,d,.7+.27*rng())
    const tint=Math.max(0,Math.min(5,Math.floor(grade+1.96+t*1.76+rng()*1.96-.59)))
    const size=width*(.23+.204*rng())
    for(let k=0;k<3;k++) {
      const dir=a+(k-1)*(.84+rng()*.61)
      const tip=add(q,polar(dir,size*(.7+.31*rng()),size*(.54*t+rng()-.86)))
      const start=add(q,d,-.09)
      const mid=add(lerp(start,tip,.47),up,.159*size)
      const side=polar(dir+Math.PI/2,size*(.24+rng()*.19),size*(rng()-.5)*.3)
      const c=tint+(k===0 && rng()<.23?1:0)
      if(k===1) {
        const a=add(mid,side), b=add(mid,side,-1)
        const shoulder=lerp(mid,tip,.64)
        const u=add(shoulder,side,.68), w=add(shoulder,side,-.68)
        B.tri(start,a,b,palette[c])
        B.quad(a,u,w,b,palette[c])
        B.tri(u,tip,w,palette[c])
      } else B.quad(start,add(mid,side),tip,add(mid,side,-1),palette[c])
    }
  }
}
const bark=['#563f31','#70533e','#795840','#644333','#70503d','#8a684b','#644934']
export function tree(p,x,y,z,h,seed=1) {
  const root=group(p,x,y,z)
  root.name='garden tree'
  root.scale.setScalar(h)
  const B=new Foliage(seed), rng=B.rnd
  const palette=choose(canopy,rng)
  const a0=rng()*TAU
  const spine=[v(),polar(a0,.022,.145),polar(a0+.63,.032,.315),
    polar(a0+1.72,.054,.519),polar(a0+2,.037,.699),polar(a0+1,.039,.855)]
  for(let i=0;i<5;i++) {
    const radius=.027-i*.0041
    B.stem(spine[i],spine[i+1],radius,radius-.0037,bark,9)
    if (i>0) B.ellipsoid(spine[i],up,radius+.0008,radius*1.14,bark,8,3)
  }
  // Buttresses at the base and narrow sunlit strips of peeling bark.
  for(let i=0;i<6;i++) {
    const a=i*golden
    B.stem(polar(a,.053,.002),lerp(spine[0],spine[1],.29),.004,.017,bark,6)
  }
  for(let i=0;i<15;i++) {
    const a=rng()*TAU, j=Math.floor(rng()*3)
    const t=rng()*.73
    const radius=.027-(j+t)*.0041
    const point=(u,l) => add(lerp(spine[j],spine[j+1],u),polar(a+l,radius-.004*(u-t)))
    B.tri(point(t,0),point(t+.14,.087),point(t+.22+rng()*.045,-.065),i%2?'#a37958':'#4e3b31')
  }
  // The staggered lower boughs carry broader sprays, the crown lighter tips.
  for(let i=0;i<12;i++) {
    const a=a0+i*golden+rng()*.32
    const level=i/12
    const base=i<4 ? lerp(spine[1],spine[2],.37+.153*i) : spine[2+Math.floor(level*3)]
    const r=(.145-.095*level*level)*(.83+rng()*.29)
    const crown=polar(a,r,.513+.327*level+rng()*.061)
    const elbow=add(lerp(base,crown,.54),polar(a+.91,.035,-.023))
    B.stem(base,elbow,.015-level*.007,.009-level*.004,bark,6)
    B.stem(elbow,crown,.01-level*.004,.005,bark,6)
    const w=.083+.022*rng()
    const H=.099+.042*rng()
    spray(B,crown,w,H,102,Math.floor(level*1.8),palette)
    const side=add(lerp(elbow,crown,.56),polar(a+(i%2?1.32:-1.32),.072,.05*rng()))
    if (i>=3) {
      B.stem(elbow,side,.007,.003,bark,5)
      spray(B,side,w*.71,H*.75,55,i<6?0:1,palette)
    }
  }
  spray(B,spine[5],.107,.133,141,2,palette)
  B.finish(root)
  return root
}

export function bush(p,x,y,z,h,seed=1) {
  const root=group(p,x,y,z)
  root.name='garden shrub'
  root.scale.setScalar(h)
  const B=new Foliage(seed), rng=B.rnd
  const palette=choose(canopy,rng)
  const count=h>.71?9:6
  for(let i=0;i<count;i++) {
    const t=i/count
    const q=polar(i*golden,.39-.355*t,.279+.431*t+rng()*.071)
    B.stem(v(0,0,0),q,.052,.018,bark,5)
    spray(B,q,.222+rng()*.067,.246+rng()*.072,h>.71?58:33,t>.55?1:0,palette)
  }
  B.finish(root)
  return root
}


