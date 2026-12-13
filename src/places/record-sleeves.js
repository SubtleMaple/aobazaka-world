import {paint,random} from '../kit.js'
import {text,circle,rectangle as rect,line,poly,serif} from '../world/graphics.js'

const pale='#fff1ce',ink='#201e27',salmon='#eb5930',sea='#156472'
const font='"Arial Black","Arial",sans-serif'
const titles=[
  ['波を待つ','WAITING FOR THE TIDE'],['夜の急行','NIGHT EXPRESS'],['八月の午後','SUNDAY IN AUGUST'],
  ['海辺のピアノ','BLUE NOTEBOOK'],['雨の国','COUNTRY OF RAIN'],['遠い灯り','DISTANT LIGHTS'],
  ['夢見坂','DREAMING HILL'],['金曜日','FRIDAY IN TOWN'],['窓の向こう','OPEN WINDOWS'],
  ['夜明け前','BEFORE DAWN'],['澄んだ空','A CLEAR SKY'],['あの街へ','BACK TO TOWN']
]
const colors=[
  ['#bae4d1','#146b73','#f28558','#354457'],['#1e2644','#f1aa4d','#de5037','#342832'],
  ['#e78253','#4d3555','#ffca69','#211d34'],['#326489','#9fd5bf','#fff3b9','#152a3c'],
  ['#314d61','#70899c','#9ec3c7','#203043'],['#174955','#ebbd85','#ec6948','#1c3347'],
  ['#f5cf8e','#e98b67','#7b494b','#404969'],['#9a464e','#ffbd63','#fff3b6','#3c293d'],
  ['#4e7698','#b1deb2','#d9754d','#24343a'],['#544e76','#e68677','#fac165','#312939'],
  ['#a2dbde','#226456','#e6af56','#343b42'],['#e4ab69','#8c4140','#ece6bf','#362d41']
]
function railway(c,r,b,g,d){
  circle(c,222,117,86,g)
  for(let i=0;i<31;i++){
    const x=r()*391-3,h=r()*168+24,y=261-h
    rect(c,x,y,35,h,d)
    for(let j=0;j<h/10-1;j++)if(r()>.51)rect(c,x+5,y+9+j*10,14,4,r()>.3?b:g)
  }
  rect(c,0,235,384,149,b)
  for(const s of [-1,1]){
    line(c,[[192+67*s,240],[192+168*s,384]],d,8)
    line(c,[[192+52*s,240],[192+129*s,384]],pale,3)
  }
  rect(c,136,139,114,132,ink)
  rect(c,140,147,106,119,g)
  rect(c,139,157,107,66,d)
  for(let i=0;i<3;i++)rect(c,143+i*35,173,30,39,pale)
  rect(c,166,159,59,11,b)
  for(const x of [153,231])circle(c,x,243,10,pale)
  line(c,[[0,19],[100,39],[261,83],[384,92]],d,3)
  line(c,[[61,0],[144,38],[303,89],[384,119]],d,2)
}
function singer(c,r,a,b,d){
  const path=[[0,320],[39,272],[115,219],[146,167],[143,141],[157,93],[172,59],[235,44],[262,65],[269,93],
    [268,119],[283,134],[278,141],[270,143],[269,156],[257,163],[265,169],[257,176],[255,192],[247,201],
    [214,197],[209,220],[229,242],[289,289],[304,384],[0,384]]
  circle(c,211,149,126,b)
  poly(c,path,d)
  line(c,[[264,117],[254,113],[233,115]],a,3)
  line(c,[[261,121],[248,125],[238,121]],a,4)
  circle(c,191,143,18,b);circle(c,191,143,12,d);circle(c,191,167,5,pale)
  for(let i=0;i<37;i++){
    const x=168+r()*47,y=42+i*6
    line(c,[[x,y],[x-62,y+12],[x-116,y+100],[x-167,y+116]],d,6+r()*10)
  }
  for(let i=0;i<17;i++)line(c,[[309+i*4,129],[309+i*4,189+44*Math.sin(i*.64)]],d,2)
}
function water(c,r,b,g,d,i){
  const x=i%2?117:253
  circle(c,x,144,71,g)
  for(let j=0;j<3;j++){
    const pts=[[0,295],[0,172+j*38]]
    for(let k=0;k<=18;k++)pts.push([k*22,187+j*34+35*Math.sin(k*.31+j)+r()*13])
    pts.push([396,301])
    poly(c,pts,j===2?d:b)
  }
  rect(c,0,234,384,150,b)
  for(let j=0;j<130;j++)rect(c,20+r()*341,242+r()*135,7+r()*47,r()*3,pale+'77')
  for(let j=0;j<18;j++)rect(c,x-22+r()*28,245+5*j,27+r()*25,2.7,pale)
  const u=i%2?270:96
  line(c,[[u,167],[u,269]],d,4)
  poly(c,[[u-2,176],[u-63,253],[u-2,253]],pale)
  poly(c,[[u+5,191],[u+41,253],[u+5,253]],g)
  poly(c,[[u-73,260],[u+54,263],[u+21,277],[u-58,277]],d)
  for(let j=0;j<3;j++)line(c,[[u-48+j*36,113+j*6],[u-36+j*36,120+j*6],[u-23+j*36,114+j*6]],d,2.3)
}
function keys(c,r,b,g,d){
  for(let i=0;i<8;i++)circle(c,194,160,(8-i)*20,i%2?d:b)
  circle(c,194,160,87,d);circle(c,194,160,35,g);circle(c,194,160,9,pale)
  c.save();c.translate(-71,209);c.rotate(-.237)
  for(let i=0;i<18;i++)rect(c,i*30,0,27,111,pale)
  for(let i=0;i<18;i++)if(![2,6].includes(i%7))rect(c,i*30-9,-3,18,65,d)
  c.restore()
}
export const albums=titles.map(([jp,en],i)=>paint(384,384,(c,w,h)=>{
  const r=random(177+i),[a,b,g,d]=colors[i]
  rect(c,0,0,w,h,a)
  c.save()
  c.beginPath();c.rect(5,5,w-10,h-10);c.clip()
  const type=[0,1,2,3,1,0,2,3,0,1,0,3][i]
  if(type===0)water(c,r,b,g,d,i)
  if(type===1)railway(c,r,b,g,d)
  if(type===2)singer(c,r,a,b,d)
  if(type===3)keys(c,r,b,g,d)
  c.restore()
  const band=i%2?8:302
  rect(c,0,band,384,74,d)
  text(c,en,17,band+28,37,pale,355,'left',font,900)
  text(c,jp+'　／　青葉レーベル',18,band+58,17,g,269,'left',serif,800)
  text(c,'AO–0'+(17+i),361,band+58,15,pale,74,'right','Arial')
  for(let j=0;j<5200;j++)rect(c,r()*384,r()*384,1+r()*3,.51+r()*1.42,r()<.5?'#f5f0bd2b':'#17122329')
}))
export const record=paint(448,448,c=>{
  circle(c,224,224,221,'#111218')
  for(let i=73;i<219;i+=3){
    c.beginPath();c.arc(224,224,i,0,Math.PI*2);c.lineWidth=1.44;c.strokeStyle=i%9?'#232429':'#3d4046';c.stroke()
  }
  for(const a of [.192,3.333]){
    c.beginPath();c.arc(224,224,221,a,a+.684);c.lineTo(224,224);c.closePath();c.fillStyle='#89a6a433';c.fill()
  }
  circle(c,224,224,71,salmon);circle(c,224,224,63,pale);circle(c,224,224,60,salmon)
  text(c,'AOBA',224,198,29,pale,99,'center',font,900)
  text(c,'S T E R E O',224,244,10,ink,79)
  text(c,'33 ⅓',224,263,14,pale,59)
  circle(c,224,224,7,ink)
})
export const recordLogo=paint(1544,276,(c,w,h)=>{
  rect(c,0,0,w,h,'#e5af3b')
  for(const y of [13,251])rect(c,0,y,w,11,'#aa392c')
  for(const y of [30,240])rect(c,0,y,w,5,'#fff0b7')
  circle(c,152,136,102,ink);circle(c,152,136,96,pale);circle(c,152,136,93,ink)
  circle(c,152,136,43,salmon);circle(c,152,136,11,pale)
  for(let j=0;j<3;j++)line(c,[[67+j*19,238],[124+j*19,183]],pale,6)
  text(c,'青葉レコード',793,111,141,ink,1003)
  text(c,'A O B A     R E C O R D S     •     S T E R E O     S I N C E    1 9 7 6',797,209,35,'#8e301f',989,'center','Arial')
  rect(c,1334,51,157,173,sea)
  text(c,'中古',1411,99,59,pale,140)
  text(c,'買取',1411,178,59,pale,140)
})

