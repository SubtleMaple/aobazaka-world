import * as T from 'three'
import {group,box,cyl,mesh,rod,cable,freeze,random,metal,HALF,paint,panel,glow,lamp} from '../../kit.js'
import {badge,board,practical,glass,circle,text,rectangle,line,travelPrint} from '../../world/graphics.js'
import {wood,beam,quilt,brass,oldGold} from '../../world/joinery.js'
import {clockFace} from '../../world/clocks.js'
import {wetGlass} from '../../render/weather.js'
import {slider} from '../../player/doors.js'
import {pot,gable,ac} from '../../world/shopkit.js'
import {coffeeSign,roundLogo,offerings,flavors,pastry,coffee,creamSoda} from './sweets.js'
import {seaMosaic} from '../metro/coast.js'
import {steam} from '../../world/effects.js'

export const KISSA=[181.087,0,13.429,2]
const W=12.392,D=9.123,Y=.148,H=3.718,doorX=.428,barTop=1.1105
const ink='#252a2e',steel=metal('#929494'),beige='#ead6a5',cream='#f6edcf',jade='#205851'
const red='#962e27',leather='#6e322c',darkRed='#4e2723',gold='#d5a558'
const walnut=wood('#83472a'),chestnut=wood('#7a3d25',true),cacao=wood('#532f21'),cedar=wood('#ae6735')
const tile='#e2d6b6',slate='#556664',black='#272121',wall='#b58456',clay='#a95437'
const bulb=practical('#ffe3a5',2.274),lampShade=lamp('#f8be6f',1.89),milk=practical('#ffe5b9',1.173)
const glaze=glass('#aad4cf',.153),pi=Math.PI
const r=random(4577)
function light(ctx,n,x,y,z,k,d,tint='#ffd691'){
  const [u,v]=n.at(x,z)
  ctx.lamp(u,y,v,tint,k,d,1.188)
}
function shade(p,x,y,z,radius=.319,variant=0){
  const g=group(p,x,y,z),r=radius
  cyl(g,.009,H-y-.081,0,(H-y)/2+.044,0,ink,6)
  cyl(g,.069,.152,0,.261,0,oldGold,9)
  cyl(g,.106,.043,0,.222,0,ink,11)
  if(variant===0){
    mesh(g,new T.CylinderGeometry(.089,r,.22,14),0,.111,0,lampShade)
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7
      rod(g,[r*Math.sin(a),.004,r*Math.cos(a)],[.086*Math.sin(a),.221,.086*Math.cos(a)],.009,brass,5)
    }
  }else{
    mesh(g,new T.CylinderGeometry(.122,r,.147,16),0,.144,0,jade)
    cyl(g,r,.064,0,.047,0,jade,16)
  }
  cyl(g,r+.008,.024,0,.009,0,oldGold,16)
  cyl(g,r*.895,.025,0,-.012,0,bulb,16)
  mesh(g,new T.SphereGeometry(.093,12,8),0,-.004,0,bulb)
}
function building(ctx,p,root,n){
  const pane=wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity)
  const left=doorX-.842,right=doorX+.842
  box(p,W,.21,D,0,.028,-D/2,slate)
  box(p,W-.152,.026,D-.147,0,.133,-D/2,'#995d39')
  for(let j=0;j<42;j++){
    const v=-.121-j*(D-.081)/42
    box(p,W-.181,.019,(D-.086)/42-.005,0,.139,v,j%3?walnut:cedar)
    for(let i=-1;i<=1;i++)box(p,.011,.009,.21,i*4.142+(j%3-1)*1.264,.147,v,cacao)
  }
  for(let i=-8;i<9;i++)for(let j=0;j<5;j++){
    const u=i*.313+doorX,v=-.247-j*.313
    box(p,.306,.014,.307,u,Y+.009,v,(i+j)%2?tile:jade)
  }
  n.floor(0,-D/2,W,D,Y,'wood')
  n.cover(0,-D/2,W,D,H,-.281,'cafe')
  n.block(0,-D+.061,W,.219,-.296,H)
  box(p,W,H,.233,0,H*.5,-D+.043,beige)
  for(const s of [-1,1]){
    const x=s*(W/2-.081)
    n.block(x,-D/2,.207,D,-.34,H)
    box(p,.201,H,D-3.629,x,H*.5,-(D+3.629)/2,beige)
    box(p,.224,.812,3.659,x,.396,-1.814,clay)
    box(p,.222,1.018,3.681,x,H-.49,-1.814,wall)
    for(let k=0;k<4;k++)box(p,.26,2.008,.079,x,1.746,-k*1.183,chestnut)
    const glassPanel=mesh(p,new T.PlaneGeometry(3.516,1.918),x,1.75,-1.785,pane)
    glassPanel.rotation.y=s*HALF
    for(const h of [.833,2.308,2.702])box(p,.287,.083,3.582,x,h,-1.809,cacao)
    box(p,.436,.074,3.63,x,.859,-1.806,walnut)
    box(p,.152,.938,D,x-s*.119,.534,-D/2,walnut)
    for(let j=0;j<21;j++)box(p,.038,.793,.05,x-s*.193,.574,-.216-j*.426,chestnut)
    box(p,.201,.064,D,x-s*.156,1.04,-D/2,oldGold)
    box(p,.168,.136,D,x-s*.129,3.341,-D/2,cacao)
    for(const k of [0,1,2,3,4])box(p,.236,H,.179,x,H/2,-k*D/4,chestnut)
    box(p,.28,H,.243,x,H*.5,.029,cacao)
    cyl(p,.072,3.778,x+s*.194,1.859,-.368,'#65554b',9)
    for(let j=0;j<4;j++)cyl(p,.091,.054,x+s*.194,.334+j*.897,-.368,oldGold,9)
    for(const h of [.132,1.147,3.086,3.528])box(p,.116,.118,D,x+s*.138,h,-D/2,walnut)
    ac(p,s*W*.347,1.463,-D-.231,.966).rotation.y=pi
    n.block(s*W*.347,-D-.176,1.103,.527,-.231,1.856)
  }
  for(const [a,b] of [[-W/2,left],[right,W/2]]){
    const w=b-a,u=(a+b)/2
    n.block(u,0,w,.171,-.271,H)
    // The top course finishes at .6435. Leave a mortar bed up to .648,
    // then seat the walnut sill without a shared face at either jamb.
    box(p,w,.653,.206,u,.3215,0,clay)
    for(let j=0;j<4;j++){
      const count=Math.round(w/.321)
      for(let k=0;k<count;k++){
        const t=(k+.5)/count-.5
        box(p,w/count-.01,.129,.054,u+w*t,.144+j*.145,.099,['#b7472c','#b9603b','#c7794e','#a55434'][(j+Math.floor(4*r()))%4])
      }
    }
    box(p,w,1.064,.182,u,3.212,0,beige)
    // Return each trim into the jamb so the exposed end clears the masonry.
    for(const h of [2.353,2.714,3.271])box(p,w-.032,.079,.237,u,h,.021,h===2.353?jade:cacao)
    box(p,w,.105,.577,u,.7005,-.081,walnut)
    mesh(p,new T.PlaneGeometry(w,1.987),u,1.693,-.013,pane)
    const count=Math.round(w/1.842)
    for(let j=0;j<=count;j++){
      const x=a+j*w/count
      box(p,.094,2.153,.167,x,1.716,.024,walnut)
      if(j===count)continue
      box(p,w/count-.079,.288,.061,x+w/count*.5,2.53,.01,j%2?jade:'#8f6040')
      for(let k=0;k<6;k++){
        box(p,.047,.277,.073,x+w/count*(k+.5)/6,2.539,.038,oldGold).rotation.z=.463
        box(p,.019,.258,.021,x+w/count*(k+.5)/6,2.532,-.028,cream).rotation.z=-.454
      }
    }
  }
  box(p,1.759,1.159,.173,doorX,3.171,0,beige)
  for(const x of [left,right]){
    box(p,.168,2.824,.189,x,1.433,.072,chestnut)
    box(p,.171,.219,.232,x,.179,.069,brass)
  }
  box(p,1.938,.151,.238,doorX,2.621,.076,cacao)
  const threshold=.794
  box(p,1.853,.139,threshold+.015,doorX,.043,threshold/2-.0075,slate)
  box(p,1.724,.038,.091,doorX,.123,.023,oldGold)
  n.floor(doorX,threshold/2,1.853,threshold,.1125,'stone')
  box(p,1.758,.017,.525,doorX,.116,.529,'#71402f')
  for(let i=0;i<5;i++)box(p,1.703,.014,.033,doorX,.12,.34+i*.096,'#945b3a')
  const leaf=group(root,doorX,0,.17)
  box(leaf,1.629,.474,.113,0,.368,0,jade)
  box(leaf,1.633,.103,.114,0,2.531,0,jade)
  for(const u of [-.766,.766]){
    box(leaf,.092,2.431,.124,u,1.343,0,jade)
    box(leaf,.022,2.381,.136,u,1.341,0,oldGold)
  }
  mesh(leaf,new T.PlaneGeometry(1.456,1.908),0,1.54,0,pane)
  for(const h of [.608,1.104,2.279])box(leaf,1.459,.051,.099,0,h,0,jade)
  for(const v of [-1,1]){
    panel(leaf,.618,.618,0,1.817,.012*v,roundLogo,v>0?0:pi,0,.383)
    rod(leaf,[-.539,.994,v*.104],[-.539,1.367,v*.104],.024,brass,8)
    for(const h of [.992,1.366])box(leaf,.051,.056,.129,-.539,h,.068*v,oldGold)
  }
  box(leaf,.061,.448,.034,-.539,1.179,0,oldGold)
  box(leaf,.261,.071,.031,.221,1.313,.013,brass)
  board(leaf,.496,.14,.221,1.313,.034,badge('営業中  •  OPEN','',cream,jade,{ratio:3.74}),0,.344,true,cacao,.022)
  slider(ctx,KISSA,leaf,{width:1.614,amount:1.641,depth:.153,height:2.572,label:'汐待ち・玄関',offset:.034})
  box(p,W,.18,D,0,H+.051,-D/2,cacao)
  for(let i=-7;i<=7;i++)box(p,.803,.082,D-.038,i*.813,H-.034,-D/2,i%3?walnut:chestnut)
  for(let i=0;i<5;i++){
    const z=-.261-i*2.102
    box(p,W,.174,.166,0,H-.151,z,cacao)
    // Leave the print frames and their picture lights below the braces.
    for(const s of [-1,1])beam(p,[6.046*s,3.154,z],[4.974*s,3.538,z],.14,.161,chestnut)
  }
  gable(p,W,D,0,H+.128,-D/2,{rise:1.801,color:'#385254',fill:'#c09b6c',run:.711})
  for(const s of [-1,1]){
    const g=group(p,s*(W/2+.104),0,-4.571);g.rotation.y=s*HALF
    box(g,1.272,.637,.073,0,4.406,.014,jade)
    for(let j=-5;j<6;j++)box(g,.054,.623,.064,j*.115,4.404,.055,cacao)
    for(const dx of [-.736,.736])box(g,.078,.473,.192,.395+dx,2.497,-.046,cacao)
    board(g,2.329,.56,.395,2.497,.076,coffeeSign,0,.276)
  }
  for(const s of [-1,1]){
    const x=s*(W/2-.338)
    cyl(p,.095,3.873,x,1.923,-D-.123,'#605448',11)
    for(let j=0;j<4;j++)cyl(p,.119,.044,x,.32+j*.94,-D-.123,oldGold,10)
  }
  for(const x of [-2.474,0,2.421]){
    box(p,1.917,1.066,.083,x,2.064,-D-.106,jade)
    box(p,1.839,.986,.049,x,2.064,-D-.166,milk)
    for(let j=-2;j<=2;j++)box(p,.039,.984,.088,x+j*.367,2.061,-D-.189,jade)
    box(p,2.034,.117,.349,x,2.646,-D-.241,cacao)
  }
  board(p,2.161,.536,0,3.153,-D-.099,coffeeSign,pi,.406)
}

