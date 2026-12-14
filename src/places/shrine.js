import * as T from 'three'
import {box,mesh,cyl,rod,cable,group,freeze,paint,panel,glow,random,metal,HALF} from '../kit.js'
import {badge,board,circle,text,practical,serif,rectangle} from '../world/graphics.js'
import {wood,hipRoof,beam,ink,brass,oldGold,red} from '../world/joinery.js'
import {clamp} from '../world/plan.js'

const high=1.87,terrace=high+.742
const gold='#cc9b53',altar='#c43920',scarlet='#d44220',shade='#862814'
const pillar='#bc351f',char='#303138',black='#292327'
const grey='#8a8b7e',stone='#73776f',lime='#b7b6a3',aged='#61655a'
const rope='#c6a065',rice='#ebe5cc'

const warm=practical('#ffcb89',1.29)
const pearl=practical('#ffe6c9',.42)
const cedar=wood('#704732'),deck=wood('#ba7150'),stain=wood('#9e4731',true),faded=wood('#b98865')
const orb=new T.SphereGeometry(1,12,8)
const tileColors=['#9b9b90','#a9a99a','#a39f91','#9a9c8e','#aaa699','#98998f']
function stoneBall(p,x,y,z,r,m=stone,sy=1){
  const o=mesh(p,orb,x,y,z,m);o.scale.set(r,r*sy,r)
  return o
}
function taper(p,x,y,z,r1,r2,h,mat,n=10){
  return mesh(p,new T.CylinderGeometry(r2,r1,h,n),x,y,z,mat)
}
function shide(p,x,y,z,scale=1,a=0){
  const g=group(p,x,y,z);g.scale.setScalar(scale);g.rotation.y=a
  for(let j=0;j<3;j++){
    const u=j%2?.036:0
    box(g,.086,.136,.006,u,-.059-j*.119,j*.016,rice).rotation.z=j%2?.316:-.21
    box(g,.103,.029,.038,u,-.119-j*.119,j*.016,rice).rotation.x=.344
  }
}
function sacredRope(p,a,b,y,z,sag,num,thick=.038){
  const h=t=>y-sag*Math.sin(t*Math.PI)
  const x=t=>a+(b-a)*t
  const pts=Array.from({length:7},(_,j)=>[x(j/6),h(j/6),z])
  cable(p,pts,thick,rope,24)
  const n=Math.ceil((b-a)/(thick*1.23))
  for(let j=0;j<n;j++){
    const t=(j+.5)/n
    const tie=cyl(p,thick*1.063,thick*.593,x(t),h(t),z,'#957243',7)
    tie.rotation.z=HALF+.592
    tie.rotation.x=.31
  }
  for(let j=1;j<num;j++){
    const u=j/num
    if(j%2)shide(p,x(u),h(u)-thick*.4,z+.019,1.07,((j%3)-1)*.311)
    else{
      taper(p,x(u),h(u)-.187,z,.067,.021,.351,rope,9)
      cyl(p,.046,.068,x(u),h(u)-.083,z,'#8f6b41',7)
    }
  }
}
function crest(){
  return paint(256,256,c=>{
    circle(c,128,128,126,'#e7b864')
    circle(c,128,128,114,'#573b25')
    circle(c,128,128,106,'#e7b864')
    c.translate(128,128)
    for(let j=0;j<3;j++){
      c.rotate(2.0944)
      circle(c,0,-51,36,'#563422')
      c.beginPath();c.moveTo(-36,-51);c.quadraticCurveTo(-36,-13,-77,20)
      c.quadraticCurveTo(-23,5,17,-19);c.fill()
    }
  })
}
const mitsudomoe=crest()
export function torii(ctx,parent,x,y,z,yaw=0,k=1,label='青葉八幡宮'){
  const p=group(parent,x,y,z);p.rotation.y=yaw;p.scale.setScalar(k)
  for(const s of [-1,1]){
    const col=group(p,2.36*s,0,0);col.rotation.z=.037*s
    cyl(col,.257,4.89,0,2.42,0,altar,22)
    cyl(col,.288,1.03,0,.626,0,black,20)
    for(const h of [.22,.36,1.037,1.129,4.62])cyl(col,.306,.057,0,h,0,h===1.129?oldGold:ink,20)
    taper(col,0,4.739,0,.323,.418,.192,black,16)
    box(p,.908,.191,.914,2.368*s,.083,0,aged,.023)
    taper(p,2.36*s,.248,0,.491,.343,.172,stone,10)
    const X=x+Math.cos(yaw)*2.36*s*k,Z=z-Math.sin(yaw)*2.36*s*k
    ctx.nav.block(X,Z,.85*k,.85*k,y-.24,y+5*k,'鳥居')
    ctx.lamp(X,y+1.58*k,Z,'#ff9357',1.11,3.99,1.3)
  }
  box(p,6.17,.336,.214,0,3.824,0,red)
  box(p,.324,.954,.241,0,4.29,0,scarlet)
  for(const s of [-1,1])box(p,.161,.401,.229,s*3.04,3.823,0,black)
  const top=(t,Y)=>[t*(3.59+(Y-4.8)*.56),Y+.39*Math.pow(t,4),0]
  for(let j=0;j<24;j++)for(const [Y,d,h,m] of [[4.93,.467,.321,red],[5.136,.629,.145,black],[5.253,.661,.08,char]]){
    beam(p,top(j/12-1,Y),top((j+1)/12-1,Y),d,h,m)
  }
  const t=badge(label,'','#263734','#f9cf78',{vertical:true,mincho:true,ratio:.411})
  board(p,.497,1.139,0,4.323,.297,t,0,.34,false,oldGold)
  sacredRope(p,-2.235,2.235,3.657,0,.304,9,.036)
}
export function toro(ctx,p,x,y,z,k=1){
  const b=group(p,x,y,z);b.scale.setScalar(k)
  box(b,.665,.134,.671,0,.068,0,aged,.021)
  box(b,.567,.129,.567,0,.181,0,stone)
  taper(b,0,.301,0,.317,.186,.153,lime,8)
  cyl(b,.153,.714,0,.714,0,stone,8)
  for(const h of [.39,.52,1,1.07])cyl(b,.184,.052,0,h,0,grey,8)
  taper(b,0,1.159,0,.182,.474,.166,stone,6)
  cyl(b,.441,.091,0,1.275,0,grey,6)
  cyl(b,.297,.519,0,1.549,0,warm,6)
  for(let i=0;i<6;i++){
    const r=group(b);r.rotation.y=i*Math.PI/3
    box(r,.067,.506,.069,0,1.566,.302,aged)
    box(r,.033,.469,.034,.128,1.561,.23,stone)
  }
  cyl(b,.391,.067,0,1.842,0,grey,6)
  taper(b,0,1.997,0,.633,.119,.294,stone,6)
  cyl(b,.614,.06,0,1.866,0,aged,6)
  for(let j=0;j<6;j++){
    const a=j*1.0472
    rod(b,[Math.sin(a)*.601,1.903,Math.cos(a)*.601],[0,2.19,0],.039,grey,6)
  }
  cyl(b,.126,.075,0,2.16,0,grey,8);stoneBall(b,0,2.261,0,.139,stone,1.08)
  taper(b,0,2.396,0,.099,.012,.142,grey)
  ctx.nav.block(x,z,.66*k,.66*k,y-.24,y+2.14*k,'石灯籠')
  // The six-sided cap is wider than the plinth. Cover its apothem and
  // tips at the actual eave height so taller lanterns remain passable.
  ctx.nav.rail(x,z-.084*k,x,z+.084*k,.549*k,y+1.836*k,y+2.144*k,'石灯籠・笠')
  ctx.lamp(x,y+1.44*k,z,'#ffaa59',2.261,4.12*k,1.12)
  glow(b,0,1.591,.012,1.76,'#ffba63',.282)
}
function guardian(ctx,parent,x,z,sign){
  const p=group(parent,x,high,z);p.rotation.y=-sign*.432
  const moss='#77806d',deep='#5f6c64',light='#9da493'
  for(const [h,d,w,C] of [[.11,.21,1.16,stone],[.248,.136,1.074,grey],[.562,.644,.931,aged],[.914,.169,1.22,stone],[1.055,.19,1.037,lime]])box(p,w,d,w,0,h,0,C,.021)
  panel(p,.541,.412,0,.534,.469,badge('奉 納','','#575f54','#c6c3a5',{mincho:true,ratio:1.42}),0,0,.11)
  const lion=group(p,0,1.106,0)
  stoneBall(lion,0,.384,-.122,.364,moss,1.098)
  stoneBall(lion,0,.709,.121,.321,deep,1.27)
  for(const s of [-1,1]){
    stoneBall(lion,s*.247,.244,-.223,.204,deep,1.193)
    taper(lion,s*.19,.341,.201,.086,.114,.576,moss,8).rotation.x=-.121
    stoneBall(lion,s*.214,.092,.30,.14,moss,.678)
    for(let j=-1;j<=1;j++)stoneBall(lion,s*.214+j*.061,.079,.392,.04,light,.76)
    for(let j=0;j<6;j++){
      const a=j*.818
      stoneBall(lion,s*(.294+.054*Math.sin(a)),.937+Math.cos(a)*.226,.136+Math.sin(a)*.262,.138,moss)
      stoneBall(lion,s*(.35+.085*Math.sin(a)),.943+Math.cos(a)*.226,.136+Math.sin(a)*.262,.065,light)
    }
    taper(lion,s*.196,1.288,.09,.141,.003,.291,moss,6).rotation.z=-s*.429
  }
  stoneBall(lion,0,1.021,.174,.344,light,.947)
  stoneBall(lion,0,.955,.452,.194,moss,.659)
  stoneBall(lion,0,1.011,.582,.105,deep,.6)
  for(const s of [-1,1]){
    stoneBall(lion,.146*s,1.119,.461,.054,black)
    stoneBall(lion,.154*s,1.171,.451,.119,deep,.62).rotation.z=.31*s
  }
  stoneBall(lion,0,.85,.428,.174,sign<0?'#343d34':aged,sign<0?.48:.164)
  stoneBall(lion,0,sign<0?.763:.806,.414,.182,moss,.46)
  for(let i=0;i<6;i++)stoneBall(lion,.109*Math.sin(i*.73),.496+.137*i,-.381-.084*Math.cos(i*.753),.13+i*.005,deep)
  ctx.nav.block(x,z,1.151,1.154,high-.1,high+2.722,'狛犬')
  ctx.lamp(x,high+.938,z+.653,'#ffcd7d',1.36,3.232)
}

