import * as T from 'three'
import { paint, random } from './kit.js'

// Each recipe owns one illustrated front. Price strips and package sides share the atlas.
const recipes = [
  'ポテト|うすしお ポテト|のりしお 旨辛|とうがらし ぽてと|コンソメ 海老丸|えびせん ポテト|濃厚チーズ のり味|わさび じゃがっ|バター醤油',
  'バター|クッキー 抹茶|サブレ いちご|ビスケット ココア|クッキー 麦の穂|発酵バター さくさく|ショコラ 塩バター|クラッカー バニラ|クリーム',
  'CHOCO|ミルクチョコ 紗々|宇治抹茶 STICK|つぶつぶ苺 NOIR|カカオ72% ALMOND|アーモンド RICH|ホワイトミルク CAFE|カフェオレ 午後の|キャラメル',
  '拉麺|醤油味 うどん|きつね 海の幸|シーフード 大盛|焼そば 辛麺|担々麺 味噌|札幌風 天ぷら|そば 博多|とんこつ',
  'もも|果汁グミ 巨峰|果汁グミ レモン|爽やかグミ みかん|ミックス 果実の|いちご飴 まるごと|青りんご ラムネ|ソーダ味 とろける|はちみつ',
  '珈琲|深煎り 珈琲|まろやか 茶の間|静岡煎茶 宇治の|抹茶オレ GRANOLA|フルーツ 玄米|シリアル さくっと|メープル 有機|ブレンド',
  '天然水|南アルプス 柚子|レモン みかん|果汁100% SODA|強炭酸水 りんご|果汁100% AQUA|スポーツ ラムネ|炭酸飲料 果実水|白桃',
  '緑茶|国産茶葉 お茶|濃い緑茶 麦茶|六条麦茶 紅茶|ストレート CAFE|カフェラテ BLACK|無糖珈琲 ほうじ茶|京都産 ジャスミン|茉莉花茶',
  '生|麦とホップ LAGER|生ビール 金麦|天然醸造 雫|一番搾り 檸檬|サワー STRONG|無糖レモン 酎ハイ|グレープ 桃の|サワー',
  '牛乳|北海道 いちご|ミルク おいしい|低脂肪乳 珈琲|ミルク 野菜|にんじん 果実|オレンジ 有機|豆乳 のむ|ヨーグルト',
  '特製|のり弁当 若鶏の|唐揚弁当 国産豚|かつ重 幕の内|鮭弁当 手巻|紅しゃけ 手巻|紀州南高梅 手巻|昆布 手巻|ツナマヨ',
  'サンド|たまご サンド|ハムレタス サンド|ミックス サンド|ツナ'
].flatMap(row=>row.split(' ').map(s=>s.split('|')))
const palette = [
 'e74229 68a336 a81f26 f2a521 f2734d ffca35 1e8061 f5db78',
 'a72330 396d34 f89596 693a39 f0b859 902136 315892 a3cbe0',
 'ac2037 567739 e84e6b 392737 752c2b f4e4cd 7367a4 efa32e',
 'ede2c8 ca3232 38a2c8 392c3d c81e23 ee8b29 498249 fde3ac',
 'f78d98 795699 f4cc39 f78529 eb3246 78b837 55b4d8 f6b636',
 '4d2b2c 965c39 246856 8bae5c c9302e eabb88 275f82 2c3e46',
 '65c1d9 fbd756 f28a1e 126dbc e1493e 284893 64c2cd f7a3af',
 '409450 165d47 a76830 b13426 b8783b 282a35 87513b 86c743',
 'e2b055 2b6498 b57824 edda90 e7d862 202b47 72528f f68c9d',
 '3c72a0 ef708b 8bccc4 70372a b6362b f48233 689f47 5274a4',
 'bbb78b d28943 ba5029 b56948 d96244 b72c56 2b764d 3a719b',
 'efb034 72a332 e57953 3593b7'
].join(' ').split(' ').map(c=>'#'+c)
const cream='#fff8e6', ink='#352331', red='#c72928'
const prices=[158,188,138,198,168,388,128,146,218,168,498,168]
const font=' "Yu Gothic","Microsoft YaHei",sans-serif'
export function print(c,t,x,y,h,col,w=230,border,weight=900){
  c.textAlign='center';c.textBaseline='middle'
  c.font=weight+' '+h+'px'+font;c.lineJoin='round'
  if(border){c.strokeStyle=border;c.lineWidth=Math.max(2,h*.115);c.strokeText(t,x,y,w)}
  c.fillStyle=col;c.fillText(t,x,y,w)
}
function rect(c,x,y,w,h,a){c.fillStyle=a;c.fillRect(x,y,w,h)}
function ellipse(c,x,y,a,b,angle,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
}
function poly(c,col,...pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fill()
}
function around(c,x,y,angle,scale,draw){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
}
function gradient(c,x0,y0,x1,y1,...stops){
  const g=c.createLinearGradient(x0,y0,x1,y1)
  stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),a))
  return g
}
function plate(c,k,r){
  // A shallow lacquer tray with rice, pickles, omelette and the featured dish.
  rect(c,0,0,240,288,'#332530')
  rect(c,5,4,230,279,'#aa4733');rect(c,10,10,220,269,'#482926')
  for(let i=0;i<600;i++){
    ellipse(c,22+r()*96,19+r()*248,5+r()*7,7,r()*3,['#f9f3d8','#fffde8','#eddfc9','#efeac6'][i%4])
  }
  for(let i=0;i<35;i++)ellipse(c,38+r()*57,115+r()*62,3,1.6,i,ink)
  ellipse(c,67,142,18,18,0,'#b82324')
  for(let i=0;i<36;i++)ellipse(c,133+r()*74,31+r()*225,16,20,i,i%2?'#8fba38':'#4e982c')
  for(let i=0;i<2;i++){
    ellipse(c,193,232+i*15,20,18,0,'#ef3226')
    ellipse(c,186,227+i*15,5,3,-.5,cream)
    rect(c,130+i*22,19,21,53,'#c47417');rect(c,132+i*22,19,18,48,'#ffdf57')
  }
  around(c,168,140,.15,1,()=>{
    for(let j=0;j<6;j++){
      const y=-55+j*21, w=42-Math.abs(j-2)*4+r()*6
      ellipse(c,0,y+4,w,20,.12,'#603327')
      ellipse(c,0,y,w,18,.12,k===3?'#ef7c5d':'#dc8123')
      for(let l=0;l<33;l++)ellipse(c,(r()-.5)*w*1.8,y+r()*22-11,3,2,l,l%2?'#fbbf4f':'#944015')
    }
  })
  rect(c,10,208,109,65,'#fff');rect(c,12,211,104,5,palette[80+k])
  print(c,recipes[80+k][1],62,232,18,ink,96);print(c,'税込 '+Math.floor(itemPrice(80+k)*1.08)+'円',65,260,17,red,95)
  poly(c,'#ffffff53',9,26,10,14,221,12,227,52,196,31)
  poly(c,'#ffffff30',9,127,130,10,169,10,8,180)
  poly(c,'#ffffff68',16,276,228,267,225,130,233,273)
}
function ingredient(c,id,r) {
  const k=Math.floor(id/8),j=id%8
  if(k===0){
    for(let f=0;f<4;f++)around(c,-38+f*15,21-f*15,-.7+f*.3,.9,()=>{
      ellipse(c,0,7,61,31,0,'#b24f19');ellipse(c,0,4,62,31,0,'#f1a52c')
      ellipse(c,0,0,61,32,0,gradient(c,-10,-34,0,28,'#fff9b2','#febc41','#ffe277'))
      for(let l=0;l<19;l++)ellipse(c,r()*86-43,r()*37-19,1+r()*3,1+r()*2,r()*4,j%3===1?'#548439':'#d88c22')
    })
    // Tiny potato mascot.
    around(c,57,10,.2,.85,()=>{
      ellipse(c,1,0,43,46,0,ink);ellipse(c,0,0,40,43,0,'#ffd76c')
      for(const s of [-1,1]){
        ellipse(c,s*13,-3,3,6,0,ink);ellipse(c,s*22,10,9,5,0,'#f78153')
      }
      ellipse(c,0,12,9,8,0,ink);ellipse(c,0,16,6,4,0,'#e44534')
      ellipse(c,-6,-35,42,12,0,'#fff');ellipse(c,-18,-42,28,16,0,'#fff')
    })
  }else if(k===1||k===5&&j>3&&j<7){
    for(let i=0;i<3;i++)around(c,-47+i*44,11-i%2*32,.52-.56*i,.96,()=>{
      const cocoa=j===3||j===5
      ellipse(c,0,8,49,45,0,'#62332a');ellipse(c,0,2,49,45,0,cocoa?'#8f5333':'#eda943')
      ellipse(c,0,0,43,39,0,cocoa?'#72402b':'#ffcc72')
      for(let m=0;m<17;m++){
        const d=r()*33
        ellipse(c,Math.cos(m*2.4)*d,Math.sin(m*2.4)*d,3+r()*4,4,m,m%2?'#bc661f':'#572924')
      }
    })
  }else if(k===2){
    for(let f=0;f<6;f++)around(c,-42+f*16,24,(f-2)*.19,1,()=>{
      rect(c,-10,-111,17,155,'#623124');rect(c,-8,-110,14,152,'#efb052')
      rect(c,-10,-111,18,122,[ink,'#738238','#fa9aa7','#432724','#713628',cream,'#794939','#af6132'][j])
      rect(c,-7,-111,4,119,'#ffffff3b')
      for(let a=0;a<13;a++)ellipse(c,r()*13-6,r()*103-105,2,4,a,'#ffaa7c98')
    })
  }else if(k===3){
    ellipse(c,0,9,100,56,0,'#c93822');ellipse(c,0,0,99,56,0,cream)
    ellipse(c,0,-1,92,49,0,'#ba4e1a')
    for(let i=0;i<60;i++)ellipse(c,r()*137-69,r()*44-22,20,13,i,'#f5be5f')
    for(let i=0;i<24;i++)ellipse(c,r()*136-68,r()*46-23,r()*10+2,4,i,i%2?'#469339':'#aa5828')
    ellipse(c,39,-7,36,28,.35,cream);ellipse(c,41,-5,20,19,0,'#ffa427')
  }else if(k===5&&[0,1,7].includes(j)||k===7&&[4,5].includes(j)){
    ellipse(c,0,44,85,20,0,'#3d221d');ellipse(c,0,39,85,20,0,cream)
    ellipse(c,57,5,32,28,0,cream);ellipse(c,57,5,23,20,0,'#80431d')
    ellipse(c,0,-6,67,55,0,'#f8e4bc');rect(c,-67,-14,134,20,cream)
    ellipse(c,0,-15,67,25,0,cream);ellipse(c,0,-13,61,21,0,'#572511')
    ellipse(c,-24,-22,23,4,-.16,'#c58255')
    for(let i=0;i<3;i++)ellipse(c,-17+i*15,-51-i%2*12,5,22,.4,'#ffffff70')
  }else if(k===7||k===5){
    for(const [x,y,a] of [[-37,10,.6],[28,0,-.88],[43,24,-.4]])around(c,x,y,a,1,()=>{
      ellipse(c,0,-4,26,54,0,'#4a8f36')
      poly(c,'#b2d94a',0,51,-17,12,-22,-27,0,-56,5,30)
      rect(c,0,-46,3,104,'#fffdb27a')
    })
  }else if(k===9&&j<=3||k===6&&[0,3,5].includes(j)||k===8&&j<4){
    poly(c,'#eaf8ff',-124,39,-56,-26,-30,-18,12,-67,80,7,116,-19,119,54,-122,54)
    poly(c,'#80c1dc',-125,32,-46,-7,-32,2,11,-57,0,-12,24,7,33,-12,111,16,120,59,-125,57)
    poly(c,'#4774ad',-124,36,-61,22,-46,36,24,8,64,26,122,0,124,60,-124,60)
  }else{
    const col=k===4?[ '#ff916d','#7f4179','#ffdd21','#f87a13','#ec3236','#9bd733','#5ec6fb','#f9a325'][j]:k===6&&j===4?'#f65332':'#ffb224'
    for(const s of [-1,1]){
      ellipse(c,s*36,-35,44,14,s*-.56,'#509c38')
      ellipse(c,s*34,5+s*17,48,40,s*-.5,'#ffd983');ellipse(c,s*34,3+s*17,45,38,s*-.5,col)
      ellipse(c,s*34-14,-15+s*17,12,6,-.6,cream)
    }
  }
}
function packet(c,id,r) {
  const [name,flavor]=recipes[id]
  const k=Math.floor(id/8),j=id%8,col=palette[id]
  if(id>=80&&id<84)return plate(c,id-80,r)
  if(id>=84&&id<88){
    rect(c,0,0,240,288,'#f3ead1')
    for(let y=0;y<180;y++)ellipse(c,r()*240,r()*288,6,3,y,'#c8bc9d')
    rect(c,41,8,158,280,'#222c31')
    for(let y=0;y<140;y++)rect(c,42+r()*132,r()*288,19,2,'#6c867c56')
    rect(c,61,118,118,128,cream);rect(c,61,118,118,17,col)
    rect(c,64,216,112,26,col)
    print(c,name,120,153,25,ink);print(c,flavor,120,193,33,ink,108);print(c,'おにぎり',120,230,17,cream)
    print(c,'▼ 1',121,83,25,cream,120,red)
    for(const s of [-1,1])print(c,s>0?'3':'2',120+s*82,260,20,cream,40,col)
    return
  }
  if(id>=88){
    rect(c,0,0,240,288,'#fff2cf')
    for(let i=0;i<4;i++){
      rect(c,16+62*i,1,20,288,['#f1af26','#75a23b','#f3715a','#ac694b'][id-88])
      for(let y=0;y<24;y++)ellipse(c,24+i*62+r()*12,288*r(),10,12,y,y%2?'#fff4ae':'#ffffff70')
    }
    poly(c,cream,0,0,240,0,240,68,0,115);rect(c,0,180,240,109,cream)
    print(c,'SANDWICH',120,37,30,col);print(c,flavor+name,120,212,36,ink)
    print(c,'本体価格  '+itemPrice(id)+'円',120,252,19,ink);return
  }
  const labelLight=k===2||k===5||k===4||id%2===1&&k===0
  const fill=labelLight?cream:ink
  rect(c,0,0,240,288,col)
  if(id%3===0){
    for(let i=0;i<19;i++)around(c,120,142,i*.331,1,()=>{
      poly(c,'#fff9b029',0,0,-17,-205,16,-205)
    })
  }else if(id%3===1){
    for(let i=0;i<47;i++)ellipse(c,r()*240,r()*288,1+r()*14,9,.4,'#ffffff1b')
  }else{
    for(let i=0;i<18;i++)poly(c,'#ffffff0f',0,i*29,0,i*29+14,240,i*29-211,240,i*29-225)
  }
  const drink=k>=6
  if(drink||k===3){
    poly(c,cream,0,50,240,15,240,176,0,200)
    poly(c,'#fff5ab',0,50,240,15,240,25,0,62)
  } else if(k===1){
    ellipse(c,120,86,113,69,-.09,'#ffcb6d')
    ellipse(c,120,86,108,65,-.09,cream)
  }
  if(k===8&&j<4){
    print(c,'★',120,43,32,red)
  }else{
    rect(c,16,17,65,22,cream)
    print(c,['うま味','ひなた','KADO','本格派','果実','AOBA','NATURE','茶の葉','麦酒','高原'][k],48,29,16,red,62)
    if(!drink)print(c,'✦',211,37,23,cream)
  }
  around(c,120,k===2?217:194,0,drink?.90:1,()=>ingredient(c,id,r))
  const angle=drink?-.11:id%3===0?-.13:0
  around(c,119,83,angle,1,()=>{
    const nameCol=drink||k===1?col:k===3?red:fill
    print(c,name,0,0,name.length<4?63:49,'#3a151b70',210)
    print(c,name,-1,-4,name.length<4?63:49,nameCol,211,nameCol===cream?ink:cream)
    const tag=drink?col:labelLight?cream:red
    rect(c,-76,28,152,28,tag)
    print(c,flavor,0,44,22,tag===cream?ink:cream,145)
  })
  rect(c,11,248,218,2,'#ffffffaa')
  print(c,drink?'すっきりおいしい  '+(k===8?'350':'500')+'ml':'こだわりの美味しさ  '+(65+j*5)+'g',120,262,15,cream,213,ink)
  if([0,4,5].includes(k)){
    for(let i=0;i<9;i+=3)for(const y of [2,276])rect(c,0,y+i,240,1.4,'#3e190e73')
  }
  rect(c,0,0,240,288,gradient(c,0,0,240,0,'#21092645','#ffffff33','#ffffff00','#ffffff00','#fff9dd2b','#180f2555'))
}
function itemPrice(id){
  return (id>=88?268:id>=84?158:prices[Math.floor(id/8)])+[0,-10,30,0,10,20,0,10][id%8]
}
function price(c,id){
  const promo=(id+2)%5===0
  const num=itemPrice(id)
  rect(c,0,0,240,96,promo?'#ffec6b':'#fffdf1');rect(c,0,0,240,7,promo?red:'#47a674')
  print(c,recipes[id].join(' '),120,24,22,ink,226)
  print(c,num,154,64,52,promo?red:ink,109)
  print(c,'円',216,72,20,ink)
  print(c,'税込 '+Math.floor(num*1.08),51,77,17,ink,86)
  for(let x=10;x<94;x+=4)rect(c,x,46,1+(x*17%3),17,ink)
}
export const W=2400,H=3840
let sharedPackaging
export function packaging(){
  if(sharedPackaging)return sharedPackaging
  const r=random(5684)
  const tex=paint(W,H,c=>{
    for(let id=0;id<92;id++){
      for(const bottom of [false,true]){
        c.save();c.translate(id%10*240,(bottom?2880:0)+Math.floor(id/10)*(bottom?96:288))
        c.beginPath();c.rect(0,0,240,bottom?96:288);c.clip()
        if(bottom)price(c,id)
        else packet(c,id,r)
        c.restore()
      }
    }
    // Last row: nutrition table, shrink wrap, bottle cap and cup lids.
    c.save();c.translate(480,2592)
    rect(c,0,0,240,288,cream)
    rect(c,15,11,210,27,ink)
    print(c,'栄養成分表示',116,26,19,cream)
    for(let i=0;i<11;i++){
      print(c,['エネルギー  368kcal','たんぱく質    5.9g','脂質       21g','炭水化物   52g','食塩相当量  0.6g'][i%5],121,52+i*15,13,ink)
      rect(c,22,60+i*15,196,1,ink)
    }
    for(let i=21;i<217;i+=5)rect(c,i,221,1+r()*4,47,ink)
    c.restore()
    rect(c,720,2592,240,288,'#ffffff')
    for(let j=0;j<6;j++){
      c.save();c.translate(960+j*240,2592)
      rect(c,0,0,240,288,cream)
      ellipse(c,120,144,108,124,0,palette[24+j])
      ellipse(c,120,144,99,116,0,cream)
      print(c,recipes[24+j][0],120,132,50,red,180)
      print(c,'熱湯 3分',120,180,20,ink)
      c.restore()
    }
  })
  tex.anisotropy=4
  return sharedPackaging=new T.MeshBasicMaterial({map:tex,vertexColors:true})
}
export function wrap(id){return palette[id]}