function frontage(ctx,p,n){
  const w=W+.273
  for(let i=0;i<28;i++){
    const x=(i-13.5)*w/28,tint=i%2?jade:'#d9bc82'
    quilt(p,1,9,(u,v)=>[x+(u-.5)*w/28,3.381-.705*(.294*v+.706*v*v),.12+1.697*v],tint)
    quilt(p,7,1,(u,v)=>[x+(u-.5)*w/28,2.676-v*(.161+.081*Math.sin(u*pi)),1.817],tint)
    if(i%4===0){
      const a=x-.191
      rod(p,[a,2.278,.128],[a,2.677,1.76],.023,brass,9)
      rod(p,[a,3.181,.092],[a,2.674,1.768],.021,ink,9)
    }
  }
  rod(p,[-w/2,2.679,1.782],[w/2,2.679,1.782],.033,oldGold,9)
  n.cover(0,.912,w,1.822,2.92,-.238,'eave')
  board(p,4.417,1.042,0,3.569,1.718,coffeeSign,0,.683,false,cacao,.169)
  for(const x of [-1.671,0,1.671]){
    box(p,.077,1.236,.079,x,3.519,1.595,cacao)
    beam(p,[x,3.153,1.649],[x,4.047,.244],.064,.077,ink)
    rod(p,[x,3.929,1.712],[x,4.153,2.09],.023,brass,7)
    cyl(p,.148,.108,x,4.152,2.088,ink,11)
    cyl(p,.118,.036,x,4.076,2.088,bulb,11)
  }
  for(const x of [-5.789,-2.521,2.358,5.732]){
    cyl(p,.041,.649,x,2.745,1.041,brass,9)
    cyl(p,.176,.378,x,2.359,1.041,lampShade,12)
    for(const h of [2.153,2.569])cyl(p,.218,.067,x,h,1.041,jade,12)
    for(let j=0;j<5;j++)cyl(p,.012,.455,x+.177*Math.sin(j*1.257),2.369,1.041+.177*Math.cos(j*1.257),brass,5)
    glow(p,x,2.332,1.082,1.913,'#ffb348',.31)
    light(ctx,n,x,2.168,1.327,1.119,4.71,'#ffbb61')
  }
  light(ctx,n,.324,3.746,2.521,1.723,5.308)
  const pole=group(p,-5.664,0,1.842)
  cyl(pole,.066,3.591,0,1.773,0,jade,11)
  cyl(pole,.133,.418,0,.197,0,oldGold,11)
  box(pole,.158,.114,.401,0,3.552,.072,oldGold)
  cyl(pole,.779,.071,0,4.291,.181,jade,36).rotation.z=HALF
  for(const v of [-1,1]){
    panel(pole,1.513,1.513,v*.038,4.291,.181,roundLogo,v*HALF,0,.76)
  }
  n.rail(-5.664,1.842,-5.664,1.842,.095,-.19,4.88)
  const g=group(p,-1.342,0,1.041);g.rotation.y=-.243
  for(const i of [-1,1]){
    for(const j of [-1,1])box(g,.053,1.282,.064,.478*i,.632,.144*j,chestnut).rotation.x=-.216*j
  }
  board(g,.901,1.078,0,.72,.142,offerings,0,.229,false,cacao,.059).rotation.x=-.219
  box(g,1.09,.091,.084,0,1.28,.004,cedar)
  n.block(-1.342,1.041,1.087,.716,-.24,1.359)
  for(const [u,k,i] of [[-5.449,.746,2],[-4.563,.941,4],[-3.692,.651,2],[-2.21,.557,1],[1.905,.82,3],[3.212,.527,4],[4.716,.647,3],[5.487,.837,2]]){
    pot(p,u,0,.557,k,i)
    n.block(u,.546,k*.612,k*.651,-.281,k)
  }
}
function chair(p,x,z,q=0){
  const g=group(p,x,Y,z);g.rotation.y=q
  for(const s of [-1,1]){
    for(const t of [-1,1])beam(g,[.229*s,.004,.226*t],[.184*s,.411,.166*t],.046,.046,cacao)
    beam(g,[.196*s,.387,-.183],[.209*s,.939,-.26],.046,.057,cacao)
    box(g,.042,.039,.419,.191*s,.226,0,cacao)
  }
  box(g,.527,.08,.506,0,.394,0,cacao,.023)
  box(g,.533,.099,.516,0,.466,0,leather,.041)
  box(g,.501,.291,.079,0,.802,-.243,red,.035).rotation.x=-.147
  box(g,.537,.048,.084,0,.961,-.269,cacao,.019)
  for(let i=-1;i<=1;i++)box(g,.012,.234,.038,.106*i,.797,-.207,darkRed).rotation.x=-.147
}
function table(p,x,z,w=1.064){
  const g=group(p,x,Y,z)
  cyl(g,.269,.058,0,.029,0,ink,13)
  cyl(g,.056,.769,0,.396,0,steel,10)
  for(const h of [.099,.666])cyl(g,.076,.063,0,h,0,oldGold,10)
  box(g,w,.064,.791,0,.751,0,cacao,.014)
  box(g,w-.026,.034,.769,0,.791,0,cedar,.008)
  for(const s of [-1,1])box(g,w-.016,.019,.021,0,.742,s*.388,brass)
}
function seating(ctx,p,n){
  const top=Y+.808
  for(const s of [-1,1]){
    const x=s>0?3.842:-3.367,z=-1.181
    table(p,x,z,1.535)
    n.block(x,z,1.527,.791,-.212,1.047)
    chair(p,x+.606,z-.864,0);chair(p,x-.606,z-.864,0)
    for(const i of [-1,1])n.block(x+.606*i,z-.864,.553,.557,-.177,1.148)
    if(s>0){
      coffee(ctx,p,x-.409,top,z+.146,cream)
      pastry(p,x+.019,top,z-.07,1,1.233)
      creamSoda(p,x+.466,top,z+.131)
    }else{
      pastry(p,x+.167,top,z-.086,0,1.23)
      creamSoda(p,x-.355,top,z-.117,'#52c2d2')
      coffee(ctx,p,x+.565,top,z+.148,jade)
    }
    shade(p,x,2.488,z,.294)
    light(ctx,n,x,2.037,z,.85,3.679,'#ffc479')
    const t=group(p,x+s*1.627,Y,z)
    cyl(t,.167,.311,0,.153,0,jade,11)
    for(let i=0;i<7;i++){
      const a=i*2.399
      const top=[.224*Math.sin(a),.861+r()*.713,.224*Math.cos(a)]
      rod(t,[0,.23,0],top,.009,'#567434',6)
      const leaf=mesh(t,new T.SphereGeometry(1,7,5),...top,i%2?'#4c7e47':'#527052')
      leaf.scale.set(.093,.241,.071);leaf.rotation.set(.422,a,.79)
    }
    n.block(x+s*1.627,z,.39,.39,-.174,.612)
  }
  const x=4.913,rows=[-4.151,-6.767],centre=(rows[0]+rows[1])/2
  // The two back-to-back seats share one timber spine and cap.
  box(p,1.677,1.159,.198,x,Y+.578,centre,cacao)
  box(p,1.716,.067,.439,x,Y+1.179,centre,cacao,.014)
  for(const z of rows){
    table(p,x,z,1.464)
    n.block(x,z,1.449,.811,-.15,1.039)
    const a=group(p,x,Y,z)
    for(const s of [-1,1]){
      const b=group(a,0,0,.822*s);b.rotation.y=s===1?pi:0
      box(b,1.672,.386,.597,0,.192,0,cacao)
      box(b,1.693,.174,.663,0,.429,0,leather,.061)
      box(b,1.686,.967,.192,0,.693,-.294,red,.059).rotation.x=-.168
      if((z-centre)*s>0)box(b,1.716,.067,.231,0,1.179,-.382,cacao,.014)
      for(let k=-3;k<=3;k++)box(b,.019,.56,.042,k*.204,.845,-.227,leather).rotation.x=-.169
      n.block(x,z+.854*s,1.684,.759,-.133,1.364)
    }
    box(a,1.396,.008,.749,0,.813,0,'#a6402a')
    for(let j=0;j<3;j++)box(a,.039,.006,.753,-.427+j*.057,.82,0,cream)
    if(z>-5){
      pastry(p,x-.153,top+.009,z+.061,2,1.3)
      coffee(ctx,p,x+.267,top+.009,z+.117,jade)
      creamSoda(p,x+.49,top+.009,z-.17)
    }else{
      const page=panel(p,.354,.439,x-.398,top+.016,z,offerings,0,-HALF)
      page.rotation.z=.132
      coffee(ctx,p,x+.328,top+.009,z+.064)
    }
    shade(p,x,2.336,z,.331,0)
    light(ctx,n,x,1.841,z,1.088,3.681)
  }
  const framed=group(p,W/2-.234,0,-5.755);framed.rotation.y=-HALF
  for(let j=-1;j<=1;j++){
    box(framed,.687,1.081,.041,1.33*j,2.133,-.054,walnut)
    board(framed,.831,1.251,1.33*j,2.133,0,travelPrint(j+2),0,.169,false,cacao)
  }
  board(p,2.622,.674,4.417,2.312,-D+.188,seaMosaic(),0,.148,false,chestnut,.062)
}

