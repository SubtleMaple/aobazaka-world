import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { group, box, solid, rod, cord, cyl, shade, panel, paint, random } from './kit.js'
import { pot } from './plants.js'

// Coordinates throughout this module are measured from the finished upstairs floor.
const walnut='#775043', cedar='#ad7650', maple='#cf9f68', gold='#d8a04f'
const paper='#fff0d5', blue='#3d6376', ink='#473d47', celadon='#6e9d92'
const half=Math.PI/2, tau=2*Math.PI
const plain=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)
function pad(p,w,h,d,x,y,z,c) {
  return solid(p,new RoundedBoxGeometry(w,h,d,2,Math.min(.075,h*.47)),x,y,z,c,false)
}
function ellipsoid(p,x,y,z,w,h,d,c) {
  const m=solid(p,new T.SphereGeometry(1,14,9),x,y,z,c,false)
  m.scale.set(w,h,d)
  return m
}

function floor(p) {
  // Leave the rectangular stair well entirely unobstructed. The small strip
  // along its back edge is the bit of floor under the wall skirting.
  function boards(x0,x1,z0,z1,n) {
    for(let i=0;i<n;i++) {
      const depth=(z1-z0)/n, z=z0+(i+.5)*depth
      const col=['#d8ac7a','#d7a574','#d09b69','#d5a877'][i%4]
      plain(p,x1-x0,.037,depth-.002,(x0+x1)/2,-.0185,z,col)
      if(depth>.03) {
        plain(p,x1-x0,.004,.006,(x0+x1)/2,.0004,z-depth/2+.003,'#a97856')
        if(x1-x0>1.4) plain(p,.009,.004,depth,x0+(x1-x0)*[.31,.72,.51,.86][i%4],.0004,z,'#ab805a')
      }
    }
  }
  boards(-3.97,-3.03,-1.93,-.81,5)
  boards(-3.03,-.35,-1.93,-1.91,1)
  boards(-.35,.59,-1.93,-.81,5)
  boards(-3.97,.59,-.81,1.93,13)
  plain(p,3.38,.037,.52,2.28,-.0185,-1.67,cedar)
  // A traditional staggered eight-mat arrangement. The weave follows each mat.
  const weave=paint(384,192,(c,w,h)=>{
    c.fillStyle='#d3c995'
    c.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=4){
      c.fillStyle=x%8?'#b9b47e':'#ead9a3'
      c.fillRect(x,0,1,h)
    }
    for(const y of [0,h-8]){
      c.fillStyle='#496559'
      c.fillRect(0,y,w,8)
      c.fillStyle='#b9b28a'
      for(let i=0;i<64;i++) c.fillRect(6*i,y+3,2,2)
    }
  })
  const dx=3.38/4,dz=3.34/4
  for(const [i,j,turn] of [[1,.5,0],[2.5,1,1],[3.5,1,1],[.5,2,1],[1.5,2,1],[3,2.5,0],[1,3.5,0],[3,3.5,0]]) {
    const x=.59+dx*i,z=-1.41+dz*j
    const w=(turn?1:2)*dx,d=(turn?2:1)*dz
    plain(p,w-.003,.034,d-.003,x,-.02,z,'#af9c72')
    panel(p,turn?d:w,turn?w:d,x,0,z,weave,turn*half,-half)
  }
  box(p,.065,.023,3.86,.59,.01,0,walnut)
}

function scrollImage() {
  return paint(308,564,(c,w,h)=>{
    c.fillStyle='#f3e2bd'
    c.fillRect(0,0,w,h)
    c.fillStyle='#dc6647'
    c.beginPath()
    c.arc(212,161,59,0,tau)
    c.fill()
    const hills=[
      ['#aab3a2',[[0,271],[38,239],[80,271],[164,174],[247,264],[308,205]]],
      ['#749097',[[0,344],[32,310],[128,254],[186,315],[290,266],[308,277]]],
      ['#406879',[[0,314],[48,329],[117,397],[182,354],[232,368],[308,315]]],
      ['#2d5558',[[0,434],[108,408],[163,441],[237,393],[308,411]]]
    ]
    for(const [color,pts] of hills){
      c.fillStyle=color
      c.beginPath(); c.moveTo(0,h)
      for(const [x,y] of pts)c.lineTo(x,y)
      c.lineTo(w,h);c.fill()
    }
    c.fillStyle='#fff0d0'
    for(const [x,y,len] of [[0,130,113],[67,121,76],[173,282,139],[260,276,48],[0,367,93]]) c.fillRect(x,y,len,6)
    c.strokeStyle='#4f5a5a'; c.lineWidth=3
    for(const [x,y] of [[80,79],[41,93],[106,109]]) {
      c.beginPath(); c.moveTo(x-11,y-6)
      c.lineTo(x,y); c.lineTo(x+14,y-7); c.stroke()
    }
    c.fillStyle='#a8362c';c.fillRect(24,31,22,28)
    c.strokeStyle=paper;c.strokeRect(30,37,10,16)
  })
}

