import * as T from 'three'
import {box,mesh,cyl,cable,paint,panel,group,freeze,HALF,random,metal} from '../kit.js'
import {board,badge,poly,rectangle,practical,travelPrint} from '../world/graphics.js'
import {wood,ink,brass,beam,oldGold} from '../world/joinery.js'
import {lattice,chochin,noren,clothArt,utilities,levelTwo,gable,awning,pot} from '../world/shopkit.js'
import {axes} from '../world/plan.js'

const dark='#422e24',trim='#58392a',black='#2b2926',plum='#913827',snow='#fbefd3'
const timber=wood('#764529',true),cedar=wood('#744b2d'),amber=wood('#a26b38'),blond=wood('#daa266')
const slab='#92897c'
const lantern=practical('#ffce92',1.97)
const walls=['#ae8d69','#d79d61','#cbbe9f','#976e55','#ada283','#b66343','#6e6455']
const finish=['#523f37','#402e2b','#7d4b32','#524037','#463831','#502f21']
export const places=[
  // name, description, short, palette, x and z at the front, quarter turns,
  // dimensions, floors and trade. All doors face the street centre line.
  ['みどり青果','毎朝 市場より直送','八百屋','#36624a',-53.291,3.66,0,6.982,6.44,2,'produce'],
  ['理容 さとう','BARBER SATO','理容','#264764',-61.843,.764,1,6.04,6.618,2,'barber'],
  ['鳥  福','炭火やきとり','焼鳥','#993921',-61.971,-5.645,1,5.328,6.48,1,'grill'],
  ['木曽屋','手打ちうどん','うどん','#392f2b',-61.869,-11.968,1,5.432,6.79,2,'udon'],
  ['四季の味','小料理 たにぐち','小料理','#21443f',-56.71,-6.073,-1,4.862,6.761,2,'bistro'],
  ['古書 夕凪堂','BOOKS  •  YUNAGI','古本','#724736',-56.703,-11.879,-1,5.271,6.41,2,'books'],
  ['中村米穀店','おいしい お米を食卓に','お米','#244741',-45.633,-13.331,2,7.354,7.377,2,'rice'],
  ['山口畳店','畳 ・ 襖 ・ 障子','畳','#53704d',-37.306,-13.184,2,7.016,7.289,1,'closed']
]
const fruitArt=[
  ['りんご','150','#ba362c'],['みかん','100','#ec8c28'],['トマト','98','#cf4127'],
  ['青森産','180','#96ac44'],['ピーマン','80','#698643'],['和梨','198','#c4a146']
]
const seeds=['#314249','#734739','#c6ab78','#65755d','#b2583f','#714438','#596865','#849096']
const globe=new T.IcosahedronGeometry(1,1)
function basket(g,x,y,z,i){
  const p=group(g,x,y,z)
  p.rotation.x=.161
  const r=random(120+i)
  box(p,.703,.091,.543,0,-.026,0,cedar)
  box(p,.724,.147,.556,0,.088,0,i%2?'#83552f':'#a06332')
  for(const s of [-1,1]){
    box(p,.761,.087,.039,0,.18,.282*s,blond)
    box(p,.041,.187,.561,.364*s,.089,0,blond)
  }
  const [name,price,col]=fruitArt[i%6]
  for(let j=0;j<4;j++)for(let k=0;k<5;k++){
    const X=(k-2)*.134+(r()-.5)*.004,Z=(j-1.5)*.131+(r()-.5)*.004
    const radius=.061+r()*.024,center=.16+radius,top=center+radius
    const m=mesh(p,globe,X,center,Z,col)
    m.scale.set(.061+r()*.004,radius,.064)
    box(p,.009,.017,.007,X,top+.002,Z,'#544232')
    if(r()<.64)box(p,.049,.012,.018,X+.013,top+.004,Z,'#698638').rotation.z=.623
  }
  board(p,.306,.161,0,.191,.308,badge(name,price+' 円','#fff8ba','#b42f26',{ratio:1.941,rim:false}),0,.246,false,trim,.019)
}
function produce(p,n,w){
  for(let i=0;i<3;i++){
    const x=-w/2+.85+i*.811
    box(p,.735,.466,1.344,x,.232,.902,cedar)
    box(p,.731,.284,.587,x,.604,.648,blond)
    basket(p,x,.48,1.313,i)
    basket(p,x,.761,.669,i+3)
  }
  n.block(-w/2+1.662,.914,2.401,1.451)
  for(let j=0;j<4;j++){
    const x=w*.5-.742
    box(p,.854,.243,.649,x,.121+j*.243,.761,['#954722','#b65428','#497359','#365d46'][j])
    for(let i=0;i<4;i++)box(p,.151,.049,.022,x+(i-1.5)*.18,.144+j*.243,1.091,black)
  }
  n.block(w*.5-.742,.74,.861,.674)
  const banner=group(p,w*.5-.149,0,1.411);banner.rotation.y=-.38
  cyl(banner,.024,2.69,0,1.339,0,'#e8e7d8',8)
  cyl(banner,.157,.141,0,.07,0,'#aaafa8',8)
  board(banner,.54,1.81,-.274,1.631,0,badge('旬のくだもの','','#d85b25','#fff2c8',{vertical:true,mincho:true}),0,.173,true,'#e2b791',.012)
  n.block(w*.5-.149,1.411,.232,.279)
}
function books(p,n,w){
  const r=random(6754)
  const x=w*.254
  const g=group(p,x,0,.547)
  box(g,1.974,.106,.477,0,.052,.049,dark)
  box(g,1.959,1.369,.117,0,.758,-.079,dark)
  for(let i=0;i<5;i++)box(g,2.02,.039,.479,0,.117+.326*i,.067,amber)
  for(let j=0;j<4;j++){
    for(let i=0;i<26;i++){
      const w=.032+r()*.036,h=.179+r()*.1
      const x=-.881+i*.069
      box(g,w,h,.264,x,.1365+j*.326+h*.5,.142,seeds[Math.floor(r()*8)])
      if(i%5!==0)box(g,w*.819,.023,.007,x,.189+j*.326,.276,'#faf1cc')
    }
  }
  for(const s of [-1,1]){
    box(g,.051,1.489,.463,s*.979,.744,.041,timber)
    box(g,.363,.528,.048,.264*s,1.696,.079,trim)
    panel(g,.34,.509,.264*s,1.698,.106,travelPrint(s<0?3:2),0,0,.19)
  }
  n.block(x,.605,2.022,.511)
  board(g,.486,.227,.612,.621,.315,badge('一冊 百円','','#efe5c0','#8e3223',{mincho:true,ratio:2.243}),0,.227,false,dark,.033)
}
function barber(ctx,p,site,w){
  const x=-w*.415

  const post=group(p,x,0,.84)
  cyl(post,.131,1.13,0,.689,0,'#939691',12)
  cyl(post,.221,.166,0,.144,0,black,14)
  for(const h of [1.198,2.317])cyl(post,.214,.14,0,h,0,metal('#bfc4c5'),14)
  cyl(post,.19,.11,0,2.42,0,lantern,16)
  const t=paint(256,512,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#fef3de')
    for(let j=-3;j<6;j++){
      for(const [off,col] of [[0,'#af3f2f'],[64,'#205899']])poly(c,[[0,j*128+off],[256,j*128-128+off],[256,j*128-96+off],[0,j*128+32+off]],col)
    }
  })
  const pos=axes(site).at(x,.84)
  const m=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.92})
  m.userData.practical=true
  const roll=cyl(ctx.root,.171,1.04,pos[0],1.763,pos[1],m,22)
  ctx.update.push(t=>{roll.rotation.y=t*1.04})
  ctx.nav.rail(...pos,...pos,.219,-.233,2.59,'理容店')
}


