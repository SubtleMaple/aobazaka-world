import * as T from 'three'
import {box,cyl,rod,mesh,group,cable,paint,panel,metal,freeze,HALF,random,glow} from '../../kit.js'
import {badge,text,board,glass,rectangle,circle,line,practical,travelPrint} from '../../world/graphics.js'
import {brass,oldGold,wood} from '../../world/joinery.js'
import {clockFace} from '../../world/clocks.js'
import {HILL_Y as base,TRAM_X as X,TRAM_Z as Z,TRAM_Y as level} from './plan.js'

const pi=Math.PI,tau=pi*2,dh=level-base
const iron=metal('#474544',.439,.416),steel=metal('#aaa79f',.358,.527),dark='#293032'
const cream='#eee1ba',white='#f6eacf',green='#21634f',deep='#143e35',mint='#9cb2a0'
const crimson='#aa3926',straw='#c99744',orange='#be5b35',ink='#232326',grey='#797570'
const warm=practical('#ffdd97',1.948),tube=practical('#fff3d1',1.314),ruby=practical('#ff4829',1.748)
const plum='#892d32',cherry=wood('#a06136',true),oak=wood('#905531'),darkOak=wood('#5e3b28')
const glassMat=glass('#98cfbf',.091)
const r=random(2014)
const trackW=16.34,platformZ=Z-1.254,platformBack=26.995,platformD=platformZ-platformBack
const door=4.327,doorWidth=1.284,halfLen=6.717
const site=[X,level,Z,0]
const wheel=new T.TorusGeometry(.294,.064,8,23)
const handle=new T.TorusGeometry(.087,.012,7,16)
const seatLeather=metal(plum,.653,.142)
const letters=badge('302','',green,cream,{ratio:2.32,rim:false})
const head=badge('水 ノ 宮','MIZUNOMIYA',ink,white,{ratio:3.173})
const station=paint(1356,483,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#f4e9cf');rectangle(c,14,15,w-28,h-30,'#233d38')
  rectangle(c,21,22,w-42,h-44,'#fbf0d4')
  text(c,'潮　見　坂',659,118,141,deep,713)
  text(c,'し お み ざ か',660,246,62,deep,616)
  text(c,'S H I O M I Z A K A',665,311,44,green,561)
  rectangle(c,21,356,w-42,106,green)
  text(c,'◀ 八 幡 口',212,411,55,white,358)
  text(c,'白 砂 浜 ▶',1146,411,55,white,358)
  circle(c,664,413,32,white);circle(c,664,413,20,orange)
  circle(c,141,138,76,orange)
  text(c,'S  5',141,141,60,white,111)
  text(c,'保存電停',1187,145,43,deep,211)
})
const lineMap=paint(1466,212,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#f5e7bd')
  rectangle(c,0,0,259,h,green)
  text(c,'潮 見 線',129,86,54,cream,224)
  text(c,'SHIOMI  LINE',129,151,24,white,205)
  const labels=['青葉坂','緑 町','翡翠川','八幡口','潮見坂','白砂浜','水ノ宮']
  line(c,[[314,119],[1381,119]],green,12)
  for(let j=0;j<labels.length;j++){
    const x=328+j*173
    circle(c,x,119,j===4?26:20,j===4?crimson:green)
    circle(c,x,119,10,cream)
    text(c,labels[j],x,54,41,j===4?crimson:deep,148)
    text(c,'S '+(j+1),x,171,27,deep,106,'center','Arial')
  }
})
const gauges=['km/h','MPa'].map((unit,index)=>paint(292,292,c=>{
  circle(c,146,146,145,'#d6b875');circle(c,146,146,138,'#2b2d26')
  circle(c,146,146,131,'#f6eccb')
  text(c,index?'空気圧':'速度計',146,86,17,ink,82)
  text(c,unit,146,195,23,ink,96,'center','Georgia')
  circle(c,146,146,13,ink)
  for(let j=0;j<=40;j++){
    const a=(j/40-.5)*pi*1.5,v=Math.sin(a),u=-Math.cos(a)
    const radius=j%5?114:100
    line(c,[[146+v*radius,146+u*radius],[146+v*128,146+u*128]],j>34?crimson:ink,j%5?2.39:5)
    if(j%5===0)text(c,index?(j/50).toFixed(1):''+(2*j),146+v*84,146+u*84,16,ink,34,'center','Arial')
  }
  line(c,[[155,137],[73,219]],crimson,6)
  circle(c,146,146,6,'#d9af63')
}))
const copper=metal('#7f5837',.476,.553)
function wheels(p){
  box(p,13.254,.198,2.319,0,.799,0,iron)
  box(p,13.157,.176,2.038,0,.652,0,dark)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*(4.133+k*.817)
      cyl(p,.132,1.477,x,.446,0,iron,11).rotation.x=HALF
      for(const q of [-1,1]){
        mesh(p,wheel,x,.456,q*.57,iron)
        cyl(p,.269,.13,x,.452,q*.594,dark,21).rotation.x=HALF
        cyl(p,.114,.18,x,.452,q*.647,iron,11).rotation.x=HALF
        box(p,.333,.242,.236,x,.437,q*.852,dark,.031)
      }
    }
    for(const q of [-1,1]){
      box(p,2.248,.156,.188,4.121*s,.587,q*.835,iron)
      box(p,1.284,.174,.309,4.121*s,.324,q*.826,grey)
      for(let j=0;j<5;j++)box(p,.691-j*.047,.039,.288,s*4.16,.387+.039*j,q*.991,iron)
    }
    box(p,1.874,.517,1.328,s*1.691,.51,0,grey)
    for(let i=-6;i<=6;i++)box(p,.056,.389,1.44,s*1.691+i*.123,.524,0,dark)
    cyl(p,.147,2.167,s*6.547,.56,0,dark,14).rotation.x=HALF
    box(p,.574,.226,.315,s*6.819,.526,0,ink,.027)
  }
}
function window(p,w,x,y,z,angle=0){
  const g=group(p,x,y,z)
  g.rotation.y=angle
  // Glazing is flush on the four timber window rails. The opening receives
  // light from both sides, and the far sea can be seen through the whole car.
  for(const s of [-1,1]){
    box(g,.041,1.098,.06,s*(w*.5-.013),0,.002,cherry)
    box(g,w,.058,.088,0,s*.516,0,oak)
  }
  box(g,w,.039,.076,0,.224,.007,darkOak)
  mesh(g,new T.PlaneGeometry(w-.04,1.009),0,0,0,glassMat)
  for(const v of [-.29,.36])box(g,.114,.03,.057,v*w,-.478,-.014,oldGold)
  return g
}
function front(ctx,p,n,s){
  const cab=group(p,s*halfLen,0,0);cab.rotation.y=s*HALF
  box(cab,2.382,.364,.154,0,.149,-.026,green,.04)
  box(cab,2.421,.47,.144,0,.515,-.016,green,.038)
  box(cab,2.448,.139,.187,0,.768,-.02,cream,.018)
  box(cab,2.431,.056,.182,0,.679,.015,straw,.019)
  box(cab,2.418,.57,.164,0,2.136,-.011,cream,.046)
  box(cab,2.449,.056,.218,0,2.389,-.011,green)
  box(cab,2.474,.09,.222,0,-.013,0,ink,.016)
  for(let i=-1;i<=1;i++){
    const x=i*.743
    window(cab,.715,x,1.352,.014)
    if(i!==0){
      rod(cab,[x-.251,1.784,.066],[x+.118,.992,.078],.013,ink,6)
      rod(cab,[x-.062,1.31,.083],[x+.278,.883,.082],.017,ink,6)
      cyl(cab,.139,.112,x,.452,.094,deep,16).rotation.x=HALF
      cyl(cab,.106,.066,x,.452,.158,cream,16).rotation.x=HALF
      cyl(cab,.082,.062,x,.452,.179,s===1?warm:ruby,17).rotation.x=HALF
      glow(cab,x,.452,.221,1.374,s===1?'#ffe298':'#ee6021',.461)
      box(cab,.463,.128,.068,x,-.146,.012,iron,.025)
    }
  }
  for(const u of [-1.146,-.375,.375,1.146])box(cab,Math.abs(u)>1?.149:.054,1.167,.126,u,1.344,0,cream)
  board(cab,1.111,.327,0,2.126,.097,head,0,.574,false,deep,.076)
  panel(cab,.617,.284,0,.448,.062,letters,0,0,.273)
  for(const u of [-.934,.934])box(cab,.329,.154,.03,u,2.107,.084,green)
  box(cab,2.446,.125,.262,0,-.228,.054,iron,.024)
  for(let k=-5;k<=5;k++)box(cab,.112,.221,.133,k*.193,-.404,-.125,iron)
  for(const s of [-1,1])rod(cab,[s*1.011,-.286,.096],[s*.954,-.559,-.139],.034,steel,7)
  // Brass master controller. Only the bell is live on the preserved car.
  box(cab,2.229,.761,.416,0,.384,-.272,darkOak)
  box(cab,2.288,.067,.514,0,.787,-.283,oak,.019)
  n.block(s*(halfLen-.326),0,.723,2.345,-.01,1.269)
  const console=group(cab,.586,.813,-.283)
  box(console,.463,.142,.334,0,.078,0,deep,.017)
  cyl(console,.133,.057,0,.163,0,steel,15)
  cyl(console,.066,.093,0,.218,0,brass,12)
  rod(console,[0,.241,0],[.203,.29,-.044],.026,brass)
  cyl(console,.032,.121,.214,.322,-.051,ink)
  for(const u of [-.42,-.77]){
    const dial=group(cab,u,.88,-.291);dial.rotation.x=-.993
    cyl(dial,.126,.155,0,.035,0,iron,16)
    cyl(dial,.106,.014,0,.116,0,cream,16)
    panel(dial,.213,.213,0,.126,0,gauges[u>-.6?0:1],pi,-HALF,.154)
  }
  for(let i=-1;i<=1;i++)cyl(cab,.042,.083,i*.107,.858,-.387,i===0?ruby:brass,10)
  const [x,z]=n.at(s*5.944,0)
  ctx.actions.push({id:'tram',x,z,y:level,radius:1.648,hint:'拉响旧电车铃',tip:'潮见坂 · 302 号保存电车',
    run(){ctx.events.push({id:'tram',x,y:level+1.084,z});ctx.tramBell[s]=0}})
}
function body(p,n){
  box(p,13.552,.153,2.426,0,-.083,0,deep)
  for(let j=-9;j<=9;j++)box(p,13.331,.021,.114,0,-.006,j*.123,j%3?oak:cherry)
  for(const s of [-1,1]){
    const z=s*1.162
    const g=group(p,0,0,z);g.rotation.y=s<0?pi:0
    box(g,13.373,.438,.123,0,2.178,0,cream)
    box(g,13.412,.041,.179,0,2.378,0,green)
    for(const [x,w,num] of [[0,7.37,8],[-5.845,1.727,2],[5.845,1.727,2]]){
      n.block(x,z,w,.131,-.341,2.352)
      box(g,w,.762,.127,x,.351,0,green)
      box(g,w-.012,.073,.154,x,.681,.022,straw)
      box(g,w-.021,.118,.164,x,.768,.012,cream)
      box(g,w-.018,.17,.111,x,1.914,0,cream)
      box(g,w,.733,.032,x,.397,-.086,cherry)
      for(let j=0;j<num;j++){
        const u=x+w*((j+.5)/num-.5)
        window(g,w/num-.078,u,1.335,-.036)
      }
      for(let j=0;j<=num;j++)box(g,.091,1.129,.103,x+w*(j/num-.5),1.328,0,cream)
      box(g,w-.025,.093,.148,x,1.889,-.026,oak)
      box(g,w-.029,.077,.094,x,.798,-.073,darkOak)
      box(g,w-.032,.116,.082,x,.034,.036,deep)
    }
    for(const k of [-1,1]){
      const u=door*k
      for(const v of [-1,1]){
        const a=u+v*(doorWidth/2-.03)
        box(g,.082,2.051,.183,a,1.021,0,deep)
        box(g,.036,1.137,.038,a,1.047,-.126,brass)
        rod(g,[a,.418,-.08],[a,.518,-.129],.018,brass)
        rod(g,[a,1.611,-.08],[a,1.515,-.129],.018,brass)
      }
      box(g,doorWidth-.019,.159,.187,u,2.063,0,green)
      box(g,doorWidth-.014,.083,.232,u,-.016,.008,steel)
      for(let j=-3;j<=3;j++)box(g,.061,.018,.208,u+j*.131,.034,0,straw)
      if(s>0){
        box(g,doorWidth,.731,.116,u,.397,0,green)
        box(g,doorWidth,.267,.116,u,1.936,0,cream)
        for(const h of [-1,1])window(g,.581,u+h*.297,1.319,0)
        box(g,.046,1.991,.172,u,1.017,.006,deep)
        n.block(u,z,doorWidth,.147,-.141,2.295)
      }else{
        panel(g,.639,.182,u,2.244,.076,badge('乗 車 口','',green,cream,{ratio:3.59}),0,0,.231)
        n.rail(u-.618,z,u-.618,z,.062,-.311,2.332)
        n.rail(u+.618,z,u+.618,z,.062,-.311,2.332)
      }
      panel(g,.614,.306,2.761*k,.423,.069,letters,0,0,.243)
    }
    board(g,1.699,.334,0,.367,.082,badge('水ノ宮 海岸電車','SHIOMI  ELECTRIC  RAILWAY',cream,deep,{ratio:5.141,mincho:true}),0,.277,false,brass,.042)
  }
  for(const s of [-1,1]){
    const u=group(p,0,0,.854*s);u.rotation.y=s===1?pi:0
    box(u,7.124,.294,.578,0,.148,0,darkOak)
    for(let j=-4;j<=4;j++){
      box(u,.776,.176,.564,j*.782,.381,0,seatLeather,.05)
      box(u,.776,.527,.126,j*.782,.621,-.173,seatLeather,.041).rotation.x=-.137
      box(u,.726,.036,.072,j*.782,.85,-.159,clothRed)
      box(u,.283,.03,.09,j*.782,.179,.269,iron)
    }
    for(const k of [-1,1]){
      // Each seat-end guard runs to the ceiling and returns to the strap rail.
      const x=3.569*k
      cable(u,[[x,.046,.197],[x,.59,.202],[x,.742,.102],[x,.835,-.124],[x,.976,-.124],[x,2.298,-.124]],.024,brass,18)
      rod(u,[x,1.975,-.124],[x,1.975,.268],.021,steel)
    }
    rod(u,[-3.569,1.975,.268],[3.569,1.975,.268],.027,brass)
    for(let j=-6;j<=6;j++){
      const x=j*.507
      box(u,.043,.164,.031,x,1.899,.268,'#71513b')
      mesh(u,handle,x,1.742,.268,white).rotation.y=HALF
      if(j%3===0)rod(u,[x,2.304,.268],[x,1.976,.268],.022,steel,8)
    }
    n.block(0,s*.853,7.211,.619,.01,1.082)
    box(u,6.73,.528,.071,0,2.082,-.154,trim)
    board(u,3.124,.449,0,2.055,-.114,lineMap,0,.37,false,trim,.048)
    for(const k of [-1,1])for(const i of [0,1,2]){
      const x=k*(1.872+.515*i)
      const poster=travelPrint(i+2+(s>0?0:1))
      panel(u,.379,.507,x,2.082,-.116,poster,0,0,.373)
    }
  }
}
const clothRed='#c05846',trim='#593329'


