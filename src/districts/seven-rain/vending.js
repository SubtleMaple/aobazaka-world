import * as T from 'three'
import { box, cyl, group, lamp, panel, paint, random } from './kit.js'
import { packaging, print } from './products.js'
import { Stock } from './stock.js'

const white='#fff3dc', ink='#292332', red='#cb1827'
function draw(c,fill,x,y,w,h,r=0){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function disk(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()
}
function ribbon(c,fill,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  c.beginPath()
  c.moveTo(-120,50);c.bezierCurveTo(200,-150,660,265,1030,-100)
  c.bezierCurveTo(744,340,154,-10,-120,69)
  c.fillStyle=fill;c.fill();c.restore()
}
function logo(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  disk(c,0,0,74,white);disk(c,0,0,65,'#08a794')
  c.fillStyle=white;c.beginPath();c.moveTo(-45,12)
  c.bezierCurveTo(-42,-58,-4,-28,43,-42);c.bezierCurveTo(35,6,13,11,-25,13)
  c.lineTo(17,-22);c.bezierCurveTo(-8,-12,-19,-12,-45,12);c.fill()
  print(c,'AOBA',0,29,22,white,96)
  c.restore()
}
function side(){
  return paint(800,1760,c=>{
    const g=c.createLinearGradient(0,0,800,1600)
    g.addColorStop(0,'#9a1527');g.addColorStop(.6,'#eb2330');g.addColorStop(1,'#b40829')
    draw(c,g,0,0,800,1760)
    ribbon(c,'#f66342',-45,200,1);ribbon(c,'#fff8db',-32,208,1)
    logo(c,400,502,1.67)
    print(c,'青葉',400,793,263,white,680,'#8f1831')
    print(c,'サイダー',400,1012,160,white,704,'#8f1831')
    print(c,'A O B A    S O D A',400,1154,64,white,670)
    ribbon(c,'#e69441',-36,1220,1);ribbon(c,'#fff8db',-14,1260,1)
    print(c,'今日も、ひとやすみ。',402,1510,61,white,704)
    for(let j=0;j<10;j++)draw(c,'#700e1c',74,1604+j*10,201,5,2)
  })
}
function ad(atlas){
  return paint(960,392,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#1e789b');bg.addColorStop(1,'#7ed3e6')
    draw(c,bg,0,0,w,h)
    const rand=random(3352)
    for(let i=0;i<64;i++)disk(c,w*rand(),h*rand(),21*rand(),'#ccfbff48')
    ribbon(c,'#b5fbff',0,229,1)
    ribbon(c,'#eeffff',0,245,1)
    logo(c,55,48,.55)
    print(c,'澄みきった、山のめぐみ。',340,83,41,white,463)
    print(c,'青葉天然水',303,195,103,white,559,'#3276a5')
    print(c,'NATURAL  MINERAL  WATER',300,281,27,'#245d84',509,'#e7fdff')
    for(let i=0;i<2;i++){
      c.save();c.translate(661+i*134,201-i*15);c.rotate(i?.19:-.17)
      c.shadowColor='#07578799';c.shadowBlur=17;c.shadowOffsetY=14
      draw(c,'#c5f0f5',-62,-102,124,268,27)
      draw(c,'#c4f0fa',-33,-140,66,100,13)
      draw(c,'#225ea6',-35,-155,70,32,7)
      c.shadowColor='transparent'
      const id=i?48:53
      c.drawImage(atlas,id%10*240,Math.floor(id/10)*288,240,288,-61,-67,122,176)
      draw(c,'#ffffff4d',-48,-81,12,223,6)
      c.restore()
    }
    draw(c,'#ffd45a',0,326,344,70)
    print(c,'新発売',170,362,44,'#b82827')
  })
}
function prices(row,items){
  return paint(1536,60,(c,w,h)=>{
    draw(c,'#d6e2dc',0,0,w,h)
    const pitch=w/items.length
    for(const [j,id] of items.entries()){
      const hot=row===0&&j>3
      const x=pitch*(j+.5)
      draw(c,hot?'#be2017':'#1965a1',x-pitch*.46,1,pitch*.92,19)
      print(c,hot?'あったか～い':'つめた～い',x,11,16,white,pitch*.8)
      print(c,'¥ '+(120+(id*3)%5*10),x,41,32,ink,pitch*.83)
    }
  })
}
function payment(){
  return paint(362,582,(c,w,h)=>{
    draw(c,'#292b3a',0,0,w,h)
    draw(c,'#0d141e',13,14,335,110,6)
    print(c,'販売中',86,65,32,'#ff7145')
    print(c,'0 0 0',242,66,56,'#fd3e21')
    print(c,'円',325,81,18,'#ff703e')
    print(c,'電子マネー',108,151,25,'#fff5df')
    print(c,'硬貨',270,151,22,'#fff5df')
    for(const [j,i] of ['10','50','100','500'].entries()){
      const x=211+j*38
      disk(c,x,192,17,'#d6d3bf')
      print(c,i,x,193,18,ink,31)
    }
    draw(c,'#101320',24,176,148,142,9)
    draw(c,'#2d8aaf',29,181,138,132,8)
    print(c,'IC',98,236,60,'#ffe68f')
    print(c,'タッチ',98,287,20,'#fff')
    for(const j of [0,1,2])draw(c,['#7fc836','#00a4c5','#de5c85'][j],26+j*48,327,44,14,2)
    print(c,'返却',318,368,23,'#fff')
    print(c,'1,000 円札',124,405,27,'#fff')
    print(c,'紙幣をお入れください',181,544,22,'#c1ced1')
    for(const x of [17,w-17])for(const y of [10,h-10])disk(c,x,y,5,'#8e9397')
  })
}
function header(){
  return paint(1536,104,(c,w,h)=>{
    draw(c,'#ad1726',0,0,w,h)
    logo(c,55,52,.61)
    print(c,'青葉サイダー',340,56,65,white,438)
    print(c,'A O B A    S O D A',807,55,43,white,440)
    print(c,'24h',1243,48,55,'#ffda69')
    print(c,'販売中',1414,52,53,white,173)
  })
}
function button(p,x,y,z,r,depth,mat){
  const o=cyl(p,r,depth,x,y,z,mat,14)
  o.rotation.x=Math.PI/2
  return o
}
export function vending(p,block){
  const loc=-7.15
  block(loc,.66,1.3,.94)
  const g=group(p,loc,0,1.11)
  const atlas=packaging()
  const paintRed=lamp('#eb2633',.22),blood=lamp('#a71929',.1),pearl=lamp('#fffaf1',.44)
  const blue=lamp('#65e4ff',.58),orange=lamp('#ffa036',.69),silver='#c2c2b9',dark='#252835'
  // Rounded cabinet, vented toe kick and four rubber feet.
  for(const x of [-.5,.5])for(const z of [-.79,-.104]){
    box(g,.168,.067,.142,x,.034,z,dark,.009)
    cyl(g,.048,.053,x,.069,z,silver,12)
  }
  box(g,1.295,1.827,.745,0,.983,-.53,paintRed,.027)
  box(g,1.287,.055,.823,0,1.883,-.454,blood,.013)
  box(g,1.299,.043,.84,0,1.9,-.45,paintRed,.013)
  const artwork=side()
  for(const s of [-1,1]){
    panel(g,.678,1.723,s*.649,.985,-.537,artwork,s*Math.PI/2,0,.19)
    box(g,.041,1.792,.147,s*.625,.996,-.083,paintRed,.011)
    box(g,.026,1.723,.006,s*.623,1,-.011,blood)
  }
  box(g,1.233,.712,.168,0,.439,-.083,paintRed,.011)
  box(g,1.227,.092,.085,0,1.845,-.04,paintRed,.009)
  panel(g,1.177,.08,0,1.846,.005,header(),0,0,.54)
  box(g,1.208,.958,.047,0,1.306,-.168,pearl)
  box(g,1.218,.031,.174,0,.805,-.088,blood)
  for(let j=0;j<5;j++)box(g,1.143,.006,.003,0,.097+j*.012,.003,dark)
  // Lit sample bay. Each physical pushbutton aligns with its drink and price label.
  const stock=new Stock(g,atlas,random(576))
  const drinks=[
    [53,53,48,51,60,60,61,61,57,57,59,59],
    [50,50,49,52,55,55,54,51,53,48,56,57],
    [48,48,48,53,53,51,49,49,54,55,58,56]
  ]
  for(const [row,items] of drinks.entries()){
    const y=.919+row*.312
    box(g,1.195,.08,.117,0,y-.04,-.081,silver)
    box(g,1.195,.091,.021,0,y-.044,-.012,dark)
    panel(g,1.185,.046,0,y-.023,.0005,prices(row,items),0,0,.41)
    box(g,1.182,.012,.119,0,y+.223,-.079,pearl)
    box(g,1.176,.013,.031,0,y+.216,-.105,blue)
    for(let j=0;j<items.length;j++){
      const x=(j-(items.length-1)/2)*1.177/items.length
      const id=items[j],warm=row===0&&j>3
      stock.light=1.06
      const can=[60,61,50,52].includes(id)
      stock.round(id,x,y,-.027,.077,can?.155:warm?.181:.209,false,can)
      button(g,x,y-.066,.003,.018,.019,silver).scale.x=1.82
      button(g,x,y-.066,.014,.013,.009,dark).scale.x=2.02
      button(g,x,y-.065,.019,.009,.008,warm?orange:blue).scale.x=2.15
    }
  }
  stock.flush()
  const pane=new T.MeshBasicMaterial({color:'#c6f1ff',opacity:.079,transparent:true,depthWrite:false})
  box(g,1.184,.946,.003,0,1.313,-.012,pane)
  for(const x of [-.446,.331]){
    box(g,.052,.936,.002,x,1.313,-.009,pane).rotation.z=-.241
    box(g,.012,.936,.002,x+.046,1.313,-.009,pane).rotation.z=-.241
  }
  // Coin slot, return lever, IC reader, bill validator and change tray.
  box(g,.362,.582,.038,.381,.479,.016,blood,.008)
  panel(g,.35,.564,.382,.48,.036,payment(),0,0,.52)
  button(g,.467,.5,.043,.057,.017,silver)
  button(g,.467,.5,.053,.044,.01,ink)
  box(g,.01,.063,.004,.467,.5,.059,silver)
  button(g,.419,.411,.043,.026,.027,dark)
  box(g,.068,.023,.018,.44,.414,.062,orange,.006).rotation.z=.19
  box(g,.301,.075,.033,.383,.303,.051,silver,.005)
  box(g,.268,.029,.026,.383,.303,.057,dark)
  box(g,.226,.005,.009,.383,.296,.074,blue)
  box(g,.152,.135,.022,.3,.517,.046,blue,.004)
  panel(g,.126,.108,.3,.517,.058,paint(256,214,c=>{
    draw(c,'#25639e',0,0,256,214)
    print(c,'IC',129,91,104,white)
    print(c,'カードタッチ',129,169,29,white)
  }),0,0,.53)
  button(g,.589,.476,.021,.014,.018,silver)
  box(g,.003,.013,.003,.589,.475,.031,ink)
  // A luminous local soda advertisement above the hinged delivery flap.
  box(g,.74,.311,.042,-.216,.603,.019,blood,.011)
  panel(g,.705,.288,-.216,.603,.042,ad(atlas.map.image),0,0,.49)
  box(g,.749,.199,.049,-.219,.295,.021,dark,.014)
  box(g,.703,.159,.017,-.219,.296,.05,'#516573',.008)
  box(g,.699,.115,.029,-.219,.308,.06,'#263241',.006)
  box(g,.682,.007,.012,-.219,.258,.077,silver)
  panel(g,.564,.071,-.219,.31,.077,paint(720,90,c=>{
    draw(c,'#242b30',0,0,720,90)
    print(c,'▼　取出口　PUSH　▼',360,45,42,white)
  }),0,0,.31)
}
