import * as T from 'three'
import {box,cyl,group,mesh,rod,paint,panel,freeze,metal,HALF,random} from '../kit.js'
import {slider} from '../player/doors.js'
import {text,rectangle,circle,board,badge,glass,practical,travelPrint} from '../world/graphics.js'
import {clockFace} from '../world/clocks.js'
import {ac,pot} from '../world/shopkit.js'

const site=[-48.111,0,16.211,2]
const w=8.978,d=9.167
const sea='#187e8a',teal='#155563',mint='#85ccbf',blue='#204655',lemon='#f7b82e',paper='#fff2ce'
const warm='#eadfcc',ivory='#e4e2d6',tile='#aeccc0',ink='#253844',coal='#131e28',trim='#647479'
const steel=metal('#b9c5c7',.233,.61),orange='#da563c',cold=practical('#f0fffa',1.817)
const lit=practical('#ccf4e9',.983),green=practical('#93ecd4',1.132),red=practical('#ff734c',1.375)
const glassDoor=glass('#8ed9df',.104)
const ring=new T.TorusGeometry(.314,.037,7,37)
const tubWall=metal(sea,.59,.06).clone();tubWall.side=T.DoubleSide
const dot=new T.SphereGeometry(1,8,5)
const glint=paint(352,352,(c,w,h)=>{
  for(const [a,b,weight,r] of [[3.62,4.646,13,143],[3.337,3.573,9,144],[3.961,4.488,3,126],[.44,1.164,6,156]]){
    c.beginPath();c.arc(176,176,r,a,b);c.lineWidth=weight;c.lineCap='round';c.strokeStyle='#b2d3d6';c.stroke()
  }
})
const hollow=paint(384,384,(c,W,H)=>{
  circle(c,192,192,187,trim);circle(c,192,192,174,blue)
  circle(c,192,192,139,ink);circle(c,192,192,128,coal)
  for(let i=0;i<6;i++)for(let j=0;j<32;j++){
    const a=(j+i*.5)*Math.PI/16,r=141+i*6
    circle(c,192+r*Math.cos(a),192+r*Math.sin(a),1.9,ink)
  }
  for(let k=0;k<3;k++){
    c.save();c.translate(192,192);c.rotate(Math.PI*.6667*k);rectangle(c,118,-11,58,22,'#496479')
    rectangle(c,124,-11,51,8,trim);c.restore()
  }
})
function soap(c,x,y,s){
  circle(c,x,y,s,paper)
  circle(c,x,y,s*.68,teal)
  c.save()
  c.beginPath();c.arc(x,y,s*.587,0,Math.PI*2);c.clip()
  for(let i=0;i<3;i++){
    c.beginPath()
    for(let j=-65;j<=65;j++)c.lineTo(x+s*j*.01,y+s*(i*.161-.087+.14*Math.sin(j*.048)))
    c.lineTo(x+s,y+s);c.lineTo(x-s,y+s);c.closePath()
    c.fillStyle=[paper,sea,mint][i];c.fill()
  }
  c.restore()
  for(const [u,v,r] of [[.866,-.81,.197],[.511,-1.291,.126],[1.213,-1.328,.099]]){
    circle(c,x+u*s,y+v*s,r*s,paper)
  }
}
const masthead=paint(1536,256,(c,W,H)=>{
  rectangle(c,0,0,W,H,teal)
  rectangle(c,0,227,W,5,mint)
  rectangle(c,0,17,W,5,mint)
  soap(c,148,129,76)
  text(c,'コインランドリー',789,111,114,paper,947)
  text(c,'M I D O R I    C O I N    L A U N D R Y',789,195,31,mint,836)
  rectangle(c,1280,35,213,186,lemon)
  text(c,'24',1382,117,136,teal,176,'center','Arial',900)
  text(c,'時 間 営 業',1384,191,25,teal,167)
})
const menu=paint(752,544,(c,W,H)=>{
  rectangle(c,0,0,W,H,paper)
  rectangle(c,0,0,W,105,sea)
  soap(c,61,57,28)
  text(c,'緑町ランドリー  ご利用案内',421,53,51,paper,585)
  for(const [i,row] of ['洗濯から乾燥まで   約60分','羽毛ふとん   1枚    ¥1,200','洗濯のみ    12 kg    ¥ 500','乾燥機       8分    ¥ 100'].entries()){
    text(c,row,59,177+i*88,48,i?blue:orange,621,'left')
    rectangle(c,57,215+i*88,628,2,mint)
  }
})
const ctrl=paint(640,96,(c,W,H)=>{
  rectangle(c,0,0,W,H,ink)
  text(c,'洗濯 ▸ 乾燥',24,31,27,paper,184,'left')
  text(c,'WASH & DRY   12 kg',24,65,17,mint,187,'left')
  for(let i=0;i<4;i++){
    circle(c,235+i*43,33,15,[mint,mint,mint,lemon][i])
    rectangle(c,222+i*43,59,27,5,paper)
  }
  rectangle(c,407,13,116,70,'#0a1823')
  text(c,'03 : 46',465,49,29,'#f17853',103,'center','monospace')
  circle(c,585,47,35,lemon)
  text(c,'開始',585,48,22,ink,60)
})
const number=paint(96,96,(c,W,H)=>{circle(c,47,47,42,mint);text(c,'12',48,49,47,blue,74)})
const soapPacket=paint(288,372,(c,W,H)=>{
  rectangle(c,0,0,W,H,sea)
  for(let i=0;i<4;i++)circle(c,105+i*59,223+i*43,113,'#a3dfd2')
  soap(c,106,162,72)
  text(c,'みどり',149,286,68,teal,244)
  text(c,'せっけん',157,338,25,teal,167)
})
function drum(ctx,p,x,y,z,angle,S,i,active=false){
  const g=group(p,x,y,z);g.rotation.y=angle;g.scale.setScalar(S)
  const front=(r,h,u,v,m,t,seg=34)=>{cyl(g,r,h,u,v,t,m,seg).rotation.x=HALF}
  front(.371,.092,0,0,trim,.024)
  front(.354,.077,0,0,steel,.061)
  front(.309,.055,0,0,coal,.078)
  front(.274,.017,0,0,'#143241',.109)
  mesh(g,ring,0,0,.118,steel)
  const r=random(2801+i*145)
  const vacant=!active&&i%3!==1
  panel(g,.556,.556,0,0,.123,hollow)
  panel(g,.551,.551,0,0,.2,glint,0,0,.134)
  // The wash, foam and tumbling cloth are separate from the shell and hinge.
  let basket=group(g,0,0,.122)
  if(active){
    basket.updateWorldMatrix(true,false)
    const xf=basket.matrixWorld.clone()
    g.remove(basket);ctx.root.add(basket)
    xf.decompose(basket.position,basket.quaternion,basket.scale)
  }
  for(let j=0;!vacant&&j<(active?7:5);j++){
    const t=active?j*2.399+i:(Math.PI-.813+j*.427)
    const radius=j===0&&active?.037:.172
    const bit=mesh(basket,dot,radius*Math.sin(t),radius*Math.cos(t),.005+r()*.018,[ivory,'#7c94b5',mint,'#fed37e','#c76c4f','#f7deb8','#74979c'][(j+2*i)%7])
    bit.scale.set(.076+r()*.037,.062+r()*.03,.026)
    bit.rotation.z=r()*3
    if(j%2===0)for(let m=0;m<3;m++){
      const strip=box(basket,.117-m*.014,.009,.007,bit.position.x,bit.position.y,bit.position.z+.025,j===0?sea:'#d9d8c5')
      strip.rotation.z=bit.rotation.z
      strip.translateY((m-1)*.019)
    }
  }
  for(let j=0;active&&j<20;j++){
    const t=r()*6.28,R=.243*Math.sqrt(r())
    mesh(basket,dot,R*Math.sin(t),R*Math.cos(t),.055,'#a1d6e1').scale.setScalar(.007+r()*.014)
  }
  if(active){
    freeze(basket)
    const base=basket.quaternion.clone(),axis=new T.Vector3(0,0,1),diff=new T.Quaternion()
    ctx.range(basket,site[0],site[2]+4.11,21)
    ctx.update.push(t=>{
      if(!basket.visible)return
      const a=t+i*2.91
      basket.quaternion.copy(base).multiply(diff.setFromAxisAngle(axis,(i===0?.98:1.31)*a+1.83*Math.sin(a*1.212)))
    })
  }
  mesh(g,new T.SphereGeometry(.291,22,11),0,0,.14,lens).scale.set(1,1,.187)
  box(g,.083,.181,.061,.313,.003,.156,ink,.019)
  box(g,.041,.155,.05,.302,.003,.191,trim,.017)
  box(g,.046,.179,.042,-.33,0,.137,steel,.012)
}
const lens=glass('#275967',.351)
function washer(ctx,p,u,v,j,stacked=false){
  const g=group(p,u,0,v)
  g.rotation.y=stacked?-HALF:0
  const w=stacked?.998:1.283,h=stacked?2.514:1.862
  const tint=stacked?'#e5bd52':ivory
  box(g,w,h,1.15,0,h*.5+.139,0,tint,.052)
  box(g,w-.042,.116,1.17,0,.217,0,ink)
  box(g,w-.049,.106,1.17,0,h+.084,0,trim)
  if(stacked){
    box(g,w-.051,.173,.032,0,1.377,.573,orange)
    box(g,w-.048,.259,.092,0,2.403,.612,ink,.016)
    box(g,.715,.058,.044,0,.314,.586,tint)
  }
  const a=stacked?[.786,1.866]:[.903]
  for(const [k,y] of a.entries()){
    const active=stacked?(k===0&&j===2):j===1||j===3
    const t=stacked?.95:1.267
    box(g,w-.091,stacked?.924:1.419,.049,0,y+.047,.589,stacked?'#f3c766':ivory)
    drum(ctx,g,0,y,.608,0,t,j+k*5,active)
    if(!stacked){
      box(g,w-.033,.38,.096,0,1.699,.61,sea,.023)
      box(g,.195,.218,.062,.462,1.707,.68,steel,.014)
      box(g,.052,.087,.01,.507,1.736,.713,ink)
      box(g,.069,.028,.024,.429,1.703,.721,trim)
      box(g,.237,.055,.028,.439,1.858,.647,mint)
    }
    if(!stacked||k===1){
      const y=stacked?2.391:1.706,running=stacked?j===2:active
      panel(g,.876,.137,stacked?0:-.149,y,.663,ctrl,0,0,.186)
      box(g,.061,.026,.037,stacked?.393:-.485,y+.103,.662,running?red:green)
      panel(g,.156,.156,-w*.365,.448,.617,number)
      if(!running)box(g,.168,.102,.018,stacked?.199:.05,y,.665,ink)
    }
  }
  for(let i=0;i<7;i++)box(g,.087,.022,.029,-.289+i*.097,.314,.604,trim)
  const ductStart=h+.078
  cyl(g,.087,3.34-ductStart,w*.33,(ductStart+3.34)/2,-.298,trim,12)
}
function trolley(p,x,z,rot){
  const g=group(p,x,0,z);g.rotation.y=rot
  const r=.011
  for(const j of [-1,1])for(const k of [-1,1]){
    const a=.314*j,b=.202*k
    cyl(g,.048,.033,a,.184,b,coal,12).rotation.z=HALF
    rod(g,[a,.186,b],[a,.824,b],r,steel)
  }
  box(g,.652,.032,.432,0,.416,0,steel)
  for(let j=0;j<5;j++){
    const h=.451+j*.091
    for(const s of [-1,1]){
      rod(g,[-.318,h,s*.206],[.318,h,s*.206],r,steel,6)
      rod(g,[s*.318,h,-.206],[s*.318,h,.206],r,steel,6)
    }
  }
  for(const s of [-1,1])for(let j=-3;j<=3;j++)rod(g,[j*.081,.426,s*.206],[j*.081,.828,s*.206],.008,steel,5)
  for(const [i,tint] of [paper,'#7d9cae',mint].entries())box(g,.538,.123,.321,0,.493+i*.122,0,tint,.041).rotation.y=i*.052
}
function kiosk(p,x,z){
  const g=group(p,x,.129,z);g.rotation.y=HALF
  box(g,1.139,1.801,.651,0,.91,0,sea,.047)
  box(g,1.038,1.643,.123,0,.936,.335,ivory,.021)
  panel(g,.941,.223,0,1.58,.403,badge('両替 ・ 洗剤','','#206373',paper,{ratio:4}),0,0,.32)
  box(g,.931,.468,.074,0,1.15,.434,ink)
  for(let i=0;i<5;i++){
    const x=-.349+i*.174
    panel(g,.159,.229,x,1.19,.474,soapPacket)
    box(g,.129,.027,.031,x,1.049,.476,green)
    box(g,.121,.073,.049,x,.812,.421,trim,.018)
    box(g,.079,.041,.033,x,.812,.454,i===3?red:lit)
  }
  box(g,.443,.169,.04,-.225,.603,.413,ink)
  box(g,.353,.027,.04,-.225,.637,.452,steel)
  box(g,.168,.203,.055,.318,.559,.411,steel)
  box(g,.086,.025,.033,.321,.567,.452,coal)
  box(g,.813,.146,.055,0,.261,.417,ink)
  box(g,.823,.053,.092,0,.197,.451,steel)
}