function bookRow(p,x,y,z,n,seed) {
  const rng=random(seed)
  const palette=['#537778','#c65f45','#efe0b1','#809479','#7289a0','#b68964','#b6b3a3','#a34c48','#deb354']
  for(let i=0;i<n;i++) {
    const h=.184+.111*rng(),w=.033+.04*rng(),d=.172+.054*rng()
    const col=palette[Math.floor(rng()*palette.length)]
    plain(p,w,h,d,x+w/2,y+h/2,z,col)
    plain(p,w*.76,.004,d*.93,x+w/2,y+h,z,paper)
    for(const row of [.033,h-.039]) plain(p,w*.84,.009,.005,x+w/2,y+row,z+d/2, i%3?paper:walnut)
    x+=w+.004
  }
}
function books(p,x,y,z) {
  for(const [i,col] of [blue,'#c66952','#b98557'].entries()) {
    const b=group(p,x,y+i*.046,z)
    b.rotation.y=-.15+i*.11
    plain(b,.252,.044,.176,0,.022,0,col)
    plain(b,.251,.031,.176,0,.022,.004,paper)
    plain(b,.093,.004,.046,0,.045,0,'#efd7a3')
  }
}

function alcove(p) {
  const k=group(p,1.21,0,-1.663)
  box(k,1.20,.1205,.50,0,.06025,0,walnut)
  box(k,1.20,.029,.512,0,.135,0,maple)
  plain(k,1.13,2.12,.038,0,1.176,-.222,'#e8c996')
  for(const s of [-1,1]) {
    box(k,.071,2.338,.073,s*.575,1.169,.202,walnut)
    plain(k,.043,2.16,.397,s*.576,1.22,-.03,'#ca9868')
    plain(k,.042,2.34,.054,s*.58,1.16,-.212,cedar)
  }
  box(k,1.213,.187,.502,0,2.26,0,cedar)
  plain(k,1.22,.063,.529,0,2.37,0,walnut)
  box(k,.673,1.379,.033,.035,1.288,-.176,'#758f71')
  panel(k,.543,.97,.035,1.30,-.155,scrollImage())
  for(const y of [.595,1.981]) rod(k,[-.366,y,-.157],[.435,y,-.157],.024,walnut)
  pot(k,-.24,.15,.003,.584,'rose',4002)
  box(k,.355,.047,.245,.245,.174,.032,'#572f38')
  ellipsoid(k,.244,.274,.032,.127,.1,.099,'#528790')
  cyl(k,.062,.099,.244,.374,.032,'#4c7479')
  cyl(k,.071,.018,.244,.429,.032,'#ceaf70')

  // Low tansu under the rear window.
  const d=group(p,2.873,0,-1.677)
  box(d,2.015,.65,.442,0,.365,0,walnut)
  box(d,2.072,.062,.487,0,.699,0,maple)
  for(const x of [-.932,.932]) plain(d,.092,.072,.34,x,.036,0,ink)
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
    const x=(i-1)*.649,y=.161+j*.204
    box(d,.632,.192,.052,x,y,.223,['#bf8657','#bd7f59','#c78c5e'][(i+j)%3])
    plain(d,.137,.058,.019,x,y+.004,.254,'#635055')
    rod(d,[x-.051,y,.278],[x+.051,y,.278],.012,gold)
    for(const s of [-1,1]) rod(d,[x+.051*s,y,.248],[x+.051*s,y,.28],.01,ink)
  }
  bookRow(d,-.81,.731,-.03,7,521)
  books(d,-.135,.731,.011)
  for(const x of [.19,.475]) {
    box(d,.21,.244,.051,x,.856,-.06,walnut)
    plain(d,.163,.193,.016,x,.856,-.028,'#c3d2bf')
    rod(d,[x+.025,.902,-.023],[x+.025,.902,-.008],.043,'#da7961',16)
  }
  pot(d,.796,.731,.002,.47,'fern',37)
}