const lampGlass=practical('#ffb455',2.695)
function hanging(p,x,y,z){
  rod(p,[x,y,z],[x,y+.493,z],.019,oldGold,7)
  taper(p,x,y+.202,z,.311,.072,.139,oldGold,6)
  cyl(p,.216,.366,x,y-.033,z,lampGlass,6)
  for(let i=0;i<6;i++)cyl(p,.016,.38,x+.211*Math.sin(i*1.0472),y-.03,z+.211*Math.cos(i*1.0472),ink,6)
  for(const h of [-.219,.13])cyl(p,.238,.038,x,y+h,z,black,6)
  taper(p,x,y-.266,z,.079,.217,.127,oldGold,6)
  cyl(p,.047,.126,x,y-.378,z,oldGold,7)
  glow(p,x,y,z,1.22,'#ffc364',.28)
}
function bell(ctx,p){
  const g=group(p,0,2.993,2.963)
  cyl(g,.037,.571,0,.612,0,oldGold,8)
  for(const y of [.48,.61,.74])cyl(g,.088,.037,0,y,0,ink,10)
  taper(g,0,.398,0,.301,.078,.262,oldGold,20)
  stoneBall(g,0,.186,0,.296,brass,.937)
  cyl(g,.301,.039,0,.186,0,oldGold,18)
  for(const z of [-.18,.18])stoneBall(g,0,.055,z,.069,ink,.821)
  const pull=group(ctx.root,61,terrace+2.925,-30.533)
  for(let i=0;i<3;i++){
    const pts=Array.from({length:49},(_,j)=>{
      const t=j*.609+i*Math.PI*2/3
      return [.048*Math.sin(t),-j*.0345,.048*Math.cos(t)]
    })
    cable(pull,pts,.042,i===0?'#b7381e':rice,58)
  }
  for(const [y,r,h,m] of [[-1.643,.105,.21,oldGold],[-1.801,.086,.143,red],[-1.881,.098,.079,oldGold]])cyl(pull,r,h,0,y,0,m,12)
  for(let j=0;j<25;j++){
    const a=j*2.39
    rod(pull,[0,-1.909,0],[.107*Math.sin(a),-2.182-.041*Math.cos(a*2),.107*Math.cos(a)],.019,j%3?'#91311b':gold,5)
  }
  freeze(pull)
  const state={rung:-100}
  ctx.actions.push({
    id:'bell',x:61,z:-30.494,y:terrace,radius:2.41,hint:'摇铃参拜',tip:'八幡宮 · 鈴の音',
    run(){state.rung=ctx.climate.state.elapsed;ctx.events.push({id:'bell',x:61,y:terrace+3,z:-30.5})}
  })
  ctx.update.push(t=>{
    const u=t-state.rung
    if(u<5){
      const amp=.25*Math.exp(-1.03*u)
      pull.rotation.z=amp*Math.sin(12*u)
      pull.rotation.x=.7*amp*Math.sin(8*u)
    }else if(pull.rotation.z!==0)pull.rotation.set(0,0,0)
  })
}
function offertory(p){
  const box0=group(p,0,0,3.452)
  box(box0,1.809,.551,.742,0,.389,0,cedar,.021)
  for(const s of [-1,1]){
    for(const x of [-.82,.82]){
      box(box0,.121,.753,.104,x,.378,s*.353,stain)
      for(const y of [.102,.617])box(box0,.143,.08,.124,x,y,s*.353,oldGold)
    }
    box(box0,1.917,.112,.077,0,.709,s*.391,deck)
    box(box0,1.89,.101,.077,0,.139,s*.39,deck)
  }
  box(box0,1.733,.122,.682,0,.62,0,black)
  for(let j=0;j<13;j++)box(box0,.079,.071,.734,(j-6)*.136,.709,0,deck,.008).rotation.z=-.38
  panel(box0,.291,.291,0,.426,.377,mitsudomoe)
  for(const x of [-.461,.461])panel(box0,.223,.237,x,.423,.377,badge(x>0?'納':'奉','','#663c28','#fac566',{mincho:true,ratio:1,rim:false}),0,0,.15)
}
function hall(ctx,parent){
  const n=ctx.nav
  const p=group(parent,61,terrace,-33.496)
  box(p,9.436,.747,8.35,0,-.407,0,cedar)
  box(p,10.061,.218,8.748,0,-.156,0,cedar)
  n.floor(61,-33.496,10.116,8.778,terrace,'wood')
  n.cover(61,-33.496,12.131,9.55,terrace+3.74,high-.11,'shrine')
  for(let i=0;i<34;i++){
    box(p,10.116,.113,.251,0,-.056,(i-16.5)*.258,i%3===0?deck:faded)
  }
  const front=2.354
  box(p,8.111,3.722,5.382,0,1.831,-.291,stain)
  n.block(61,-33.787,8.21,5.51,terrace-.186,terrace+4.44,'拝殿')
  n.block(61,-30.044,1.906,.811,terrace-.165,terrace+1.111,'賽銭箱')
  for(let i=-2;i<=2;i++){
    const x=i*1.574
    const window=group(p,x,0,front+.11)
    if(i){
      box(window,1.406,1.797,.053,0,1.693,0,i%2?warm:pearl)
      for(let j=-5;j<=5;j++)box(window,.035,1.871,.049,j*.124,1.693,.042,cedar)
      for(let j=-3;j<=3;j++)box(window,1.42,.052,.062,0,1.693+j*.302,.051,cedar)
    }else{
      for(const s of [-1,1]){
        box(window,.718,2.615,.086,.366*s,1.327,0,cedar)
        for(let j=0;j<6;j++)box(window,.031,2.331,.032,s*(.066+j*.11),1.347,.056,stain)
        for(const y of [.273,1.109,2.371]){
          box(window,.73,.116,.052,.364*s,y,.091,altar)
          box(window,.187,.101,.022,.603*s,y,.129,oldGold)
        }
        panel(window,.224,.224,.191*s,1.29,.124,mitsudomoe,0,0,.19)
      }
    }
  }
  for(const s of [-1,1]){
    const side=group(p,s*4.119,0,-.374);side.rotation.y=s*HALF
    for(let j=-1;j<=1;j++){
      const x=j*1.63
      box(side,1.34,1.231,.041,x,1.821,0,pearl)
      for(let k=-4;k<=4;k++)box(side,.059,1.423,.081,x+k*.135,1.821,.044,cedar)
      for(const y of [1.125,1.77,2.512])box(side,1.536,.065,.123,x,y,.043,altar)
      for(const v of [-.752,.752])box(side,.089,3.464,.172,x+v,1.732,.035,red)
    }
  }
  for(const x of [-4.036,-2.36,-.786,.786,2.36,4.036]){
    box(p,.19,3.65,.179,x,1.821,front+.171,red)
    box(p,.208,.255,.191,x,.122,front+.171,black)
    for(const v of [.29,2.54,3.25])box(p,.211,.074,.208,x,v,front+.171,oldGold)
  }
  for(const s of [-1,1]){
    for(const [u,v] of [[4.56,3.841],[1.992,3.841],[4.56,.244],[4.56,-3.548],[1.71,-3.548]]){
      const x=s*u
      cyl(p,.163,3.767,x,1.871,v,pillar,16)
      for(const h of [.22,3.12,3.432])cyl(p,.178,.091,x,h,v,oldGold,14)
      taper(p,x,.136,v,.24,.205,.281,ink,12)
      n.rail(61+x,-33.496+v,61+x,-33.496+v,.198,terrace-.18,terrace+3.82,'拝殿の柱')
      for(const a of [0,1]){
        const e=group(p,x,3.34+a*.219,v);e.rotation.y=a*HALF
        box(e,.57,.184,.219,0,.091,0,shade)
        for(const i of [-1,1]){
          box(e,.31,.141,.33,.265*i,.149,0,altar)
          box(e,.11,.125,.314,.389*i,.143,0,oldGold)
        }
      }
    }
    for(const h of [2.65,3.095,3.512,3.817]){
      box(p,8.811,.171,.181,0,h,s===1?2.602:-3.138,altar)
      box(p,.16,.113,7.55,4.498*s,h,0,shade)
    }
    for(const j of [-1,0,1])hanging(p,s*(2.013+j*.932),2.918,3.312)
    for(const x of [-4.23,4.23])hanging(p,x,2.88,s*1.522)
  }
  box(p,9.652,.145,8.141,0,3.53,0,ink)
  for(let j=-9;j<=9;j++){
    box(p,.091,.089,8.277,j*.504,3.451,0,deck)
    box(p,9.556,.069,.051,0,3.456,j*.441,deck)
  }
  for(const z of [-3.617,3.817]){
    box(p,10.63,.194,.212,0,3.656,z,red)
    box(p,10.66,.06,.225,0,3.716,z,oldGold)
  }
  sacredRope(p,-1.751,1.751,3.562,3.762,.312,9,.097)
  board(p,.62,.91,0,4.061,4.099,badge('八幡宮','','#1a2d30','#efc45e',{vertical:true,ratio:.65,mincho:true}),0,.412,false,oldGold)
  bell(ctx,p)
  offertory(p)
  hipRoof(p,{at:[0,3.928,0],width:12.24,depth:10.41,rise:2.849,hip:.62,lift:.751,skin:'#3b464e',cap:'#556261',under:'#763222',detail:2})
  for(let j=-2;j<=2;j++){
    const u=j*1.015
    cyl(p,.151,1.248,u,6.976+.132*Math.pow(j*.5,4),0,'#693d28',14).rotation.x=HALF
    for(const s of [-1,1])cyl(p,.171,.132,u,6.976+.132*Math.pow(j*.5,4),s*.589,oldGold,14).rotation.x=HALF
  }
  for(const s of [-1,1])for(const f of [-1,1]){
    beam(p,[s*2.784,6.473,-.684*f],[s*2.784,8.318,1.34*f],.174,.245,cedar)
    beam(p,[s*2.784,8.081,1.08*f],[s*2.784,8.392,1.423*f],.189,.267,brass)
  }
  for(const x of [-4.38,-2.33,0,2.33,4.38])ctx.lamp(61+x,terrace+2.17,-30.193,'#ffc175',1.22,3.83,1.22)
  // A physically separate set of timber steps leads to the offering box.
  const a=-29.108,d=1.468,run=d/5,rise=terrace-high,z0=a+33.496
  for(let j=0;j<5;j++){
    const h=(5-j)*rise/5,z=z0+run*(j+.5)
    box(p,4.297,h-.047,run,0,(h-.047)/2-rise,z,cedar)
    box(p,4.375,.049,run+.017,0,h-rise-.0245,z+.007,deck)
  }
  n.floor(61,a+d/2,4.39,d+.062,(x,z)=>high+rise*clamp(1.-(z-a)/d),'wood')
  for(const s of [-1,1]){
    // Connect the landing post, intermediate tread and stone-footed
    // newel. Both rails previously ended in the air at both ends.
    const x=s*2.093
    for(const [z,y,cap] of [[z0+d/2,-rise*2/5,.866-rise/2],[z0+d,-rise,.873-rise]]){
      box(p,.116,cap-y,.116,x,(cap+y)/2,z,altar)
      box(p,.146,.057,.143,x,cap,z,shade)
      box(p,.158,.103,.155,x,y+.051,z,ink)
    }
    for(const y of [.481,.804]){
      rod(p,[x,y,4.191],[x,y,z0+.012],.042,red,10)
      rod(p,[x,y,z0],[x,y-rise,z0+d],.042,red,10)
      box(p,2.769,.086,.087,3.465*s,y,4.191,red)
      box(p,.089,.083,8.246,4.81*s,y,.043,red)
    }
    for(const x of [2.093,3.484,4.81])box(p,.137,.893,.137,x*s,.427,4.192,altar)
    for(const z of [-3.885,-1.811,.21,2.169])box(p,.13,.814,.134,4.81*s,.408,z,altar)
    n.rail(61+s*2.093,a+d,61+s*2.093,a,.098,high-.1,terrace+1,'社殿')
    n.block(61+s*3.58,a+.053,2.882,.152,high-.15,terrace+1,'社殿')
    n.block(61+s*4.93,-33.496,.303,8.68,high-.12,terrace+1,'社殿')
  }
  n.block(61,-37.745,10.111,.314,high-.132,terrace+1,'社殿')
  box(p,9.99,.111,.125,0,.75,-4.103,altar)
}

