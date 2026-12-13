import * as T from 'three'
import { group, box, cyl, mesh, rod, panel, paint, metal, lamp, glow, M } from './kit.js'

const pi = Math.PI, half = pi / 2
const shellEnd = 8.716, width = 1.491, floor = 1.14, springLine = 3.33, crown = .408
const satin = metal('#c3c7ca', .31, .76), edge = metal('#879199', .38, .73)
const seal = metal('#15191d', .48, .08), endBlack = metal('#15191f', .27, .41)
const shadow = metal('#232629', .52, .34), bogie = metal('#373a3c', .55, .6)
const glassEdge = metal('#171b1d', .24, .29), rim = metal('#8d8d84', .27, .78)
const doors = [-6.36, -2.12, 2.12, 6.36]
const cabinWhite = lamp('#fcfbec', 1.35), stop = lamp('#ff4a17', 2.25), headlight = lamp('#fffee9', 4.3)
const tailRed = lamp('#fa150b', 2.7)
// Diffuse light returned by the continuous ceiling fixtures inside the enclosed saloon.
function interiorFinish(color,roughness,metalness,emission) {
  return new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:emission})
}
const lining=interiorFinish('#d8d9d3',.52,.12,.26)
const flooring=interiorFinish('#5c6268',.75,.06,.20)
const railing=interiorFinish('#c4c8c9',.24,.81,.16)
const seat=interiorFinish('#6ca9cb',.39,.10,.32)
const carGlass = M.glass.clone()
carGlass.name = 'Smoke-tinted laminated glass'
carGlass.color.set(0x1c2933)
carGlass.opacity=.83
carGlass.metalness=.4

