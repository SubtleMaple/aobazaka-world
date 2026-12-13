import * as T from 'three'
import {group,mesh,box,cyl,rod,cable,paint,panel,metal,lamp,surface,random,glow,M,freeze} from './kit.js'

const pi = Math.PI
const font = '"Yu Gothic","MS Gothic","Meiryo","Noto Sans CJK JP","Microsoft Yahei",sans-serif'
const aluminium = metal('#a3ada6',.52,.46)
const sash = metal('#555f58',.58,.49)
const oxide = metal('#625347',.71,.21)
const red = metal('#b52b20',.42,.085)
const cream = metal('#ddd5bd',.5,.09)
const porcelain = metal('#d3d9d0',.33,.045)
const cedar = surface('焼杉', '#73513a',.89,0,paint(256,512,c=>{
  const r=random(74)
  c.fillStyle='#ddd6ca'
  c.fillRect(0,0,256,512)
  for (let i=0;i<2400;i++) {
    c.fillStyle=r()>.42?'rgba(19,13,9,.132)':'rgba(255,249,221,.27)'
    c.fillRect(r()*256,r()*612-100,r()*1.2,12+r()*250)
  }
}),[.46,1.35],.00045)

// Ribbed galvanized sheets with slightly discoloured seams and water runs.
function roof(p) {
  const skin = paint(1536,512,(c,w,h)=>{
    const r = random(912)
    c.fillStyle='#828b89'
    c.fillRect(0,0,w,h)
    for(let i=0;i<7500;i++) {
      c.fillStyle=r()<.45?'rgba(232,238,221,.045)':'rgba(10,13,14,.055)'
      c.fillRect(r()*w,r()*(h+270)-270,.25+r()*4,10+r()*310)
    }
    for(let i=0;i<6;i++) {
      const x=w*i/6
      c.fillStyle=i%3===1?'rgba(239,240,237,.086)':'rgba(44,34,23,.038)'
      c.fillRect(x,0,w/6,h)
      c.fillStyle='#484039'
      c.fillRect(x,0,2,h)
      for(let j=0;j<14;j++){
        c.fillStyle='rgba(110,59,28,.25)'
        c.fillRect(x+r()*7-2,r()*h,2+r()*5,3+r()*75)
      }
    }
    for(let i=0;i<110000;i++){
      c.fillStyle=r()>.5?'rgba(255,255,243,.09)':'rgba(13,8,2,.094)'
      c.fillRect(r()*w,r()*h,1,1)
    }
  })
  const material = new T.MeshStandardMaterial({
    map:skin,metalness:.36,roughness:.65,bumpMap:skin,bumpScale:.00048,side:T.DoubleSide
  })
  const waves=60, n=waves*8
  const sheet=new T.PlaneGeometry(5.05,1.8,n,1)
  const pos=sheet.attributes.position
  const height=z=>2.908-.199*z
  for(let i=0;i<pos.count;i++){
    const z=.9-pos.getY(i)
    pos.setXYZ(i,pos.getX(i),height(z)+.014*Math.cos(i%(n+1)*pi/4),z)
  }
  sheet.computeVertexNormals()
  mesh(p,sheet,0,0,0,material)
  for(let j=0;j<4;j++) {
    const z=[.11,.62,1.17,1.68][j]
    box(p,4.94,.057,.054,0,height(z)-.042,z,sash)
    for(let i=1;i<waves;i+=4)
      cyl(p,.012,.019,-2.525+5.05*i/waves,height(z)+.017,z,oxide,7)
  }
  for(const x of [-2.42,-1.57,-.65,.21,1.15,2.42]) {
    box(p,.056,.082,1.79,x,height(.88)-.108,.88,sash).rotation.x=Math.atan(.199)
  }
  for (const s of [-1,1]) {
    box(p,.034,.09,1.83,s*2.514,height(.895)-.026,.895,aluminium).rotation.x=Math.atan(.199)
  }
  box(p,5.05,.137,.045,0,2.9,.023,sash)
  box(p,4.98,.107,.063,0,2.386,1.645,sash)
  // Narrow rain trough with rolled edges, hangers, return and downpipe.
  box(p,5.048,.069,.086,0,2.492,1.764,oxide,.013)
  box(p,5.048,.022,.023,0,2.526,1.803,aluminium)
  for(let i=-4;i<=4;i++) {
    box(p,.019,.082,.006,i*.594,2.49,1.809,sash)
    box(p,.019,.017,.187,i*.594,2.446,1.716,sash)
  }
  cable(p,[[2.36,2.49,1.764],[2.36,2.406,1.764],[2.36,2.35,1.57],[2.36,2.22,1.57]],.034,oxide)
  cyl(p,.034,2.14,2.36,1.15,1.57,oxide)
  for (const y of [.15,.48,1.28,2.14]) cyl(p,.04,.04,2.36,y,1.57,sash)
}