function display(p,n){
  const x=-4.052,z=-5.306,g=group(p,x,0,z),w=2.837
  box(g,w,.691,1.041,0,.463,0,jade)
  box(g,w+.111,.122,1.094,0,.741,0,walnut)
  box(g,w+.11,.088,1.103,0,.178,0,cacao)
  for(let i=0;i<17;i++)box(g,.048,.371,.041,(i-8)*.151,.454,.527,'#113832')
  for(const h of [.268,.659])box(g,w-.052,.028,.053,0,h,.537,brass)
  box(g,1.201,.193,.073,0,.451,.544,walnut)
  board(g,1.293,.299,0,.451,.589,badge('手作りケーキ','PÂTISSERIE',jade,cream,{ratio:4.376,mincho:true}),0,.438,false,oldGold,.042)
  for(const s of [-1,1]){
    box(g,.032,.81,.917,s*(w/2-.027),1.209,0,glaze)
    for(const f of [-1,1])box(g,.051,.831,.046,s*(w/2-.029),1.212,f*.444,brass)
  }
  box(g,w,.81,.022,0,1.214,.444,glaze)
  box(g,w+.041,.031,.932,0,1.614,0,glaze)
  box(g,w+.047,.059,.073,0,1.609,.438,brass)
  box(g,w+.047,.057,.085,0,1.609,-.438,brass)
  for(let j=0;j<2;j++){
    const y=.829+j*.39
    box(g,w-.088,.045,.858,0,y-.0225,0,tile)
    box(g,w-.093,.036,.044,0,y-.016,.427,oldGold)
    box(g,w-.136,.026,.053,0,y+(j?.368:.334),.318,milk)
    for(let k=0;k<4;k++){
      const u=w*((k+.5)/4-.5),v=(k+2*j)%4
      for(const l of [-1,1])pastry(g,u+.161*l,y,.031+l*.051,v,1.14)
      if(j===0)pastry(g,u,y,-.238,v,1.114)
      const a=board(g,.393,.151,u,y+.098,.387,flavors[v],0,.195,false,brass,.018)
      a.rotation.x=-.26
    }
  }
  n.block(x,z,w+.077,1.069,-.238,1.637)
}
function machine(p,x,z){
  const g=group(p,x,barTop-.001,z)
  box(g,1.141,.122,.537,0,.062,0,steel,.022)
  box(g,1.162,.463,.32,0,.328,-.169,red,.039)
  box(g,1.254,.292,.578,0,.547,.014,red,.046)
  box(g,1.189,.18,.034,0,.556,.306,'#ddd4bd',.012)
  box(g,1.193,.059,.553,0,.702,.014,steel)
  for(let i=0;i<22;i++)box(g,.017,.011,.246,(i-10.5)*.045,.121,.136,ink)
  const dial=paint(224,224,(c,w,h)=>{
    circle(c,112,112,109,'#282a26');circle(c,112,112,97,cream)
    for(let i=-6;i<=6;i++){
      c.save();c.translate(112,112);c.rotate(i*.347)
      rectangle(c,-3,-81,6,i%3===0?20:12,ink);c.restore()
    }
    line(c,[[106,122],[144,53]],red,6)
    circle(c,112,112,9,ink);text(c,'bar',112,162,26,ink,98)
  })
  for(const s of [-1,1]){
    const u=s*.262
    cyl(g,.104,.091,u,.376,.162,steel,12)
    // Form each portafilter on a single axis, anchored within its group head.
    const grip=d=>[u+s*.6*d,.379,.162+.8*d]
    rod(g,grip(.052),grip(.21),.022,steel,10)
    rod(g,grip(.174),grip(.197),.032,oldGold,10)
    rod(g,grip(.195),grip(.371),.031,ink,10)
    mesh(g,new T.SphereGeometry(.031,10,7),...grip(.371),ink)
    cyl(g,.078,.029,u,.322,.162,black,11)
    cyl(g,.026,.051,u,.283,.167,brass,8)
    cyl(g,.07,.053,s*.473,.548,.332,oldGold,16).rotation.x=HALF
    panel(g,.127,.127,s*.473,.548,.361,dial,0,0,.199)
    for(let j=0;j<3;j++)box(g,.048,.044,.021,u+(j-1)*.071,.568,.326,j===1?jade:ink)
    cyl(g,.034,.054,s*.535,.392,.149,oldGold,11)
    cable(g,[[s*.535,.394,.149],[s*.562,.242,.231],[s*.631,.181,.34]],.013,steel,7)
    rod(g,[s*.621,.19,.326],[s*.641,.17,.351],.016,ink,9)
  }
  panel(g,.166,.154,0,.555,.325,roundLogo,0,0,.496)
  for(let j=-3;j<=3;j++)for(let l=0;l<(j%2===0?2:1);l++){
    cyl(g,.051,.074,j*.132,.768+l*.074,.121,cream,10)
    cyl(g,.053,.012,j*.132,.755+l*.074,.121,oldGold,10)
  }
  const grinder=group(p,x+.826,barTop,z)
  cyl(grinder,.133,.073,0,.0365,0,jade,12)
  cyl(grinder,.106,.34,0,.232,0,jade,12)
  cyl(grinder,.111,.027,0,.385,0,oldGold,16)
  // A chute over a steel dosing cup, with a separate rocker on the motor.
  box(grinder,.134,.088,.065,0,.321,.103,ink,.012)
  box(grinder,.119,.071,.166,0,.321,.147,steel,.012)
  cyl(grinder,.033,.043,0,.273,.189,steel,12)
  cyl(grinder,.027,.012,0,.252,.189,ink,12)
  box(grinder,.159,.059,.212,0,.0295,.152,jade,.014)
  const cup=[[0,0],[.048,0],[.059,.132],[.053,.132],[.043,.006],[0,.006]]
  mesh(grinder,new T.LatheGeometry(cup.map(v=>new T.Vector2(...v)),16),0,.059,.189,steel)
  cyl(grinder,.051,.025,0,.131,.189,'#482617',16)
  const control=group(grinder);control.rotation.y=1.047
  box(control,.074,.108,.036,0,.231,.101,ink,.009)
  box(control,.045,.054,.02,0,.218,.124,red,.007).rotation.x=-.212
  cyl(control,.009,.008,0,.265,.12,milk,9).rotation.x=HALF
  mesh(grinder,new T.CylinderGeometry(.162,.065,.323,12),0,.556,0,'#4a2d21')
  for(let i=0;i<52;i++){
    const a=i*2.397,b=.42+.286*r(),k=.063+.087*(b-.41)/.306
    const bean=mesh(grinder,new T.IcosahedronGeometry(.019,0),k*Math.cos(a),b,k*Math.sin(a),i%2?'#6e4531':'#41281e')
    bean.scale.y=.76
  }
  mesh(grinder,new T.CylinderGeometry(.182,.081,.345,12),0,.56,0,glaze)
  cyl(grinder,.184,.037,0,.746,0,ink,12)
}
function tin(p,x,y,z,i){
  const a=group(p,x,y,z)
  const color=[jade,red,'#876529','#35455a'][i%4]
  cyl(a,.117,.309,0,.154,0,color,12)
  cyl(a,.12,.027,0,.319,0,brass,12)
  cyl(a,.043,.019,0,.34,0,ink,9)
  for(const h of [.021,.247])cyl(a,.119,.011,0,h,0,oldGold,12)
  const label=['珈琲','紅茶','モカ','水宮'][i%4]
  panel(a,.136,.092,0,.147,.118,badge(label,'',cream,ink,{mincho:true,ratio:1.483}),0,0,.167)
}
function oakWall(ctx,p,n){
  const g=group(p,-1.492,.012,-8.614)
  const sides=[-5.561,2.472],mid=(sides[0]+sides[1])/2,span=sides[1]-sides[0]
  const height=barTop-.075-Y,cap=barTop-.0375
  box(g,span+.188,height,.752,mid+1.492,Y+height/2-.012,.066,chestnut)
  box(g,span+.223,.075,.86,mid+1.492,cap-.012,.133,cedar)
  box(g,8.017,2.739,.291,0,2.238,-.237,jade)
  for(let i=-2;i<=2;i++)box(g,.101,2.39,.472,i*1.958,2.274,-.035,cacao)
  for(let i=0;i<4;i++){
    const a=group(g,(i-1.5)*1.956,0,0)
    if(i===1){
      box(a,1.503,1.89,.089,0,2.272,-.064,walnut)
      board(a,1.625,1.986,0,2.272,.021,offerings,0,.357,false,walnut)
      continue
    }
    for(let k=0;k<5;k++){
      const y=1.36+k*.472
      box(a,1.872,.054,.456,0,y-.027,.018,cacao)
      box(a,1.868,.024,.055,0,y-.029,.25,brass)
      if(k%2===1){
        for(let j=0;j<6;j++)tin(a,(j-2.5)*.297,y,.079,j+i)
      }else if(i===3){
        for(let j=0;j<16;j++){
          const h=.231+r()*.162
          box(a,.091,h,.247,(j-7.5)*.111,y+h/2,.08,[red,wall,cream,jade,ink,'#937954'][Math.floor(6*r())])
          for(const h1 of [.052,h-.068])box(a,.089,.016,.012,(j-7.5)*.111,y+h1,.204,gold)
        }
      }else{
        for(let j=0;j<8;j++){
          const x=.216*(j-3.5)
          for(let h=0;h<2;h++){
            cyl(a,.071,.108,x,y+.054+h*.11,.04,(j+k)%3?cream:tile,11)
            cyl(a,.072,.016,x,y+.079+h*.11,.04,j%2?jade:oldGold,11)
            cyl(a,.063,.012,x,y+.108+h*.11,.04,cacao,10)
            mesh(a,new T.TorusGeometry(.032,.008,5,9),x+.069,y+.066+h*.11,.04,tile)
          }
        }
      }
    }
  }
  n.block(mid,-8.579,span+.223,.907,-.21,3.733)
  // Butt the two returns into the back and service counters. The front
  // overhang is deeper than the cabinet below it, so the cuts differ.
  const back=-8.172,backLip=-8.051
  for(const x of sides){
    const front=x<0?-5.853:-5.88,frontLip=x<0?-5.853:-6.004
    box(p,.188,height,front-back,x,Y+height/2,(back+front)/2,chestnut)
    box(p,.223,.075,frontLip-backLip,x,cap,(backLip+frontLip)/2,cedar)
    for(const end of [backLip,frontLip]){
      const seam=end===frontLip&&x<0?end-.021:end
      box(p,.226,.018,.036,x,barTop-.006,seam,oldGold)
    }
    n.block(x,(back+front)/2,.223,front-back,-.241,barTop)
  }
  n.block(-1.488,-6.88,7.692,2.737,-.18,1.863)
}
function service(ctx,root,p,n){
  display(p,n)
  const g=group(p,0,.002,-5.482)
  box(g,5.134,.896,.796,.03,.589,0,jade)
  for(let i=0;i<38;i++)box(g,.039,.838,.066,-2.464+.134*i,.582,.415,chestnut)
  box(g,5.168,.128,.853,.041,.202,0,cacao)
  box(g,5.362,.075,1.044,.029,1.071,0,cedar,.019)
  box(g,5.362,.093,1.005,.027,.994,0,walnut)
  box(g,5.183,.039,.022,.039,.986,.515,brass)
  for(const x of [-2.246,-.701,.844,2.389])rod(g,[x,.315,.381],[x,.379,.591],.021,oldGold,8)
  rod(g,[-2.354,.379,.591],[2.514,.379,.591],.032,oldGold,8)
  n.block(.031,-5.471,5.354,1.048,-.204,1.121)
  for(let i=0;i<3;i++){
    const x=-.763+i*1.233,z=-4.412
    cyl(p,.237,.072,x,Y+.036,z,ink,14)
    cyl(p,.049,.599,x,Y+.347,z,steel,9)
    cyl(p,.212,.079,x,Y+.634,z,cacao,18)
    cyl(p,.24,.084,x,Y+.707,z,red,18)
    mesh(p,new T.TorusGeometry(.239,.015,6,19),x,Y+.726,z,leather).rotation.x=HALF
    n.rail(x,z,x,z,.218,-.221,.947)
    shade(p,x,2.48,z-.722,.242,1)
  }
  for(const u of [-4.894,-3.34])shade(p,u,2.587,-5.128,.254,1)
  machine(p,1.244,-5.589)
  coffee(ctx,p,-.751,barTop,-5.183,cream)
  pastry(p,.404,barTop,-5.174,0,1.271)
  creamSoda(p,2.354,barTop,-5.225,'#63be7d')
  const order=group(p,-1.933,barTop-.008,-5.537)
  for(let j=0;j<3;j++){
    const x=(j-1)*.336
    cyl(order,.14,.056,x,.036,0,ink,13)
    rod(order,[x-.119,.044,0],[x-.119,.671,0],.014,brass,7)
    box(order,.217,.031,.052,x-.027,.273,0,oldGold)
    mesh(order,new T.SphereGeometry(.111,12,8),x,.232,0,glaze)
    mesh(order,new T.SphereGeometry(.101,12,7,0,Math.PI*2,HALF,HALF),x,.229,0,'#652b1b')
    cyl(order,.102,.009,x,.23,0,'#7c4122',12)
    cyl(order,.041,.108,x,.374,0,ink,11)
    cyl(order,.101,.243,x,.535,0,glaze,14)
    cyl(order,.096,.087,x,.463,0,'#533125',14)
    cyl(order,.105,.026,x,.668,0,walnut,12)
    cyl(order,.043,.071,x,.101,0,lamp('#55bcea',1.968),9)
    cyl(order,.071,.023,x,.126,0,brass,10)
  }
  box(p,.984,.196,.101,-1.887,.781,-5.041,cacao)
  board(p,1.051,.279,-1.887,.781,-4.981,badge('サイフォン','SIPHON COFFEE',jade,cream,{ratio:3.78,mincho:true}),0,.33,false,oldGold,.046)
  const cloud=group(root,-1.93,1.769,-5.511)
  for(const x of [-.331,0,.331])steam(ctx,cloud,x,0,0,.443)
  const [x,z]=n.at(-1.824,-4.898)
  let last=-36
  const action={id:'brew',x,z,y:Y,radius:1.981,hint:'试煮虹吸咖啡',tip:'汐待ち · 咖啡沸腾的声音',
    run(){
      last=ctx.climate.state.elapsed
      ctx.events.push({id:'brew',x,y:1.487,z})
      action.enabled=false
    }}
  ctx.actions.push(action)
  ctx.update.push(t=>{
    cloud.visible=t-last<7.42
    action.enabled=t-last>7.46
  })
}

