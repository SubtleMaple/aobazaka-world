import * as T from 'three'
import {box,group,mesh,metal,paint,panel,cyl,rod,cable,random} from './kit.js'
import {badge,notice,text,ads,disc,shape} from './signs.js'

const pi=Math.PI, steel=metal('#dfe7ec',.24,.55), charcoal='#283542', gold='#a26731', paper='#f2edd9'
function bins(p,block){
  const x=-3.94
  const colors=['#dc4b2a','#248c75','#2a7db4']
  for(let j=0;j<3;j++){
    const t=paint(384,320,c=>{
      c.fillStyle='#f5f4e7';c.fillRect(0,0,384,320)
      c.fillStyle=colors[j];c.fillRect(0,0,384,105)
      text(c,['もえるゴミ','ビン・カン','ペットボトル'][j],192,53,54,'white',360)
      disc(c,192,194,76,colors[j])
      if(j===0){
        shape(c,'M125 162L208 135L252 227L174 245Z','#fff')
        for(let k=0;k<4;k++){c.save();c.translate(180,166+k*13);c.rotate(-.33);c.fillRect(-18,0,47,4);c.restore()}
      }else{
        shape(c,'M176 131 H208 V162 L218 177 V249 H166 V177 L176 162Z','#fff')
        c.fillStyle=colors[j];c.fillRect(170,195,44,28)
      }
      text(c,['BURNABLE','CANS & GLASS','PET BOTTLES'][j],192,294,27,colors[j])
    })
    const g=group(p,x+.554*j,0,.453)
    box(g,.527,.076,.48,0,.04,0,charcoal,.011)
    box(g,.523,.668,.487,0,.393,0,'#cbd2cc',.023)
    box(g,.488,.55,.018,0,.398,.246,'#f1f0e6',.007)
    box(g,.542,.033,.533,0,.728,0,charcoal)
    box(g,.546,.23,.532,0,.85,0,'#dde2dc',.034)
    box(g,.459,.158,.044,0,.857,.257,colors[j],.013)
    box(g,.367,.102,.049,0,.858,.263,'#212530',.029)
    box(g,.384,.015,.06,0,.905,.279,steel)
    panel(g,.363,.308,0,.492,.26,t,0,0,.19)
    for(let i=-1;i<2;i++)box(g,.36,.009,.014,0,.18+.026*i,.251,steel)
  }
  block(x+.554,.453,1.653,.553)
  panel(p,1.48,.17,x+.554,1.253,.044,notice('家庭ごみの持ち込みはお断りします','#fff8df','#b91d25','',1024,114),0,0,.18)
}