function kegs(p,n,w){
  const g=group(p,-w*.321,0,.736)
  for(let i=0;i<3;i++){
    const x=i<2?(i-.5)*.579:0,y=i<2?.374:.894
    const c=group(g,x,y,0)
    cyl(c,.274,.521,0,0,0,'#ccb282',16)
    for(let j=-2;j<=2;j++)cyl(c,.288,.023,0,j*.107,0,j%2===0?trim:'#9a7343',16)
    box(c,.351,.315,.085,0,.02,.247,trim,.009)
    panel(c,.346,.31,0,.02,.292,badge(['松','鶴','福'][i],'','#eee2ba',i===1?plum:ink,{ratio:1.196,mincho:true}),0,0,.215)
  }
  box(g,1.19,.115,.701,0,.0565,0,trim)
  n.block(-w*.321,.736,1.197,.706)
}
function storefront(ctx,site,p,n,w,d,h,i,sign,sub,small,bg,type){
  const a=w/2,lit=[1,3,1,2,1,4,0,0][i]
  const wood=finish[i%finish.length]
  const shutter=type==='closed',bb=type==='barber',veg=type==='produce'
  box(p,w,h,d,0,h/2,-d/2,walls[i%7])
  box(p,w+.079,.261,d+.089,0,.124,-d/2,slab)
  box(p,w-.076,2.518,.136,0,1.403,.0575,wood)
  for(let j=0;j<Math.ceil(w/.165);j++){
    box(p,.049,.771,.048,-a+.097+j*.161,.557,.15,trim)
  }
  if(shutter){
    box(p,w-.415,2.495,.126,0,1.302,.065,trim)
    for(let i=0;i<36;i++)box(p,w-.477,.067,.082,0,.084+i*.069,.162,i%3===0?'#848784':'#919690')
    board(p,2.476,.673,0,1.523,.212,badge('本日休業','C L O S E D','#dbd8c3','#5c4933',{mincho:true,ratio:3.78}),0,.132,false,ink,.023)
  }else{
    const doorX=i%2?-a*.364:a*.364
    const edges=[[-a+.21,doorX-.764],[doorX+.764,a-.21]]
    for(const [u,v] of edges){
      const width=v-u,count=Math.ceil(width/1.819)
      for(let j=0;j<count;j++)lattice(p,width/count-.116,1.51,u+width/count*(j+.5),1.493,.148,lit,(i+1)%3)
      box(p,width+.028,.087,.338,(u+v)*.5,.701,.18,trim)
    }
    box(p,1.657,.12,.639,doorX,.059,.337,slab)
    box(p,1.518,2.349,.091,doorX,1.261,.135,timber)
    lattice(p,1.271,1.639,doorX,1.49,.205,i%2===0?1:2,bb?0:1)
    box(p,.047,.396,.066,doorX-.514,1.139,.33,brass)
    for(const y of [.982,1.296])box(p,.038,.036,.112,doorX-.514,y,.269,brass)
    box(p,.207,.452,.109,doorX+.29,1.514,.273,dark)
    board(p,.211,.463,doorX+.29,1.514,.336,badge(i===6?'配達中':'準備中','',i%2?'#f0ddba':'#a9472b',i%2?dark:snow,{vertical:true,mincho:true,ratio:.487}),0,.178,false,dark,.021)
    if(!bb&&!veg&&type!=='rice'){
      noren(p,doorX,2.491,.535,1.997,.588,4,clothArt(small,'',bg,snow,false))
      for(const s of [-1,1])box(p,.051,.078,.402,doorX+1.041*s,2.55,.356,trim)
    }
    if(i===6){
      for(let j=-1;j<=1;j++){
        const x=-a*.488+j*.536
        box(p,.445,.656,.094,x,1.788,.252,trim)
        panel(p,.423,.635,x,1.788,.302,travelPrint(1+(j+1)%3),0,0,.146)
      }
    }
  }
  for(const u of [-a+.094,a-.094]){
    box(p,.186,h+.064,.208,u,h/2,.138,timber)
    box(p,.213,.368,.249,u,.184,.163,slab)
    cyl(p,.043,2.742,u,1.364,.353,'#656357',7)
    for(let j=0;j<3;j++)cyl(p,.052,.031,u,.321+j*.904,.353,'#8c8b81',7)
    n.block(u,.211,.211,.352)
  }
  for(const y of [2.436,2.616,h-.079])box(p,w+.241,.143,.202,0,y,.143,cedar)
  if(veg||bb){
    const width=w+.091,drive=group(p,0,2.856,.627)
    const count=Math.round(w/.431)
    for(let j=0;j<count;j++){
      const tone=j%2?bb?'#295574':'#438456':'#e5d7a4'
      const x=width*((j+.5)/count-.5)
      box(drive,width/count,.044,1.431,x,0,0,tone).rotation.x=.371
      box(drive,width/count,.219,.061,x,-.391,.665,tone)
    }
    box(drive,width+.081,.089,.083,0,-.252,.684,ink)
  }else awning(p,w+.211,1.158,0,2.949,.514,{pitch:.316,color:['#434346','#374648','#515247'][i%3]})
  for(const u of [-a*.766,a*.766])beam(p,[u,2.371,.131],[u,2.749,1.051],.075,.072,trim)
  const area=Math.min(3.443,w*.674)
  const t=badge(sign,sub,bg,snow,{ratio:4.314,mincho:!bb})
  for(const s of [-1,1])box(p,.077,.087,1.113,s*area*.362,3.382,.539,dark)
  board(p,area,area*.238,0,3.172,1.132,t,0,bb?.696:shutter?.191:.542,false,bb?'#c4c0ac':dark,.134)
  if(type==='rice'||i%2===1){
    const X=a-.11
    for(const h of [2.533,4.096])box(p,.09,.09,.879,X,h,.531,dark)
    board(p,.471,1.653,X,3.361,.932,badge(small,'',i%2?'#fce3ab':bg,i%2?bg:snow,{vertical:true,mincho:true}),HALF,.843,true,dark)
  }
  if(!veg&&!bb&&!shutter){
    // Suspension rail sits below the sloped eave. The large lantern has a
    // separate bay, clear of both its neighbours and the entrance curtain.
    for(const s of [-1,1])box(p,.055,.067,.752,s*(a-.393),2.649,.516,trim)
    box(p,w-.557,.068,.132,0,2.644,.853,trim)
  }
  // End each cord at the rail, keeping the lower cap above passing heads.
  const hang=(x,y,z,d,word,pale)=>chochin(p,x,y,z,d,word,pale,2.644-y-.753*d)
  if(type==='grill'||type==='bistro'||type==='udon'){
    const side=i%2?1:-1
    for(let j=0;j<6;j++){
      const x=(j-2.5)*w*.134-side*.164
      hang(x,2.203,.861,.304,j%3===0?small:'',j%3===1)
    }
    hang(side*(a-.436),2.277,.852,.406,small,i===4)
    if(type==='bistro')kegs(p,n,w)
    else{
      const x=side*(a-.858)
      board(p,.662,.936,x,.775,.643,badge(small,'本日のお品書','#ede0c3',dark,{ratio:.73,mincho:true}),0,.232,false,dark,.072).rotation.x=-.13
      for(const j of [-1,1]){
        const u=x+j*.266
        beam(p,[u,0,.711],[u,.529,.639],.052,.055,cedar)
        beam(p,[u,0,.41],[u,.494,.628],.053,.052,cedar)
      }
      n.block(x,.574,.754,.356)
    }
  }else if(!shutter&&!veg&&!bb){
    hang(a-.48,2.277,.855,.417,small,true)
  }
  if(veg)produce(p,n,w)
  if(bb)barber(ctx,p,site,w)
  if(type==='books')books(p,n,w)
  const edge=bb?1:shutter?-1:i%2===0?-1:1
  if(!veg&&!bb&&!shutter&&type!=='books')pot(p,-edge*(a-.301),0,.548,.689,i)
  if(veg||!shutter){
    for(const k of [-1,1]){
      const [x,z]=n.at(k*w*.277,.928)
      ctx.lamp(x,1.958,z,bb?'#c8e5f5':i%2?'#ffbc70':'#ffd78e',bb?1.473:1.71,4.197,1.186)
    }
  }
}
function machiya(ctx,info,i){
  const [sign,sub,small,bg,x,z,q,w,d,floors,type]=info
  const site=[x,0,z,q],p=group(ctx.root,x,0,z),h=3.443+(i%3)*.103
  p.name='緑町小路 ・ '+sign
  p.rotation.y=q*HALF
  const n=ctx.nav.local(site,'町家')
  n.block(0,-d/2+.119,w,d+.335,-.38,h+(floors>1?2.456:0))
  n.block(-w*.236,-d-.219,1.017,.477)
  n.cover(0,.643,w+.11,1.294,h-.46,-.15,'eave')
  const util=group(p,0,0,-d/2)
  utilities(util,w,d,h+(floors>1?2.63:0),i,n)
  // A front sign, balcony, shutter or different awning changes the rhythm
  // at walking height, not just the hue on a repeated rectangular block.
  if(floors>1)levelTwo(util,w,d,h,{wall:walls[(i+2)%7],variant:i%5,balcony:i%2===1})
  else gable(util,w,d,0,h,0,{rise:1.337,fill:walls[i%7],color:i%2===0?'#4d5551':'#775448'})
  storefront(ctx,site,p,n,w,d,h,i,sign,sub,small,bg,type)
  freeze(p)
  ctx.range(p,x,z,85)
}


