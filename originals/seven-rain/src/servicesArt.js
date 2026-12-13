import {paint,panel,random} from './kit.js'

// A shared printed sheet for the literature, menu cards, stationery and display panels.
export function printStudio(){
  const rnd=random(360), white='#fffaf0', ink='#28283a', red='#d32c36', yellow='#ffc039'
  const colors=[red,'#f57b37','#008568','#228ac8','#935bad','#345069','#e9598e','#77ae4b']
  const tiles={}, rows={}
  const width=2048,height=2688
  const paper=paint(width,height,c=>{
    const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
    const disk=(x,y,r,s,f,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,s,a,0,Math.PI*2);c.fill()}
    const text=(s,x,y,size,f=ink,mw=999,weight=900)=>{
      c.font=weight+' '+size+'px Arial,"Yu Gothic","MS Gothic",sans-serif'
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y,mw)
    }
    const shape=(f,...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()}
    const stripes=(x,y,w,h)=>{for(let i=0;i<3;i++)rect(x,y+h*.35*i,w,h*.29,['#f68921','#cf2132','#008367'][i])}
    let bottom=0
    function tile(key,w,h,bg,draw){
      if(!rows[h]||rows[h].x+w>width){rows[h]={x:0,y:bottom};bottom+=h}
      const {x,y}=rows[h];rows[h].x+=w
      if(y+h>height)throw Error('Print atlas too small')
      tiles[key]={x,y,w,h};c.save();c.translate(x,y)
      c.beginPath();c.rect(0,0,w,h);c.clip();if(bg)rect(0,0,w,h,bg)
      draw(w,h);c.restore()
    }
    const barcode=(x,y,w,h)=>{rect(x,y,w,h,white);for(let i=3;i<w-4;i+=2+Math.floor(rnd()*3))rect(x+i,y+3,1+rnd()*2,h-6,ink)}
    // Variable magazine covers. These are also visible from the street through the front window.
    for(let i=0;i<16;i++){
      const tint=colors[i%8],pop=colors[(i+3)%8],title=['おでかけ','mono','都心散歩','ねこの本','旅行読本','暮らし','WEEKLY','にゃん！','旅の宿','Bloom','夜と街','まんが','週末旅','日々の道具','東京時間','CATS'][i]
      tile('mag'+i,256,384,i%2?white:tint,()=>{
        if(i%4===0){
          disk(158,169,80,80,'#fff7cc')
          shape(ink,-30,210,40,150,82,169,143,98,269,200,269,240,-30,240)
          shape(white,105,141,143,98,181,129,151,121,141,132,132,120)
          rect(0,208,256,176,'#54b9b8')
          for(let j=0;j<80;j++)rect(rnd()*270,210+rnd()*150,4+rnd()*56,2,'#fff7')
          for(let j=0;j<2;j++)rect(60+j*82,186,10,98,red)
          rect(43,182,126,10,red);rect(52,209,108,5,red);rect(34,176,143,6,ink)
        }else if(i%4===1){
          for(let j=0;j<4;j++){
            let x=66+121*(j%2),y=132+117*(j>>1)
            rect(x-58,y-56,114,111,j===1?pop:tint)
            c.save();c.translate(x,y);c.rotate(.1+rnd()*.6)
            if(j%2){disk(3,0,34,34,ink);disk(0,0,30,30,white);disk(0,0,22,22,yellow);disk(0,0,16,16,pop)}
            else{rect(-31,-38,62,76,ink);rect(-28,-34,56,56,white);rect(-24,-29,48,42,pop);disk(0,-8,12,12,ink)}
            c.restore()
          }
        }else if(i%4===2){
          let g=c.createLinearGradient(0,75,0,300);g.addColorStop(0,tint);g.addColorStop(1,'#fe9866')
          rect(0,50,256,324,g);disk(70,190,53,53,'#ffee9a')
          shape(ink,107,270,162,63,218,270)
          for(let j=0;j<2;j++)rect(141-j*10,147+j*47,42+20*j,9,yellow)
          for(let j=0;j<12;j++){let y=193+rnd()*80;rect(j*22,y,23,180,ink);for(let k=0;k<6;k++)rect(j*22+6,y+8+k*10,10,4,rnd()>.35?yellow:'#455474')}
        }else{
          for(let j=0;j<40;j++)disk(rnd()*256,rnd()*364,6,6,pop)
          for(let j=0;j<2;j++)shape(tint,30+j*110,172,38+j*176,78,120+j*100,166)
          disk(126,199,109,79,tint);disk(126,231,70,46,white)
          for(let j of [-1,1]){disk(126+j*51,195,10,15,ink);disk(129+j*51,189,4,5,white);disk(126+j*70,220,15,7,'#feadb2')}
          shape(ink,116,216,136,216,126,227)
        }
        text(title,128,44,61,i%2?tint:white,244)
        rect(5,283,233,43,i%2?ink:white);text(['小さな夏の旅','ヒット商品特集','夜景を撮る','新連載スタート'][i%4],121,306,28,i%2?white:ink,221)
        text('07   special edition',93,347,15,i%2?ink:white,168);barcode(190,340,58,31)
      })
    }
    // Seasonal food flyers alternate with local services and event tickets.
    for(let i=0;i<7;i++){
      const tint=['#425972','#d66287','#288eba','#67372e','#095083','#ce7928','#008276'][i]
      tile('poster'+(i+4),256,384,tint,()=>{
        const grad=c.createLinearGradient(0,80,0,314)
        grad.addColorStop(0,tint)
        grad.addColorStop(1,['#84c2d6','#eb9490','#6ac0d0','#a34f3d','#3985cb','#d9952e','#52a597'][i])
        rect(0,80,256,280,grad)
        for(let j=0;j<34;j++)disk(rnd()*256,rnd()*320,1+rnd()*13,1+rnd()*12,'#fff1')
        text(['  チョコを、もっと。','甘くて、とろける','すぐに、かんたん。','甘く、ほろ苦く。','親子で楽しむ夏休み','いつでもご利用可能','雨の日も安心'][i],128,25,17,white,225)
        text(['濃厚ショコラ','蜜桃パフェ','写真プリント','カフェラテ','海の大冒険','宅急便','かさ入荷！'][i],128,65,39,white,219)
        if(i===0){
          for(let j=0;j<2;j++){
            c.save();c.translate(85+j*93,196-j*6);c.rotate(j?.26:-.18)
            rect(-10,27,20,80,'#ffcc9c');disk(0,106,10,9,'#ffcc9c')
            rect(-44,-49,88,101,j?'#652b20':'#421d18');disk(0,-46,44,30,j?'#652b20':'#421d18')
            rect(-35,-46,12,79,'#ffcf8e66')
            for(let k=0;k<23;k++)disk(rnd()*77-38,rnd()*102-61,4,8,j?'#df995c':'#b6754b',k)
            c.restore()
          }
        }else if(i===1){
          shape(white,38,173,209,173,181,300,75,300)
          shape('#ffe4ce',44,184,204,184,179,283,76,283)
          for(let j=0;j<3;j++){
            let y=197+j*31,w=157-j*15
            disk(124,y,w*.5,16,j===1?white:'#faad92')
          }
          disk(123,176,85,25,white)
          for(let j=0;j<5;j++){
            let x=123+Math.cos(j*1.23)*47,y=152+Math.sin(j*1.23)*19
            disk(x,y,29,25,'#f68a84')
            disk(x,y-6,24,20,'#ffc588')
          }
          disk(128,133,28,13,'#6e963e',-.55)
          disk(92,131,20,9,'#a3bd53',.41)
        }else if(i===2){
          for(let j=0;j<2;j++){
            c.save();c.translate(115+j*22,179+j*52);c.rotate(j?.18:-.18)
            rect(-94,-69,188,147,white);rect(-86,-62,172,118,j?'#7bcfd2':'#ee9687')
            disk(33,-15,32,32,'#ffe9ac')
            shape(j?'#63896d':ink,-86,16,-25,-41,35,8,60,-7,86,20,86,56,-86,56)
            shape(white,-54,-13,-25,-41,4,-18,-11,-22,-16,-16,-27,-19)
            rect(-86,24,172,32,'#3196a5')
            for(let k=0;k<21;k++)rect(rnd()*147-85,26+rnd()*27,12,1,'#fffc')
            c.restore()
          }
        }else if(i===3){
          disk(124,206,103,103,white);disk(124,206,88,88,'#d5ab76')
          disk(124,206,80,80,'#915636');disk(124,206,74,74,'#ce9251')
          for(let j=0;j<6;j++){
            for(let k of [-1,1])disk(124+k*(20-j),156+j*16,24,13,'#ffebbf',k*-.51)
          }
          shape(white,122,119,126,119,126,256,116,275,122,249)
        }else if(i===4){
          for(let j=0;j<6;j++){
            c.save();c.translate(123+Math.cos(j)*76,191+Math.sin(j)*72);c.rotate(Math.sin(j)*.45)
            let color=j%2?yellow:white
            disk(0,0,24,14,color)
            shape(color,-14,0,-38,-13,-38,13);disk(14,-3,3,3,ink);c.restore()
          }
          disk(126,198,56,36,'#8dcbdd');shape('#8dcbdd',155,194,216,171,202,212)
          disk(117,217,42,17,white)
          disk(95,199,5,5,ink)
          disk(93,170,7,7,white);disk(85,149,4,4,white)
        }else if(i===5){
          shape('#ffe2af',32,153,129,112,222,153,128,197)
          shape('#e8af67',32,153,128,197,128,296,32,241)
          shape('#b77847',128,197,222,153,222,240,128,296)
          shape('#ffd48d',75,134,96,126,187,168,166,179)
          shape(white,43,181,111,213,111,256,43,220)
          barcode(72,229,60,34)
        }else{
          for(let j=0;j<24;j++)disk(rnd()*256,100+rnd()*212,1.3,9,'#fffa',.21)
          c.save();c.translate(127,191);c.rotate(-.2)
          rect(-4,-102,8,197,white)
          disk(13,93,17,21,white);disk(13,87,10,18,tint)
          disk(0,-14,104,72,yellow)
          disk(0,-13,54,72,'#db502d')
          rect(-105,0,210,65,tint)
          rect(-4,-5,8,73,white)
          c.restore()
        }
        rect(0,324,256,60,white)
        text(['新発売   198円','数量限定   298円','L判 １枚   40円','一杯   180円〜','水族館の前売券','発送・お受け取り','ビニール傘  598円'][i],128,351,25,tint,232)
        stripes(0,376,256,8)
      })
    }
    for(let i=0;i<4;i++){
      let bg=['#533127','#cf3727','#98dcf3','#007d65'][i]
      tile('poster'+i,384,512,bg,()=>{
        let fg=i===2?'#075b97':white
        for(let j=0;j<36;j++)disk(rnd()*384,rnd()*460,2+rnd()*22,3+rnd()*17,'#fff2')
        text(['S E V E N   C A F É','一日の終わりに','S U M M E R   T I M E','スマホでかんたん'][i],192,39,24,fg,324)
        text(['香り、深く。','おでんの季節','ごほうびアイス','ポイント２倍！'][i],192,105,58,fg,344)
        disk(194,302,135,135,'#fff3')
        if(i===0){
          for(let j=0;j<19;j++){
            let x=35+rnd()*322,y=313+rnd()*94;disk(x,y,19,11,ink,j);disk(x,y,15,2,'#b67347',j)
          }
          shape(white,88,216,288,216,262,372,117,372);disk(189,368,73,15,white)
          disk(188,214,103,35,white);disk(188,215,96,31,'#aa623a');disk(185,210,83,25,'#3e251e')
          disk(163,205,42,10,'#ffedb33b',-.12)
          text('7',190,301,86,'#bd9d72');text('S E V E N   C A F É',191,350,11,ink)
        }else if(i===1){
          disk(195,312,164,112,ink);disk(195,287,168,85,'#e69c46')
          for(let j=0;j<3;j++){disk(228+j*33,293-j*19,44,22,'#f6d693',1.15);disk(224+j*33,285-j*19,22,10,'#bd6d3b',1.15)}
          shape('#807877',103,267,249,266,206,170)
          disk(117,262,49,59,'#fff2cf',.62);disk(149,313,64,35,'#efbe77');disk(149,298,64,32,'#ffe0a5')
          for(let j=0;j<10;j++)disk(90+rnd()*80,237+rnd()*40,3,9,'#619438',j)
        }else if(i===2){
          shape('#c78944',110,277,275,277,193,420)
          for(let j=0;j<4;j++){
            disk(192,280-30*j,100-15*j,32,'#fbc3ae',-.1)
            disk(192,272-30*j,97-15*j,28,'#fff4df',-.1)
          }
          for(let j=0;j<6;j++){disk(100+rnd()*190,215+rnd()*60,14,18,red,j)}
        }else{
          rect(95,166,195,255,ink);rect(107,177,171,217,white);stripes(108,195,170,14)
          text('７',192,260,109,red);barcode(127,313,128,56)
          for(let j of [62,321]){disk(j,294,46,46,yellow);disk(j,294,38,38,'#ffe693');text('P',j,296,54,'#e38d16')}
        }
        rect(0,443,384,72,white)
        text(['挽きたて  120円〜','だし香る  100円〜','新発売  198円','アプリ会員募集中'][i],192,476,37,bg==='#98dcf3'?ink:bg,352)
        stripes(0,502,384,10)
      })
    }
    for(let i=0;i<4;i++){
      let tint=[red,'#168ab3','#07996f','#354d66'][i]
      let options=[['お預入れ','お引出し','残高照会','お振込み','チャージ','各種手続き'],['チケット','払込票','公共料金','プリペイド','ご予約','各種申込'],['コピー','プリント','写真','スキャン','ファクス','行政サービス'],['コーヒー','カフェラテ','HOT R','HOT L','ICE R','ICE L']][i]
      tile('screen'+i,384,256,'#98bccc',()=>{
        rect(0,0,384,47,tint);text(['セブン銀行 ATM','お支払い・チケット','マルチコピー機','SEVEN CAFÉ'][i],193,27,25,white)
        for(let j=0;j<6;j++){
          let x=11+186*(j%2),y=56+55*(j>>1)
          rect(x,y,175,47,j<2?tint:'#e5eef5');disk(x+20,y+24,13,13,j<2?white:tint);text(j+1,x+20,y+25,15,j<2?tint:white)
          text(options[j],x+100,y+25,21,j<2?white:ink,124)
        }
        text('ご利用のサービスをお選びください',192,234,15,ink)
      })
    }
    tile('pos',384,256,'#dcece6',()=>{
      stripes(0,0,384,13)
      text('いらっしゃいませ',192,43,29,'#00664e')
      text('商品をお持ちください',192,85,20,ink)
      rect(0,108,384,75,'#074d45');text('合 計　　　 ¥ 0',193,148,46,white)
      text('電子マネー ・ クレジット ・ 現金',192,211,18,ink)
      for(let j=0;j<7;j++)rect(40+44*j,229,38,17,colors[j])
    })
    const signs=[
      ['register','お会計    CHECK OUT','#006f5b',white],
      ['hot','揚げたてチキン　 198円',yellow,'#8c2112'],
      ['oden','お で ん　 各100円〜',red,white],
      ['coffee','S E V E N   C A F É','#573f35',white],
      ['atm','セブン銀行    ATM',red,white],
      ['door','関係者以外立入禁止',ink,white],
      ['copy','マルチコピー　10円〜','#007768',white],
      ['pay','チケット・各種お支払い','#168ab3',white],
      ['mag','雑誌 ・ コミック　　 BOOKS','#08786d',white],
      ['ice','アイスクリーム　 ICE CREAM','#168ab3',white],
      ['microwave','600W  /  1500W',ink,yellow],
      ['new','今週のおすすめ',red,white],
      ['free','ご自由にお取りください',white,ink],
      ['cash','お支払いはこちら',white,'#068265'],
      ['smoke','たばこ　 TOBACCO',ink,white],
      ['clock','0 0 : 0 0','#162536','#9af9d6'],
      ['hot0','フランク   168円',red,white],
      ['hot1','コロッケ   108円',red,white],
      ['hot2','からあげ   198円',red,white],
      ['ice1','氷 菓　・　シャーベット','#168ab3',white],
      ['ice2','アイスバー　・　カップ','#168ab3',white],
      ['guide','週刊誌　・　月刊誌','#08786d',white],
      ['travel','グルメ　・　旅行誌','#08786d',white],
      ['help','ご案内　 SERVICE',white,'#176761'],
    ]
    for(const [key,title,bg,fg] of signs)tile(key,512,96,bg,()=>{
      text(title,256,51,60,fg,476)
      if(bg===white)stripes(0,0,512,12)
    })
    for(let i=0;i<8;i++)tile('pack'+i,96,128,white,()=>{
      rect(0,0,96,57,colors[i]);shape(colors[i],0,55,96,55,48,79)
      text('No. '+(i+11),48,30,24,white,90);text('PREMIUM',48,94,15,ink,86)
      barcode(11,106,75,17)
    })
    for(let i=0;i<6;i++)tile('gum'+i,96,128,colors[i],()=>{
      for(let j=0;j<10;j++)disk(rnd()*96,rnd()*128,10,10,'#ffffff33')
      shape(white,0,37,96,15,96,58,0,75)
      text(['のど飴','レモン','MINT','CLEAR','GUM','BLACK'][i],48,48,24,ink,85)
      for(let k=0;k<3;k++)disk(57+k*12,91+k*3,10,15,k===1?yellow:white,.48)
      rect(0,119,96,5,white)
    })
    for(let i=0;i<5;i++)tile('bar'+i,96,128,['#5f463d','#ffb157','#de7382','#3aa496','#6997cd'][i],()=>{
      text(['濃厚','ゆず','苺','抹茶','ミルク'][i],48,23,22,white)
      text('アイスバー',48,46,15,white,89)
      c.save();c.translate(47,79);c.rotate(.421)
      rect(-4,6,8,34,'#f5de9d')
      rect(-18,-12,36,32,'#fff1d8');disk(0,-9,18,12,'#fff1d8')
      for(let k=0;k<7;k++)disk(rnd()*29-14,rnd()*32-13,2,4,colors[i],k)
      c.restore()
      rect(0,119,96,5,white)
    })
    tile('queue',256,384,null,()=>{
      disk(128,262,125,117,'#007d65');disk(128,262,117,109,white);disk(128,262,112,104,'#007d65')
      for(let x of [78,178]){
        disk(x,226,28,42,white);disk(x,282,20,16,white)
      }
      text('こちらでお待ちください',128,323,22,white,174)
      shape('#007d65',128,10,210,76,158,76,158,124,98,124,98,76,46,76)
    })
  })
  return function sticker(p,key,w,h,x,y,z,ry=0,rx=0,luma=0){
    const t=tiles[key]
    let m=panel(p,w,h,x,y,z,paper,ry,rx,luma)
    const uv=m.geometry.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(t.x+2+(t.w-4)*uv.getX(i))/width,1-(t.y+2+(t.h-4)*(1-uv.getY(i)))/height)
    }
    return m
  }
}
