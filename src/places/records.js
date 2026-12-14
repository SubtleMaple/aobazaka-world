import * as T from 'three'
import {group,box,mesh,rod,cyl,cable,panel,paint,random,metal,freeze,HALF,glow} from '../kit.js'
import {badge,board,practical,rectangle,text} from '../world/graphics.js'
import {wood,brass} from '../world/joinery.js'
import {clockFace} from '../world/clocks.js'
import {pot} from '../world/shopkit.js'
import {wetGlass} from '../render/weather.js'
import {slider} from '../player/doors.js'
import {albums,record,recordLogo} from './record-sleeves.js'

const site=[-18.76,0,16.37,2],W=9.766,D=8.331,H=3.073,Y=.119
const pi=Math.PI,r=random(9273)
const woods=[wood('#935731'),wood('#a66a40'),wood('#af7246')]
const teak=woods[0],dark=wood('#613628'),cherry=wood('#a4643f',true)
const brass2=metal('#d99e42',.281,.431),steel=metal('#b8bbbf',.423,.482),cloth='#72271e'
const charcoal='#312f31',ink='#17191f',khaki='#e2b172',moss='#244345',orange='#d84d23',jade='#287067'
const paper='#fff0c9',silk='#f4dbad',yellow='#edb73a',cream='#dec8aa',shade='#6a442a'
const warm=practical('#ffdc90',1.943),tube=practical('#ffefcc',2.341),red=practical('#ff563a',1.961)
const chartreuse=practical('#a0ffce',.932),steelBlue='#384455'
const spines=['#a64a36',silk,moss,ink,orange,'#214473',khaki,cream,'#ded5ba','#657871','#714b44',paper]
const tag=(title,desc)=>badge(title,desc,yellow,ink,{ratio:4.034,rim:false})
const genre=['JAZZ','ボサノヴァ','歌謡曲','ピアノ','日本のロック','クラシック','輸入盤','フォーク','シティポップ','サウンドトラック']
const smallTags=genre.map((name,i)=>tag(name,'A O B A   /   0'+(i+1)))
const hot=paint(288,102,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#501d1b')
  rectangle(c,11,10,w-22,h-20,'#d74724')
  text(c,'本 日 入 荷',143,48,51,paper,238)
})
const notes=paint(211,211,(c,w,h)=>{
  rectangle(c,0,0,w,h,silk)
  rectangle(c,8,8,195,56,moss)
  text(c,'AOBA   STEREO',106,37,21,paper,162)
  for(const u of [10,108]){
    for(let k=0;k<11;k++)rectangle(c,u,78+k*8,56+23*Math.sin(k*1.371),3,shade)
  }
  text(c,'A  •  33⅓    MICROGROOVE',104,189,12,charcoal,177)
})
function sleeve(p,x,y,z,k,side=.326,lean=0){
  const q=group(p,x,y,z);q.rotation.x=lean
  const i=((k%12)+12)%12
  box(q,side,.993*side,.027,0,0,0,spines[i])
  panel(q,side*.978,side*.981,0,0,.0155,albums[i],0,0,.207)
  if(side>.45)panel(q,side*.92,side*.929,0,0,-.0155,notes,pi,0,.112)
  return q
}
function shell(ctx,p,root,n){
  const sheet=wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity)
  n.cover(0,-D*.5,W,D,H,-.227,'records')
  n.cover(.041,.572,W,1.159,2.704)
  box(p,W+.061,.107,D+.034,0,.053,-D*.5,shade)
  box(p,W+.067,.096,D+.072,0,H-.036,-D*.5,cream)
  box(p,W-.039,.017,D-.022,0,Y-.011,-D*.5,teak)
  n.floor(0,-D*.5+.13,W,D+.298,Y,'wood')
  for(let i=0;i<49;i++){
    const x=W*((i+.5)/49-.5)
    box(p,W/49-.006,.019,D-.007,x,Y-.008,-D*.5,woods[(i+i%5)%3])
    for(let j=0;j<4;j++)box(p,W/49-.011,.009,.008,x,Y-.001,-.97-j*2.067+(i%4)*.23,dark)
  }
  for(const s of [-1,1]){
    const x=s*(W/2-.048)
    // Keep the inner lining in place and recess the wall 4 mm behind
    // the shop fascia, clear of the neighbouring frontage.
    box(p,.112,H-.017,D,x-s*.012,H/2,-D/2,'#bf7347')
    n.block(x,-D/2,.166,D,-.218,H)
    for(let i=0;i<31;i++)box(p,.033,2.901,.254,x-s*.082,1.577,-.172-.262*i,i%3?cherry:teak)
    for(let i=0;i<5;i++)box(p,.126,H,.137,x-s*.088,1.587,-i*2.036,dark)
  }
  box(p,W+.015,H,.246,0,H/2,-D+.126,dark)
  n.block(0,-D+.126,W,.246,-.11,H)
  box(p,W-.218,2.622,.038,0,1.493,-D+.265,moss)
  for(let i=0;i<6;i++){
    const v=-.439-i*1.463
    box(p,W-.143,.119,.121,0,2.947,v,dark)
    if(i%2===1)for(let j=-2;j<=2;j++){
      const x=j*1.89
      cyl(p,.024,.32,x,2.826,v,ink,7)
      cyl(p,.126,.109,x,2.684,v,ink,11)
      mesh(p,new T.CylinderGeometry(.127,.228,.146,12),x,2.577,v,[jade,cloth,orange][(i+j+2)%3])
      cyl(p,.217,.019,x,2.497,v,warm,12)
      cyl(p,.067,.062,x,2.475,v,tube,10)
    }
  }
  for(const s of [-1,1]){
    const a=.793,b=W*.5,u=s*(a+b)*.5,w=b-a
    box(p,w,.494,.195,u,.247,0,dark)
    box(p,w-.034,.381,.176,u,2.507,0,teak)
    n.block(u,0,w,.208,-.23,H)
    mesh(p,new T.PlaneGeometry(w-.151,1.943),u,1.397,-.047,sheet)
    for(const y of [.482,1.986,2.341])box(p,w-.012,.066,.204,u,y,.013,dark)
    for(let i=0;i<4;i++)box(p,.086,2.571,.21,s*(a+(b-a)*i/3),1.347,.03,trimColor)
    box(p,w-.039,.412,.612,u,.538,-.384,teak)
    box(p,w-.015,.053,.637,u,.747,-.384,dark)
    for(let i=-3;i<=3;i++){
      sleeve(p,u+i*.514,1.008,-.337,i+4+(s>0?5:0),.471,-.129)
      sleeve(p,u+i*.514,1.523,-.481,i+6+(s>0?2:0),.468,-.119)
    }
    box(p,w-.061,.562,.212,u,.982,-.56,trimColor)
    box(p,w-.024,.037,.337,u,1.273,-.486,trimColor)
    for(const j of [-1,1])box(p,.053,.931,.126,u+j*1.612,1.097,-.631,dark)
    n.block(u,-.309,w,.815,-.129,1.478)
    box(p,w-.133,.037,.089,u,1.944,-.131,tube)
    if(s>0){
      board(p,.829,.307,3.419,1.593,.139,hot,0,.667,true,trimColor,.039)
      for(const d of [-1,1]){
        cyl(p,.011,.337,3.419+d*.301,1.823,.149,ink,6)
        box(p,.042,.048,.068,3.419+d*.301,1.985,.124,dark)
      }
    }
  }
  box(p,1.684,.384,.194,0,2.462,0,dark)
  box(p,1.871,.11,.484,0,.059,.164,gray)
  for(const x of [-.763,.763])box(p,.083,2.353,.236,x,1.24,.041,trimColor)
  const leaf=group(root,0,0,.217)
  for(const u of [-.698,.698])box(leaf,.084,2.202,.084,u,1.214,0,dark)
  for(const y of [.153,.583,1.213,2.272])box(leaf,1.431,.081,.094,0,y,0,dark)
  box(leaf,1.297,.422,.074,0,.369,0,teak)
  for(let i=-4;i<=4;i++)box(leaf,.035,.278,.027,i*.136,.343,.048,dark)
  mesh(leaf,new T.PlaneGeometry(1.368,1.692),0,1.426,0,sheet)
  for(const d of [-1,1]){
    rod(leaf,[.611,.938,d*.085],[.611,1.399,d*.085],.022,brass)
    for(const y of [.955,1.381])rod(leaf,[.611,y,d*.085],[.699,y,d*.025],.017,brass)
  }
  cyl(leaf,.025,.084,.256,1.876,.024,brass2,10).rotation.x=HALF
  board(leaf,.477,.196,.256,1.514,.079,badge('O P E N','',jade,paper,{ratio:2.395}),0,.318,true,trimColor,.042)
  for(const x of [.068,.442])rod(leaf,[.256,1.876,.058],[x,1.619,.071],.009,brass2,5)
  slider(ctx,site,leaf,{width:1.469,amount:-1.549,offset:.035,depth:.091,height:2.386,label:'青葉レコード'})
  box(p,1.882,.019,1.061,0,Y+.01,-.841,moss)
  panel(p,1.698,.557,0,Y+.022,-.834,badge('AOBA RECORDS','MUSIC  FOR  YOUR  DAYS',moss,paper,{ratio:3.086}),0,-HALF,.166)
}
const trimColor='#522c27',gray='#8f8276'
function front(ctx,p,n){
  const gold=practical('#ffba36',1.398)
  box(p,W+.108,.143,1.026,0,2.376,.498,cloth)
  box(p,W+.173,.782,.238,0,2.824,.867,orange)
  box(p,W+.038,.714,.104,0,2.824,1.005,khaki)
  board(p,4.511,.789,0,2.821,1.05,recordLogo,0,.537,true,trimColor,.102)
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=s*(2.652+i*.304)
      const a=group(p,x,2.827,1.069)
      for(const [k,col] of [[.217,cloth],[-.217,orange]])box(a,.235,.036,.024,0,k,0,col)
      box(a,.124,.298+.08*Math.cos(i),.035,0,0,.003,i%2?moss:cloth)
    }
    for(const i of [0,1,2]){
      box(p,.061,.131,1.102,s*(1.11+i*1.74),2.296,.517,dark)
      box(p,1.112,.073,.122,s*(.689+i*1.487),2.273,.747,warm)
    }
    pot(p,s*4.451,0,.519,.809,s+3)
    n.block(s*4.451,.519,.462,.479,-.1,1.398)
  }
  const x=4.384,z=1.206
  board(p,.735,1.719,x,3.647,z,badge('レコード','',moss,paper,{ratio:.466,vertical:true}),HALF,.917,true,dark,.163)
  for(const y of [3.189,4.423])box(p,.097,.079,1.074,x,y,.578,ink)
  const disc=group(p,x,4.893,z);disc.rotation.y=HALF
  cyl(disc,.409,.175,0,0,0,ink,32).rotation.x=HALF
  cyl(disc,.238,.177,0,0,0,gold,27).rotation.x=HALF
  cyl(disc,.069,.186,0,0,0,cloth,16).rotation.x=HALF
  const curb=group(p,-1.633,0,.919);curb.rotation.y=-.31
  for(const s of [-1,1]){
    box(curb,.078,1.169,.064,s*.348,.574,-.048,trimColor)
    box(curb,.093,.055,.393,s*.348,.026,-.06,trimColor,.012)
  }
  board(curb,.697,.928,0,.694,0,albums[1],0,.252,true,trimColor,.079)
  board(curb,.714,.189,0,.362,.053,hot,0,.426,false,dark,.046)
  n.block(-1.633,.919,.763,.471,-.18,1.233)
  for(const u of [-2.853,0,3.495]){
    const [x,z]=n.at(u,1.24)
    ctx.lamp(x,2.131,z,'#ffbf72',1.337,4.291,1.264)
    glow(p,u,2.641,1.212,3.136,'#fc9b41',.128)
  }
}


