import {box,group,rod,cyl,paint,freeze,M,metal,HALF,panel,lamp,random} from '../../kit.js'
import {COAST} from '../../world/plan.js'
import {board,badge,text,rectangle,circle,poly,line,arrow,serif,travelPrint} from '../../world/graphics.js'
import {tube,ceilingSign,sign} from './art.js'
import {tunnelMouth} from './bore.js'
import {upperWells,streetPortal,landing,flight,sides,tactile,baseRoof} from './access.js'
import {brickwork} from '../../districts/14-st-union-square/station.js'

const entrance=[COAST,0,10.225,0]
const shell='#e9e5d4',tile='#386d7b',ink='#18323d',pearl='#e6f0e7',teal='#227382',dawn='#de7953'
const lemon='#ffc629',stone='#827d71',blue='#264661',light='#61a4af'
const alloy=metal('#99a5aa',.29,.615),metalwork=metal('#394b52',.41,.537)
let art,stopName

export function seaMosaic(){
  return art??=paint(2048,532,(c,w,h)=>{
    const r=random(184)
    rectangle(c,0,0,w,h,'#b4d6d5')
    circle(c,1503,176,117,'#d86435')
    for(let j=0;j<9;j++){
      const x=r()*w,y=r()*178
      for(let k=0;k<3;k++)rectangle(c,x+k*r()*57,y+k*9,64+127*r(),6,'#f7ecd3')
    }
    poly(c,[[0,288],[0,37],[94,97],[236,80],[380,221],[603,153],[824,239],[937,191],[1371,292],[1598,259],[1814,201],[2048,255],[2048,319]],'#5e9691')
    poly(c,[[0,142],[188,166],[307,219],[399,195],[793,274],[907,255],[1217,305],[2048,282],[2048,361],[0,361]],'#476b6c')
    rectangle(c,0,279,w,h,'#34798e')
    for(let i=0;i<253;i++){
      const x=r()*w,y=283+r()*244
      const shade=Math.abs(x-1503)+r()*51<(y-242)*.58?'#f5ac53':i%2?'#95cac2':'#487077'
      rectangle(c,x,y,29+121*r(),3+r()*7,shade)
    }
    for(let i=0;i<5;i++){
      let pts=[]
      for(let j=0;j<244;j++)pts.push([j*9,412+i*33-21*Math.sin(j*.071+i*.531)-11*Math.sin(j*.113)])
      poly(c,[[0,552],...pts,[2111,560]],i%2?'#225a70':'#58a695')
      line(c,pts,'#f9edd5',9-i)
    }
    poly(c,[[1700,398],[1748,346],[1822,292],[1903,263],[2060,201],[2060,390]],'#223f47')
    poly(c,[[1825,295],[1851,83],[1896,83],[1921,295]],pearl)
    poly(c,[[1836,199],[1841,163],[1906,163],[1910,199]],dawn)
    rectangle(c,1831,92,82,15,ink)
    rectangle(c,1847,48,51,45,ink)
    rectangle(c,1855,55,34,34,'#fbd373')
    poly(c,[[1836,49],[1873,18],[1909,49]],dawn)
    for(let j=0;j<4;j++)rectangle(c,1863,124+j*46,11,15,ink)
    for(let j=0;j<6;j++){
      const x=932+r()*412,y=42+r()*125
      line(c,[[x-42,y+5],[x-21,y],[x,y+10],[x+21,y-4],[x+39,y-6]],ink,5)
    }
    for(const [x,y,s] of [[1197,338,1],[1022,355,.7],[612,326,.938]]){
      c.save();c.translate(x,y);c.scale(s,s)
      poly(c,[[-45,0],[48,0],[33,15],[-31,15]],ink)
      poly(c,[[-4,-93],[-4,-8],[-38,-8]],'#f3dfb9')
      poly(c,[[1,-71],[34,-9],[1,-9]],'#e18a54')
      c.restore()
    }
    for(let j=0;j<25;j++)for(let i=0;i<97;i++){
      const x=i*21.35,y=j*21.35
      rectangle(c,x,y,21,21,i%3===0&&j%2?'#ffd5880d':'rgba(13,40,50,'+r()*.11+')')
      rectangle(c,x,y,21.5,1.45,'#14283a6b')
      rectangle(c,x,y,1.44,21.5,'#14283a67')
      rectangle(c,x+2,y+2,16,1.2,'#fff4cc57')
    }
  })
}
function mizunomiya(){
  return stopName??=paint(1272,366,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#f5f4e8')
    text(c,'水 ノ 宮',646,92,123,ink,741,'center',serif,900)
    text(c,'み ず の み や    /    Mizunomiya',647,182,49,ink,752)
    circle(c,126,121,89,lemon);circle(c,126,121,66,ink)
    text(c,'Q',126,94,59,pearl,116);text(c,'15',126,151,52,pearl,110)
    rectangle(c,0,218,w,62,teal)
    rectangle(c,0,222,w,7,lemon)
    arrow(c,64,251,Math.PI,pearl,45)
    text(c,'青葉坂   Aobazaka',36,324,44,ink,511,'left')
    text(c,'終点   /   Terminus',w-38,324,43,ink,501,'right')
  })
}
function descend(ctx){
  upperWells(ctx,[entrance],true);streetPortal(ctx,entrance,'B1',true)
  const site=[COAST,-3.13,17.305,0],g=group(ctx.subway,site[0],site[1],site[2])
  g.name='水ノ宮駅 B1'
  const n=ctx.nav.local(site,g.name)
  landing(g,n,0,1.449,0)
  flight(g,n,1.449,12,0,.304,2.065)
  landing(g,n,5.097,6.235,-2.065)
  flight(g,n,6.235,12,-2.065,.304,2.065)
  sides(g,n,0,9.169,-4.517,2.98)
  baseRoof(g,0,1.449,2.919)
  baseRoof(g,5.097,6.235,.854)
  for(let k=0;k<2;k++){
    const y=-2.065*k,z=k?6.235:1.449
    const len=Math.hypot(3.648,2.065)
    const slab=box(g,2.693,.192,len+.073,0,y+1.949,z+1.824,'#c9cac3')
    slab.rotation.x=Math.atan2(2.065,3.648)
    for(const s of [-1,1]){
      const rail=box(g,.082,.164,len,s*1.103,y+1.802,z+1.824,metalwork)
      rail.rotation.x=slab.rotation.x
      box(g,.036,.132,len+.017,s*1.155,y+1.557-2.065/2,z+1.824,tile).rotation.x=slab.rotation.x
      box(g,.04,.04,len+.017,s*1.153,y+1.721-2.065/2,z+1.824,light).rotation.x=slab.rotation.x
    }
    for(const d of [.732,2.782])tube(g,0,y+2.73-d*2.065/3.648,z+d,1.737,0,.15)
    tube(g,0,y+2.828,z-.61,1.821,0,.096)
    tactile(g,0,y,z-.41,2.109)
    for(const s of [-1,1]){
      const a=k?5.097:0
      for(const h of [.73,.97])rod(g,[1.016*s,y+h,a],[1.016*s,y+h,z],.029,M.chrome,12)
      box(g,.034,.151,z-a,1.155*s,y+1.557,(z+a)/2,tile)
      box(g,.038,.046,z-a,1.154*s,y+1.721,(z+a)/2,light)
    }
  }
  for(const s of [-1,1]){
    box(g,.132,2.9,.767,1.235*s,-2.31,9.527,shell)
    n.block(1.233*s,9.511,.185,.814,-4.72,-.88)
  }
  box(g,2.631,1.769,.179,0,-.247,9.216,tile)
  ceilingSign(g,0,2.344,.37,Math.PI,2.04,sign('青葉坂方面','Express  /  Aobazaka','Q15',HALF),
    sign('海岸通り・灯台','Seafront & Lighthouse','B1',-HALF))
  freeze(g)
  return g
}
function platform(ctx,p){
  const n=ctx.nav.local([COAST,-8.4,33,0],'水ノ宮駅')
  const block=(x,z,w,d)=>n.block(x,z,w,d,.813,5.864)
  const porcelain=brickwork()
  const g=group(p);g.name='水ノ宮 ・ 潮騒のホーム'
  n.floor(0,-2.242,27.28,8.38,1.14,'tile')
  box(g,27.823,.313,13.157,0,5.755,-.11,stone)
  for(let s of [-1,1]){
    const x=7.542*s
    box(g,12.493,4.894,.243,x,3.23,-6.523,porcelain)
    block(x,-6.514,12.48,.222)
    for(const [h,size,tint] of [[1.309,.336,tile],[1.531,.069,blue],[4.667,.278,teal],[4.89,.106,light],[5.369,.379,ink]]){
      box(g,12.511,size,.069,x,h,-6.371,tint)
    }
    const end=13.71*s
    tunnelMouth(g,s,5.599)
    box(g,.244,4.563,8.608,end,3.36,-2.294,porcelain)
    block(end,-2.36,.205,8.638)
    for(const h of [1.352,4.737,5.102])box(g,.086,.173,8.471,end-s*.163,h,-2.282,teal)
    board(g,3.323,.955,end-s*.166,3.294,-2.365,mizunomiya(),-s*HALF,.413,false,ink)
    for(let j=-1;j<=1;j++)box(g,.13,.035,.971,end-s*.159,1.709,-2.347+1.221*j,pearl)
    for(const j of [1,2]){
      const u=(2.15+j*1.333)*s
      board(g,1.07,1.531,u,2.771,-6.374,travelPrint(j+(s<0?-1:1)),0,.211,false,metalwork,.062)
    }
    board(g,6.842,1.798,9.202*s,3.019,-6.368,seaMosaic(),0,.157,false,tile,.076)
    board(g,3.776,1.073,s*8.759,3.14,6.201,mizunomiya(),Math.PI,.58,false,blue)
  }
  box(g,2.617,1.933,.238,0,4.623,-6.524,porcelain)
  // The sloping soffit projects past the tile wall. Fix the sign to the
  // two jambs at its leading edge, clear of the beam and its side braces.
  board(g,2.812,.573,0,4.16,-5.742,sign('出口　海岸通り','Seafront  /  B1','B1',-HALF),0,.57,false,ink,.12)
  for(let i=-6;i<=6;i++){
    const x=i*2.105
    box(g,.132,.211,12.686,x,5.524,-.004,blue)
    if(i%2===0)continue
    for(let s of [-1,1]){
      const z=s<0?-4.478:.442
      box(g,.332,4.323,.326,x,3.28,z,tile,.051)
      box(g,.445,.521,.446,x,1.395,z,metalwork,.04)
      box(g,.369,.076,.369,x,1.618,z,shell)
      box(g,.423,.268,.432,x,5.335,z,light)
      const brace=box(g,.207,1.063,.237,x,5.03,z+.434,blue)
      brace.rotation.x=.743
      block(x,z,.385,.392)
      for(const k of [-1,1]){
        const leg=group(g,x,0,z);leg.rotation.y=k===1?0:Math.PI
        box(leg,.251,.947,.023,0,2.543,.171,pearl)
        panel(leg,.234,.931,0,2.543,.186,badge('水ノ宮','',shell,ink,{vertical:true,ratio:.263}),0,0,.25)
      }
    }
  }
  for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
    const z=k*3.116-4.159
    tube(g,5.124*j,5.162,z,4.718)
    for(const d of [-1.779,1.779])box(g,.032,.43,.052,5.124*j+d,5.396,z,metalwork)
  }
  for(let i=0;i<44;i++)box(g,27.649,.063,.039,0,5.561,-6.327+i*.294,ink)
  box(g,27.738,5.858,.302,0,2.628,6.427,porcelain)
  for(let j=0;j<25;j++){
    const x=1.131*(j-12)
    box(g,1.086,3.864,.036,x,3.052,6.263,j%2===0?'#92aca7':'#85a7a7')
    for(let k=0;k<4;k++)box(g,1.087,.076,.018,x,1.257+k*.122,6.24,[ink,teal,light,pearl][k])
    if(j%3===0)tube(g,x,4.597,6.117,1.373)
  }
  for(let s of [-1,1]){
    const x=s*7.853
    block(x,-5.727,3.077,.776)
    // One continuous beam carries all four seats and the five armrests.
    const row=group(g,x,1.14,-5.719)
    box(row,2.89,.05,.36,0,.364,0,metalwork)
    for(let j=0;j<4;j++){
      const q=group(row,(j-1.5)*.709,0,0)
      box(q,.662,.17,.587,0,.467,0,j===2?dawn:teal,.065)
      box(q,.662,.632,.107,0,.797,-.264,j===2?dawn:teal,.065).rotation.x=-.113
      box(q,.296,.318,.315,0,.193,0,alloy)
      box(q,.433,.058,.456,0,.027,0,metalwork)
    }
    for(let j=0;j<=4;j++){
      const dx=(j-2)*.709
      for(const z of [-.151,.151])rod(row,[dx,.364,z],[dx,.728,z],.018,alloy,10)
      rod(row,[dx,.73,-.165],[dx,.73,.165],.022,alloy,12)
    }
    const stamp=group(g,s*1.112,1.14,-5.271)
    box(stamp,.28,1.013,.424,0,.499,0,alloy,.047)
    box(stamp,.301,.16,.47,0,1.019,0,ink,.036)
    cyl(stamp,.109,.02,0,1.106,0,lamp('#53d8d8',.9),20)
    panel(stamp,.212,.21,0,.746,.225,badge('IC','','#207087',pearl,{ratio:1}),0,0,.42)
    block(s*1.112,-5.271,.29,.433)
    ceilingSign(g,s*6.1,4.034,-1.821,0,3.711,sign('海岸通り・灯台','Seafront  /  Lighthouse','B1',s<0?0:Math.PI),sign('青葉坂方面','Express  /  Aobazaka','Q15',HALF),1.21)
  }
  tactile(g,0,1.14,-5.343,1.723)
  for(let i=-4;i<=4;i++){
    const x=i*3.111
    box(g,.912,.018,.211,x,1.148,1.147,i%2?tile:teal)
    for(let j=0;j<4;j++)box(g,.108,.012,.032,x+j*.142-.231,1.16,1.133,pearl)
  }
  freeze(g)
  let ping=false
  ctx.update.push((t,dt,{x,y,z})=>{
    const near=Math.abs(x-COAST)<1.326&&Math.abs(z-27.732)<.626&&y<-6.9
    if(near&&!ping)ctx.events.push({id:'gate',x:COAST+1.112,y:-6.194,z:27.732})
    ping=near
  })
}

export function coastStation(ctx,reused,departures){
  const stairs=descend(ctx)
  const station=group(ctx.subway,COAST,-8.4,33)
  station.name='Q15 水ノ宮駅 ・ 終点'
  for(const part of reused)station.add(part.clone())
  platform(ctx,station)
  departures(ctx,station,1)
  ctx.update.push((t,dt,{x,y,z})=>{
    // B1 has no turn between the street and the platform. Keep both
    // sections visible along the approach, including the first flight.
    const approach=Math.abs(x-entrance[0])<4&&z>entrance[2]-12&&z<entrance[2]+8
    stairs.visible=approach||Math.abs(x-COAST)<19&&z>4&&z<39
    station.visible=approach||x>COAST-39&&x<COAST+42&&y<-.767
  })
}

