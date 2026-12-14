import * as T from 'three'
import {box,group,mesh,cyl,rod,paint,panel,cable,freeze,HALF,metal,random} from '../kit.js'
import {glass,board,badge,text,circle,rectangle,line,practical,travelPrint} from '../world/graphics.js'
import {beam} from '../world/joinery.js'
import {bench} from './park.js'

const site=[68.386,0,11.557,0],X=site[0],Z=site[2]
const dark='#16202a',ink='#242735',rubber='#16191f',glassColor=glass('#577b87',.221)
const cream='#efe7ce',warn='#df792a',ivory='#f6f0db',yellow='#eeba37'
const mint='#1d807c',cyan='#3b9283',sea='#145464',blue='#205468',green='#4d937b'
const light=practical('#fff2d1',1.714),tail=practical('#f75527',1.69),blink=practical('#ff972b',1.435)
const chrome=metal('#bcbfbb',.215,.727),steel=metal('#79878a',.29,.596),rim='#616d71'
const sign=paint(972,198,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#151623');rectangle(c,8,11,197,176,'#de8428')
  text(c,'青 02',106,99,72,dark,161)
  text(c,'緑町商店街 経由',586,37,47,'#ffbb61',622)
  text(c,'青 葉 坂 駅',585,113,83,'#ffb244',679)
  text(c,'Aobazaka Station',586,175,27,'#ffd08a',516)
  for(let x=0;x<w;x+=5)rectangle(c,x,0,1.2,h,'#170d1594')
  for(let y=0;y<h;y+=5)rectangle(c,0,y,w,1.2,'#1d161692')
})
const front=paint(586,136,(c,w,h)=>{
  rectangle(c,0,0,w,h,mint)
  circle(c,63,66,51,ivory)
  for(let j=0;j<3;j++){
    const x=43+j*18
    line(c,[[x-2,94],[x,44-4*j],[x+19,59]],mint,11)
  }
  text(c,'青 葉 バ ス',339,53,57,ivory,412)
  text(c,'A O B A    C I T Y    B U S',337,103,19,ivory,426)
})
const plate=badge('青葉  230','あ ・ 21 4',sea,ivory,{ratio:2.17})
const launch=badge('乗 口','ENTRANCE',blue,ivory,{ratio:1.734})
const exit=badge('降 口','EXIT','#b53b2c',ivory,{ratio:1.734})
const transit=paint(974,199,(c,w,h)=>{
  rectangle(c,0,0,w,h,ivory);rectangle(c,0,0,w,49,sea)
  text(c,'青葉坂循環バス   02    ｜   青葉坂駅ゆき',474,26,31,cream,776)
  const stops=['八幡入口','川沿い','青葉坂駅前','緑町商店街','富士乃湯']
  line(c,[[99,95],[877,95]],sea,8)
  stops.forEach((s,i)=>{
    const x=98.5+i*194.237
    circle(c,x,96,22,i?green:warn);circle(c,x,96,13,ivory)
    text(c,s,x,151,30,ink,171)
  })
})
const seatColors=[blue,'#3a7178','#985244']
const torus=new T.TorusGeometry(.111,.012,6,24)
function tire(p,x,z){
  const g=group(p,x,.417,z*1.106);if(z<0)g.rotation.y=Math.PI
  for(const [r,h,x,color] of [[.419,.201,-.045,rubber],[.331,.011,.062,ink],[.273,.026,.069,steel],[.214,.036,.087,chrome],[.113,.063,.113,steel]]){
    cyl(g,r,h,0,0,x,color,28).rotation.x=HALF
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    cyl(g,.027,.024,.165*Math.cos(a),.165*Math.sin(a),.105,dark,8).rotation.x=HALF
    cyl(g,.012,.037,.088*Math.cos(a),.088*Math.sin(a),.142,chrome,6).rotation.x=HALF
  }
}
const wheels=[-1.895,2.105]
// Cut the same arched openings through the side skins and each stripe.
// A circular trim by itself leaves bodywork across the tyres and rims.
function skirt(p,left,right,y0,y1,depth,color){
  const wells=wheels.filter(x=>x>left&&x<right)
  if(!wells.length){
    box(p,right-left,y1-y0,depth,(left+right)/2,(y0+y1)/2,0,color)
    return
  }
  const edge=(u,y,sign)=>u+sign*Math.sqrt(Math.max(0,.467**2-Math.max(0,y-.419)**2))
  for(let i=0;i<=wells.length;i++){
    const shape=new T.Shape()
    const steps=Math.max(3,Math.ceil((y1-y0)*34))
    const height=j=>y1-(y1-y0)*(1-j/steps)**2
    for(let j=0;j<=steps;j++){
      const y=height(j)
      const x=i===0?left:edge(wells[i-1],y,1)
      if(j===0)shape.moveTo(x,y)
      else shape.lineTo(x,y)
    }
    for(let j=steps;j>=0;j--){
      const y=height(j)
      shape.lineTo(i===wells.length?right:edge(wells[i],y,-1),y)
    }
    shape.closePath()
    mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),0,0,-depth/2,color)
  }
}
function body(ctx,p,n){

  box(p,7.843,.287,2.093,0,.199,0,ink,.067)
  box(p,7.859,.133,2.181,0,.286,0,rim,.039)
  box(p,7.611,.034,2.117,0,.344,0,'#586663')
  n.floor(0,0,7.819,2.314,.36,'bus')
  n.cover(0,0,7.921,2.381,2.723,-.238,'bus')
  box(p,2.06,.241,2.136,2.756,.454,0,rim)
  n.floor(2.778,0,2.14,2.084,.577,'bus')
  box(p,.081,.059,2.098,1.742,.541,0,yellow)
  for(const s of [-1,1]){
    const a=group(p,0,0,1.108*s)
    const spans=s===1?[[-3.939,-3.689],[-2.43,.021],[1.489,3.956]]:[[-3.945,3.956]]
    for(const [left,right] of spans){
      const w=right-left,x=(left+right)*.5
      skirt(a,left,right,.193,.888,.106,cream)
      box(a,w,.494,.106,x,1.135,0,cream)
      const livery=group(a,0,0,s*.054)
      skirt(livery,left+.003,right-.003,.195,.55,.016,mint)
      skirt(livery,left+.004,right-.004,.59,.695,.02,yellow)
      skirt(livery,left+.005,right-.005,.699,.856,.021,cyan)
      box(a,w-.006,.093,.133,x,1.341,0,ink)
      box(a,w-.014,1.154,.029,x,1.943,0,glassColor)
      n.block(x,1.103*s,w,.113,-.316,2.71)
      const count=Math.max(1,Math.round(w/1.251))
      for(let k=0;k<=count;k++)box(a,.067,1.21,.074,left+w*k/count,1.945,0,ink)
      box(a,w-.011,.051,.047,x,2.227,0,rim)
    }
    box(a,7.866,.149,.161,0,2.522,0,ink)
    box(a,7.91,.264,.119,0,2.68,0,cream)
    box(a,7.897,.059,.017,0,2.644,s*.06,mint)
    for(const u of wheels){
      tire(p,u,s)
      box(a,.969,.688,.191,u,.514,-s*.248,ink,.043)
      box(a,1.023,.048,.304,u,.873,-s*.211,rim,.017)
      n.block(u,s*.951,.982,.37,.211,.897)
      const coords=[]
      for(let k=0;k<=12;k++)coords.push([u+.467*Math.cos(Math.PI*k/12),.419+.461*Math.sin(Math.PI*k/12),s*.081])
      cable(a,coords,.037,cream,18)
      for(const dx of [-.467,.467])box(a,.066,.232,.074,u+dx,.307,s*.079,cream,.023)
    }
    for(const u of [-3.894,3.914]){
      box(a,.123,2.414,.157,u,1.459,0,cream,.032)
      box(a,.122,.094,.166,u,.731,0,blink)
    }
  }
  for(const x of [-3.084,.755]){
    const w=x<0?1.291:1.473
    // Thin leaves folded inside the reveals keep a clear aisle to the kerb.
    for(const s of [-1,1]){
      const u=x+s*(w*.5-.034)
      box(p,.067,2.126,.299,u,1.431,1.071,ink)
      box(p,.071,1.011,.233,u,1.83,1.079,rim)
      box(p,.039,.995,.052,u-s*.079,1.206,.977,yellow)
      for(const y of [.738,1.677])box(p,.086,.037,.043,u-s*.048,y,.977,rim)
      n.block(u,1.081,.083,.332,-.186,2.64)
    }
    box(p,w-.054,.171,.411,x,.0855,1.261,rim)
    box(p,w-.084,.025,.109,x,.159,1.419,yellow)
    box(p,w,.073,.083,x,.338,1.117,yellow)
    n.floor(x,1.296,w,.411,.171,'stone')
    panel(p,.515,.239,x,2.646,1.184,x<0?exit:launch,0,0,.433)
    box(p,.427,.061,.152,x,2.439,1.069,rim)
    box(p,.39,.037,.142,x,2.398,1.069,light)
    ctx.lamp(X+x,1.886,Z+1.19,'#ffdb9c',.892,3.436)
  }
  panel(p,1.594,.28,-1.127,1.114,1.171,front,0,0,.316)
  box(p,1.801,.398,.087,2.719,2.246,1.117,dark)
  panel(p,1.752,.351,2.719,2.246,1.165,sign,0,0,.817)
  panel(p,1.563,.291,.277,1.123,-1.171,front,Math.PI,0,.321)
  for(const s of [-1,1]){
    const end=group(p,s*3.919,0,0);end.rotation.y=s*HALF
    box(end,2.218,1.076,.145,0,.815,0,cream,.056)
    box(end,2.239,.453,.171,0,.571,.007,mint,.033)
    box(end,2.251,.14,.234,0,.317,.023,ink,.032)
    box(end,2.189,.087,.163,0,.817,.023,yellow)
    box(end,2.174,1.004,.064,0,1.821,0,glassColor)
    box(end,2.179,.074,.12,0,1.352,.007,dark)
    box(end,2.206,.404,.161,0,2.514,.012,ink,.027)
    box(end,2.21,.136,.145,0,2.765,0,cream)
    panel(end,1.773,.338,0,2.513,.097,sign,0,0,.893)
    box(end,.421,.198,.03,0,.521,.101,ink)
    panel(end,.393,.188,0,.521,.118,plate,0,0,.265)
    for(const k of [-1,1]){
      box(end,.297,.176,.067,k*.801,.661,.11,s<0?light:tail,.029)
      box(end,.111,.163,.066,k*1.02,.669,.116,blink,.021)
    }
    if(s<0){
      box(end,.053,1.038,.061,-.108,1.81,.043,dark)
      for(const t of [-1,1]){
        const x=t*.611
        cyl(end,.049,.101,x-.302,1.366,.099,rim,10).rotation.x=HALF
        rod(end,[x-.302,1.366,.139],[x+.111,1.922,.087],.016,ink)
        rod(end,[x-.168,1.713,.062],[x+.387,2.138,.062],.022,ink)
        rod(end,[x+.111,1.922,.096],[x+.111,1.922,.04],.023,rubber)
        cable(end,[[t*1.027,2.471,0],[t*1.271,2.45,.339],[t*1.297,2.143,.389]],.028,ink,7)
        box(end,.236,.359,.078,t*1.298,2.024,.381,ink,.026)
        box(end,.194,.301,.047,t*1.298,2.028,.336,steel,.022)
      }
      panel(end,1.061,.243,0,1.078,.076,front,0,0,.387)
    }else for(let j=0;j<6;j++)box(end,1.636,.029,.047,0,.917+j*.064,.083,rim)
    n.block(s*3.908,0,.156,2.243,-.236,2.828)
  }
  box(p,7.958,.166,2.267,0,2.791,0,cream,.077)
  box(p,5.427,.253,1.653,.352,2.952,0,ivory,.064)
  for(let j=0;j<3;j++)cyl(p,.391,.068,.329+j*1.073,3.076,0,rim,19)
  for(const s of [-1,1])for(let i=0;i<5;i++)box(p,2.811,.016,.041,-.741,2.897+i*.04,s*.826,iron)
  for(const x of [-2.696,-.434,1.894]){
    box(p,2.015,.061,.246,x,2.689,-.127,rim)
    box(p,1.996,.041,.221,x,2.647,-.127,light)
    ctx.lamp(X+x,2.349,Z,'#fff0cb',1.089,3.058)
  }
  ctx.lamp(X-4.131,.76,Z,'#fff0bf',1.115,4.47)
}
const iron='#4d565c'