// A punched, rolled sheet. The glazing is set into real openings.
function rect(x, y, w, h, r, Type = T.Shape) {
  const path = new Type(), l = x - w / 2, b = y - h / 2, t = y + h / 2, a = x + w / 2
  path.moveTo(l + r, b)
  path.lineTo(a - r, b)
  path.quadraticCurveTo(a, b, a, b + r)
  path.lineTo(a, t - r)
  path.quadraticCurveTo(a, t, a - r, t)
  path.lineTo(l + r, t)
  path.quadraticCurveTo(l, t, l, t - r)
  path.lineTo(l, b + r)
  path.quadraticCurveTo(l, b, l + r, b)
  path.closePath()
  return path
}
function sheet(p, path, z, thickness, material, segments = 4) {
  const geo = new T.ExtrudeGeometry(path, {depth: thickness, bevelEnabled:false, curveSegments:segments})
  return mesh(p, geo, 0, 0, z, material)
}
// Gently crowned skins break up the reflected strip lights along each panel.
function rolled(obj,x,y,w,h,kx,ky) {
  const {position,normal}=obj.geometry.attributes
  for(let i=0;i<position.count;i++){
    if(normal.getZ(i)<.995)continue
    const u=(position.getX(i)-x)*2*kx/w
    const v=(position.getY(i)-y)*2*ky/h
    normal.setXYZ(i,u,v,Math.sqrt(1-u*u-v*v))
  }
  return obj
}
function plate(p,x,y,w,h,r,z,d,mat) {
  const obj=sheet(p,rect(x,y,w,h,r),z,d,mat===M.glass?carGlass:mat)
  return mat===M.glass?rolled(obj,x,y,w,h,.086,.068):obj
}
function gasket(p,x,y,w,h,r,border,z,d,mat) {
  const path = rect(x,y,w,h,r)
  path.holes.push(rect(x,y,w-border*2,h-border*2,Math.max(.004,r-border),T.Path))
  sheet(p,path,z,d,mat)
}
function punched(p,x,y,w,h,r,windows,z,depth,mat) {
  const path = rect(x,y,w,h,r)
  for(const [cx,cy,ww,hh,rr] of windows)path.holes.push(rect(cx,cy,ww,hh,rr,T.Path))
  rolled(sheet(p,path,z,depth,mat),x,y,w,h,.032,.099)
  for(const [cx,cy,ww,hh,rr] of windows) {
    gasket(p,cx,cy,ww+.018,hh+.018,rr+.009,.044,z-.003,depth+.016,seal)
    gasket(p,cx,cy,ww-.06,hh-.06,rr-.03,.016,z+.011,depth-.008,glassEdge)
    plate(p,cx,cy,ww-.071,hh-.071,rr-.0355,z+.007,.01,M.glass)
  }
}
function disc(p,x,y,z,r,depth,mat,n=24) {
  const disk=cyl(p,r,depth,x,y,z,mat,n)
  disk.rotation.x=half
  return disk
}
function sweep(p,profile,start,end,mat) {
  const pos=[],uv=[],idx=[]
  let v=0
  for(let i=0;i<profile.length;i++){
    const [y,z]=profile[i]
    if(i) v+=Math.hypot(y-profile[i-1][0],z-profile[i-1][1])
    pos.push(start,y,z,end,y,z)
    uv.push(0,v,end-start,v)
    if(i) {
      const n=2*i
      idx.push(n-2,n,n+1,n+1,n-1,n-2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return mesh(p,geo,0,0,0,mat)
}
function roof(p) {
  const section = [], inner=[]
  for(let i=0;i<=72;i++){
    const a=i*pi/72-half, z=width*Math.sin(a), y=springLine+crown*Math.cos(a)
    section.push([y,z])
    inner.unshift([y-.061,z*.979])
  }
  sweep(p,section,-shellEnd,shellEnd,M.steel)
  sweep(p,inner,-shellEnd,shellEnd,shadow)
  // Fine longitudinal corrugations with a flat crest and radiused flanks.
  for(let i=-12;i<=12;i++){
    const z=.111*i, a=Math.asin(z/width), h=springLine+crown*Math.cos(a)
    const slope=Math.atan2(-crown*Math.sin(a),width*Math.cos(a))
    const c=Math.cos(slope),s=Math.sin(slope)
    const arc=[[-.031,-.003],[-.025,.006],[-.018,.013],[-.011,.017],[.011,.017],[.018,.013],[.025,.006],[.031,-.003]]
    sweep(p,arc.map(([u,v])=>[h+c*v+s*u,z+c*u-s*v]),-8.585,8.585,satin)
  }
  for(const s of [-1,1]){
    for(const x of [8.63,8.683])sweep(p,section.map(([y,z])=>[y+.004,z*1.002]),s*x-.008,s*x+.008,edge)
    box(p,17.411,.034,.042,0,springLine,s*1.493,edge)
    box(p,17.414,.016,.021,0,springLine+.016,s*1.507,M.chrome)
  }
}
export function carNumberTexture(n) {
  return paint(320,130,(c,w,h)=>{
    c.fillStyle='#18202a';c.fillRect(0,0,w,h)
    c.fillStyle='#f5f6f1';c.font='bold 110px Arial';c.textAlign='center'
    c.fillText(String(n),160,103,279)
  })
}
function placard(p,w,h,x,y,z,texture) {
  panel(p,w,h,x,y,z,texture).material.userData.carNumber=true
}
let sharedArt
function decals() {
  if(sharedArt)return sharedArt
  const tex={}
  tex.flag=paint(390,207,(c,w,h)=>{
    for(let i=0;i<13;i++){
      c.fillStyle=i%2?'#eceae1':'#b94b44'
      c.fillRect(0,i*h/13,w,h/13+1)
    }
    c.fillStyle='#263e68'
    c.fillRect(0,0,w*.41,7*h/13)
    c.fillStyle='#e7e5e1'
    for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++)c.fillRect(10+j*27+(i%2)*13,7+i*12,5,5)
  })
  tex.badge=paint(256,256,(c,w,h)=>{
    c.fillStyle='#1f477f'; c.beginPath();c.arc(128,128,127,0,2*pi);c.fill()
    c.fillStyle='white';c.font='900 100px Arial';c.textAlign='center'
    c.fillText('MTA',128,159,224)
  })
  tex.number=carNumberTexture(9468)
  tex.line=paint(368,368,(c,w,h)=>{
    c.beginPath();c.arc(184,184,181,0,2*pi);c.fillStyle='#ffd137';c.fill()
    c.font='900 284px Arial';c.fillStyle='#0e151c';c.textAlign='center';c.fillText('Q',184,280)
    c.fillStyle='#12110928'
    for(let i=0;i<368;i+=5){c.fillRect(i,0,1,h); c.fillRect(0,i,w,1)}
  })
  tex.led=paint(720,112,(c,w,h)=>{
    c.fillStyle='#0d1110';c.fillRect(0,0,w,h)
    c.fillStyle='#ffb657';c.font='bold 85px "Courier New",monospace'
    c.fillText('Q  96 ST / 2 AV',17,83,w-34)
    c.fillStyle='#0000007a'
    for(let x=0;x<w;x+=6)c.fillRect(x,0,1.4,h)
    for(let y=0;y<h;y+=6)c.fillRect(0,y,w,1.6)
  })
  tex.caution=paint(300,92,(c,w,h)=>{
    c.fillStyle='#fffdf1';c.fillRect(0,0,w,h)
    c.fillStyle='#b63126';c.fillRect(0,0,w,40)
    c.font='bold 34px Arial';c.fillStyle='#ffffff';c.fillText('CAUTION',66,33)
    c.font='bold 28px Arial';c.fillStyle='#181b20';c.fillText('Watch the gap',42,75)
  })
  tex.route=paint(840,98,(c,w,h)=>{
    c.fillStyle='#f2f2ed';c.fillRect(0,0,w,h)
    c.fillStyle='#17212b';c.fillRect(0,0,w,37)
    c.fillStyle='#ffce31';c.beginPath();c.arc(24,18,16,0,2*pi);c.fill()
    c.font='bold 24px Arial';c.fillStyle='#101317';c.fillText('Q',14,27)
    c.fillStyle='#ffffff';c.fillText('Broadway Express',52,27)
    c.font='bold 19px Arial';c.fillText('96 St',764,26)
    c.fillStyle='#d6a311';c.fillRect(13,62,w-26,6)
    for(let k=0;k<22;k++){
      c.fillStyle=k===11?'#008046':'#253140'
      const x=22+38*k
      c.beginPath();c.arc(x,65,6,0,pi*2);c.fill()
      c.fillRect(x-11,k%2?46:78,22,3)
    }
  })
  sharedArt=tex
  return tex
}

function side(p,d,forward) {
  box(p,17.431,.136,.077,0,3.261,1.45,M.steel)
  for(const y of [3.241,3.295])box(p,17.413,.012,.008,0,y,1.491,satin)
  box(p,17.435,.152,.101,0,1.055,1.426,edge)
  box(p,17.435,.036,.051,0,1.023,1.475,M.iron)
  for(let i=0;i<5;i++){
    const left=i===0?-shellEnd:doors[i-1]+.721
    const right=i===4?shellEnd:doors[i]-.721
    const x=(left+right)*.5, span=right-left
    const small=i===0||i===4
    const panes=small?[[x,2.454,1.104,1.003,.141]]:[
      [x-.65,2.454,1.204,1.003,.141],[x+.65,2.454,1.204,1.003,.141]
    ]
    punched(p,x,2.16,span,2.066,.008,panes,1.45,.04,M.steel)
    for(const [cx,cy,pw,ph] of panes) {
      box(p,pw-.111,.026,.023,cx,cy+.246,1.473,seal)
      box(p,pw-.156,.014,.028,cx,cy+.257,1.476,edge)
      box(p,pw-.061,.015,.014,cx,cy-ph*.5-.007,1.493,M.chrome)
    }
    // Side sills run uninterrupted between the door pockets.
    for(let j=0;j<9;j++){
      const yy=1.22+j*.056
      box(p,span-.068,.020,.011,x,yy,1.494,satin)
      box(p,span-.07,.006,.009,x,yy-.013,1.494,edge)
    }
    box(p,span-.036,.024,.014,x,1.137,1.491,M.chrome)
    for(const edgeX of [left+.033,right-.033]){
      box(p,.009,1.995,.007,edgeX,2.154,1.493,edge)
      for(const y of [1.201,1.839,3.108])disc(p,edgeX,y,1.5,.012,.006,M.chrome,8)
    }
    if(small){
      placard(p,.466,.184,x-.048,3.076,1.493,d.number)
      panel(p,.378,.199,x+.184,1.813,1.495,d.flag)
      panel(p,.216,.216,x-.277,1.813,1.496,d.badge)
      if(x*forward>0){
        box(p,.026,1.231,.017,x+.675*forward,2.24,1.497,seal)
        box(p,.033,.331,.031,x+.67*forward,2.007,1.511,edge)
        for(const y of [1.917,2.101])box(p,.073,.018,.025,x+.64*forward,y,1.513,M.chrome)
      }
    } else if(i===2) {
      box(p,1.359,.201,.034,x,3.083,1.494,endBlack)
      panel(p,1.31,.174,x,3.083,1.513,d.led,0,0,.61)
    } else {
      panel(p,.229,.229,x,1.808,1.496,d.badge)
      for(const s of [-1,1]) {
        box(p,.317,.054,.009,x+s*1.01,3.097,1.493,edge)
        for(let j=0;j<5;j++)box(p,.009,.034,.009,x+s*1.01+(j-2)*.064,3.097,1.499,shadow)
      }
    }
  }
  for(const x of doors){
    box(p,1.442,.093,.083,x,3.154,1.45,M.iron)
    box(p,1.415,.132,.051,x,3.195,1.473,M.steel)
    box(p,1.464,.033,.052,x,3.137,1.491,satin)
    box(p,.113,.041,.016,x,3.19,1.507,seal)
    box(p,.068,.016,.011,x,3.19,1.517,metal('#a96727',.29,.12))
    box(p,1.47,.035,.194,x,1.134,1.422,edge)
    for(let k=0;k<4;k++)box(p,1.399,.007,.01,x,1.153,1.457+.016*k,M.chrome)
    box(p,.033,1.964,.045,x,2.136,1.422,seal)
    for(const s of [-1,1]){
      const cx=x+s*.355
      box(p,.033,2.006,.048,x+s*.705,2.136,1.44,seal)
      box(p,.011,1.989,.048,x+s*.714,2.136,1.47,edge)
      punched(p,cx,2.136,.679,1.965,.008,[[cx,2.426,.499,.868,.115]],1.416,.034,satin)
      box(p,.022,1.944,.029,x+s*.018,2.136,1.449,seal)
      box(p,.011,1.931,.019,x+s*.035,2.136,1.454,M.chrome)
      box(p,.609,.056,.004,cx,1.221,1.453,edge)
      panel(p,.156,.048,cx,1.914,1.455,d.caution)
    }
  }
}


function bench(p,x,count) {
  const w=count*.478
  box(p,w,.147,.451,x,1.464,1.139,edge)
  box(p,w,.032,.464,x,1.528,1.122,railing)
  for(let j=0;j<count;j++){
    const a=x+(j-(count-1)/2)*.478
    box(p,.472,.081,.482,a,1.582,1.107,seat,.022)
    box(p,.472,.353,.074,a,1.755,1.328,seat,.022).rotation.x=.114
  }
  for(const s of [-1,1]){
    const a=x+s*(w/2+.036)
    rod(p,[a,1.14,.757],[a,3.345,.757],.022,railing)
    for(const y of [1.174,3.308])cyl(p,.052,.053,a,y,.757,edge,10)
    rod(p,[a,1.852,.757],[a,1.852,1.404],.019,railing)
    box(p,.026,.374,.423,a,1.629,1.067,lining,.012)
  }
  // Hand straps fixed to the longitudinal rail above the seats.
  for(let j=0;j<count;j+=2) {
    const a=x+(j-(count-1)/2)*.478
    box(p,.038,.129,.023,a,2.942,.757,seal)
    rod(p,[a,2.898,.757],[a-.073,2.799,.757],.011,railing,6)
    rod(p,[a,2.898,.757],[a+.073,2.799,.757],.011,railing,6)
    rod(p,[a-.075,2.8,.757],[a+.075,2.8,.757],.015,railing,8)
  }
}
function booth(p,sign,d) {
  const cab=group(p)
  if(sign<0)cab.rotation.y=pi
  box(cab,.093,2.196,2.795,7.22,2.234,0,lining)
  box(cab,.034,2.064,.892,7.161,2.174,0,edge)
  box(cab,.032,1.994,.818,7.139,2.167,0,satin)
  box(cab,.022,.789,.629,7.119,2.519,0,seal,.01)
  box(cab,.042,.051,.154,7.105,1.933,.284,railing)
  panel(cab,.236,.081,7.117,1.756,0,d.caution,-half)
  // Driving desk, recessed instrumentation and upholstered operator seat.
  box(cab,.435,.632,1.056,8.471,1.48,.773,shadow,.018)
  box(cab,.575,.089,1.104,8.391,1.818,.773,M.iron,.021)
  const dash=group(cab,8.275,1.914,.782)
  dash.rotation.z=-.47
  box(dash,.095,.232,.898,0,0,0,endBlack,.015)
  box(dash,.012,.133,.226,-.054,.023,-.104,lamp('#5b9aab',.94))
  for(let j=0;j<5;j++)box(dash,.016,.036,.032,-.058,-.018,.08+j*.064,j===1?stop:edge)
  rod(cab,[8.173,1.862,1.174],[8.089,1.985,1.174],.017,satin)
  box(cab,.073,.044,.063,8.09,1.985,1.174,seal,.013)
  cyl(cab,.064,.396,7.747,1.332,.833,bogie,12)
  box(cab,.439,.128,.48,7.747,1.57,.833,shadow,.022)
  box(cab,.111,.621,.456,7.517,1.848,.833,shadow,.022)
  box(cab,.058,.182,.282,7.529,2.248,.833,endBlack,.021)
  box(cab,.062,.969,.732,8.686,2.545,.904,glassEdge)
  box(cab,.062,.969,.732,8.686,2.545,-.904,glassEdge)
}
function interior(p,cabSign,d) {
  box(p,17.432,.124,2.89,0,floor-.062,0,shadow)
  box(p,17.427,.01,2.853,0,floor-.004,0,flooring)
  // Continuous insulated liner below the curved exterior roof.
  const profile=[[3.105,1.42],[3.185,1.36],[3.236,1.08],[3.345,.86]]
  sweep(p,[...profile,...[...profile].reverse().map(([y,z])=>[y,-z])],-shellEnd,shellEnd,lining)
  box(p,17.428,.075,1.711,0,3.384,0,shadow)
  for(let j=-7;j<=7;j++){
    box(p,1.147,.019,1.172,1.158*j,3.34,0,lining)
    for(const s of [-1,1]){
      box(p,1.135,.023,.075,1.158*j,3.335,s*.662,edge)
      for(let k=-1;k<=1;k++)box(p,1.111,.01,.008,1.158*j,3.322,s*.662+k*.022,shadow)
    }
  }
  for(const s of [-1,1]){
    const wall=group(p)
    if(s<0)wall.rotation.y=pi
    box(wall,17.405,.082,.217,0,3.243,1.19,edge)
    box(wall,17.392,.021,.193,0,3.199,1.19,cabinWhite).rotation.x=.164
    for(const x of [-6.36,-2.12,2.12,6.36])box(wall,.031,.041,.2,x,3.194,1.19,edge)
    box(wall,17.403,.015,.024,0,1.143,.805,edge)
    rod(wall,[-8.550,2.993,.757],[8.55,2.993,.757],.019,railing)
    for(const x of [-4.24,0,4.24,-7.897,7.897]){
      const small=Math.abs(x)>7, span=small?1.629:2.793
      box(wall,span,.796,.051,x,1.546,1.428,lining)
      box(wall,span,.132,.065,x,1.223,1.408,edge)
      box(wall,span,.032,.078,x,1.929,1.412,railing)
      box(wall,span,.246,.059,x,3.093,1.418,lining)
      for(const sign of [-1,1]){
        box(wall,.09,1.046,.055,x+sign*(span/2-.045),2.454,1.418,lining)
      }
      if(!small) {
        box(wall,.063,1.024,.055,x,2.454,1.418,lining)
        panel(wall,1.55,.18,x,3.084,1.385,d.route,pi,0,.245)
      }
      if(!small || Math.sign(x)!==cabSign*s)bench(wall,x,small?3:5)
    }
    for(const x of doors){
      box(wall,1.443,.17,.114,x,3.105,1.364,lining)
      box(wall,.632,.011,.042,x,3.017,1.332,cabinWhite)
      box(wall,1.401,.041,.077,x,1.164,1.362,satin)
      for(const a of [-1,1]){
        box(wall,.056,1.909,.065,x+a*.692,2.104,1.389,edge)
        box(wall,.636,.697,.024,x+a*.344,1.559,1.407,lining)
      }
    }
  }
  for(const x of [-4.24,0,4.24]){
    cyl(p,.023,2.187,x,2.235,0,railing,12)
    for(const y of [1.158,3.302])cyl(p,.063,.044,x,y,0,edge,12)
  }
  if(cabSign)booth(p,cabSign,d)
}

function endShell(p,z,d,shrink,y0,mat) {
  const w=width-shrink, arch=springLine+crown-shrink
  const path=new T.Shape()
  path.moveTo(-w+.142,y0)
  path.lineTo(w-.142,y0)
  path.quadraticCurveTo(w,y0,w,y0+.142)
  path.lineTo(w,springLine)
  path.bezierCurveTo(w,springLine+.5523*(arch-springLine),w*.5523,arch,0,arch)
  path.bezierCurveTo(-w*.5523,arch,-w,springLine+.5523*(arch-springLine),-w,springLine)
  path.lineTo(-w,y0+.142)
  path.quadraticCurveTo(-w,y0,-w+.142,y0)
  path.closePath()
  sheet(p,path,z,d,mat,16)
}

function face(p,kind,d) {
  const cab=kind!=='middle', lead=kind==='lead'
  const darkGlass=metal('#1c2a36',.114,.53)
  const mask=cab?endBlack:M.steel
  endShell(p,0,.116,0,.997,mask)
  endShell(p,.115,.055,.029,1.044,mask)
  endShell(p,.168,.021,.061,1.096,mask)
  // Lower collision shield and rolled metal kickplate.
  plate(p,0,1.241,2.886,.444,.119,.117,.085,edge)
  plate(p,0,1.294,2.861,.265,.064,.201,.006,M.steel)
  box(p,2.702,.073,.074,0,1.056,.193,shadow,.017)
  for(const s of [-1,1]) {
    const x=.906*s
    // Corner pillars and the edges on either side of the molded end shell.
    box(p,.046,2.079,.034,s*1.439,2.37,.144,mask,.012)
    box(p,.013,2.187,.011,s*1.494,2.197,.033,edge)
    if(!cab) {
      // Half of the inter-car guard, spring gate and transfer footplate.
      for(const x of [.559,1.301]) {
        rod(p,[s*x,1.39,.284],[s*x,2.573,.284],.021,railing)
        for(const y of [1.403,2.551])rod(p,[s*x,y,.181],[s*x,y,.294],.022,edge)
      }
      box(p,.153,1.086,.094,s*1.309,1.982,.275,seal,.013)
      for(let j=0;j<5;j++) {
        const y=1.545+j*.198
        rod(p,[s*1.317,y,.301],[s*1.364,y,.381],.022,shadow,10)
        disc(p,s*1.364,y,.401,.022,.046,shadow,10)
        disc(p,s*1.334,y,.335,.034,.027,edge,12)
      }
      box(p,.355,.478,.021,s*.954,1.888,.199,edge)
      for(let j=0;j<9;j++)box(p,.284,.018,.018,s*.954,1.709+j*.044,.214,shadow)
      for(const y of [1.361,2.897,3.192])box(p,.358,.017,.015,s*.96,y,.195,satin)
      continue
    }
    plate(p,x,2.557,.839,1.244,.152,.187,.019,glassEdge)
    plate(p,x,2.557,.805,1.208,.144,.204,.011,seal)
    plate(p,x,2.557,.733,1.132,.114,.216,.005,darkGlass)
    // Glass covers sit proud of the dark backing, with a second reflective surface.
    plate(p,x,2.557,.717,1.118,.111,.222,.003,M.glass)
    rod(p,[s*1.169,1.941,.258],[s*.833,2.612,.258],.012,seal)
    rod(p,[s*.619,2.274,.273],[s*1.026,2.951,.273],.014,M.black)
    rod(p,[s*.641,2.282,.253],[s*1.04,2.949,.253],.008,edge)
    disc(p,s*1.169,1.954,.241,.036,.049,shadow)
    // Three-element lamp cluster with separate reflector bowls.
    plate(p,s*1.024,1.687,.643,.332,.127,.186,.029,seal)
    const lampX=s*1.132, auxX=s*.831
    disc(p,lampX,1.687,.224,.142,.036,edge)
    disc(p,lampX,1.687,.245,.118,.017,shadow)
    disc(p,lampX,1.687,.258,.101,.022,M.chrome)
    disc(p,lampX,1.687,.273,.087,.012,lead?headlight:glassEdge)
    disc(p,auxX,1.687,.226,.092,.038,edge)
    disc(p,auxX,1.687,.249,.078,.019,glassEdge)
    disc(p,auxX,1.687,.265,.061,.018,lead?stop:tailRed)
    glow(p,auxX,1.687,.29,lead?.414:.54,lead?'#ff4514':'#ff1b06',.35)
    if(lead)glow(p,lampX,1.687,.309,.865,'#fffee0',.529)
    for(let i=0;i<2;i++){
      const bx=s*(1.086+i*.144)
      disc(p,bx,3.278,.203,.052,.035,seal,18)
      disc(p,bx,3.278,.224,.036,.01,i===1?(lead?stop:tailRed):metal('#872819',.23,.11),18)
    }
    box(p,.032,.466,.063,s*.535,1.586,.225,satin,.012)
    for(const y of [1.381,1.791])box(p,.074,.04,.047,s*.536,y,.212,edge)
    for(const xx of [.65,1.201])disc(p,xx*s,1.277,.211,.019,.014,shadow,8)
  }
  // Emergency end door.
  plate(p,0,2.162,.925,2.106,.054,.198,.052,seal)
  plate(p,0,2.162,.876,2.057,.043,.251,.013,satin)
  plate(p,0,2.19,.817,1.944,.037,.264,.026,cab?endBlack:edge)
  plate(p,0,2.551,.622,1.071,.131,.289,.024,seal)
  plate(p,0,2.551,.553,.996,.101,.313,.007,darkGlass)
  plate(p,0,2.551,.533,.976,.094,.321,.003,M.glass)
  for(const y of [1.336,2.782]) {
    box(p,.081,.162,.051,-.405,y,.29,edge,.014)
    cyl(p,.018,.193,-.429,y,.318,satin,10)
  }
  box(p,.092,.168,.031,.306,1.854,.304,M.iron)
  box(p,.147,.033,.038,.264,1.864,.335,satin,.009)
  panel(p,.23,.073,-.06,1.668,.292,d.caution)
  box(p,.88,.059,.167,0,1.138,.27,satin,.01)
  for(const y of [1.354,1.416])box(p,.472,.017,.017,0,y,.301,edge)
  if(cab) {
    disc(p,0,3.46,.21,.247,.036,seal,48)
    panel(p,.451,.451,0,3.46,.236,d.line,0,0,.48)
    panel(p,.185,.185,-.631,3.291,.193,d.badge)
    placard(p,.271,.102,.713,3.279,.193,d.number)
  } else {
    placard(p,.369,.14,0,3.441,.195,d.number)
    box(p,1.067,.055,.174,0,1.099,.337,shadow)
    box(p,.916,.032,.116,0,1.144,.366,edge)
    for(let k=-4;k<=4;k++)box(p,.029,.005,.107,k*.09,1.162,.366,satin)
  }

  // Coupler pocket and removable air hose connections.
  box(p,2.18,.153,.316,0,.952,.042,edge,.025)
  box(p,.633,.308,.315,0,.737,.057,shadow,.022)
  box(p,.361,.201,.364,0,.699,.184,bogie,.025)
  box(p,.462,.191,.125,0,.706,.357,M.iron,.021)
  box(p,.185,.059,.028,.085,.714,.41,seal)
  for(const s of [-1,1]){
    box(p,.303,.166,.191,s*.713,.812,.081,shadow)
    disc(p,s*.677,.816,.184,.061,.105,bogie,16)
    disc(p,s*.677,.816,.241,.044,.013,seal,16)
    rod(p,[s*.721,.796,.226],[s*.632,.542,.165],.028,seal)
    rod(p,[s*.632,.542,.165],[s*.419,.513,.143],.026,seal)
    rod(p,[s*.419,.513,.143],[s*.259,.697,.157],.024,seal)
  }
}


function truck(g) {
  box(g,2.81,.243,1.483,0,.695,0,bogie,.02)
  for(const axle of [-.996,.996]){
    disc(g,axle,.358,0,.092,1.915,bogie,18)
    disc(g,axle,.358,0,.198,.439,shadow,28)
    for(const s of [-1,1]){
      const axleHub=group(g,axle,.358,s*.718)
      if(s<0)axleHub.rotation.y=pi
      for(const [r,d,z,m] of [
        [.38,.021,-.073,bogie],[.358,.139,0,rim],[.329,.017,.072,bogie],
        [.259,.012,.081,shadow],[.137,.155,.128,bogie],[.109,.113,.244,M.iron]
      ])disc(axleHub,0,0,z,r,d,m,r>.24?32:16)
      // Axle box, bearings and fasteners.
      box(axleHub,.397,.339,.206,0,.007,.341,bogie,.022)
      disc(axleHub,0,.007,.447,.137,.05,shadow,16)
      disc(axleHub,0,.007,.486,.104,.033,bogie,12)
      for(let i=0;i<4;i++){
        const a=i*half+.785
        disc(axleHub,Math.cos(a)*.103,.007+Math.sin(a)*.103,.493,.019,.03,edge,6)
      }
      box(axleHub,.334,.085,.155,0,.209,.357,shadow)
      for(let i=0;i<6;i++)cyl(axleHub,.111,.028,0,.261+i*.038,.347,bogie,10)
    }
  }
  for(const s of [-1,1]){
    box(g,2.861,.203,.216,0,.781,s*1.042,bogie,.017)
    box(g,1.267,.266,.164,0,.498,s*1.054,shadow,.015)
    box(g,1.612,.117,.196,0,.425,s*1.072,M.iron,.011)
    for(const x of [-.603,.603]) {
      box(g,.178,.268,.152,x,.616,s*1.063,bogie)
      rod(g,[x*.637,.398,1.202*s],[x*1.425,.778,1.202*s],.039,M.iron)
      rod(g,[x*.637,.398,1.202*s],[x*1.103,.648,1.202*s],.046,edge)
      for(const y of [.488,.609,.754])disc(g,x,y,s*1.208,.028,.043,bogie,8)
    }
    cyl(g,.27,.203,0,.732,s*.973,seal,16)
    cyl(g,.287,.037,0,.648,s*.973,edge,16)
    box(g,.381,.114,.126,0,.333,s*1.147,shadow)
    for(let i=0;i<3;i++)box(g,.045,.067,.041,.095*(i-1),.331,s*1.223,bogie)
  }
}
function underframe(p) {
  for(const s of [-1,1]){
    truck(group(p,s*6.247,0,0))
    box(p,17.398,.209,.202,0,.977,s*1.193,shadow)
    box(p,17.427,.024,.298,0,.892,s*1.194,edge)
    for(let j=0;j<3;j++)rod(p,[-5.687,.909+j*.042,1.36*s],[5.687,.909+j*.042,1.36*s],.019,shadow)
    for(let j=-7;j<=7;j++)box(p,.042,.07,.129,j*.783,.948,s*1.349,edge)
    for(const [i,x] of [-3.593,-1.727,.068,2.057,3.721].entries()){
      const w=[1.765,1.705,1.61,1.973,1.153][i]
      const mat=i%2===0?bogie:M.iron
      const z=s*(i===2?1.096:1.219)
      box(p,w,.592,.769,x,.643,z-s*.392,mat,.017)
      box(p,w-.051,.526,.025,x,.644,z,shadow,.009)
      for(const sign of [-1,1]){
        const cx=x+sign*(w-.055)*.25
        box(p,(w-.09)*.5,.49,.035,cx,.643,z+s*.021,mat,.008)
        if(i%2===0){
          for(let j=0;j<7;j++)box(p,(w-.397)*.5,.023,.011,cx,.497+j*.047,z+s*.044,seal)
        }else{
          box(p,.175,.033,.022,cx,.7,z+s*.043,seal)
          box(p,.131,.014,.022,cx,.685,z+s*.054,edge)
        }
        for(let y of [.455,.832])disc(p,cx+.179,y,z+s*.046,.014,.012,edge,6)
      }
      for(const sign of [-1,1])box(p,.058,.118,.069,x+sign*w*.366,.879,z+s*.049,edge)
    }
  }
}
// One B-division car with its coupled length measured along the local X axis.
export function makeTrain(parent,role='lead') {
  const cabSign=role==='lead'?1:role==='tail'?-1:0
  const car=group(parent)
  car.name='9468 · Q Broadway Express'
  const art=decals()
  roof(car)
  interior(car,cabSign,art)
  underframe(car)
  for(const s of [-1,1]){
    const wall=group(car)
    if(s<0)wall.rotation.y=pi
    side(wall,art,s*cabSign)
    const end=group(car,s*shellEnd,0,0)
    end.rotation.y=s*half
    face(end,s===cabSign?role:'middle',art)
  }
  return car
}


