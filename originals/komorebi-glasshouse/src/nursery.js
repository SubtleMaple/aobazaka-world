import * as T from 'three'
import {group,box,cyl,rod,cord,solid,shade,paint,panel,label,random} from './kit.js'
import {pot} from './plants.js'

const pi=Math.PI, iron='#354d48', oak='#b2794e', wood='#805136', trim='#d6a36e', zinc='#92a49e'
const flat=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)

// Topped with spaced boards, leaving small shafts of daylight underneath.
function stand(p,x,y,z,w,d,h,low=true){
  const a=group(p,x,y,z)
  const b=Math.min(.058,d*.1)
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=(w/2-b)*i,v=(d/2-b)*j
    box(a,b,h-.04,b,u,(h-.04)/2,v,wood,false)
    flat(a,b+.006,.048,b+.006,u,.024,v,iron)
  }
  const planks=Math.ceil(d/.125)
  for(const H of (low?[.18,h]:[h])){
    for(const i of [-1,1]){
      box(a,w-.09,.073,.032,0,H-.081,(d/2-.04)*i,wood,false)
      flat(a,.047,.052,d-.067,(w/2-.032)*i,H-.071,0,oak)
    }
    for(let n=0;n<planks;n++)
      box(a,w,.046,d/planks-.007,0,H-.023,((n+.5)/planks-.5)*d,n%3===0?trim:oak,n===planks-1)
    for(const s of [-1,1])rod(a,[s*(w/2-b),H-.082,d*.5-.027],[s*(w/2-b),H-.082,d*.5-.016],.01,'#d9b97c')
  }
  shade(a,w*1.45,d*2.3,0,0,0,.45)
  return a
}
function crate(p,x,y,z,w,d,h,tone=trim){
  const q=group(p,x,y,z)
  flat(q,w-.018,.024,d-.018,0,.012,0,wood)
  for(let i of [-1,1]){
    for(const j of [-1,1])flat(q,.026,h,.026,i*(w/2-.026),h/2,j*(d/2-.026),wood)
    for(const v of [.2,.5,.8]){
      flat(q,w,h*.24,.016,0,h*v,(d*.5-.008)*i,tone)
      flat(q,.016,h*.24,d-.025,(w*.5-.008)*i,h*v,0,tone)
    }
  }
  return q
}
function roundTable(p,x,z,h){
  const q=group(p,x,.113,z)
  cyl(q,.384,.059,0,h-.03,0,trim,32)
  cyl(q,.338,.045,0,h-.08,0,oak,28,false)
  cyl(q,.087,h-.19,0,h*.5,0,oak,14)
  cyl(q,.31,.065,0,.041,0,oak,20)
  cyl(q,.184,.058,0,.09,0,trim)
  for(const y of [h-.14,.15,.21])cyl(q,.12,.05,0,y,0,wood,14,false)
  shade(q,1,1,0,0,0)
  return q
}
export function wateringCan(p,x,y,z,k=1){
  const a=group(p,x,y,z)
  a.scale.setScalar(k)
  const green='#7a9d73'
  cyl(a,.131,.202,0,.109,0,green,20)
  for(const h of [.016,.2])cyl(a,.139,.014,0,h,0,'#b5bd83',20,false)
  cyl(a,.095,.012,0,.211,0,iron,20,false)
  cord(a,[[-.098,.18,0],[-.21,.21,0],[-.237,.124,0],[-.189,.036,0],[-.101,.057,0]],.017,green,15)
  cord(a,[[0,.182,-.104],[0,.286,-.085],[0,.308,0],[0,.286,.085],[0,.182,.104]],.018,iron,12)
  rod(a,[.085,.054,0],[.356,.258,0],.024,green)
  solid(a,new T.CylinderGeometry(.052,.029,.074,12),.359,.268,0,'#c8a85a').rotation.z=-.91
  rod(a,[.38,.282,0],[.391,.29,0],.052,zinc,16)
  shade(a,.51,.41,0,0,0,.51)
  return a
}
function bucket(p,x,y,z,s){
  const a=group(p,x,y,z)
  a.scale.setScalar(s)
  solid(a,new T.CylinderGeometry(.16,.116,.315,16),0,.163,0,'#b8c7c0')
  cyl(a,.165,.016,0,.32,0,zinc,16)
  cyl(a,.141,.009,0,.331,0,'#627577',16,false)
  cord(a,[[-.151,.28,0],[-.132,.18,.121],[0,.143,.153],[.132,.18,.121],[.151,.28,0]],.009,'#53575d',15)
  rod(a,[-.063,.146,.154],[.063,.146,.154],.014,wood)
  shade(a,.51,.48,0,0,0)
  return a
}
let price
function priceTag(p,x,y,z){
  price??=paint(168,110,(c,w,h)=>{
    c.fillStyle='#fff8d8';c.fillRect(0,0,w,h)
    label(c,'SALE',84,29,36,'#b15837',144,700,'Georgia')
    label(c,'¥ 380',84,75,51,'#494535',151,700,'Georgia')
  })
  const q=group(p,x,y,z)
  q.rotation.x=-.31
  flat(q,.122,.079,.014,0,0,0,'#ead299')
  panel(q,.117,.074,0,0,.009,price)
}
function counter(p){
  const q=stand(p,1.15,.113,1.32,2.01,.79,.84,true)
  crate(q,-.53,.18,0,.67,.51,.37)
  crate(q,.32,.18,0,.72,.49,.34,oak)
  for(let j=0;j<5;j++){
    const roll=group(q,-.75+.097*j,.875,-.2)
    roll.rotation.z=(j-2)*.12
    const c=['#e8bb83','#d59c77','#efedbd','#b2c2a5','#ecd3aa'][j]
    cyl(roll,.047,.396,0,.188,0,c,11,false)
    cyl(roll,.034,.012,0,.386,0,wood,12,false)
    cyl(roll,.05,.053,0,.14,0,'#e4d5b6',11,false)
  }
  for(let i=0;i<4;i++){
    box(q,.46,.04,.29,.04,.86+i*.042,.03,['#ba6c51','#e2c780','#83a398','#ead6af'][i],false).rotation.y=i*.063
  }
  const till=group(q,.63,.84,.02)
  till.rotation.y=-.21
  box(till,.38,.136,.33,0,.068,0,'#c8b695')
  flat(till,.35,.076,.02,0,.065,.17,iron)
  box(till,.304,.23,.153,0,.205,-.076,'#e4dcc1')
  flat(till,.252,.079,.015,0,.254,.007,'#42504a')
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)
    flat(till,.03,.018,.023,(i-2.5)*.044,.145,.04+j*.043,i===5?'#bb6a56':'#766855')
  wateringCan(q,-.58,.84,.165,.9)
  pot(q,.261,.84,-.186,.4,'daisy',442)
}
function hanging(p,x,z,y,anchor,h,seed){
  pot(p,x,y,z,h,'vine',seed)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3
    rod(p,[x+h*.29*Math.cos(a),y+.4*h,z+h*.29*Math.sin(a)],[x,anchor,z],.008,'#876f52',5)
  }
  cyl(p,.029,.06,x,anchor-.031,z,iron,7,false)
}
function lamps(p){
  const warm=new T.MeshBasicMaterial({color:'#fff3c3'})
  for(const x of [-1.07,1.45,3.34]){
    const y=x<0?2.57:2.37
    rod(p,[x,4.31,1.25],[x,y+.16,1.25],.012,'#514046')
    cyl(p,.047,.11,x,y+.176,1.25,'#b98649',10)
    solid(p,new T.CylinderGeometry(.051,.198,.131,16),x,y+.073,1.25,'#4c7668')
    cyl(p,.203,.019,x,y+.01,1.25,'#dcb873',18)
    solid(p,new T.SphereGeometry(.085,12,8),x,y-.036,1.25,warm,false)
  }
  for(let i=0;i<2;i++){
    const start=-2.544+i*3.448
    const a=Array.from({length:15},(_,j)=>[start+3.448*j/14,2.743-.176*Math.sin(pi*j/14),2.636])
    cord(p,a,.009,'#79664d',15)
    for(const j of [1,3,5,7,9,11,13]){
      const [x,y,z]=a[j]
      cyl(p,.022,.048,x,y-.02,z,iron,6,false)
      solid(p,new T.SphereGeometry(.042,8,6),x,y-.075,z,warm,false)
    }
  }
}
export function interior(p,canopy){
  const q=group(p)
  q.name='温室内 · 吊篮与园艺工作台'
  const F=.113
  // Window displays have different heights, leaving a glimpse down the aisle.
  const flowers=[
    [-2.14,.51,'daisy'],[-1.73,.70,'rose'],[-1.20,.98,'sunflower'],[-.804,.58,'daisy'],
    [-.367,.85,'hydrangea'],[.15,.67,'rose'],[.65,1.04,'sunflower'],[1.16,.59,'fern'],
    [1.68,.82,'rose'],[2.085,.94,'hydrangea'],[2.66,.56,'daisy'],[3.09,.67,'rose'],
    [3.58,.93,'sunflower'],[3.99,.65,'fern']
  ]
  for(const [x,w,h] of [[-1.36,2.18,.61],[.97,2.37,.72],[3.20,1.86,.564]]){
    stand(q,x,F,2.711,w,.465,h)
    for(const [j,[u,k,kind]] of flowers.entries()){
      if(Math.abs(u-x)<w/2+.015)pot(q,u,F+h,2.725+(j%3-.9)*.039,k,kind,614+j)
    }
  }
  // Low wooden cabinet along the rear wall.
  for(const [i,x] of [-1.07,2.34].entries()){
    const bench=stand(q,x,F,-.11,2.81,.558,.745)
    for(const u of [-.93,0,.93])crate(bench,u,.18,0,.79,.43,.31)
    for(let j=0;j<5;j++){
      const u=(j-2)*.554
      const kind=['fern','daisy','cactus','rose','monstera','hydrangea','succulent','fern','sunflower','fern'][5*i+j]
      pot(bench,u,.745,.047,.47+.205*((3*j+1+i)%4),kind,90+7*i+j)
    }
    for(const j of [-1,1])flat(bench,.046,1.85,.037,j*1.25,1.286,-.202,wood)
    box(bench,2.739,.061,.269,0,2.127,-.145,oak)
    for(let j=-3;j<=3;j++){
      pot(bench,j*.39,2.158,-.132,.253+.117*((j+i+4)%3),['vine','succulent','rose','cactus','daisy'][ (j+5+2*i)%5 ],112+j+i*27)
    }
  }
  roundTable(q,-1.876,1.936,.73)
  pot(q,-1.876,.843,1.936,.93,'rose',801)
  pot(q,-1.64,F,.516,1.36,'monstera',242)
  pot(q,3.393,F,1.687,1.723,'monstera',581)
  pot(q,3.739,F,.718,1.065,'fern',551)
  pot(q,-.82,F,1.52,1.59,'monstera',294)
  pot(q,2.806,F,1.677,1.41,'fern',512)
  counter(q)
  for(const [j,x] of [-1.95,-.06,1.56,3.40].entries()){
    hanging(canopy,x,2.177,1.927+.16*(j%2),2.79,.55+j*.017,421+j)
  }
  // Low copper pipe that carries the suspension hooks.
  rod(canopy,[-2.56,2.79,2.177],[4.35,2.79,2.177],.027,'#796959',10)
  lamps(canopy)
}
export function salesTables(p){
  const q=group(p)
  q.name='门廊 · 苗架'
  const a=stand(q,-.20,0,3.56,2.27,.563,.687)
  const b=stand(q,2.263,0,3.55,1.58,.541,.596)
  const rng=random(1705)
  for(let j=0;j<9;j++){
    const u=(j-4)*.245
    pot(a,u,.687,.128*(j%2)-.03,.25+rng()*.115,['succulent','cactus','daisy','succulent','rose'][j%5],j+10)
    if(j%3===0)priceTag(a,u,.743,.236)
  }
  for(let i of [-1,1]){
    crate(a,.501*i,.18,.053,.905,.368,.18,oak)
    for(let j=0;j<4;j++)pot(a,.501*i+(j-1.5)*.206,.203,.138,.242+rng()*.125,['succulent','cactus','daisy','fern'][j],j+50+7*i)
  }
  crate(b,.323,.18,0,.641,.38,.223)
  bucket(b,-.281,.18,0,.904)
  for(let i=0;i<5;i++){
    const k=['fern','rose','succulent','cactus','daisy'][i]
    pot(b,-.604+.303*i,.596,.061*(i%2),[.467,.542,.25,.363,.51][i],k,509+i)
  }
  for(let i of [-1,1])priceTag(b,.49*i,.65,.232)
  pot(q,1.202,0,3.61,1.17,'sunflower',141)
  shade(q,.71,.57,1.202,0,3.61)
  wateringCan(q,-2.223,0,3.636,1.23).rotation.y=-.29
  bucket(q,-1.659,0,3.7,1.04)
}




