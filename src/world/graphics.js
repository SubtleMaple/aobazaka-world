import * as T from 'three'
import {paint,panel,box,group,random,lamp} from '../kit.js'

export const sans='"Yu Gothic","Meiryo","Microsoft YaHei",sans-serif'
export const serif='"Yu Mincho","MS Mincho","SimSun",serif'
export function text(c,word,x,y,size,tint='#fff',width=2048,align='center',font=sans,weight=700){
  c.font=weight+' '+size+'px '+font
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=tint;c.fillText(word,x,y,width)
}
export function rectangle(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
export function circle(c,x,y,r,tint){
  c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
export function poly(c,pts,tint){
  c.fillStyle=tint;c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.closePath();c.fill()
}
export function line(c,pts,tint,width=1){
  c.strokeStyle=tint;c.lineWidth=width;c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.stroke()
}
export function arrow(c,x,y,angle,tint,w=80){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w/100,w/100)
  line(c,[[-48,0],[42,0]],tint,14)
  line(c,[[2,-41],[44,0],[2,41]],tint,14)
  c.restore()
}
const cache=new Map()
export function badge(label,sub='',bg='#1d434a',fg='#fff8df',opts={}){
  const key=JSON.stringify([label,sub,bg,fg,opts])
  if(!cache.has(key)){
    const {vertical=false,rim=true,mincho=false,ratio=vertical?.32:3}=opts
    const w=vertical?256:768,h=Math.round(w/ratio)
    cache.set(key,paint(w,h,(c,w,h)=>{
      rectangle(c,0,0,w,h,bg)
      if(rim){
        const d=Math.min(w,h)
        c.lineWidth=d*.018;c.strokeStyle=fg;c.strokeRect(.052*d,.052*d,w-.104*d,h-.104*d)
      }
      if(vertical){
        const chars=[...label]
        for(let i=0;i<chars.length;i++)text(c,chars[i],w/2,h*(.1+.8*(i+.5)/chars.length),Math.min(.74*w,h*.74/chars.length),fg,.8*w,'center',mincho?serif:sans)
      }else{
        text(c,label,w*.5,h*(sub?.39:.52),h*(sub?.5:.67),fg,w*.875,'center',mincho?serif:sans)
        if(sub)text(c,sub,w*.5,h*.778,h*.162,fg,w*.82,'center','Arial,'+sans)
      }
    }))
  }
  return cache.get(key)
}
export function board(p,w,h,x,y,z,t,rot=0,light=.32,back=false,frame='#283940',depth=.095){
  const a=group(p,x,y,z);a.rotation.y=rot
  box(a,w+.044,h+.05,depth,0,0,0,frame,.009)
  const front=panel(a,w,h,0,0,depth*.5+.002,t,0,0,light)
  if(back)panel(a,w,h,0,0,-depth*.5-.002,back===true?t:back,Math.PI,0,light)
  a.userData.panel=front
  return a
}
export function practical(hex,power=1){
  const m=lamp(hex,power).clone()
  m.userData.practical=true
  return m
}
export function glass(tint='#a3c3cb',opacity=.175){
  return new T.MeshStandardMaterial({color:tint,roughness:.25,metalness:.3,transparent:true,depthWrite:false,opacity,side:T.DoubleSide})
}

// Woodblock-style neighbourhood prints. Small graphic forms remain readable
// at platform distance. Paper grain and a typeset footer hold the set together.
const series=new Map()
export function travelPrint(index){
  if(series.has(index))return series.get(index)
  const r=random(index*89+10)
  const t=paint(480,720,(c,w,h)=>{
    const i=index%4
    const palettes=[
      ['#f6b76c','#a3443a','#255262','#172e3d','#fbefd4'],
      ['#7290ac','#588894','#365374','#1e3553','#f7dfb5'],
      ['#f6e8be','#df7949','#9eb1a2','#263e3f','#ffffdd'],
      ['#ee9990','#c68188','#504567','#25344e','#ffeec1']]
    const [sky,a,b,ink,white]=palettes[i]
    rectangle(c,0,0,w,h,'#fff4df')
    c.save();c.beginPath();c.rect(15,15,450,570);c.clip()
    const wash=c.createLinearGradient(0,15,0,525)
    wash.addColorStop(0,sky);wash.addColorStop(1,white)
    rectangle(c,0,0,w,h,wash)
    circle(c,[301,198,281,319][i],194,88,i===2?a:white)
    for(let j=0;j<35;j++)rectangle(c,r()*490,r()*275,10+r()*112,.6+r()*3,'#fff3dd57')
    for(let j=0;j<3;j++){
      const points=[[0,670]]
      for(let x=-8;x<=500;x+=8)points.push([x,328+j*95+44*Math.sin(x*.018+j)+25*r()-Math.sin(x*.004)*53])
      points.push([500,650]);poly(c,points,[a,b,ink][j])
    }
    if(i===1||i===3){
      rectangle(c,0,398,w,240,b)
      for(let j=0;j<100;j++)rectangle(c,r()*460,414+r()*160,r()*109,1+r()*4,r()<.46?ink+'89':white+'96')
    }
    if(i===0||i===2){
      for(let j=0;j<26;j++){
        const x=r()*460,y=374+r()*145
        rectangle(c,x,y,41,233,ink)
        for(let k=0;k<4;k++)if(r()>.4)rectangle(c,x+4+k*7,y+7,4,8,white)
      }
      rectangle(c,142,298,15,281,ink);rectangle(c,319,298,15,281,ink)
      for(let y of [281,327])rectangle(c,111,y,254,18,ink)
      poly(c,[[92,254],[226,271],[379,254],[361,283],[113,283]],ink)
      rectangle(c,109,282,254,6,a)
      rectangle(c,224,286,22,48,ink)
    }
    for(let j=0;j<7;j++){
      const x=r()*310+80,y=r()*83+95
      line(c,[[x-12,y-4],[x,y+2],[x+8,y-6]],ink,2.4)
    }
    for(let j=0;j<17000;j++)rectangle(c,r()*w,r()*h,1+r()*1.45,r()*2.4,r()>.4?'#fff6cc29':'#0c16271d')
    c.restore()
    text(c,['青 葉 坂','夏 の 川','八 幡 森','宵 の 橋'][i],36,626,49,ink,301,'left',serif,900)
    text(c,['AOBAZAKA','KAWASEMI','HACHIMAN','YOINOHASHI'][i],38,679,19,ink,312,'left','Georgia',600)
    rectangle(c,366,609,72,76,a)
    text(c,'散 歩',403,634,23,white,64)
    text(c,'0'+(i+1),403,663,28,white,59)
  })
  series.set(index,t)
  return t
}