function shoji(p) {
  const screen=group(p,.59,0,-.81)
  for(const t of [-1,1]) {
    box(screen,.088,2.18,.075,0,1.09,t*.574,walnut)
    plain(screen,.053,.062,1.157,0,1.097+t*1.042,0,cedar)
  }
  plain(screen,.025,2.01,1.105,0,1.092,0,'#fbeac3')
  for(let i=0;i<4;i++) plain(screen,.049,2.027,.018,0,1.091,(i-1.5)*.223,cedar)
  for(let i=0;i<7;i++) plain(screen,.054,.024,1.117,0,.32+.267*i,0,cedar)
  box(screen,.061,.268,1.101,0,.198,0,cedar)
  box(screen,.094,.083,1.232,0,2.187,0,walnut)
}

function bed(p) {
  const b=group(p,2.939,0,-.054)
  shade(b,1.928,2.967,0,.005,0,.32)
  pad(b,1.451,.118,2.219,0,.063,0,'#e4d8b6')
  pad(b,1.451,.089,2.206,0,.148,0,paper)
  const seas=paint(512,512,(c,w,h)=>{
    c.fillStyle='#357982'
    c.fillRect(0,0,w,h)
    for(let j=0;j<17;j++) for(let i=-1;i<9;i++){
      const x=(i+(j%2)*.5)*64,y=32+j*32
      c.strokeStyle='#8ebeb2'; c.lineWidth=2.2
      for(const r of [29,22,15,8]) {
        c.beginPath();c.arc(x,y,r,Math.PI,tau);c.stroke()
      }
    }
    for(const x of [19,w-32]){
      c.fillStyle='#e4c89a'
      c.fillRect(x,0,12,h)
    }
  })
  pad(b,1.476,.176,1.594,0,.25,.309,'#477e83')
  panel(b,1.342,1.448,0,.341,.308,seas,0,-half)
  pad(b,1.478,.127,.298,0,.328,-.484,'#a8c9bc')
  for(const z of [-.542,-.494]) plain(b,1.314,.006,.013,0,.393,z,'#f3e4c3')
  for(const x of [-.329,.329]){
    const rp=group(b,x,.272,-.837)
    rp.rotation.y=x*.167
    pad(rp,.575,.148,.343,0,0,0,'#f8e7ce')
    for(const t of [-.178,-.145]) plain(rp,.018,.004,.194,t,.075,0,'#ca8463')
  }
  pad(b,.676,.081,.318,.108,.387,.751,'#a64749').rotation.y=.04
  pad(b,.676,.079,.302,.107,.458,.766,'#d67559').rotation.y=.04
  for(const t of [-.066,.264]) plain(b,.025,.006,.212,t,.499,.768,'#e5bf8d')
}

function tea(p) {
  const t=group(p,1.392,0,.232)
  shade(t,1.542,1.467,0,.006,0,.293)
  for(let i=0;i<4;i++){
    const a=tau*i/4+.785
    cyl(t,.038,.306,.31*Math.cos(a),.153,.31*Math.sin(a),walnut)
  }
  cyl(t,.473,.072,0,.32,0,walnut,32)
  cyl(t,.468,.028,0,.36,0,'#c48b58',32)
  cyl(t,.281,.025,.01,.388,0,'#703c36',28)
  ellipsoid(t,-.059,.473,-.048,.115,.076,.101,'#47777a')
  cyl(t,.073,.021,-.059,.545,-.048,'#86a49b',12,false)
  cyl(t,.025,.031,-.059,.568,-.048,walnut,12,false)
  rod(t,[-.125,.464,-.07],[-.217,.524,-.08],.028,celadon)
  cord(t,[[-.059,.527,.021],[-.059,.636,.018],[-.059,.67,-.049],[-.059,.635,-.127],[-.059,.52,-.133]],.013,ink)
  for(const [x,z] of [[.162,-.033],[.016,.161]]) {
    cyl(t,.062,.083,x,.445,z,paper,14)
    cyl(t,.064,.017,x,.474,z,celadon,14,false)
    cyl(t,.05,.005,x,.488,z,'#98a55f',14,false)
  }
  for(const s of [-1,1]) {
    const q=group(t,0,0,s*.871)
    q.rotation.y=.092*s
    shade(q,.927,.917,0,.006,0,.23)
    pad(q,.614,.11,.61,0,.057,0,s===1?'#ce6146':'#db9856')
    for(const x of [-.196,.196]) plain(q,.022,.008,.488,x,.112,0,'#f6cb86')
    cyl(q,.036,.012,0,.113,0,'#994e3e',10,false)
  }
  books(p,2.296,0,1.34)
}

