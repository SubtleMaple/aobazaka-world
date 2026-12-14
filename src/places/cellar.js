import * as T from 'three'
import {box,cyl,group,mesh,rod,panel,paint,metal,freeze,random,HALF} from '../kit.js'
import {slider} from '../player/doors.js'
import {wood,brass} from '../world/joinery.js'
import {clockFace} from '../world/clocks.js'
import {wetGlass} from '../render/weather.js'
import {glass,text,circle,rectangle,board,badge,practical,serif,travelPrint} from '../world/graphics.js'

// The old front elevation measured 4.1 m across. The threshold is kept at
// its original position, on top of the raised walk around the taxi corner.
const shop=[-37.25,.18,4.27,0]
const floor=.105,pi=Math.PI
const walnut=wood('#825039'),cedar=wood('#b37949'),trim=wood('#774839',true),shadow='#432f32'
const black='#23262a',cream='#e6d7b9',tile='#aa9b8b',red='#aa3323',pale='#fff2d3',paper='#fff5de'
const green='#396154',cold=practical('#e2fcff',1.222),warm=practical('#fff1c9',1.663),warmGold=practical('#ffe292',1.327)
const steel=metal('#919799',.372,.536),r=random(732)
const ink='#3a272c',blue='#294668'
const names=['山里','汀','翡翠川','青葉坂','八幡','白砂','月兎','潮風','晴空','夕桜','水ノ宮','双松']
const bottles=['#315c41','#995832','#33414d','#4b6435','#793b22','#417489','#944327','#51492a','#2a5a48','#9f674c','#38494e','#334c33']
const labelColors=[paper,blue,cream,paper,red,'#f1e9d2',blue,pale,'#8cbdaf','#f7c995',paper,'#345043']
const bottleShapes=[
 [[0,0],[.043,0],[.049,.009],[.049,.205],[.045,.225],[.032,.238],[.018,.259],[.018,.309],[.022,.314],[.022,.321],[0,.321]],
 [[0,0],[.041,0],[.047,.009],[.047,.197],[.038,.207],[.017,.219],[.016,.283],[.021,.288],[.021,.295],[0,.295]],
 [[0,0],[.046,0],[.052,.012],[.052,.176],[.047,.209],[.021,.231],[.018,.241],[.017,.286],[.02,.295],[.02,.305],[0,.305]]
].map(pts=>new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),9))
const labels=names.map((word,i)=>paint(156,220,(c,w,h)=>{
  const tint=labelColors[i],dark=[1,4,6,11].includes(i),pen=dark?cream:ink
  rectangle(c,0,0,w,h,tint)
  c.strokeStyle=dark?'#c1965c':'#ba963e';c.lineWidth=3;c.strokeRect(5,6,146,208)
  for(let j=0;j<19;j++)rectangle(c,8,48+5*j,138,1.86,dark?'#faf6ba26':'#77451713')
  circle(c,104,43,22,dark?'#f3e5bd':'#db7352')
  text(c,i%3?'純 米 吟 醸':'本 醸 造',w/2,23,17,pen,108)
  for(let j=0;j<word.length;j++)text(c,word[j],74,41+133*(j+.52)/word.length,138/word.length,pen,116,'center',serif,900)
  text(c,'山 田 酒 店',w/2,194,19,pen,112)
  rectangle(c,120,148,20,28,red)
  text(c,'印',130,162,16,paper,18)
}))
const tags=names.map((word,i)=>paint(224,94,(c,w,h)=>{
  const yen=['1,280','1,580','1,390','1,850','1,080','980','1,090','2,170','1,320','1,240','1,490','1,150'][i]
  rectangle(c,0,0,w,h,i%3?'#fff0b1':'#ffecd4')
  text(c,word,59,18,26,ink,99)
  text(c,i%3?'おすすめ':'地酒',162,18,18,i%3?green:red,88)
  text(c,yen+' 円',117,60,51,red,193)
}))
function bottle(p,x,y,z,id,s=1,turn=0){
  const n=id%12,shape=n%3
  const a=group(p,x,y,z);a.scale.setScalar(s);a.rotation.y=turn
  mesh(a,bottleShapes[shape],0,0,0,metal(bottles[n],.223,.266))
  const h=[.321,.295,.305][shape]
  const cap=n%4===0?gold:n%4===1?cream:n%4===2?black:red
  cyl(a,.022,.031,0,h+.003,0,cap,9)
  cyl(a,.021,.01,0,h-.022,0,cream,8)
  const strip=cyl(a,[.0495,.0476,.0526][shape],.126,0,.113,0,labelColors[n],9)
  strip.rotation.y=0
  panel(a,.081,.123,0,.113,[.05,.048,.053][shape],labels[n],0,0,.153)
  box(a,.004,.083,.003,-.034,.187,.027,'#d5ab6f')
  return a
}
const gold='#d99b37'
function windowFrames(ctx,root,p,n){
  const sheet=wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity)
  box(p,4.04,.103,5.132,0,.044,-2.528,tile)
  box(p,3.93,.108,5.147,0,2.798,-2.526,'#dfc4a0')
  n.floor(0,-2.358,4.019,5.482,floor,'tile')
  n.block(0,-5.129,4.061,.187,-.207,4.333)
  for(let j=0;j<13;j++)for(let k=-5;k<=5;k++){
    const v=-.195-j*.389
    box(p,.35,.016,.382,k*.357,.097,v,(k+j)%2?'#b2a394':'#b5a990')
  }
  for(const s of [-1,1]){
    n.block(s*1.989,-2.592,.135,5.137,-.221,4.341)
    n.block(s*1.417,-.034,1.208,.234,-.294,4.274)
    const u=1.299*s
    mesh(p,new T.PlaneGeometry(.786,1.881),u,1.521,-.09,sheet)
    box(p,.899,.552,.066,u,.348,-.16,walnut)
    box(p,.884,1.134,.351,u,.635,-.461,cedar)
    box(p,.938,.052,.441,u,1.199,-.47,walnut)
    for(let k=0;k<5;k++)bottle(p,u+(k-2)*.157,1.227,-.416,k+(s<0?5:2),1.32)
    n.block(u,-.373,.923,.739,-.106,1.744)
    const leaf=group(root,.423*s,0,.05)
    for(const x of [-.389,.389])box(leaf,.066,2.393,.064,x,1.305,0,trim)
    for(const y of [.154,.582,1.292,2.435])box(leaf,.843,.063,.079,0,y,0,walnut)
    box(leaf,.761,.461,.051,0,.362,0,walnut)
    for(const q of [-1,1]){
      box(leaf,.657,.346,.018,0,.359,q*.027,cedar)
      box(leaf,.589,.276,.016,0,.357,q*.038,trim)
      for(let j=-1;j<=1;j++)box(leaf,.022,.249,.022,j*.141,.35,q*.052,walnut)
      rod(leaf,[-.351*s,1.042,.067*q],[-.351*s,1.373,.067*q],.023,brass)
    }
    mesh(leaf,new T.PlaneGeometry(.775,1.878),0,1.516,0,sheet)
    const sign=s<0?badge('営業中','',red,paper,{ratio:2.823}):badge('新酒','特選',cream,ink,{ratio:.71,vertical:true,mincho:true})
    board(leaf,s<0?.587:.308,s<0?.231:.429,0,1.652,.058,sign,0,.383,s<0?badge('毎度おおきに','',green,cream,{ratio:2.687}):true,shadow,.021)
    if(s<0)for(const a of [-1,1])rod(leaf,[0,1.951,.052],[a*.234,1.764,.057],.008,brass,5)
    slider(ctx,shop,leaf,{width:.844,amount:s*.84,depth:.072,label:'山田酒店・引戸',linkX:0})
  }
  box(p,3.597,.542,.098,0,2.682,-.138,trim)
  box(p,3.522,.054,.217,0,2.454,-.101,shadow)
  for(let j=0;j<3;j++)box(p,3.654,.027,.019,0,.104,.053+j*.066,steel)
  box(p,1.523,.013,.811,0,.114,-.538,green)
  panel(p,1.225,.406,0,.123,-.547,badge('山 田 酒 店','YAMADA   1963',green,pale,{ratio:3.071, mincho:true}),0,-HALF,.142)
}
function display(p,w,h,nRows,frost,rotate=0){
  const u=w*.5,depth=frost?.561:.393
  const tib=frost?steel:trim,light=frost?cold:warmGold
  box(p,w,h,.068,0,h*.5,0,frost?'#748991':'#65473b')
  // Terminate the plinth at the underside of the first shelf. Both used
  // to extend to the same front plane for the bottom 18.5 mm of the shelf.
  const plinth=.269-.044/2
  box(p,w,plinth,depth,0,plinth/2,depth*.5,tib)
  const pitch=(h-.292)/nRows
  for(const s of [-1,1])box(p,.056,h,depth+.031,s*(u-.024),h/2,depth*.5,tib)
  const count=Math.floor(w/.154)
  for(let j=0;j<=nRows;j++){
    const y=.269+j*pitch
    box(p,w,.044,depth,0,y,depth*.5,frost?'#b4c0bd':walnut)
    box(p,w-.064,.021,.032,0,y-.031,depth-.028,light)
    if(j===nRows)break
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*(w-.143)/count
      const id=Math.floor(i/3)+(j*4+rotate)
      bottle(p,x,y+.023,depth-.105,id,j===nRows-1?.909:1.034,(r()-.5)*.227)
      if(i%3===0){
        panel(p,.134,.057,x+.037,y-.013,depth+.011,tags[id%12],0,0,.222)
        if(frost)bottle(p,x,y+.022,depth-.271,id,.931,.138)
      }
    }
  }
  if(frost){
    for(let k=-5;k<=5;k++)box(p,w-.076,.009,.019,0,.133+k*.016,depth,black)
    for(let j=-1;j<=1;j++)box(p,.039,h-.227,.039,j*(u-.055),h/2+.099,depth+.009,steel)
    for(const s of [-1,1])rod(p,[s*.093,1.055,depth+.059],[s*.093,1.438,depth+.059],.019,steel,7)
    mesh(p,new T.PlaneGeometry(w-.121,h-.267),0,(h+.24)*.5,depth+.002,glass('#9cbad2',.091))
    board(p,w-.152,.234,0,h+.137,depth-.088,badge('冷 酒 ・ 地 ビ ー ル','',blue,cream,{ratio:8.181}),0,.822,false,steel)
  }else box(p,w,.091,depth+.035,0,h+.038,depth*.5,tib)
}


