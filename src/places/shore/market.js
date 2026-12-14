import * as T from 'three'
import {group,box,rod,cable,cyl,mesh,freeze,metal,random,HALF,paint,panel} from '../../kit.js'
import {steam} from '../../world/effects.js'
import {badge,board,circle,rectangle,text,poly,line,serif,practical,travelPrint} from '../../world/graphics.js'
import {wood,beam,brass,quilt} from '../../world/joinery.js'
import {noren,clothArt,chochin,ac} from '../../world/shopkit.js'
import {basket, floats} from './fishing.js'
const FISH=[236.461,0,12.494,2]
const W=16.387,D=10.643,Y=.081
const marine='#21586d',navy='#192e41',rust='#964235',red='#c34429',yellow='#dd8d24'
const teal='#2d716c',mint='#76a490',beige='#f4e3bc',white='#eeede2',ice='#c9d8dd'
const cedar=wood('#975638'),pine=wood('#c38d53'),cacao=wood('#6d432a'),ink='#292729'
const steel=metal('#819293',.429,.55),tin='#626b71',cement='#98958c',coaster='#436264'
const warm=practical('#ffe7aa',1.926),tube=practical('#e1f6fb',1.904)
const r=random(9127),pi=Math.PI,tau=pi*2
const orb=new T.SphereGeometry(1,9,6)
const pebble=new T.IcosahedronGeometry(.042,0)
const fishColors=[
  ['#274a5c','#799397','#d8dad3','#d9b460'],
  ['#983c32','#cb7458','#f1cfbc','#c73029'],
  ['#285364','#8ca59a','#c1ccc8','#50665c'],
  ['#272f46','#6d8e9e','#c6cbc4','#35435b']
]
const prices=[['真あじ','380'],['真 鯛','980'],['さ ば','480'],['本 鮪','1,880'],['帆 立','640'],['浜かに','1,250'],['いか焼き','600'],['海鮮丼','1,380']]
const labels=prices.map(([word,yen],i)=>paint(363,201,(c,w,h)=>{
  rectangle(c,0,0,w,h,i%2?'#f3cd72':'#fff6d9')
  const rr=random(i*17)
  for(let j=0;j<256;j++)rectangle(c,rr()*w,rr()*h,1+rr()*7,.31+rr(),'#89522e25')
  c.strokeStyle=red;c.lineWidth=5;c.strokeRect(6,5,w-12,h-11)
  text(c,word,w/2,57,73,navy,w-39,'center',serif,800)
  text(c,'¥ '+yen,w/2,146,74,red,w-38,'center',serif,800)
}))
function fins(p,verts,color){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3))
  geo.setIndex([0,1,2]);geo.computeVertexNormals()
  return mesh(p,geo,0,0,0,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
}
const models=new Map()
function catchFish(p,x,z,a,size,k){
  // The dorsal and lateral stripes follow the tapered body. Lay the fish on
  // its side so one eye, the gill cover, and the forked tail remain visible.
  if(!models.has(k)){
    const q=new T.Group(),[dorsal,side,belly,fin]=fishColors[k]
    const shape=[[0,.018],[.067,.063],[.176,.106],[.319,.133],[.489,.112],[.737,.054],[.842,.021]]
    const n=shape.length-1
    const sample=(u,t)=>{
      const i=Math.min(n-1,Math.floor(n*u)),a=shape[i],b=shape[i+1],d=n*u-i
      const r=a[1]*(1-d)+b[1]*d
      return [a[0]*(1-d)+b[0]*d-.424,r*.643*Math.sin(t),r*Math.cos(t)]
    }
    for(const [a,b,tint] of [[0,.265,dorsal],[.265,.543,side],[.543,1,belly]]){
      for(const s of [-1,1])quilt(q,n,3,(u,v)=>sample(u,pi*(a+v*(b-a))*s),tint)
    }
    for(const s of [-1,1]){
      fins(q,[[.366,0,0],[.572,.005,.155*s],[.512,.002,0]],fin)
      rod(q,[.383,.015,.021*s],[.553,.016,.137*s],.009,fin,5)
    }
    fins(q,[[-.127,0,.112],[.084,0,.108],[-.087,0,.241]],fin)
    fins(q,[[-.186,.091,-.024],[.009,.063,-.126],[-.118,.098,.031]],k===1?rust:'#415d61')
    const b=mesh(q,orb,-.313,.053,.027,beige);b.scale.set(.033,.021,.032)
    const e=mesh(q,orb,-.315,.074,.027,ink);e.scale.set(.021,.014,.021)
    const f=mesh(q,orb,-.319,.088,.029,white);f.scale.setScalar(.007)
    cable(q,[[-.261,.009,-.096],[-.216,.063,-.051],[-.201,.081,.046],[-.222,.017,.104]],.0074,rust,6)
    for(let i=0;i<6;i++)rod(q,[-.103+i*.063,.073-i*.004,.071-.005*i],[-.052+i*.063,.047-i*.003,.102-.009*i],.006,dorsal,5)
    freeze(q)
    models.set(k,q)
  }
  const q=models.get(k).clone()
  // Sink the scaled belly a few millimetres into the ice, even for the tuna.
  q.position.set(x,.114+.081*size,z);q.rotation.y=a;q.scale.setScalar(size);p.add(q)
}
function clam(p,x,y,z){
  const g=group(p,x,y,z)
  g.rotation.y=r()*tau
  const shell=mesh(g,orb,0,.015,.018,beige);shell.scale.set(.089,.027,.079)
  for(let j=-3;j<=3;j++){
    const a=j*.368
    rod(g,[0,.027,-.038],[.088*Math.sin(a),.033,.12*Math.cos(a)-.031],.0065,j%2?white:'#b97d55',5)
  }
}
function crab(p,x,y,z,a){
  const g=group(p,x,y,z);g.rotation.y=a
  const shell=mesh(g,orb,0,.056,0,'#a84922')
  shell.scale.set(.118,.052,.086)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const t=.052-j*.045
      const u=(.197+.04*Math.sin(.819*j))*s
      rod(g,[.064*s,.042,t],[u,.08,t*1.244],.014,'#de6b39',6)
      rod(g,[u,.08,t*1.244],[u*1.064,.007,t*1.83],.012,red,6)
    }
    rod(g,[.079*s,.048,.062],[.146*s,.092,.118],.021,red,6)
    const claw=mesh(g,orb,.141*s,.109,.149,red);claw.scale.set(.041,.026,.052)
    for(const i of [-1,1])rod(g,[(.144+i*.021)*s,.114,.16],[(.14+i*.042)*s,.118,.204],.012,red,6)
    mesh(g,orb,.043*s,.078,.078,ink).scale.setScalar(.009)
  }
  for(let j=0;j<7;j++)mesh(g,orb,.069*Math.cos(j*2.391),.096,.043*Math.sin(j*2.391),beige).scale.setScalar(.0073)
}
function counter(p,n,x,z,w,tint,stock,q=0){
  const g=group(p,x,Y,z);g.rotation.y=q*HALF
  const span=w/stock.length
  n.block(x,z,q%2?1.288:w,q%2?w:1.288,-.187,1.324)
  box(g,w,.22,1.194,0,.711,0,tint)
  box(g,w-.106,.13,1.131,0,.11,0,tint)
  for(const u of [-w/2+.087,0,w/2-.087]){
    for(const side of [-1,1])box(g,.081,.694,.081,u,.346,side*.498,coaster)
  }
  const crates=Math.floor(w/.874)
  for(let i=0;i<crates;i++)basket(g,(i-(crates-1)/2)*.873,.181,.139,i%2?yellow:marine)
  for(const [i,k] of stock.entries()){
    const u=(i-(stock.length-1)/2)*span
    const rack=group(g,u,.868,0);rack.rotation.x=.119
    box(rack,span-.059,.188,1.195,0,0,0,white)
    box(rack,span-.107,.041,1.114,0,.096,0,ice)
    for(const s of [-1,1]){
      box(rack,span-.057,.103,.052,0,.122,.565*s,white)
      box(rack,.051,.103,1.078,(span/2-.054)*s,.122,0,white)
      box(rack,span-.061,.038,.023,0,.006,.596*s,tint)
    }
    for(let j=0;j<45;j++){
      const b=mesh(rack,pebble,(r()-.5)*(span-.176),.122,r()-.5,j%3?white:'#9ac6d0')
      b.scale.set(1.296,.7,1.316)
    }
    if(k===4){
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)clam(rack,.241*j,.127,i*.287+r()*.086)
    }else if(k===5){
      for(let j=0;j<4;j++)crab(rack,.302*(j%2?1:-1),.112,.249*(j<2?1:-1),r()-.49)
    }else if(k===3){
      catchFish(rack,-.086,.091,.394,Math.min(span-.236,1.896),k)
    }else{
      for(let j=0;j<5;j++)catchFish(rack,(j-2)*span/6.45,.036,.422*HALF+1.092,.61+r()*.217,k)
    }
    const card=board(g,.433,.237,u,.858,.627,labels[k],0,.131,false,marine,.019)
    card.rotation.x=-.342
  }
}

