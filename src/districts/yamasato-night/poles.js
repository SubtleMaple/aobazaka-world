import * as T from 'three'
import { M, box, cable, cyl, freeze, group, lamp, mesh, metal, paint, random, rod, surface } from './kit.js'

const steel = metal('#747977', .58, .48)
const bracket = metal('#535658', .62, .41)
const steelEdge = metal('#999991', .52, .44)
const tin = metal('#868a81', .67, .21)
const porcelain = metal('#b9bca9', .35, .03)
const rubber = metal('#232429', .79, .08)
const jacket = metal('#181922', .69, .05)
const concrete = surface('Spun concrete', '#acaba3', .91, .01, M.floor.map, [1.08, 2.9], .003)

// A faded, helical reflector sleeve wrapped around the lower shaft.
const stripes = new T.MeshStandardMaterial({
  roughness:.78, metalness:.03,
  map:paint(512,512,(c,w,h)=>{
    const r=random(219)
    c.fillStyle='#26282a'
    c.fillRect(0,0,w,h)
    c.transform(1,-.75,0,1,0,0)
    for(let y=0;y<h*2;y+=128) {
      c.fillStyle='#dbc16e'
      c.fillRect(0,y,w,61)
      c.fillStyle='#c1a35a'
      c.fillRect(0,y+61,w,4)
    }
    c.resetTransform()
    for(let i=0;i<7200;i++){
      c.fillStyle=i%5 ? '#342d261b' : '#fff1c320'
      c.fillRect(r()*w,r()*h,r()*2,r()*9)
    }
    c.fillStyle='#26262985'
    for(const x of [0,128,256,384]) c.fillRect(x,0,3,h)
  })
})

const radius = (y,h) => .178 - .068*y/h
function band(p,h,y,width=.059,mat=bracket) {
  const r=radius(y,h)+.015
  cyl(p,r,width,0,y,0,mat,16)
  box(p,.075,width+.008,.06,.01,y,r,mat)
  cyl(p,.016,.09,.015,y,r+.01,steelEdge,6).rotation.z=Math.PI/2
}

function shaft(p,h,index) {
  const foot=index===2 ? 0 : .16
  mesh(p,new T.CylinderGeometry(.11,.178,h,20),0,h/2,0,concrete)
  cyl(p,.118,.047,0,h,0,steel,20)
  cyl(p,.094,.02,0,h+.027,0,bracket,20)
  cyl(p,.201,.225,0,foot+.073,0,concrete,20)
  cyl(p,.183,.035,0,foot+.202,0,bracket,20)
  if(index!==1) {
    mesh(p,new T.CylinderGeometry(.178,.186,1.095,24,1,true),0,foot+.85,0,stripes)
    for(const y of [.303,1.398]) cyl(p,.188,.038,0,foot+y,0,rubber,20)
  }
  // Staggered maintenance steps, through-bolts and cable clamps.
  for(let i=0,y=3.27;y<h-1.3;i++,y+=.56){
    const side=i%2 ? 1 : -1
    const x=side*radius(y,h)
    rod(p,[x*.92,y,0],[x+side*.17,y,0],.014,bracket)
    rod(p,[x+side*.17,y,0],[x+side*.17,y+.039,0],.014,steel)
    rod(p,[x*.95,y,0],[x+side*.031,y,0],.032,steelEdge,6)
  }
  for (const y of [1.87,2.27,4.32,6.32,h-1.07]) band(p,h,y)
  // Small weatherproof switching cabinet and a plate with rivets.
  const q=group(p)
  q.rotation.y=index===2 ? -.72 : .73
  box(q,.332,.464,.187,0,2.07,.247,tin,.018)
  box(q,.315,.437,.019,0,2.07,.345,bracket)
  box(q,.302,.422,.021,0,2.07,.359,steel,.006)
  box(q,.355,.031,.228,0,2.31,.254,steelEdge)
  box(q,.043,.12,.032,.101,2.054,.385,rubber)
  box(q,.177,.096,.009,-.033,2.174,.373,porcelain)
  for(let j=0;j<3;j++) box(q,.142-j*.019,.011,.006,-.033,2.194-j*.023,.381,bracket)
  for(let j=0;j<5;j++) box(q,.148,.012,.016,-.043,1.915+j*.024,.375,bracket)
  for(const s of [-1,1]) {
    for(const y of [1.878,2.26]) cyl(q,.011,.013,s*.12,y,.374,steelEdge,6).rotation.x=Math.PI/2
    const x=s*.074
    cable(q,[[x,foot,.174],[x,1.53,.174],[x,1.69,.221],[x,1.86,.241]],.022,bracket,9)
    cyl(q,.036,.065,x,1.821,.24,rubber)
  }
  const conduit=[[.19,foot,0],[.175,2.61,0],[.162,4,0],[.147,6.52,0],[.15,h-2.07,0]]
  cable(p,conduit,.021,bracket,12)
  const toward=index===2 ? -1 : 1
  cable(p,[[.18,2.46,0],[.222,2.54,.165],[.23*toward,2.46,.241],[.171*toward,2.15,.23]],.014,jacket,10)
}

