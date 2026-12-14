import * as T from 'three'
import {metal,group,box,cyl,rod,mesh,freeze,paint,random,panel,glow,surface,lamp,cable,HALF} from '../kit.js'
import {rectangle,board,badge,travelPrint} from '../world/graphics.js'
import {lattice,pot} from '../world/shopkit.js'
import {brass,oldGold,wood,beam,ink} from '../world/joinery.js'
import {slider} from '../player/doors.js'
import {steam} from '../world/effects.js'
import {wetGlass} from '../render/weather.js'
import {clockFace} from '../world/clocks.js'
import {clamp} from '../world/plan.js'

// Coordinates are relative to the centre of the existing pair of doors.
// The orientation differs by 90 degrees from the mountain diorama itself.
export const INN=[19.4,0,-45.465,-1]
const down=.589,up=3.315,tall=5.953
const stairA=-2.738,stairB=.904,run=stairB-stairA
const cedar=wood('#945b34'),old=wood('#674029',true),drift=wood('#ad7644'),rich=wood('#793e2a'),beamDark='#52311e'
const sand='#c0aa81',paper='#e9d3a3',rice='#f3e4c4',blue='#36596c',deep='#283b49',teal='#4d756d',clay='#aa5c3e',rust='#9e4834',black='#302723'
const mat1=cloth('#c4b77d','#7c6f51'),mat2=cloth('#b4aa76','#7b6d4a')
const linen=cloth('#efe2c8','#beac9b'),check=cloth('#4f7572','#2f5655')
const colors=['#836256','#c5a16e','#7b866c','#2b475d','#966554','#c5b38a','#e0ca96','#7c5038']
const ghost=lamp('#f4ce88',.784),warmLight=lamp('#ffe1a3',1.311)
const r=random(79)
const orb=new T.SphereGeometry(1,12,9)
function ball(p,x,y,z,rx,ry,rz,m){
  const b=mesh(p,orb,x,y,z,m);b.scale.set(rx,ry,rz)
  return b
}
function cloth(c1,c2){
  const rand=random(2632)
  const tex=paint(512,512,(c,w,h)=>{
    rectangle(c,0,0,w,h,c1)
    c.globalAlpha=.26
    for(let i=0;i<128;i++){
      rectangle(c,0,i*4,512,1+rand(),c2)
      rectangle(c,i*4,0,1+rand(),512,i%2===0?c2:'#fffacc')
    }
    c.globalAlpha=.14
    for(let j=0;j<1366;j++)rectangle(c,rand()*w,rand()*h,2,25*rand(),c2)
  })
  return surface('畳の目','#ffffff',.91,.023,tex,[.61,.61])
}
function mat(p,x,y,z,w,d,style=0){
  box(p,w,.042,d,x,y-.019,z,style?mat1:mat2)
  const sideways=w>d
  for(const s of [-1,1]){
    const g=group(p,x,y,z);g.rotation.y=sideways?HALF:0
    const edge=s*(Math.min(w,d)/2-.026)
    box(g,.054,.01,Math.max(w,d),edge,.001,0,style?deep:'#3f4f36')
    box(g,.009,.003,Math.max(w,d),edge+.011,.007,0,'#b6a676')
  }
}
function space(ctx,p,n){
  const edge=-.03
  n.block(-4.173,-2.973,.237,6.112,-.24,6.38)
  n.block(4.092,-2.973,.251,6.112,-.24,6.38)
  // The ground-floor sill projects past the gable at shoulder height.
  n.block(4.361,-4.368,.228,1.905,1.3965,1.4875,'民宿・窓台')
  n.block(-.04,-5.883,8.534,.233,-.24,6.38)
  n.block(-2.658,.021,3.297,.256,-.228,6.287)
  n.block(2.593,.021,3.298,.254,-.228,6.287)
  n.block(-.031,.021,2.097,.251,2.421,6.287)
  n.floor(-.037,-.453,2.281,1.754,.435,'stone')
  n.floor(-.041,-3.51,8.159,4.603,down,'wood')
  for(const s of [-1,1])n.floor(-.033+s*2.581,-.632,2.881,1.571,down,'wood')
  box(p,2.291,.084,1.619,-.033,.392,-.493,'#827d72')
  for(let j=-1;j<=1;j++)for(let i=0;i<2;i++){
    box(p,.744,.045,.628,j*.75,.416,-.321-i*.641,j+i===1?'#89857e':'#a49c8b')
  }
  for(let i=0;i<21;i++){
    const z=-5.647+i*.21
    box(p,8.204,.171,.206,edge,down-.085,z,i%3?cedar:drift)
  }
  box(p,8.222,.197,.091,edge,down-.093,-1.228,rich)
  for(const s of [-1,1]){
    box(p,2.944,.186,1.246,-.026+s*2.594,down-.095,-.619,drift)
    box(p,.083,.206,1.282,-.026+s*1.13,down-.099,-.619,rich)
    for(const x of [-3.847,-1.04,1.035,3.794]){
      if(s===-1&&Math.abs(x)<2)continue
      const v=s>0?-.212:-5.69
      box(p,.119,5.447,.127,x,3.263,v,old)
    }
    for(const z of [-.231,-1.879,-3.716,-5.669])box(p,.146,5.594,.137,-.038+s*3.992,3.274,z,old)
    for(const h of [.691,2.718,3.513,5.478]){
      box(p,.118,.118,5.728,-.048+s*3.993,h,-2.927,cedar)
    }
  }
  for(const h of [2.795,3.578,5.682]){
    for(const z of [-.216,-5.693])box(p,8.045,.151,.123,edge,h,z,cedar)
  }
  box(p,8.144,.173,4.511,edge,up-.134,-2.368,rich)
  box(p,3.249,.171,1.174,2.504,up-.139,-5.188,rich)
  box(p,1.461,.175,1.177,-3.433,up-.139,-5.188,cedar)
  for(let j=0;j<22;j++){
    box(p,8.146,.062,.202,edge,up-.031,-.211-j*.205,j%3===0?drift:cedar)
  }
  box(p,3.189,.072,1.218,2.491,up-.036,-5.211,drift)
  box(p,1.436,.072,1.226,-3.471,up-.036,-5.211,drift)
  n.floor(edge,-2.361,8.134,4.519,up,'wood')
  n.floor(2.532,-5.221,3.29,1.328,up,'wood')
  n.floor(-3.463,-5.221,1.472,1.323,up,'wood')
  box(p,8.323,.147,5.807,edge,tall,-2.986,sand)
  for(let i=0;i<8;i++){
    box(p,.093,.113,5.678,(i-3.5)*1.086,tall-.127,-2.967,old)
    box(p,8.119,.074,.076,edge,tall-.111,-.283-i*.724,old)
    if(i!==4)box(p,.093,.107,4.491,(i-3.5)*1.086,up-.251,-2.38,old)
  }
  for(const x of [-1.54,1.536]){
    const g=group(p,x,1.591,-.151);g.rotation.y=Math.PI
    if(x<0)lattice(g,.842,1.222,0,.005,0,1,1)
    else lattice(g,.742,1.273,0,.076,0,2,0)
  }
  box(p,.143,2.028,.159,-1.034,1.438,-.135,old)
  box(p,.146,2.027,.152,1.022,1.438,-.135,old)
  box(p,2.24,.141,.176,0,2.414,-.117,cedar)
  const pane=mesh(p,new T.PlaneGeometry(3.217,1.647),-1.764,4.656,.123,wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity))
  pane.renderOrder=3
  // Retain the opening through to the original exterior balcony.
  for(const h of [3.774,5.54])box(p,3.386,.081,.439,-1.763,h,-.061,rich)
  for(const x of [-3.414,-.121])box(p,.096,1.796,.314,x,4.661,-.093,old)
  for(const z of [-.182,-5.608])box(p,8.048,.127,.189,edge,5.748,z,beamDark)
}
function steps(p,n){
  const count=15,dx=run/count,rise=(up-down)/count
  for(let j=0;j<count;j++){
    const x=stairA+(j+.5)*dx,y=down+(j+1)*rise
    // The tread noses overhang, but the risers meet exactly. Overlapping
    // riser blocks put two different timbers on the same side face.
    box(p,dx,y-down,1.014,x,(down+y)/2,-5.176,j%3?old:cedar)
    box(p,dx+.036,.047,1.045,x-.014,y-.019,-5.176,drift)
    box(p,.019,.012,1.036,x-dx*.424,y+.009,-5.176,beamDark)
    if(j%3===0)box(p,.054,.822,.059,x,y+.367,-4.694,old)
  }
  beam(p,[stairA,down+.84,-4.71],[stairB,up+.84,-4.71],.066,.057,rich)
  n.floor((stairA+stairB)/2,-5.176,run+.018,1.167,(u)=>down+(up-down)*clamp((u-stairA)/run),'wood',rise)
  n.block((stairA+stairB)/2,-4.617,run+.066,.143,down-.1,up+.876)
  n.block(stairB-.032,-5.174,.066,1.149,down-.12,up-.336)
  n.block(stairA+.012,-5.172,.082,1.081,up-.241,up+.9)
  for(const y of [up+.086,up+.881]){
    box(p,run+.198,.081,.133,(stairA+stairB)/2,y,-4.561,cedar)
    box(p,.099,.089,1.123,stairA,y,-5.162,cedar)
  }
  for(let j=0;j<21;j++)box(p,j%5?.033:.073,.794,.048,stairA+run*j/20,up+.476,-4.563,agedTrim)
  for(let j=0;j<7;j++)box(p,.063,.811,.046,stairA,up+.476,-4.651-j*.167,agedTrim)
}
const agedTrim='#734529'

