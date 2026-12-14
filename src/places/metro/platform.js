import * as T from 'three'
import {box,group,rod,cyl,lamp,panel,freeze,M,HALF,paint} from '../../kit.js'
import {clamp,SITES} from '../../world/plan.js'
import {text,rectangle,board,travelPrint} from '../../world/graphics.js'
import {makeStairs} from '../../districts/14-st-union-square/stairs.js'
import {base,makeTrack,trackZ} from '../../districts/14-st-union-square/track.js'
import {makeStation,brickwork} from '../../districts/14-st-union-square/station.js'
import {makeFare} from '../../districts/14-st-union-square/fare.js'
import {access} from './access.js'
import {service} from './service.js'
import {bore,tunnelMouth} from './bore.js'
import {coastStation} from './coast.js'
import {sign,ceilingSign,stationName,tube} from './art.js'

const ink='#272a2e',ivory='#f0eadc',red='#7a382e'
const floor=1.14,mid=3.205,upper=5.27
function surfaces(nav){
  const n=nav.local(SITES.metro,'青葉坂駅')
  const {block,floor:walk}=n
  const barrier=(x,z,w,d)=>block(x,z,w,d,.85,5.08)
  walk(0,-2.242,27.28,8.38,floor,'tile')
  // The U-turn is divided into separate ribbons. Both landings can also
  // coexist with walking space below at the same (x,z).
  walk(-.04,-2.833,3.764,2.151,x=>floor+(mid-floor)*clamp((1.83-x)/3.74),'stair')
  walk(-3.075,-3.97,2.354,4.447,mid,'stair')
  walk(-.04,-5.109,3.764,2.163,x=>mid+(upper-mid)*clamp((x+1.91)/3.74),'stair')
  walk(2.745,-5.105,1.855,2.187,upper,'stair')
  block(-1.013,-1.794,6.453,.117,1,5.27)
  block(-4.197,-3.971,.113,4.47,1,5.21)
  block(-.683,-6.135,7.12,.116,1,6.52)
  block(.068,-3.966,4.076,.18,1,6.5)
  block(2.921,-4.062,1.637,.127,1,6.41)
  block(2.05,-4.972,.148,2.14,1,5.01)
  block(3.391,-5.117,.212,2.137,1,5.01)
  barrier(-1.44,-6.367,24.142,.206)
  barrier(13.402,-6.367,.903,.18)
  barrier(-13.565,-2.176,.19,8.792)
  barrier(13.621,-2.176,.197,8.792)
  for(const x of [-13.38,-4.89,6.127,13.422])for(const z of [-6.065,.676])barrier(x,z,.404,.403)
  barrier(-9.513,-5.41,3.449,.649)
  barrier(-12.472,-2.523,.656,3.456)
  for(let i=0;i<5;i++)barrier(6.417+i*1.025,-1.32,.361,1.401)
  barrier(11.987,-1.34,2.345,1.69)
  for(const x of [7.041,8.209])barrier(x,-5.86,1.032,.892)
  for(const x of [10.539,13.041])barrier(x,-5.98,.225,.785)
  for(const x of [3.55,5.898])block(x,-5.902,.127,.653,5.19,8.27)
}
function enclosure(p){
  const glazed=brickwork()
  // Rubber shims under the imported benches meet the finished platform.
  for(const dx of [-1.324,0,1.324]){
    box(p,.314,.012,.38,-9.513+dx,1.145,-5.41,M.rubber)
    box(p,.38,.012,.314,-12.472,1.145,-2.523+dx,M.rubber)
  }
  // An inset coffering grid closes the old open section, except over the
  // high end of the transfer stair and the upper concourse.
  function slab(a,b,c,d,h,m='#727677'){
    box(p,b-a,.18,d-c,(a+b)/2,h+.09,(c+d)/2,m)
    for(let x=a+.57;x<b;x+=1.061)box(p,.044,.083,d-c,x,h-.041,(c+d)/2,M.iron)
    for(let z=c+.545;z<d;z+=.826)box(p,b-a,.018,.022,(a+b)/2,h-.009,z,ink)
  }
  slab(-13.81,-4.48,-6.5,6.57,6.032)
  slab(5.91,13.81,-6.5,6.57,6.032)
  slab(-4.48,5.91,-1.58,6.57,6.032)
  slab(-4.48,5.91,-6.5,-1.58,8.101,'#b3ac9d')
  for(const x of [-4.48,5.908])box(p,.15,2.26,4.97,x,7.072,-4.034,glazed)
  box(p,10.404,2.26,.139,.71,7.072,-1.58,glazed)
  box(p,8.116,2.213,.15,-.501,7.08,-6.421,glazed)
  // An enclosed right end and a tiled turn at the upper landing.
  box(p,.15,.978,2.644,5.908,5.453,-5.166,glazed)
  box(p,.278,4.949,8.486,13.733,3.593,-2.336,glazed)
  for(const y of [1.245,4.301,4.472,5.93])box(p,.037,.115,8.482,13.578,y,-2.336,y>2?red:ink)
  board(p,2.767,.523,13.55,2.857,-3.85,sign('川沿い・八幡社','Riverside  /  Hachiman','A2',-HALF),-HALF,.276)
  board(p,1.923,.397,5.789,6.86,-5.231,sign('駅前広場・緑町','Station Square  /  Midoricho','A1',Math.PI),-HALF,.375)
  board(p,2.214,.435,1.179,6.97,-6.302,sign('のりば  1','Platform  1  /  Mizunomiya','Q',Math.PI),0,.43)
  for(const x of [-2.67,1.32])tube(p,x,7.783,-4.103,2.47,HALF,.322)
  tube(p,4.72,7.783,-5.23,1.42,0,.322)
  tube(p,.41,5.224,.241,5.73,0,.814)
  ceilingSign(p,1.51,4.338,.415,0,4.201,sign('駅前広場・緑町','Station Square  /  Midoricho','A1',-HALF),
    sign('のりば  1　水ノ宮方面','Mizunomiya  /  Express','Q',-HALF),1.46)
  const arrow=sign('駅前広場','Station Square','A1',0)
  // Attach the arrow to the inside of the three central landing posts.
  board(p,2.21,.421,-4.132,3.77,-3.97,arrow,HALF,.42)
  for(const x of [8.521,-8.149])board(p,3.39,.993,x,3.306,6.21,stationName(),Math.PI,.53)
  for(let j=0;j<3;j++)board(p,1.127,1.728,(j-1)*1.327,2.927,6.206,travelPrint(j),Math.PI,.159)
  // Frame the far side of the track with cable trays and jointed lining.
  box(p,27.65,6.467,.282,0,2.824,6.421,M.concrete)
  for(let k=0;k<18;k++){
    const x=(k-8.5)*1.526
    box(p,1.505,4.847,.039,x,3.313,6.275,'#817c70')
    box(p,.056,4.91,.076,x-.76,3.284,6.212,ink)
    for(let i=0;i<6;i++)cyl(p,.033,.086,x-.763,1.159+i*.757,6.168,M.steel,8).rotation.x=HALF
    if(k%3===0){
      tube(p,x,4.534,5.95,1.701)
      for(const dx of [-.601,.601])box(p,.044,.052,.246,x+dx,4.58,6.161,M.iron)
    }
  }
  for(const y of [.168,.38,.563,.731,1.148,4.718,4.91,5.032])rod(p,[-13.83,y,6.09],[13.83,y,6.09],.058,M.rubber)
  for(let i=-6;i<=6;i++){
    box(p,.085,1.495,.129,i*2,.636,6.15,M.iron)
    for(const y of [.052,.794,1.34])box(p,.135,.092,.401,i*2,y,6.101,M.iron)
  }
  // Full-depth bores allow the complete consist to run past the platform.
  tunnelMouth(p,1,6.032)
  for(const s of [-1,1]){
    const wall=group(p,13.793*s,0,0);wall.scale.x=s
    if(s>0)continue
    box(wall,62,5.818,.229,31,2.405,1.813,'#28282b')
    box(wall,62,5.818,.26,31,2.405,6.12,'#232329')
    const near=1.813+.229/2,far=6.12-.26/2
    box(wall,62,.318,far-near,31,4.475,(near+far)/2,'#22252c')
    box(wall,62,.316,far-near,31,-.493,(near+far)/2,'#292931')
    box(wall,.538,5.5,4.5,61.5,2.2,3.86,'#0d0e12')
    box(wall,.407,2.012,4.63,.165,5.058,4.035,ink)
    box(wall,.358,4.65,.747,.124,1.735,5.852,ink)
    for(let i=0;i<22;i++){
      const x=.46+i*2.73
      for(const z of [1.971,5.897])box(wall,.23,4.762,.151,x,1.911,z,M.iron)
      box(wall,.236,.156,3.88,x,4.22,3.88,M.iron)
      if(i<10&&i%2===0)box(wall,.681,.079,.117,x,2.28,5.777,lamp('#ffd695',.58))
    }
    for(let j=0;j<99;j++)box(wall,.251,.205,2.5,.265+j*.626,-.237,trackZ,ink)
    for(const dz of [-.72,.72])box(wall,62,.142,.072,31,-.071,trackZ+dz,M.steel)
    for(const y of [.34,.48,.64,1.45,2.95,3.08])rod(wall,[0,y,5.75],[62,y,5.75],.059,M.rubber,8)
  }
}
function gates(ctx,parent){
  const leaves=[]
  for(let i=0;i<4;i++){
    const x=6.417+i*1.025
    const door=group(parent,x+.183,1.967,-1.364)
    box(door,.58,.198,.055,.291,0,0,'#596b70',.015)
    box(door,.579,.026,.065,.29,.089,0,'#e6a243')
    for(let k=0;k<4;k++)box(door,.046,.128,.063,.131+k*.111,-.007,0,ivory).rotation.z=-.34
    freeze(door)
    leaves.push({door,x:x+.51,value:0})
  }
  ctx.update.push((t,dt,view,p=view)=>{
    for(const g of leaves){
      const near=p.y<-6&&Math.abs(p.x-g.x)<.57&&Math.abs(p.z-31.64)<1.52
      const k=g.value
      g.value=T.MathUtils.damp(k,near?1:0,near?15:7,dt)
      if(k<.36&&g.value>=.36)ctx.events.push({id:'gate',x:g.x,y:-6.13,z:31.64})
      g.door.rotation.y=g.value*1.531
    }
  })
}

