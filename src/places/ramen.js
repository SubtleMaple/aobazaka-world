import * as T from 'three'
import {box,cyl,rod,cable,mesh,panel,paint,glow,group,freeze,random,metal,HALF,M} from '../kit.js'
import {badge,board,text,circle,rectangle,line,practical,serif,travelPrint} from '../world/graphics.js'
import {wood,ink,brass,oldGold,beam} from '../world/joinery.js'
import {chochin,clothArt,noren,awning,utilities,levelTwo,pot} from '../world/shopkit.js'
import {steam} from '../world/effects.js'
import {slider} from '../player/doors.js'
import {wetGlass} from '../render/weather.js'

export const RAMEN=[-45.28,0,3.88,0]
const W=7.719,D=8.164,doorX=.924
const floorY=.127,H=3.252
const cedar=wood('#875433'),timber=wood('#824720',true),honey=wood('#d19a57')
const dark='#442c23',red='#a22c1f',bowlRed='#b03b26',tile='#dcd5b8'
const green='#3a6a55',ceramic='#eaddc6',cream='#f1e5cf'
const black='#2c2828',coal='#373034',steel=metal('#b4b8b7',.43,.607)
const lamps=practical('#ffcb82',2.17)
const noodle=['醤油らぁ麺','味噌らぁ麺','塩そば','味玉そば','焼豚らぁ麺','餃子','半炒飯','おつまみ','瓶ビール','冷たいお茶']
const yen=['八百','八五〇','七五〇','九〇〇','一一〇〇','三五〇','四百','三百','五百','二百']
const sphere=new T.SphereGeometry(1,10,7)
const round=(p,x,y,z,a,b,c,m)=>{
  const o=mesh(p,sphere,x,y,z,m);o.scale.set(a,b,c);return o
}
const shape=new T.LatheGeometry([
  new T.Vector2(.035,.001),new T.Vector2(.049,.001),new T.Vector2(.052,.014),
  new T.Vector2(.073,.029),new T.Vector2(.096,.052),new T.Vector2(.118,.086),
  new T.Vector2(.124,.096),new T.Vector2(.123,.104),new T.Vector2(.116,.105),
  new T.Vector2(.111,.092),new T.Vector2(.098,.074),new T.Vector2(.063,.032),new T.Vector2(.002,.029)
],24)
const garnish=random(743)
function bowl(p,x,y,z,full=false,variant=0){
  const g=group(p,x,y,z)
  mesh(g,shape,0,0,0,variant===1?'#334450':ceramic)
  for(const [y,r] of [[.084,.118],[.092,.123]]){
    mesh(g,new T.TorusGeometry(r,.0026,4,22),0,y,0,variant===1?golden:variant===2?'#244981':red).rotation.x=HALF
  }
  if(!full)return g
  cyl(g,.105,.012,0,.081,0,variant===1?'#d8a464':'#93532a',26)
  for(let j=0;j<11;j++){
    const pts=[]
    for(let k=0;k<6;k++){
      const a=1.217*k+j*.36,r=.023+.054*garnish()
      pts.push([Math.sin(a)*r,.085+.007*garnish(),Math.cos(a)*r])
    }
    cable(g,pts,.0031,'#efc46c',8)
  }
  for(const i of [-1,1]){
    const x=.052*i
    cyl(g,.036,.012,x,.091,-.024,'#c27856',14)
    cyl(g,.029,.011,x,.099,-.024,'#e9af81',14)
    cyl(g,.022,.009,x,.106,-.024,'#a75e3b',13)
    const o=box(g,.053,.088,.002,i*.04,.124,-.066,'#1f372c')
    o.rotation.set(-.333,i*.46,i*.268)
  }
  const egg=group(g,.037,.098,.046);egg.rotation.set(.142,-.383,-.171)
  round(egg,0,0,0,.021,.014,.026,'#fff3ca')
  round(egg,0,.011,0,.014,.006,.014,'#e49329')
  for(let j=0;j<14;j++){
    const a=2.39*j,r=garnish()*.032
    const q=box(g,.007,.007,.014,-.035+r*Math.cos(a),.089+garnish()*.003,.037+r*Math.sin(a),j%2?'#629141':'#8aad48')
    q.rotation.set(.13*Math.sin(a),a,0)
  }
  return g
}
const golden='#d7a654'
function tools(p,x,y,z,k=0){
  const g=group(p,x,y,z)
  box(g,.386,.038,.197,0,.015,0,dark)
  for(let j=0;j<3;j++){
    const x=.117*j-.122
    const h=j===1?.117:.157
    cyl(g,.043,h,x,h*.5+.034,0,[black,'#aa4820','#77331f'][j],10)
    cyl(g,.033,.036,x,h+.05,0,j===1?steel:red,10)
    cyl(g,.048,.066,x,.111,0,[cream,'#ebae66','#b13b29'][j],10)
    box(g,.013,.017,.062,x,h+.069,.022,coal)
  }
  cyl(g,.068,.203,.309,.102,.032,k%2?red:'#283331',10)
  cyl(g,.061,.013,.309,.204,.032,black,10)
  for(let i=0;i<14;i++){
    const z=.028+.039*Math.sin(i*2.399),x=.309+.033*Math.cos(i*2.399)
    rod(g,[x,.183,z],[x+.019*Math.cos(i),.308+garnish()*.041,z+.019*Math.sin(i)],.006,i%4?honey:dark,5)
  }
  return g
}
function cup(p,x,y,z,filled=true){
  cyl(p,.045,.081,x,y+.041,z,'#e7dfbc',14)
  cyl(p,.04,.005,x,y+.082,z,filled?'#76904f':'#c2b798',14)
  cyl(p,.046,.012,x,y+.059,z,'#467789',14)
}
function tray(p,x,y,z,a=0,i=0){
  const g=group(p,x,y,z);g.rotation.y=a
  box(g,.522,.028,.367,0,.015,0,dark,.013)
  bowl(g,-.067,.028,-.018,true,i)
  cup(g,.139,.028,-.069)
  box(g,.098,.021,.084,.144,.039,.058,'#f1ead7',.013)
  for(let k=0;k<3;k++)box(g,.018,.019,.041,.117+k*.027,.058,.056,k===1?'#b74f36':'#769744').rotation.y=(k-1)*.16
  for(const u of [-.107,.061])box(g,.021,.009,.057,u,.033,.142,ceramic)
  for(const v of [-1,1])rod(g,[-.168,.041,.142+.017*v],[.102,.041,.142+.017*v],.0042,'#cb9c5a',6)
}
function menu(){
  const r=random(618)
  return paint(1024,512,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#f4dfb0')
    for(let j=0;j<14700;j++)rectangle(c,w*r(),h*r(),1+r()*2,.81+r(),r()>.5?'#fffdf138':'#90411315')
    rectangle(c,24,21,976,471,'#ab3822');rectangle(c,29,27,966,459,'#f6e7c6')
    rectangle(c,37,33,951,5,'#b7492e');rectangle(c,37,473,951,5,'#b7492e')
    text(c,'麺 処   月 見 屋',500,90,71,'#352623',704,'center',serif,900)
    circle(c,109,88,35,'#b43e22');circle(c,122,79,29,'#f6e7c6')
    text(c,'お品書き',884,88,36,'#a33021',187,'center',serif)
    for(let j=0;j<5;j++){
      for(const i of [0,1]){
        const x=i*474+83,y=175+j*61,k=j+i*5
        text(c,noodle[k],x,y,40,'#392619',254,'left',serif)
        text(c,yen[k]+'円',x+397,y,37,'#923120',164,'right',serif)
        line(c,[[x,y+24],[x+402,y+24]],'#af7646',1.3)
      }
    }
  })
}
const fullMenu=menu()
const ticketArt=paint(512,832,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#ede6d7')
  rectangle(c,13,14,w-26,96,'#a73320')
  text(c,'お食事券',257,62,64,'#ffe6b1',410,'center',serif)
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
    const k=i+3*j,x=21+i*159,y=122+j*103
    rectangle(c,x,y,149,93,'#715a46')
    rectangle(c,x+3,y+4,143,78,['#fff8ce','#faecb1','#fecc8a','#b7dcbb','#f1cb76','#fce9a2'][j])
    if(k>=16)continue
    text(c,noodle[k%10],x+74,y+27,27,'#462522',138)
    text(c,[800,850,750,900,1100,350,400,300,500,200][k%10]+' 円',x+74,y+60,23,'#96361d',128)
    circle(c,x+77,y+87,4,k===14?'#d44b2b':'#74c886')
  }
  text(c,'ご注文は食券でお願いします',256,780,28,'#4e4137',443)
})
function order(p,n){
  const x=-3.234,z=-.651
  const g=group(p,x,floorY,z);g.rotation.y=HALF
  n.block(x,z,.628,.792)
  box(g,.696,.038,.523,0,.018,0,coal)
  box(g,.732,1.702,.56,0,.865,0,'#cecabc',.033)
  box(g,.621,.534,.062,0,.468,.289,'#ada99f',.016)
  box(g,.485,.096,.023,0,.624,.33,black)
  box(g,.351,.082,.094,0,.391,.334,coal,.01)
  box(g,.183,.049,.044,.179,.871,.289,black)
  box(g,.134,.052,.041,-.162,.872,.292,'#554d46')
  panel(g,.608,.692,0,1.268,.287,ticketArt,0,0,.244)
  board(g,.613,.228,0,1.85,0,badge('食 券','T I C K E T','#a63821','#ffe799'),0,.736,false,ink)
  panel(g,.469,.137,0,.193,.289,badge('千円札 利用可','','#babbad','#3c423b',{ratio:3.2}),0,0,.2)
}