function wallArt(ctx,p,n){
  const u=-W/2+.233,g=group(p,u,0,-5.919);g.rotation.y=HALF
  for(let i=0;i<3;i++){
    const x=(i-1)*1.352
    box(g,.837,1.323,.113,x,2.193,-.006,walnut)
    box(g,.084,.059,.209,x,2.979,.028,cacao)
    board(g,.931,1.414,x,2.193,.083,travelPrint(i+1),0,.128,false,cacao)
    box(g,.841,.055,.219,x,2.979,.189,brass)
    box(g,.639,.039,.169,x,2.935,.189,milk)
  }
  const rack=group(p,3.244,0,-8.256)
  box(rack,1.126,2.491,.322,0,1.352,0,walnut)
  n.block(3.247,-8.212,1.178,.431,-.121,2.588)
  for(let k=0;k<5;k++){
    const y=.479+k*.421
    box(rack,1.174,.044,.188,0,y,.2,cacao)
    for(let j=-4;j<=4;j++){
      const h=.192+r()*.174
      box(rack,.081,h,.211,j*.103,y+h/2+.022,.193,[cream,red,slate,jade,'#c29476'][Math.floor(r()*5)])
      box(rack,.051,h*.4,.011,j*.103,y+h/2+.052,.303,'#e2d0ab')
    }
  }
  const face=group(p,0,0,0)
  clockFace(ctx,face,2.453,2.914,-5.388,.365,0,'汐待ち珈琲')
  box(p,.174,.521,.118,2.453,3.305,-5.483,cacao)
  for(const x of [-4.651,-3.159,-1.456,.054,1.567])box(p,.064,.092,.392,x,3.354,-5.656,brass)
  for(const x of [-5.357,-2.726,-.126,2.453])box(p,.109,.182,.157,x,3.602,-5.453,cacao)
  box(p,8.214,.288,.272,-1.443,3.414,-5.453,cacao)
  for(const v of [3.321,3.479])box(p,8.082,.021,.036,-1.434,v,-5.308,gold)
  box(p,1.577,.164,.067,-1.461,3.385,-5.309,cacao)
  board(p,1.754,.368,-1.461,3.279,-5.273,badge('汐 待 ち 珈 琲','','#4e2717',cream,{ratio:4.912,mincho:true}),0,.416,false,oldGold,.038)
}
export function kissaten(ctx){
  const [x,y,z]=KISSA
  const root=group(ctx.root,x,y,z);root.rotation.y=pi
  root.name='海岸通り・汐待ち珈琲'
  const p=group(root),inside=group(root)
  const n=ctx.nav.local(KISSA,'汐待ち珈琲')
  building(ctx,p,root,n)
  frontage(ctx,p,n)
  wallArt(ctx,inside,n)
  seating(ctx,inside,n)
  oakWall(ctx,inside,n)
  service(ctx,root,inside,n)
  for(const [u,v,k,d] of [[.012,-1.881,1.147,4.991],[-3.724,-3.639,1.29,4.384],[-4.917,-5.932,1.379,4.922],
    [-.813,-5.587,1.543,5.771],[1.837,-5.91,1.051,4.3],[-2.207,-7.666,1.172,4.359],
    [1.637,-7.863,.899,3.779],[3.88,-3.264,1.056,4.714],[3.68,-7.177,.822,3.759]]){
    light(ctx,n,u,2.238,v,k,d)
  }
  freeze(p);freeze(inside)
  ctx.dry(inside);ctx.range(inside,x,z+3.2,36);ctx.range(root,x,z,97)
}