function light(p,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  const ceiling=y<up?up-.134:tall
  rod(g,[0,.12,0],[0,(ceiling-y)/k,0],.011,black,7)
  box(g,.636,.296,.629,0,0,0,warmLight,.014)
  for(const y of [-.174,.146])box(g,.69,.053,.691,0,y,0,old)
  for(const s of [-1,1])for(const j of [-1,1])box(g,.031,.316,.031,s*.311,0,j*.311,cedar)
  for(const a of [0,HALF]){
    const f=group(g);f.rotation.y=a
    for(let j=-2;j<=2;j++)box(f,.016,.019,.63,j*.106,-.156,0,cedar)
    for(const s of [-1,1])box(f,.692,.024,.031,0,-.031,s*.309,cedar)
  }
  glow(g,0,-.156,0,1.627,'#ffca7d',.202)
}
function screen(p,x,y,z,w=2.428){
  const g=group(p,x,y,z)
  box(g,w+.113,1.781,.067,0,0,0,agedTrim)
  for(const s of [-1,1]){
    const u=w*.25*s
    box(g,w*.5-.052,1.662,.035,u,0,.041,ghost)
    for(let j=0;j<5;j++)box(g,.021,1.677,.022,u+(j-2)*w/12,0,.079,rich)
    for(let j=0;j<8;j++)box(g,w*.499,.023,.022,u,.21*(j-3.5),.084,cedar)
    box(g,.091,1.781,.106,s*w*.5,0,.077,cedar)
    box(g,.069,1.779,.124,0,0,.078,cedar)
    box(g,w+.136,.091,.197,0,.863*s,.081,rich)
  }
  return g
}
function teapot(p,x,y,z){
  const g=group(p,x,y,z)
  ball(g,0,.094,0,.137,.101,.137,deep)
  cyl(g,.083,.033,0,.181,0,teal,16)
  ball(g,0,.207,0,.022,.024,.022,black)
  cable(g,[[-.096,.09,0],[-.183,.13,0],[-.211,.186,0]],.021,teal,11)
  cable(g,[[-.12,.135,0],[-.069,.256,0],[.064,.281,0],[.127,.14,0]],.013,oldGold,15)
  for(const u of [-.21,.243]){
    cyl(g,.057,.067,u,.044,.24,rice,10)
    cyl(g,.049,.011,u,.078,.24,'#718548',10)
    cyl(g,.059,.013,u,.049,.24,blue,10)
    cyl(g,.081,.01,u,.006,.24,rich,14)
  }
}
function chest(p,x,y,z,w,levels=3,h=.251){
  const g=group(p,x,y,z)
  box(g,w,h*levels+.147,.437,0,h*levels*.5+.078,0,beamDark)
  const n=w>1.5?3:2
  for(let i=0;i<n;i++)for(let j=0;j<levels;j++){
    const x=w*((i+.5)/n-.5),Y=.075+(j+.5)*h
    box(g,w/n-.027,h-.021,.069,x,Y,.21,(i+j)%2===0?drift:cedar)
    box(g,.107,.046,.024,x,Y,.251,black)
    for(const t of [-1,1])box(g,.021,.037,.062,x+.048*t,Y,.276,oldGold)
    box(g,.136,.031,.024,x,Y,.301,brass)
  }
  const top=h*levels+.169,thickness=.049
  box(g,w+.064,thickness,.522,0,top,0,cedar)
  return y+top+thickness/2
}
function hearth(ctx,p,n){
  const x=2.257,z=-2.58
  const q=group(p,x,down,z)
  n.block(x,z,1.367,1.377,down-.109,down+2.466)
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    if(i===0&&j===0)continue
    mat(q,i*1.113,.041,j*1.138,1.101,1.129,(j+i+2)%2)
  }
  for(const s of [-1,1]){
    box(q,1.338,.202,.171,0,.114,s*.578,rich,.009)
    box(q,.179,.199,1.01,s*.581,.111,0,cedar,.016)
    box(q,1.36,.031,.204,0,.224,s*.584,drift)
    box(q,.213,.032,.976,s*.581,.224,0,drift)
    box(q,.603,.074,.47,0,.094,s*1.048,s<0?blue:check,.032)
    box(q,.518,.074,.606,s*1.002,.095,0,s<0?rust:check,.036)
    for(const t of [-1,1]){
      box(q,.501,.01,.013,0,.134,s*1.048+t*.171,'#e1bc87')
      box(q,.019,.01,.517,s*1.002+t*.199,.133,0,'#e1bc87')
    }
  }
  box(q,1.157,.137,1.127,0,.081,0,'#999083')
  for(let j=0;j<61;j++){
    const a=j*2.399,d=r()*.449
    const t=mesh(q,new T.IcosahedronGeometry(.049+r()*.049,0),d*Math.cos(a),.164+r()*.044,d*Math.sin(a),d<.2&&r()>.4?lamp('#bf3f1a',.751):r()<.53?'#474440':'#77736c')
    t.scale.y=.68
  }
  for(let j=-1;j<=1;j++){
    const a=box(q,.428,.091,.078,0,.246+(j+1)*.042,j*.084,'#3d2d26',.011)
    a.rotation.y=(j+1)*1.34
    const b=box(q,.392,.019,.084,0,.252+(j+1)*.042,j*.084,lamp('#e45924',.832))
    b.rotation.y=a.rotation.y
  }
  const iron=metal('#414540',.59,.312)
  ball(q,0,.649,0,.183,.164,.183,iron)
  cyl(q,.144,.049,0,.803,0,iron,18)
  cyl(q,.14,.026,0,.834,0,black,18)
  ball(q,0,.854,0,.032,.031,.032,iron)
  cable(q,[[.162,.691,0],[.17,.921,0],[0,1.042,0],[-.158,.936,0],[-.154,.691,0]],.019,iron,12)
  rod(q,[.14,.649,0],[.264,.781,0],.038,iron,10)
  rod(q,[0,1.036,0],[0,2.418,0],.016,ink,9)
  cyl(q,.049,.699,0,1.944,0,agedTrim,10)
  // Carved fish on the suspended hook, a traditional hearth ornament.
  const fish=ball(q,0,1.523,0,.233,.087,.058,cedar)
  fish.rotation.z=-.146
  for(const s of [-1,1])ball(q,.192,1.521,s*.047,.023,.022,.011,brass)
  for(const s of [-1,1])box(q,.141,.037,.068,-.236,1.548+s*.037,0,cedar).rotation.z=-s*.615
  steam(ctx,q,.219,.803,0,.237)
  glow(q,0,.312,0,1.359,'#ff7e31',.353)
  const flame=group(ctx.root,INN[0]-z,down+.188,INN[2]+x)
  const embers=[]
  for(let j=0;j<7;j++){
    const t=ball(flame,.121*Math.cos(j*2.36),.128,.121*Math.sin(j*2.36),.047,.046,.033,lamp(j%2?'#ff6d1d':'#ffbb33',2.86))
    t.rotation.z=(r()-.5)*.65;embers.push(t)
  }
  ctx.update.push(t=>{
    for(let i=0;i<embers.length;i++)embers[i].scale.y=.069+.039*Math.sin(t*9.91+i*7.26)+.013*Math.sin(t*23.11+i*1.77)
  })
  ctx.range(flame,INN[0]-z,INN[2]+x,15)
  const [a,b]=n.at(x,z)
  ctx.lamp(a,.997,b,'#ff8a35',1.788,2.81)
  const tray=group(q,-1.071,.054,.974)
  box(tray,.71,.059,.617,0,.042,0,rich,.027)
  teapot(tray,0,.072,-.098)
  screen(p,3.873,1.716,-2.628,2.667).rotation.y=-HALF
}

