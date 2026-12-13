import * as T from 'three'
import { box, group, panel, lamp, paint, random } from './kit.js'
import { packaging, print } from './products.js'
import { Stock } from './stock.js'

const white='#fff8da', body='#e7dbc7', metal='#9fa3a1', line='#4a4041', wood='#bc7850'
const signs=[
  ['新発売','ポテトチップス','選べる 6つの味','しあわせ、ひとくち。','#e53b23',0],
  ['おすすめ','ごほうびチョコ','秋の新商品','濃厚ミルクとアーモンド','#64233a',16],
  ['今だけ','フルーツグミ','2個で30円引き','お好きな組み合わせで','#ed5e53',32],
  ['夜食に','本格カップ麺','旨みぎっしり','あったか、できたて。','#156c70',24]
]
function poster(atlas,[label,name,msg,subtitle,col,id]){
  return paint(640,314,c=>{
    c.fillStyle=col;c.fillRect(0,0,640,314)
    for(let i=0;i<17;i++){
      c.save();c.translate(452,146);c.rotate(i*.37);c.fillStyle='#ffebba1c'
      c.beginPath();c.moveTo(0,0);c.lineTo(-45,-690);c.lineTo(35,-690);c.fill();c.restore()
    }
    c.fillStyle='#ffdc59';c.fillRect(17,19,226,53)
    print(c,label,128,48,37,col,203)
    print(c,name,194,125,57,white,364)
    print(c,msg,193,205,60,'#ffe879',370,'#502639')
    print(c,subtitle,189,266,25,white,351)
    for(const j of [0,1,2]){
      c.save();c.translate([445,551,491][j],[150,132,185][j]);c.rotate([-.32,.26,-.09][j])
      c.shadowColor='#4d282f';c.shadowBlur=15;c.shadowOffsetY=5
      c.drawImage(atlas,(id+j)%10*240,Math.floor((id+j)/10)*288,240,288,-69,-98,139,203)
      c.restore()
    }
    c.strokeStyle='#fff4d6';c.lineWidth=5;c.strokeRect(5,5,630,304)
  })
}
const coldSigns=[
  ['お弁当','BENTO   ▪   MEALS','#a53329',81],
  ['おにぎり','RICE BALLS','#486334',85],
  ['サンドイッチ','SANDWICHES','#b66a2e',88],
  ['牛乳・乳飲料','MILK   &   DAIRY','#327397',72],
  ['お茶・珈琲','TEA   &   COFFEE','#3b7653',57],
  ['冷たい飲み物','COLD DRINKS','#20779a',48],
  ['ビール・お酒','BEER   &   SPIRITS','#8a6231',66]
]
function lightbox(atlas,index,n){
  const [name,sub,col,id]=coldSigns[index]
  return paint(736*n,208,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#c1aa8f');g.addColorStop(.25,'#d5ceae');g.addColorStop(.85,'#dcd1b6');g.addColorStop(1,'#b9a78f')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle=col;c.fillRect(0,175,w,16);c.fillRect(0,0,w,6)
    print(c,name,w*.5,72,93,col,w*.68)
    print(c,sub,w*.5,143,26,'#563b2a',w*.66)
    for(const side of [-1,1]){
      const item=id+(side===1?1:0)
      c.save();c.translate(w*.5+side*w*.387,85)
      c.rotate(side*.16);c.shadowBlur=6;c.shadowColor='#55392188'
      if(index===1){
        c.beginPath();c.moveTo(-71,68);c.lineTo(71,68);c.lineTo(0,-68);c.clip()
      }
      c.drawImage(atlas,item%10*240,Math.floor(item/10)*288,240,288,-71,-68,142,136)
      c.restore()
    }
  })
}
function flag(index){
  return paint(640,214,(c,w,h)=>{
    const col=index?'#ad452d':'#007458'
    c.fillStyle='#e9ddca';c.fillRect(0,0,w,h)
    c.fillStyle=col;c.fillRect(0,0,156,h)
    print(c,index?'02':'01',77,98,101,'#fff',130)
    print(c,index?'カップ麺・食品':'お菓子・チョコ',401,82,58,'#362e26',439)
    print(c,index?'NOODLES   /   FOOD':'SNACKS   /   SWEETS',402,157,27,col)
    ;['#f38c30','#ee3422','#0b8953'].forEach((color,j)=>{ c.fillStyle=color;c.fillRect(156,190+j*8,w,7) })
  })
}
function talker(text,col){
  return paint(360,135,(c,w,h)=>{
    c.fillStyle='#fff8d3';c.fillRect(0,0,w,h)
    c.fillStyle=col;c.fillRect(4,4,w-8,h-8)
    print(c,text,180,69,82,'#fff549',327,'#7b2f24')
  })
}
function shelfHardware(g,L,depth,n,ys,end){
  const span=L/n
  box(g,L,1.345,.022,0,.791,-depth,'#b6a693')
  for(let bay=0;bay<=n;bay++){
    const x=bay*span-L/2
    box(g,.024,1.41,.055,x,.77,-depth+.018,metal)
  }
  box(g,L,.026,.056,0,1.46,-depth+.013,body)
  for(const y of ys){
    const edge=y<.21
    box(g,L,.019,depth,0,y-.0095,-depth*.5-.005,body)
    box(g,L,.041,.018,0,y-.016,-.006,edge||end?wood:'#9e907d')
    box(g,L,.005,.019,0,y+.005,-.005,white)
    box(g,L,.006,.02,0,y-.038,-.005,line)
    for(let b=1;b<n;b++)box(g,.008,.032,depth,span*b-L/2,y+.016,-depth*.5-.013,'#c3b7a4')
  }
  if(end){
    for(const s of [-1,1]){
      box(g,.018,1.335,.251,s*(L*.5+.009),.805,-depth+.119,wood)
      box(g,.022,1.355,.032,s*(L*.5+.009),.805,-depth+.243,'#e1ab6f')
    }
  }
}
// Width, height and footprint in metres. Larger packs have a larger shelf pitch.
const packs=[
  [.161,.222,.085],[.132,.186,.064],[.1,.197,.048],[.124,.118,.124],
  [.128,.19,.068],[.146,.207,.079],[.083,.223,.083],[.081,.222,.081],[.078,.163,.078],
  [.081,.217,.081],[.205,.15,.214],[.113,.115,.048],[.102,.147,.074]
]
const sets=[
  [[0,0,1,0,0],[1,1,0,1,4]],
  [[2,2,1,2,2],[1,2,5,2,1]],
  [[4,1,4,4,4],[5,5,2,5,4]],
  [[3,3,3,3,3],[3,5,3,3,3]]
]
function shelfSide(p,x,s,idx,end,art,r){
  const L=end?.812:3.49,depth=end?.327:.393
  const g=group(p,x+(end?0:s*.43),0,-5.05+(end?s*2.1:0))
  g.rotation.y=end?s===1?0:Math.PI:s*Math.PI/2
  const stock=new Stock(g,art.material,r)
  const n=end?1:3,span=L/n
  const kinds=sets[idx][end?0:s>0?1:0]
  const ys=[.177,.452,.727,1.002,1.277]
  shelfHardware(g,L,depth,n,ys,end)
  for(let b=0;b<n;b++)for(let row=0;row<5;row++){
    const k=end&&row>2?[0,2,4,3][idx]:kinds[row]
    const [w,h,d]=packs[k]
    const count=Math.floor((span-.035)/w)
    const pitch=(span-.036)/count,y=ys[row]
    const W=Math.min(w,pitch*.97), start=(b-(n-1)/2)*span
    const groupSize=end?2:3,seed=Math.floor(r()*8)
    for(let j=0;j<count;j++){
      const id=k*8+(seed+Math.floor(j/groupSize))%8
      const sx=start+(j-(count-1)/2)*pitch
      const H=h*(.92+.11*((id*3)%7)/6)
      const front=-.016-r()*.026-(r()<.086?.06:0)
      stock.light=(.87+row*.029)*(.915+r()*.11)
      stock.product(id,sx,y,front,W,H,d)
      // Short noodle cups stacked in pyramids leave gaps where a cup was sold.
      if(k===3&&((row===4&&j%4!==1)||(row!==4&&r()>.38))){
        stock.product(id,sx,y+H,front-.001,W,H,d)
      }
      const dupes=Math.min(row===4?8:2,Math.floor((depth+front-.008)/(d+.006)))
      for(let l=1;l<dupes;l++){
        stock.light=.72-l*.079
        stock.product(id,sx,y,front-l*(d+.006),W,H,d,true)
      }
      if(j%groupSize===0){
        stock.light=1
        const center=sx+Math.min(groupSize-1,count-j-1)*pitch*.5
        stock.ticket(id,center,y-.015,.012,.115,.043)
      }
    }
    if((b+row*3+idx*4+(s+1)*2)%7===0){
      const sx=start-span*.28
      panel(g,.182,.067,sx,y-.044,.027,art.labels[(b+row)%3],0,-.085)
    }
  }
  if(end){
    const pos=s>0?-.057:.11,h=s>0?.235:.148,top=1.53+h*.5
    for(const k of [-1,1])box(g,.012,.205,.016,pos+k*h*.7,1.508,-.295,metal)
    box(g,h*2.06,h+.01,.018,pos,top,-.275,white)
    panel(g,h*2.04,h,pos,top,-.264,art.promos[idx])
    panel(g,h*2.04,h,pos,top,-.286,art.promos[idx],Math.PI)
  }
  stock.flush()
}
function gondolas(p,block,art,r){
  ;[-3.9,-1.7,.5,2.8].forEach((x,idx)=>{
    block(x,-5.05,.86,4.2)
    box(p,.759,.134,4.1,x,.068,-5.05,line)
    box(p,.848,.078,4.19,x,.114,-5.05,wood)
    box(p,.808,.012,4.152,x,.069,-5.05,'#865337')
    for(const s of [-1,1]){
      shelfSide(p,x,s,idx,false,art,r);shelfSide(p,x,s,idx,true,art,r)
    }
    if(idx%2===0){
      const texture=flag(idx/2)
      for(const a of [-1,1])box(p,.005,.647,.005,x+a*.39,2.914,-4.34,line)
      box(p,1.06,.366,.025,x,2.425,-4.34,line)
      for(const a of [-1,1])panel(p,1.044,.35,x,2.425,-4.34+.014*a,texture,a<0?Math.PI:0,0,.09)
    }
  })
}
function coldCases(p,block,art,r){
  // A long row of walk-in refrigerators. Open deli cases are paired with
  // leaning trays, then the milk, tea, soft drinks and beer glass doors.
  block(0,-10.765,15.04,1.04)
  const coil='#48626d',trim='#cedadc',rim='#273643'
  const glow=lamp('#d5faff',.62),soft=lamp('#fff5d4',.31)
  const glass=new T.MeshBasicMaterial({color:'#adf3ff',transparent:true,opacity:.063,depthWrite:false})
  const streak=new T.MeshBasicMaterial({color:'#f4ffff',transparent:true,opacity:.123,depthWrite:false})
  box(p,15.03,2.3,.23,0,1.15,-11.155,coil)
  box(p,15,.291,.824,0,.146,-10.79,trim)
  box(p,15.06,.079,.96,0,.04,-10.79,rim)
  for(let m=0;m<5;m++)box(p,14.96,.011,.016,0,.125+m*.022,-10.37,coil)
  box(p,15.02,.38,.974,0,2.29,-10.799,trim)
  box(p,15.06,.043,1.007,0,2.493,-10.8,coil)
  box(p,15.04,.029,1.013,0,2.102,-10.8,white)
  box(p,15.02,.057,.074,0,2.065,-10.36,glow)
  for(let m=0;m<=12;m++)box(p,.042,2.028,.752,-7.5+m*1.25,1.072,-10.69,rim)
  const bands=[2,2,1,1,2,2,2]
  let ix=0
  for(let q=0;q<bands.length;q++){
    const n=bands[q]
    panel(p,1.25*n-.018,.346,-7.5+1.25*(ix+n/2),2.292,-10.309,lightbox(art.material.map.image,q,n),0,0,.05)
    for(let h=0;h<n;h++){
      const center=-7.5+(ix+.5)*1.25
      const g=group(p,center,0,-10.34),stock=new Stock(g,art.material,r),open=q<3
      const tierCount=open?7:6
      box(g,1.213,1.81,.016,0,1.18,-.684,open?'#d4bc8f':'#b4e3eb')
      box(g,1.164,.1,.149,0,.276,-.135,open?wood:rim)
      for(let tier=0;tier<tierCount;tier++){
        const y=.335+tier*(open?.244:.282)
        let k=[10,11,12,9,7,6,8][q]
        if(k===7&&h===1&&tier%2===0)k=6
        if(k===8&&h===0&&tier<3)k=7
        const [w,height,d]=packs[k],count=Math.floor(1.132/w),pitch=1.13/count
        const idbase=k>=10?[80,84,88][k-10]:k*8
        const step=k<10?3:k===10?1:2
        const offset=Math.floor(r()*(k<10?8:4))
        stock.light=1.08
        box(g,1.186,.026,.564,0,y-.013,-.372,trim)
        box(g,1.184,.043,.021,0,y-.016,-.088,open?wood:coil)
        box(g,1.186,.008,.021,0,y-.042,-.12,open?soft:glow)
        if(k===10)box(g,1.158,.102,.092,0,y+.051,-.3,'#c5b99d')
        for(let j=0;j<count;j++){
          const x=(j-(count-1)*.5)*pitch,id=idbase+(offset+Math.floor(j/step))%(k>=10?4:8)
          const z=-.112-r()*.018-(r()<.06?.057:0)
          const H=height*(k===8&&id%3===0?1.16:1)
          stock.light=(open?.87:.83)+r()*.09
          stock.product(id,x,y,z,w*.958,H,d)
          if(k===11||k===12||k===9||k===8&&tier<4){
            let rows=k===11?4:k===12?3:2
            for(let l=1;l<rows;l++){
              stock.light=.74-l*.097
              stock.product(id,x,y,z-l*(d+.008),w*.958,H,d,true)
            }
          }
          if(j%step===0){
            stock.light=1
            const t=x+Math.min(step-1,count-j-1)*pitch*.5
            stock.ticket(id,t,y-.015,-.067,.095,.039)
          }
        }
        if((tier+ix*2)%9===1)panel(g,.198,.074,.36,y-.045,-.048,art.labels[(tier+ix)%3])
      }
      for(const s of [-1,1]){
        box(g,.026,1.82,.05,.588*s,1.168,-.146,open?soft:glow)
        box(g,.026,1.822,.092,.593*s,1.168,-.011,open?trim:rim)
        if(!open)box(g,.008,1.819,.004,.601*s,1.168,.037,trim)
      }
      if(!open){
        for(const s of [-1,1]){
          const x=s*.304
          box(g,.014,1.818,.052,s*.013,1.164,.003,rim)
          box(g,.536,1.747,.002,x,1.154,-.007,glass)
          const stripe=box(g,.086,1.622,.001,x,1.168,-.004,streak)
          stripe.rotation.z=-.209
          const handle=s*.066
          box(g,.021,.495,.026,handle,1.084,.076,rim)
          box(g,.01,.483,.004,handle,1.084,.09,trim)
          for(const y of [.847,1.321])box(g,.029,.035,.081,handle,y,.038,rim)
        }
      }else{
        box(g,1.11,.072,.006,0,.342,-.062,glass)
      }
      stock.flush();ix++
    }
  }
}
export function groceries(p,block){
  const material=packaging()
  const art={material,promos:signs.map(s=>poster(material.map.image,s)),labels:[
    talker('新発売','#c42926'),talker('おすすめ','#e34425'),talker('今だけ','#0b9367')
  ]}
  const rand=random(178128)
  gondolas(p,block,art,rand)
  coldCases(p,block,art,rand)
}
