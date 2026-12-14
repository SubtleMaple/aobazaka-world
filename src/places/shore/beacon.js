import * as T from 'three'
import {mesh,box,cyl,group,rod,freeze,paint,lamp,glow,metal,HALF,M} from '../../kit.js'
import {practical,glass,badge,board,rectangle,line,text} from '../../world/graphics.js'
import {streetlamp} from '../../world/streetkit.js'
import {brass} from '../../world/joinery.js'
import {lifeRing} from './quay.js'
import {TOWER,PIER_Y,TOWER_RISE} from './plan.js'

const [x,z]=TOWER,y=PIER_Y,H=TOWER_RISE
const pi=Math.PI,tau=2*pi,N=32,A=tau/N,dy=H/(N*2),galleryInner=3.334
const red='#cf3828',cherry='#9a291c',white='#e9e5d8',cement='#8c908e',pumice='#b7b7a6'
const brassBlue='#254458',turquoise='#236473',ink='#292e38',steel=metal('#939c9e')
const warm=practical('#ffe6b9',1.821),lantern=lamp('#ffffc9',4.951),pane=glass('#b7e5ef',.16)
const pt=(a,r,h)=>[r*Math.sin(a),h,r*Math.cos(a)]
const xz=(a,r)=>[r*Math.sin(a),r*Math.cos(a)]
const bearing=(u,v)=>(Math.atan2(u,v)+tau)%tau
function sector(p,inner,outer,a,b,h,d,color,n=3){
  // Solid curved floor slab, beveled by a second, narrower nosing.
  // Close a full gallery around a real hole. Joining both contours at
  // zero degrees would extrude two radial walls across the same seam.
  const poly=new T.Shape(),ring=b-a===tau
  const last=ring?n-1:n
  for(let k=0;k<=last;k++){
    const t=a+(b-a)*k/n
    poly[k?'lineTo':'moveTo'](outer*Math.sin(t),-outer*Math.cos(t))
  }
  const rim=ring?new T.Path():poly
  for(let k=last;k>=0;k--){
    const t=a+(b-a)*k/n
    rim[ring&&k===last?'moveTo':'lineTo'](inner*Math.sin(t),-inner*Math.cos(t))
  }
  if(ring){
    rim.closePath()
    poly.holes.push(rim)
  }
  poly.closePath()
  const piece=new T.ExtrudeGeometry(poly,{depth:d,bevelEnabled:false,steps:1})
  piece.rotateX(-HALF)
  return mesh(p,piece,0,h-d,0,color)
}
function fence(p,n,r,h,lo,hi,count,color,base=h-.19,thick=.04){
  const post=a=>{
    cyl(p,.048,1.159,...pt(a,r,h+.529),color,8)
    cyl(p,.086,.104,...pt(a,r,h+.046),steel,8)
  }
  for(let j=0;j<count;j++){
    const a=lo+(hi-lo)*j/count,b=lo+(hi-lo)*(j+1)/count
    for(const v of [.176,.561,1.041])rod(p,pt(a,r,h+v),pt(b,r,h+v),v>1?.047:.023,color,7)
    post(a)
    n.rail(...xz(a,r),...xz(b,r),thick,base,h+1.1)
  }
  if(hi-lo<tau-.001)post(hi)
}
function pier(ctx,p,n){
  const d=-4.39-z-4.604,v=4.604+d*.5
  box(p,4.533,3.399,d-.022,0,-1.751,v,'#697072')
  box(p,4.569,.271,d,0,-.157,v,cement)
  n.floor(0,v,4.52,d,0,'stone')
  for(let j=0;j<26;j++){
    const q=v+((j+.5)/26-.5)*d
    box(p,4.47,.039,d/26-.017,0,-.019,q,[pumice,'#a19e8f','#ada998'][j%3])
    for(const s of [-1,1]){
      box(p,.066,.019,d/26-.025,s*1.572,.006,q,'#f7df9f')
      box(p,.294,.25,d/26-.021,s*2.128,.092,q,cement)
      if(j%3===1)box(p,.174,.088,.121,s*1.982,.132,q,warm)
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const u=s*2.133,b=v+d*.5-i*2.104
      cyl(p,.072,1.061,u,.586,b,brassBlue,8)
      cyl(p,.084,.101,u,1.081,b,i%2?white:red,9)
      if(i%5===2){
        cyl(p,.139,.483,u,1.362,b,warm,10)
        cyl(p,.179,.081,u,1.624,b,brassBlue,12)
        ctx.lamp(x+u,y+1.279,z+b,'#ffda92',1.372,5.107,1.24)
        if(s===1&&i!==7)lifeRing(p,u-.236,1.192,b,-1,false)
      }
    }
    for(const h of [.514,1.029])rod(p,[2.134*s,h,5.381],[2.134*s,h,v+d*.5],.041,brassBlue,8)
    n.rail(2.134*s,5.382,2.134*s,v+d*.5,.089,-.49,1.16)
    for(let j=0;j<17;j++){
      const b=6.11+j*1.805
      const o=mesh(p,new T.TorusGeometry(.39,.128,7,12),s*2.364,-1.326,b,M.rubber);o.rotation.y=HALF
      box(p,.184,2.9,.286,s*2.264,-1.536,b,ink)
      rod(p,[2.277*s,-.189,b-.224],[2.41*s,-1.029,b],.031,steel,7)
      if(j%3===1)box(p,.208,.321,.363,s*2.319,-.489,b,red)
    }
  }
  const sign=paint(925,364,(c,w,h)=>{
    rectangle(c,0,0,w,h,white);rectangle(c,9,9,w-18,h-18,brassBlue)
    for(let j=0;j<4;j++)rectangle(c,90+j*7,238-j*51,121-j*14,54,j%2?red:white)
    rectangle(c,99,39,103,46,'#ffcc46')
    for(let i=0;i<2;i++)line(c,[[110+i*80,26],[110+i*80,83]],white,7)
    line(c,[[73,79],[223,79]],white,13)
    text(c,'水ノ宮灯台',563,105,88,white,574)
    text(c,'MIZUNOMIYA  LIGHTHOUSE',562,192,35,'#f5be73',574)
    text(c,'展 望 回 廊   ま で   64 段',563,282,38,white,591)
  })
  for(const u of [1.16,2.172])cyl(p,.046,2.558,u,1.161,v+d*.5+.686,brassBlue,9)
  board(p,1.491,.578,1.666,2.247,v+d*.5+.732,sign,0,.513)
  n.block(1.656,v+d*.5+.699,1.132,.116,-.362,2.395)
  streetlamp(ctx,ctx.root,x-2.894,-3.852,2,1,3.217)
}
function drum(ctx,p,n){
  const w=2*3.532*Math.tan(A/2)
  for(let j=0;j<N;j++){
    const t=j*A,g=group(p)
    g.rotation.y=t
    const entry=j<2||j===N-1
    const openings=[]
    const slice=(from,to,m,d=.328,r=3.535)=>box(g,w+(d<.3?.112:.097),to-from,d,0,(to+from)/2,r,m)
    const band=(u,v)=>{
      for(const [h,cap,tint] of [[-.188,.21,cement],[.21,3.72,white],[3.72,6.96,red],[6.96,9.421,white],[9.421,H-.267,red]]){
        const start=Math.max(u,h),end=Math.min(v,cap)
        if(end>start+.001)slice(start,end,tint)
      }
    }
    if([4,8,12,16,20,24,28].includes(j)){
      let bottom=-.062
      for(let k=0;k<2;k++){
        const h=.815+dy*(j+k*N)
        // Windows and stair lights need the full height of their mounting wall.
        if(h+1.398>H-.272)break
        openings.push([h-.063,h+1.398])
        band(bottom,h)
        box(g,.762,.126,.521,0,h,3.582,pumice)
        box(g,.682,.112,.416,0,h+1.342,3.558,brassBlue)
        box(g,.741,1.294,.026,0,h+.68,3.535,pane)
        for(const s of [-1,1])box(g,.066,1.366,.378,s*.327,h+.673,3.534,brassBlue)
        box(g,.679,.047,.092,0,h+.816,3.536,steel)
        box(g,.036,1.295,.078,0,h+.678,3.536,steel)
        bottom=h+1.34
      }
      band(bottom,H)
    }else band(entry?2.887:-.281,H)
    if(!entry){
      slice(.063,.315,cement,.26,3.685)
      slice(.552,.653,pumice,.135,3.699)
    }
    for(const high of [3.654,6.996,9.437]){
      if(!openings.some(([a,b])=>a<high+.087&&b>high))slice(high,high+.087,high===6.996?cherry:white,.109,3.739)
    }
    if(j%2===1){
      box(g,.17,.874,.119,0,9.764,3.741,cherry)
      box(g,.227,1.257,.153,0,9.875,4.153,cherry).rotation.x=.753
      box(g,.217,1.206,.105,0,9.948,4.084,red).rotation.x=.753
    }
    if(j%4===2){
      const h=dy*j+2.033
      for(const b of [h,h+H/2]){
        if(b+.256>H-.272)continue
        cyl(g,.118,.428,0,b,3.217,warm,10)
        for(const q of [-1,1])cyl(g,.149,.063,0,b+q*.21,3.217,brassBlue,10)
        box(g,.09,.512,.144,0,b,3.337,brassBlue)
        const [u,v]=xz(t,2.922)
        ctx.lamp(x+u,y+b,z+v,'#ffd59c',.613,3.49,1.226)
      }
    }
    // Only the ground-level entrance is open. The second turn of the
    // spiral passes the same sector behind a solid wall.
    n.rail(...xz(t-A/2,3.537),...xz(t+A/2,3.537),.186,entry?2.887:-.187,H-.052)
  }
  for(const s of [-1,1]){
    box(p,.113,2.923,.482,s*.989,1.47,3.498,red)
    box(p,.21,3.097,.131,s*1.091,1.532,3.679,cherry)
    box(p,.218,.43,.19,s*1.085,2.198,3.811,warm,.021)
    for(let k=0;k<4;k++)box(p,.227,.031,.201,s*1.085,2.014+k*.126,3.826,ink)
    n.block(s*1.048,3.462,.189,.465,-.25,2.977)
    ctx.lamp(x+s*1.23,y+2.175,z+4.121,'#ffd09b',.914,4.384,1.137)
  }
  box(p,2.644,.142,1.067,0,2.881,3.914,brassBlue)
  box(p,2.697,.055,1.112,0,2.977,3.911,red)
  for(const u of [-.669,.669])box(p,.068,.326,.251,u,3.321,3.682,brassBlue)
  board(p,1.962,.534,0,3.342,3.817,badge('水ノ宮灯台','MIZUNOMIYA   /   1958',ink,'#ecbd69',{mincho:true,ratio:3.71}),0,.592,false,brass,.057)
  board(p,1.397,.462,0,1.692,1.545,badge('展望回廊  →','OBSERVATION DECK',turquoise,white,{ratio:3.1}),0,.639)
  ctx.lamp(x,2.146,z+2.532,'#ffe0af',.86,4.533)
  n.cover(0,0,6.75,6.75,H-.16,-.287,'tower')
}
function helix(ctx,p,n){
  // Each point in the tower can contain several real floors. Sample the
  // continuous slope that passes through the middle of each visible tread.
  for(let lap=0;lap<2;lap++){
    n.floor(0,0,6.889,6.889,(u,v)=>{
      const r=Math.hypot(u,v)
      if(r<1.52||r>3.431)return -Infinity
      return H*.5*(lap+bearing(u,v)/tau)
    },'stone',dy)
  }
  // Terminate the shaft inside the lantern base, below the final tread.
  cyl(p,1.512,H-.006,0,(H-.006)/2,0,'#39606b',32)
  for(let j=0;j<32;j++){
    const t=j*A
    n.rail(...xz(t,1.617),...xz(t+A,1.617),.048,-.1,H+1.9)
    if(j%4===0){
      cyl(p,.074,H,...pt(t,1.511,H*.5),brassBlue,8)
      for(let l=0;l<2;l++){
        const h=dy*(j+l*N)+2.678
        if(h+.067<H)cyl(p,.098,.134,...pt(t,1.514,h),brass,10)
      }
    }
  }
  // The rising rail needs shared rings along its length. Separate cylinders
  // leave a V-shaped opening at every bend when viewed from the steps.
  const rail=new T.Curve(),startY=dy+.804,radius=1.671
  rail.getPoint=(t,out=new T.Vector3())=>out.set(...pt(2*tau*t,radius,startY+H*t))
  mesh(p,new T.TubeGeometry(rail,N*6,.041,10),0,0,0,brass)
  const cap=new T.SphereGeometry(.044,12,8)
  for(const y of [startY,H+startY])mesh(p,cap,0,y,radius,brass)
  for(let i=0;i<64;i++){
    const t=i*A,h=(i+1)*dy
    // The last two treads meet the gallery. Share its two chords per tread
    // so that the top step and the red slab stop at exactly the same edge.
    sector(p,1.49,i>=62?galleryInner:3.426,t,t+A,h,.216,i%2?'#aba99e':'#bdb8a8',i>=62?2:3)
    // Project the nosing over the riser and stop the side inlays at its rear.
    sector(p,1.643,i>=62?3.33:3.345,t-.004,t+.023,h+.007,.032,i%8?white:'#f6b342',1)
    for(const r of [1.766,3.19])sector(p,r,r+.033,t+.023,t+A-.001,h+.005,.015,brassBlue,2)
    if(i%2===0){
      const a=t+.046,top=.804+dy*.046/A-.014
      cyl(p,.035,top+.041,...pt(a,radius,h+(top-.041)/2),brassBlue,10)
    }
    if(i%8===4){
      const g=group(p);g.rotation.y=t
      box(g,.182,.337,.166,0,h+1.573,1.52,brassBlue)
      board(g,.517,.529,0,h+1.573,1.608,badge(String(i).padStart(2,'0'),'/ 64',brassBlue,white,{ratio:1}),0,.326,false,brass,.033)
    }
  }
  cyl(p,.035,startY+.027,0,H+(startY-.055)/2,radius,brassBlue,10)
  const start=-.569
  n.rail(...xz(start,1.583),...xz(start,3.437),.064,-.155,2.443)
  const no=group(p);no.rotation.y=start
  box(no,.161,2.906,1.875,0,1.421,2.476,brassBlue)
  board(no,.883,1.131,.101,1.527,2.5,badge('出口','EXIT',turquoise,white,{ratio:.78}),HALF,.374)
}
function platform(ctx,p,n){
  const r=5.95
  cyl(p,r,3.911,0,-1.962,0,'#787a74',48)
  cyl(p,r+.042,.346,0,-.176,0,pumice,48)
  cyl(p,r+.059,.383,0,-2.55,0,ink,48)
  n.floor(0,0,2*r,2*r,(u,v)=>Math.hypot(u,v)<r+.039?0:-Infinity,'stone')
  fence(p,n,5.78,0,.372,tau-.372,41,brassBlue)
  for(let j=0;j<32;j++){
    const t=A*j
    if(j===0)continue
    sector(p,4.785,4.825,t,t+A-.018,.003,.031,cement,2)
    sector(p,5.504,5.557,t,t+A-.018,.006,.021,red,3)
    if(j%6!==4)continue
    cyl(p,.085,1.322,...pt(t,5.691,.659),ink,8)
    cyl(p,.166,.425,...pt(t,5.691,1.527),warm,10)
    cyl(p,.19,.043,...pt(t,5.691,1.756),ink,10)
    const [u,v]=xz(t,5.461)
    ctx.lamp(x+u,y+1.552,z+v,'#ffdfac',1.22,5.16,1.367)
  }
  // Outer gallery and the last landing share a continuous deck. The
  // opening above the last half turn is kept clear for headroom.
  sector(p,galleryInner,4.831,0,tau,H,.272,red,2*N)
  // A small overhang hides the red backing when looking down over the
  // last riser. Both pieces use the same radius and the same chords.
  const lip=galleryInner-.008
  sector(p,lip,4.719,0,tau,H+.004,.137,pumice,2*N)
  sector(p,1.481,lip,0,pi,H+.004,.237,pumice,N)
  n.floor(0,0,9.851,9.851,(u,v)=>{
    const r=Math.hypot(u,v)
    return r<4.84&&(r>=galleryInner||u>=0)?H:-Infinity
  },'stone')
  fence(p,n,4.723,H,0,tau,44,white,H-.193)
  fence(p,n,3.442,H,pi,tau-.097,20,red,H-.171)
  const rail=group(p);rail.rotation.y=pi
  for(const h of [.176,.561,1.041])rod(rail,[0,H+h,1.469],[0,H+h,3.442],h>1?.047:.023,red,8)
  n.rail(0,-1.51,0,-3.442,.063,H-.184,H+1.132)
  for(const r of [1.684,2.514])cyl(p,.047,1.101,0,H+.55,-r,red,8)
  for(let j=0;j<12;j++){
    const a=j*tau/12,[u,v]=xz(a,4.626)
    cyl(p,.066,.726,u,H+.36,v,red,7)
    cyl(p,.087,.147,u,H+.799,v,warm,9)
    if(j%2===0)ctx.lamp(x+u,y+H+1.041,z+v,'#ffdda4',.562,3.803,1.134)
  }
}