function paperGlass(seed) {
  return paint(384,512,(c,w,h)=>{
    const r = random(seed)
    const g=c.createRadialGradient(w*.56,h*.33,10,w*.5,h*.38,370)
    g.addColorStop(0,'#ffd385')
    g.addColorStop(.55,'#e19f59')
    g.addColorStop(1,'#78472d')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    for(let i=0;i<9;i++){
      c.fillStyle='rgba(34,21,19,.08)'
      const x=w*r(), v=.35*h*r()
      c.filter='blur(12px)'
      c.fillRect(x,h-v,15+r()*60,v+24)
    }
    c.filter='none'
    for(let i=0;i<24000;i++){
      c.fillStyle=r()>.5?'rgba(52,29,15,.08)':'rgba(255,239,206,.12)'
      c.fillRect(w*r(),h*r(),1,2)
    }
    for(let i=0;i<26;i++){
      c.fillStyle='rgba(59,33,17,.04)'
      c.fillRect(w*r(),0,1+r()*19,h)
    }
  })
}

// The local +Z axis points out of the recess towards the road.
function porch(p) {
  box(p,4.88,.136,1.58,0,.068,.8,M.floor,.015)
  box(p,2.21,.067,.34,-.659,.0335,1.747,M.floor,.01)
  for(const x of [-1.694,-1.004,-.314,.376])
    box(p,.009,.002,.302,x,.0678,1.747,sash)
  box(p,4.73,.16,.312,0,.19,.176,oxide,.007)
  for(const z of [.238,.273,.305])
    box(p,2.31,.01,.008,-.649,.274,z,aluminium)
  box(p,1.18,.013,.53,-.69,.143,.662,'#635848')
  for(let i=0;i<15;i++)
    box(p,1.14,.007,.012,-.69,.151,.432+i*.032,'#504538')
  const facadeStart=p.children.length
  // The old display had a single black card behind the facade.
  // Keep the two sidelights opaque and open the two sliding leaves.
  box(p,.728,2.21,.061,-2.051,1.302,.049,'#251e1b')
  box(p,2.014,2.21,.061,1.408,1.302,.049,'#251e1b')
  for(const x of [-2.38,-1.73,.45,2.38])
    box(p,.102,2.623,.162,x,1.45,.114,cedar)
  for(const y of [.25,2.245,2.653]) box(p,4.8,.116,.14,0,y,.126,cedar)
  const window = paperGlass(65)
  for(const s of [-1,1]){
    const x = -.64+s*.515, z=.132+s*.02,start=p.children.length
    panel(p,1.015,1.45,x,1.416,z,window,0,0,s===1?.2:.46)
    for(let j=0;j<2;j++) box(p,.046,1.91,.039,x+(j-.5)*.992,1.245,z+.019,cedar)
    for(let j=1;j<8;j++) box(p,.014,1.461,.02,x+(j-4)*.122,1.418,z+.012,cedar)
    for(let j=0;j<5;j++) box(p,.962,.021,.027,x,.69+j*.363,z+.016,cedar)
    for(let i=0;i<9;i++) box(p,.101,.331,.036,x+(i-4)*.106,.491,z,cedar)
    for(const y of [.305,.672,2.15]) box(p,1.033,.062,.05,x,y,z+.015,cedar)
    const grip=x-s*.447
    rod(p,[grip,1.03,z+.091],[grip,1.29,z+.091],.011,M.bronze)
    for (const y of [1.03,1.29]) rod(p,[grip,y,z+.037],[grip,y,z+.09],.012,M.bronze)
    box(p,1.008,1.459,.019,x,1.419,z-.012,'#d4ae79')
    for(let j=-4;j<=4;j++)box(p,j%4?.018:.041,1.491,.013,x+j*.122,1.409,z-.029,cedar)
    for(let j=0;j<5;j++)box(p,1.023,.026,.017,x,.689+j*.363,z-.032,cedar)
    for(const h of [1.011,1.29])rod(p,[grip,h,z-.032],[grip,h,z-.069],.011,M.bronze)
    rod(p,[grip,1.011,z-.069],[grip,1.29,z-.069],.013,M.bronze)
    const members=p.children.slice(start)
    const leaf=group(p,x,0,z)
    leaf.name='山里引戸 '+s
    for(const part of members){
      part.position.x-=x;part.position.z-=z;leaf.add(part)
    }
  }
  // Sidelights, fixed window, timber apron and offset transom slats.
  for(const [x,w] of [[-2.053,.54],[1.42,1.825]]){
    panel(p,w,1.29,x,1.54,.109,window,0,0,x<0?.09:.032)
    const n=x<0?5:14
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      box(p,.021,1.285,.046,u,1.54,.14,cedar)
      box(p,w/n-.009,.672,.043,u,.568,.138,cedar)
    }
    for(const y of [.93,1.52,2.14]) box(p,w,.053,.055,x,y,.166,cedar)
  }
  box(p,4.66,.27,.021,0,2.442,.074,'#3b3530')
  for (let i=0;i<35;i++) box(p,.025,.29,.083,-2.31+i*.136,2.442,.137,cedar)
  // Keep the sliding tracks proud of the house timber skirt.
  for (const part of p.children.slice(facadeStart)) part.position.z+=.086
  const post=metal('#756d59',.62,.38)
  for (const x of [-2.36,.861,2.36]) {
    box(p,.14,.17,.16,x,.085,1.635,M.concrete,.008)
    box(p,.062,2.2,.065,x,1.252,1.635,post,.004)
    box(p,.112,.06,.113,x,.198,1.635,sash)
    box(p,.073,.102,.078,x,2.272,1.635,sash)
    rod(p,[x,2.048,1.64],[x,2.459,1.088],.019,sash)
    if(x!==.861) rod(p,[x,2.016,1.64],[x-Math.sign(x)*.395,2.343,1.64],.018,sash)
  }
  const glass = new T.MeshStandardMaterial({
    color:'#89afa1', roughness:.345, metalness:0, side:T.DoubleSide, transparent:true,
    opacity:.32, depthWrite:false, emissive:'#375348', emissiveIntensity:.078
  })
  glass.forceSinglePass = true
  function screen(q,w,n) {
    box(q,w,.438,.034,0,.375,0,'#55635c')
    for(let i=1;i<n*7;i++) box(q,.013,.433,.007,(i/n/7-.5)*w,.375,.02,sash)
    for(const y of [.166,.597,1.491,2.263]) box(q,w,.038,.04,0,y,0,aluminium)
    for(let i=0;i<=n;i++) box(q,.03,2.093,.048,w*(i/n-.5),1.211,0,sash)
    mesh(q,new T.PlaneGeometry(w,1.636),0,1.431,0,glass)
    for(let i=0;i<n;i++) box(q,.09,.018,.009,w*((i+.5)/n-.5),1.53,.005,cream)
  }
  screen(group(p,1.61,0,1.633),1.495,3)
  const side=group(p,2.36,0,.886)
  side.rotation.y=pi/2
  screen(side,1.49,3)
  const windbreak=group(p,-2.36,0,.54)
  windbreak.rotation.y=-pi/2
  screen(windbreak,.8,2)
  // Light box with a slightly recessed tubular diffuser.
  box(p,1.263,.07,.174,-.885,2.408,1.5,aluminium,.009)
  box(p,1.253,.018,.165,-.885,2.366,1.5,cream)
  for(const x of [-1.48,-.29]) box(p,.045,.097,.07,x,2.336,1.5,porcelain,.007)
  rod(p,[-1.472,2.33,1.5],[-.298,2.33,1.5],.021,lamp('#ffe0a9',3.15))
  for(const x of [-1.27,-.885,-.5]) glow(p,x,2.316,1.535,.89,'#ffe2ae',.173)
  cable(p,[[-.29,2.393,1.48],[-.16,2.422,1.392],[-.18,2.466,.79],[-.18,2.547,.13]],.01,M.rubber)
  for(let i=0;i<4;i++) box(p,1.19,.043,.085,1.484,.512,.552+i*.093,cedar,.005)
  for(const x of [1.031,1.944]){
    box(p,.066,.058,.394,x,.464,.688,sash)
    for(const z of [.557,.81]) box(p,.049,.316,.049,x,.286,z,sash)
  }
  roof(p)
}