function counter(ctx,p,n){
  const x=1.134,z=-2.871
  n.block(x,z,1.632,.924,-.126,1.47)
  const g=group(p,x,0,z)
  box(g,1.471,.829,.811,0,.54,0,walnut)
  for(const s of [-1,1])box(g,.089,.866,.873,s*.717,.538,0,trim)
  for(let i=-7;i<=7;i++)box(g,.078,.551,.061,i*.088,.511,.412,cedar)
  for(const y of [.187,.849])box(g,1.509,.058,.092,0,y,.423,trim)
  box(g,1.576,.116,.941,0,.978,0,cedar,.023)
  box(g,1.558,.029,.938,0,1.033,0,walnut)
  board(g,.741,.227,0,.643,.473,badge('毎度ありがとうございます','',green,paper,{ratio:3.317}),0,.148,false,trim,.033)
  const till=group(g,.286,1.052,-.046);till.rotation.y=.34
  box(till,.441,.091,.393,0,.045,0,black,.011)
  box(till,.463,.147,.384,0,.118,0,'#c0bdad',.023)
  box(till,.421,.053,.031,0,.085,.194,ink)
  box(till,.097,.022,.031,0,.087,.212,steel)
  box(till,.432,.181,.164,0,.249,.103,cream,.024)
  box(till,.386,.121,.051,0,.264,.181,black,.011)
  panel(till,.332,.077,0,.262,.209,badge('¥   1,280','','#142b29','#a7e099',{ratio:4.36,rim:false}),0,0,.656)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(till,.044,.023,.051,i*.054-.119,.196,-.021-j*.061,j===0?blue:grayKeys)
  cyl(till,.063,.143,.131,.306,-.061,paper).rotation.z=HALF
  box(g,.263,.031,.232,-.157,1.077,.189,green,.014)
  box(g,.232,.012,.209,-.157,1.094,.189,'#224d46')
  cyl(g,.018,.005,-.124,1.103,.184,ironCoin,13)
  const bell=group(g,-.537,1.055,.119)
  cyl(bell,.092,.036,0,.017,0,black,14)
  cyl(bell,.073,.069,0,.053,0,brass)
  mesh(bell,new T.SphereGeometry(.071,16,9),0,.076,0,brass).scale.y=.713
  cyl(bell,.012,.032,0,.128,0,black)
  cyl(bell,.032,.018,0,.147,0,brass)
  const [bx,bz]=n.at(x-.537,z+.119)
  ctx.actions.push({id:'till',x:bx,z:bz,y:.285,radius:1.484,hint:'轻按柜台铃',tip:'山田酒店 · 叮',
    run(){ctx.events.push({id:'till',x:bx,y:1.396,z:bz})}})
  for(const s of [-1,1])bottle(g,-.42+.099*s,1.057,-.182,s<0?9:3,1.277,-.346)
  for(const s of [-1,1])cyl(g,.011,.488,s*.143+.514,1.301,-.318,brass,7)
  board(g,.372,.139,.514,1.524,-.318,badge('お 会 計','',red,pale,{ratio:2.77}),0,.535,true,brass,.033)
}
const grayKeys='#636563',ironCoin=metal('#dbbe75')
function products(ctx,n,p){
  for(const [x,z,w,h,rows,chilled,rot] of [
    [-1.884,-2.167,2.651,2.023,4,1,1],
    [-1.884,-4.219,1.345,1.652,3,0,1],
    [1.884,-1.502,1.587,1.579,3,0,-1],
    [1.884,-4.146,1.417,1.938,4,0,-1]
  ]){
    const g=group(p,x,floor,z);g.rotation.y=rot*HALF
    display(g,w,h,rows,chilled,Math.ceil(-z*3))
    const d=chilled?.617:.462
    n.block(x+d*.5*rot,z,d,w,-.063,2.247)
  }
  for(const i of [-1,1]){
    box(p,.129,2.63,.184,i*1.718,1.386,-4.915,trim)
    panel(p,.249,.696,i*1.509,2.049,-4.838,badge(i>0?'青葉坂':'地酒',i>0?'大吟醸':'純米酒',i>0?red:blue,paper,{vertical:true,ratio:.34,mincho:true}),0,0,.213)
  }
  for(let j=0;j<5;j++){
    box(p,3.414,.051,.352,0,.552+j*.531,-4.842,walnut)
    box(p,3.39,.017,.041,0,.521+j*.531,-4.689,warmGold)
  }
  box(p,3.412,.389,.308,0,.335,-4.855,trim)
  for(let i=-6;i<=6;i++)for(let j=0;j<2;j++)bottle(p,i*.216,.579+j*.531,-4.787,(i+8+j*3)%12,1.29,.127-r()*.294)
  n.block(0,-4.873,3.462,.468,-.041,2.707)
  for(const i of [-1,1]){
    box(p,.613,.772,.529,.311*i-.407,.496,-4.303,cedar)
    box(p,.577,.031,.474,.311*i-.407,.884,-4.303,walnut)
    for(let k=-1;k<=1;k++)for(let j=0;j<2;j++)bottle(p,.311*i-.407+.142*k,.906,-4.386+.164*j,k+j+6+i,1.011,r()*.37-.182)
  }
  for(let j=0;j<6;j++)box(p,1.222,.074,.064,-.407,.237+j*.112,-4.017,walnut)
  board(p,.797,.216,-.407,.583,-3.966,badge('今 月 の 地 酒','',red,paper,{ratio:3.76,mincho:true}),0,.169,false,trim,.037)
  for(const x of [-.987,.171])box(p,.046,.832,.046,x,.506,-3.993,brass)
  n.block(-.404,-4.287,1.254,.587,-.2,1.276)
  const barrel=group(p,.645,floor,-4.216)
  cyl(barrel,.311,.491,0,.253,0,'#d3b982',17)
  for(const h of [.039,.092,.398,.451])cyl(barrel,.324,.031,0,h,0,'#96854c',15)
  for(let j=0;j<18;j++){
    const a=j*pi/9
    cyl(barrel,.016,.484,.309*Math.cos(a),.248,.309*Math.sin(a),0xbaa470,6)
  }
  panel(barrel,.379,.26,0,.253,.319,badge('松の峰','上 撰',cream,ink,{mincho:true,ratio:1.49}),0,0,.117)
  n.block(.646,-4.216,.629,.639,-.102,.688)
  counter(ctx,p,n)
}
export function cellar(ctx){
  const root=group(ctx.root,...shop.slice(0,3)),n=ctx.nav.local(shop,'山田酒店・店内')
  root.name='創業昭和三十八年・山田酒店'
  const p=group(root),stock=group(root)
  windowFrames(ctx,root,p,n)
  products(ctx,n,stock)
  const poster=group(p,1.899,0,-2.941);poster.rotation.y=-HALF
  board(poster,.637,.963,0,1.982,0,travelPrint(1),0,.309,false,trim,.044)
  clockFace(ctx,root,0,2.311,-4.587,.239,0,'山田酒店')
  for(let i=0;i<2;i++){
    const z=-1.344-i*2.206
    box(p,1.517,.097,.374,0,2.611,z,steel)
    for(const s of [-1,1]){
      cyl(p,.013,1.381,0,2.556,z+.083*s,warm).rotation.z=HALF
      cyl(p,.022,.149,s*.49,2.683,z,steel,6)
    }
    const [a,b]=n.at(0,z)
    ctx.lamp(a,2.509,b,'#ffe1b7',1.459,3.415,1.127)
  }
  ctx.lamp(-38.403,1.683,2.422,'#e1f3ff',.681,2.617,1.074)
  freeze(p);freeze(stock)
  ctx.dry(stock);ctx.range(stock,shop[0],shop[2],31);ctx.range(root,shop[0],shop[2],63)
}