function fishArt(label,code,tint,ratio=4.516){
  return paint(1416,Math.round(1416/ratio),(c,w,h)=>{
    rectangle(c,0,0,w,h,tint)
    c.strokeStyle=beige
    for(const v of [11,22]){c.lineWidth=3;c.strokeRect(v,v,w-2*v,h-2*v)}
    c.save();c.translate(187,h*.487);c.scale(h/322,h/322)
    circle(c,0,0,119,'#c8452a')
    c.beginPath();c.moveTo(-111,0);c.bezierCurveTo(-24,-76,28,-47,63,0);c.bezierCurveTo(17,59,-59,47,-111,0);c.fillStyle=white;c.fill()
    poly(c,[[47,0],[96,-57],[96,54]],white);circle(c,-68,-3,8,tint)
    for(const y of [73,89]){
      const pts=[]
      for(let k=-10;k<=10;k++)pts.push([k*11,y+7*Math.sin(k*.618)])
      line(c,pts,beige,6.6)
    }
    c.restore()
    text(c,label,w*.588,h*.438,h*.521,white,w*.696,'center',serif,900)
    text(c,code,w*.584,h*.786,h*.119,beige,w*.695)
  })
}
function kiosk(ctx,p,n){
  const x=-5.121,z=-5.671
  const g=group(p,x,Y,z)
  n.block(x,z,4.977,2.915,-.24,2.618)
  box(g,4.948,.941,1.145,0,.47,.864,cedar)
  box(g,4.99,.117,1.222,0,.927,.838,pine)
  for(let j=-14;j<=14;j++)box(g,.05,.814,.051,j*.165,.451,1.459,cacao)
  box(g,4.934,2.778,.164,0,1.388,-1.401,navy)
  for(let j=0;j<3;j++)box(g,4.792,.107,.526,0,.623+j*.611,-1.157,cedar)
  for(let i=0;i<11;i++){
    const u=(i-5)*.411
    for(let j=0;j<2;j++){
      const h=.693+j*.611
      cyl(g,.097,.244,u,h+.105,-1.091,i%3?'#5a4027':teal,10)
      cyl(g,.099,.12,u,h+.143,-1.091,beige,10)
      cyl(g,.044,.168,u,h+.288,-1.091,i%3?rust:teal,10)
      cyl(g,.051,.042,u,h+.368,-1.091,brass,10)
    }
    panel(g,.31,.402,u,2.236,-1.306,labels[i%8],0,0,.431)
  }
  for(const side of [-1,1])box(g,.143,2.946,2.96,side*2.397,1.471,.016,cacao)
  box(g,5.144,.147,3.363,0,2.928,.064,rust)
  noren(g,0,2.784,1.643,4.936,.688,6,clothArt('浜 焼 き','水 ノ 宮 ・ 魚 市 場',rust,beige))
  for(let k=0;k<6;k++)chochin(g,2.146-k*.842,2.473,.868,.322,k%2?'魚':'浜焼',k%2,.217)
  for(let s of [-1,1]){
    const u=s*2.094
    cyl(g,.069,2.919,u,1.458,1.344,cedar,8)
    for(let i=0;i<3;i++)box(g,.064,.364,.45,u+s*.213,.998,.172-i*.55,tin)
  }
  box(g,1.919,.297,.957,-.907,1.132,.847,tin)
  box(g,1.871,.064,.874,-.907,1.276,.851,ink)
  for(let i=0;i<59;i++){
    const u=-1.759+(i%13)*.135,v=.517+Math.floor(i/13)*.147
    box(g,.12,.071,.111,u,1.307,v,i%4?'#434142':warm)
  }
  for(const s of [-1,1])box(g,.033,.079,.978,-.907+s*.923,1.332,.855,ink)
  for(let j=0;j<21;j++)box(g,1.926,.011,.016,-.907,1.369,.395+j*.046,steel)
  for(let j=0;j<7;j++){
    const s=group(g,-1.704+j*.269,1.415,.891)
    rod(s,[0,.011,-.347],[0,.011,.536],.009,pine,6)
    mesh(s,new T.CylinderGeometry(.065,.091,.348,10),0,.048,-.034,j%2?'#cd753d':'#da9059').rotation.x=HALF
    for(let k=0;k<4;k++)cyl(s,.094-k*.006,.024,0,.05,.081-k*.079,rust,10).rotation.x=HALF
    for(let k=-2;k<=2;k++)rod(s,[k*.016,.05,.13],[k*.026,.011,.267+r()*.086],.014,'#dc8146',5)
  }
  for(const u of [-1.53,-1.036,-.451])steam(ctx,g,u,1.516,.868,.574)
  for(let i=0;i<3;i++){
    const q=group(g,.459+.462*i,.975,.881)
    mesh(q,new T.CylinderGeometry(.169,.071,.134,14),0,.077,0,i===1?rust:ink)
    cyl(q,.171,.021,0,.137,0,brass,14)
    cyl(q,.161,.022,0,.149,0,white,14)
    for(let j=0;j<10;j++){
      // Place eight slices around the rim and a pair on the rice at the
      // centre. The radial cut leaves room for the stripes on each slice.
      const a=j*Math.PI/4+.21*i,rim=j<8
      const u=rim?.106*Math.sin(a):(j===8?-.025:.025)
      const v=rim?.106*Math.cos(a):0
      const slice=group(q,u,.172+.003*r(),v)
      slice.rotation.y=rim?a:0
      box(slice,.047,.03,rim?.088:.069,0,0,0,j%3===0?'#c54237':'#ef935c')
      for(const k of [-1,1])box(slice,.046,.005,.005,0,.017,k*.017,beige).rotation.y=.28
    }
  }
  for(const side of [-1,1]){
    const inside=group(g,2.47*side,0,.038);inside.rotation.y=side*HALF
    for(let j=0;j<3;j++)board(inside,.621,.961,(j-1)*.837,1.661,.027,travelPrint(j),0,.242,false,cacao)
    board(inside,2.412,.387,0,2.513,.041,badge('浜 焼 き　・　海 鮮 丼','',navy,beige,{ratio:6.25,mincho:true}),0,.47)
    box(inside,2.553,.058,.133,0,.861,.034,cacao)
  }
  for(const u of [-.91,1.158]){
    box(g,.428,.073,.113,u,.928,1.491,cacao)
    board(g,.511,.296,u,.963,1.548,labels[u<0?6:7],0,.381,false,ink,.022)
  }
  for(const u of [-1.346,1.312]){
    const [a,b]=n.at(x+u,z+.868)
    ctx.lamp(a,2.025,b,'#ffb851',1.439,3.94,1.116)
  }
}
function structure(ctx,p,n){
  box(p,W,.127,D,0,Y-.071,-D/2,'#676f75')
  n.floor(0,-D/2,W,D,Y,'stone')
  for(let j=0;j<21;j++){
    const d=D/21
    for(let i=0;i<5;i++){
      const v=(j+.5)*d
      ctx.stone(box(p,W/5-.016,.042,d-.018,(i-2)*W/5,Y-.021,-v,j%2?'#998f7f':'#8f9089'))
    }
  }
  for(const x of [-2.591,2.73]){
    box(p,.163,.012,D,x,Y+.003,-D*.5,navy)
    for(let j=0;j<86;j++)box(p,.163,.014,.039,x,Y+.008,-.114-j*.122,tin)
  }
  const pale='#a1b3b0'
  for(const s of [-1,1]){
    const x=s*(W/2-.096)
    box(p,.204,3.091,D-.016,x,1.51,-D/2,pale)
    box(p,.241,1.07,D-.025,x,.546,-D/2,marine)
    n.block(x,-D/2,.22,D,-.324,3.16)
    for(let j=0;j<71;j++)box(p,.28,2.017,.041,x,2.027,-.077-j*.149,'#676f75')
    for(const h of [1.29,1.531,2.87])box(p,.29,.049,D-.039,x,h,-D*.5,navy)
    const rear=group(p,s*5.206,0,-D)
    box(rear,5.994,3.854,.192,0,1.907,0,pale)
    box(rear,6.036,.897,.229,0,.442,0,marine)
    n.block(s*5.206,-D,6.047,.247,-.26,4.036)
    for(let k=-2;k<=2;k++){
      box(rear,1.09,.989,.251,k*1.144,2.32,0,navy)
      box(rear,.99,.87,.296,k*1.144,2.32,0,k%2?mint:'#809397')
      for(let i=-1;i<=1;i++)box(rear,.031,.859,.309,k*1.147+i*.262,2.32,0,tin)
    }
    for(const k of [-1,1]){
      const u=-1.916*s+.305*k
      box(rear,.086,.063,.521,u,.841,-.303,steel)
      beam(rear,[u,.511,-.077],[u,.83,-.466],.043,.049,tin)
    }
    ac(rear,-1.916*s,1.32,-.333,1.187).rotation.y=pi
    n.block(s*3.29,-D-.329,1.196,.488,-.18,1.793)
    box(p,.183,.164,D+.052,x,3.755,-D/2,navy)
    for(let j=0;j<5;j++){
      const v=-j*D/4
      box(p,.298,4.282,.215,x,2.118,v,navy)
      box(p,.329,.672,.32,x,.311,v,cement)
      n.block(x,v,.338,.337,-.16,4.228)
    }
    for(const v of [-D,0]){
      box(p,.222,3.997,.244,2.227*s,1.998,v,marine)
      box(p,.349,.291,.348,2.227*s,.131,v,cement)
      n.block(2.227*s,v,.354,.389,-.283,4.871)
    }
    for(let j=0;j<6;j++){
      const v=1.193-j*2.564
      beam(p,[0,5.514,v],[8.947*s,3.819,v],.132,.179,marine)
      beam(p,[5.32*s,4.541,v],[8.172*s,3.111,v],.127,.133,navy)
      beam(p,[6.69*s,3.488,v],[8.031*s,3.985,v],.077,.076,tin)
    }
    const roof=group(p,s*4.476,4.781,-D*.5+.063)
    roof.rotation.z=-s*.188
    box(roof,9.179,.088,14.694,0,0,0,'#496466')
    for(let j=-20;j<=20;j++)box(roof,.067,.072,14.697,j*.228,.066,0,'#59787a')
    for(let j=-3;j<=3;j++)box(roof,9.162,.088,.084,0,-.076,j*2.409,'#314e54')
    for(const j of [-1,1])box(roof,9.171,.217,.214,0,0,j*7.339,navy)
    for(const v of [-.032,-D])beam(p,[8.319*s,2.793,v],[8.943*s,3.979,v+1.743],.154,.164,navy)
  }
  box(p,.356,.279,14.796,0,5.666,-D*.5+.063,navy)
  for(const a of [1.927,-D-1.912]){
    box(p,17.041,.278,.174,0,3.79,a,marine)
    const face=group(p,0,3.941,a);if(a<0)face.rotation.y=pi
    for(let i=-36;i<=36;i++){
      const h=1.532-.181*Math.abs(i*.224)
      box(face,.217,h+.078,.094,i*.224,h/2-.029,0,i%2?'#8faaa6':'#9fb4ad')
    }
    for(const s of [-1,1])beam(face,[0,1.49,.083],[s*8.177,.003,.083],.138,.136,navy)
    board(face,6.853,1.286,0,.309,.173,fishArt('水 ノ 宮 魚 市 場','M I Z U N O M I Y A    •    F I S H    M A R K E T',marine,5.357),0,.552,true,navy,.17)
    for(const x of [-2.84,-1.42,0,1.42,2.84]){
      rod(face,[x,.918,.153],[x,1.152,.644],.033,navy,6)
      box(face,.457,.091,.192,x,1.129,.667,ink)
      box(face,.408,.046,.154,x,1.059,.667,tube)
    }
  }
  n.cover(0,-D/2,W+.84,D+2.833,4.798,-.27,'arcade')
  n.cover(0,.84,W,2.161,3.688,-.313,'eave')
}