// Layered shelves with open backs, a few lacquered boxes and spine end labels.
function library(parent) {
  // Keep an 80 cm passage from the landing between the bookcase and the shoji.
  const shelf=group(parent,-.851,0,-.484)
  shelf.scale.x=.8
  const width=1.422
  for(const s of [-1,1]) box(shelf,.059,1.749,.358,s*width/2,.875,0,walnut)
  for(let i=0;i<=5;i++) box(shelf,width+.032,.052,.364,0,i*.332+.062,0,cedar)
  plain(shelf,width,1.66,.025,0,.892,-.165,'#8e604f')
  for(let j=0;j<5;j++){
    const y=.089+j*.332
    bookRow(shelf,-.665,y,-.009,[11,14,11,7,16][j],856+j)
    if(j===0 || j===3) {
      for(let i=0;i<2;i++){
        box(shelf,.422,.113,.259,.424,y+.06+i*.126,-.012,j===0?'#7b978c':'#b06046')
        plain(shelf,.132,.036,.016,.424,y+.06+i*.126,.121,paper)
      }
    } else if(j===2) {
      pot(shelf,.358,y,-.007,.269,'succulent',89)
    } else {
      books(shelf,.426,y,.004)
    }
  }
  pot(shelf,.098,1.749,-.009,.492,'vine',55)
  // Mantel clock.
  const clk=group(shelf,-.416,1.748,0)
  clk.scale.x=1.25
  box(clk,.295,.061,.149,0,.031,0,walnut)
  rod(clk,[0,.175,-.073],[0,.175,.065],.164,cedar,24)
  rod(clk,[0,.175,.06],[0,.175,.081],.139,paper,24)
  for(let i=0;i<12;i++) {
    const a=tau*i/12
    plain(clk,.011,.028,.011,.114*Math.sin(a),.175+.114*Math.cos(a),.083,walnut).rotation.z=-a
  }
  for(const [x,y] of [[-.053,.208],[.054,.248]]) rod(clk,[0,.175,.092],[x,y,.092],.007,ink)

  const chest=group(parent,-3.666,0,.66)
  chest.rotation.y=half
  box(chest,1.668,.49,.435,0,.251,0,walnut)
  box(chest,1.702,.048,.457,0,.511,0,maple)
  for(let i=0;i<3;i++){
    box(chest,.512,.408,.047,(i-1)*.544,.244,.221,'#b98356')
    plain(chest,.093,.033,.028,(i-1)*.544,.385,.257,ink)
  }
  pot(chest,-.558,.537,0,.571,'monstera',121)
  books(chest,-.12,.537,.004)
  bookRow(chest,.178,.537,.017,8,730)
}

function studioRug(p) {
  const rug=paint(600,430,(ctx,w,h)=>{
    ctx.fillStyle='#b95644';ctx.fillRect(0,0,w,h)
    for(const [m,color,wt] of [[11,'#ead5a7',6],[23,'#753841',7],[56,'#f7d0a0',3],[65,'#79515a',6]]) {
      ctx.strokeStyle=color;ctx.lineWidth=wt;ctx.strokeRect(m,m,w-2*m,h-2*m)
    }
    function motif(x,y,size,c) {
      ctx.fillStyle=c
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4)
      ctx.fillRect(-size/2,-size/2,size,size);ctx.restore()
    }
    for(let i=0;i<16;i++) for(const y of [41,h-41]) motif(42+i*34.4,y,14,'#e4ae6d')
    for(let i=0;i<9;i++) for(const x of [41,w-41]) motif(x,76+i*34.4,14,'#e4ae6d')
    for(const [s,col] of [[188,'#edcb91'],[178,'#706466'],[156,'#538382'],[78,'#e9bd86']]) motif(w/2,h/2,s,col)
    for(const x of [129,w-129]) for(const y of [119,h-119]) motif(x,y,44,'#e1ba88')
  })
  const g=group(p,-2.052,0,.755)
  plain(g,2.414,.011,1.731,0,.007,0,'#be7558')
  panel(g,2.407,1.721,0,.016,0,rug,0,-half)
  for(let i=0;i<25;i++) for(const s of [-1,1]) plain(g,.074,.01,.023,s*1.238,.01,(i-12)*.066,'#ebcf9c')
}

