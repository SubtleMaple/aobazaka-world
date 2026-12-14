import * as T from 'three'
import {box,cable,mesh,cyl,panel,paint,group,HALF,random,rod,metal} from '../../kit.js'
import {circle,rectangle,glass,badge,text,line,serif} from '../../world/graphics.js'
import {steam} from '../../world/effects.js'

const jade='#2a6a5b',china='#f5efdd',caramel='#c18343',mint='#5b903e',bean='#52271c'
const steel=metal('#b6b5ab'),gold=metal('#cfaa67')
const shortcake='#ffe298',sponge='#e4bb71',sugar='#ffefdd',honey='#aa5626',strawberry='#dd3e27'
const glassware=glass('#c4e1db',.26)
const ball=new T.SphereGeometry(1,10,7)
const fruit=new T.SphereGeometry(1,7,6)
const r=random(8243)
const curve=(pts,n=18)=>new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n)
const teacup=curve([[.005,.018],[.037,.018],[.04,.029],[.052,.036],[.059,.051],[.065,.084],[.064,.093],[.057,.094],[.052,.058],[.042,.044],[.029,.041],[.001,.041]],24)
const dish=curve([[0,0],[.062,0],[.081,.009],[.111,.012],[.118,.02],[.109,.023],[.075,.012],[0,.009]],18)
const parfait=curve([[.001,0],[.052,.002],[.051,.009],[.014,.018],[.009,.056],[.045,.094],[.057,.163],[.062,.226],[.073,.282],[.066,.283],[.059,.244],[.047,.121],[.002,.086]])
function orb(p,x,y,z,u,v,w,m,geo=ball){
  const b=mesh(p,geo,x,y,z,m);b.scale.set(u,v,w);return b
}
function plate(p,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  mesh(g,dish,0,0,0,china)
  const lip=mesh(g,new T.TorusGeometry(.103,.0024,4,21),0,.019,0,jade);lip.rotation.x=HALF
  return g
}
function berry(p,x,y,z,k=1){
  const g=group(p,x,y,z);g.scale.setScalar(k)
  orb(g,0,.02,0,.023,.03,.021,strawberry,fruit)
  for(let j=0;j<3;j++){
    const a=j*2.094
    orb(g,.011*Math.sin(a),.043,.011*Math.cos(a),.006,.004,.015,mint,fruit).rotation.y=a
  }
}
export function pastry(p,x,y,z,i=0,scale=1.091){
  const base=plate(p,x,y,z,scale)
  const g=group(base,0,-[.003,.008,.008,.01][i],0)
  if(i===0){
    for(let k=0;k<5;k++){
      const tint=k%2===0?sponge:k===1?'#ec9171':sugar
      box(g,.127,.019,.103,0,.022+.018*k,0,tint)
    }
    box(g,.13,.015,.106,0,.110,0,sugar)
    for(let j=0;j<3;j++)orb(g,.048-.049*j,.122,-.021,.021,.016,.025,sugar,fruit)
    berry(g,.012,.133,-.02)
    box(g,.031,.018,.007,-.024,.126,.032,bean).rotation.x=-.34
  }else if(i===1){
    for(let j=0;j<3;j++){
      cyl(g,.076,.027,0,.031+.029*j,0,'#e7b465',16)
      cyl(g,.071,.005,0,.044+.029*j,0,caramel,16)
    }
    cyl(g,.057,.004,0,.105,0,honey,13)
    box(g,.039,.015,.043,-.009,.114,.006,shortcake)
    for(let j=0;j<5;j++)orb(g,.044+r()*.034,.035,.034+r()*.034,.013,.014,.013,'#35274e',fruit)
  }else if(i===2){
    mesh(g,new T.CylinderGeometry(.052,.071,.088,16),0,.061,0,'#ffdc8b')
    cyl(g,.056,.012,0,.108,0,honey,16)
    orb(g,.017,.125,.004,.03,.023,.027,sugar)
    orb(g,.013,.152,.006,.017,.018,.016,'#cc2f18')
    rod(g,[.014,.159,.006],[.047,.188,.013],.0026,mint,5)
  }else{
    for(let j=0;j<4;j++)cyl(g,.071,.019,0,.029+.019*j,0,j%2?bean:'#8c6a4a',10)
    orb(g,.016,.107,.011,.031,.014,.029,sugar)
    box(g,.051,.035,.005,.04,.119,-.008,bean).rotation.z=.314
  }
  return base
}
const foam=paint(156,156,c=>{
  circle(c,78,78,76,'#995323')
  circle(c,79,79,66,'#d99246')
  for(let i=0;i<5;i++){
    c.beginPath()
    const d=57-9*i,x=78,y=85-i*6.9
    c.moveTo(x,y+d*.667)
    c.bezierCurveTo(x-d*1.341,y-d*.146,x-d*.626,y-d*.936,x,y-d*.516)
    c.bezierCurveTo(x+d*.626,y-d*.936,x+d*1.341,y-d*.146,x,y+d*.667)
    c.fillStyle=i%2?'#cf924f':'#fff1c4';c.fill()
  }
  line(c,[[77,125],[76,84],[80,52]],'#fff3da',4)
})
export function coffee(ctx,p,x,y,z,tint=china,hot=true){
  const base=plate(p,x,y,z,1.058)
  const g=group(base,0,-.011,0)
  mesh(g,teacup,0,.002,0,tint)
  cyl(g,.057,.003,0,.091,0,bean,19)
  const rim=mesh(g,new T.TorusGeometry(.061,.0021,4,20),0,.095,0,gold);rim.rotation.x=HALF
  cable(g,[[.047,.029,0],[.074,.037,0],[.092,.059,0],[.09,.077,0],[.063,.072,0]],.0063,tint,12)
  panel(g,.113,.113,0,.093,0,foam,0,-HALF,.028)
  rod(base,[-.051,.024,.083],[.093,.023,.076],.003,steel,6)
  orb(base,-.054,.026,.083,.019,.004,.011,steel)
  if(hot)steam(ctx,g,0,.091,0,.269)
  return base
}
export function creamSoda(p,x,y,z,tint='#67b876'){
  const g=group(p,x,y,z)
  cyl(g,.101,.01,0,.005,0,'#d9b376',14)
  mesh(g,parfait,0,.009,0,glassware)
  mesh(g,new T.CylinderGeometry(.061,.037,.162,14),0,.194,0,tint)
  for(let i=0;i<8;i++){
    const a=i*2.4
    const q=box(g,.035,.042,.03,.033*Math.sin(a),.191+i*.013,.042*Math.cos(a),i%2?'#b9ebe5':'#c6e8c4')
    q.rotation.set(.434,a,.178)
  }
  orb(g,-.006,.304,.009,.064,.053,.06,sugar)
  orb(g,.019,.355,.016,.021,.021,.019,strawberry)
  rod(g,[.017,.361,.016],[.056,.41,.019],.0022,'#79513b',5)
  rod(g,[.013,.179,-.023],[.069,.425,-.055],.005,red,6)
  rod(g,[.069,.423,-.055],[.126,.449,-.047],.005,red,6)
  for(let i=0;i<9;i++)orb(g,.054*Math.sin(2.39*i),.149+.013*i,.054*Math.cos(2.39*i),.004,.004,.004,china,fruit)
}
const red='#c44228',navy='#183e40',cream='#ffefcf',golden='#ebbd77'
function emblem(c,x,y,k,fg=cream){
  c.save();c.translate(x,y);c.scale(k,k)
  c.fillStyle=fg
  c.beginPath();c.arc(64,2,21,-1.5,1.5);c.lineWidth=8;c.strokeStyle=fg;c.stroke()
  c.beginPath();c.ellipse(0,-7,69,48,0,0,Math.PI);c.fill()
  c.strokeStyle=fg;c.lineWidth=6
  for(let j=-1;j<=1;j++){
    c.beginPath();c.moveTo(j*25,-21);c.bezierCurveTo(j*25+21,-41,j*25-21,-48,j*25,-73);c.stroke()
  }
  for(let j=0;j<3;j++){
    const pts=[]
    for(let i=-14;i<=14;i++)pts.push([i*6,52+j*14+4*Math.cos(.56*i-j*.527)])
    line(c,pts,fg,5.3)
  }
  c.restore()
}
const items=[['汐待ちブレンド',450],['カフェオレ',550],['クリームソーダ',680],['紅茶とレモン',490],['苺のショート',560],['ホットケーキ',720],['自家製プリン',480],['ガトーショコラ',580]]
export const coffeeSign=paint(1664,392,(c,w,h)=>{
  rectangle(c,0,0,w,h,navy)
  for(const v of [12,21]){c.lineWidth=3;c.strokeStyle=golden;c.strokeRect(v,v,w-2*v,h-2*v)}
  emblem(c,211,183,1.421)
  rectangle(c,389,58,4,258,golden)
  text(c,'自 家 焙 煎  ・  喫 茶',999,75,47,golden,1034,'center',serif)
  text(c,'汐 待 ち 珈 琲',1001,202,158,cream,1006,'center',serif,900)
  text(c,'S  H  I  O  M  A  C  H  I        •        C  O  F  F  E  E        &        C  A  K  E',997,319,29,golden,1041)
})
export const roundLogo=paint(428,428,(c,w,h)=>{
  circle(c,214,214,211,navy)
  circle(c,214,214,199,golden)
  circle(c,214,214,194,navy)
  emblem(c,211,167,1.315)
  text(c,'汐 待 ち',214,320,54,cream,319,'center',serif)
})
export const offerings=paint(752,916,(c,w,h)=>{
  const r=random(733)
  rectangle(c,0,0,w,h,'#182e2a')
  for(let i=0;i<12072;i++)rectangle(c,r()*w,r()*h,1+r()*6,1+r()*2,i%3?'#aec7a213':'#ffffff0c')
  for(const v of [11,19]){c.lineWidth=2;c.strokeStyle=golden;c.strokeRect(v,v,w-2*v,h-2*v)}
  text(c,'お し な が き',w/2,81,62,golden,w-103,'center',serif)
  for(let i=0;i<8;i++){
    const y=196+i*73+(i>3?88:0)
    if(i===0||i===4){
      text(c,i===0?'C O F F E E   /   D R I N K S':'C A K E   /   S W E E T S',w/2,y-56,28,golden,w-103)
      line(c,[[52,y-28],[699,y-28]],golden,2)
    }
    text(c,items[i][0],63,y+9,46,cream,417,'left',serif)
    text(c,'¥ '+items[i][1],w-65,y+12,48,golden,191,'right',serif)
  }
  for(let j=0;j<3;j++){
    c.beginPath()
    for(let i=0;i<=100;i++)c.lineTo(92+i*5.7,866+j*7+4*Math.sin(.41*i+j*.53))
    c.strokeStyle=golden;c.lineWidth=1.7;c.stroke()
  }
})
export const flavors=items.slice(4).map(([name,price])=>badge(name,'¥ '+price,cream,navy,{ratio:2.619,mincho:true}))