function marketLights(ctx,p,n){
  const art1=fishArt('浜 の 台 所','HAMAYAKI   ・   DONBURI',rust,4.82)
  const art2=fishArt('鮮 魚 川 村','F R E S H   ・   F I S H',teal,4.82)
  for(const s of [-1,1]){
    const u=5.167*s
    for(const f of [-1,1]){
      // Tie the fascia, suspended lanterns and net floats back to the trusses.
      box(p,.462,.123,.39,u+f*2.703,3.532,.117,navy)
      box(p,.073,.113,.507,u+f*2.518,3.804,1.719,navy)
      rod(p,[u+f*1.57,3.771,1.344],[u+f*1.57,3.803,1.527],.021,tin,7)
    }
    box(p,5.126,.079,.064,u,3.837,1.526,navy)
    board(p,5.495,.984,u,3.273,.273,s<0?art1:art2,0,.557,true,navy)
    const cloth=clothArt(s<0?'海鮮丼・浜焼き':'鮮魚・貝・かに',s<0?'漁 師 の 食 堂':'本 日 水 揚 げ',s<0?rust:marine,beige,false)
    noren(p,u,2.711,.229,5.529,.575,8,cloth)
    for(let j=-3;j<=3;j++)chochin(p,u+j*.764,3.102,1.526,.389,j%2?'魚':'水ノ宮',j%2===0,.451)
    const flag=group(p,s*7.671,0,1.277);flag.rotation.y=.579*s
    cyl(flag,.023,3.107,0,1.553,0,white,8)
    cyl(flag,.294,.164,0,.083,0,navy,8)
    const face=badge(s>0?'本日大漁':'浜の食堂','',s<0?marine:red,beige,{ratio:.304,vertical:true,mincho:true})
    noren(flag,-.297*s,2.991,0,.637,2.088,1,face,false)
    n.rail(s*7.671,1.277,s*7.671,1.277,.216,-.176,3.158)
    floats(p,u-1.678,3.771,1.344,3.379)
    for(const v of [-.337,-4.167,-8.016]){
      const x=s*4.141
      for(const h of [-1.16,1.16]){
        const top=5.628-.19*Math.abs(x+h)
        rod(p,[x+h,3.461,v],[x+h,top,v],.014,ink,6)
      }
      box(p,2.613,.137,.227,x,3.442,v,steel)
      for(const k of [-1,1])box(p,2.527,.067,.064,x,3.341,v+k*.057,tube)
      const [a,b]=n.at(x,v)
      ctx.lamp(a,3.139,b,s>0?'#d4f2ff':'#fff0cc',1.791,5.335,1.218)
    }
    for(const u of [3.569,6.571]){
      const [a,b]=n.at(s*u,1.632)
      ctx.lamp(a,2.667,b,s>0?'#ffd68b':'#ffb44d',1.286,5.061,1.34)
    }
  }
  for(const v of [-.41,-4.095,-7.704,-10.536]){
    box(p,W-.155,.088,.083,0,3.766,v,navy)
    for(let j=-4;j<=4;j++){
      const u=j*.539
      chochin(p,u,3.271,v,.296,j%2===0?'魚':'市場',j%2,.279)
    }
    const [a,b]=n.at(0,v)
    ctx.lamp(a,2.906,b,'#ffd28d',1.783,5.694,1.416)
  }
  for(const [u,v] of [[.04,2.32],[-2.919,-11.802],[2.86,-11.812]]){
    const [a,b]=n.at(u,v)
    ctx.lamp(a,3.747,b,'#ffebaf',1.982,6.115,1.227)
  }
  for(const [u,v] of [[6.043,-3.684],[6.041,-7.167],[-5.614,-8.82],[-5.849,-2.737]])for(let i=0;i<3;i++){
    const d=u+(i-1)*.915
    const count=1+Math.floor(3*r())
    for(let j=0;j<count;j++)basket(p,d,Y+.313*j,v,[marine,teal,yellow][j]).rotation.y=(r()-.5)*.19
    n.block(d,v,.826,.539,-.14,.351*count)
  }
}
export function fishMarket(ctx){
  const root=group(ctx.root,...FISH.slice(0,3));root.rotation.y=pi
  root.name='水ノ宮魚市場'
  const n=ctx.nav.local(FISH,root.name)
  const p=group(root),products=group(root)
  structure(ctx,p,n)
  kiosk(ctx,products,n)
  counter(products,n,5.216,-1.027,5.321,marine,[4,1,0,5])
  counter(products,n,-5.124,-1.027,5.258,red,[2,4,5,1])
  counter(products,n,3.451,-5.576,4.226,marine,[3,2,1],-1)
  counter(products,n,5.485,-8.743,4.456,teal,[0,5,4],2)
  marketLights(ctx,p,n)
  freeze(p);freeze(products)
  ctx.dry(products)
  ctx.range(products,FISH[0],FISH[2]+4.688,44)
}

