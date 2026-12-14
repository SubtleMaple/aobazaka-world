import * as T from 'three'
import { M, box, cyl, freeze, group, mesh, metal, paint, random, surface } from './kit.js'

// The centreline bends into the foreground. Keep a constant width normal to
// the direction of travel even where the road crosses the cut at an angle.
const center = z => 4.65 - .4 * (Math.min(z, 0) / 11) ** 2 - .055 * Math.max(z - 1, 0) ** 2
const slope = z => -.8 * Math.min(z, 0) / 121 - .11 * Math.max(z - 1, 0)
const half = z => 2.42 * Math.hypot(1, slope(z))
const left = z => center(z) - half(z)
export const footwayEdge = z => left(z) - 1.65
const right = z => center(z) + half(z)
const limit = z => 7.55 - .047 * Math.max(z - 1, 0) ** 2
const delta = (f, z) => (f(z + .005) - f(z - .005)) * 100

// A single non-repeating road map keeps aggregate, patches, cracks and
// worn paint registered across all bends. Coordinates on the canvas run
// along the road from the back (-11) to the front (+11).
export function asphalt() {
  const r = random(2953)
  const tex = paint(896,4096,(c,w,h)=>{
    c.fillStyle = '#666769'
    c.fillRect(0,0,w,h)
    for (const [cols,rows,alpha] of [[8,33,.14],[36,155,.11],[120,581,.10],[320,1400,.12]]) {
      const noise = document.createElement('canvas')
      noise.width = cols
      noise.height = rows
      const ctx = noise.getContext('2d')
      const data = ctx.createImageData(cols,rows)
      const d = data.data
      for (let i=0;i<d.length;i+=4) {
        d[i] = d[i+1] = d[i+2] = r()*210
        d[i+3] = 255
      }
      ctx.putImageData(data,0,0)
      c.globalAlpha = alpha
      c.drawImage(noise,0,0,w,h)
    }
    c.globalAlpha = 1
    // Subtle tyre wear and the dark band at the kerb.
    const bands = c.createLinearGradient(0,0,w,0)
    for (const [u,a] of [[0,.50],[.043,.12],[.08,.01],[.145,.075],[.23,0],[.38,.08],[.46,.01],[.52,0],[.62,.09],[.76,.01],[.89,.08],[.95,.02],[1,.25]]) {
      bands.addColorStop(u,'rgba(20,18,15,'+a+')')
    }
    c.fillStyle = bands
    c.fillRect(0,0,w,h)
    // Repaired seams and a few thin, branching fractures.
    function seam(x,y,a,count,thickness,fork=true) {
      c.beginPath()
      c.moveTo(x,y)
      const branches = []
      for (let i=0;i<count;i++) {
        a += (r()-.5)*.47
        x += Math.cos(a)*6+(r()-.5)*7
        y += Math.sin(a)*6+(r()-.5)*7
        c.lineTo(x,y)
        if (fork && r()<.06) branches.push([x,y,a+r()*2.8-1.4])
      }
      c.lineWidth = thickness+3
      c.strokeStyle = '#211e201f'
      c.stroke()
      c.lineWidth = thickness
      c.strokeStyle = '#19181ba1'
      c.stroke()
      for (const b of branches) seam(...b,4+Math.floor(r()*18),1,false)
    }
    for (let k=0;k<32;k++) {
      const side = r()>.5
      seam(side ? w-r()*175 : r()*175,r()*h,(side?Math.PI:0)+(r()-.5)*1.2,7+r()*32,1.2+r()*1.5)
    }
    for (const [x,y,b,d] of [[698,1150,191,650],[194,2650,297,185],[274,5,155,635]]) {
      c.fillStyle = '#23212423'
      c.fillRect(x,y,b,d)
      c.lineWidth = 2
      c.strokeStyle = '#1514185e'
      c.strokeRect(x,y,b,d)
    }
    const pixels = c.getImageData(0,0,w,h)
    const d = pixels.data
    for (let y=0;y<h;y++) {
      const z = y/h*22-11
      const dist = z + .002 * Math.max(0,z-1)**3
      const dash = Math.abs((dist+14)%4.55 - 2.275) < 1.14
      const rough = (r()-.5)*4 + 1.5*Math.sin(y*.13)
      for (let x=0;x<w;x++) {
        const i = 4*(y*w+x)
        const u = Math.abs(x-w*.5)
        const grain = (r()-.5)*40+(r()-.5)*26+(r()>.976 ? 28 : 0)
        const margin = Math.min(dash ? u - 9.3 : w, Math.abs(u - 397) - 9.6)
        const paint = margin<rough && r()>.075 ? .81 - r()*.27 - Math.max(0,margin+2)*.045 : 0
        const scatter = grain + (d[i]-105)*.15
        d[i]   += scatter + paint*166
        d[i+1] += scatter + paint*161
        d[i+2] += scatter + paint*140
      }
    }
    c.putImageData(pixels,0,0)
    // Scattered grit and a few old paint chips.
    for(let k=0;k<14500;k++) {
      c.fillStyle = r()>.66 ? '#c9c8ac47' : '#10100e53'
      c.beginPath()
      c.ellipse(r()*w,r()*h,.3+r()*1.8,.5+r()*3,r()*Math.PI,0,Math.PI*2)
      c.fill()
    }
    for(let k=0;k<1200;k++) {
      const x = [51,w/2,w-51][Math.floor(r()*3)]
      c.fillStyle = '#4847478e'
      c.fillRect(x+r()*23-14,r()*h,1+r()*6,1+r()*7)
    }
  })
  const material = new T.MeshStandardMaterial({ map:tex, roughness:.76, bumpMap:tex, bumpScale:.004 })
  material.name = 'Worn asphalt and paint'
  return material
}

