import {box,group,cyl,rod,paint,panel,freeze,random,HALF,metal} from '../kit.js'
import {board,badge,text,circle,rectangle,line,practical} from '../world/graphics.js'
import {chainFence,streetlamp,cone,directions,railFence} from '../world/streetkit.js'

import {bench} from './park.js'
import {beam} from '../world/joinery.js'

const cement='#878681',warm='#ac9f87',moss='#616455',dark='#423f3e'
const ivory='#e5dcc6',blue='#23536c',green='#346454',amber='#e2ae38',red='#b64332'
const iron=metal('#757f80',.571,.514),ink='#202b32'
const lit=practical('#f8d480',1.213),cream=practical('#ffefe0',.715)
const gradient=paint(256,64,(c,w,h)=>{
  rectangle(c,0,0,w,h,amber)
  for(let i=-1;i<7;i++)line(c,[[i*48,0],[i*48+31,64]],ink,21)
})
const closed=paint(768,276,(c,w,h)=>{
  rectangle(c,0,0,w,h,ivory)
  rectangle(c,0,0,w,62,blue)
  text(c,'青 葉 鉄 道　 高 架 下 工 事',w/2,33,33,ivory,w*.94)
  circle(c,124,168,76,red)
  rectangle(c,67,150,114,36,ivory)
  text(c,'通行止',454,143,107,red,423)
  text(c,'道 路 工 事 中',461,231,33,blue,422)
})
function limit(ctx,p,site,w,boardArt=closed){
  const [x,y,z,q]=site,g=group(p,x,y,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'工事柵')
  const count=Math.ceil(w/2.57)
  const pitch=w/count
  for(let i=0;i<count;i++){
    const x=-w/2+pitch*(i+.5)
    for(const a of [-1,1]){
      const u=x+a*pitch*.412
      for(const s of [-1,1])beam(g,[u,.012,s*.431],[u,1.07,0],.063,.076,amber)
      box(g,.206,.086,.147,u,.824,0,iron)
      cyl(g,.063,.232,u,1.081,0,dark,10)
      cyl(g,.042,.148,u,1.244,0,lit,12)
      cyl(g,.071,.037,u,1.317,0,dark,10)
    }
    for(const y of [.328,.894]){
      box(g,pitch-.105,.169,.059,x,y,.131,amber)
      panel(g,pitch-.106,.157,x,y,.164,gradient,0,0,.113)
      panel(g,pitch-.106,.157,x,y,.099,gradient,Math.PI,0,.104)
    }
    if(count<5||i%2===0)cone(g,x+pitch*.432,.697,i%2===0,.967)
  }
  n.block(0,.174,w,.692,-.147,1.476)
  board(g,1.712,.601,0,.897,.216,boardArt,0,.444,false,warm)
  const [a,b]=n.at(0,.671)
  ctx.lamp(a,1.836,b,'#ffb254',1.152,4.29)
}
function underpass(ctx,parent){
  const site=[-71.327,0,9.5,1]
  const p=group(parent,...site.slice(0,3));p.rotation.y=HALF
  for(const t of [-1,1]){
    box(p,1.396,5.943,8.429,t*4.875,2.746,0,cement)
    box(p,1.586,.334,8.553,t*4.893,.152,0,dark)
    box(p,1.938,.452,8.553,t*4.917,4.729,0,warm)
    box(p,.37,.719,8.415,t*3.849,.329,0,ink)
    for(let j=0;j<9;j++){
      box(p,.346,1.331,.081,t*4.061,2.983,j-4,dark)
      box(p,.097,.061,.863,t*3.688,.341,j-4,lit)
    }
    for(let j=0;j<6;j++)box(p,1.451,.067,.089,t*4.887,j*.731+.841,4.208,dark)
    box(p,1.852,.557,.086,t*4.638,1.613,4.224,dark)
    panel(p,.522,1.818,t*4.638,1.613,4.272,gradient).rotation.z=HALF
    box(p,1.704,.141,.184,t*4.895,3.848,4.241,warm)
  }
  box(p,11.451,1.036,8.556,0,5.434,0,cement)
  for(let j=-4;j<=4;j++){
    box(p,8.432,.263,.319,0,4.791,j,ink)
    for(const s of [-1,1])box(p,.473,.112,.317,s*2.646,4.62,j,cream)
  }
  for(const y of [5.953,6.241]){
    box(p,71.061,.183,5.824,2.83,y,0,ink)
    for(const s of [-1,1])box(p,71.072,.257,.344,2.819,y,s*2.941,iron)
  }
  // Continuous edge beams, split only at the road opening. The old
  // modules overlapped the two neighbouring faces by up to 26 cm.
  const pitch=4.667
  box(p,15*pitch,1.629,.133,0,6.903,2.982,cement)
  box(p,15*pitch+.058,.081,.266,0,7.729,2.989,iron)
  for(const s of [-1,1]){
    box(p,6*pitch,6.014,5.569,s*pitch*4.5,3.002,0,cement)
    box(p,6*pitch+.052,.412,6.012,s*pitch*4.5,5.597,0,warm)
  }
  for(let j=-7;j<=7;j++){
    for(let k=0;k<5;k++)box(p,.077,1.777,.23,pitch*(j+(k-2)/5),6.919,3.002,iron)
    if(Math.abs(j)>=2)box(p,.374,5.816,5.97,j*pitch+.121,2.9,0,dark)
    if(j%3===0){
      cyl(p,.116,5.842,j*4.667,9.15,-.217,ink,10)
      box(p,.121,.139,5.454,j*pitch,11.634,-.272,iron)
      for(const v of [-2.111,.61,1.751])cyl(p,.047,.144,j*pitch,11.519,v,iron,7)
    }
  }
  for(const v of [-2.111,.61,1.751])rod(p,[-34.65,11.469,v],[34.634,11.469,v],.021,ink)
  box(p,8.664,5.028,.617,0,2.506,-4.779,'#1d212b')
  for(let j=0;j<18;j++)box(p,8.631,.016,.074,0,.188+j*.229,-4.452,'#373740')
  for(const x of [-3.45,-2.61,-1.33,1.33,2.61,3.45])box(p,.082,.296,.141,x,5.406,4.312,dark)
  board(p,3.578,.717,0,5.441,4.391,badge('緑 町 ガ ー ド','MIDORICHO   |   AOBA  RAILWAY',green,ivory,{ratio:5.16}),0,.421)
  for(const v of [-1.496,2.251])ctx.lamp(-71.327+v,3.641,9.5,'#f9c372',1.167,5.236)
  for(const u of [-3.031,3.031])board(p,1.4,.423,u,5.361,4.389,badge('制限高 4.2 m','',amber,ink,{ratio:3.351}),0,.361)
  limit(ctx,parent,[-67.034,0,9.5,1],7.897)
  ctx.nav.block(-67.475,9.547,1.144,10.966,-.32,9,'西口ガード')
}
function wall(ctx,p,site,w,h,seed){
  const [x,,z,q]=site,r=random(seed)
  const g=group(p,x,0,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'石積')
  const colors=[cement,'#797976','#8c8478','#857f74','#6d7069','#898777']
  box(g,w-.008,.119,.539,0,h-.039,0,cement)
  box(g,w,h,.34,0,h*.5-.043,0,dark)
  const count=Math.ceil(h/.378)
  const ncol=Math.ceil(w/.787),width=w/ncol
  for(let row=0;row<count;row++){
    for(let k=0;k<ncol+(row%2);k++){
      const l=Math.max(0,k-row%2*.5),rgt=Math.min(ncol,k+1-row%2*.5)
      const u=-w/2+(l+rgt)*width*.5
      box(g,(rgt-l)*width-.014,h/count-.015,.084,u,h*(row+.5)/count,.149+r()*.023,colors[Math.floor(r()*6)])
    }
  }
  n.block(0,0,w,.427,-.291,h+.092)
  for(let i=0;i<w;i+=2.192){
    const [u,v]=n.at(-w/2+i,.286)
    ctx.garden.tuft(u,v,.27,.169+r()*.224)
  }
  return g
}
function endBoards(ctx,p){
  const n=ctx.nav,g=ctx.garden,r=random(4222)
  // A low hedge and maintenance fence ahead of the viaduct. Leave the
  // actual river channel open, with a sightline under the steel span.
  // Share posts across adjacent lengths, leaving the depot and river clear.
  for(const [a,b] of [[-68.352,-2.611],[8.446,10.832],[17.184,38.04],[47.97,75.348]]){
    chainFence(ctx,p,[(a+b)/2,0,53.782,2],b-a,1.41,green,.394)
  }
  for(const [a,b] of [[-68.352,-58.11],[-58.11,-48.882],[-48.882,-34.192],[-34.192,-26.674],
    [-26.674,-16.527],[-16.527,-2.611],[8.446,10.832],[17.184,29.823],[29.823,38.04],[47.97,61.494],[61.494,75.348]]){
    const center=(a+b)/2
    for(let i=0;i<b-a;i+=.868){
      const x=a+i+.332
      g.shrub(x,54.319,.878+r()*.526,.729+r()*.696)
      if(r()>.47)g.shrub(x-.348,53.431,.481+r()*.439,.461+r()*.316)
    }
    for(let x=a+.794;x<b;x+=2.569+r()*3.283){
      if(x>33&&x<52||x>9&&x<19)continue
      const h=3.017+r()*3.016
      g.tree(x,55.311+r()*1.411,h,r()>.77?'maple':'green',0,0,false)
    }
    if(center>10||center< -26){
      for(const s of [-1,1])box(p,.044,.493,.073,center+s*.377,1.191,53.753,green)
      board(p,1.004,.483,center,1.053,53.684,badge('線路内立入禁止','山手電鉄',ivory,red,{ratio:2.239}),Math.PI,.169)
    }
  }
  limit(ctx,p,[14.01,0,53.651,2],6.479,badge('車両基地','関係者以外立入禁止',green,ivory,{ratio:2.879}))
  const yard=group(p,14,0,56.477)
  for(const s of [-1,1]){
    box(yard,.226,3.597,.232,s*3.177,1.768,0,dark)
    box(yard,.316,.292,.316,s*3.177,.154,0,cement)
    for(let j=0;j<5;j++)box(yard,.235,.154,.235,s*3.177,.737+.262*j,0,amber)
    cyl(yard,.135,.163,s*3.177,3.545,0,lit)
    for(let k=0;k<3;k++)box(yard,.876,1.769,.108,s*(2.716-k*.925),.915,0,green)
  }
  box(yard,6.732,.192,.262,0,3.327,0,iron)
  board(yard,4.421,.741,0,3.286,0,badge('山 手 電 鉄 ・ 青 葉 車 庫','A O B A    D E P O T',blue,ivory,{ratio:5.862}),Math.PI,.487)
  for(let i=0;i<29;i++)box(yard,.046,1.913,.164,6.243*(i/28-.5),.945,0,iron)
  n.block(14,53.734,6.551,.397,-.3,4.17,'車庫')
  n.block(-.872,53.842,3.577,.228,-.26,2.11,'高架下')
  for(const [x,z,q] of [[37.109,47.141,-1],[49.114,45.449,1],[9.41,48.81,1],[19.33,50.253,-1],[-32.66,48.711,1],[-55.817,50.48,2]])streetlamp(ctx,p,x,z,q)
  for(const x of [-60.421,-46.221,-35.416,24.12,33.266,53.821,63.861]){
    bench(p,x,0,52.847,2.369,Math.PI)
    n.block(x,52.834,2.435,.582,-.241,.981,'高架下')
  }
  ctx.land.rect(-66.512,-32.943,49.015,53.79,'earth')
  ctx.land.line([[-63,51.466],[-35.022,51.431],[-31.811,50.129],[-30.244,49.004]],2.315,'sand')
  ctx.land.line([[17.861,51.496],[30.954,51.487],[35.146,50.937],[35.352,37.526]],3.613,'sand')
  ctx.land.line([[51.714,46.316],[51.533,50.913],[70.345,51.19]],2.669,'path')
}

