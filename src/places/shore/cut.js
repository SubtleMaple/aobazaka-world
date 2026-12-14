import * as T from 'three'
import {group,box,mesh,rod,random,freeze,HALF,paint,panel,lamp,metal} from '../../kit.js'
import {TUNNEL_Z} from './plan.js'
import {board,badge,text,rectangle,line,circle,arrow,travelPrint} from '../../world/graphics.js'
import {slope} from '../hillside.js'

const lo=74.458,hi=104.318,middle=(lo+hi)*.5,len=hi-lo
const outer='#7d7971',slate='#526169',rock='#635f5b',iron=metal('#8e9999'),damp='#343e40'
const green='#215866',sea='#479792',red='#b44429',cream='#ede7cc',sand='#c4b892'
const lit=lamp('#ffebb1',1.384)
const z=TUNNEL_Z
const arch=(r,a)=>[r*Math.sin(a),2.081+r*Math.cos(a)]
// True radial joints. Adjacent rectangular bricks would overlap on both
// end faces, especially where the vault curves away from the springing.
function archSegment(p,inner,outer,a,b,depth,start,mat){
  const s=new T.Shape()
  s.moveTo(...arch(inner,a));s.lineTo(...arch(inner,b))
  s.lineTo(...arch(outer,b));s.lineTo(...arch(outer,a));s.closePath()
  mesh(p,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),0,0,start,mat)
}
function lintel(ctx,p,x,s){
  const g=group(p,x,0,z)
  g.rotation.y=s*HALF
  // The horseshoe is a real opening. Its lining follows the same sections
  // across the town/shore ground seam, including the keystone and cornice.
  const border=new T.Shape()
  border.moveTo(-3.92,0);border.lineTo(-3.92,5.101);border.lineTo(3.92,5.101);border.lineTo(3.92,0)
  border.lineTo(1.917,0);border.lineTo(1.917,2.081)
  for(let j=0;j<=40;j++)border.lineTo(...arch(1.917,HALF-j*Math.PI/40))
  border.lineTo(-1.917,0);border.closePath()
  mesh(g,new T.ExtrudeGeometry(border,{depth:.568,bevelEnabled:false}),0,0,-.568,outer)
  box(g,8.057,.244,.882,0,5.132,-.246,rock)
  box(g,7.965,.103,.827,0,4.938,-.295,slate)
  for(const v of [-1,1]){
    box(g,.452,4.912,.324,3.513*v,2.416,.071,rock)
    box(g,.571,.42,.462,3.513*v,.21,.051,damp)
    for(let i=0;i<5;i++)box(g,.447,.401,.237,2.096*v,.207+i*.414,.031,i%2?'#8a8070':'#9c968c')
    box(g,.54,.217,.346,2.111*v,2.096,.037,slate)
    box(g,.568,.851,.209,v*2.543,1.443,.081,damp)
    panel(g,.512,.792,v*2.543,1.44,.191,badge(v*s<0?'徐行':'遊歩道','',v*s<0?red:green,cream,{vertical:true,ratio:.652}),0,0,.314)
    box(g,.157,.419,.171,v*2.54,2.371,.069,damp)
    box(g,.247,.432,.31,v*2.54,2.371,.217,lit,.031)
    for(const y of [2.167,2.59])box(g,.283,.054,.352,v*2.54,y,.217,damp)
    ctx.lamp(x+.46*s,2.371,z-2.54*s*v,'#ffdb9c',2.374,4.243)
  }
  for(let i=0;i<21;i++){
    const a=(i-10)*Math.PI/21,half=Math.PI/42-.0022
    const h=i===10?.3345:.2335,d=i===10?.377:.285
    archSegment(g,2.095-h,2.095+h,a-half,a+half,d,.013-d/2,['#b8b098','#998f84','#a89d86'][i%3])
  }
  const label=badge('八 幡 隧 道',s<0?'水ノ宮海岸　・　MIZUNOMIYA':'青葉八幡宮　・　AOBAZAKA',green,cream,{ratio:4.782,mincho:true})
  for(const u of [-.973,.973])box(g,.123,.357,.159,u,4.563,.067,damp)
  board(g,2.573,.54,0,4.563,.153,label,0,.476,false,damp)
  box(g,2.597,.056,.284,0,4.873,.147,slate)
}
function inside(ctx,p){
  const r=random(388)
  const span=3.928
  // Stop inside each 568 mm deep portal. Only the stone lintel and
  // voussoirs are meant to show from the street.
  const vault=group(p,hi-.31,0,z)
  vault.rotation.y=-HALF
  for(let j=0;j<22;j++){
    const a=-HALF+j*Math.PI/22,b=-HALF+(j+1)*Math.PI/22
    archSegment(vault,1.9655,2.1285,a,b,len-.62,0,j%2?'#837f77':'#817f78')
  }
  for(const s of [-1,1]){
    const w=z+2.046*s
    box(p,len-.019,2.181,.198,middle,1.013,w,'#908b7b')
    box(p,len-.037,.213,.236,middle,.094,w,slate)
    for(let i=0;i<5;i++)box(p,len,.081,.018,middle,1.236+.089*i,z+s*1.937,[green,green,sea,cream,sand][i])
    for(let i=0;i<84;i++)box(p,.014,1.831,.016,lo+.346+i*.35,1.16,z+s*1.947,'#615f52')
    for(const h of [.342,.685,1.027,1.884])box(p,len,.014,.019,middle,h,z+s*1.945,'#716c5f')
    for(const h of [2.106,2.223,2.31])rod(p,[lo+.13,h,z+s*1.851],[hi-.14,h,z+s*1.851],.036,damp,8)
    for(let j=0;j<15;j++)box(p,.045,.48,.15,lo+1.123+j*1.983,2.192,z+s*1.924,iron)
    box(p,len-.031,.049,.153,middle,.074,z+s*1.649,damp)
    for(let i=0;i<180;i++)box(p,.038,.018,.155,lo+.21+i*.1632,.105,z+s*1.649,iron)
    ctx.nav.block(middle,w,len,.283,-.26,4.617,'八幡隧道')
  }
  ctx.nav.cover(middle,z,len,4.152,4.061,-.3,'tunnel')
  box(p,len,.135,span,middle,.01,z,slate)
  ctx.nav.floor(middle,z,len,span,.081,'stone')
  for(let i=0;i<49;i++){
    const x=lo+(i+.5)*len/49
    for(let j=-2;j<=2;j++)box(p,len/49-.012,.051,.638,x,.057,z+j*.645,['#79756d','#7b7870','#706c68'][Math.floor(r()*3)])
    for(const s of [-1,1])box(p,.548,.006,.046,x,.087,z+1.41*s,cream)
  }
  for(let i=0;i<7;i++){
    const x=lo+2.095+i*4.261
    for(const s of [-1,1]){
      box(p,.072,.497,.064,x,3.651,z+.621*s,iron)
      box(p,.112,.152,.198,x,3.864,z+.621*s,slate)
    }
    box(p,.52,.092,1.549,x,3.415,z,damp)
    for(const s of [-1,1])box(p,.095,.058,1.378,x+.129*s,3.379,z,lit,.027)
    ctx.lamp(x,3.233,z,i===3?'#e1f0fa':'#ffe6ad',1.913,5.312,1.492)
    for(const s of [-1,1]){
      if((i+s+1)%2===0)continue
      board(p,1.157,1.577,x,1.413,z+1.89*s,travelPrint((i+(s>0?1:2))%4),s>0?Math.PI:0,.329,false,cream,.047)
      box(p,1.241,.063,.165,x,2.276,z+1.863*s,slate)
      box(p,1.039,.032,.069,x,2.24,z+1.798*s,lit)
    }
  }
  for(const s of [-1,1]){
    const map=paint(936,176,(c,w,h)=>{
      rectangle(c,0,0,w,h,green)
      arrow(c,88,88,s===1?0:Math.PI,cream,101)
      text(c,'水ノ宮海岸',239,80,53,cream,181)
      text(c,'SEAFRONT',239,135,24,cream,211)
      circle(c,463,82,13,'#ffbb45');line(c,[[359,82],[576,82]],cream,4)
      text(c,'八幡入口',701,77,54,cream,212)
      text(c,'HACHIMAN',701,136,24,cream,211)
      arrow(c,854,88,s>0?Math.PI:0,cream,101)
    })
    board(p,2.716,.513,middle,1.595,z+1.891*s,map,s===1?Math.PI:0,.669)
  }
  // Solid roofs and undercuts close the top and sides above the pedestrian tube.
  box(p,len-1.042,2.61,18.21,middle,5.574,z,'#555848')
  for(const s of [-1,1])box(p,len-.55,5.2,5.47,middle,2.043,z+s*5.142,slate)
}
export function cut(ctx){
  const p=group(ctx.root);p.name='八幡隧道 ・ 海への道'
  const g=ctx.garden,r=random(382)
  // Close the former town limit everywhere outside the arch.
  ctx.nav.block(75.216,-29.224,.7,71.36,-.34,12,'八幡森')
  ctx.nav.block(75.216,32.274,.72,44.21,-.34,12,'八幡森')
  for(const s of [-1,1])ctx.nav.block(middle,z+s*5.674,len+.07,6.798,-.34,9,'八幡森')
  ctx.nav.rail(103.805,2.02,104.14,6.438,.194,-.38,8,'八幡隧道')
  ctx.nav.rail(103.905,10.312,104.14,13.039,.216,-.38,8,'八幡隧道')
  lintel(ctx,p,lo,-1);lintel(ctx,p,hi,1)
  inside(ctx,p)
  for(let j=0;j<18;j++){
    const x=lo+j*1.681
    const y=8.573+Math.sin((x-lo)/len*Math.PI)*6.748
    g.stone(x,z+1,8.6,y*.51,6.146+y*.138)
    for(let i=0;i<5;i++)g.tips(x+r()*3.5-1.75,z+r()*17-8.5,5+r()*7,5.38+Math.sin((x-lo)/len*Math.PI)*5.16)
  }
  for(const v of [-1,1]){
    const u=middle+v*(len/2-.669)
    for(let i=-7;i<=7;i++){
      g.shrub(u,z+i*1.137,1.66+r()*.43,1.172+r()*.783,5.103+r()*.519)
      if(i%2===0)g.tree(u-v*2.324,z+i*1.178,3.7+r()*3.2,'green',5.42,0,false)
    }
  }
  freeze(p)
  const hill=[
    [104,12.847,8.971,16.647],[108,13.69,7.112,15.43],[113.711,12.412,6.165,15.411],
    [116.462,13.087,7.657,11.016],[116.448,24.197,12.641,14.463],[116.448,39.201,12.137,19.141],
    [132.151,39.201,13.31,17.769],[148.631,39.201,11.48,16.391],[156.819,39.247,8.192,14.961],
    [157.148,43.089,8.233,17],[165,51.1,7.251,17]
  ]
  slope(ctx,hill.reverse(),1182)
  slope(ctx,[[103.483,2.171,7,12],[102.652,-3.181,8.698,15],[99.363,-8.336,9.678,17],[95.221,-11.89,9.117,16],[88.633,-12.79,8.515,16]],1199)
}