function umbrella(p,block,dynamic,ctx){
  const g=group(p,-.052,0,.489)
  const r=random(77)
  block(-.052,.489,.96,.436)
  box(g,.917,.055,.391,0,.067,0,charcoal,.012)
  for(let i=-1;i<=1;i+=2){
    for(let j of [-1,1]){
      cyl(g,.02,.548,i*.445,.274,j*.172,steel,10)
      cyl(g,.024,.052,i*.445,.027,j*.172,charcoal,10)
    }
    for(let y of [.11,.471,.54]){
      box(g,.922,.026,.025,0,y,.173*i,steel)
      box(g,.027,.026,.35,.445*i,y,0,steel)
    }
  }
  for(let i=0;i<9;i++)box(g,.012,.017,.352,(i-4)*.096,.518,0,steel)
  box(g,.91,.012,.012,0,.518,0,steel)
  box(g,.881,.37,.018,0,.292,.175,'#b8c2c5',.006)
  panel(g,.423,.153,0,.393,.185,notice('傘 立 て','#08705d','#fff','お忘れ物にご注意ください'),0,0,.14)
  for(let i=-9;i<10;i++)box(g,.019,.115,.011,i*.043,.206,.188,charcoal,.004)
  for(let i=0;i<11;i++){
    const col=['#3c5795','#8e272a','#c3d5e1','#99b4c1','#edd2a4','#545070','#ffa628','#c1d7cf','#384157','#67a79f','#d57062'][i]
    const rack=i===7&&ctx?(ctx.rack=group(dynamic,-.052,0,.489)):g
    const u=group(rack,((i%8)-3.5)*.096,.1,i<8?-.085:.076)
    u.rotation.y=r()*2.55
    u.rotation.z=(r()-.5)*.081
    u.scale.y=.88+r()*.23
    cyl(u,.0085,.744,0,.372,0,steel,8)
    mesh(u,new T.CylinderGeometry(.055,.014,.567,9),0,.338,0,col)
    for(let j=0;j<5;j++)rod(u,[0,.065,0],[Math.cos(j*1.257)*.055,.621,Math.sin(j*1.257)*.055],.0025,paper,4)
    cyl(u,.042,.028,0,.419,0,charcoal,9)
    cyl(u,.013,.094,0,.682,0,i%3?charcoal:gold,9)
    const path=Array.from({length:9},(_,i)=>[.047-.047*Math.cos(i*pi/8),.726+.056*Math.sin(i*pi/8),0])
    cable(u,[[0,.682,0],...path,[.092,.695,0]],.012,i%3?charcoal:gold,18)
  }
}
function board(p,block){
  const g=group(p,3.264,0,.61);g.rotation.y=-.21
  block(3.264,.61,.768,.563)
  for(let i of [-1,1]){
    box(g,.673,1.041,.05,0,.655,.148*i,'#744632',.013).rotation.x=-i*.21
    for(let s of [-1,1])rod(g,[s*.32,0,.282*i],[s*.32,1.208,.027*i],.031,gold)
  }
  rod(g,[-.364,1.188,0],[.36,1.188,0],.037,steel)
  for(let s of [-1,1])rod(g,[.313*s,.34,-.21],[.313*s,.34,.21],.017,steel)
  panel(g,.594,.921,0,.661,.177,ads[3],0,-.21,.27)
  const info=paint(560,704,c=>{
    c.fillStyle='#fffcec';c.fillRect(0,0,560,704)
    c.fillStyle='#067959';c.fillRect(0,0,560,115);badge(c,19,12,92)
    text(c,'お知らせ',333,58,65,'white')
    text(c,'荷物のお受け取り',280,175,52,'#a92621',523)
    text(c,'レジにて承ります',280,244,35,'#2f5140')
    shape(c,'M132 329 L289 273 L430 335 L430 490 L269 562 L132 483Z','#b8743a')
    shape(c,'M132 329 L289 273 L430 335 L269 409Z','#ecbc79')
    shape(c,'M132 329 L269 409 L269 562 L132 483Z','#db9350')
    shape(c,'M223 300 L250 285 L386 353 L355 370 L355 426 L386 410 L386 353Z','#916123')
    text(c,'7',201,452,71,'#fff')
    text(c,'24 HOURS  •  PARCEL PICKUP',280,629,30,'#136956')
  })
  panel(p,.393,.506,3.219,1.557,.021,info,0,0,.28)
  // Community noticeboard on the covered side wall
  const b=group(p,8.075,0,-7.69);b.rotation.y=pi/2
  box(b,2.12,1.28,.098,0,1.624,0,steel)
  box(b,2.03,1.18,.071,0,1.624,.054,'#ac824e')
  panel(b,2.028,.196,0,2.108,.095,notice('青葉坂町内会　掲示板','#17635e','#faf2d6','',1024,100),0,0,.23)
  for(let j=0;j<4;j++){
    const map=[ads[2],info,ads[0],ads[1]][j]
    panel(b,.431,.685,-.739+j*.496,1.521,.099,map,0,0,.18).rotation.z=(j-1.5)*.044
    for(let s of [-1,1])cyl(b,.015,.029,-.739+j*.496+s*.176,1.82,.113,'#bf2a28',8).rotation.x=pi/2
  }
  box(b,2.3,.064,.41,0,2.282,.145,charcoal)
}
function flag(p,block,dynamic){
  const pole=group(p,7.441,0,1.183)
  pole.rotation.y=.28
  block(7.441,1.183,.393,.408)
  box(pole,.37,.157,.364,0,.087,0,'#e1ded0',.045)
  cyl(pole,.055,.174,0,.185,0,steel)
  cyl(pole,.019,2.391,0,1.227,0,paper)
  cyl(pole,.03,.088,0,2.408,0,charcoal)
  rod(pole,[.072,2.358,0],[-.667,2.358,0],.012,steel)
  for(let i=0;i<5;i++)box(pole,.075,.052,.014,-.02,2.176-.312*i,0,paper)
  for(let i=0;i<3;i++)box(pole,.037,.08,.009,-.128-.207*i,2.325,0,paper)
  const fabric=paint(360,1024,(c,w,h)=>{
    c.fillStyle='#c32523';c.fillRect(0,0,w,h)
    c.strokeStyle='#eb9c33';c.lineWidth=6;c.strokeRect(14,12,332,999)
    text(c,'だ し 香 る',180,75,47,'#ffeb87')
    for(let j=0;j<3;j++)text(c,'おでん'[j],180,201+j*198,201,'#fffde5')
    disc(c,177,808,156,'#852116')
    disc(c,177,808,139,'#f38a25')
    disc(c,148,758,63,'#ffedb3');disc(c,219,860,60,'#feecba');disc(c,219,860,32,'#ffab25')
    shape(c,'M63 864 L109 793 L185 863Z','#85635c')
    shape(c,'M198 782 L233 693 L299 726 L251 808Z','#ab4d23')
    text(c,'あったか',180,965,48,'#ffe78e')
  })
  const cloth=mesh(dynamic,new T.PlaneGeometry(.554,1.571,12,20),7.119,1.518,1.275,new T.MeshBasicMaterial({map:fabric,side:T.DoubleSide,color:'#ecd5b8'}))
  cloth.rotation.y=.28
  const a=cloth.geometry.attributes.position
  return t=>{
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i)
      const w=(.297-x)*(.83-y)
      a.setZ(i,w*(.11*Math.sin(3.11*t+6*x+5*y)+.085*Math.sin(2.43*t+10*x)))
    }
    a.needsUpdate=true
  }
}