// Each vertical strip is a different printed wrapper. Cylindrical UVs wrap
// around the sides; the paper bands stay readable from a shallow angle.
function drinks() {
  const varieties=[
    ['#934029','珈琲','#f2ce80'],['#2d353c','BLACK','#e5debe'],['#e0c36b','ラテ','#4b2b1f'],
    ['#d3d9c5','緑茶','#426230'],['#899d54','お茶','#fff5d1'],['#aa6230','紅茶','#fff6db'],
    ['#447a96','天然水','#e5f5f0'],['#e5e2d6','SODA','#23618c'],['#b23228','コーラ','#fff1da'],
    ['#e9a035','みかん','#fefcec'],['#5b6945','抹茶','#fff2d3'],['#5c5a89','ぶどう','#f7e9df']
  ]
  const texture=paint(256,varieties.length*128,(c,w)=>{
    varieties.forEach(([fill,name,ink],i)=>{
      const y=128*i
      c.fillStyle=fill
      c.fillRect(0,y,w,128)
      c.fillStyle=ink
      c.fillRect(0,y+12,w,4)
      c.fillRect(0,y+110,w,5)
      c.textAlign='center'
      c.font='900 28px '+font
      c.fillText(name,128,y+68,72)
      c.font='bold 10px sans-serif'
      c.fillText(i<3?'COFFEE':'山  里',128,y+35,52)
      c.fillRect(109,y+84,38,1)
      c.fillRect(121,y+88,13,2)
      c.fillRect(24,y+38,45,56)
      c.fillStyle=fill
      for(let j=0;j<6;j++) c.fillRect(28,y+42+8*j,34-j,3)
    })
  })
  const mat = new T.MeshStandardMaterial({map:texture,emissiveMap:texture,
    color:0x696969,emissive:0xffffff,emissiveIntensity:.57,roughness:.59})
  return function bottle(p,x,y,idx) {
    const tall = idx>2 && idx!==7 && idx!==8
    const h=tall?.147:.128
    const geom=new T.CylinderGeometry(.034,.034,h,12,1,true,-pi)
    const uv=geom.attributes.uv
    for(let i=0;i<uv.count;i++) uv.setY(i,1-(idx+.98-.96*uv.getY(i))/varieties.length)
    mesh(p,geom,x,y+h/2,.324,mat)
    cyl(p,.034,.007,x,y+.003,.324,cream,10)
    if(tall) {
      mesh(p,new T.CylinderGeometry(.016,.034,.024,12),x,y+h+.012,.324,porcelain)
      cyl(p,.017,.017,x,y+h+.032,.324,idx===4?red:cream,10)
    } else cyl(p,.032,.006,x,y+h+.003,.324,aluminium,10)
  }
}

