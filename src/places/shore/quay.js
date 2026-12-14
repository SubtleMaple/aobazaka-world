import * as T from 'three'
import {mesh,box,group,cyl,rod,cable,paint,panel,random,freeze,metal,HALF,M} from '../../kit.js'
import {badge,board,circle,rectangle,text,practical} from '../../world/graphics.js'
import {directions,streetlamp} from '../../world/streetkit.js'
import {clamp} from '../../world/plan.js'
import {wood} from '../../world/joinery.js'
import {bench} from '../park.js'
import {quay,beachStairs,beachY,quayBands,groyneTip} from './plan.js'

const concrete='#948f81',wall='#676865',stone='#777b79',slate='#41525b'
const iron='#4a605e',brass=metal('#b79759'),teak=wood('#92583b')
const porcelain='#eee6c7',teal='#185966',navy='#1f4249',vermilion='#d65731',gold='#ffb742'
const lit=practical('#ffda90',1.473),pale=practical('#edf6ed',1.32)
export const topZ=-4.483,bottomZ=-8.873
const deck=[126.012,135.331]
const gap=1.67
const pi=Math.PI
export function lifeRing(p,x,y,z,q=0,post=true){
  const g=group(p,x,y,z)
  g.rotation.y=q*HALF
  if(post){
    cyl(g,.047,1.446,0,-.364,-.213,navy,9)
    box(g,.828,.819,.063,0,0,-.141,porcelain,.043)
    box(g,.822,.184,.062,0,.452,-.145,vermilion)
    panel(g,.738,.129,0,.458,-.111,badge('救 命 浮 環','',vermilion,'#fffff2',{ratio:5.72}),0,0,.38)
  }
  // A cradle bridges the gap from the ring to its backboard or railing.
  for(const s of [-1,1]){
    rod(g,[0,-.238,post?-.146:-.238],[s*.155,-.239,-.047],.018,navy,7)
  }
  for(let j=0;j<8;j++){
    const a=j%2?.287:HALF-.287
    const m=mesh(g,new T.TorusGeometry(.287,.075,8,j%2?5:13,a),0,0,0,j%2?porcelain:vermilion)
    m.rotation.z=Math.floor(j/2)*HALF+(j%2?HALF-.4305:-.1435)
  }
  for(let i=0;i<4;i++){
    const q=group(g);q.rotation.z=i*HALF
    cable(q,[[.303,0,.006],[.31,.268,0],[.199,.344,.008],[0,.313,0]],.012,brass,9)
  }
}
function edge(ctx,p,x1,z1,x2,z2,y=0,beach=false,trim=0,sharedStart=false){
  const d=Math.hypot(x2-x1,z2-z1)
  const g=group(p,(x1+x2)/2,y,(z1+z2)/2)
  g.rotation.y=-Math.atan2(z2-z1,x2-x1)
  const n=Math.ceil(d/2.817)
  const color=beach?porcelain:iron
  box(g,d-2*trim,.164,.292,0,.044,0,concrete)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*d
    // Share corner posts between contiguous spans instead of two coincident caps.
    const shared=(trim>0&&(i===0||i===n))||(sharedStart&&i===0)
    if(!shared){
      box(g,.116,1.035,.125,x,.559,0,color)
      box(g,.193,.109,.197,x,.143,0,slate)
      box(g,.139,.071,.148,x,1.094,0,i%3?teal:gold)
      if(i%3===0)box(g,.076,.078,.131,x,.879,0,lit)
    }
    if(i===n)break
    if(!beach)box(g,.061,.851,.07,x+.5*d/n,.542,0,iron)
  }
  for(const h of [.302,.557,.806,.996]){
    if(!beach&&h===.557)continue
    rod(g,[-d/2,h,0],[d/2,h,0],h===.996?.046:.019,h===.996?color:slate,8)
  }
  ctx.nav.rail(x1,z1,x2,z2,.144,y-3.498,y+1.131,'海岸通り・高欄')
}
function seawall(ctx,p,a,b){
  const z0=quay(a),z1=quay(b),d=Math.hypot(b-a,z1-z0)
  const g=group(p,(a+b)/2,0,(z0+z1)/2)
  g.rotation.y=-Math.atan2(z1-z0,b-a)
  // +Z faces land even on the angled section of the seawall.
  box(g,d,4.13,.68,0,-2.085,.317,wall)
  box(g,d,.241,.863,0,-.132,.318,concrete)
  const n=Math.ceil(d/1.336)
  for(let j=0;j<n;j++){
    let x=((j+.5)/n-.5)*d
    box(g,d/n-.025,1.868,.105,x,-1.167,-.033,[stone,'#7d8078','#707270','#80817c'][j%4])
    for(let i=0;i<3;i++)box(g,d/n-.012,.025,.023,x,-.594-i*.543,-.087,wall)
    if(j%5===0){
      box(g,.542,.295,.162,x,-1.116,-.064,slate)
      for(let k=-2;k<=2;k++)box(g,.031,.276,.011,x+k*.089,-1.108,-.148,concrete)
      box(g,.296,.978,.017,x,-1.724,-.085,'#585f52')
    }
    box(g,d/n-.036,1.872,.293,x,-2.818,-.061,'#474c4a')
  }
}
function descent(ctx,p,x,idx){
  const n=13,w=gap*2-.132
  const len=topZ-bottomZ,h=-beachY(x,bottomZ),s=h/n
  for(let j=0;j<n;j++){
    const z=topZ-(j+.5)*len/n,y=-(j+1)*s
    box(p,w,2.53+y,len/n,x,y*.5-1.265,z,j%2?'#918f87':'#9c998e')
    box(p,w-.022,.047,.054,x,y-.018,z-len/n*.5+.014,j===n-1||j===0?gold:porcelain)
    for(const k of [-1,1])box(p,.043,.02,len/n-.008,x+k*(w/2-.242),y+.002,z,'#d7ddce')
  }
  ctx.nav.floor(x,(topZ+bottomZ)*.5,w+.041,len+.064,(u,v)=>beachY(u,bottomZ)*clamp((topZ-v)/len),'stone')
  for(const side of [-1,1]){
    const a=x+side*(w/2-.012)
    for(const i of [0,1,2,3,4]){
      cyl(p,.043,1.125,a,.338-i*h/4,topZ-i*len*.25,navy,8)
      cyl(p,.082,.122,a,-.141-i*h/4,topZ-i*len*.25,slate,8)
    }
    for(const y of [.34,.875])rod(p,[a,y,topZ],[a,y-h,bottomZ],.042,iron,8)
    ctx.nav.rail(a,topZ+.121,a,bottomZ,.098,-3.45,1.206,'砂浜・階段')
    const q=group(p,a,-h/2-.137,topZ-len/2);q.rotation.x=-Math.atan(h/len)
    box(q,.241,.423,Math.hypot(h,len)+.056,0,0,0,concrete)
    box(q,.121,.428,Math.hypot(h,len)+.05,0,.025,0,stone)
  }
  const ax=x+(idx?-1:1)*(gap+1.363)
  cyl(p,.052,2.46,ax,1.225,-4.026,navy,9)
  board(p,1.28,.456,ax,2.114,-4.026,badge(idx?'東 浜 口':'西 浜 口',idx?'EAST BEACH':'WEST BEACH',teal,porcelain,{ratio:2.84}),0,.485,true,navy)
  box(p,1.372,.083,.233,ax,2.433,-4.026,navy)
  box(p,1.17,.049,.164,ax,2.379,-4.011,pale)
  ctx.nav.rail(ax,-4.026,ax,-4.026,.062,-.4,2.42,'浜口')
  ctx.lamp(x,1.921,-5.612,'#ffe2b3',1.839,5.116,1.265)
  lifeRing(p,x+(idx?1:-1)*(gap+1.212),1.054,-4.006)
}
function viewpoint(ctx,p){
  const [a,b]=deck,x=(a+b)/2,w=b-a,z=.626,d=7.96,y=.124
  box(p,w+.041,.441,d,x,y-.278,z,navy)
  for(let i=0;i<39;i++)box(p,w,.069,d/39-.008,x,y-.034,z+((i+.5)/39-.5)*d,i%2?teak:'#8e613f')
  for(let i=0;i<5;i++){
    const u=a+.274+i*(w-.548)/4
    for(const v of [-2.93,1.33,3.89]){
      cyl(p,.217,3.279,u,-1.832,v,wall,9)
      cyl(p,.306,.164,u,-.355,v,stone,9)
      cyl(p,.272,.574,u,-2.978,v,navy,9)
    }
    rod(p,[u,-1.784,-2.93],[u,-.252,1.33],.084,iron,8)
  }
  ctx.nav.floor(x,z,w,d,y,'wood')
  for(const u of [a,b]){
    edge(ctx,p,u,z-d/2,u,z+d/2,y)
    const i=u===a?1:-1
    // Inset both seats toward the centre of the deck, including their blockers.
    const seatX=u+.839*i
    bench(p,seatX,y,1.237,2.441,i*HALF)
    ctx.nav.block(seatX,1.237,.682,2.445,y-.151,y+1.017,'展望所・ベンチ')
    cyl(p,.064,2.849,u,1.435,3.964,navy,8)
    cyl(p,.221,.511,u,2.941,3.964,lit,10)
    for(const h of [2.677,3.227])cyl(p,.273,.087,u,h,3.964,navy,10)
    ctx.lamp(u,2.752,3.681,'#ffd194',2.167,6.819,1.37)
  }
  edge(ctx,p,a,z-d/2,b,z-d/2,y,false,.146)
  const g=group(ctx.root,x+1.556,y,-2.106)
  cyl(g,.2,.083,0,.043,0,navy)
  cyl(g,.083,1.158,0,.619,0,iron,12)
  for(const k of [.091,.446,1.135])cyl(g,.102,.063,0,k,0,brass,11)
  box(g,.24,.383,.274,0,1.123,0,teal,.026)
  const barrel=group(g,0,1.408,0);barrel.rotation.set(-.145,-.308,0,'YXZ')
  cyl(barrel,.158,.491,0,0,-.033,slate).rotation.x=HALF
  cyl(barrel,.176,.378,0,0,-.064,teal).rotation.x=HALF
  for(const i of [-1,1]){
    const u=.085*i
    cyl(barrel,.079,.24,u,.032,.177,iron,12).rotation.x=HALF
    cyl(barrel,.051,.057,u,.032,.297,M.rubber,12).rotation.x=HALF
    cyl(barrel,.078,.119,u,.016,-.29,brass,12).rotation.x=HALF
    rod(barrel,[.117*i,.027,.025],[.255*i,.045,.088],.034,navy,8)
  }
  panel(g,.202,.146,0,1.106,.141,badge('100 円','',porcelain,teal,{ratio:1.45}),0,0,.24)
  ctx.nav.rail(x+1.556,-2.106,x+1.556,-2.106,.225,0,1.81,'展望鏡')
  freeze(g)
  const view=ctx.scope={id:'scope',x:x+1.556,z:-2.106,y,radius:1.674,active:false,
    hint:'使用望远镜',tip:'潮见台 · 可转动视角和拍照',
    run(){
      view.active=!view.active
      view.tip=view.active?'潮见台 · 环顾海面，可拍明信片':'已放下望远镜'
      ctx.events.push({id:'scope',x:view.x,y:1.57,z:view.z})
    }}
  ctx.actions.push(view)
  ctx.update.push((t,dt,feet)=>{
    if(view.active&&(Math.hypot(feet.x-view.x,feet.z-view.z)>view.radius-.001||Math.abs(feet.y-y)>.54))view.active=false
    view.hint=view.active?'放下望远镜':'使用望远镜'
    g.visible=!view.active
  })
  lifeRing(p,a+.239,y+1.066,-1.629,1)
  const sign=paint(996,353,(c,w,h)=>{
    rectangle(c,0,0,w,h,porcelain)
    rectangle(c,13,11,w-26,h-22,teal)
    const r=random(3757)
    for(let i=0;i<92;i++)rectangle(c,r()*w,123+r()*78,27+r()*41,4,'#269097')
    for(let i=0;i<2;i++){
      const x=i*641+91
      for(let j=0;j<14;j++)circle(c,x+r()*184,154-r()*34,23+r()*34,navy)
      rectangle(c,x-15,178,286,18,teal)
    }
    text(c,'水 ノ 宮 海 岸',w/2,65,61,porcelain,w-50)
    text(c,'←  八 幡 隧 道　　　潮 見 台　　　水 ノ 宮 灯 台  →',w/2,245,43,porcelain,w-76)
    text(c,'HACHIMAN         •         SHIOMIDAI LOOKOUT         •         LIGHTHOUSE',w/2,303,23,gold,w-50)
  })
  for(const dx of [-.872,.872]){
    const u=x-2.289+dx
    box(p,.062,.769,.067,u,.872,-3.202,iron)
    for(const h of [.557,.996])box(p,.082,.052,.195,u,h+y,-3.273,navy)
  }
  board(p,2.173,.761,x-2.289,1.13,-3.127,sign,0,.427,false,navy)
  ctx.lamp(x-.753,2.544,-2.523,'#ffeab5',1.206,4.144)
}
function groyne(ctx,p,x,r){
  const rootZ=-4.401,z=(rootZ+groyneTip)/2,length=rootZ-groyneTip,n=11,bay=length/n
  const g=group(p,x,0,z)
  const faces=[stone,'#7d8078','#707270','#80817c']
  // A recessed core shows through the joints. The cap, weathered panels
  // and wider wet footing have separate profiles on both sides of the wall.
  box(g,.411,3.296,length-.092,0,-1.714,0,wall)
  box(g,.506,.298,length-.038,0,-.205,0,'#706e64')
  for(let j=0;j<n;j++){
    const v=length/2-(j+.5)*bay
    box(g,.546,.254,bay-.015,0,-.155,v,j%3?concrete:'#9c978a',.012)
    box(g,.451,1.573,bay-.023,0,-1.121,v,faces[j%4])
    for(const h of [.594,1.137,1.68])box(g,.464,.021,bay-.031,0,-h,v,wall)
    box(g,.465,.591,bay-.027,0,-2.182,v,j%3?'#626960':'#5d655e')
    box(g,.506,.96,bay-.035,0,-2.896,v,'#474c4a')
    if(j%4===1)for(const s of [-1,1]){
      // Small weep holes and short mineral streaks below the coping.
      box(g,.012,.327,.067,s*.227,-.901,v,'#696d63')
      cyl(g,.059,.024,s*.232,-.733,v,slate,10).rotation.z=HALF
      cyl(g,.036,.009,s*.245,-.733,v,'#363d3c',10).rotation.z=HALF
    }
  }
  box(g,.489,2.15,.135,0,-1.41,-length/2+.073,stone)
  // The sand continues between the rocks past the last concrete bay.
  // Keep its lateral limit even where the tide leaves gaps in the armour.
  ctx.nav.block(x,z,.546,length,-3.548,.13,'離岸堤')
  ctx.nav.block(x,-25.4,.356,14.2,-3.548,.13,'砂浜・外縁')
  for(let j=0;j<26;j++){
    const v=-13.291-r()*15.83,w=r()*1.911+.69,u=x+r()*1.644-.83,h=w*.827
    const base=-3.01,center=base+h*.41,extent=w*.648
    ctx.garden.stone(u,v,w,h,base)
    // garden.stone rotates a faceted rock with horizontal radii .559w and
    // .648w. Use its widest axis for height bounds and a round walking edge.
    ctx.nav.rail(u,v,u,v,w*.57,center-extent,center+extent,'消波石')
  }
}
export function seafront(ctx){
  const g=ctx.garden,r=random(594)
  for(const [a,b] of quayBands){
    const p=group(ctx.root)
    p.name='水ノ宮海岸・防潮堤'
    seawall(ctx,p,a,b)
    const gaps=[deck,...beachStairs.map(x=>[x-gap,x+gap]),[227.16,231.54],[243.742,248.258]].filter(x=>x[0]>a&&x[1]<b)
    let from=a
    for(const [lo,hi] of [...gaps,[b,b]]){
      edge(ctx,p,from,quay(from)+.134,lo,quay(lo)+.134,0,a>=158,0,from===a&&a!==quayBands[0][0])
      from=hi
    }
    if(a===104)viewpoint(ctx,p)
    if(a===158)for(const [i,x] of beachStairs.entries())descent(ctx,p,x,i)
    freeze(p)
  }
  const p=group(ctx.root)
  for(const x of [158.121,221.911])groyne(ctx,p,x,r)
  for(const x of [106.749,118.375,143.71,154.155,162.194,177.233,190.331,203.385,218.24,232.424,251.223]){
    streetlamp(ctx,p,x,quay(x)+.673,0,1,3.781)
    if(x>158&&x<221)ctx.lamp(x,.297,-9.831,'#ffe3c4',.879,7.44,1.684)
  }
  for(const x of [113.416,120.264,136.957,149.31]){
    const z=x>130?12.261:11.016
    bench(p,x,0,z,2.181,pi)
    ctx.nav.block(x,z,2.18,.68,-.22,1.064,'防潮堤・ベンチ')
    for(const q of [-1,1])g.shrub(x+1.752*q,z+.334,1.04,.926)
  }
  for(const x of [171.923,185.556,196.643,208.441,237.142,252.669]){
    bench(p,x,0,.247,2.287,pi)
    ctx.nav.block(x,.247,2.29,.73,-.249,1.06,'海岸通り・ベンチ')
  }
  for(const x of [108.517,114.75,126,138.532,145.233,152.73]){
    streetlamp(ctx,p,x,11.176,2,1,3.621)
  }
  directions(ctx,p,[108.726,0,5.612,0],[['水ノ宮海岸','MIZUNOMIYA',0,teal],['八幡隧道','HACHIMAN',pi]])
  directions(ctx,p,[153.182,0,4.063,0],[['水ノ宮駅','MIZUNOMIYA',0,teal],['青葉坂','AOBAZAKA',pi],['白砂浜','SHIRASUNA',0,'#905632']])
  freeze(p)
}