// Pairs of corresponding points follow each side of a ribbon.
function ribbon(root,a,b,material,n=132) {
  const xyz=[],uv=[],idx=[]
  for(let i=0;i<=n;i++){
    const z=22*i/n-11
    xyz.push(...a(z),...b(z))
    uv.push(0,1-i/n,1,1-i/n)
    if(i<n) {
      const k=i*2
      idx.push(k,k+2,k+3,k,k+3,k+1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  mesh(root,g,0,0,0,material)
}

// Brick corners are laid out on the normal of the kerb, straightening at the
// two cut planes. A narrow, sloped top lip catches grazing light.
function paver(root,layout,u0,u1,z0,z1,bottom,top,mat,joint=.005,bevel=.006) {
  const xyz=[],idx=[]
  for(const [inset,y] of [[0,bottom],[0,top-bevel],[bevel,top]]) {
    const pad = joint+inset
    const a = u0+pad, b = u1-pad
    const lo = z0+pad, hi = z1-pad
    for (const [u,z] of [[a,lo],[a,hi],[b,hi],[b,lo]]) {
      const [x,t] = layout(u,z)
      xyz.push(x,y,t)
    }
  }
  for(let i=0;i<8;i++){
    const j=i%4===3 ? i-3 : i+1
    idx.push(j+4,i+4,i,j+4,i,j)
  }
  idx.push(8,9,10,8,10,11,2,1,0,3,2,0)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(idx)
  mesh(root,g,0,0,0,mat)
}
function walk(u,z) {
  const grad=delta(left,z)
  const t=z-u*grad/(1+grad*grad)*Math.min(1,(11-Math.abs(z))*.56)
  return [left(t)+u,t]
}
function grate(root,z,width,depth,x,steel,shadow) {
  const g=group(root,x,0,z)
  g.rotation.y = Math.atan(delta(left,z))
  // The dark recess fits between the steel rails and below the bars.
  box(g,width-.024,.002,depth-.03,0,.017,0,shadow)
  for (const s of [-1,1]) {
    box(g,width,.01,.015,0,.021,s*(depth-.015)/2,steel)
    box(g,.012,.01,depth-.03,s*(width-.012)/2,.021,0,steel)
  }
  for(let i=1;i<16;i++) box(g,width-.024,.008,.01,0,.022,depth*(i/16-.5),steel)
  box(g,.008,.007,depth-.03,0,.0215,0,steel)
}

function sidewalk(root,concrete,dark,steel,shadow,r) {
  // Recessed bedding seen through the thin stone joints.
  ribbon(root,z=>[footwayEdge(z),.134,z],z=>[left(z),.134,z],dark)
  ribbon(root,z=>[footwayEdge(z),0,z],z=>[footwayEdge(z),.134,z],dark)
  ribbon(root,z=>[left(z),.134,z],z=>[left(z),0,z],dark)
  for(const z of [-11,11]) mesh(root,new T.PlaneGeometry(1.65,.134),left(z)-.825,.067,z,dark).rotation.y=z<0?Math.PI:0
  const palette = ['#b3b0a8','#aaa79e','#b7b5af','#a29f98'].map(color =>
    surface('Concrete footway',color,.88,0,M.floor.map,[1.6,1.6],.004))
  for(let j=0;j<46;j++){
    const start = -11+22*j/46
    for(let i=0;i<3;i++){
      const u=-1.65+.49*i
      const mat=palette[Math.floor(r()*palette.length)]
      paver(root,walk,u,u+.49,start,start+22/46,.131,.159+r()*.002,mat)
    }
  }
  for(let j=0;j<28;j++){
    const start = -11+22*j/28
    paver(root,walk,-.18,0,start,start+22/28,.003,.171,concrete,.004,.01)
  }
  // Stormwater channel in the asphalt at the inside edge of the bend.
  ribbon(root,z=>[left(z),.016,z],z=>[left(z)+.165*Math.hypot(1,delta(left,z)),.016,z],dark)
  for(const z of [-9.51,-5.44,-1.82,2.5,5.78,9.12]){
    grate(root,z,.146,.58,left(z)+.084*Math.hypot(1,delta(left,z)),steel,shadow)
  }
}

function shoulder(root,concrete,dark,shadow,steel) {
  const at = (u,z) => right(z)+(limit(z)-right(z))*u
  const layout = (u,z) => [at(u,z),z]
  ribbon(root,z=>[right(z),.011,z],z=>[limit(z),.011,z],shadow)
  ribbon(root,z=>[limit(z),.011,z],z=>[limit(z),0,z],dark)
  ribbon(root,z=>[right(z),.015,z],z=>[right(z),0,z],dark)
  for(let i=0;i<40;i++){
    const a=-11+22*i/40, b=-11+22*(i+1)/40
    paver(root,layout,0,.19,a,b,0,.031,concrete,.004,.003)
    paver(root,layout,.78,1,a,b,0,.037,dark,.004,.003)
    // Precast U-channel covers with short lifting slots.
    if(i%9===0 && i<34){
      paver(root,layout,.19,.78,a,b,0,.028,dark,.004,.003)
      for(let j=1;j<12;j++) {
        const z=a+j*(b-a)/12
        box(root,at(.76,z)-at(.21,z),.008,.013,at(.485,z),.032,z,steel)
      }
    } else {
      paver(root,layout,.19,.78,a,b,0,.03,concrete,.005,.004)
      if(i<34) for(const z of [a+.052,b-.052]) {
        box(root,Math.min(.093,(limit(z)-right(z))*.33),.002,.022,at(.48,z),.031,z,shadow)
      }
    }
  }
  const orange = new T.MeshStandardMaterial({color:0xe79730,emissive:0xff941c,emissiveIntensity:.15,roughness:.42})
  const ivory = metal('#d8d7cb',.65,.07)
  for(const z of [-9.25,-4.89,-.8,3.4,6.6]){
    const post=group(root,at(.865,z),.03,z)
    post.rotation.y=Math.atan(delta(right,z))
    cyl(post,.068,.098,0,.045,0,dark)
    cyl(post,.038,.795,0,.44,0,ivory)
    cyl(post,.039,.104,0,.667,0,shadow)
    cyl(post,.041,.029,0,.731,0,orange)
    cyl(post,.071,.064,0,.846,0,steel,20).rotation.x=Math.PI/2
    for(const s of [-1,1]) cyl(post,.058,.009,0,.846,s*.034,s===1 ? orange : ivory,20).rotation.x=Math.PI/2
  }
}

function manholes(root,dark,steel,shadow) {
  const pattern=paint(512,512,(c,w,h)=>{
    c.fillStyle='#535354'
    c.fillRect(0,0,w,h)
    c.translate(256,256)
    function ring(rad,line,color) {
      c.strokeStyle=color
      c.lineWidth=line
      c.beginPath()
      c.arc(0,0,rad,0,Math.PI*2)
      c.stroke()
    }
    for(const rad of [81,113,145,177,209]){
      const count = Math.floor(.19*rad)
      for(let i=0;i<count;i++) {
        c.rotate(2*Math.PI/count)
        c.fillStyle=i%2 ? '#777574' : '#656463'
        c.fillRect(-10,rad-10,20,20)
        c.fillStyle='#282728'
        c.fillRect(-10,rad+7,20,5)
        c.fillRect(-10,rad-10,4,20)
      }
    }
    for(const rad of [59,230,250]) {
      ring(rad,6,'#252628')
      ring(rad-4,3,'#8c8984')
    }
    for(let i=0;i<3;i++){
      c.beginPath()
      c.moveTo(-34,i*16-13)
      c.bezierCurveTo(-12,i*16-43,12,i*16+14,34,i*16-15)
      c.lineWidth=7
      c.strokeStyle='#8f8a80'
      c.stroke()
    }
  })
  const cover=new T.MeshStandardMaterial({map:pattern,bumpMap:pattern,bumpScale:.005,metalness:.4,roughness:.65})
  for(const [x,z] of [[left(3.9)+1.36,3.9],[right(-7.56)-1.53,-7.56]]){
    const p=group(root,x,.015,z)
    cyl(p,.371,.004,0,.001,0,dark,48)
    cyl(p,.347,.006,0,.003,0,shadow,48)
    cyl(p,.333,.006,0,.005,0,steel,48)
    mesh(p,new T.CircleGeometry(.312,48),0,.009,0,cover).rotation.x=-Math.PI/2
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      cyl(p,.011,.004,.322*Math.sin(a),.009,.322*Math.cos(a),shadow,8)
    }
  }
}

export function makeRoad(root) {
  const road=group(root)
  road.name='山道'
  const r=random(6291)
  const concrete=surface('Weathered kerb','#96948d',.86,0,M.floor.map,[2,2],.004)
  const dark=surface('Drain mortar','#605d58',.9,0,M.concrete.map,[1.7,1.7],.004)
  const steel=metal('#565551',.63,.44)
  const shadow=metal('#212223',.91,.02)
  // The registered asphalt map is sampled in the town-wide wet surface.
  for(const z of [-11,11]){
    box(road,2*half(z),.014,.008,center(z),.007,z-Math.sign(z)*.004,dark)
    box(road,limit(z)-right(z),.01,.008,(limit(z)+right(z))/2,.005,z-Math.sign(z)*.004,dark)
  }
  sidewalk(road,concrete,dark,steel,shadow,r)
  shoulder(road,concrete,dark,shadow,steel)
  manholes(road,dark,steel,shadow)
  return freeze(road)
}
