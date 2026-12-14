import * as T from 'three'
import {group,box,cyl,mesh,paint,panel,rod,cable,freeze,random,HALF,surface,metal} from '../kit.js'
import {wood,oldGold,brass,hipRoof} from '../world/joinery.js'
import {rectangle,badge,board,practical,glass} from '../world/graphics.js'
import {byobu} from '../world/byobu.js'
import {chochin,clothArt,noren,pot} from '../world/shopkit.js'
import {steam} from '../world/effects.js'

const [X,Z]=[65.212,23.528],site=[X,0,Z,-1]
const pine=wood('#996239'),beamWood=wood('#65442d'),post=wood('#694028',true),cedar=wood('#98643d',true)
const frame='#513728',shadow='#3f2820',teaGreen='#4b6548',ivory='#f1e4c6',ochre='#b28553',teaRed='#a43c29'
const wall='#dbca9e',pale='#ecdbba',cypress='#bf9259'
const copper=metal('#9a714a',.466,.543),iron=metal('#3e3b39',.67,.348)
const paper=practical('#ffe4b4',.829),shade=practical('#ffdd93',1.866)
const step=.557
const berry=new T.SphereGeometry(1,12,8)
const ring=new T.TorusGeometry(1,.073,5,19)
const shapes=new Map()
function vessel(p,x,y,z,h,r,tint,points,type=0){
  const id=JSON.stringify([points,type])
  if(!shapes.has(id)){
    const profile=points.map(([rad,y])=>new T.Vector2(rad,y))
    shapes.set(id,new T.LatheGeometry(profile,19))
  }
  const bowl=mesh(p,shapes.get(id),x,y,z,tint)
  bowl.scale.set(r,h,r)
  return bowl
}
function cup(p,x,y,z,k=1,tint='#9da682',filled=true){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  vessel(g,0,0,0,.074,.071,tint,[[.01,0],[.48,0],[.5,.108],[.81,.206],[.926,.411],[1,.934],[.932,1],[.87,.894],[.785,.338],[0,.289]])
  if(filled){
    cyl(g,.064,.004,0,.065,0,pale)
    cyl(g,.063,.004,0,.068,0,'#7d942d',24)
    for(let j=1;j<9;j++)cyl(g,.004,.002,.051*Math.cos(j*.376),.07,.048*Math.sin(j*.375),'#a7bc51',6)
  }
  return g
}
function sweets(p,x,y,z,k){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  box(g,.416,.024,.266,0,.013,0,'#64291f',.012)
  for(const a of [-1,1])box(g,.402,.013,.016,0,.027,.118*a,brass)
  cup(g,.084,.023,-.025)
  cyl(g,.092,.016,-.091,.031,.013,'#222423',20)
  const flower=group(g,-.093,.043,.018)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    const bit=mesh(flower,berry,.031*Math.sin(a),.018,.031*Math.cos(a),'#ed9b8b')
    bit.scale.set(.022,.024,.032);bit.rotation.y=a
  }
  cyl(flower,.018,.016,0,.033,0,'#ecb73c',12)
  box(g,.146,.008,.014,-.082,.029,.097,cypress).rotation.y=.155
  return g
}
function kettle(p,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  vessel(g,0,0,0,.174,.134,iron,[[.01,0],[.659,0],[.879,.155],[1,.44],[.924,.746],[.711,.977],[.584,.989],[.585,1.05],[.269,.972],[0,.873]])
  for(let i=0;i<4;i++)cyl(g,.13+i*.0011,.005,0,.046+i*.02,0,iron,23)
  cyl(g,.077,.016,0,.176,0,shadow,22)
  cyl(g,.021,.031,0,.199,0,copper,13)
  cable(g,[[-.117,.123,0],[-.112,.274,0],[0,.331,0],[.116,.273,0],[.117,.113,0]],.011,iron,20)
  cable(g,[[-.071,.302,0],[0,.331,0],[.072,.302,0]],.014,copper,9)
  cable(g,[[.089,.071,0],[.157,.09,0],[.184,.154,0],[.203,.174,0]],.022,iron,8)
  return g
}
function vase(p,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  vessel(g,0,0,0,.338,.106,'#507873',[[.21,0],[.617,0],[.96,.32],[1,.61],[.82,.76],[.465,.881],[.424,1],[.371,1.01],[.356,.91]])
  cyl(g,.043,.021,0,.322,0,shadow)
  const r=random(457)
  for(let j=0;j<6;j++){
    const x=(r()-.5)*.443,z=(r()-.5)*.277,h=.531+r()*.444
    rod(g,[.016,.325,0],[x,h,z],.005,teaGreen,5)
    for(let i=0;i<4;i++){
      const t=.354+i*.146
      const u=mesh(g,berry,.016+(x-.016)*t,.325+(h-.325)*t,z*t,'#547038')
      u.scale.set(.021,.105,.012);u.rotation.z=(i%2?-.714:.759)
      u.translateY(.078)
    }
    mesh(g,berry,x,h,z,ochre).scale.setScalar(.012)
    for(let i=0;i<5;i++){
      const f=mesh(g,berry,x+.021*Math.sin(i*1.26),h+.018*Math.cos(i*1.26),z,i%2?'#f5c3aa':'#ee9872')
      f.scale.set(.019,.021,.017)
    }
  }
}
const woven=surface('畳表','#c9b98d',.9,.041,paint(512,256,(c,w,h)=>{
  const r=random(655)
  rectangle(c,0,0,w,h,'#f5eabc')
  for(let j=0;j<h;j+=3){
    rectangle(c,0,j,w,.94,r()>.233?'#947c52aa':'#584d33d1')
    for(let i=0;i<12;i++)rectangle(c,w*r(),j+1,11+195*r(),1,'#88714551')
  }
  for(let j=0;j<24;j++)rectangle(c,j*21.33,0,2,h,'#9d906975')
}),[1.794,.9])
function room(ctx,p,n){
  const width=8.918,d=7.237
  box(p,width,.239,d,0,.382,-2.329,beamWood)
  n.floor(0,-2.329,width,d,step,'wood')
  for(let i=0;i<28;i++){
    box(p,width-.023,.056,d/28-.006,0,.529,1.287-(i+.5)*d/28,i%4?pine:beamWood)
  }
  for(const u of [-4.383,-2.711,-1.078,1.078,2.711,4.383]){
    for(const v of [1.102,-2.48,-5.721]){
      cyl(p,.144,.203,u,.089,v,slate,10)
      box(p,.205,.24,.204,u,.233,v,post)
    }
  }
  for(const s of [-1,1]){
    box(p,.15,.193,d,s*4.407,.401,-2.321,post)
    box(p,.099,.087,d-.04,s*4.432,.503,-2.321,cedar)
  }
  // The bridge meets the centre of the veranda. Low rails protect just
  // the two corners over the water, leaving the approach and stairs open.
  for(const s of [-1,1]){
    n.block(2.668*s,1.19,3.56,.093,.07,1.109)
    for(const y of [.756,1.119])box(p,3.561,.063,.071,s*2.669,y,1.203,post)
    for(const u of [1.041,2.589,4.117]){
      box(p,.108,.654,.112,s*u,.849,1.203,post)
      box(p,.124,.043,.128,s*u,1.194,1.203,copper)
    }
  }
  // The back, north and south perimeter cannot be stepped through at the
  // height change. A separate set of risers leads into the southern garden.
  n.block(0,-5.819,8.919,.249,-.139,3.637)
  n.block(-4.371,-2.316,.183,7.238,-.213,3.597)
  n.block(4.371,-3.976,.183,3.892,-.213,3.597)
  n.block(4.371,.727,.183,1.164,-.213,3.597)
  for(let i=0;i<3;i++){
    const h=(3-i)*step/4,u=4.632+i*.374
    box(p,.372,h,2.184,u,h/2,-.933,slate)
    box(p,.397,.061,2.229,u,h-.03,-.933,stone)
    n.floor(u,-.933,.389,2.183,h,'stone')
    for(const t of [-1,1])n.block(u,-.933+t*1.106,.4,.091,-.138,h+.504)
  }
  for(const u of [-4.293,-2.697,-1.088,1.088,2.697,4.293]){
    const zs=[-5.73]
    if(Math.abs(u)!==2.697)zs.push(.079)
    if(Math.abs(u)>4.2)zs.push(-2.079,-3.885)
    for(const v of zs){
      box(p,.164,2.804,.169,u,1.889,v,post)
      box(p,.198,.097,.201,u,.621,v,oldGold)
      box(p,.191,.184,.195,u,.753,v,post)
      for(const k of [0,1,2])box(p,.226+k*.169,.108,.199+k*.176,u,3.097+.106*k,v,k===1?cedar:post)
      n.block(u,v,.184,.184,.19,3.244)
    }
  }
  box(p,8.591,2.713,.137,0,1.927,-5.772,wall)
  box(p,8.631,.073,.183,0,.586,-5.772,beamWood)
  for(const s of [-1,1]){
    const right=s>0
    const D=right?3.78:5.89,V=right?-3.951:-2.881
    box(p,.118,2.717,D,s*4.286,1.943,V,wall)
    box(p,.213,.074,D+.013,s*4.286,.589,V,beamWood)
    for(const y of [.696,2.774,3.188])box(p,.167,.122,D-.028,s*4.282,y,V,post)
    box(p,.176,.723,D-.014,s*4.281,.958,V,beamWood)
    const count=Math.round(D/.28)
    for(let i=0;i<count;i++)box(p,.201,.715,.024,s*4.282,.958,V+D*((i+.5)/count-.5),post)
    box(p,.177,2.731,.712,s*4.291,1.915,.642,pine)
    box(p,.237,.127,1.491,s*4.297,3.226,.649,beamWood)
    box(p,.113,.683,.661,s*4.292,1.04,.612,post)
    // Partly stacked shoji on either side of the open façade.
    box(p,1.206,.051,.22,s*3.738,.58,.244,post)
    for(let j=0;j<2;j++){
      const x=s*(3.817-j*.169),v=j*.108+.188
      box(p,.968,2.101,.036,x,1.663,v,paper)
      for(const y of [.654,2.73])box(p,.969,.102,.073,x,y,v,post)
      box(p,.953,.248,.068,x,.771,v,beamWood)
      for(let k=-2;k<=2;k++)box(p,k%2?.021:.028,2.104,.061,x+k*.229,1.673,v,cedar)
      for(let i=0;i<7;i++)box(p,.923,.021,.068,x,1.018+.263*i,v,cedar)
    }
    n.block(s*3.731,.241,1.121,.195,.38,2.821)
  }
  box(p,8.769,.546,.142,0,2.995,.083,pine)
  for(const y of [2.748,3.178])box(p,8.972,.087,.194,0,y,.075,post)
  for(let j=-17;j<=17;j++)box(p,.038,.407,.169,j*.251,2.977,.076,shadow).rotation.z=j%2?.562:-.562
  box(p,9.136,.165,7.516,0,3.398,-2.342,beamWood)
  for(let i=-8;i<=8;i++)box(p,.091,.073,7.836,i*.538,3.285,-2.234,post)
  for(let j=0;j<7;j++)box(p,9.734,.167,.133,0,3.224,.954-j*1.124,pine)
  for(let k=0;k<4;k++){
    for(let j=0;j<5;j++){
      const u=(k-1.5)*1.831,v=-.583-j*.932
      box(p,1.821,.046,.927,u,.578,v,woven)
      for(const a of [-.446,.446])box(p,1.814,.009,.038,u,.603,v+a,teaGreen)
    }
  }
  n.floor(0,-2.448,7.335,4.637,.601,'tatami')
  n.cover(0,-2.236,9.883,8.735,3.444,-.248,'tea')
  hipRoof(p,{at:[0,3.481,-2.234],width:10.77,depth:8.739,rise:1.734,lift:.241,hip:.776,skin:'#3c4c52',cap:'#35444b',under:'#583824',rim:'#4a312b',trim:'#cf9a61',ornament:false,detail:2})
}
const slate='#6e685f',stone='#989284'