function sketchbook(p) {
  const g=group(p,.057,.762,.065)
  g.rotation.y=.194
  box(g,.539,.031,.33,0,.016,0,'#4c696e')
  const page=paint(536,322,(c,w,h)=>{
    c.fillStyle=paper;c.fillRect(0,0,w,h)
    c.fillStyle='#c7b08d';c.fillRect(265,0,6,h)
    for(let i=0;i<7;i++) {
      c.fillStyle=i%3?'#b6a995':'#918d75'; c.fillRect(309,53+i*27,i%3?176:132,6)
      c.fillStyle='#82634a';c.fillRect(251,28+i*43,32,6)
    }
    c.strokeStyle='#457562';c.lineWidth=8
    c.beginPath();c.moveTo(126,278);c.quadraticCurveTo(90,170,143,91);c.stroke()
    for(const [x,y,a] of [[78,155,.52],[155,196,-.78],[87,234,.84]]) {
      c.fillStyle='#7b9869';c.beginPath();c.ellipse(x,y,45,17,a,0,tau);c.fill()
    }
    for(let i=0;i<7;i++){
      const a=tau*i/7
      c.fillStyle=i%2?'#cf5f4e':'#e48477'
      c.beginPath();c.ellipse(149+32*Math.cos(a),71+32*Math.sin(a),33,15,a,0,tau);c.fill()
    }
    c.fillStyle='#d9a442';c.beginPath();c.arc(149,71,22,0,tau);c.fill()
  })
  panel(g,.518,.314,0,.034,0,page,0,-half)
  rod(g,[.173,.044,-.136],[.215,.044,.118],.012,walnut)
}
function lamp(d) {
  const light=group(d,-.683,.764,-.085)
  cyl(light,.139,.024,0,.012,0,blue,18)
  cyl(light,.038,.112,0,.065,0,gold,14)
  rod(light,[0,.104,0],[-.104,.404,0],.019,blue)
  rod(light,[-.104,.404,0],[.226,.569,.064],.017,blue)
  for(const [x,y,z] of [[0,.104,0],[-.104,.404,0],[.226,.569,.064]]) {
    rod(light,[x,y,z-.027],[x,y,z+.027],.036,gold,12)
  }
  const s=group(light,.226,.569,.064)
  s.rotation.z=.41
  solid(s,new T.CylinderGeometry(.069,.154,.136,18),0,-.083,0,'#387c73')
  cyl(s,.157,.023,0,-.154,0,gold,18)
  ellipsoid(s,0,-.167,0,.076,.049,.076,'#fff0a0')
}
function study(p) {
  studioRug(p)
  library(p)
  const d=group(p,-2.407,0,-.265)
  for(const s of [-1,1]) for(const t of [-1,1])
    box(d,.069,.723,.071,s*.808,.372,t*.307,walnut)
  box(d,1.86,.068,.777,0,.729,0,maple)
  box(d,1.677,.117,.675,0,.638,0,cedar)
  for(const x of [-.555,0,.555]){
    box(d,.521,.099,.05,x,.643,.331,'#c79163')
    plain(d,.114,.026,.039,x,.644,.363,walnut)
  }
  shade(d,2.23,1.027,0,.021,.088,.23)
  lamp(d)
  sketchbook(d)
  books(d,.638,.764,-.114)
  const pen=group(d,.562,.765,.173)
  cyl(pen,.071,.154,0,.078,0,'#e29b4f',14)
  cyl(pen,.067,.009,0,.155,0,ink,14,false)
  for(let i=0;i<6;i++) {
    const a=tau*i/6
    rod(pen,[0,.056,0],[.071*Math.cos(a),.23+.043*(i%3),.071*Math.sin(a)],.01,[paper,blue,'#c15341'][i%3])
  }
  const chair=group(d,.065,.02,.999)
  chair.rotation.y=-.224
  for(const s of [-1,1]) {
    for(const t of [-1,1]) {
      rod(chair,[s*.228,0,t*.215],[s*.18,.427,t*.185],.029,walnut)
    }
    rod(chair,[s*.192,.397,.18],[s*.212,.915,.251],.027,walnut)
  }
  box(chair,.495,.051,.454,0,.429,0,cedar)
  pad(chair,.465,.085,.422,0,.496,0,'#58827c')
  box(chair,.49,.17,.055,0,.828,.237,cedar).rotation.x=.134
  for(const x of [-.091,0,.091]) rod(chair,[x,.458,.18],[x,.78,.236],.014,walnut)
  shade(chair,1,.95,0,.001,0,.23)
  pot(p,-.939,.004,.117,.776,'monstera',52)
}

export function upstairs(parent) {
  const p=group(parent,0,3.17,0)
  p.name='二階 ｜ 和室と書斎'
  floor(p)
  study(p)
  shoji(p)
  alcove(p)
  bed(p)
  tea(p)
}