function planter(p,block,x,z,w,angle=0){
 const g=group(p,x,0,z);g.rotation.y=angle
 block(x,z,w,.39)
 const rand=random(Math.floor((x+19)*6741))
 box(g,w*.941,.21,.368,0,.126,0,'#ae6951',.022)
 box(g,w,.057,.412,0,.234,0,'#de8e64',.011)
 box(g,w-.039,.023,.369,0,.261,0,'#472a29')
 const leaf=new T.OctahedronGeometry(1)
 const bud=new T.IcosahedronGeometry(.023)
 for(let j=0;j<Math.ceil(w*9);j++){
   const q=group(g,(rand()-.5)*w*.942,.227,(rand()-.5)*.288)
   const h=.16+rand()*.34
   for(let n=0;n<17;n++){
     const a=n*2.4,b=rand()*.17
     const l=mesh(q,leaf,Math.cos(a)*b,rand()*h*.71+.087,Math.sin(a)*b,['#316447','#609442','#488d69','#a3b85e'][n%4])
     l.scale.set(.045,h*(.29+rand()*.28),.025)
     l.rotation.set(.45+rand()*.91,a,0,'YXZ')
   }
   if(j%2)for(let n=0;n<12;n++)mesh(q,bud,(rand()-.5)*.125,h*.84+rand()*.118,(rand()-.5)*.112,j%3?'#dfa9ea':'#a29bea')
 }
}
export function porch(p,block,dynamic,ctx){
 bins(p,block);umbrella(p,block,dynamic,ctx);board(p,block)
 for(const [x,z,w] of [[6.248,.423,1.56],[-5.537,.441,1.33],[-1.668,.456,1.25],[-7.47,5.552,1.18],[-7.42,4.362,1.04]])planter(p,block,x,z,w)
 return flag(p,block,dynamic)
}