// Pressed steel arched roof, two diamond pantographs, ventilator hoods,
// the timber ribs inside and the original incandescent saloon lights.
function roof(ctx,p){
  box(p,13.662,.149,2.536,0,2.405,0,deep,.046)
  box(p,13.611,.146,2.387,0,2.483,0,mint,.058)
  box(p,13.459,.176,2.197,0,2.556,0,'#757565',.063)
  box(p,13.424,.104,1.742,0,2.639,0,grey,.05)
  box(p,13.319,.097,2.238,0,2.331,0,cream)
  for(let j=-7;j<=7;j++){
    const x=j*.881
    box(p,.062,.042,2.229,x,2.266,0,oak)
    for(const k of [-1,1]){
      rod(p,[x,2.263,k*.822],[x,2.051,k*1.072],.033,oak,6)
    }
  }
  for(const k of [-1,1]){
    box(p,13.389,.151,.074,0,2.213,k*1.024,oak)
    box(p,13.476,.047,.069,0,2.471,k*1.251,iron)
    for(const i of [-2,-1,0,1,2]){
      const x=i*2.648
      box(p,1.488,.061,.191,x,2.247,.534*k,brass,.016)
      box(p,1.391,.061,.098,x,2.194,.534*k,tube,.019)
      if(k>0){
        ctx.lamp(X+x,level+2.094,Z,'#ffcc88',.881,4.011,1.417)
        ctx.lamp(X+x,level+1.347,Z-1.387,'#ffdaa2',.39,3.231,1.46)
      }
    }
    for(const q of [1,2]){
      const u=group(p,q*1.112*k-.477*k,2.188,0)
      cyl(u,.085,.167,0,.058,0,brass)
      for(let j=0;j<3;j++){
        const d=group(u);d.rotation.y=j*tau/3
        box(d,.213,.035,.098,.159,-.021,0,mint,.018).rotation.x=.307
      }
      const fan=new T.TorusGeometry(.261,.012,5,19)
      mesh(u,fan,0,-.014,0,iron).rotation.x=HALF
      for(let j=0;j<7;j++){
        const a=tau*j/7
        rod(u,[0,-.097,0],[.26*Math.sin(a),-.014,.26*Math.cos(a)],.007,iron,5)
      }
      cyl(u,.061,.059,0,-.076,0,brass)
    }
    const pan=group(p,4.261*k,2.672,0)
    for(const t of [-1,1]){
      for(const v of [-1,1]){
        cyl(pan,.069,.127,.961*v,.058,.377*t,cream,8)
        cyl(pan,.089,.047,.961*v,.031,.377*t,iron,8)
      }
      box(pan,2.124,.07,.061,0,.148,.377*t,iron)
      box(pan,.055,.061,1.815,t*.114,1.249,0,copper)
      for(const v of [-1,1]){
        rod(pan,[.29*t,.151,.377*v],[1.146*t,.681,.366*v],.028,iron,7)
        rod(pan,[1.146*t,.681,.366*v],[.108*t,1.201,.428*v],.025,iron,7)
      }
      rod(pan,[1.147*t,.681,.396],[1.147*t,.681,-.396],.041,iron,8)
    }
    for(const x of [1.34,2.587,5.964]){
      box(p,1.026,.129,.647,x*k,2.752,0,iron,.021)
      box(p,1.083,.066,.735,x*k,2.846,0,'#8e948e',.016)
      for(let j=-3;j<=3;j++)box(p,.037,.156,.663,x*k+j*.111,2.758,0,grey)
    }
  }
  const bellSign=badge('ベルを鳴らす','PULL  BELL',deep,cream,{ratio:2.734})
  for(const k of [-1,1]){
    const u=group(p,k*6.422,0,0);u.rotation.y=-k*HALF
    panel(u,.613,.218,-.488,2.051,.007,bellSign,0,0,.482)
    const bell=group(ctx.root,X+k*6.334,level+2.232,Z-.865*k)
    bell.name='電鈴・引き紐'
    cyl(p,.043,.086,k*6.334,2.265,-.865*k,oldGold,9)
    bell.rotation.y=-k*HALF
    rod(bell,[0,0,0],[0,-.708,0],.009,crimson,7)
    mesh(bell,handle,0,-.738,0,brass)
    cyl(bell,.044,.113,0,-.629,0,crimson)
    freeze(bell);ctx.range(bell,X,Z,28)
    ctx.update.push((_t,dt)=>{
      const a=ctx.tramBell[k]+=dt
      if(a>2.3)return
      bell.scale.y=1+.147*Math.sin(Math.min(1,a/.264)*pi)
      bell.rotation.z=.153*Math.sin(a*14.1)*Math.exp(-3.17*a)
    })
    clockFace(ctx,u,.49,2.053,0,.177,0,'海岸電鉄')
    box(u,2.186,.409,.073,0,2.056,-.044,cherry)
  }
}
const gateGreen=metal(green,.528,.31)
function platform(ctx,p,n){
  const z=platformBack-Z,end=platformZ-Z,x=130.57-X,span=1.531,hw=trackW/2
  const v=(z+end)/2
  box(p,trackW,dh-.079,platformD,0,-dh*.5-.064,v,'#7b7163')
  box(p,trackW+.083,.143,platformD+.019,0,-.106,v,'#93918a')
  for(let i=0;i<21;i++){
    const u=trackW*((i+.5)/21-.5)
    for(let j=0;j<5;j++)box(p,trackW/21-.012,.048,platformD/5-.012,u,-.024,z+platformD*(j+.5)/5,r()>.55?'#b5a794':'#a69e91')
    box(p,trackW/21-.01,.018,.211,u,.005,end-.527,straw)
    for(const k of [-1,0,1])box(p,trackW/21-.052,.011,.022,u,.019,end-.527+k*.047,'#edc05e')
    box(p,trackW/21-.027,.113,.139,u,-.039,end-.064,white)
    box(p,.18,.614,.141,u,-.582,z+.021,'#847e73')
  }
  n.floor(0,v,trackW+.037,platformD+.017,0,'stone')
  n.block(0,v,trackW,platformD,-dh-.1,-.294)
  const rail=(a,b,c,d,omitCorners=false)=>{
    const count=Math.ceil(Math.hypot(c-a,d-b)/1.473)
    for(let i=omitCorners?1:0;i<=(omitCorners?count-1:count);i++){
      const u=a+(c-a)*i/count,h=b+(d-b)*i/count
      cyl(p,.031,1.029,u,.516,h,gateGreen,9)
      cyl(p,.057,.109,u,.052,h,iron,8)
      cyl(p,.051,.061,u,1.033,h,oldGold,9)
    }
    for(const y of [.21,.638,1.027])rod(p,[a,y,b],[c,y,d],y>1?.039:.023,y>1?brass:gateGreen,8)
    n.rail(a,b,c,d,.041,-dh-.11,1.191)
  }
  const run=1.971
  for(const k of [-1,1]){
    rail(hw*k,z+.039,x+span*k,z+.039)
    rail(hw*k,z+.039,hw*k,end-.059,true)
    rail(hw*k,end-.059,6.639*k,end-.059)
    n.rail(6.639*k,end-.059,6.639*k,-1.086,.064,-dh-.102,1.159)
    const u=x+span*k
    for(const j of [.5,1]){
      cyl(p,.041,1.017,u,-dh*j+.474,z-run*j,iron,9)
    }
    for(const y of [.267,.933])rod(p,[u,y,z+.039],[u,y-dh,z-run],.039,y>.81?brass:gateGreen,9)
    n.rail(u,z+.042,u,z-run,.045,-dh-.241,1.131)
    const lampX=k*(hw-.447),lampZ=z+.415
    n.block(lampX,lampZ,.256,.256,-dh,4.224)
    cyl(p,.081,3.094,lampX,1.534,lampZ,gateGreen,11)
    cyl(p,.127,.612,lampX,.304,lampZ,iron,9)
    rod(p,[lampX,3.089,lampZ],[lampX-k*.755,3.089,lampZ],.051,iron,8)
    rod(p,[lampX,2.53,lampZ],[lampX-.617*k,3.089,lampZ],.029,iron,8)
    cyl(p,.19,.119,lampX-k*.729,2.922,lampZ,warm,12)
    mesh(p,new T.ConeGeometry(.36,.128,16),lampX-k*.729,3.028,lampZ,gateGreen)
    glow(p,lampX-k*.729,2.847,lampZ,3.781,'#ffc17a',.36)
    ctx.lamp(X+lampX-k*.729,level+2.826,Z+lampZ,'#ffd293',1.684,6.931,1.261)
  }
  for(let i=0;i<6;i++){
    const rise=(i+1)*dh/6,h=rise-dh,b=z-run+(i+.5)*run/6
    box(p,span*2,rise+.037,run/6,x,h-rise/2-.019,b,'#938575')
    box(p,span*2-.069,.041,.061,x,h-.014,b-run/12+.055,cream)
    if(i%2===1)for(const k of [-1,1])box(p,.251,.037,.029,x+(span-.238)*k,h-.104,b-run/12-.01,warm)
    n.floor(x,b,span*2,run/6+.00002,h,'stair')
  }
  const sign=group(p,5.907,0,z+.051)
  for(const u of [-1.021,1.021])cyl(sign,.049,2.617,u,1.309,0,gateGreen,8)
  board(sign,2.454,.88,0,2.026,-.029,station,pi,.201,true,green,.081)
  box(sign,2.599,.101,.367,0,2.539,0,deep)
  box(sign,2.267,.033,.073,0,2.473,-.112,warm)
  const flag=badge('潮見坂電停','しおみざか  •  302',green,cream,{ratio:2.987})
  for(const x of [-4.813,-3.525])box(p,.043,.117,.093,x,.638,z+.005,gateGreen)
  board(p,1.68,.573,-4.169,.611,z-.038,flag,pi,.46,true,green,.065)
}
function track(p){
  box(p,trackW+.284,.073,2.741,0,.029,0,'#847558')
  for(let i=-12;i<=12;i++){
    box(p,.254,.116,2.113,i*.641,.063,0,darkOak)
    for(const t of [-1,1])for(const v of [-1,1])box(p,.111,.072,.096,i*.641,.125,t*.571+.096*v,iron)
  }
  for(const t of [-1,1]){
    box(p,trackW,.082,.091,0,.133,t*.571,iron)
    box(p,trackW-.009,.045,.064,0,.187,t*.571,steel)
    box(p,.219,.203,1.981,t*7.729,.671,0,iron)
    for(const s of [-1,1]){
      rod(p,[t*7.952,.201,s*.571],[t*7.715,.671,s*.571],.107,iron,8)
      box(p,.091,.161,.453,t*7.859,.674,s*.653,cream)
      box(p,.035,.152,.127,t*7.912,.672,s*.652,crimson)
    }
    box(p,.143,4.986,.143,t*7.325,2.513,.97,iron)
    box(p,.135,.132,1.667,t*7.325,5.05,.331,iron)
    rod(p,[t*7.325,4.326,.969],[t*7.325,5.025,-.216],.034,steel,7)
    cyl(p,.088,.128,t*7.325,4.949,0,cream,9)
  }
  rod(p,[-7.325,4.91,0],[7.325,4.91,0],.018,copper,6)
}
export function heritage(ctx){
  const p=group(ctx.root,X,level,Z),n=ctx.nav.local(site,'潮見坂・保存電車302')
  p.name='潮見坂・保存電車三〇二号'
  const lower=group(p,0,-dh,0)
  ctx.tramBell={'-1':3,'1':3}
  wheels(lower);track(lower)
  body(p,n);front(ctx,p,n,-1);front(ctx,p,n,1)
  roof(ctx,p)
  platform(ctx,p,n)
  n.floor(0,0,13.44,2.534,0,'wood')
  n.cover(0,0,13.652,2.517,2.374,-.394,'tram')
  n.block(0,.076,trackW,2.646,-dh-.128,-.249)
  freeze(p)
  ctx.range(p,X,Z,121)
}