function rack(p,x,z,n,angle=0,depth=1.273){
  const g=group(p,x,0,z);g.rotation.y=angle
  const w=n*.389+.094
  box(g,w-.171,.111,depth-.142,0,Y+.055,0,ink)
  box(g,w,.694,depth,0,.552,0,teak)
  for(const s of [-1,1]){
    for(const h of [.265,.68])box(g,w-.028,.038,.049,0,h,(depth*.5+.013)*s,dark)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*.389
      const face=group(g,u,.557,(depth*.5+.006)*s);face.rotation.y=s>0?0:pi
      for(let i=0;i<11;i++)box(face,.028,.377,.028,i*.031-.155,-.085,.006,spines[Math.floor(r()*spines.length)])
      box(face,.364,.074,.043,0,.228,0,dark)
      const a=tag('LP   '+(j+1),'A–B')
      panel(face,.249,.071,0,.23,.024,a,0,0,.063)
    }
  }
  box(g,w+.121,.077,depth+.062,0,.919,0,dark)
  for(let i=0;i<=n;i++)box(g,.037,.271,depth+.016,(i-n*.5)*.389,1.082,0,cherry)
  const rows=depth>1?2:1
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*.389
    for(let i=0;i<rows;i++){
      const b=group(g,u,.9575,depth*((i+.5)/rows-.5))
      if(!i&&rows>1)b.rotation.y=pi
      box(b,.363,.129,.041,0,.064,.29,dark)
      const k=Math.floor(r()*albums.length)
      const nSpines=12+Math.floor(r()*7)
      for(let s=0;s<nSpines;s++){
        const color=spines[Math.floor(r()*spines.length)]
        // The lower corner, rather than the centre, rests on the bin floor.
        const offset=r()*.0006,lean=.152+r()*.004
        const y=(.323*Math.cos(lean)+.019*Math.sin(lean))*.5
        box(b,.339,.323,.019,0,y,-.196+.021*s+offset,color).rotation.x=-lean
      }
      sleeve(b,0,.165,.021*nSpines-.164,k,.334,-.157)
      box(b,.345,.446,.018,0,.222,-.247,silk)
      panel(b,.324,.081,0,.392,-.235,smallTags[(k+j+i)%10],0,0,.159)
    }
  }
  return w
}
function bookcases(p,n){
  const w=6.199
  for(const s of [-1,1]){
    const g=group(p,s*4.638,0,-4.223);g.rotation.y=s<0?HALF:-HALF
    box(g,w,2.638,.081,0,1.438,.041,charcoal)
    for(let i=-4;i<=4;i++)box(g,.064,2.521,.321,i*.754,1.433,.173,cherry)
    for(let j=0;j<=5;j++){
      const h=.245+j*.476
      box(g,w+.025,.043,.341,0,h,.161,teak)
      if(j===5)continue
      if(j===4||j===2)box(g,w,.019,.036,0,h-.03,.306,warm)
      for(let k=0;k<8;k++){
        const u=(k-3.5)*.754
        if(j===0||j===1&&k%3===1){
          for(let i=-10;i<=10;i++){
            const tint=spines[Math.floor(r()*spines.length)]
            const hgt=.306+r()*.062
            const z=.206+.013*r()
            box(g,.031,hgt,.249,u+i*.032,h+.0215+hgt*.5,z,tint)
            if(i%3===0)box(g,.029,.053,.008,u+i*.032,h+.118,z+.1265,ink)
          }
        }else{
          const index=Math.floor(r()*12)
          for(const a of [-1,1])sleeve(g,u+.169*a,h+.187,.214,index+(a>0?2:0),.333,-.158)
        }
      }
    }
    box(g,w-.046,.231,.287,0,2.758,.203,charcoal)
    for(let i=-2;i<=2;i++)panel(g,1.062,.192,i*1.114,2.767,.35,smallTags[i+2+(s>0?0:5)],0,0,.177)
    n.block(s*4.545,-4.223,.609,w,-.18,2.715)
    for(let j=0;j<2;j++){
      const v=-2.445-j*2.303
      const width=rack(p,s*1.893,v,5)
      n.block(s*1.893,v,width+.044,1.324,-.129,1.394)
    }
  }
}
function speak(p,x,y,z,size){
  const g=group(p,x,y,z);g.scale.setScalar(size)
  box(g,.612,1.029,.486,0,.512,0,teak,.017)
  box(g,.572,.982,.045,0,.512,.237,ink)
  for(const [h,r] of [[.359,.238],[.782,.138]]){
    cyl(g,r,.049,0,h,.259,steel,24).rotation.x=HALF
    cyl(g,r-.012,.056,0,h,.267,ink,24).rotation.x=HALF
    mesh(g,new T.TorusGeometry(r*.829,.025,6,28),0,h,.299,charcoal)
    mesh(g,new T.SphereGeometry(r*.583,15,10),0,h,.318,steelBlue).scale.z=.356
    cyl(g,r*.28,.061,0,h,.341,ink,19).rotation.x=HALF
  }
  box(g,.143,.036,.023,.164,.066,.266,brass)
}
function amp(p,x,y,z,light){
  box(p,.634,.184,.481,x,y+.09,z,ink,.018)
  box(p,.601,.147,.021,x,y+.094,z+.246,steel)
  for(const s of [-1,1]){
    box(p,.117,.083,.021,x-.11+s*.066,y+.109,z+.261,ink)
    box(p,.096,.057,.011,x-.11+s*.066,y+.113,z+.276,light)
    box(p,.007,.041,.016,x-.11+s*.066,y+.107,z+.286,ink).rotation.z=s*.331
    cyl(p,.041,.058,x+.191+s*.067,y+.086,z+.277,steel,11).rotation.x=HALF
  }
  for(let j=0;j<6;j++)box(p,.022,.013,.016,x+j*.024-.184,y+.044,z+.259,ink)
}
function listening(ctx,root,p,n){
  box(p,5.334,.901,.827,0,.568,-6.66,teak)
  for(let i=-19;i<=19;i++)box(p,.106,.687,.056,i*.134,.551,-6.225,i%3?cherry:teak)
  box(p,5.524,.13,1.087,0,1.03,-6.664,dark)
  box(p,5.512,.032,1.071,0,1.092,-6.669,teak)
  for(const y of [.218,.988])box(p,5.423,.041,.063,0,y,-6.176,brass)
  board(p,1.521,.292,0,.623,-6.181,badge('試 聴 コ ー ナ ー','LISTENING   •   33⅓   RPM',moss,paper,{ratio:5.241}),0,.663,false,ink,.038)
  n.block(0,-6.66,5.526,1.106,-.13,1.842)
  for(const s of [-1,1]){
    speak(p,s*2.198,1.107,-6.851,.913)
    speak(p,s*3.412,.123,-7.656,1.84)
    n.block(s*3.412,-7.676,1.193,.961,-.215,2.11)
    amp(p,s*1.412,1.109,-6.693,s>0?warm:chartreuse)
    for(const k of [-1,1])box(p,.053,.022,.389,s*1.412+k*.237,1.298,-6.693,ink)
    amp(p,s*1.412,1.308,-6.693,s>0?chartreuse:warm)
    for(const k of [-1,1])cyl(p,.016,.221,s*1.428,2.904,-7.573+k*.279,ink,7)
    box(p,.657,.081,.793,s*1.428,2.778,-7.573,ink)
    box(p,.578,.053,.585,s*1.428,2.715,-7.557,warm)
  }
  box(p,5.763,.478,.35,0,2.356,-7.877,teak)
  board(p,2.795,.501,0,2.359,-7.663,recordLogo,0,.651)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)sleeve(p,s*(1.712+.466*j),2.362,-7.699,3+j+(s>0?0:4),.428)
  }
  for(let j=-5;j<=5;j++){
    sleeve(p,.486*j,1.734,-7.891,j+6,.476)
    box(p,.483,.044,.287,j*.486,1.476,-7.919,dark)
  }
  const state=ctx.jukebox={selection:0,count:0,x:site[0],z:site[2]+6.39,y:1.26}
  const names=['等潮来','夜行急车','八月午后']
  const albumStand=group(root,-.719,1.103,-6.573)
  box(albumStand,.452,.067,.289,0,.039,0,trimColor)
  box(albumStand,.338,.426,.061,0,.214,-.008,trimColor).rotation.x=-.122
  const covers=Array.from({length:3},(_,i)=>{
    const cover=sleeve(albumStand,0,.286,.029,i,.431,-.119)
    cover.visible=i===0
    return cover
  })
  const a=group(p,.062,1.109,-6.529)
  box(a,.829,.156,.663,0,.078,0,ink,.028)
  box(a,.822,.04,.652,0,.157,0,steel,.018)
  cyl(a,.251,.053,-.099,.199,0,charcoal,32)
  box(a,.143,.039,.081,.253,.182,.204,black)
  box(a,.097,.021,.059,.247,.201,.203,orange)
  cyl(a,.051,.126,.261,.232,-.205,steel,13)
  for(let i=0;i<3;i++)cyl(a,.021,.064,.174+i*.064,.193,.294,i===0?red:ink,9)
  const plate=group(root,-.037,1.344,-6.529)
  cyl(plate,.237,.022,0,0,0,ink,38)
  panel(plate,.476,.476,0,.012,0,record,0,-HALF,.193)
  cyl(plate,.009,.024,0,.02,0,steel,6)
  const arm=group(root,.323,1.396,-6.734);arm.rotation.y=.666
  rod(arm,[0,0,0],[-.188,-.009,.269],.009,steel,7)
  rod(arm,[-.188,-.009,.269],[-.237,-.011,.296],.009,steel,7)
  box(arm,.054,.033,.03,-.237,-.014,.296,black).rotation.y=.551
  cyl(arm,.003,.012,-.237,-.034,.296,steel,6)
  const headset=group(p,.874,1.168,-6.462)
  cyl(headset,.156,.034,0,-.043,0,charcoal,17)
  cyl(headset,.016,.49,0,.202,0,brass,8)
  rod(headset,[0,.446,0],[0,.446,.156],.019,ink)
  mesh(headset,new T.TorusGeometry(.178,.023,7,24,pi),0,.264,.096,ink)
  for(const s of [-1,1]){
    cyl(headset,.103,.063,s*.164,.215,.096,charcoal,12).rotation.z=HALF
    cyl(headset,.079,.071,s*.178,.215,.096,brass,12).rotation.z=HALF
  }
  cyl(p,.023,.042,1.46,1.394,-6.425,brass,10).rotation.x=HALF
  cable(headset,[[.189,.146,.135],[.192,.015,.222],[.232,-.024,.306],[.396,-.011,.283],[.586,.156,.156],[.586,.226,.053]],.009,ink,21)
  clockFace(ctx,root,3.558,2.512,-7.971,.284,0,'青葉レコード')
  const action={id:'vinyl',x:state.x,z:state.z,y:Y,radius:1.861,hint:'',tip:'',run(){
    state.selection=(state.selection+1)%4;state.count++
    action.tip=state.selection?'正在播放 · '+names[state.selection-1]:'唱针已抬起'
  }}
  ctx.actions.push(action)
  ctx.update.push((t,dt)=>{
    const value=state.selection
    action.hint=value===0?'试听唱片':value===3?'停止播放':'换一张 · '+names[value]
    if(value)plate.rotation.y-=dt*pi*10/9
    arm.rotation.y=T.MathUtils.damp(arm.rotation.y,value?-.11:.666,5.34,dt)
    arm.rotation.x=-.058*Math.min(1,Math.abs(arm.rotation.y+.11)*9)
    covers.forEach((cover,i)=>cover.visible=i===Math.max(value-1,0))
  })
}
const black='#212224'
export function records(ctx){
  const root=group(ctx.root,...site.slice(0,3)),p=group(root),stock=group(root)
  root.name='青葉レコード・試聴室'
  root.rotation.y=pi
  const n=ctx.nav.local(site,'青葉レコード')
  shell(ctx,p,root,n)
  front(ctx,p,n)
  bookcases(stock,n)
  listening(ctx,root,stock,n)
  for(const v of [-1.917,-4.842,-7.13])for(const u of [-3.455,0,3.455]){
    const [x,z]=n.at(u,v)
    ctx.lamp(x,2.109,z,u===0?'#ffda9d':'#ffba71',1.566,4.527,1.224)
  }
  freeze(p);freeze(stock);ctx.dry(stock)
  ctx.range(stock,site[0],site[2]+3.533,37)
  ctx.range(root,site[0],site[2],83)
}

