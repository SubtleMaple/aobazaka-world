import {currentPlace,places} from '../player/places.js'
import {clockText} from '../world/climate.js'
import {impression} from '../world/mapart.js'
import {random} from '../kit.js'

const ink='#1e4145',teal='#426859',red='#af4532'
const ming='"Yu Mincho","Songti SC","SimSun",serif'
const pad=n=>String(n).padStart(2,'0')
const jpWeather=['晴れ','霞','雨']
function locate(feet,yaw){
  const place=currentPlace(feet)
  if(place)return place
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw)
  let best=Infinity,selected=null
  for(const candidate of places){
    for(const [x,z] of [candidate.pin,...candidate.points.map(p=>p[1])]){
      const X=x-feet.x,Z=z-feet.z,d=Math.hypot(X,Z)
      const aim=(X*fx+Z*fz)/Math.max(.01,d)
      if(aim<.624||d>26)continue
      const score=d+45*(1-aim)
      if(score<best){best=score;selected=candidate}
    }
  }
  return selected||{stamp:'葉',jp:'青葉坂の風景',en:'AOBAZAKA'}
}

// The photograph is a fresh render from the player's eyes. Its border is
// composed separately so the controls never appear on a saved postcard.
export function postcard(source,feet,state,complete=false,yaw=0){
  const p=locate(feet,yaw),r=random(1789)
  const canvas=document.createElement('canvas')
  const w=source.width,h=source.height
  const k=Math.min(w/1060,h/477)
  const gap=Math.ceil(22*k)
  canvas.width=w+gap*2;canvas.height=h+gap+Math.ceil(128*k)
  const c=canvas.getContext('2d',{alpha:false})
  c.fillStyle='#fbf3df';c.fillRect(0,0,canvas.width,canvas.height)
  for(let i=0;i<23100;i++){
    c.fillStyle=i%2?'#2c2c2612':'#ffffff6c'
    const x=r()*canvas.width,y=r()*(128*k+gap*2)
    c.fillRect(x,y>gap?y+h:y,k*r()*1.75,k*r())
  }
  c.drawImage(source,gap,gap,w,h)
  c.lineWidth=k*.83;c.strokeStyle='#3f412b50';c.strokeRect(gap-.61*k,gap-.61*k,w+1.22*k,h+1.22*k)
  c.translate(gap,h+gap)
  c.scale(k,k)
  const right=w/k
  const text=(s,x,y,font,tint=ink,max=right)=>{
    c.font=font;c.fillStyle=tint;c.fillText(s,x,y,max)
  }
  c.lineWidth=1.27;c.strokeStyle='#2b554577'
  c.beginPath();c.moveTo(0,103.33);c.lineTo(right-133,103.33);c.stroke()
  c.fillStyle=red;c.beginPath();c.arc(20,41.279,12.37,0,Math.PI*2);c.fill()
  c.fillStyle=teal;c.beginPath()
  for(const [x,y] of [[0,62],[12,44],[21,55],[39,33],[58,62]])c.lineTo(x,y)
  c.closePath();c.fill()
  c.strokeStyle='#fff7dc';c.lineWidth=1.53;c.beginPath()
  c.moveTo(4,59);c.quadraticCurveTo(20,54,30,58);c.quadraticCurveTo(41,62,54,56);c.stroke()
  text(p.east?'水 ノ 宮':'青 葉 坂',70,60,'700 34px '+ming)
  text(p.east?'M I Z U N O M I Y A   /   J A P A N':'A O B A Z A K A    /    J A P A N',1,88,'13.8px Georgia',teal)
  c.fillStyle='#244c483b';c.fillRect(275,27,1,61)
  text(p.jp,304,59,'700 28px '+ming,ink,right-740)
  text(p.en.split('').join(' '),305,87,'14.1px Georgia',teal,right-741)
  c.textAlign='right'
  text(clockText(state.hour)+'   ·   '+jpWeather[state.weather],right-231,59,'24px Georgia,'+ming)
  text(complete?'町 歩 き   •   二 十 四 景 踏 破':'風 景 印   ·   町 歩 き',right-231,87,'14.7px '+ming,teal)
  c.strokeStyle=red;c.lineWidth=1.29
  for(let i=0;i<4;i++){
    c.beginPath()
    for(let j=0;j<42;j++){
      const a=right-199+j*2.68
      c.lineTo(a,45+8.47*i+3.63*Math.sin(j*.288))
    }
    c.stroke()
  }
  impression(c,right-61,61,51,p.stamp,red,p.east?'水ノ宮':'青葉坂',-.15)
  return {canvas,filename:`Aobazaka-${pad(p.index||0)}-${p.jp}-${clockText(state.hour).replace(':','')}.png`}
}