function stairYard(ctx,parent){
  const n=ctx.nav,r=random(1892),p=parent
  const a=-25.412,b=-21.619,mid=(a+b)/2
  box(p,18.73,high,15.411,61,high/2,-33.117,'#6e7269')
  n.hole(61,-33.117,18.72,15.407)
  n.floor(61,-33.117,18.731,15.415,high,'gravel')
  for(const s of [-1,1]){
    box(p,5.623,.112,14.92,61+6.429*s,high-.043,-33.095,'#867f6e')
    n.block(61+9.356*s,-33.117,.13,15.442,-.12,high+.9,'境内の石垣')
    n.block(61+6.498*s,a,5.799,.166,-.17,high+.901,'境内の石垣')
  }
  n.block(61,-40.813,18.754,.199,-.32,high+.84,'境内の石垣')
  // Each tread has an individual front and a top lip. The nav surface
  // is a ramp through the nosings, keeping a steady eye height on stairs.
  const count=12,run=b-a,tread=run/count
  for(let j=0;j<count;j++){
    const h=high*(count-j)/count
    const z=a+(j+.5)*tread
    box(p,6.678,h-.041,tread,61,(h-.041)*.5,z,j%2?aged:stone)
    for(let k=-3;k<=3;k++){
      const end=Math.abs(k)===3
      box(p,end?.782:1.014,.064,tread+.008,61+(end?Math.sign(k)*2.944:k*1.02),h-.022,z+.005,tileColors[Math.floor(r()*6)])
    }
  }
  n.floor(61,mid,7.19,run+.068,(x,z)=>high*clamp((b-z)/run),'stone')
  for(const s of [-1,1]){
    for(let j=0;j<12;j++){
      const h=high*(12-j)/12
      const z=a+(j+.5)*tread
      box(p,.408,h+.093,tread,61+s*3.543,(h+.093)/2,z,aged)
    }
    for(const [u,v] of [[.163,grey],[.219,stone]]){
      beam(p,[61+s*3.52,high+u,a],[61+s*3.52,u,b],v===grey?.394:.431,.097,v)
    }
    n.rail(61+s*3.535,a,61+s*3.535,b,.205,-.16,high+.636,'参道の石段')
    for(let i=0;i<7;i++){
      const x=61+s*(3.987+i*.815)
      for(let j=0;j<4;j++)box(p,.806,.452,.232,x,.236+j*.467,a, j%3===0?stone:aged)
    }
    // Vermilion palisade along the top of the retaining wall.
    for(let side=0;side<2;side++){
      const fence=group(p,61+s*(side?9.097:6.518),high,side?-33.118:-25.61)
      if(side)fence.rotation.y=HALF
      const length=side?15.231:5.509
      const posts=side?9:3
      for(let i=0;i<=posts*8;i++){
        const x=length*(i/(posts*8)-.5)
        if(i%8===0){
          box(fence,.161,1.21,.163,x,.563,0,altar)
          box(fence,.207,.116,.211,x,1.193,0,ink)
          box(fence,.239,.224,.243,x,.121,0,stone)
        }else box(fence,.082,.839,.06,x,.543,0,pillar)
      }
      for(const y of [.238,.937,1.026])box(fence,length,.078,.114,0,y,0,y>1?ink:shade)
    }
  }
  box(p,18.418,.795,.179,61,high+.379,-40.615,cedar)
  box(p,18.601,.129,.214,61,high+.831,-40.615,char)
  for(let j=0;j<12;j++)box(p,.132,.972,.237,52+j*1.643,high+.476,-40.612,altar)
  for(let j=0;j<31;j++){
    const z=3.207-j*.805
    if(z<b+.25)break
    for(let k=-1;k<=1;k++)ctx.stone(box(p,1.191,.053,.797,61+k*1.2,.011,z,tileColors[Math.floor(r()*6)]))
  }
  for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)box(p,1.12,.045,.741,61+k*1.13,high+.006,-25.792-j*.751,tileColors[Math.floor(r()*6)])
  for(const s of [-1,1])for(let j=0;j<14;j++){
    box(p,.19,.114,1.739,61+s*1.962,.012,2.762-j*1.755,stone)
  }
  for(let j=0;j<9;j++)for(let i=-1;i<=1;i++)ctx.stone(box(p,.904,.064,.837,51.396+j*.918,.006,-18.5+i*.853,tileColors[Math.floor(r()*6)]))
  n.floor(61,-9.01,3.787,25.118,.037,'stone')
  n.floor(54.87,-18.5,8.33,2.591,.038,'stone')
  ctx.land.rect(55.54,71.72,-25.41,-2.95,'sand')
  ctx.land.rect(59.022,62.979,-2.95,3.66,'sand')
  ctx.land.rect(51.01,57.799,-20.06,-16.98,'sand')
}
function basin(ctx,p){
  const x=67.571,z=-14.866
  const b=group(p,x,0,z);b.rotation.y=-HALF
  const n=ctx.nav.local([x,0,z,-1],'手水舎')
  box(b,4.377,.174,3.237,0,.081,0,stone)
  n.floor(0,0,4.377,3.237,.168,'stone')
  box(b,3.999,.075,3.091,0,.163,0,grey)
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*1.628,z=j*1.095
    box(b,.194,2.816,.194,x,1.531,z,cedar)
    box(b,.419,.427,.407,x,.319,z,aged,.038)
    box(b,.267,.093,.261,x,.545,z,black)
    box(b,.491,.157,.417,x,2.696,z,stain)
    n.block(x,z,.41,.41)
    for(const t of [-1,1])beam(b,[x,2.128,z],[x+.559*t,2.793,z],.104,.09,cedar)
  }
  for(const s of [-1,1]){
    box(b,4.51,.149,.181,0,2.848,s*1.093,cedar)
    box(b,.176,.213,3.427,s*1.628,2.803,0,cedar)
    hanging(b,s*1.127,2.362,1.095)
  }
  hipRoof(b,{at:[0,3.037,0],width:4.994,depth:4.038,rise:1.242,hip:.841,lift:.287,skin:'#42645b',cap:'#518177',detail:1})
  n.cover(0,0,4.039,4.997,3.114,-.12,'eave')
  n.block(0,-.211,2.21,1.241)
  box(b,2.066,.176,1.069,0,.284,-.183,aged)
  box(b,1.907,.384,.888,0,.526,-.183,stone,.021)
  box(b,2.051,.093,1.037,0,.748,-.183,grey)
  for(const s of [-1,1]){
    box(b,2.251,.236,.128,0,.881,-.183+s*.523,stone,.019)
    box(b,.119,.243,1.161,s*1.061,.881,-.183,stone,.02)
  }
  for(const u of [-.04,.202]){
    rod(b,[-1.15,1.021,u],[1.15,1.021,u],.024,'#908c4e',8)
    for(const s of [-1,1])box(b,.06,.039,.073,s*1.059,.999,u,stain)
  }
  panel(b,.74,.226,0,.866,.409,badge('手 水 舎','','#5c645b','#e7dcb1',{mincho:true}),0,0,.22)
  box(b,2.018,.035,.918,0,.912,-.185,metal('#629b9e',.12,.36))
  for(let j=0;j<5;j++){
    const u=(j-2)*.282
    rod(b,[u-.136,1.051,.555],[u+.029,1.109,-.292],.018,'#dfb070',8)
    cyl(b,.091,.094,u+.029,1.112,-.288,'#c48a4e',15)
    cyl(b,.079,.011,u+.029,1.16,-.288,'#754c2c',15)
    for(const v of [1.081,1.136])cyl(b,.094,.011,u+.029,v,-.288,brass,15)
  }
  const bamboo='#809443'
  for(const u of [-.55,.55]){
    cyl(b,.066,1.39,u,.904,-.829,bamboo,8)
    rod(b,[u,1.513,-.923],[u,1.361,-.438],.056,bamboo,9)
    for(const h of [.502,.91,1.263])cyl(b,.072,.022,u,h,-.829,'#525935',9)
    const flow=new T.MeshBasicMaterial({transparent:true,opacity:.516,color:'#cafaff',depthWrite:false})
    cable(b,[[u,1.344,-.436],[u,1.214,-.398],[u,.918,-.381]],.012,flow,12)
    for(let j=0;j<3;j++){
      const ring=mesh(b,new T.TorusGeometry(.054+j*.061,.006,3,22),u,.944,-.38,'#c3efec')
      ring.rotation.x=HALF
    }
  }
  ctx.lamp(x-1.24,2.211,z,'#ffba69',2.09,4)
}

