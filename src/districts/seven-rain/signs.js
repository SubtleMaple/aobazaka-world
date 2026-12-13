import {paint,random} from './kit.js'

export function text(c,s,x,y,size,ink='#262531',max=1024,weight=800){
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  c.font=weight+' '+size+'px "Yu Gothic","Microsoft Yahei",sans-serif'
  c.fillText(s,x,y,max)
}
export function disc(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
export function shape(c,line,ink){
  c.fillStyle=ink;c.fill(new Path2D(line))
}
export const brand=['#f27720','#e22d24','#008565']
export function stripes(c,x,y,w,h){
  c.fillStyle='#fffde5';c.fillRect(x,y,w,h)
  for(let i=0;i<3;i++){c.fillStyle=brand[i];c.fillRect(x,y+h*(.1+i*.28),w,h*.225)}
}
export function badge(c,x,y,d){
  c.save();c.translate(x,y);c.scale(d/500,d/500)
  c.fillStyle='#fffcdf';c.fillRect(0,0,500,500)
  c.fillStyle='#007c62';c.fillRect(15,15,470,470)
  shape(c,'M52 69 Q51 53 67 53 H433 Q450 53 448 69 L421 427 Q420 448 401 448 H95 Q79 448 78 428Z','#fffef5')
  shape(c,'M188 440 L290 440 L289 478 H187Z','#fffef5')
  shape(c,'M92 36 H380 Q293 83 262 145 H92 Z','#f37920')
  shape(c,'M199 465 Q194 382 203 305 H303 Q285 392 287 465Z M212 258 C231 143 304 73 404 30 L404 155 Q352 167 323 258Z','#e32d20')
  c.fillStyle='#fffcf1';c.fillRect(96,233,300,80)
  c.save();c.translate(247,276);c.scale(.97,1.25)
  c.font='1000 79px Arial Black, Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#007956'
  c.fillText('ELEVEn',0,0,354);c.restore()
  c.restore()
}
export const logo=paint(512,512,c=>badge(c,0,0,512))
export function notice(s,bg,ink='#fff',small='',w=512,h=160){
  return paint(w,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    text(c,s,w*.5,h*(small?.38:.53),h*(small?.51:.7),ink,w*.91)
    if(small)text(c,small,w/2,h*.817,h*.221,ink,w*.9)
  })
}
const promos=[
  ['新米、届きました。','手巻おにぎり','炭火焼 紅しゃけ','158','#f5b326','#bf281d'],
  ['摘みたて、ぎゅっ。','いちごミルク','北海道産 生クリーム','238','#fe7480','#93152e'],
  ['一杯ずつ、丁寧に。','深煎り珈琲','SEVEN CAFÉ   |   HOT','120','#b96629','#4e2018'],
  ['ひとくちで、ほっ。','あつあつ 肉まん','お店で蒸したて','168','#44abbb','#15516b']
]
export function poster(i){
  return paint(512,768,(c,w,h)=>{
    const [tag,title,subtitle,price,hue,dark]=promos[i], r=random(78+i)
    const g=c.createLinearGradient(0,0,320,690)
    g.addColorStop(0,hue);g.addColorStop(.6,'#fff4cd');g.addColorStop(1,hue)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<40;j++)disc(c,r()*512,r()*676,5+r()*32,'#fff5ce55')
    c.fillStyle=dark;c.fillRect(0,0,w,74)
    text(c,tag,256,38,36,'#fffce1',425)
    c.shadowColor='#ffc455';c.shadowBlur=7
    text(c,title,256,148,78,dark,476)
    c.shadowBlur=0;text(c,subtitle,256,222,32,dark,410)
    c.save();c.translate(254,447);c.rotate(-.13)
    c.fillStyle='#69201b66';c.beginPath();c.ellipse(14,149,187,40,0,0,7);c.fill()
    if(!i){
      shape(c,'M-187 81 L-40 -143 Q0 -188 48 -141 L196 80 Q225 153 145 154 H-142 Q-214 145 -187 81','#decbb1')
      shape(c,'M-191 58 L-44 -151 Q0 -202 45 -148 L184 62 Q209 130 141 135 H-137 Q-224 134 -191 58','#fffef4')
      for(let k=0;k<320;k++){
        const y=r()*250-134,x=(r()-.5)*(y+188)
        c.fillStyle=k%3===1?'#f2e7d1':'#f8f5df'
        c.beginPath();c.ellipse(x,y,8,4,k,0,7);c.fill()
      }
      disc(c,56,-24,43,'#ff8042')
      for(let k=0;k<34;k++)disc(c,52+60*r()-30,r()*55-48,3+r()*9,k%2?'#e85727':'#ffb453')
      c.fillStyle='#162426';c.fillRect(-86,27,171,130)
      for(let k=0;k<120;k++)disc(c,r()*168-85,27+126*r(),r()*4,'#2e423f')
    } else if(i===3){
      const g=c.createRadialGradient(-38,-47,20,0,20,179)
      g.addColorStop(0,'#fffcdf');g.addColorStop(.75,'#fcd483');g.addColorStop(1,'#b35015')
      for(let k=0;k<11;k++){c.beginPath();c.ellipse(0,0,174,137,k*.58,0,7);c.fillStyle=g;c.fill()}
      for(let k=0;k<10;k++){
        c.rotate(.628)
        shape(c,'M-19 -14 Q-12 -46 72 -122 Q-34 -34 -19 -14','#be621955')
      }
    }else{
      const glass=c.createLinearGradient(-124,0,125,0)
      const coffee=i===2
      glass.addColorStop(0,coffee?'#543326':'#f6999b');glass.addColorStop(.4,coffee?'#ae6534':'#ffe0d8');glass.addColorStop(1,coffee?'#482320':'#ba3041')
      shape(c,'M-122 -123 H122 L94 151 Q0 178 -94 151Z',glass)
      shape(c,'M-134 -96 L-126 -141 Q-116 -180 0 -177 Q115 -177 126 -146 L134 -96Z',coffee?'#36221d':'#fffbe3')
      shape(c,'M-138 -105 Q0 -84 138 -105 V-81 Q0 -58 -138 -81Z',coffee?'#1a1316':'#fff')
      text(c,coffee?'7 CAFÉ':'いちご',0,16,44,coffee?'#fff9ca':'#c12e31',202)
      text(c,coffee?'RICH ROAST':'ミルク',0,62,22,'#fffee5')
      for(let k=0;k<9;k++){
        const x=(k%2?-1:1)*(100+r()*86),y=119-r()*87
        if(!coffee){
          disc(c,x,y,38,'#e82535');disc(c,x-9,y-11,15,'#ff7380')
          for(let n=0;n<10;n++)disc(c,x+r()*42-21,y+r()*41-20,2,'#fff4ab')
          disc(c,x+9,y-32,12,'#507833')
        }else{
          c.save();c.translate(x,y);c.rotate(k*1.7);c.scale(1.46,1)
          disc(c,0,0,21,'#472320');disc(c,-5,-4,13,'#673329')
          c.fillStyle='#e19c62';c.fillRect(-19,0,38,2);c.restore()
        }
      }
    }
    c.restore()
    disc(c,79,308,61,'#ed2b21');text(c,'新発売',79,310,33,'#fff',103)
    c.fillStyle='#fffce7';c.fillRect(0,650,w,118)
    badge(c,22,665,81);text(c,'数量限定',188,714,26,dark,152)
    text(c,price,346,711,90,'#cc2416',165);text(c,'円',460,727,38,dark)
  })
}
export const ads=[0,1,2,3].map(poster)

export function bricks(){
 const r=random(47852)
 const t=paint(1024,512,(c,w,h)=>{
   c.fillStyle='#664946';c.fillRect(0,0,w,h)
   for(let j=0;j<10;j++)for(let i=-1;i<8;i++){
     const x=i*128+j%2*64,y=j*51.2
     c.fillStyle=['#b87353','#bc7450','#c37b5a','#cf8960','#ac674b'][Math.floor(r()*5)]
     c.fillRect(x+1,y+1,125,48);c.fillStyle='#e6a375';c.fillRect(x+2,y+1,123,2)
   }
   for(let i=0;i<27640;i++){
     c.fillStyle=i%2?'#83332821':'#ffcdad1f'
     c.fillRect(r()*w,r()*h,1+r()*7,1+r()*2)
   }
 })
 return t
}