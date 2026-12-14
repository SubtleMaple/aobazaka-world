import * as T from 'three'
import {group, mesh, box, rod, cyl, metal, lamp, paint, panel} from './kit.js'

const TAU = Math.PI*2
const silver=metal('#dde3e1',.29,.69),gunmetal=metal('#484d57',.36,.45)
const rubber='#201d27',cream='#efe4c9',reflector=lamp('#ff4431',.69)
const amber=lamp('#ffa12d',.6)
const tube=(p,a,b,r,m,n=6)=>rod(p,a,b,r,m,n)

function bend(g,points,r,material,segments=12,sides=6){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  mesh(g,new T.TubeGeometry(path,segments,r,sides),0,0,0,material)
}
function disc(g,x,y,z,r,d,mat,n=16){
  const o=cyl(g,r,d,x,y,z,mat,n)
  o.rotation.x=Math.PI/2
  return o
}
function oval(g,x,y,z,sx,sy,sz,mat){
  const o=mesh(g,new T.SphereGeometry(1,14,7),x,y,z,mat)
  o.scale.set(sx,sy,sz)
}
function hoop(g,x,y,z,radius,width,mat,segments=36,sides=6){
  return mesh(g,new T.TorusGeometry(radius,width,sides,segments),x,y,z,mat)
}
function wheel(g,x,tone,whitewalls){
  const a=group(g,x,.34,0)
  const rear=x>0
  hoop(a,0,0,0,.3195,.0205,rubber,40,8)
  hoop(a,0,0,0,.295,.012,silver)
  disc(a,0,0,0,.028,.113,gunmetal,10)
  for(const side of [-1,1]){
    if(whitewalls)hoop(a,0,0,side*.016,.309,.0045,cream,36,4)
    disc(a,0,0,.056*side,.02,.029,silver,8)
    disc(a,0,0,.071*side,.013,.011,gunmetal,6)
    tube(a,[0,0,side*.042],[rear?.297:-.293,.031,side*.029],.0045,silver)
  }
  for(let i=0;i<26;i++){
    const v=i/26*TAU
    const px=Math.cos(v),py=Math.sin(v)
    tube(a,[Math.cos(v+.85)*.021,Math.sin(v+.85)*.021,i%2?.022:-.022],[px*.295,py*.295,0],.00183,silver,4)
  }
  box(a,.051,.019,.013,.172,rear?-.083:.109,0,amber).rotation.z=rear?1.12:.544
  const arc=new T.TorusGeometry(.35,.028,7,22,rear?3.06:2.6)
  const fender=mesh(a,arc,0,0,0,tone)
  fender.scale.set(1,1,1.11)
  // A pressed strip fits over only the outside radius of each tyre.
  const pos=arc.attributes.position
  for(let i=0;i<pos.count;i++){
    const X=pos.getX(i),Y=pos.getY(i),l=Math.hypot(X,Y)
    const s=(.351+(l-.35)*.19)/l
    pos.setXY(i,X*s,Y*s)
  }
  arc.computeVertexNormals()
  fender.rotation.z=rear?.123:.682
  if(rear){
    box(a,.018,.065,.05,.354,.031,0,gunmetal)
    box(a,.007,.043,.038,.367,.037,0,reflector)
  }
}
function basket(g,wire,bag){
  const b=group(g,-.69,.8,0)
  box(b,.25,.013,.313,0,0,0,wire)
  for(let level=0;level<6;level++){
    const t=level/5
    const w=.124+.041*t,d=.153+.046*t,y=t*.234
    const r=level===5?.008:.0037
    for(const v of [-1,1]){
      tube(b,[-w,y,d*v],[w,y,d*v],r,wire,4)
      tube(b,[w*v,y,-d],[w*v,y,d],r,wire,4)
    }
  }
  for(const v of [-1,1]){
    for(let j=-6;j<=6;j++)tube(b,[v*.124,0,j*.0255],[v*.165,.234,j*.0331],.0031,wire,4)
    for(let j=-4;j<=4;j++)tube(b,[j*.0248,0,.153*v],[j*.033,.234,.199*v],.0031,wire,4)
    tube(g,[-.57,.34,.054*v],[-.77,.8,.058*v],.006,silver)
    tube(g,[-.462,.779,.025*v],[-.595,.8,.056*v],.011,silver)
    tube(g,[-.56,.822,.028*v],[-.428,.94,.039*v],.008,gunmetal)
  }
  box(b,.016,.051,.096,-.162,.178,0,silver)
  box(b,.01,.034,.077,-.172,.178,0,cream)
  if(bag){
    const a=group(b,.004,.0055,.029)
    a.rotation.y=-.14
    box(a,.152,.243,.205,0,.122,0,'#c69561')
    box(a,.143,.007,.195,0,.244,0,'#65443b')
    box(a,.154,.038,.207,0,.093,0,'#bf5040')
    for(const v of [-1,1]){
      bend(a,[[.062*v,.24,-.064],[.062*v,.315,-.053],[.062*v,.346,0],[.062*v,.315,.053],[.062*v,.24,.064]],.004,'#f5cc8f')
    }
  }
}