function wishes(ctx,parent){
  const p=group(parent,66.704,0,-20.706)
  const r=random(3486)
  const plate=paint(768,384,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#d7b482')
    c.strokeStyle='#a66c41';c.lineWidth=12;c.strokeRect(11,11,w-22,h-22)
    text(c,'八幡宮　由緒',58,72,51,'#582e1d',620,'left',serif)
    for(let j=0;j<3;j++)text(c,['青葉坂の東、翡翠川を見守る鎮守の杜。','古くから町の人々が春と秋に集い、','旅の安全と日々の平穏を願ってきました。'][j],58,152+j*56,31,'#523621',659,'left',serif,600)
    text(c,'青 葉 八 幡 宮   社 務 所',712,339,21,'#9c3d24',393,'right',serif)
  })
  board(p,1.657,.866,2.55,1.47,0,plate,0,.12,false,cedar)
  for(const s of [-1,1]){
    box(p,.114,2.18,.121,2.55+s*.714,1.091,0,cedar)
    box(p,.192,2.18,.188,s*1.372,1.091,0,cedar)
  }
  hipRoof(p,{at:[.827,2.351,0],width:5.674,depth:1.525,rise:.551,lift:.062,skin:'#3c554f',cap:'#5a6e63',detail:1,ornament:false})
  for(let i=0;i<4;i++){
    const h=.646+i*.385
    box(p,2.824,.057,.069,0,h+.267,0,cedar)
    for(let j=0;j<9;j++){
      if(r()<.19)continue
      const x=(j-4)*.282
      const t=group(p,x,h,.045+r()*.07);t.rotation.z=(r()-.5)*.38;t.rotation.y=(r()-.5)*.46
      const C=r()>.4?'#e9c08c':'#cb935e'
      box(t,.242,.151,.024,0,0,0,C)
      for(const s of [-1,1]){
        box(t,.156,.068,.023,.057*s,.081,0,C).rotation.z=-s*.43
        rod(t,[0,.259,-.082],[.036*s,.085,.014],.006,red,4)
      }
      for(let k=0;k<4;k++)box(t,.008,.028+r()*.058,.004,-.097+.032*k,.001,.013,'#684025')
      panel(t,.073,.073,.067,.011,.013,mitsudomoe,0,0,.18)
    }
  }
  ctx.nav.block(67.517,-20.706,4.991,.349,0,2.81,'絵馬掛け')
  ctx.lamp(66.541,1.59,-19.478,'#ffb66a',1.138,3.416)
}
function grove(ctx){
  const r=random(194),g=ctx.garden
  for(const [x,z,h,name] of [
    [65.42,-5.676,8.45,'sakura'],[56.45,-8.484,6.49,'maple'],[55.27,-14.941,6.98,'green'],
    [51.914,-22.614,8.197,'sakura'],[70.946,-18.694,7.369,'maple'],[69.443,-10.317,8.734,'green'],
    [70.694,-6.753,6.84,'green'],[57.848,-2.139,7.89,'green'],[71.89,-15.77,9.215,'green'],
    [53.81,-24.128,7.06,'maple'],[68.514,-23.125,7.242,'sakura'],[66.998,-10.313,5.575,'green']
  ]){
    g.tree(x,z,h,name,0,2)
    ctx.land.disk(x,z,1.84,'garden')
    for(let i=0;i<10;i++){
      const t=i*2.4,d=1.89*r()
      const u=x+d*Math.cos(t),v=z+d*Math.sin(t)
      // Maintain a clear strip along the house and its rear service door.
      const atHouse=u>64.84&&u<73&&v> -4.415
      g.shrub(u,atHouse?-4.415:v,.516+r()*.651,.44+r()*.574)
    }
  }
  for(let j=0;j<13;j++){
    const x=52.48+j*1.62,z=-42.483-r()*1.54
    g.pine(x,z,8+r()*8.19,0,j%2?1:0)
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=61+s*(10.318+r()*.52),z=-26.814-j*2.77
      g.pine(x,z,8+r()*5.23)
      for(let i=0;i<3;i++)g.shrub(x+r(),z+r(),1.37+r()*.764,1.1+r()*.611)
    }
    for(const z of [-26.864,-28.8,-32.61,-34.71,-39.31]){
      const x=61+s*8.114
      if(z< -31)g.pine(x,z,5.41+r()*3.4,high)
      else g.tree(x,z,4.9+r(),z> -28?'maple':'green',high)
      g.stone(x,z,1.3,.593,high)
      for(let i=0;i<5;i++)g.shrub(x+r()-.57,z+r()-.5,.94,.69+r()*.312,high)
    }
    for(let k=0;k<12;k++){
      const x=61+s*(3.18+r()*.762),z=-3.56-k*1.031
      g.shrub(x,z,.673+r()*.27,.492+r()*.21)
      g.tuft(x,z+.21,.31,.181)
      if(k%4===1)g.stone(x+.256,z,.63,.466)
    }
  }
}
export function shrine(ctx){
  const outer=group(ctx.root),sanctum=group(ctx.root)
  outer.name='青葉八幡宮 ・ 禊'
  sanctum.name='青葉八幡宮 ・ 社殿'
  stairYard(ctx,outer)
  torii(ctx,outer,61,0,-5.17)
  torii(ctx,outer,54.884,0,-18.5,-HALF,.776)
  for(const s of [-1,1]){
    for(const z of [-2.532,-8.748,-14.973,-20.842])toro(ctx,outer,61+s*2.783,0,z,z> -18?.839:1.1)
    for(const z of [-6.632,-12.268,-21.433])toro(ctx,outer,61+s*4.382,0,z,.681)
    toro(ctx,s<0?outer:sanctum,61+s*5.343,high,-26.634,1.16)
    toro(ctx,outer,61+s*6.558,high,-31.116,.927)
    guardian(ctx,sanctum,61+s*2.752,-26.372,s)
  }
  toro(ctx,outer,53.009,0,-16.665,.811)
  toro(ctx,outer,53.009,0,-20.451,.811)
  hall(ctx,sanctum)
  basin(ctx,outer)
  wishes(ctx,outer)
  grove(ctx)
  freeze(outer);freeze(sanctum)
  ctx.range(outer,61,-18,82)
  ctx.range(sanctum,61,-33,98)
}

