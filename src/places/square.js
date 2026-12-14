import * as T from 'three'
import {box,group,cyl,mesh,rod,paint,panel,cable,freeze,random,HALF,metal} from '../kit.js'
import {glass,board,badge,text,circle,rectangle,line,practical,travelPrint} from '../world/graphics.js'
import {clockFace} from '../world/clocks.js'
import {streetlamp,directions,curbBlock} from '../world/streetkit.js'
import {wood,oldGold,brass,beam} from '../world/joinery.js'
import {pot} from '../world/shopkit.js'
import {geography,mapFace} from '../world/mapart.js'
import {bench} from './park.js'
import {cityCycle} from '../districts/seven-rain/bikes.js'

const woodwork=wood('#734d31',true),lightWood=wood('#a56e49'),skin=wood('#b6875a',true)
const green='#215858',old='#273837',blue='#254973',navy='#22353d',cream='#f4e7cf',red='#c65034',gold='#ddb578'
const slate='#60676b',pebble='#878982',stone='#9b9a8f',tile='#a6a298',iron=metal('#787e7c',.367,.437)
const lit=practical('#ffe5bb',1.383)

let plan
export function districtMap(){
  if(!plan){
    plan=new T.CanvasTexture(mapFace(geography(9,true),{sign:true}))
    plan.userData.plate=true
    plan.colorSpace=T.SRGBColorSpace
    plan.anisotropy=8
  }
  return plan
}
function rack(p,x,y,z,w){
  const g=group(p,x,y,z)
  box(g,w,.82,.276,0,.426,.036,woodwork)
  for(let j=0;j<3;j++){
    const shelf=group(g,0,.189+j*.233,.189-j*.034)
    shelf.rotation.x=-.3
    for(let k=0;k<5;k++){
      const u=w*((k+.5)/5-.5)
      box(shelf,.169,.219,.054,u,.061,.024,cream)
      panel(shelf,.16,.216,u,.062,.058,travelPrint((j+k)%4),0,0,.138)
    }
    box(shelf,w+.038,.058,.124,0,-.038,.076,lightWood)
  }
}
function info(ctx){
  const site=[-1.23,0,20.814,2],n=ctx.nav.local(site,'案内所')
  const p=group(ctx.root,...site.slice(0,3));p.rotation.y=Math.PI
  p.name='青葉坂駅前観光案内所'
  box(p,4.642,3.283,2.278,0,1.614,-1.144,skin)
  n.block(0,-1.134,4.646,2.331,-.146,3.298)
  for(const s of [-1,1]){
    box(p,.187,3.143,1.644,s*2.237,1.584,.767,woodwork)
    box(p,.233,.146,1.827,s*2.227,3.084,.92,old)
    n.block(s*2.236,.751,.219,1.654,-.161,3.142)
    const side=group(p,s*2.334,0,-.441);side.rotation.y=s*HALF
    box(side,3.601,3.023,.086,0,1.521,.009,skin)
    for(let i=0;i<22;i++)box(side,.034,3.011,.051,(i-10.5)*.169,1.519,.036,woodwork)
    for(const x of [-1.333,-.479,.372,1.221])board(side,.642,.957,x,1.813,.102,travelPrint((Math.round((x+2)*1.166)+2)%4),0,.333)
    box(side,3.691,.108,.308,0,2.483,.149,green)
    box(side,1.488,.051,.063,0,2.403,.287,lit)
  }
  box(p,4.838,.142,4.434,0,3.171,-.225,old)
  for(let i=0;i<11;i++)box(p,.126,.127,4.211,(i-5)*.449,3.031,-.31,lightWood)
  box(p,5.126,.179,4.812,0,3.363,-.231,green)
  box(p,5.154,.056,4.837,0,3.476,-.221,oldGold)
  box(p,4.699,.681,.216,0,3.116,1.776,green)
  board(p,4.036,.449,.174,3.081,1.877,badge('青 葉 坂 観 光 案 内 所','A O B A Z A K A   •   T O U R I S T   I N F O R M A T I O N',green,cream,{ratio:8.61,rim:false}),0,.684,false,green)
  const i=paint(320,320,(c,w,h)=>{
    circle(c,160,160,151,cream);circle(c,160,160,138,green)
    text(c,'i',160,181,258,cream,235,'center','Georgia',700)
  })
  panel(p,.498,.498,-2.069,3.078,1.896,i,0,0,.844)
  const pillar=group(p,2.137,0,1.589)
  box(pillar,.287,3.112,.288,0,1.557,0,woodwork)
  board(pillar,.747,.791,0,2.594,.469,i,HALF,.832,true,green,.13)
  box(p,4.568,.178,1.963,0,.033,.943,slate)
  for(let j=0;j<19;j++)box(p,.226,.039,1.901,(j-9)*.235,.108,.957,lightWood)
  n.floor(0,.959,4.549,1.947,.128,'wood')
  n.cover(0,.982,4.667,2.184,3.076)
  box(p,2.434,2.009,.091,-.708,1.524,.029,old)
  box(p,.976,1.146,.082,1.357,1.941,.024,old)
  board(p,2.479,2.097,-.708,1.524,.097,districtMap(),0,.373,false,green)
  board(p,1.012,1.213,1.357,1.941,.103,travelPrint(3),0,.321,false,oldGold)
  rack(p,1.377,.1115,.249,1.142)
  n.block(1.343,.327,1.211,.595,.008,1.271)
  pot(p,-1.979,.103,.907,.594,3)
  const back=group(p,0,0,-2.326);back.rotation.y=Math.PI
  for(const a of [-1.493,0,1.493]){
    box(back,1.157,1.614,.078,a,1.531,-.021,old)
    board(back,1.21,1.699,a,1.531,.048,travelPrint(1+Math.round(a)),0,.221,false,green)
  }
  box(back,4.62,.115,.459,0,2.586,.144,woodwork)
  for(let j=0;j<3;j++)box(p,.968,.054,.197,(j-1)*1.306,2.948,.678,lit)
  for(const x of [-2.59,-.088])ctx.lamp(x,2.471,19.773,'#ffe4ba',1.289,3.21,1.153)
  ctx.actions.push({id:'map',x:-.524,y:.124,z:20.49,radius:2.131,hint:'展开街区地图',tip:'青葉坂 · 町歩き',run(){ctx.events.push({id:'map'})}})
  freeze(p)
}