function brandPanel(wide) {
  return paint(wide?512:320,wide?164:768,(c,w,h)=>{
    c.fillStyle='#b62319'
    c.fillRect(0,0,w,h)
    c.save()
    if(!wide){
      c.translate(w/2,h*.42)
      c.rotate(-pi/2)
      c.scale(.98,1.32)
    } else c.translate(w/2,h*.48)
    c.fillStyle='#f5e9cd'
    c.font='italic 900 76px '+font
    c.textAlign='center'
    c.fillText('山 の 泉',0,13,445)
    c.font='700 21px Georgia,serif'
    c.fillText('Y A M A N O I Z U M I',0,46)
    c.restore()
    if(!wide) {
      c.strokeStyle='#f3e4cb'
      c.lineWidth=9
      c.beginPath()
      c.moveTo(-9,605)
      c.lineTo(52,544)
      c.lineTo(89,581)
      c.lineTo(177,483)
      c.lineTo(260,573)
      c.lineTo(288,541)
      c.lineTo(326,579)
      c.stroke()
      for(let i=0;i<5;i++) {
        c.beginPath()
        c.moveTo(0,620+i*17)
        c.bezierCurveTo(100,664+i*17,223,566+i*17,320,604+i*17)
        c.stroke()
      }
    }
  })
}