function corner(p,n){
  const bay=group(p,-2.539,down,-.594);bay.rotation.y=Math.PI
  const shoeTop=chest(bay,0,0,0,2.351,2,.26)
  n.block(-2.539,-.593,2.437,.562,down-.11,down+.706)
  for(let j=0;j<6;j++){
    const t=group(bay,-.82+j*.323,shoeTop-.004,.041)
    t.rotation.y=(r()-.5)*.33
    for(const s of [-1,1]){
      box(t,.084,.026,.206,.046*s,.017,0,clay,.013)
      box(t,.086,.047,.108,.046*s,.042,-.044,j%2?teal:'#ad894c',.018)
    }
  }
  const side=group(p,-3.723,down,-2.221);side.rotation.y=HALF
  const sideTop=chest(side,0,0,0,1.627,3,.213)
  n.block(-3.724,-2.227,.552,1.681,down-.112,down+.814)
  const vase=group(side,-.389,sideTop+.026,0)
  ball(vase,0,.143,0,.126,.171,.126,teal)
  cyl(vase,.054,.231,0,.269,0,teal,14)
  cyl(vase,.061,.019,0,.383,0,brass,12)
  for(let j=0;j<17;j++){
    const a=j*2.417,x=.255*Math.cos(a),y=.594+r()*.292,z=.154*Math.sin(a)
    rod(vase,[0,.277,0],[x,y,z],.004,'#526534',5)
    ball(vase,x,y,z,.036,.038,.036,j%3?'#ecb69e':'#cc6351')
  }
  for(let i=0;i<4;i++)box(side,.251,.039,.164,.351,sideTop+(i+.5)*.039,.09,colors[i]).rotation.y=.268*i
  for(let i=0;i<2;i++)panel(side,.671,.924,(i-.5)*.725,1.591,-.225,travelPrint(i+1),0,0,.154)
  box(p,.631,.057,.447,-1.917,down+.036,-2.31,rust,.037)
  const counter=group(p,1.42,down,-5.338)
  const counterTop=chest(counter,.516,0,0,1.721,2,.246)
  n.block(1.937,-5.338,1.751,.57,down-.076,down+.812)
  for(let j=0;j<10;j++){
    const h=.251+r()*.139
    box(counter,.081,h,.231,.133+j*.089,counterTop+h*.5,0,colors[j%8])
    box(counter,.053,.033,.004,.133+j*.089,.816,.119,paper)
  }
  pot(p,3.619,down,-5.167,.92,2)
  n.block(3.56,-5.126,.64,.677,down-.1,down+1.121)
  screen(p,2.239,1.812,-5.629,2.494)
  board(p,.38,.923,-2.043,1.26,.202,badge('山里 民宿','','#654329','#eed49d',{vertical:true,mincho:true,ratio:.415}),0,.342,false,agedTrim)
}
function upper(ctx,p,n){
  const g=group(p,0,up,0)
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)mat(g,1.871+i*1.325,.041,-.762-j*1.019,1.312,.997,j%2)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)mat(g,-3.071+i*1.476,.041,-1.361-j*1.998,1.454,1.977,(j+i)%2)
  const desk=group(g,-2.497,0,-1.208);desk.rotation.y=Math.PI
  box(desk,1.371,.084,.572,0,.499,0,drift,.015)
  n.block(-2.497,-1.208,1.384,.617,up-.157,up+.569)
  for(const s of [-1,1])for(const t of [-1,1])box(desk,.065,.47,.068,.581*s,.244,.237*t,old)
  for(const s of [-1,1])box(desk,.321,.041,.408,.171*s,.564,0,linen,.015).rotation.z=.067*s
  box(desk,.013,.018,.274,.109,.606,-.057,deep).rotation.y=-.611
  for(let j=0;j<9;j++)box(desk,.206,.007,.008,-.178,.583,-.134+j*.031,'#a89c84')
  const light0=group(desk,.501,.499+.084/2-.007,-.018)
  cyl(light0,.109,.028,0,.021,0,teal,14)
  rod(light0,[0,.03,0],[.058,.328,0],.013,brass)
  rod(light0,[.058,.327,0],[-.107,.441,0],.017,brass)
  mesh(light0,new T.CylinderGeometry(.045,.116,.085,13),-.126,.407,0,teal)
  cyl(light0,.081,.011,-.126,.363,0,warmLight,12)
  box(g,.561,.107,.543,-2.443,.094,-1.964,check,.051)
  pot(g,-3.493,.043,-.594,.562,3)
  const matTop=.041-.019+.042/2
  const futon=group(g,2.63,matTop-(.076-.146/2),-2.264)
  box(futon,1.51,.146,2.467,0,.076,0,linen,.057)
  box(futon,1.624,.17,1.866,0,.167,.231,check,.069)
  box(futon,1.624,.083,.284,0,.252,-.632,linen,.037)
  box(futon,.801,.169,.447,0,.231,-.911,linen,.064)
  for(const x of [-.649,-.527,.527,.649])box(futon,.041,.009,1.573,x,.253,.323,paper)
  for(let j=0;j<7;j++){
    const x=-.416+(j%3)*.236
    const a=group(futon,x,.261,-.199+Math.floor(j/3)*.591)
    a.rotation.y=r()*.4+.54
    for(let i=0;i<3;i++)box(a,.13,.006,.009,0,0,.044*i,'#a5b9a0')
  }
  n.block(2.636,-2.26,1.591,2.443,up-.039,up+.422)
  screen(g,3.873,1.226,-2.241,2.681).rotation.y=-HALF
  screen(g,2.341,1.238,-5.635,2.748)
  const unit=group(g,-3.619,0,-3.192);unit.rotation.y=HALF
  const unitTop=chest(unit,0,0,0,1.743,2,.184)
  n.block(-3.62,-3.17,.533,1.823,up-.053,up+.886)
  for(let j=0;j<6;j++)box(unit,.264,.056,.196,-.567,unitTop+(j+.5)*.056,0,colors[j])
  gramophone(ctx,unit,unitTop)
  board(unit,.314,.734,.498,1.479,-.314,badge('山水長閑','','#e2cd9a','#483526',{vertical:true,mincho:true}),0,.102,false,ink)
  board(unit,.726,.994,-.139,1.508,-.315,travelPrint(2),0,.141,false,agedTrim)
  const boxLamp=group(g,1.366,.039,-3.119)
  box(boxLamp,.324,.072,.328,0,.041,0,rich)
  box(boxLamp,.272,.516,.269,0,.331,0,warmLight,.018)
  box(boxLamp,.311,.068,.313,0,.604,0,cedar)
  for(const t of [-1,1])for(const s of [-1,1])box(boxLamp,.022,.546,.021,.132*s,.33,.13*t,old)
  n.block(1.376,-3.119,.318,.323,up-.057,up+.702)
}