function counter(p,x,z){
  const g=group(p,x,.129,z)
  box(g,2.473,.081,1.174,0,.783,0,'#c9a67d',.026)
  box(g,2.341,.054,1.148,0,.718,0,teal)
  for(const a of [-1,1])for(const b of [-1,1])cyl(g,.033,.749,a*1.073,.378,b*.432,steel,10)
  box(g,2.265,.038,.927,0,.214,0,tile)
  for(let i=0;i<3;i++){
    const m=[mint,ivory,lemon][i]
    const towel=group(g,-.693,.876+i*.104,.161);towel.rotation.y=.112*i
    box(towel,.557,.105,.446,0,0,0,m,.025)
    box(towel,.487,.014,.012,0,-.011,.226,ivory)
    const X=.576+.219*i
    box(g,.189,.277,.116,X,.962,-.203,paper)
    panel(g,.181,.268,X,.962,-.142,soapPacket)
  }
  // Laundry baskets stacked under the table.
  for(const a of [-.485,.485])for(let i=0;i<3;i++){
    const y=.343+.078*i
    cyl(g,.261,.009,a,y-.106,0,sea,12).scale.z=.815
    const body=mesh(g,new T.CylinderGeometry(.336,.258,.233,12,1,true),a,y,0,tubWall)
    body.scale.set(1,.948,.815)
    const lip=mesh(g,ring,a,y+.11,0,mint)
    lip.rotation.x=HALF;lip.scale.set(1.067,.869,.545)
  }
}
function waiting(p){
  const g=group(p,-3.799,0,-2.427);g.rotation.y=HALF
  for(const j of [-1,1])for(const i of [-1,1])cyl(g,.022,.37,j*.802,.319,i*.224,steel)
  box(g,2.048,.068,.523,0,.487,0,ink)
  for(let i=-1;i<=1;i++){
    const x=i*.697,tint=i?sea:'#c88436'
    box(g,.659,.111,.625,x,.567,0,tint,.044)
    box(g,.659,.503,.096,x,.829,-.254,tint,.039).rotation.x=-.076
    for(const a of [-1,1]){
      box(g,.042,.443,.044,x+.214*a,.722,-.311,steel).rotation.x=-.076
      box(g,.039,.046,.161,x+.214*a,.505,-.26,steel)
    }
  }
  // Left-behind pocket book.
  box(g,.224,.035,.155,.724,.64,.039,paper).rotation.y=-.23
  panel(g,.148,.224,.724,.661,.039,travelPrint(3),Math.PI*.5-.23,-HALF)
}
function lamps(ctx,p,n){
  for(const z of [-1.447,-4.517,-7.869])for(const u of [-2.416,1.893]){
    box(p,1.617,.117,.339,u,3.276,z,trim)
    box(p,1.53,.064,.293,u,3.193,z,cold)
    const [x,b]=n.at(u,z)
    ctx.lamp(x,2.579,b,'#dcffef',1.396,4.317,1.237)
  }
  const [a,b]=n.at(.342,.608)
  ctx.lamp(a,2.584,b,'#8ee9e9',1.55,5.83)
}
function windows(ctx,g,p,n){
  const m=metal('#566575',.373,.447)
  const door=0,room=.789
  for(const s of [-1,1]){
    const W=w*.5-room-.116,x=s*(room+W*.5)
    box(g,W-.045,2.028,.022,x,1.323,.028,glassDoor)
    box(g,W-.021,.235,.136,x,.212,.036,s===1?sea:teal)
    for(let i=0;i<3;i++)box(g,.079,2.597,.107,s*(room+W*i/2),1.389,.041,m)
    for(const y of [.321,1.031,2.358])box(g,W-.011,.064,.087,x,y,.053,m)
    box(g,W-.017,.054,.061,x,.877,.042,mint)
    n.block(x,.073,W,.104,-.133,2.781)
  }
  board(g,1.021,.73,2.803,1.421,.085,menu,0,.294,menu,ivory,.037)
  panel(g,1.38,.271,-2.541,1.222,.054,badge('年中無休','OPEN 24 HOURS',teal,paper,{ratio:5.2}),0,0,.354)
  board(g,1.359,.28,0,2.528,.123,badge('いらっしゃいませ','',mint,blue,{ratio:5.06}),0,.491)
  const leaf=group(p,door,0,-.132)
  for(const s of [-1,1])box(leaf,.055,2.316,.09,s*(room-.012),1.27,0,m)
  for(const y of [.168,1.011,2.371])box(leaf,room*2,.076,.087,0,y,0,m)
  box(leaf,room*2-.041,2.197,.028,0,1.26,0,glassDoor)
  panel(leaf,.283,.154,-.539,1.168,.021,badge('自動','',teal,paper,{ratio:1.85}),0,0,.264)
  panel(leaf,.723,.092,.033,1.012,.047,badge('←   A U T O','',mint,blue,{ratio:7.25}),0,0,.222)
  slider(ctx,site,leaf,{width:1.587,amount:-1.582,height:2.368,label:'洗濯屋の引戸'})
  box(g,w-.213,.471,.169,0,2.545,.015,sea)
  box(g,w+.042,.182,1.482,0,2.871,.664,teal)
  box(g,w+.077,.089,.087,0,2.771,1.39,mint)
  box(g,w+.018,1.232,.177,0,3.463,.155,teal)
  panel(g,8.815,1.181,0,3.466,.254,masthead,0,0,.717)
  const side=group(g,4.26,3.814,.713);side.rotation.y=HALF
  board(side,1,1.755,0,0,0,badge('洗濯','',lemon,teal,{ratio:.567,vertical:true}),0,.593,true,teal)
  for(const i of [-3.032,0,3.032])box(g,1.725,.041,.126,i,2.775,.986,lit)
  for(const s of [-1,1]){
    box(g,.181,3.269,.331,s*(w/2-.107),1.752,.044,teal)
    n.block(s*(w/2-.107),.034,.19,.313)
  }
  box(g,2.842,.018,.813,0,.147,-.513,teal)
  panel(g,1.461,.343,0,.158,-.497,badge('MI D O R I','',teal,mint,{ratio:4.29}),0,-HALF)
}
export function laundry(ctx){
  const p=group(ctx.root,site[0],0,site[2]);p.rotation.y=Math.PI;p.name='緑町 ・ 洗濯屋'
  const g=group(p),n=ctx.nav.local(site,'洗濯屋')
  box(g,w+.048,.192,d+.451,0,.037,-d*.5+.124,tile)
  n.floor(0,-d/2+.135,w,d+.457,.133,'tile')
  for(let i=0;i<15;i++)for(let j=0;j<15;j++){
    const c=i<1||i===14||j<1||j===14?sea:(i+j)%2?tile:'#d4e3d6'
    box(g,.591,.012,.598,(i-7)*.598,.133,-.302-j*.609,c)
  }
  for(const s of [-1,1]){
    const u=s*(w/2-.081)
    box(g,.162,3.351,d,u,1.738,-d*.5,ivory)
    box(g,.195,.571,d-.029,u,.421,-d*.5,teal)
    box(g,.204,.044,d-.029,u,.743,-d*.5,sea)
    n.block(u,-d*.5,.195,d,-.129,3.361)
    box(g,.234,.167,d-.029,u,3.148,-d*.5,trim)
    for(let i=0;i<3;i++){
      const side=group(g,s*(w/2-.003),0,-1.554-i*3)
      side.rotation.y=s*HALF
      box(side,2.379,1.214,.052,0,2.233,.023,trim)
      box(side,2.241,1.111,.039,0,2.233,.064,lit)
      for(let j=-2;j<=2;j++)box(side,.042,1.108,.042,j*.449,2.233,.096,trim)
    }
  }
  box(g,w+.022,3.362,.175,0,1.732,-d,ivory)
  n.block(0,-d,w,.195,-.23,3.355)
  for(const x of [-2.233,.279,2.783]){
    const a=group(g,x,0,-d-.337);a.rotation.y=Math.PI
    ac(a,0,.529,0,1.4)
    n.block(x,-d-.327,1.344,.631)
    for(const b of [-.316,.316])cyl(g,.061,3.529,x+b,1.74,-d-.181,trim,8)
  }
  box(g,w+.116,.176,d+.353,0,3.417,-d*.5,warm)
  for(let j=0;j<13;j++)box(g,.035,.029,d-.09,(j-6)*.67,3.321,-d*.5,tile)
  box(g,w+.152,.246,d+.44,0,3.624,-d*.5,teal)
  box(g,w+.179,.051,d+.492,0,3.747,-d*.5,mint)
  for(const a of [-1,1])box(g,1.774,.546,1.382,2.374*a,4.041,-5.989,trim)
  n.cover(0,-d*.5,w,d,3.377,-.12,'laundry')
  n.cover(0,.671,w,1.386,2.817)
  windows(ctx,g,p,n)
  lamps(ctx,g,n)
  for(let j=0;j<5;j++)washer(ctx,g,-3.252+j*1.336,-8.309,j)
  n.block(-.58,-8.29,6.704,1.575,-.02,2.354)
  for(let j=0;j<6;j++)washer(ctx,g,3.583,-1.45-j*1.046,j,true)
  n.block(3.52,-4.102,1.568,6.311,-.031,2.848)
  box(g,6.784,.559,.813,-.575,2.87,-8.653,teal)
  board(g,4.923,.397,-.564,2.874,-8.199,badge('洗濯・乾燥機    WASH ＋ DRY','','#20606e',paper,{ratio:11.7}),0,.449)
  box(g,.237,.286,.137,-.441,2.714,-.083,teal)
  clockFace(ctx,g,-.441,2.714,-.166,.221,Math.PI)
  box(g,.79,.492,.168,2.917,1.935,-9.008,teal)
  counter(g,.232,-4.161)
  n.block(.232,-4.161,2.492,1.197,-.171,1.473)
  waiting(g)
  n.block(-3.812,-2.411,.703,2.154,-.021,1.367)
  for(let i=0;i<3;i++)board(g,.537,.813,-4.34,1.965,-1.488-.75*i,travelPrint(i),HALF,.195)
  board(g,1.347,.98,-4.344,1.871,-4.346,menu,HALF,.367)
  kiosk(g,-3.851,-5.685)
  n.block(-3.843,-5.685,.944,1.213,-.21,2.077)
  trolley(g,1.946,-6.863,.436)
  n.block(1.956,-6.863,.79,.536,-.181,.873)
  trolley(g,-3.721,-6.928,.046)
  n.block(-3.721,-6.928,.68,.488,-.181,.884)
  pot(g,-3.681,0,.783,.867,1)
  pot(g,3.973,0,.758,.598,4)
  for(const x of [-3.681,3.973])n.block(x,.77,.469,.471,-.223,1.124)
  freeze(g)
  ctx.land.rect(-53.351,-43.245,13.512,26.41,'paver')
}