function machine(p) {
  for(const x of [-.432,.432]){
    box(p,.121,.063,.749,x,.0315,0,M.concrete,.008)
    for(const z of [-.215,.216]) cyl(p,.032,.049,x,.084,z,M.rubber)
  }
  box(p,1.062,1.778,.608,0,.999,-.053,red,.017)
  box(p,1.05,.033,.617,0,1.897,-.052,red,.009)
  box(p,1.024,1.754,.021,0,.999,.253,M.rubber)
  box(p,1.059,.736,.122,0,.475,.319,red,.016)
  box(p,1.064,1.05,.016,0,1.368,.266,red,.007)
  for(const s of [-1,1]) {
    panel(p,.588,1.41,s*.532,1.06,-.053,brandPanel(false),s*pi/2,0,.028)
    for(let i=0;i<6;i++) box(p,.006,.008,.376,s*.533,.198+i*.021,-.049,M.black)
    for(const y of [.186,1.78]) box(p,.036,.098,.08,s*.515,y,.26,oxide,.005)
  }
  // Products stand on shelves in front of the lightbox.
  box(p,1.067,.081,.139,0,1.879,.317,red,.018)
  box(p,1.012,1.009,.012,0,1.35,.28,cream,.004)
  box(p,.955,.923,.01,0,1.364,.29,lamp('#edfbff',1.26))
  for(const x of [-.495,.495]) {
    box(p,.07,1.014,.107,x,1.347,.329,red,.012)
    box(p,.019,.957,.075,x*.927,1.366,.348,cream)
  }
  const fascia = paint(1536,106,(c,w,h)=>{
    c.fillStyle='#d6dad8'
    c.fillRect(0,0,w,h)
    c.fillStyle='#235e84'
    c.fillRect(0,1,w,29)
    c.textAlign='center'
    for(let i=0;i<10;i++){
      const x=w*(i+.5)/10
      c.fillStyle='#f7feff'
      c.font='bold 22px '+font
      c.fillText('つめた〜い',x,23,125)
      c.fillStyle='#272f2f'
      c.font='900 32px '+font
      c.fillText(i<3?'100 円':'120 円',x,62)
    }
  })
  const drink = drinks()
  const rows=[[0,0,1,2,2,5,3,4,10,10],[6,6,7,7,8,8,9,9,11,11],[4,4,3,3,2,1,5,6,6,7]]
  for(let i=0;i<3;i++) {
    const y=.937+i*.3
    box(p,.917,.019,.102,0,y+.026,.328,aluminium,.003)
    box(p,.914,.068,.023,0,y,.37,cream,.004)
    panel(p,.909,.065,0,y,.382,fascia,0,0,.46)
    for(let j=0;j<10;j++){
      const x=(j-4.5)*.091
      drink(p,x,y+.036,rows[i][j])
      box(p,.053,.019,.012,x,y-.019,.388,M.iron,.005)
      box(p,.042,.011,.008,x,y-.018,.395,lamp('#b5eaff',1.83))
      box(p,.008,.004,.005,x,y-.017,.399,lamp('#74e290',1.04))
    }
  }
  box(p,.928,.038,.096,0,1.814,.333,porcelain)
  box(p,.912,.027,.012,0,1.794,.377,lamp('#f6fbff',2.14))
  box(p,1.043,.056,.122,0,.865,.322,porcelain,.009)
  const glass=new T.MeshStandardMaterial({transparent:true,opacity:.064,depthWrite:false,color:'#b9cdd1',
    roughness:.18,metalness:.1})
  for(let i=0;i<3;i++) mesh(p,new T.PlaneGeometry(.91,.226),0,1.085+i*.3,.374,glass)
  glow(p,0,1.379,.45,1.736,'#daedff',.067)
  // Change lever, coin entry, price display and banknote reader.
  box(p,.402,.326,.033,.278,.681,.389,'#722820',.011)
  box(p,.366,.298,.03,.276,.684,.413,aluminium,.01)
  box(p,.178,.074,.012,.186,.777,.431,M.rubber,.005)
  const meter=paint(320,80,c=>{
    c.fillStyle='#14211d'
    c.fillRect(0,0,320,80)
    c.textAlign='left'
    c.fillStyle='#b0d0a0'
    c.font='bold 24px '+font
    c.fillText('販売中',8,42)
    c.fillStyle='#fc9245'
    c.font='bold 51px monospace'
    c.fillText('0 円',176,57)
  })
  panel(p,.165,.052,.186,.776,.438,meter,0,0,1.62)
  box(p,.167,.123,.025,.185,.638,.437,sash,.004)
  box(p,.146,.022,.024,.185,.63,.456,M.rubber,.003)
  box(p,.103,.006,.006,.185,.666,.454,lamp('#6cec9d',.96))
  for(const [y,r,a] of [[.745,.061,aluminium],[.608,.038,M.iron]]) {
    cyl(p,r+.006,.027,.362,y,.439,M.rubber,18).rotation.x=pi/2
    cyl(p,r,.009,.362,y,.454,a,18).rotation.x=pi/2
  }
  box(p,.009,.079,.007,.362,.745,.461,M.rubber)
  box(p,.076,.027,.023,.343,.615,.476,M.bronze,.005).rotation.z=-.2
  panel(p,.534,.185,-.207,.676,.382,brandPanel(true),0,0,.077)
  box(p,.878,.235,.053,0,.377,.392,cream,.017)
  box(p,.817,.165,.021,0,.377,.419,M.rubber,.019)
  box(p,.786,.111,.026,0,.392,.431,'#30413c',.014).rotation.x=-.112
  box(p,.686,.013,.019,0,.407,.446,sash,.003)
  box(p,.745,.017,.051,0,.292,.426,M.black)
  for(let j=0;j<6;j++)box(p,.664,.006,.006,0,.149+j*.014,.383,M.black)
  for(const s of [-1,1]) {
    box(p,.062,.083,.01,s*.44,.191,.384,cream)
    for(const y of [.324,.732,.835,1.266,1.81]) cyl(p,.007,.009,s*.501,y,.383,aluminium,7).rotation.x=pi/2
  }
  cable(p,[[-.37,.123,-.22],[-.386,.018,-.331],[-.4,.02,-.485],[-.32,.37,-.55]],.012,M.rubber)
}