export function cityCycle(parent,x,z,rot,tone,saddle,kind,decal){
  const g=group(parent,x,0,z)
  g.rotation.y=rot
  const whitewalls=kind!==2
  wheel(g,-.57,tone,whitewalls)
  wheel(g,.57,tone,whitewalls)
  const crank=[.112,.314,0]
  tube(g,crank,[.221,.757,0],.021,tone,10)
  tube(g,[.214,.724,0],[.254,.86,0],.014,silver)
  tube(g,[-.473,.707,0],[-.416,.923,0],.026,tone,9)
  tube(g,[-.463,.74,0],[-.455,.774,0],.027,cream)
  bend(g,[[-.451,.797,0],[-.331,.568,0],[-.123,.384,0],crank],.026,tone,13,8)
  if(kind!==2){
    bend(g,[[-.425,.885,0],[-.272,.661,0],[-.069,.526,0],[.164,.491,0]],.014,tone)
  }else{
    tube(g,[-.43,.856,0],[.192,.661,0],.0165,tone,8)
  }
  tube(g,[-.416,.906,0],[-.384,1.036,0],.015,silver,8)
  tube(g,[-.463,.719,-.052],[-.463,.719,.052],.013,tone)
  const phase=1.01+kind*1.14
  for(const s of [-1,1]){
    const z=s*.046
    tube(g,[.57,.34,z],[.213,.701,0],.011,tone)
    tube(g,[.57,.34,z],crank,.012,tone)
    tube(g,[.57,.34,z],[.456,.723,z*1.37],.006,silver)
    tube(g,[.57,.34,z],[.726,.723,z*1.37],.006,silver)
    bend(g,[[-.57,.34,z],[-.532,.391,z],[-.504,.562,z],[-.463,.719,z]],.012,tone,8)
    const px=.112+.156*s*Math.cos(phase),py=.314+.156*s*Math.sin(phase)
    const o=s*.088
    tube(g,[.112,.314,o],[px,py,o],.013,silver)
    tube(g,[px,py,o],[px,py,o+s*.09],.008,silver)
    box(g,.07,.023,.084,px,py,o+s*.053,rubber)
    box(g,.006,.013,.066,px+.035,py,o+s*.053,amber)
    // Double-foot stand and spring.
    tube(g,[.57,.34,z],[.627,.013,s*.099],.008,silver)
    box(g,.044,.018,.034,.627,.009,s*.099,gunmetal)
    tube(g,[.57,.31,z],[.52,.344,z],.006,gunmetal)
    tube(g,[.617,.075,s*.086],[.507,.274,z],.005,gunmetal)
    // Swept-back handlebars, brake levers and cable loops.
    bend(g,[[-.384,1.036,0],[-.398,1.055,s*.149],[-.348,1.12,s*.218],[-.254,1.13,s*.251]],.011,silver,11)
    tube(g,[-.28,1.13,s*.244],[-.158,1.126,s*.268],.017,saddle,9)
    tube(g,[-.279,1.13,s*.244],[-.267,1.13,s*.248],.0195,silver,8)
    tube(g,[-.16,1.126,s*.268],[-.155,1.126,s*.269],.018,gunmetal)
    bend(g,[[-.3,1.13,s*.238],[-.274,1.073,s*.241],[-.18,1.069,s*.27]],.006,silver,6)
    bend(g,[[-.287,1.086,s*.232],[-.451,.997,s*.237],[-.463,.864,s*.156],[-.473,.736,s*.037]],.0038,gunmetal,10,5)
    const stripe=panel(g,.176,.026,-.285,.531,s*.025,decal,s>0?0:Math.PI,0,.07)
    stripe.rotation.z=-.736*s
  }
  // Flared saddle and seat springs.
  oval(g,.248,.866,0,.13,.047,.094,saddle)
  oval(g,.159,.874,0,.081,.034,.046,saddle)
  for(const s of [-1,1]){
    tube(g,[.241,.808,0],[.32,.825,s*.052],.009,gunmetal)
    cyl(g,.018,.042,.298,.818,s*.049,silver,7)
    for(let j=0;j<3;j++)cyl(g,.021,.005,.298,.807+j*.012,s*.049,gunmetal,7)
  }
  // Chain guard with crank casing and stamped rings.
  disc(g,.112,.314,0,.041,.17,gunmetal)
  disc(g,.112,.314,.055,.096,.037,tone,20)
  disc(g,.112,.314,.076,.062,.012,silver,20)
  hoop(g,.112,.314,.081,.05,.006,gunmetal,20,4)
  box(g,.444,.066,.031,.342,.37,.053,tone).rotation.z=-.029
  box(g,.438,.025,.015,.335,.261,.052,gunmetal).rotation.z=.127
  disc(g,.57,.34,.052,.053,.03,tone,12)
  disc(g,.57,.34,.073,.016,.02,silver,8)
  // Rear carrier, spring clamp, wheel lock and keyhole.
  for(let i=-2;i<=2;i++)tube(g,[.335,.728,.034*i],[.771,.728,.034*i],.006,silver)
  for(const x of [.335,.419,.648,.771])tube(g,[x,.728,-.069],[x,.728,.069],.007,silver)
  for(const v of [-1,1]){
    tube(g,[.335,.728,.064*v],[.213,.701,0],.006,silver)
    tube(g,[.451,.744,.041*v],[.636,.752,.041*v],.006,gunmetal)
  }
  tube(g,[.639,.728,0],[.639,.754,0],.008,gunmetal)
  box(g,.037,.025,.107,.638,.753,0,gunmetal)
  box(g,.042,.071,.102,.323,.587,0,gunmetal).rotation.z=-.69
  disc(g,.33,.59,.054,.018,.009,silver,8)
  // Bell, front dynamo light and wire basket.
  cyl(g,.011,.031,-.324,1.128,.217,gunmetal)
  oval(g,-.324,1.149,.217,.027,.018,.027,silver)
  tube(g,[-.512,.541,-.053],[-.67,.596,-.071],.009,silver)
  tube(g,[-.655,.596,-.071],[-.745,.616,-.071],.034,gunmetal,10)
  tube(g,[-.744,.616,-.071],[-.755,.619,-.071],.031,cream,10)
  basket(g,kind===0?gunmetal:silver,kind===1)
}