export function departures(ctx,parent,index=0){
  const tex=paint(1024,224,()=>{})
  tex.userData.changing=true
  const a=group(parent,3.86,3.82,-1.165)
  a.rotation.y=-HALF
  box(a,2.124,.505,.127,0,0,0,M.black,.012)
  for(const s of [-1,1]){
    panel(a,2.053,.449,0,0,.068*s,tex,s===1?0:Math.PI,0,.99)
    box(a,.042,2.01,.052,s*.853,1.229,0,M.iron)
  }
  freeze(a)
  let last=''
  ctx.update.push(()=>{
    const {mode,remaining:seconds}=ctx.train.stops[index]
    const over=['departing','arriving','away'].includes(mode)
    const message=mode==='hold'?'停車中':over?'到着まで':'発車まで'
    const tag=message+(mode==='hold'?'':seconds)
    if(last===tag)return
    last=tag
    const c=tex.image.getContext('2d')
    rectangle(c,0,0,1024,224,'#091315')
    rectangle(c,15,17,173,81,'#ce5124')
    text(c,'急 行',101,57,52,ivory,147)
    text(c,index?'青葉坂':'水ノ宮',223,57,62,'#ffce65',252,'left')
    text(c,message,624,58,50,'#74f19b',225)
    text(c,mode==='hold'?'––':seconds+' 秒',882,56,57,'#ffc554',195)
    rectangle(c,14,112,994,2,'#745b39')
    text(c,'1　 青葉線　 Aoba Line   /   Express   for   '+(index?'Aobazaka':'Mizunomiya'),26,167,37,'#ffcc69',969,'left')
    for(let x=0;x<1024;x+=4)rectangle(c,x,0,1,224,'#00000060')
    for(let y=0;y<224;y+=4)rectangle(c,0,y,1024,1,'#00000060')
    tex.needsUpdate=true
  })
}
export function metro(ctx){
  const p=group(ctx.subway,...SITES.metro.slice(0,3))
  p.name='Q14  青葉坂駅・14 St Union Square'
  surfaces(ctx.nav);access(ctx)
  for(const make of [base,makeTrack,g=>makeStation(g,true),makeStairs,makeFare,enclosure]){
    const a=group(p);a.name=make.name
    make(a);freeze(a)
  }
  bore(ctx)
  coastStation(ctx,p.children.slice(0,2),departures)
  gates(ctx,p)
  service(ctx)
  departures(ctx,p)
  // Only the stairwells are visible from outside. In the station the
  // independent upper tunnel framing still meets the ground at both lips.
  ctx.update.push((t,dt,{x,y,z})=>{
    p.visible=y<-.54&&x<38&&x> -46||Math.abs(x-4.72)<8&&Math.abs(z-21.74)<11||Math.abs(x-22)<12&&Math.abs(z-22.25)<8
  })
}