function insulator(p,x,y,z,small=false) {
  const unit=group(p,x,y,z)
  if(small) unit.scale.setScalar(.77)
  cyl(unit,.032,.24,0,.122,0,bracket,8)
  cyl(unit,.057,.182,0,.153,0,porcelain,12)
  for (let k=0;k<3;k++)
    mesh(unit,new T.CylinderGeometry(.056,.088,.038,12),0,.102+k*.053,0,porcelain)
  cyl(unit,.058,.039,0,.25,0,rubber,12)
  cyl(unit,.071,.032,0,.282,0,porcelain,12)
  cyl(unit,.037,.07,0,.3,0,bracket,8)
}

// The crossarms point perpendicular to the cable run. Each returns the
// wire anchors in world units so all spans terminate on the fittings.
function crossarm(p,pole,y,angle,extent,small=false) {
  const q=group(p,0,y,0)
  q.rotation.y=angle
  const z=.153
  band(p,pole.h,y,.106,steel)
  box(q,extent*2+.19,.111,.103,0,0,z,steel)
  for (const v of [-1,1]) box(q,extent*2+.22,.015,.126,0,v*.054,z,steelEdge)
  box(q,.19,.148,.171,0,0,z,bracket)
  const points=[]
  for(const s of [-1,1]){
    const x=s*extent
    rod(q,[s*.064,-.52,.062],[x*.84,-.055,z],.025,bracket,6)
    insulator(q,x,.062,z,small)
    cyl(q,.029,.026,x,-.075,z,steelEdge,6)
    points.push([
      pole.x+x*Math.cos(angle)+z*Math.sin(angle),
      y+.062+(small ? .235 : .306),
      pole.z-x*Math.sin(angle)+z*Math.cos(angle)
    ])
  }
  return points
}

function transformer(p,h) {
  const q=group(p,.485,6.78,-.037)
  for(const y of [-.311,.31]){
    band(p,h,6.78+y,.119)
    box(q,.59,.082,.22,-.136,y,0,bracket)
  }
  rod(q,[-.4,-.87,0],[.08,-.334,0],.039,bracket)
  cyl(q,.306,.79,0,0,0,tin,24)
  for(const y of [-.38,-.308,.304,.389]) cyl(q,.322,.041,0,y,0,steel,24)
  cyl(q,.34,.044,0,.414,0,steelEdge,24)
  for(const x of [-.16,.16]){
    insulator(q,x,.44,0,true)
    cable(q,[[x,.68,0],[x,.857,0],[x+.13,1,.1],[x+.09,1.27,.22],[-.24,1.66,.252],[-.45,1.81,.172]],.014,jacket,16)
  }
  for(let i=0;i<11;i++){
    const a=i*.34-.34
    const rib=box(q,.018,.475,.067,.302*Math.sin(a),0,.302*Math.cos(a),steel)
    rib.rotation.y=a
  }
  for(const s of [-1,1]) {
    rod(q,[.09*s,.1,.26],[.09*s,.1,.385],.04,porcelain)
    cable(q,[[.09*s,.1,.382],[.09*s,.04,.433],[.1*s,-.35,.42],[-.185,-.52+s*.062,.23],[-.364,-.145,.113]],.019,rubber,12)
  }
  box(q,.175,.145,.016,0,.033,.34,bracket)
  box(q,.135,.064,.01,0,.043,.352,porcelain)
}