function gramophone(ctx,base,top){
  const g=group(base,.184,top-(.069-.123/2),.024)
  box(g,.731,.123,.409,0,.069,0,rich,.012)
  box(g,.677,.03,.401,0,.144,0,'#5a5753')
  for(let i=0;i<11;i++)box(g,.013,.083,.009,-.298+i*.028,.071,.206,black)
  for(const x of [.141,.244])cyl(g,.029,.047,x,.063,.206,brass,12).rotation.x=HALF
  cyl(g,.171,.061,-.108,.173,0,ink,22)
  const tone=group(g,.218,.209,-.099)
  cyl(tone,.041,.091,0,.012,0,steel,10)
  cable(tone,[[0,.042,0],[-.047,.049,.119],[-.083,.026,.213]],.012,steel,8)
  box(tone,.049,.037,.059,-.088,.027,.209,black)
  g.updateWorldMatrix(true,true)
  const spot=g.localToWorld(new T.Vector3(-.108,.207,0))
  const rec=group(ctx.root,...spot)
  cyl(rec,.167,.006,0,0,0,black,30)
  cyl(rec,.059,.005,0,.006,0,rust,22)
  cyl(rec,.012,.019,0,.016,0,brass,8)
  for(let j=0;j<4;j++)box(rec,.091,.003,.002,0,.009,j*.007-.013,paper)
  for(let j=0;j<10;j++)mesh(rec,new T.TorusGeometry(.068+j*.009,.001,3,28),0,.0054,0,j%2?coal:steel).rotation.x=HALF
  freeze(rec)
  ctx.disc={play:false,x:spot.x,y:spot.y,z:spot.z}
  const action={
    id:'record',x:spot.x,z:spot.z,y:up,
    radius:1.99,hint:'播放唱片',tip:'山里 · 唱机',
    run(){ctx.disc.play=!ctx.disc.play;action.hint=ctx.disc.play?'收起唱针':'播放唱片'
      ctx.events.push({id:'record',...ctx.disc})}
  }
  ctx.actions.push(action)
  ctx.update.push((t,dt)=>{
    if(ctx.disc.play)rec.rotation.y-=dt*3.49
  })
  ctx.range(rec,spot.x,spot.z,21)
}
const steel=metal('#a39577',.43,.47),coal='#4a4542'

