import {paint,random,box,panel,M,rod} from './kit.js'

const rand=random(941)
const ink='#0d1012',ivory='#fffef9'
function rect(c,x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h)}
function txt(c,text,x,y,size,color=ivory,align='left',maxW=3000,font='bold') {
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=font+' '+size+'px Arial, sans-serif';c.fillText(text,x,y,maxW)
}
function disc(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
function bullet(c,x,y,r,s) {
  const lex='456'.includes(s)
  disc(c,x,y,r,lex?'#008054':s==='L'?'#a9a8a8':'#ffd01e')
  txt(c,s,x,y+3,r*1.53,lex?'#fff':ink,'center')
}
export function arrow(c,x,y,size,angle) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/100,size/100)
  c.lineWidth=14;c.strokeStyle='#fff';c.beginPath();c.moveTo(-47,0);c.lineTo(38,0);c.moveTo(0,-43);c.lineTo(43,0);c.lineTo(0,43);c.stroke();c.restore()
}
export function wayfinding(kind='station') {
  const w=kind==='station'?2048:kind==='exit'?1536:1656
  return paint(w,236,(c,w,h)=>{
    rect(c,0,0,w,h,ink)
    rect(c,0,17,w,4,'#dbdcd8')
    if(kind==='station'){
      txt(c,'14 St – Union Square',43,135,166,'#ffffff','left',1590)
      bullet(c,1783,130,74,'Q')
      bullet(c,1952,130,74,'R')
    }else if(kind==='exit'){
      rect(c,18,39,340,178,'#c63226')
      txt(c,'Exit',185,135,150,ivory,'center')
      txt(c,'14 Street / Broadway',391,136,110,ivory,'left',949)
      arrow(c,1427,130,120,0)
    }else{
      arrow(c,107,132,127,Math.PI)
      txt(c,'Downtown',245,137,157)
      for(let i=0;i<4;i++)bullet(c,1068+i*160,133,70,'NQRW'[i])
    }
  })
}
export function mosaic() {
  return paint(2048,412,(c,w,h)=>{
    rect(c,0,0,w,h,'#e5c791')
    for(const [y,col] of [[6,'#472e25'],[19,'#975038'],[37,'#eed6a4'],[46,'#2b342d'],[55,'#2a3437']])
      rect(c,y,y,w-2*y,h-2*y,col)
    for(const x of [108,w-108]){
      c.save();c.translate(x,h/2);c.rotate(Math.PI/4)
      rect(c,-36,-36,72,72,'#e9c186');rect(c,-23,-23,46,46,'#8b4937');c.restore()
    }
    c.font='bold 202px Georgia, serif'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3d0'
    c.fillText('UNION  SQUARE',w/2,h/2+9,w-366)
    for(let i=0;i<w;i+=13)for(let j=0;j<h;j+=13){
      rect(c,i,j,.84,13,'#988f80a6');rect(c,i,j,13,.84,'#8b7c6899')
      rect(c,i+1,j+1,11,11,rand()>.5?'#f3d7a617':'#100d0f12')
    }
  })
}
export function digits() {
  return paint(256,320,(c,w,h)=>{
    rect(c,0,0,w,h,'#8f5034');rect(c,8,8,w-16,h-16,'#dec88e')
    rect(c,17,17,w-34,h-34,'#273138')
    txt(c,'14',128,161,169,'#f5ecca','center',212,'bold')
    rect(c,35,256,186,6,'#e0bd81')
  })
}
export function stripe() {
  return paint(128,384,(c,w,h)=>{
    rect(c,0,0,w,h,'#1e1d1a')
    c.fillStyle='#e6ad34'
    for(let i=-1;i<6;i++){
      c.beginPath();c.moveTo(0,i*92);c.lineTo(128,i*92-94);c.lineTo(128,i*92-49);c.lineTo(0,i*92+45);c.fill()
    }
  })
}
export function placard(p,x,y,z,w,h,tex,lit=.09) {
  box(p,w+.055,h+.056,.093,x,y,z,M.black,.011)
  panel(p,w,h,x,y,z+.048,tex,0,0,lit)
}
export function hanging(p,x,y,z,w,kind,ceiling) {
  const h=w*236/(kind==='station'?2048:kind==='exit'?1536:1656)
  placard(p,x,y,z,w,h,wayfinding(kind),.21)
  for(const dx of [-.405*w,.405*w]){
    rod(p,[x+dx,y+h/2,z],[x+dx,ceiling,z],.018,M.black)
    box(p,.135,.06,.12,x+dx,ceiling-.01,z,M.iron,.006)
  }
}
export function art(kind) {
  return paint(600,910,(c,w,h)=>{
    const palette=['#af4831','#183447','#eedac2']
    rect(c,0,0,w,h,palette[kind])
    if(kind===0) {
      txt(c,'New York',35,91,106,ivory)
      txt(c,'After Dark',35,202,106,ivory)
      disc(c,360,474,158,'#f6ce87')
      for(let i=-1;i<17;i++){
        const x=i*47,y=419+rand()*225
        rect(c,x,y,45,800,'#19272c')
        for(let j=0;j<10;j++)if(rand()>.35)rect(c,x+7+14*(j%2),y+16+j*24,8,11,'#e7bb82')
      }
      for(const [x,y,d] of [[270,425,120],[290,359,79],[303,335,52],[315,284,28],[327,251,4]])rect(c,x,y,d,480,ink)
      rect(c,0,795,600,115,ink);txt(c,'THE CITY SERIES   /   01',30,860,30)
    }else if(kind===1){
      disc(c,290,374,260,'#bdcbd1')
      rect(c,0,354,600,560,'#204864')
      for(let i=0;i<14;i++)rect(c,0,358+i*19,600,5+i*.55,'#91afb3')
      txt(c,'Atlantic',28,725,133,ivory); txt(c,'COASTAL EXHIBITION',30,839,40)
    }else{
      txt(c,'The Met',33,96,136,'#432523')
      txt(c,'MODERN FORMS',41,188,36,'#432523')
      for(let i=0;i<6;i++){
        c.save();c.translate(138+i*63,464+i*52);c.rotate(-.6)
        rect(c,-118,-118,236,236,i%2?'#c54c31':'#273842');c.restore()
      }
    }
    for(let i=0;i<18000;i++)rect(c,rand()*w,rand()*h,2,2,rand()>.5?'#00000013':'#fefeee13')
  })
}