// Cast metal, rolled lip and an opal, low-pressure discharge lamp.
// Real illumination is supplied separately in the scene lighting module.
function streetLamp(p,h,s,offset,y) {
  const q=group(p)
  if(s<0) q.rotation.y=Math.PI
  for (const t of [-.86,-.49]) band(q,h,y+t,.092)
  box(q,.103,.581,.151,.159,y-.679,0,bracket,.012)
  cable(q,[[.17,y-.772,0],[.335,y-.62,0],[.7,y-.24,0],[1.01,y+.016,0],
    [offset-.36,y+.253,0],[offset-.09,y+.262,0],[offset,y+.218,0],[offset,y+.145,0]],.042,steel,26)
  rod(q,[.16,y-.894,0],[.731,y-.21,0],.019,bracket)
  cable(q,[[.155,y-.57,.043],[.24,y-.49,.052],[.58,y-.245,.048],[.96,y+.057,.046],
    [offset-.36,y+.296,.033],[offset,y+.25,.028],[offset,y+.18,.028]],.013,rubber,18)
  const head=group(q,offset,y,0)
  cyl(head,.091,.094,0,.174,0,bracket,16)
  const shade = mesh(head,new T.CylinderGeometry(.128,.25,.117,20),0,.115,0,steel)
  shade.scale.x=1.58
  const rim=cyl(head,.259,.037,0,.05,0,steelEdge,24)
  rim.scale.x=1.59
  const gasket=cyl(head,.24,.018,0,.024,0,rubber,24)
  gasket.scale.x=1.55
  const light=lamp(s>0 ? '#ffda90' : '#ffe2a5',s>0?3.4:2.5)
  const lens=mesh(head,new T.SphereGeometry(1,24,10),0,.012,0,light)
  lens.scale.set(.351,.123,.215)
}

function hang(root,a,b,sag,r,bind=false) {
  const at = t=>[
    a[0]+(b[0]-a[0])*t,
    a[1]+(b[1]-a[1])*t-4*sag*t*(1-t),
    a[2]+(b[2]-a[2])*t
  ]
  cable(root,Array.from({length:11},(_,i)=>at(i/10)),r,jacket,40)
  if(bind) for(let i=1;i<13;i++){
    const t=i/13
    rod(root,at(t-.0022),at(t+.0022),r*1.37,steel,8)
  }
}

export function makePoles(root) {
  const net=group(root)
  net.name='山道 · overhead distribution'
  const sites=[
    {x:-2,z:8.65,h:9.74},
    {x:1.24,z:-6.65,h:10.36},
    {x:7.8,z:-3.3,h:9.38}
  ]
  const posts=sites.map(({x,h,z},i)=>{
    const p=group(net,x,0,z)
    shaft(p,h,i)
    return p
  })
  const lineAngle=-Math.atan2(3.24,15.3)
  const arms=[0,1].map(i=>{
    const p=posts[i], pole=sites[i]
    const anchors=crossarm(p,pole,pole.h-.591,lineAngle,1.023)
    insulator(p,0,pole.h+.04,0)
    anchors.push([pole.x,pole.h+.346,pole.z])
    const level=7.6+i*.54
    band(p,pole.h,level,.15)
    box(p,.473,.116,.136,.227,level,0,bracket)
    for(const [x,dy,r] of [[.375,0,.052],[.375,-.127,.036]]){
      cyl(p,r,.126,x,level+dy,0,steelEdge).rotation.x=Math.PI/2
      anchors.push([pole.x+x,level+dy,pole.z])
    }
    box(p,.042,.205,.123,.435,level-.064,0,steel)
    cable(p,[[.15,pole.h-2.07,0],[.2,level+.31,.06],[.377,level+.23,.119],[.375,level,.075]],.025,rubber,12)
    return anchors
  })
  const sag=[.59,.66,.63,.642,.66], gauges=[.021,.022,.018,.04,.018]
  for(let i=0;i<sag.length;i++) hang(net,arms[0][i],arms[1][i],sag[i],gauges[i],i===3)

  const branchAngle=Math.atan2(6.56,3.35)
  const a=crossarm(posts[1],sites[1],8.7,branchAngle,.673,true)
  const b=crossarm(posts[2],sites[2],8.7,branchAngle,.673,true)
  for(let i=0;i<2;i++) hang(net,a[i],b[i],.384+.037*i,.022)
  transformer(posts[1],sites[1].h)
  streetLamp(posts[0],sites[0].h,1,1.84,5.73)
  streetLamp(posts[2],sites[2].h,-1,1.38,5.96)
  return freeze(net)
}