function kitchen(p,n){
  const r=random(4637)
  // Stainless prep bay along the west wall, service counter down the aisle.
  const g=group(p,-3.771,floorY,-4.417);g.rotation.y=HALF
  n.block(-3.421,-4.479,.826,5.796)
  const glaze=['#ede4d3','#efdfca','#d4d0bd','#d8d8cf']
  box(g,5.926,2.763,.09,0,1.541,.047,'#9c9885')
  for(let i=0;i<34;i++)for(let j=0;j<9;j++){
    box(g,.168,.168,.027,(i-16.5)*.174,.96+j*.174,.102,glaze[Math.floor(r()*4)])
  }
  box(g,5.761,.84,.734,0,.424,.414,'#848584')
  box(g,5.781,.082,.796,0,.876,.422,steel,.019)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.945
    box(g,.911,.689,.116,x,.453,.789,steel)
    box(g,.289,.036,.079,x,.683,.874,coal)
    if(i===0||i===1){
      const h=i===1?.468:.371
      cyl(g,.248,.086,x,.943,.446,black,18)
      cyl(g,.221,h,x,h/2+.985,.446,M.steel,24)
      for(const v of [-1,1])box(g,.102,.037,.056,x+v*.247,h+.926,.446,coal,.011)
      cyl(g,.229,.032,x,.991+h,.446,steel,22)
      cyl(g,.208,.016,x,1.008+h,.446,i?'#ba7741':'#493328',20)
      for(let j=0;j<17;j++){
        const a=j*2.4,d=r()*.16
        round(g,x+Math.cos(a)*d,1.021+h,.446+Math.sin(a)*d,.01+r()*.02,.014,.017,j%3?'#ffda92':'#bd6b30')
      }
      const pan=group(g,x,1.035+h,.404);pan.rotation.x=-.681
      cyl(pan,.162,.016,0,.092,0,steel,16)
      cyl(pan,.041,.056,0,.128,0,black,9)
    }
    if(i===2){
      box(g,.694,.419,.59,x,1.127,.407,'#eee4cf',.062)
      box(g,.486,.243,.036,x-.069,1.137,.699,black,.01)
      for(const y of [1.05,1.19])cyl(g,.042,.05,x+.257,y,.703,steel,12).rotation.x=HALF
    }
    if(i===3){
      box(g,.916,.071,.426,x,.924,.49,honey,.013)
      for(let j=0;j<8;j++){
        const u=x-.346+j*.087
        cyl(g,.041,.032,u,.975,.505,j%2?'#73843f':'#dfc975',8)
      }
      const veg=group(g,x+.061,.973,.383);veg.rotation.y=.112
      for(let j=-1;j<=1;j++)rod(veg,[-.279,0,j*.032],[.151,0,j*.032],.016,j?'#628247':'#a0ac42',6)
    }
    if(i===4){
      box(g,.813,.053,.566,x,.932,.391,coal)
      box(g,.719,.014,.489,x,.964,.39,'#839699')
      cable(g,[[x-.28,.92,.158],[x-.28,1.306,.138],[x,1.341,.19],[x,1.241,.366]],.023,steel)
    }
    if(i===5){
      for(let k=-1;k<=1;k++){
        for(let a=0;a<4;a++)bowl(g,x+k*.273,.916+a*.031,.445,false,k+1)
      }
    }
  }
  box(g,2.327,.222,.99,-1.796,2.223,.512,steel)
  box(g,2.07,.437,.656,-1.796,2.549,.391,'#7a7973')
  box(g,1.96,.013,.735,-1.796,2.111,.441,coal)
  for(let i=-8;i<=8;i++)box(g,.047,.024,.661,-1.796+i*.104,2.105,.459,steel)
  for(const y of [1.624,2.04]){
    box(g,3.399,.071,.381,1.166,y,.204,steel)
    for(let i=0;i<16;i++){
      const x=1.166+(i-7.5)*.19
      const h=.197+r()*.08
      const col=[red,'#cf8123','#587246','#f1dd9b','#f0a650','#5d3c25'][Math.floor(r()*6)]
      cyl(g,.062,h,x,y+.0355+h*.5,.239,col,8)
      cyl(g,.064,.111,x,y+.127,.239,r()<.5?cream:'#e1c172',8)
      cyl(g,.046,.036,x,y+h+.052,.239,ink,8)
    }
  }
  for(let j=0;j<5;j++){
    const x=.194+j*.436
    rod(g,[x,1.734,.429],[x,2.022,.429],.012,'#c9baa6',7)
    rod(g,[x,2.022,.429],[x,2.022,.365],.012,steel,7)
    const a=mesh(g,new T.SphereGeometry(.067,10,5,0,6.28,0,HALF),x,1.761,.423,steel);a.rotation.z=Math.PI
  }
  // Back cabinet and stacked dishes.
  box(p,6.773,1.042,.58,0,floorY+.52,-7.632,cedar)
  n.block(0,-7.632,6.796,.584)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.807
    box(p,.773,.721,.066,x,.621,-7.321,stile)
    box(p,.071,.026,.034,x+.293,.77,-7.272,oldGold)
    if(j%3===0){
      for(let t=0;t<6;t++)bowl(p,x,1.167+t*.031,-7.581,false,2)
    }else{
      for(let k=-1;k<=1;k++){
        const h=.24+r()*.114,tint=[green,'#856046','#345c4a','#9b6044'][Math.floor(r()*4)]
        cyl(p,.081,h,x+k*.193,1.168+h/2,-7.554,tint,10)
        cyl(p,.038,.121,x+k*.193,1.219+h,-7.554,tint,8)
        cyl(p,.083,.137,x+k*.193,1.319,-7.554,cream,10)
        cyl(p,.037,.027,x+k*.193,1.291+h,-7.554,brass,8)
      }
    }
  }
  box(p,2.457,1.197,.132,-.37,2.124,-7.997,cedar)
  board(p,2.464,1.22,-.37,2.124,-7.898,fullMenu,0,.26,false,cedar)
  for(const x of [-2.649,2.396]){
    panel(p,.812,1.179,x,2.061,-8.038,travelPrint(x>0?1:3),0,0,.147)
  }
}
const stile=wood('#925d37',true)
function seating(p,n){
  const feet=group(p,0,floorY,0)
  // Bar top and raised ledge.
  const x=-.935,z=-4.27,len=5.376
  box(feet,.634,.848,len,x,.422,z,cedar)
  box(feet,.821,.084,len+.068,x,.887,z,honey,.023)
  box(feet,.097,.283,len,x-.356,1.038,z,cedar)
  box(feet,.294,.054,len+.036,x-.423,1.179,z,deckWood,.011)
  box(feet,.044,.116,len-.019,x+.317,.137,z,dark)
  n.block(x-.079,z,.935,len+.068)
  for(let j=0;j<42;j++)box(feet,.021,.511,.041,x+.32,.515,z+(j-20.5)*.123,stile)
  for(let j=0;j<6;j++){
    const v=-2.041-j*.814
    if(j%2===1)tools(feet,-1.337,1.206,v,j).rotation.y=HALF
    if(j===1||j===4)tray(feet,-.927,.928,v,HALF,j%3)
    else{
      cup(feet,-.977,.927,v-.123)
      if(j%2===0){
        const strip=panel(feet,.299,.21,-.931,.932,v+.134,fullMenu,0,-HALF,.14)
        strip.rotation.order='YXZ';strip.rotation.y=HALF
      }
    }
    cyl(feet,.212,.049,.017,.024,v,coal,14)
    cyl(feet,.057,.544,.017,.303,v,steel,12)
    cyl(feet,.228,.052,.017,.551,v,steel,18)
    cyl(feet,.222,.089,.017,.621,v,red,18)
    mesh(feet,new T.TorusGeometry(.173,.014,5,18),.017,.214,v,steel).rotation.x=HALF
    for(let k=0;k<3;k++){
      const a=k*Math.PI*2/3
      rod(feet,[.017,.214,v],[.017+.172*Math.cos(a),.214,v+.172*Math.sin(a)],.011,steel,6)
    }
    n.rail(.017,v,.017,v,.223,.01,.791)
  }
  for(const t of [-1.413,-3.765,-6.179]){
    const u=2.65
    box(feet,1.72,.104,.841,u,.778,t,deckWood,.02)
    n.block(u,t,1.72,.856)
    for(const s of [-1,1]){
      box(feet,.119,.74,.594,u+s*.556,.37,t,dark)
      box(feet,1.614,.424,.437,u,.211,t+s*.733,cedar)
      box(feet,1.591,.091,.443,u,.468,t+s*.733,red,.028)
      box(feet,1.609,.731,.103,u,.676,t+s*.938,cedar)
      box(feet,1.599,.439,.1,u,.795,t+s*.894,bowlRed,.023)
      n.block(u,t+s*.729,1.632,.551)
    }
    tools(feet,u+.517,.83,t+.009,0).rotation.y=-HALF
    if(t===-3.765){
      tray(feet,u-.339,.829,t+.194,.01,1)
      tray(feet,u+.02,.829,t-.194,Math.PI,2)
    }else{
      cup(feet,u-.31,.83,t+.14)
      panel(feet,.434,.216,u+.038,.836,t-.067,fullMenu,0,-HALF,.129).rotation.y=-.427
    }
    const y=2.206
    rod(feet,[u,y,t],[u,3.046,t],.013,ink,6)
    mesh(feet,new T.CylinderGeometry(.078,.278,.154,18),u,y,t,'#385c50')
    cyl(feet,.206,.034,u,y-.079,t,lamps,15)
    glow(feet,u,y-.106,t,.936,'#ffde96',.197)
  }
  for(let i=0;i<5;i++){
    const z=-2.145-i*.994
    chochin(feet,-1.394,2.342,z,.267,['麺','月','見','屋','酒'][i],true,.392)
    const sign=group(feet,-2.708,2.466,z+.231)
    sign.rotation.y=HALF
    for(const s of [-1,1])board(sign,.219,.689,s*.14,0,0,badge(noodle[i*2+(s>0?1:0)],'','#f2deae',i%2?'#aa2d1c':'#322525',{vertical:true,mincho:true}),0,.253)
  }
  box(feet,.125,.107,5.814,-2.733,2.864,-4.227,cedar)
  box(feet,.121,.126,5.618,-1.385,2.932,-4.234,cedar)
}
const deckWood=wood('#bd703c')