export function bikes(p,block){
  const board=paint(512,312,(c,w,h)=>{
    c.fillStyle='#efede0';c.fillRect(0,0,w,h)
    c.fillStyle='#137558';c.fillRect(7,7,498,236)
    c.lineWidth=7;c.strokeStyle='#fff9eb'
    for(const x of [103,241]){c.beginPath();c.arc(x,151,42,0,TAU);c.stroke()}
    c.beginPath()
    for(const [x,y] of [[103,151],[153,94],[219,94],[172,151],[103,151],[172,151],[141,67],[124,67],[156,67]])c.lineTo(x,y)
    c.moveTo(241,151);c.lineTo(206,53);c.lineTo(233,53);c.stroke()
    c.textAlign='center';c.fillStyle='#fff9eb';c.font='bold 184px Arial';c.fillText('P',393,191)
    c.fillStyle='#176653';c.font='bold 42px "Yu Gothic",sans-serif';c.fillText('お客様専用 駐輪場',256,293)
  })
  const decal=paint(256,40,(c,w,h)=>{
    c.fillStyle='#e9d4aa';c.fillRect(0,0,w,h)
    c.fillStyle='#713b37';c.font='italic bold 29px Georgia';c.fillText('H I B A R I',49,31)
    c.fillRect(4,14,34,8);c.fillRect(211,14,41,8)
  })
  const x=8.325,z=-3.412
  cyl(p,.041,1.442,x,.721,z,gunmetal,12)
  cyl(p,.051,.028,x,1.42,z,silver,12)
  cyl(p,.103,.055,x,.03,z,silver,12)
  box(p,.054,.461,.726,x,1.668,z,gunmetal)
  for(const v of [-1,1])panel(p,.703,.433,x+.029*v,1.668,z,board,v*Math.PI*.5,0,.22)
  block(x,z,.14,.73)
  box(p,.2,.083,3.26,8.46,.042,-4.074,gunmetal)
  block(8.46,-4.074,.23,3.26)
  const bikes=[
    [-2.823,.069,'#4ebab0','#96533a'],
    [-4.061,-.096,'#eedfc2','#713c34'],
    [-5.274,.044,'#c1423b',rubber]
  ]
  for(let i=0;i<3;i++){
    const [z,angle,tone,saddle]=bikes[i]
    const cx=9.34
    cityCycle(p,cx,z,angle,tone,saddle,i,decal)
    block(cx,z,1.9,.621)
    // Two curved loops cradle the tyre without intersecting spokes.
    const rack=group(p,cx,0,z);rack.rotation.y=angle
    for(const v of [-1,1])bend(rack,[[-.886,.073,v*.05],[-.899,.33,v*.05],[-.784,.252,v*.05],[-.751,.036,v*.05]],.013,silver,10)
    box(rack,.079,.032,.167,-.747,.018,0,gunmetal)
    box(rack,.049,.016,.182,-.889,.088,0,amber)
  }
}
