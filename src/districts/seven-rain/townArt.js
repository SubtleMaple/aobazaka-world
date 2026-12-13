import * as T from 'three'
import {paint, random, mesh} from './kit.js'

// The street shops share one decal sheet. Each lit pane has its own drawn
// curtains, reflections, or shadow of the contents of a room.
const stores=[
  ['炭火やきとり','鳥　吉','TORIKICHI   •   SUMIBI','#913744','#ffce84'],
  ['喫茶と珈琲',' 月 灯 り ','COFFEE    &    TOAST','#204644','#ffd798'],
  ['街の本屋','青 葉 書 店','AOBA   BOOKS   /   SINCE 1982','#344a69','#d8c598'],
  ['コインランドリー','洗 濯 日 和','LAUNDRY     •     24 H','#216995','#b2ecf6'],
  ['生花・鉢植','花 の 森','FLEURS    DE    MORI','#663c50','#ffc0c6'],
  ['処方せん','み ど り 薬 局','MIDORI     PHARMACY','#157064','#c0eed6'],
  ['自家製麺','中 華 そ ば','SHIO   •   MISO   •   SHOYU','#a5403d','#ffd990'],
  ['純喫茶','カ ス タ ネ','KASUTANE   •   COFFEE  ROASTERS','#4b3844','#f1caa1']
]
const twoPi=Math.PI*2
export function streetArt(){
  const r=random(4862)
  const tex=paint(2048,2048,c=>{
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function arc(x,y,a,b,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,twoPi);c.fill()}
    function fade(a,b,y=0,h=256){const v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v}
    function str(txt,x,y,size,col,width=400,font='"Yu Gothic","MS Gothic",sans-serif'){
      c.font='bold '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
      c.fillText(txt,x,y,width)
    }
    function tile(x,y,span,fn){
      c.save();c.translate(x*256,y*256);c.beginPath();c.rect(0,0,span*256,span*256);c.clip()
      fn()
      c.restore()
    }
    const lights=[
      ['#162239','#304566'],['#17293c','#365676'],['#1c2743','#3d547c'],['#121b2d','#2c3550'],
      ['#171c35','#443b58'],['#202742','#3e4867'],['#21253f','#495b76'],['#16213a','#39506a'],
      ['#ab8a67','#584059'],['#92babc','#394965'],['#dfab77','#6a5350'],['#e4c3ad','#825e59'],
      ['#ffd38d','#a86449'],['#ffc892','#744a4a'],['#e9c78e','#7c514d'],['#a2cfe4','#506a89']
    ]
    lights.forEach(([a,b],i)=>tile(i%8,i>>3,1,()=>{
      const dark='#12192c'
      rect(0,0,256,256,fade(a,b,20,210))
      if(i%3===1)for(let y=34;y<=180;y+=7)rect(0,y,256,3,'#2d2c473b')
      else {
        for(const start of [-5,150+r()*58]){
          const end=start<0?45+r()*87:256
          for(let x=start;x<end;x+=9){
            rect(x,0,10,256,x%2<1?'#131a3647':'#f2e8e42a')
            rect(x+1,0,2,256,'#221c3331')
          }
        }
      }
      if(i>9){
        rect(120,0,2,24,'#292132');arc(121,28,19,5,'#ffda98')
        c.shadowColor='#ffcf8b';c.shadowBlur=22;arc(121,32,19,4,'#fff1c3');c.shadowBlur=0
      }
      if(i%2===1){
        let x=24+r()*141
        rect(x-7,207,15,19,'#2f2537da')
        for(let j=0;j<17;j++)arc(x+r()*36-18,201-r()*26,3,6,'#30283bbc')
      }
      for(let j=0;j<6;j++)rect(r()*256,216-r()*38,10+r()*55,80,'#21203645')
      rect(0,0,256,24,fade('#12192c91','#12192c00',0,24))
      for(const x of [0,124,250]){
        rect(x,0,6,256,dark);rect(x+5,0,1,256,'#b0a4a7b3')
      }
      if(i%2===0)rect(0,49,256,5,dark)
      rect(0,0,256,5,dark);rect(0,248,256,8,dark)
    }))
    tile(0,2,1,()=>{
      rect(0,0,256,256,'#8897ae');arc(128,128,124,124,'#203048')
      for(let j=0;j<3;j++){
        c.save();c.translate(128,128);c.rotate(j*twoPi/3)
        arc(40,46,40,60,'#485969');c.restore()
      }
      arc(128,128,25,25,'#7a8d9e')
      c.strokeStyle='#627489';c.lineWidth=3
      for(let j=5;j<=120;j+=6){c.beginPath();c.arc(128,128,j,0,twoPi);c.stroke()}
      for(let j=0;j<12;j++){
        c.save();c.translate(128,128);c.rotate(j*twoPi/12)
        rect(-2,0,4,123,'#788aa0');c.restore()
      }
    })
    tile(1,2,1,()=>{
      rect(0,0,256,256,fade('#141d33','#536782'))
      for(let y=12;y<256;y+=6){rect(0,y,256,1,'#869cad77');rect(0,y+1,256,1.2,'#111932aa')}
      rect(109,201,38,6,'#172435');rect(111,201,34,1,'#8b96a8')
      rect(168,109,20,26,'#828e96');rect(169,110,18,5,'#a94745')
      for(let i=0;i<5;i++)rect(171,116+i*3,14,1,'#203247')
    })
    tile(2,2,1,()=>{
      rect(0,0,256,256,fade('#151e32','#343c55'))
      rect(12,11,232,235,'#3b4560');rect(17,14,222,230,'#222c43')
      rect(38,27,50,110,fade('#886965','#604652'))
      for(let i=0;i<6;i++)rect(42+i*8,27,2,110,'#27243742')
      rect(137,104,70,8,'#0d1224');rect(139,104,66,1,'#7e8490')
      rect(200,126,9,24,'#a9aaba');rect(118,22,27,2,'#9f9aa7')
      for(let i=0;i<5;i++)rect(43,205+i*4,160,1,'#0f1927')
    })
    tile(3,2,1,()=>{
      rect(0,0,256,256,fade('#12203e','#243968'))
      rect(8,8,240,240,'#7998bb');rect(11,11,234,234,'#244477')
      str('青 葉 坂',128,41,36,'#c0d7dd')
      str('AOBASAKA',128,75,20,'#b1d0e7')
      str('二 丁 目',128,122,30,'#bfdeee')
      str('2 - 17',128,193,66,'#b5cedd')
    })
    for(let i=4;i<8;i++)tile(i,2,1,()=>{
      rect(0,0,256,256,fade('#1c2745','#131e38'))
      for(let y=9;y<256;y+=14)for(let x=5;x<250;x+=16){
        rect(x,y,10,4,r()>.71?(r()>.5?'#617795':'#a48375'):'#24304d')
      }
    })
    stores.forEach(([top,name,en,bg,ink],i)=>{
      tile((i%4)*2,3+(i>>2)*2,2,()=>{
        const restaurant=i===0||i===6
        const lit=i===3||restaurant
        const interior=i===4?'#738c87':i===5?'#7aaead':i===2?'#6d6773':'#af7b58'
        rect(0,0,512,512,fade(lit?ink:interior,'#191d33',162,280))
        function label(txt,x,y,size,color,width){
          c.save();c.translate(x,y);c.scale(.56,1);str(txt,0,0,size,color,width/.56);c.restore()
        }
        for(let j=0;j<55;j++)rect(r()*512,130,1+r()*4,300,'#1517350e')
        if(i===3){
          for(let x=8;x<500;x+=62)for(let y=213;y<422;y+=110){
            rect(x,y,59,105,'#8298b1');rect(x,y,58,25,'#4878a2');rect(x+39,y+7,15,8,'#beced3')
            arc(x+28,y+64,22,37,'#aeaebc');arc(x+28,y+64,19,31,'#21354b');arc(x+26,y+61,13,20,'#354860')
            arc(x+31,y+51,3,7,'#8298b1')
            label('0:00',x+19,y+14,13,'#c1d9e4',25)
          }
          rect(0,158,512,7,'#c6e8ee')
          rect(0,178,512,3,'#c6e8ee')
        } else if(i===4){
          for(let x=21;x<512;x+=44){
            const y=366+r()*57
            rect(x-11,y-12,23,47,'#352e43')
            for(let j=0;j<56;j++)arc(x+r()*33-16,y-r()*79,5,11,r()>.64?'#416b5c':'#233a43')
            for(let j=0;j<30;j++)arc(x+r()*43-21,y-50-r()*56,3,6,['#d58d82','#ce8869','#c6b897','#835377'][Math.floor(r()*4)])
          }
          rect(0,426,512,12,'#6b565a')
          label('fleurs  de  Mori',210,222,49,'#d8baa6',160)
        } else if(i===1||i===7){
          for(let x=35;x<512;x+=73){
            rect(x,116,1,109,'#362533')
            arc(x,231,4,10,'#ffedb2')
            arc(x,221,14,8,'#4d3440')
          }
          for(let x=44;x<512;x+=137){
            rect(x-21,359,48,7,'#392336')
            rect(x-2,360,5,85,'#392336')
            for(const off of [-34,34]){
              rect(x+off-12,335,25,43,'#432638')
              rect(x+off-12,377,3,65,'#432638')
              rect(x+off+10,377,3,65,'#432638')
            }
          }
          rect(0,325,512,3,'#e9b68899')
          rect(0,331,512,1,'#e9b68899')
          label('C O F F E E',191,263,29,ink,107)
          label('自 家 焙 煎',191,297,17,ink,104)
        } else {
          for(let j=0;j<3;j++){
            const y=300+j*66
            for(let x=5;x<500;x+=i===2?7:12){
              const h=22+r()*21
              const col=['#403043','#825848','#334751','#b09a7c','#5b505e'][Math.floor(r()*5)]
              if(restaurant){
                rect(x+2,y-h,8,h,col)
                arc(x+6,y-h,4,6,col)
                rect(x+4,y-h-16,4,16,col)
                rect(x+4,y-h-16,4,4,'#d3a472')
                rect(x+2,y-h*.8,8,h*.5,'#cfbca1')
                rect(x+5,y-h*.8,2,h*.5,col)
              } else if(i===5){
                rect(x,y-h,11,h,'#abbcbb')
                rect(x,y-h+3,11,8,col)
                rect(x+3,y-h+17,5,6,col)
              } else {
                rect(x,y-h,6,h,col)
                rect(x+1,y-h+3,4,10,'#cbb697')
              }
            }
            rect(0,y,512,9,'#282538')
          }
          rect(0,230,512,220,fade('#2d1a3022','#211e3592',230,220))
          if(restaurant){
            for(let x=74;x<512;x+=120){
              rect(x-1,120,2,112,'#34233a');arc(x,232,16,26,'#ffd291')
              for(let y=216;y<250;y+=5)rect(x-13,y,26,2,'#93413c6e')
            }
          } else {
            rect(0,205,512,5,'#8992a7')
            if(i===5){
              rect(0,343,512,34,'#296361')
              rect(0,381,512,8,'#4c917e')
              for(let x=75;x<512;x+=115)label('保険調剤',x,361,24,'#9bd7cc',99)
            }
          }
        }
        c.save();c.transform(1,0,-.27,1,50,0)
        for(let j=0;j<13;j++)rect(r()*512,178,3+r()*23,261,'#aad5fc0e')
        c.restore()
        for(const x of [0,132,250,370,498]){
          rect(x,0,12,512,'#151f31');rect(x,0,2,512,'#867986')
        }
        rect(0,442,512,70,'#222837');rect(0,441,512,4,'#4a5870')
        rect(390,251,83,63,ink);label(top,431,272,23,bg,79);label('本日営業',431,297,16,bg,74)
        rect(0,0,512,134,bg);rect(0,4,512,4,ink);rect(0,125,512,4,ink)
        label(name,256,61,71,ink,454);label(en,256,108,21,ink,432)
        rect(0,130,512,60,fade('#10101edb','#11172000',130,60))
      })
      tile(i,7,1,()=>{
        rect(0,0,256,256,ink);rect(10,3,236,250,bg);rect(15,4,226,248,ink)
        const s=name.replace(/\s/g,'')
        let size=Math.min(65,216/s.length)
        c.save();c.scale(3.25,1)
        for(let k=0;k<s.length;k++)str(s[k],39,128+(k-(s.length-1)/2)*size,size*.88,bg,60)
        c.restore()
      })
    })
  })
  const ink=new T.MeshBasicMaterial({map:tex})
  const planes=new Map()
  return (p,idx,w,h,x,y,z,angle=0)=>{
    const tile=idx<24?idx:idx<32?24+(idx%4)*2+Math.floor((idx-24)/4)*16:56+idx-32
    const span=idx>=24&&idx<32?2:1
    if(!planes.has(idx)){
      const quad=new T.PlaneGeometry()
      const uv=quad.attributes.uv
      for(let v=0;v<4;v++)uv.setXY(v,((tile%8)+.01+uv.getX(v)*(span-.02))/8,1-((tile>>3)+.01+(1-uv.getY(v))*(span-.02))/8)
      planes.set(idx,quad)
    }
    const obj=mesh(p,planes.get(idx),x,y,z,ink)
    obj.rotation.y=angle;obj.scale.set(w,h,1)
    return obj
  }
}

export function foliage(){
  const r=random(3181)
  const tex=paint(512,512,c=>{
    const palette=['#0b1930','#11243a','#173447','#1d4750','#2c5651','#4c7160','#87a269']
    for(let j=0;j<116;j++){
      const a=r()*twoPi,d=r()**.5*172,ox=256+Math.cos(a)*d,oy=256+Math.sin(a)*d
      const k=r()>.75?1:0
      for(let i=0;i<38;i++){
        let x=ox+r()*108-54,y=oy+r()*92-46
        let v=Math.max(0,Math.min(6,Math.floor((oy-y)/27+(256-y)/167+k+r()*1.8+.5)))
        c.fillStyle=palette[v];c.beginPath();c.ellipse(x,y,r()*10+5,4+r()*4,(r()-.5)*2.72,0,twoPi);c.fill()
      }
    }
  })
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.5,side:T.DoubleSide})
  const quad=new T.PlaneGeometry()
  return (p,x,y,z,w,h,n=3)=>{
    for(let i=0;i<n;i++){
      const leaf=mesh(p,quad,x,y,z,mat)
      leaf.scale.set(w,h,1);leaf.rotation.set(r()*.58-.29,i*Math.PI/n,r()*.3-.15,'YXZ')
    }
  }
}