function shell(ctx,root,p,n){
  const z=-D/2
  box(p,W+.078,.143,D+.024,0,.055,z,'#5e5041')
  for(let i=0;i<31;i++){
    box(p,W-.025,.037,D/31-.003,0,.109,-D*(i+.5)/31,i%3===0?cedar:stile)
  }
  n.floor(0,z,W,D+.11,floorY,'wood')
  n.floor(doorX,.251,2.031,.533,.069,'stone')
  n.floor(doorX,.102,1.414,.258,.133,'wood')
  n.cover(0,z,W,D,H,-.13,'noodles')
  n.cover(0,.635,W+.12,1.324,2.947,-.24,'eave')
  box(p,W+.054,.097,D+.042,0,H-.044,z,cedar)
  box(p,W-.021,H,.123,0,H/2,-D+.061,tile)
  n.block(0,-D+.06,W,.132)
  for(let i=0;i<=4;i++)box(p,W-.047,.155,.135,0,H-.166,-.048-i*(D-.14)/4,cedar)
  for(const s of [-1,1]){
    const x=s*(W*.5-.065)
    box(p,.133,H-.016,D-.031,x,H/2,z,'#bd9b74')
    n.block(x,z,.145,D)
    for(let i=0;i<=4;i++){
      const v=-.048-i*(D-.14)/4
      box(p,.168,H-.025,.151,x,H/2,v,stile)
    }
    for(const h of [.38,1.286,2.71])box(p,.209,.119,D-.061,x,h,z,cedar)
  }
  const wall=group(p,W/2-.147,floorY,z);wall.rotation.y=-HALF
  for(let j=0;j<3;j++){
    const x=(j-1)*2.288+.153
    box(wall,.865,1.244,.044,x-.46,1.875,-.006,dark)
    box(wall,.837,1.186,.051,x+.471,1.62,-.004,cedar)
    panel(wall,.841,1.221,x-.46,1.875,.019,travelPrint(j),0,0,.143)
    board(wall,.839,.519,x+.471,1.916,.066,fullMenu,0,.15,false,cedar)
    for(let i=-1;i<=1;i++)board(wall,.209,.553,x+.481+i*.266,1.303,.047,badge(['餃子','味噌','生ビール'][i+1],'','#f4cc90','#9b3424',{vertical:true,mincho:true}),0,.17)
  }
  const shelf=group(p,0,0,-.093)
  const left=doorX-.674,right=doorX+.674
  const glassMat=wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity)
  for(const [a,b] of [[-W*.5,left],[right,W*.5]]){
    const x=(a+b)/2,w=b-a
    n.block(x,-.071,w,.143)
    box(shelf,w,.391,.164,x,.186,0,dark)
    box(shelf,w-.023,1.19,.083,x,.714,0,cedar)
    for(let j=1;j<w/.129;j++)box(shelf,.073,1.11,.072,a+j*.128,.736,.076,timber)
    const count=Math.ceil(w/1.36)
    for(let j=0;j<count;j++){
      const u=x+w*((j+.5)/count-.5)
      mesh(shelf,new T.PlaneGeometry(w/count,1.222),u,1.888,-.012,glassMat)
      box(shelf,.065,1.39,.096,u,1.813,0,timber)
      if(j>0)box(shelf,.074,1.44,.122,u-w/(2*count),1.811,0,timber)
    }
    for(const h of [1.225,2.163,2.491])box(shelf,w-.012,.073,.084,x,h,0,cedar)
    box(shelf,w+.045,.079,.276,x,1.238,.012,deckWood)
  }
  for(const x of [left,right,-W*.5+.074,W*.5-.074]){
    box(shelf,.149,H-.031,.202,x,H/2,.043,stile)
    box(shelf,.192,.269,.256,x,.136,.054,stoneBlue)
  }
  box(shelf,W-.061,.719,.216,0,2.864,0,cedar)
  box(shelf,W+.136,.206,.258,0,2.609,0,dark)
  // Split lattice entry slides under the counter-side transom.
  box(p,2.736,.066,.258,doorX+.656,.1,.101,stile)
  box(p,2.741,.081,.274,doorX+.656,2.501,.108,stile)
  const door=group(root,doorX,0,.161)
  for(const u of [-.602,.602])box(door,.082,2.331,.105,u,1.293,0,stile)
  for(const y of [.174,.751,1.95,2.432])box(door,1.254,.084,.092,0,y,0,cedar)
  for(let i=-4;i<=4;i++)box(door,.027,1.721,.032,i*.122,1.589,.011,timber)
  box(door,1.213,.616,.063,0,.446,0,cedar)
  mesh(door,new T.PlaneGeometry(1.263,1.658),0,1.583,-.023,glassMat)
  rod(door,[-.53,1.014,.083],[-.53,1.41,.083],.024,brass)
  for(const y of [1.031,1.393])rod(door,[-.53,y,.083],[-.599,y,.035],.018,brass)
  box(door,.161,.294,.035,-.339,1.592,.027,stile)
  board(door,.177,.349,-.339,1.592,.083,badge('営業中','','#cf9b5c','#4a281a',{vertical:true,mincho:true}),0,.2)
  slider(ctx,RAMEN,door,{width:1.249,amount:1.313,height:2.51})
  box(p,2.04,.066,.577,doorX,.035,.278,'#9b968a')
  box(p,1.465,.021,.439,doorX,.071,.299,'#52493d')
  for(const u of [-2.454,0,2.448])box(p,.168,.194,D-.054,u,3.09,z,'#463227')
  levelTwo(p,W,D,H,{wall:'#c48054',variant:3,balcony:true}).position.z=z
  const util=group(p,0,0,z)
  utilities(util,W,D,H+2.492,3,n)
  n.block(W/2+.123,-D+.23,.367,.684)
  n.block(-W*.232,-D-.211,.98,.476)
  awning(p,W+.327,1.464,0,3.127,.576,{pitch:.292,color:'#3a444d',gutter:true})
  for(const x of [-3.545,.119,3.332]){
    beam(p,[x,2.319,.098],[x,2.886,1.079],.111,.089,cedar)
    box(p,.113,.104,1.17,x,2.798,.546,stile)
  }
}
const stoneBlue='#656461'
function signs(ctx,p,n){
  const textArt=paint(1024,248,(c,w,h)=>{
    const r=random(1477)
    rectangle(c,0,0,w,h,'#e0ad68')
    for(let j=0;j<2183;j++)rectangle(c,r()*w,r()*h,8+r()*129,.43+1.54*r(),r()<.73?'#522b1517':'#fff1b519')
    for(const t of [10,17]){c.lineWidth=3;c.strokeStyle='#734122';c.strokeRect(t,t,w-2*t,h-2*t)}
    circle(c,134,116,81,'#91311d');circle(c,167,89,68,'#dfad69')
    text(c,'麺 処',295,72,46,'#4d2818',142,'center',serif)
    text(c,'月 見 屋',649,122,151,'#3c211a',601,'center',serif,900)
    rectangle(c,221,114,139,64,'#9d3220')
    text(c,'創業 昭和四八年',291,147,25,'#ffedbb',124,'center',serif)
    text(c,'T S U K I M I Y A     ・     A O B A Z A K A',656,206,17,'#562615',472)
  })
  board(p,3.74,.847,-.709,3.272,1.298,textArt,0,.581,false,'#492c1c',.184)
  for(const x of [-1.92,.54]){
    rod(p,[x,3.479,1.298],[x,3.897,1.667],.021,black)
    box(p,.592,.091,.126,x,3.829,1.617,black)
    box(p,.479,.043,.115,x,3.766,1.617,lamps)
  }
  for(const x of [-.112,1.962])box(p,.046,.055,.549,x,2.63,.276,stile)
  for(const x of [-3.565,.105])box(p,.044,.06,.454,x,2.671,.229,stile)
  const railY=2.795
  box(p,6.888,.085,.121,0,railY,.804,cedar)
  noren(p,doorX,2.571,.51,1.987,.668,4,clothArt('らぁ麺','麺　処　月 見 屋','#96291d','#ffe4b5',false))
  noren(p,-1.728,2.612,.419,3.584,.478,6,clothArt('中華そば','青 葉 坂','#79241d','#ffedc2'))
  // The pavement is open right up to the planters. Keep every lantern
  // above 1.92 m and take its cord back to the same timber rail.
  function hang(x,y,z,size,word,pale){
    chochin(p,x,y,z,size,word,pale,railY-y-.753*size)
  }
  hang(-3.264,2.306,.837,.518,'中華そば',false)
  hang(3.291,2.311,.838,.487,'餃子',true)
  for(let j=0;j<5;j++)hang(-2.579+.576*j,2.153,.762,.256,['麺','月','見','屋','酒'][j],j%2)
  const board0=group(p,-.518,0,1.063);board0.rotation.y=-.183
  for(const f of [-1,1]){
    for(const s of [-1,1])box(board0,.046,1.141,.06,(s>0?.473:.421)*f,.556,.126*s,cedar).rotation.x=-s*.197
    cyl(board0,.024,.119,.447*f,1.068,0,brass,9).rotation.z=HALF
  }
  const card=board(board0,.914,.643,0,.675,.094,fullMenu,0,.152,false,cedar)
  card.rotation.x=-.147
  board(board0,.842,.176,0,1.133,.042,badge('本 日 の お す す め','','#a23323','#ffeec0',{ratio:4.55,mincho:true}),0,.399)
  n.block(-.518,1.06,1.114,.592)
  for(const [x,k,i] of [[-3.497,.84,3],[-1.329,.552,2],[-1.947,.627,1],[3.484,.94,2],[2.988,.512,4]]){
    pot(p,x,0,.494,k,i)
    n.block(x,.494,k*.624,k*.626)
  }
  const stand=group(p,3.601,0,1.068)
  board(stand,.517,2.231,0,3.944,.203,badge('月見屋','','#ffdfa7','#98361e',{vertical:true,mincho:true}),HALF,.88,true,dark)
  for(const y of [3.321,4.619])box(stand,.106,.09,1.212,0,y,-.453,black)
  n.block(3.58,.149,.161,.141)
}
export function ramen(ctx){
  const [x,y,z]=RAMEN
  const root=group(ctx.root,x,y,z),p=group(root),inner=group(root)
  root.name='月見屋 ・ 緑町'
  const n=ctx.nav.local(RAMEN,root.name)
  shell(ctx,root,p,n);signs(ctx,p,n)
  order(inner,n);kitchen(inner,n);seating(inner,n)
  for(const v of [-2.054,-2.999])steam(ctx,inner,-3.32,1.559,v,.612)
  for(const v of [-2.788,-5.23])steam(ctx,inner,-.945,1.173,v,.279)
  for(const [u,h,v,k,r] of [[0,1.295,-1.281,1.83,5.026],[-.43,1.879,-4.113,2.33,5.095],[-.29,1.862,-6.756,1.716,3.549],[2.652,1.859,-1.419,1.12,3.806],[2.652,1.859,-4.797,1.573,4.221],[-3.417,2.002,-3.076,1.313,3.824],[-2.777,2.113,.938,2.29,4.385],[1.826,2.104,1.012,1.92,4.38],[-.773,3.898,1.781,1.61,3.449]]){
    ctx.lamp(x+u,h,z+v,v>0?'#ffab51':'#ffda98',k*(v>0?.706:.66),r,1.36)
  }
  freeze(p);freeze(inner)
  ctx.range(inner,x,z-2,31)
  ctx.dry(inner)
  ctx.range(root,x,z,94)
}