const fabric=paint(234,275,(c,w,h)=>{
  rectangle(c,0,0,w,h,blue)
  const r=random(913)
  for(let j=0;j<1024;j++){
    const x=r()*w,y=r()*h
    rectangle(c,x,y,1+r()*3,1+r()*8,'#6a9a9c66')
    if(j<37){
      const d=r()>.45?'#347589':'#77ada0'
      line(c,[[x-4,y-2],[x+4,y+5],[x+11,y]],d,3.6)
    }
  }
})
function seat(p,x,y,z,reverse=false,priority=false){
  const g=group(p,x,y,z)
  if(reverse)g.rotation.y=Math.PI
  const tint=priority?seatColors[2]:seatColors[0]
  box(g,.469,.123,.494,0,.409,0,tint,.041)
  box(g,.369,.077,.344,.017,.329,0,rim)
  cyl(g,.064,.322,0,.169,0,steel,10)
  cyl(g,.104,.026,0,.008,0,rim,12)
  box(g,.114,.744,.493,.181,.729,0,tint,.043).rotation.z=-.121
  box(g,.088,.536,.419,.232,.72,0,ink,.021).rotation.z=-.118
  const back=group(g,.132,.819,0);back.rotation.z=-.121
  if(!priority)panel(back,.439,.437,0,0,0,fabric,-HALF)
  box(g,.143,.091,.453,.216,1.111,0,cream,.028)
  cable(g,[[.217,1.089,-.145],[.217,1.202,-.119],[.217,1.202,.119],[.217,1.089,.145]],.017,yellow,7)
}
function furnishings(ctx,p,n){
  // Front and centre door landings, rear saloon and the driver's half-cab.
  for(const s of [-1,1]){
    for(let j=0;j<2;j++)seat(p,2.188+j*.747,.57,s*.712)
    n.block(2.568,.71*s,1.376,.623,.544,1.833)
  }
  for(const z of [-.778,-.251,.264,.783])seat(p,3.559,.568,z)
  n.block(3.612,0,.583,2.087,.534,1.792)
  for(const s of [-1,1]){
    // Keep the first row clear of the front wheel housings.
    const xs=s===1?[-.784]:[-.748,.116,.967]
    for(const u of xs)seat(p,u,.362,s*.755,false,s<0&&u>.073)
    const a=xs[0],b=xs.at(-1)
    n.block((a+b)/2,s*.743,b-a+.55,.628,.288,1.741)
  }
  n.block(-2.983,-.691,1.724,.813,.193,2.327)
  // Overhang the dash from the bulkhead, leaving a footwell and a clear
  // centre line from the driver's seat to the wheel and pedals.
  const axis=-.684
  box(p,1.54,.149,.694,-3.049,.428,-.696,ink,.037)
  seat(p,-2.77,.502,axis)
  box(p,.188,.644,.706,-3.782,.817,axis,ink,.033)
  box(p,.404,.227,.708,-3.681,1.208,axis,rim,.029)
  box(p,.031,.156,.431,-3.478,1.223,axis,ink,.012)
  for(const i of [-1,1]){
    const z=axis+i*.108
    rod(p,[-3.694,.737,z],[-3.532,.606,z],.018,rim,7)
    box(p,.038,.138,i<0?.083:.123,-3.52,.602,z,rubber,.009).rotation.z=.473
    for(const y of [-.041,0,.041])box(p,.012,.01,i<0?.074:.114,-3.5-y*.511,.609+y,z,rim).rotation.z=.473
  }
  const steering=group(p,-3.28,1.416,axis);steering.rotation.set(-HALF,.713,0)
  mesh(steering,new T.TorusGeometry(.201,.024,7,25),0,0,0,dark)
  for(let k=0;k<3;k++)rod(steering,[0,0,0],[.196*Math.cos(k*2.094),.196*Math.sin(k*2.094),0],.012,ink,6)
  cyl(steering,.059,.029,0,0,0,rim).rotation.x=HALF
  for(let i=0;i<3;i++)box(p,.034,.027,.043,-3.61,1.331,-.411-i*.061,i===1?tail:blink)
  rod(p,[-3.565,1.086,axis],[-3.28,1.416,axis],.039,dark)
  box(p,.051,1.496,1.023,-2.139,1.181,-.594,rim)
  box(p,.021,.611,1.004,-2.135,2.189,-.595,glassColor)
  rod(p,[-2.128,.479,-.109],[-2.128,2.473,-.109],.031,chrome)
  const c=group(p,-2.648,.362,-.151)
  box(c,.451,.855,.27,0,.426,0,'#576674',.031)
  box(c,.494,.148,.317,0,.914,0,green,.022)
  box(c,.192,.032,.228,-.112,1.001,0,ink)
  box(c,.139,.051,.131,.105,1.001,0,yellow)
  board(c,.259,.219,.065,.708,.171,badge('IC','タッチ',blue,ivory,{ratio:1.429}),0,.427)
  n.block(-2.648,-.125,.505,.393,.36,1.408)
  // Guard rails, straps with separate loops, route board and rear adverts.
  for(const s of [-1,1]){
    rod(p,[-2.038,2.464,.522*s],[3.601,2.464,.522*s],.026,chrome,10)
    const poles=s<0?[-1.981,-.341,1.341,3.276]:[-1.932,-.341,1.596,3.25]
    for(const u of poles){
      const foot=u>1.71?.574:.36
      cyl(p,.056,.034,u,foot+.015,s*.49,rim,9)
      rod(p,[u,foot,s*.49],[u,2.462,s*.49],.024,chrome)
      rod(p,[u,1.239,s*.49],[u,1.791,s*.49],.03,warn)
      box(p,.077,.109,.051,u,1.526,s*.462,yellow,.014)
      box(p,.044,.056,.028,u,1.526,s*.428,tail)
      n.rail(u,s*.49,u,s*.49,.034,.359,2.589)
    }
    for(let i=0;i<poles.length-1;i++){
      const span=poles[i+1]-poles[i],count=Math.round(span/.711)
      for(let j=0;j<count;j++){
        const x=poles[i]+(j+.5)*span/count
        box(p,.046,.215,.022,x,2.363,.503*s,cream)
        const o=mesh(p,torus,x,2.181,.502*s,ivory)
        o.rotation.y=s*.277
      }
    }
  }
  // The route display fits below the ceiling light and above the aisle.
  // Show stop requests on the same screen, without a second, lower box.
  const width=1.524,height=.31,screenX=-2.123,screenY=2.442
  board(p,width,height,screenX,screenY,0,sign,HALF,.836,false,ink)
  board(p,1.678,.341,3.814,2.424,0,transit,-HALF,.482)
  for(const x of [screenX,3.814])for(const s of [-1,1])box(p,.062,.28,.062,x,2.588,s*.621,dark)
  board(p,1.668,.333,.381,2.418,-1.003,transit,0,.266)
  board(p,.342,.506,-2.096,1.538,-.619,travelPrint(1),HALF,.291)
  panel(p,.691,.189,.516,1.178,-1.047,badge('優 先 席','PRIORITY SEATS',seatColors[2],ivory,{ratio:3.74}),0,0,.231)
  let called=-30
  const requested=badge('つぎ とまります','','#e65229',ivory,{ratio:width/height})
  const call=panel(ctx.root,width+.004,height+.004,X+screenX+.054,screenY,Z,requested,HALF,0,1.063)
  call.visible=false
  ctx.actions.push({id:'bus',x:X+.134,z:Z-.347,y:.361,radius:1.431,hint:'按下停车铃',tip:'次、止まります',run(){
    called=ctx.climate.state.elapsed
    ctx.events.push({id:'bus',x:X-1.36,y:2.13,z:Z})
  }})
  ctx.update.push(t=>{call.visible=t-called<6.456})
}
const schedule=paint(536,778,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#f1eeda')
  rectangle(c,0,0,w,106,sea);text(c,'バ ス 時 刻 表',265,59,55,ivory,458)
  text(c,'02   青葉坂駅前 ゆき',264,153,37,sea,453)
  for(let j=0;j<16;j++){
    const y=206+j*34
    if(j%2===0)rectangle(c,26,y-16,483,34,'#cfdbca')
    text(c,String(j+6),86,y,23,ink,57)
    text(c,j%3===1?'06     26     46':'02     22     42',311,y,26,ink,291)
    rectangle(c,151,y-17,2,33,green)
  }
})
function shelter(ctx,p,n){
  const s=group(p,.233,0,2.911);s.rotation.y=Math.PI
  for(const t of [-1,1]){
    box(s,.094,2.541,.086,t*2.143,1.247,-.085,sea)
    box(s,.127,.186,.127,t*2.143,.096,-.085,steel)
    beam(s,[t*2.143,1.91,-.097],[t*2.143,2.455,.716],.067,.078,sea)
  }
  box(s,4.216,1.793,.054,0,1.414,-.107,glassColor)
  box(s,4.209,.118,.059,0,.926,-.091,mint)
  box(s,4.596,.169,1.688,0,2.517,.336,sea,.028)
  box(s,4.231,.051,.142,0,2.409,.521,light)
  board(s,3.567,.299,0,2.291,.018,transit,0,.437)
  for(let i=0;i<2;i++)board(s,.537,.797,.834+i*.722,1.427,-.048,i?schedule:travelPrint(3),0,.287)
  bench(s,-.323,0,.4,2.751,0)
  n.block(.24,2.923,4.483,.148,-.185,2.533)
  n.block(.556,2.59,2.769,.66,-.21,.978)
  n.cover(.26,2.543,4.505,1.681,2.459)
  ctx.lamp(X+.122,2.238,Z+2.973,'#ffdc98',1.391,4.81)
  const x=-4.247,z=2.372
  const g=group(p,x,0,z);g.rotation.y=-HALF
  cyl(g,.251,.132,0,.065,0,'#807870',23)
  cyl(g,.047,2.528,0,1.278,0,cream,11)
  cyl(g,.421,.113,0,2.061,0,mint,32).rotation.x=HALF
  const sign=paint(448,448,(c,w,h)=>{
    circle(c,224,224,216,ivory)
    circle(c,224,224,201,sea)
    circle(c,224,224,192,ivory)
    rectangle(c,57,158,334,119,sea)
    text(c,'八幡入口',224,219,65,ivory,311)
    text(c,'青 葉 バ ス',224,107,31,sea,261)
    text(c,'02',223,344,86,'#d5552c',213)
  })
  for(const a of [-1,1])panel(g,.813,.813,0,2.067,.06*a,sign,a>0?0:Math.PI,0,.544)
  board(g,.464,.696,0,1.125,0,schedule,0,.227,true,mint)
  n.rail(x,z,x,z,.236,-.216,2.833)
}
export function bus(ctx){
  const p=group(ctx.root,X,0,Z);p.name='青葉バス ・ 02'
  const n=ctx.nav.local(site,'バス')
  body(ctx,p,n)
  furnishings(ctx,p,n)
  shelter(ctx,p,n)
  freeze(p)
}