const decal=paint(246,48,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#f6dba7')
  text(c,'HIBARI',123,27,29,'#703c31',218)
})
const parkSign=paint(587,324,(c,w,h)=>{
  rectangle(c,0,0,w,h,green)
  for(const x of [107,261]){
    circle(c,x,156,53,cream)
    circle(c,x,156,43,green)
  }
  line(c,[[107,156],[159,86],[234,86],[183,156],[107,156],[183,156],[136,59],[121,59],[167,59]],cream,10)
  line(c,[[261,156],[217,54],[241,54]],cream,10)
  text(c,'P',446,127,221,cream,217,'center','Arial')
  rectangle(c,0,241,w,83,cream)
  text(c,'駅前自転車駐車場',w*.5,281,53,green,w*.91)
})
const bicycles=new Map()
export function bike(ctx,x,z,q=0,i=0){
  const palette=['#408b89','#bc4732','#e1dbbd','#4b6884','#916548','#3b414e']
  const key=i%palette.length
  if(!bicycles.has(key)){
    const g=new T.Group()
    g.name='駅の自転車'
    cityCycle(g,0,0,0,palette[key],i%2?'#291e23':'#774838',i%3,decal)
    freeze(g);bicycles.set(key,g)
  }
  const m=bicycles.get(key).clone()
  ctx.root.add(m);m.position.set(x,0,z);m.rotation.y=q
  const a=.677*Math.cos(q),b=-.677*Math.sin(q)
  ctx.nav.rail(x-a,z-b,x+a,z+b,.221,-.177,1.254,'自転車')
}
export function bikePort(ctx,p,site,count){
  const [x,,z,q]=site
  const g=group(p,x,0,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'駐輪場')
  const w=count*.916+.49
  for(const a of [-1,1]){
    const u=(w/2-.099)*a
    box(g,.105,2.569,.094,u,1.246,-.874,green)
    box(g,.186,.277,.184,u,.147,-.872,slate)
    beam(g,[u,1.936,-.847],[u,2.368,.513],.062,.087,green)
    box(g,.083,.117,2.818,u,2.449,0,green).rotation.x=.04
    n.block(u,-.874,.19,.196,-.206,2.734)
  }
  box(g,w+.291,.074,2.817,0,2.541,0,iron).rotation.x=.04
  box(g,w+.277,.129,.084,0,2.504,1.407,green)
  box(g,w+.276,.126,.059,0,2.617,-1.401,green)
  box(g,1.691,.049,.164,0,2.471,.458,lit)
  for(const a of [-1,1])box(g,.069,.065,.171,(w/2-.099)*a,.525,-.945,iron)
  box(g,w,.059,.041,0,.525,-1.011,iron)
  box(g,w,.074,.188,0,.041,-.802,iron)
  n.block(0,-.966,w,.182,-.137,1.611)
  n.cover(0,0,w,2.781,2.504)
  board(g,.837,.464,-w/2+.09,1.861,-.771,parkSign,0,.423,true,green)
  for(let k=0;k<count;k++){
    const u=(k-(count-1)/2)*.916
    const [a,b]=n.at(u,.044)
    if(k%5!==2)bike(ctx,a,b,(q-1)*HALF+.079*Math.sin(k*2.813),k)
    for(const s of [-1,1]){
      cable(g,[[u+s*.073,.055,-.857],[u+s*.073,.311,-.832],[u+s*.073,.249,-.567],[u+s*.073,.027,-.482]],.017,iron,8)
    }
  }
  const [a,b]=n.at(0,.536)
  ctx.lamp(a,1.987,b,'#ddf0ee',1.226,4.713)
}
function fountain(ctx,p){
  const x=7.778,z=28.711
  const g=group(p,x,0,z)
  // Two nested stone rings, eight small streams, and a kingfisher on a reed.
  cyl(g,1.971,.184,0,.081,0,slate,36)
  cyl(g,1.827,.257,0,.211,0,pebble,36)
  // The coping overhangs its masonry bed even at the middle of each
  // block. Keep the entire water surface below the top of the coping.
  cyl(g,1.834,.126,0,.384,0,stone,36)
  cyl(g,1.666,.116,0,.403,0,green,38)
  cyl(g,1.614,.021,0,.469,0,'#45939b',39)
  const lens=glass('#b6dddd',.294)
  cyl(g,1.619,.012,0,.484,0,lens,40)
  const count=26,radius=1.718,curb=curbBlock(count,radius,.089,.252,.006)
  for(let i=0;i<count;i++){
    const e=group(g);e.rotation.y=i*Math.PI*2/count
    mesh(e,curb,0,.463,radius,i%3?tile:stone)
  }
  for(let i=0;i<3;i++)cyl(g,.556-i*.114,.274,0,.588+.267*i,0,i%2?stone:slate,11)
  cyl(g,.477,.103,0,1.291,0,stone,12)
  const water=glass('#c4f3f9',.714)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const arm=group(g);arm.rotation.y=a
    box(arm,.221,.139,.139,0,.541,1.336,green)
    cyl(arm,.038,.073,0,.636,1.342,brass,8)
    for(let k=0;k<3;k++){
      const d=(k-1)*.009
      cable(arm,[[d,.661,1.334],[d,1.219,1.19],[d,1.334,1.072],[d,1.143,.887],[d,.488,.663+d*2]],.009,water,13)
    }
    cyl(arm,.126,.043,0,.492,.657,lit,8)
    if(i%2===0)ctx.lamp(x+Math.sin(a),.891,z+Math.cos(a),'#a4dfdd',.769,2.583)
  }
  const bird=group(g,-.016,1.748,-.047);bird.rotation.y=.738
  const body=metal('#367273',.429,.56),breast=metal('#ad7c48',.447,.41)
  function plumage(x,y,z,w,h,d,m,tilt=0){
    const o=mesh(bird,new T.SphereGeometry(1,12,8),x,y,z,m)
    o.scale.set(w,h,d);o.rotation.z=tilt
  }
  for(const s of [-1,1]){
    rod(bird,[-.092,-.414,s*.091],[.11,-.154,s*.079],.027,breast,7)
    rod(bird,[-.201,-.405,s*.111],[-.047,-.405,s*.072],.017,breast,6)
  }
  plumage(.072,-.012,0,.409,.259,.213,body,-.711)
  plumage(-.061,-.056,0,.324,.193,.203,breast,-.713)
  plumage(-.212,.214,0,.243,.212,.218,body,-.076)
  for(const s of [-1,1]){
    plumage(-.312,.247,s*.173,.05,.052,.039,navy)
    plumage(-.291,.272,s*.194,.009,.011,.014,cream)
    plumage(.141,.026,s*.178,.376,.122,.077,green,-.753)
    for(let i=0;i<3;i++)box(bird,.386,.041,.046,.382+.029*i,-.212-.033*i,s*.147,green).rotation.z=-.41
    for(let j=0;j<4;j++)plumage(.052+j*.067,.082-.054*j,s*.237,.024,.034,.022,brass)
  }
  mesh(bird,new T.ConeGeometry(.071,.484,8),-.599,.182,0,navy).rotation.z=HALF+.067
  board(g,.751,.214,0,.943,-.374,badge('かわせみ','',green,gold,{ratio:3.417}),Math.PI,.278,false,oldGold)
  ctx.nav.rail(x,z,x,z,1.879,-.254,2.323,'噴水')
  ctx.fountain={x,y:.798,z}
}
function planters(ctx,p,x,z,w,d){
  box(p,w,.399,d,x,.189,z,pebble)
  const rim=box(p,w+.057,.106,d+.057,x,.407,z,stone,.014)
  const soil=box(p,w-.146,.08,d-.155,x,.437,z,'#524139')
  ctx.garden.catchPetals(rim,soil)
  ctx.nav.block(x,z,w+.041,d+.041,-.16,.816,'花壇')
  const rng=random(334+x*991|0)
  const n=Math.ceil(w*d/.157)
  for(let i=0;i<n;i++){
    const u=x+(rng()-.5)*(w-.223),v=z+(rng()-.5)*(d-.221)
    ctx.garden.shrub(u,v,.293+rng()*.113,.224+rng()*.173,.454)
    for(let j=0;j<3;j++){
      const h=.671+.256*rng()
      rod(p,[u,.46,v],[u+.069,h,v-.074],.006,'#49844d',4)
      mesh(p,bud,u+.069,h,v-.074,[red,'#ffc56b','#f19582','#f1e2ce'][i%4])
    }
  }
}
const bud=new T.IcosahedronGeometry(.054,0)
export function square(ctx){
  info(ctx)
  const p=group(ctx.root);p.name='駅前広場'
  bikePort(ctx,p,[-.23,0,27.502,0],6)
  bikePort(ctx,p,[25.257,0,17.023,2],4)
  fountain(ctx,p)
  directions(ctx,p,[2.085,0,16.337,2],[['緑町商店街','MIDORI',0],['山里の宿','YAMAZAKURA',Math.PI,green],['翡翠川','RIVERSIDE',Math.PI,blue]])
  directions(ctx,p,[29.197,0,20.516,1],[['八幡宮','HACHIMAN',0,'#99472f'],['商店街','MIDORI',-HALF,green],['川沿い','RIVERSIDE',Math.PI,blue]])
  for(const [x,z,q] of [[1.41,24.171,2],[3.733,31.781,0],[-2.587,31.483,0],[9.875,17.357,-1],[31.72,17.643,2],[31.731,27.499,2]]){
    streetlamp(ctx,p,x,z,q,1,4.146)
  }
  for(const [x,z,q] of [[3.324,27.574,1],[8.511,24.784,0],[32.222,25.391,1],[20.931,18.549,0],[-1.289,24.529,0]]){
    bench(p,x,0,z,2.217,q*HALF)
    ctx.nav.block(x,z,q%2?.629:2.252,q%2?2.252:.629,-.079,1.046,'駅前ベンチ')
  }
  for(const [x,z,w,d] of [[4.619,24.419,3.334,.669],[7.879,31.867,3.593,.711],[-.339,31.424,2.279,.691],[1.147,18.317,1.023,.742],[21.206,17.126,2.134,1.287],[30.273,25.464,.855,2.52],[30.178,16.194,3.003,.892]])planters(ctx,p,x,z,w,d)
  for(const [x,z] of [[21.146,17.122],[30.713,16.196],[7.948,31.839]])ctx.garden.tree(x,z,4.179,'sakura',.402,1,false)
  // A local twin-face clock can be read while leaving or entering A2.
  cyl(p,.082,3.844,28.427,1.922,24.813,green)
  cyl(p,.173,.339,28.427,.161,24.813,slate)
  for(const s of [-1,1])clockFace(ctx,p,28.427+s*.074,3.823,24.813,.479,s*HALF,'青葉坂駅')
  ctx.nav.rail(28.427,24.813,28.427,24.813,.133,-.132,4.353,'駅時計')
  freeze(p)
}