function garden(root) {
  const r=random(310)
  const pots=[metal('#98543b',.9,0),metal('#879393',.68,.05)]
  const greens=['#617343','#446343','#78804c','#405636'].map(color=>
    new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.9,flatShading:true}))
  function pot(x,z,scale,index) {
    const g=group(root,x,.16,z)
    g.scale.setScalar(scale)
    mesh(g,new T.CylinderGeometry(.169,.112,.246,16),0,.133,0,pots[index])
    cyl(g,.109,.02,0,.01,0,pots[index])
    cyl(g,.179,.046,0,.244,0,pots[index])
    cyl(g,.151,.009,0,.269,0,'#33291f')
    for(let i=0;i<30;i++) {
      const theta=i*2.4, radius=.055+.268*r(), h=.19+r()*.4, w=.018+r()*.027
      const leaf=new T.BufferGeometry()
      leaf.setAttribute('position',new T.Float32BufferAttribute([
        0,0,0, -w,h*.85,radius*.45, 0,h*.743,radius*.46, w,h*.85,radius*.45, 0,h,radius
      ],3))
      leaf.setIndex([0,1,2,2,1,4,4,3,2,2,3,0])
      leaf.computeVertexNormals()
      const obj=mesh(g,leaf,.075*Math.cos(theta),.268,.075*Math.sin(theta),greens[i%4])
      obj.rotation.y=pi*.5-theta
      if(i%7===0 && index===0) {
        const x=Math.cos(theta)*.132,z=Math.sin(theta)*.132,y=.72+r()*.15
        rod(g,[x*.4,.268,z*.4],[x,y,z],.004,greens[1],5)
        mesh(g,new T.IcosahedronGeometry(.038,0),x,y,z,'#ad6051')
      }
    }
  }
  pot(.091,.447,.853,0)
  pot(.27,.573,.486,1)
  pot(-.283,2.092,1,1)
  pot(-.03,2.359,.727,0)
  pot(.736,-4.187,1.064,1)
  pot(.812,-3.768,.732,0)
}

export function makeEntrance(root) {
  const cluster=group(root)
  cluster.name='軒下 · 波板と自動販売機'
  const recess=group(cluster,-1.15,.16,-2.175)
  recess.rotation.y=pi/2
  porch(recess)
  const vending=group(cluster,-.54,.16,1.27)
  vending.rotation.y=1.34
  machine(vending)
  garden(cluster)
  for(const s of [-1,1])root.attach(cluster.getObjectByName('山里引戸 '+s))
  const stats=freeze(cluster)
  cluster.userData=stats
  return cluster
}


