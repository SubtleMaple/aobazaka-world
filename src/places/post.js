import * as T from 'three'
import {group,box,cyl,mesh,panel,paint,HALF,metal,freeze} from '../kit.js'
import {badge,board,rectangle,practical,text,travelPrint,circle} from '../world/graphics.js'
import {ac,pot} from '../world/shopkit.js'
import {aerial} from '../world/houses.js'

const red='#ca3829',verm='#d84232',grey='#777975',white='#efe2c9',charcoal='#3b3938'
const stock='#b7aca0',brick='#8f4938',ink='#23333c',green='#467980'
const brass=metal('#ccaa71',.3,.594),rim=metal('#817975',.33,.636),shade='#3d5064'
const paper=practical('#f9db98',.806),light=practical('#fff2da',1.264)
const emblem=paint(1450,219,(c,w,h)=>{
  rectangle(c,0,0,w,h,red)
  text(c,'〒',144,114,187,white,179)
  text(c,'青 葉 坂 郵 便 局',807,89,111,white,1038)
  text(c,'A O B A Z A K A     P O S T     O F F I C E',799,175,33,white,934)
})
const collection=paint(320,209,(c,w,h)=>{
  rectangle(c,0,0,w,h,white)
  text(c,'取り集め時刻',158,27,29,red,274)
  for(const [i,v] of ['平   日    10:00   16:15','土   曜    11:30   15:00','日・祝    11:00   14:30'].entries()){
    text(c,v,157,65+i*51,23,ink,292)
    rectangle(c,17,86+i*51,286,2,ink)
  }
})
function pillar(p,x,z){
  const g=group(p,x,0,z)
  cyl(g,.359,.119,0,.059,0,grey,27)
  cyl(g,.274,.287,0,.203,0,charcoal,23)
  cyl(g,.255,1.185,0,.884,0,red,28)
  for(const y of [.314,.387,1.423,1.481])cyl(g,.267,.044,0,y,0,verm,28)
  mesh(g,new T.SphereGeometry(.306,25,8,0,Math.PI*2,0,HALF),0,1.498,0,red).scale.y=.563
  cyl(g,.309,.047,0,1.493,0,verm,33)
  box(g,.393,.082,.143,0,1.311,.218,red,.019).rotation.x=.289
  box(g,.334,.113,.098,0,1.211,.214,ink,.016)
  box(g,.364,.028,.124,0,1.143,.223,verm)
  for(const s of [-1,1])box(g,.019,.147,.122,s*.173,1.219,.214,verm)
  box(g,.257,.231,.052,0,1.002,.234,red,.007)
  panel(g,.171,.137,0,1.042,.263,badge('〒','',red,white,{rim:false,ratio:1.2}),0,0,.256)
  panel(g,.243,.078,0,.933,.263,badge('POST','',red,white,{rim:false,ratio:3.03}),0,0,.272)
  box(g,.221,.189,.045,0,.717,.249,brass,.008)
  panel(g,.195,.154,0,.717,.273,collection)
  box(g,.267,.807,.084,0,.834,-.222,verm,.019)
  return g
}
function stamps(){
  return paint(548,651,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#f6eddb')
    text(c,'ふるさと切手',271,58,58,red,444)
    text(c,'青葉坂をめぐる',273,126,34,ink,434)
    for(let i=0;i<4;i++){
      const x=51+227*(i%2),y=189+206*Math.floor(i/2)
      rectangle(c,x,y,207,184,ink)
      rectangle(c,x+4,y+4,199,176,white)
      const img=travelPrint(i).image
      c.drawImage(img,21,113,440,343,x+12,y+11,184,147)
      text(c,'日本　　青葉坂　　85',x+99,y+167,14,ink,172)
      for(let j=0;j<15;j++){
        for(const a of [0,184])circle(c,x+8+13.5*j,y+a,3,stock)
        for(const a of [0,207])circle(c,x+a,y+8+11.8*j,3,stock)
      }
    }
    text(c,'まちの景色を一枚に。',274,605,28,ink,470)
  })
}
function vestibule(p,n){
  // Under the post office awning is a recessed arcade with timber doors,
  // post boxes, shuttered counter and a rack of the four local postcards.
  box(p,7.892,.187,2.049,0,.048,.814,grey)
  n.floor(0,.812,7.903,2.063,.143,'tile')
  for(let i=0;i<22;i++)for(let k=0;k<5;k++){
    box(p,.352,.011,.361,(i-10.5)*.358,.143,.184+.368*k,(i+k)%2?stock:'#baafa3')
  }
  const posts=[-3.902,3.902]
  for(const x of posts){
    box(p,.352,3.491,2.141,x,1.74,.762,brick)
    n.block(x,.757,.362,2.156,-.24,3.48)
    for(let i=0;i<21;i++){
      box(p,.356,.013,.042,x,.212+.146*i,1.84,'#684239')
    }
    box(p,.393,.332,2.18,x,.171,.777,grey)
  }
  box(p,8.294,.362,2.45,0,3.099,.895,stock)
  for(let i=0;i<15;i++)box(p,.16,.091,1.854,(i-7)*.484,2.904,.987,charcoal)
  for(const x of [-2.429,0,2.429]){
    box(p,.639,.066,.264,x,2.837,1.111,light)
  }
  box(p,8.191,1.119,.311,0,3.703,1.9595,red)
  panel(p,7.672,.873,0,3.756,2.118,emblem,0,0,.717)
  box(p,8.419,.127,2.442,0,4.289,.937,charcoal)
  box(p,8.368,.118,2.17,0,3.198,.796,white)
  box(p,2.233,2.748,.193,-.123,1.497,.064,charcoal)
  for(const s of [-1,1]){
    const x=-.122+s*.531
    box(p,1.021,2.35,.103,x,1.351,.161,'#614137')
    box(p,.887,1.783,.053,x,1.465,.213,shade)
    for(const k of [-1,1])box(p,.023,1.752,.014,x+.144*k,1.47,.245,grey)
    box(p,.932,.069,.039,x,.989,.253,brass)
    box(p,.923,.056,.054,x,1.949,.25,rim)
    box(p,.056,.484,.079,x-s*.369,1.137,.301,brass,.027)
    for(const y of [.921,1.356])box(p,.044,.041,.071,x-s*.369,y,.267,brass)
    if(s===1)box(p,.482,.334,.031,x,1.623,.251,charcoal)
    if(s===1)panel(p,.467,.319,x,1.623,.269,badge('準備中','CLOSED',white,ink,{ratio:1.51}),0,0,.213)
  }
  panel(p,1.862,.257,-.124,2.684,.164,badge('郵 便 窓 口     9 –17 時','',red,white,{ratio:7.36}),0,0,.273)
  box(p,2.234,1.631,.234,-2.352,1.513,.1055,grey)
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    const x=-3.211+.429*i,y=.866+.251*j
    box(p,.421,.238,.04,x,y,.232,i%2?rim:grey)
    box(p,.117,.05,.016,x-.088,y+.024,.258,white)
    box(p,.054,.036,.019,x+.117,y,.259,brass)
    box(p,.342,.017,.021,x,y+.086,.261,charcoal)
  }
  box(p,1.832,.243,.239,-2.358,2.504,.107,grey)
  panel(p,1.791,.216,-2.358,2.504,.229,badge('郵便私書箱    P.O. BOX','',green,white,{ratio:8.73}),0,0,.298)
  n.block(-2.342,.194,2.291,.389)
  box(p,.876,1.012,.116,1.629,1.879,.04,charcoal)
  board(p,.932,1.081,1.629,1.879,.133,stamps(),0,.185,false,brass)
  box(p,1.237,1.717,.199,2.884,1.485,.076,charcoal)
  box(p,1.158,1.59,.03,2.887,1.483,.189,paper)
  for(const y of [1.139,1.847])for(const x of [2.628,3.141]){
    const i=(x>3?1:0)+(y>1.5?2:0)
    panel(p,.424,.634,x,y,.207,travelPrint(i),0,0,.254)
  }
  box(p,2.493,.093,.497,2.303,.63,.23,brick)
  for(const x of [1.224,3.376])box(p,.076,.181,.356,x,.496,.158,charcoal)
  n.block(2.332,.211,2.422,.497)
  // The display tray tilts with the cards and rests on a low plinth.
  box(p,1.124,.055,.235,1.786,.703,.31,charcoal)
  const rack=group(p,1.786,.829,.31);rack.rotation.x=-.37
  box(rack,1.092,.024,.148,0,-.119,0,brick)
  box(rack,1.091,.217,.017,0,-.015,-.066,brick)
  box(rack,1.1,.035,.022,0,-.102,.068,brass)
  for(let i=0;i<5;i++){
    const a=group(rack,(i-2)*.218,0,0)
    box(a,.186,.216,.116,0,0,0,white)
    panel(a,.172,.206,0,0,.062,travelPrint((i+1)%4))
  }
  const x=2.927
  pot(p,x,.145,1.044,.826,3)
  n.block(x,1.04,.421,.442)
  n.cover(0,.99,8.106,2.137,3.117)
}
export function postOffice(ctx){
  const site=[-38.454,0,16.926,2],n=ctx.nav.local(site,'郵便局')
  const p=group(ctx.root,site[0],0,site[2]);p.rotation.y=Math.PI;p.name='青葉坂郵便局'
  const h=6.771
  n.block(0,-4.343,8.183,8.873,-.169,h,'郵便局')
  box(p,8.142,h,8.774,0,h*.5,-4.376,stock)
  box(p,8.231,.449,8.942,0,.212,-4.353,grey)
  box(p,8.371,.277,8.974,0,h-.071,-4.353,white)
  for(let i=0;i<13;i++)box(p,8.174,.033,8.813,0,.799+i*.461,-4.376,'#9e9389')
  for(const [x,z,a] of [[0,0,0],[-4.083,-4.377,-HALF],[4.083,-4.377,HALF],[0,-8.769,Math.PI]]){
    const g=group(p,x,0,z);g.rotation.y=a
    for(const u of [-2.468,0,2.468]){
      box(g,1.887,1.374,.135,u,5.219,.052,charcoal)
      box(g,1.783,1.291,.066,u,5.223,.119,u===0?paper:shade)
      for(let k=-1;k<=1;k++)box(g,.042,1.351,.061,u+k*.464,5.215,.165,rim)
      for(const y of [5.497,5.643,5.799])box(g,1.784,.115,.043,u,y,.184,grey).rotation.x=-.322
      box(g,2.146,.117,.364,u,4.518,.163,white)
      if(a!==0){
        box(g,1.774,1.45,.23,u,.956,.035,grey)
        for(const off of [-1,1])box(g,.774,.846,.07,u+off*.418,1.889,.087,shade)
        for(let j=-4;j<=4;j++)box(g,.032,.931,.059,u+j*.182,1.875,.155,rim)
        for(const d of [-.257,.257]){
          box(g,.078,.361,.062,u+d,2.722,.013,rim)
          box(g,.097,.043,.531,u+d,2.566,.247,rim)
        }
        ac(g,u,2.965,.288)
      }
    }
    if(a!==0){
      const [a1,b1]=n.at(x,z)
      ctx.nav.block(a1,b1,a===Math.PI?7.879:.316,a===Math.PI?.316:8.547,-.11,4.343,'郵便局')
    }
  }
  vestibule(p,n)
  aerial(p,-3.114,h+.121,-6.881,3)
  for(let i=0;i<3;i++)box(p,1.331,.731,1.524,2.057,h+.363,-1.967-i*2.116,grey)
  const x=-2.187,z=2.396
  pillar(p,x,z)
  n.block(x,z,.577,.578,-.11,1.653)
  for(const u of [-2.394,.024,2.531]){
    const [a,b]=n.at(u,1.177);ctx.lamp(a,2.373,b,'#ffe1a5',1.21,3.83)
  }
  // Carry the double-sided sign past the cornice on a pair of outriggers.
  const bladeX=-3.697
  box(p,.151,.863,.087,bladeX,4.828,.039,charcoal)
  box(p,.102,.842,.108,bladeX,4.75,2.038,charcoal)
  for(const y of [4.514,5.144])box(p,.082,.094,2.277,bladeX,y,1.151,charcoal)
  board(p,1.107,1.191,bladeX,4.694,2.82,badge('〒','JP',red,white,{ratio:.926}),-HALF,.769,true)
  const [a,b]=n.at(x,z)
  ctx.actions.push({id:'post',x:a,z:b,y:.075,radius:2.05,hint:'制作风景明信片',tip:'青葉坂郵便局',run(){ctx.events.push({id:'post',x:a,y:1.167,z:b})}})
  freeze(p)
  ctx.land.rect(-42.921,-33.578,13.565,26.176,'paver')
}