function optic(ctx,p){
  const h=H+2.454
  cyl(p,1.492,1.157,0,H+.537,0,cherry,24)
  for(const [r,u,d,col] of [[1.59,.079,.177,red],[1.516,.223,.052,brass],[1.583,1.141,.136,red],
    [1.609,1.312,.131,brassBlue],[1.534,3.588,.144,red],[1.798,3.802,.267,cherry],[1.914,3.951,.093,red]]){
    cyl(p,r,d,0,H+u,0,col,32)
  }
  for(let j=0;j<16;j++){
    const t=j*tau/16
    cyl(p,.051,2.599,...pt(t,1.437,h),ink,8)
    if(j%2===0)rod(p,pt(t,1.461,H+1.356),pt(t+tau/16,1.461,H+3.546),.018,steel,7)
    const r=1.443
    for(const v of [1.462,2.125,2.809,3.391])rod(p,pt(t,r,H+v),pt(t+tau/16,r,H+v),.024,brassBlue,7)
  }
  mesh(p,new T.CylinderGeometry(1.422,1.422,2.261,16,1,true),0,h,0,pane)
  cyl(p,.315,2.483,0,h,0,brass,12)
  cyl(p,.667,1.581,0,h,0,lantern,24)
  for(let j=-9;j<=9;j++){
    const r=.788+.123*Math.cos(j*.163)
    cyl(p,r,.052,0,h+.094*j,0,j%5?warm:brass,18)
  }
  mesh(p,new T.CylinderGeometry(.281,1.871,1.028,32),0,H+4.464,0,red)
  for(let i=0;i<12;i++)rod(p,pt(i*tau/12,.235,H+5.026),pt(i*tau/12,1.872,H+3.969),.032,cherry,8)
  cyl(p,.312,.414,0,H+5.14,0,brassBlue)
  cyl(p,.049,2.117,0,H+5.882,0,ink,9)
  cyl(p,.091,.134,0,H+6.924,0,red)
  rod(p,[-.715,H+6.173,0],[.713,H+6.173,0],.038,brassBlue,8)
  for(const u of [-.472,.47])cyl(p,.044,.664,u,H+6.111,0,ink,8)
  ctx.lamp(x,y+h,z,'#ffecc2',2.136,7.231,1.119)
  const rotor=group(ctx.root,x,y+h,z)
  rotor.name='灯台・閃光'
  const flare=glow(rotor,0,0,0,8.89,'#fff1af',.967)
  flare.userData.animated=true
  for(const d of [-1,1]){
    const beam=new T.ShaderMaterial({
      uniforms:ctx.uni,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 uvB; varying vec3 n, eye;
        void main(){uvB=uv; n=normalMatrix*normal; eye=(modelViewMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 uvB; varying vec3 n,eye; uniform float clouds, streetLamps;
        void main(){
          float a=(1.-smoothstep(0.,1.,uvB.y))*abs(dot(normalize(eye),normalize(n)));
          gl_FragColor=vec4(1.,.891,.645,streetLamps*(.019+.066*clouds)*a*a*a);
        }`
    })
    const tube=mesh(rotor,new T.CylinderGeometry(4.986,.36,68,24,1,true),0,0,34.982*d,beam)
    tube.rotation.x=HALF*d
    tube.userData.skipSight=true
    tube.layers.set(1)
  }
  ctx.update.push((t,dt,feet)=>{
    const a=t*tau/17.912+.48
    rotor.visible=Math.hypot(feet.x-x,feet.z-z)<119
    rotor.rotation.y=a
    const towards=Math.cos(a-Math.atan2(feet.x-x,feet.z-z))**96
    flare.material.opacity=(.122+.878*ctx.uni.streetLamps.value)*(.51+.752*towards)
    flare.scale.setScalar(8.421+6.815*towards)
  })
}
export function lighthouse(ctx){
  const p=group(ctx.root,x,y,z)
  p.name='水ノ宮灯台・展望回廊'
  const n=ctx.nav.local([x,y,z,0],'水ノ宮灯台')
  pier(ctx,p,n)
  platform(ctx,p,n)
  drum(ctx,p,n)
  helix(ctx,p,n)
  optic(ctx,p)
  freeze(p)
}