function east(ctx,p){
  const r=random(881),g=ctx.garden
  const site=[74.609,0,13.271,-1]
  // Finish both retaining walls at the same course, below the projecting
  // spring stones of the arch. Embed the fence posts in the coping.
  const course=2.166,postBase=course-.025
  const barrier=wall(ctx,p,site,6.193,course,1171)
  chainFence(ctx,p,[74.732,postBase,13.253,-1],6.217,1.422,iron,0)
  wall(ctx,p,[74.609,0,4.334,-1],4.317,course,456)
  chainFence(ctx,p,[74.718,postBase,4.337,-1],4.336,1.389,iron,0)
  for(let i=0;i<11;i++){
    const z=3.188+1.219*i
      if(z>5.06&&z<11.74)continue
    const h=1.757+r()*1.814
    g.stone(76.104,z,3.184,h,.363)
    g.shrub(74.821,z,.961+r()*.623,.836+r()*.623,1.988)
    if(i%2===0)g.tree(76.315,z,5.25+r()*3,'green',1.733,1,false)
    g.pine(78.412+r()*5.751,z,7.46+r()*5.311,.931,0,false)
    g.tuft(74.072,z,.451,.316)
  }
  for(let j=0;j<22;j++)g.pine(85+r()*7.41,j%2?15+r()*17:-2-r()*13,7.98+r()*7.23,0,0,false)
  board(barrier,4.737,.851,0,1.293,.245,badge('八幡入口 ・ 終 点','H A C H I M A N     /     B U S   T E R M I N A L',blue,ivory,{ratio:5.45}),0,.561)
  railFence(ctx,p,[73.545,0,12.037,-1],3.594,ivory)
  ctx.land.rect(64.63,74.841,5.018,14.871,'paver')
  ctx.land.rect(49.344,65.749,4.427,14.732,'sand')
  ctx.land.line([[55.48,4.73],[54.872,-1.84],[54.891,-12.286],[54.111,-17.743]],3.345,'sand')
  for(const [x,z,q] of [[73.157,5.301,0],[72.419,13.728,2],[62.822,4.841,0],[52.629,4.949,0],[53.384,13.973,2]])streetlamp(ctx,p,x,z,q)
  for(const [x,z] of [[58.976,4.892],[63.068,4.86],[60.736,4.826],[61.61,4.854]])if(Math.abs(x-61)>.453){
    cyl(p,.102,.721,x,.357,z,dark,9)
    cyl(p,.126,.062,x,.714,z,amber,10)
    ctx.nav.rail(x,z,x,z,.112,-.229,.951,'参道')
  }
  directions(ctx,p,[50.534,0,4.871,-1],[['八幡宮','HACHIMAN',-.728*Math.PI],['茶寮　汀','MIGIWA',0,green],['宵の橋','YOI BRIDGE',Math.PI,blue]])
  directions(ctx,p,[62.262,0,14.131,2],[['青葉坂駅','AOBAZAKA STA.',0,blue],['八幡宮','HACHIMAN',-HALF,red]])
}
function west(ctx,p){
  const r=random(925),g=ctx.garden
  underpass(ctx,p)
  for(const [a,b] of [[-59.441,-40.261],[-40.261,-25.91],[-25.91,-14.614],[-9.41,-8.153],[-3.226,-2.198],[3.541,5.561],[13.277,28.967],[39.97,42.789],[49.672,54.311]]){
    const high=a< -35?2.385:1.427
    const t=wall(ctx,p,[-67.861,0,(a+b)*.5,1],b-a,high,2175+Math.round(b*19))
    if(b-a>5){
      for(let j=a+.319;j<b;j+=.785)g.shrub(-68.076,j,1.215,.764+r()*.903,high-.213)
      for(let j=a+1.216;j<b-.844;j+=2.855+r()*2.1){
        if(a< -25)g.pine(-69.076,j,6.43+r()*5.893,.798,1,false)
        else g.tree(-68.929,j,4.913+r()*4.123,r()>.69?'sakura':'green',.593,1,false)
      }
    }
    if(a< -55||a>50)continue
    if(a< -20&&b> -19)board(t,1.247,.538,0,1.029,.236,badge('山 手 通 り','YAMATE STREET',green,ivory),0,.339)
  }
  ctx.land.rect(-68.31,-64.651,12.801,30.307,'earth')
  ctx.land.line([[-65.931,13.03],[-65.643,25.883],[-65.117,27.752],[-58.119,28.112]],2.026,'sand')
  for(let i=0;i<32;i++){
    const x=-67.513+r()*7.643,z=-42.38-r()*13.371
    if(i%3)g.pine(x,z,5.849+r()*5.628)
    else g.tree(x,z,4.685+r()*5.817,i%6?'maple':'green')
  }
  for(const [x,z,q] of [[-65.311,-15.371,2],[-65.891,4.938,0],[-66.823,14.539,1],[-65.419,27.557,1],[-59.112,40.437,2],[-63.719,50.984,2]])streetlamp(ctx,p,x,z,q,1,3.725)
  for(const z of [17.735,22.424,24.972])g.shrub(-67.057,z,1.037,.791)
  directions(ctx,p,[-63.277,0,14.144,2],[['緑町小路','MIDORI',-HALF],['青葉坂駅','AOBAZAKA STA.',Math.PI,blue]])
}
function hill(ctx,p){
  const n=ctx.nav,g=ctx.garden,r=random(762)
  // Low guardrail at the end of Yamate street. Walk around either end
  // into the foot trails that actually cross the grove.
  railFence(ctx,p,[-30.039,0,-50.891,0],5.978,ivory)
  for(const x of [-33.976,-25.911,-22.787]){
    g.pine(x,-53.027+r()*.551,6.718+r()*2.928)
  }
  directions(ctx,p,[-32.175,0,-45.377,0],[['山桜の宿','YAMAZAKURA',0,green],['富士乃湯','FUJI NO YU',Math.PI,red]])
  directions(ctx,p,[10.914,0,-36.479,0],[['山桜の宿','YAMAZAKURA',0],['木漏れ日の家','KOMOREBI',Math.PI,green]])
  directions(ctx,p,[-15.59,0,-42.82,2],[['山手通り','YAMATE ST.',0],['山桜の宿','YAMAZAKURA',Math.PI]])
  for(const [x,z] of [[-51.142,-39.416],[-43.994,-46.109],[-33.874,-47.646],[-24.191,-45.914],[-14.679,-43.143],[-5.814,-43.737],[3.44,-38.144],[6.98,-44.669],[29.592,-39.537],[34.924,-46.66],[35.001,-57.768],[51.361,-48.829],[59.411,-46.842],[50.191,-34.451]]){
    const g=group(p,x,0,z)
    cyl(g,.193,.176,0,.076,0,cement,8)
    cyl(g,.091,.795,0,.446,0,moss,9)
    cyl(g,.157,.262,0,.972,0,lit,7)
    cyl(g,.183,.066,0,1.139,0,dark,8)
    for(let j=0;j<5;j++)cyl(g,.014,.289,.146*Math.cos(j*1.256),.978,.146*Math.sin(j*1.256),warm,5)
    ctx.lamp(x,1.19,z,'#ffc467',1.216,4.638,1.218)
    n.rail(x,z,x,z,.121,-.113,1.188,'常夜灯')
  }
  // Keep a full walkway in front of the road-end bench and outside the shrine wall.
  for(const [x,z,q] of [[-30.127,-52.976,0],[1.116,-47.118,0],[34.227,-51.794,1],[51.696,-42.159,-1]]){
    bench(p,x,0,z,1.837,q*HALF)
    n.block(x,z,q?.642:1.907,q?1.917:.643,-.128,.99,'休み処')
    ctx.land.disk(x,z,1.568,'sand')
  }
}
function trailEnd(ctx,p){
  // The water keeps running behind a narrow trestle at the top of the map.
  for(const [x,width] of [[32.997,9.964],[55.472,14.77]]){
    railFence(ctx,p,[x,0,-64.891,0],width,green,1.061)
  }
  const g=ctx.garden
  for(const x of [35.751,37.112,49.141,50.47]){
    g.shrub(x,-64.196,1.276,1.432)
    g.pine(x,-66.318,7.339,0,0,false)
  }
  for(const z of [-70.474,77.643]){
    const g=group(p,43,0,z)
    box(g,13.684,.841,5.22,0,.334,0,cement)
    for(const s of [-1,1]){
      box(g,15.946,.271,.411,0,.742,s*2.436,warm)
      box(g,15.83,.091,.116,0,1.546,s*2.431,iron)
      for(let j=-17;j<=17;j++)box(g,.061,.883,.064,j*.448,1.133,s*2.428,iron)
      box(g,1.29,4.213,5.67,s*5.107,-1.321,0,cement)
      box(g,1.976,.454,5.617,s*4.497,-.336,0,dark)
    }
  }
}
export function edges(ctx){
  for(const make of [east,west,hill,endBoards,trailEnd]){
    const p=group(ctx.root)
    p.name='小径と町境 ・ '+make.name
    make(ctx,p)
    freeze(p)
  }
}