function paintedScreen(p,n){
  const base=group(p,-.977,0,-5.6),w=4.928
  box(base,w+.177,.199,1.084,0,.622,.34,shadow)
  box(base,w+.246,.062,1.128,0,.749,.338,cedar)
  n.block(-.977,-5.239,w+.237,1.082,.574,2.933)
  const tex=byobu()
  for(let i=0;i<6;i++){
    const u=w/6*(i+.5)-w/2
    const g=group(base,u,1.836,.276);g.rotation.y=i%2===0?.318:-.318
    box(g,.844,2.113,.062,0,0,0,shadow)
    if(i<5)cyl(base,.019,2.107,u+w/12,1.836,.276+(i%2?.135:-.135),shadow,9)
    const o=panel(g,.834,2.023,0,.012,.036,tex,0,0,.102)
    const uv=o.geometry.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/6)
    for(const s of [-1,1]){
      box(g,.834,.018,.009,0,s*1.021,.034,oldGold)
      for(const y of [-.844,.844])box(g,.041,.078,.094,s*.389,y,0,oldGold)
    }
  }
  box(base,.783,.034,.331,-1.963,.796,.692,frame)
  vase(base,-1.904,.813,.701,.958)
  const c=group(base,1.949,.807,.731)
  box(c,.571,.069,.271,0,0,0,frame,.023)
  vessel(c,0,.029,0,.236,.109,teaRed,[[0,.02],[.573,.02],[.847,.214],[.994,.526],[.944,.892],[.535,.927],[.436,1],[0,1]])
  cyl(c,.046,.072,0,.291,0,oldGold,12)
  for(let j=0;j<3;j++)cyl(c,.006,.363,.031*(j-1),.461,0,'#774c38',6).rotation.z=(j-1)*.14
}
function window(p){
  const g=group(p,-4.196,1.942,-2.766)
  g.rotation.y=HALF
  cyl(g,.97,.064,0,0,0,post,42).rotation.x=HALF
  cyl(g,.906,.038,0,0,.049,paper,52).rotation.x=HALF
  for(let i=-5;i<=5;i++){
    const x=i*.159
    const h=2*Math.sqrt(.907**2-x**2)
    box(g,.017,h,.035,x,0,.083,cedar)
    if(i%2===0)box(g,h,.023,.059,0,x,.085,post)
  }
  mesh(g,ring,0,0,.093,post).scale.set(.899,.899,.461)
  for(const s of [-1,1]){
    box(g,1.068,2.234,.101,1.811*s,.044,.011,post)
    box(g,.952,2.064,.044,1.811*s,.044,.071,wall)
    for(let i=0;i<10;i++)box(g,.037,1.633,.031,1.811*s+(i-4.5)*.086,.086,.096,cedar)
  }
}
function table(ctx,p,n,u,v,s){
  const g=group(p,u,.601,v)
  const w=1.491,d=1.021
  box(g,w,.094,d,0,.314,0,beamWood,.023)
  box(g,w-.122,.084,d-.107,0,.24,0,post)
  for(const x of [-1,1])for(const z of [-1,1])box(g,.118,.271,.106,x*.619,.132,z*.371,shadow)
  for(let i=0;i<2;i++){
    const a=i?1:-1
    box(g,.762,.116,.597,0,.058,.916*a,i?teaGreen:'#274959',.061)
    box(g,.797,.012,.598,0,.058,.916*a,ochre)
    for(const x of [-1,1])for(const z of [-1,1])box(g,.019,.056,.04,x*.37,.06,.913*a+.294*z,teaRed)
    sweets(g,i?.197:-.17,.36,a*.257,1.13).rotation.y=i?.012:Math.PI
  }
  kettle(g,-.537,.361,.051,1.093).rotation.y=.287
  steam(ctx,g,-.324,.552,-.013,.44)
  cyl(g,.087,.149,.535,.4355,.054,teaRed,15)
  cyl(g,.09,.032,.535,.525,.054,oldGold,15)
  n.block(u,v,w,d,.52,1.167)
}
function pantry(p,n){
  const g=group(p,2.989,.574,-4.943)
  const w=2.313
  box(g,w,.679,1.436,0,.318,-.071,post)
  box(g,w+.029,.062,1.461,0,.679,-.069,pine)
  for(let j=0;j<3;j++){
    const x=.742*(j-1)
    box(g,.712,.581,.051,x,.337,.671,pine)
    box(g,.07,.066,.035,x+.278,.372,.713,brass,.021)
    for(let i=0;i<6;i++)box(g,.019,.485,.025,x-.266+i*.079,.347,.705,post)
  }
  for(const a of [-1,0,1])box(g,.071,2.111,.488,a*1.101,1.261,-.484,post)
  for(const y of [.767,1.264,1.742,2.218]){
    box(g,w,.051,.491,0,y,-.468,pine)
    if(y>2)continue
    for(let j=0;j<8;j++){
      const x=(j-3.5)*.26
      const tint=[teaRed,'#5f855f',ochre,'#396466'][(Math.floor(y*2)+j)%4]
      if(j<3||y===1.264){
        cyl(g,.103,.293,x,y+.172,-.364,tint,16)
        cyl(g,.106,.037,x,y+.311,-.364,brass,16)
        box(g,.089,.177,.019,x,y+.169,-.265,pale)
        box(g,.043,.049,.015,x,y+.178,-.249,teaRed)
      }else{
        cup(g,x,y+.0255,-.289,1.266,j%2?ivory:tint,false)
        cup(g,x,y+.1085,-.289,1.266,j%2?ivory:tint,false)
      }
    }
  }
  kettle(g,.213,.71,.232,1.697)
  vase(g,-.701,.71,.319,.66)
  n.block(2.989,-4.943,w,1.541,.16,2.92)
  const h=group(p,2.944,.591,-2.872)
  box(h,2.284,.769,.779,0,.345,0,cedar)
  box(h,2.402,.097,.941,0,.777,0,pine)
  for(let j=0;j<15;j++)box(h,.026,.686,.036,(j-7)*.145,.372,.389,post)
  box(h,.039,.718,.809,-1.149,.382,0,shadow)
  n.block(2.928,-2.872,2.426,.972,.501,1.634)
  sweets(h,-.731,.824,.206,1.1)
  sweets(h,-.132,.8245,.089,.998)
  const t=group(h,.657,.818,.094)
  box(t,.716,.038,.383,0,.026,0,shadow)
  const grid=glass('#c4ebe6',.171)
  box(t,.703,.32,.381,0,.176,0,grid)
  for(const a of [-1,1])for(const b of [-1,1])box(t,.013,.302,.013,.349*a,.186,.186*b,cypress)
  box(t,.738,.029,.416,0,.348,0,cypress)
  for(let i=0;i<4;i++){
    const x=i*.156-.234
    for(let j=0;j<3;j++)mesh(t,berry,x,.104,(j-1)*.112,['#edb6a4',ivory,'#879244'][j]).scale.setScalar(.06)
    rod(t,[x,.101,-.141],[x,.101,.177],.007,ochre,6)
  }
}
function lamps(ctx,p,n){
  for(const [u,v,h] of [[-2.199,-1.962,2.647],[2.941,-2.847,2.762],[-.893,-4.27,2.811],[.496,-2.166,2.938]]){
    const g=group(p,u,h,v)
    rod(g,[0,.213,0],[0,.696,0],.016,shadow,6)
    cyl(g,.258,.427,0,0,0,shade,24)
    for(let i=0;i<15;i++)cyl(g,.262,.009,0,(i-7)*.028,0,i%2?cypress:ochre,24)
    for(const s of [-1,1])cyl(g,.256,.049,0,s*.217,0,post,24)
    const [x,z]=n.at(u,v)
    ctx.lamp(x,h-.37,z,'#ffcf8c',1.583,4.28,1.189)
  }
}
export function teahouse(ctx){
  const p=group(ctx.root,X,0,Z);p.rotation.y=-HALF;p.name='汀の茶寮'
  const n=ctx.nav.local(site,'茶寮')
  room(ctx,p,n)
  paintedScreen(p,n)
  window(p)
  table(ctx,p,n,-2.044,-2.119)
  pantry(p,n)
  lamps(ctx,p,n)
  const plaque=badge('汀 の 茶 寮','M I G I W A','#234039','#f6d38c',{mincho:true,ratio:3.72})
  for(const s of [-1,1]){
    box(p,.091,.147,.147,s*.768,2.968,.179,post)
    box(p,.112,.128,.446,s*2.074,3.259,.753,beamWood)
    for(const x of [3.561,3.906])box(p,.043,.121,.363,s*x,2.684,.315,post)
  }
  board(p,1.919,.494,0,2.968,.276,plaque,0,.244,false,oldGold)
  for(const u of [-2.081,2.064])chochin(p,u,2.563,.679,.397,u<0?'和菓子':'お抹茶',true,.416)
  board(p,.579,1.483,3.699,1.979,.473,badge('季節の甘味','',teaGreen,ivory,{mincho:true,vertical:true,ratio:.39}),0,.292)
  board(p,.566,1.41,-3.749,1.975,.472,badge('茶と団子','',teaRed,ivory,{mincho:true,vertical:true,ratio:.389}),0,.267)
  for(const s of [-1,1])cyl(p,.016,.574,2.931+s*1.163,3.052,-2.52,iron,7)
  noren(p,2.931,2.727,-2.52,2.24,.613,3,clothArt('お茶処','汀',teaGreen,ivory))
  for(const u of [-3.175,3.191])pot(p,u,step,.743,.734,2)
  freeze(p)
}