function gateway(ctx,p,x,z,main){
  const n=ctx.nav
  const root=group(p,x,0,z)
  root.rotation.y=main?0:Math.PI
  for(const s of [-1,1]){
    const off=s*2.192
    box(root,.237,4.411,.229,off,2.182,0,timber)
    box(root,.366,.742,.356,off,.351,0,black)
    box(root,.392,.145,.369,off,.079,0,slab)
    for(const y of [.694,2.918,3.174,3.447])box(root,.263,.107,.249,off,y,0,oldGold)
    for(const sign of [-1,1])beam(root,[off,2.579,0],[off-sign*.526,3.245,0],.117,.106,amber)
    chochin(root,s*1.627,2.593,.057,.477,'緑町',s>0,.284)
    n.block(x+off,z,.364,.377,-.26,4.81,'緑町の門')
    ctx.lamp(x+off,2.453,z,'#ffa254',1.829,4.947,1.325)
  }
  for(const h of [3.227,4.209])box(root,5.338,.149,.164,0,h,0,dark)
  board(root,4.024,.796,0,3.721,.031,badge('緑 町 小 路','M I D O R I   •   K O M I C H I','#175048','#ffd795',{ratio:5,mincho:true}),0,.917,true,oldGold)
  for(const s of [-1,1])awning(root,5.617,.741,0,4.371,s*.356,{pitch:.408,full:false,gutter:false}).rotation.y=s<0?Math.PI:0
}
function arcade(ctx){
  const x=-59.275,p=group(ctx.root)
  p.name='緑町小路'
  gateway(ctx,p,x,4.049,true)
  gateway(ctx,p,x,-14.383,false)
  ctx.land.rect(-62.5,-53.61,-15.57,5.996,'paver')
  const r=random(1546)
  const shades=['#a69883','#9b8d7b','#968779','#a29780','#988975','#807562']
  // Exposed setts in the alley take the same rain and wet mirror as the road.
  for(let j=0;j<32;j++){
    const z=4.852-j*.617
    for(let i=-2;i<=2;i++)ctx.stone(box(p,.726,.064,.605,x+.742*i,.027,z,shades[Math.floor(r()*shades.length)]))
    if(j%2===0)for(const s of [-1,1]){
      const g=group(p,x+1.843*s,.035,z)
      box(g,.093,.04,.617,0,0,0,'#55524e')
      for(let k=-4;k<=4;k++)box(g,.092,.031,.018,0,.023,k*.069,ink)
    }
  }
  ctx.nav.floor(x,-4.734,3.753,19.692,.061,'stone')
  for(let i=0;i<4;i++){
    const z=.731-i*4.068-(i===1?.519:0)
    const a=group(p,x,0,z);a.rotation.y=r()*.247-.17
    const wire=cable(a,[[-2.803,4.177,0],[-1.273,3.862,0],[0,3.739,0],[1.397,3.849,0],[2.683,4.09,0]],.019,ink,28)
    if(i===1||i===2)cyl(a,.042,.926,-2.803,3.791,0,ink,8)
    for(let j=-3;j<=3;j++){
      const pt=wire.geometry.parameters.path.getPointAt((14+j*3)/28)
      const y=3.443+j*j*.014
      chochin(a,pt.x,y,0,.261,'',i%2===j%2,pt.y-y-.261*.753)
    }
    ctx.lamp(x,3.112,z,'#ff9449',1.727,5.518,1.314)
  }
  freeze(p);ctx.range(p,x,-5,73)
}
export function market(ctx){
  places.forEach((info,i)=>machiya(ctx,info,i))
  arcade(ctx)
}