export function minshuku(ctx,house){
  const [x,y,z]=INN
  const root=group(ctx.root,x,y,z);root.rotation.y=-HALF;root.name='山里の民宿'
  const inner=group(root)
  const n=ctx.nav.local(INN,'山里の民宿')
  for(const s of [-1,1]){
    const leaf=house.getObjectByName('山里引戸 '+s)
    root.attach(leaf)
    slider(ctx,INN,leaf,{width:1.032,amount:s*.792,height:2.422,label:'山里引戸',linkX:0,offset:.099})
  }
  space(ctx,inner,n)
  steps(inner,n);corner(inner,n)
  hearth(ctx,inner,n);upper(ctx,inner,n)
  light(inner,-1.761,2.79,-2.363,.894)
  light(inner,1.947,2.746,-.83,.615)
  light(inner,-1.271,5.524,-2.536,.923)
  light(inner,2.514,5.533,-2.071,1.03)
  clockFace(ctx,inner,-3.289,2.077,-5.552,.226,0,'山里')
  for(const [u,h,v,k] of [
    [0,1.786,-.743,1.712],[-1.865,2.236,-2.64,1.827],[2.231,2.091,-2.434,1.124],
    [-2.984,1.891,-4.652,1.147],[1.821,2.176,-4.894,1.172],[-.18,3.898,-4.927,1.296],
    [2.072,4.686,-2.329,2.03],[-1.863,4.601,-2.43,1.814],[-2.727,4.311,-1.212,.763]
  ]){
    const [a,b]=n.at(u,v);ctx.lamp(a,h,b,'#ffce89',k,3.654,1.077)
  }
  freeze(inner)
  ctx.range(inner,x+2,z,34)
  ctx.dry(inner)
}

