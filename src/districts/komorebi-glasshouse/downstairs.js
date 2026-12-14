import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { group, box, cyl, solid, rod, cord, paint, panel, random, label, shade } from './kit.js'
import { pot } from './plants.js'

const oak='#c58b59', maple='#e1ad72', walnut='#79513f', teak='#a26a45'
const indigo='#394850', dark='#53404a', brass='#d49b4e', white='#fff5da'
const clay='#cb684d', blue='#64858e', sage='#779784', jade='#417571'
const π=Math.PI
const flat=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)
const round=(p,w,h,d,x,y,z,c,r=.018)=>solid(p,new RoundedBoxGeometry(w,h,d,1,r),x,y,z,c,false)
const disc=(p,r,h,x,y,z,c,n=12)=>cyl(p,r,h,x,y,z,c,n,false)
const taper=(p,r,R,h,x,y,z,c,n=12)=>solid(p,new THREE.CylinderGeometry(r,R,h,n),x,y,z,c,false)
const elliptic=(p,x,y,z,sx,sy,sz,c)=> {
  const o=solid(p,new THREE.SphereGeometry(1,10,6),x,y,z,c,false)
  o.scale.set(sx,sy,sz)
  return o
}
function turn(p,x,y,z,a) {
  const g=group(p,x,y,z)
  g.rotation.y=a
  return g
}
function planks(p) {
  flat(p,7.94,.036,3.86,0,-.020,0,walnut)
  const texture=paint(2048,996,(c,w,h)=>{
    const rng=random(144)
    c.fillStyle='#9c6947'; c.fillRect(0,0,w,h)
    const colors=['#e5b581','#dfac79','#d9a470','#f1bf8a','#e3b47d']
    for(let row=0;row<21;row++) {
      const y=row*h/21, height=h/21
      for(let x=-rng()*470;x<w;) {
        const len=380+rng()*238
        c.fillStyle=colors[Math.floor(rng()*colors.length)]
        c.fillRect(x+1,y+1,len-1.2,height-1.2)
        c.fillStyle='#ffe7b88c'; c.fillRect(x+2,y+1,len-3,2)
        for(let j=0;j<11;j++) {
          c.strokeStyle=j%3?'#864f2824':'#fff2ca5e'
          const start=x+len*.48*rng(), end=x+len*(.49+.48*rng())
          const line=y+5+rng()*(height-10)
          c.beginPath();c.moveTo(start,line)
          c.bezierCurveTo(start+36,line+4,end-100,line-4,end,line)
          c.stroke()
        }
        x+=len
      }
    }
  })
  panel(p,7.94,3.86,0,0,0,texture,0,-π/2)
  // Bluestone landing and hardwood threshold.
  flat(p,1.37,.008,1.28,-3.282,.004,1.29,'#68696a')
  for(let i=0;i<4;i++) for(let j=0;j<4;j++)
    flat(p,.336,.314*.04,.314,-3.794+i*.341,.0105,.811+j*.319,
      ['#928d87','#a09b91','#939492','#a9a194'][(i*3+j*j)%4])
  box(p,1.337,.037,.072,-3.295,.0185,.648,walnut)
  flat(p,1.329,.009,.023,-3.296,.04,.634,maple)
}

function entry(p) {
  const g=turn(p,-2.567,.017,1.291,-π/2)
  // The cupboard straddles timber at y=0 and bluestone at y=.01678.
  // Its two recessed runners meet the same underside at y=.032.
  box(g,1.114,.032,.054,0,-.001,-.079,walnut)
  box(g,1.114,.01522,.054,0,.00739,.079,walnut)
  box(g,1.167,.092,.29,0,.061,0,walnut)
  flat(g,1.217,.728,.318,0,.457,0,teak)
  box(g,1.265,.062,.367,0,.852,0,oak)
  for(const s of [-1,1]){
    box(g,.566,.669,.037,s*.295,.451,.171,maple)
    for(let j=0;j<7;j++) flat(g,.025,.61,.013,s*.295+.072*(j-3),.448,.197,oak)
    rod(g,[s*.104,.643,.203],[s*.104,.643,.237],.021,walnut)
  }
  // Low slatted divider, open to the living room.
  for(let j=0;j<9;j++) flat(g,.037,.622,.046,-.54+.135*j,1.192,-.151,teak)
  box(g,1.182,.056,.079,0,1.505,-.15,oak)
  pot(g,-.362,.883,.028,.45,'rose',182)
  disc(g,.128,.024,.31,.897,.01,blue)
  disc(g,.103,.009,.31,.913,.01,white)
  for(let i=0;i<3;i++)flat(g,.152,.009,.103,.014,.89+i*.01,.046,i===1?clay:white).rotation.y=.2*i
  // Folded umbrellas in a pierced metal stand.
  const rack=group(p,-3.752,.017,.856)
  for(const y of [.018,.32,.378]) disc(rack,.123,.024,0,y,0,indigo)
  for(let i=0;i<9;i++) {
    const a=i*2*π/9
    disc(rack,.009,.359,.109*Math.cos(a),.198,.109*Math.sin(a),jade,6)
  }
  for(const s of [-1,1]) {
    const stick=group(rack,.034*s,.04,0)
    stick.rotation.z=-s*.112
    taper(stick,.048,.021,.51,0,.342,0,s>0?clay:blue)
    disc(stick,.013,.184,0,.689,0,walnut)
    cord(stick,[[0,.76,0],[0,.807,0],[0,.825,.039],[0,.802,.07],[0,.768,.07]],.012,walnut,7)
  }
  for(const [x,z,color,flip] of [[-3.394,.913,walnut,π],[-3.136,.454,clay,.1]]) {
    for(const s of [-1,1]) {
      const slipper=turn(p,x+s*.079,z<.65?0:.017,z+s*.018,flip+s*.127)
      elliptic(slipper,0,.017,0,.065,.017,.132,dark)
      elliptic(slipper,0,.03,0,.059,.014,.126,'#e5be92')
      elliptic(slipper,0,.049,-.044,.063,.046,.088,color)
      flat(slipper,.113,.012,.013,0,.089,-.013,white)
    }
  }
}

function rug(p) {
  const g=group(p,-1.165,0,.791)
  flat(g,2.105,.017,1.628,0,.0085,0,'#934a38')
  const textile=paint(720,560,(c,w,h)=>{
    c.fillStyle='#bf6645'; c.fillRect(0,0,w,h)
    for(const [m,s,color] of [[8,4,'#f9cc8d'],[22,10,'#7d423b'],[42,5,'#ffd791'],[54,6,'#e38f5c']]){
      c.strokeStyle=color;c.lineWidth=s;c.strokeRect(m,m,w-2*m,h-2*m)
    }
    for(let i=-3;i<=3;i++) for(let j=-2;j<=2;j++){
      c.save(); c.translate(360+i*84,280+j*83); c.rotate(π/4)
      for(const [size,col] of [[49,'#aa543c'],[37,'#df8b56'],[22,(i+j)%2?'#f5c07b':'#fce4ad'],[10,'#bb633d']]){
        c.fillStyle=col;c.fillRect(-size/2,-size/2,size,size)
      }
      c.restore()
    }
    c.fillStyle='#f5d9aa51'
    for(let i=0;i<h;i+=5)c.fillRect(0,i,w,1)
  })
  panel(g,2.104,1.628,0,.019,0,textile,0,-π/2)
  for(const s of [-1,1])for(let j=0;j<27;j++)
    flat(g,.061,.009,.026,s*1.079,.009,(j-13)*.06,j%2?'#e7bd90':'#f7d9b1')
}

function sofa(p) {
  const g=group(p,-1.225,0,-.325)
  shade(g,2.31,1.064,0,0,0,.51)
  for(const s of [-1,1])for(const t of [-1,1])
    taper(g,.046,.031,.177,s*.827,.088,t*.3,walnut,8)
  box(g,1.916,.104,.764,0,.174,0,teak)
  round(g,1.942,.125,.766,0,.275,0,'#2f615b',.042)
  round(g,1.878,.579,.154,0,.507,-.303,jade,.059).rotation.x=-.116
  for(const s of [-1,1]){
    round(g,.163,.437,.777,s*.896,.438,0,jade,.056)
    round(g,.807,.168,.555,s*.405,.414,.098,'#72a299',.055)
    round(g,.802,.466,.201,s*.403,.615,-.155,'#66988e',.06).rotation.x=-.153
    for(let j=0;j<3;j++)rod(g,[s*.403+(j-1)*.214,.681,-.067],[s*.403+(j-1)*.214,.681,-.054],.016,jade)
  }
  for(const [x,z,r,c] of [[-.599,.114,-.215,'#f2af45'],[-.314,.141,.143,'#f1d7a3'],[.592,.092,.213,clay]]) {
    const pillow=turn(g,x,.667,z,-x*.387)
    pillow.rotation.z=r
    pillow.rotation.x=-.224
    round(pillow,.333,.311,.139,0,0,0,c,.061)
    rod(pillow,[0,0,.064],[0,0,.083],.019,white)
    for(const s of [-1,1]) flat(pillow,.195,.009,.008,0,s*.08,.069,white)
  }
  // Washi paper standard lamp in the corner.
  const lamp=group(p,-2.417,0,-.445)
  disc(lamp,.167,.042,0,.021,0,walnut)
  disc(lamp,.019,1.397,0,.72,0,brass)
  taper(lamp,.129,.198,.363,0,1.287,0,'#ffe4a0',18)
  for(let i=0;i<=6;i++)disc(lamp,.202-.01143*i,.01,0,1.108+i*.06,0,i%6?'#dba663':walnut,18)
  disc(lamp,.116,.006,0,1.476,0,'#fff0bc',18)
}

function cup(p,x,z,c) {
  taper(p,.046,.032,.087,x,.0435,z,c)
  disc(p,.038,.004,x,.087,z,'#8f5328')
  disc(p,.039,.007,x,.02,z,white)
}
function tea(p) {
  const g=group(p,-1.184,.019,.808)
  shade(g,1.49,.838,0,.002,0,.49)
  for(const s of [-1,1]) for(const t of [-1,1])
    rod(g,[s*.459,.002,t*.229],[s*.417,.345,t*.181],.032,walnut)
  flat(g,.908,.03,.425,0,.133,0,teak)
  round(g,1.118,.079,.582,0,.351,0,maple,.036)
  const tray=turn(g,.207,.391,-.032,-.11)
  disc(tray,.211,.021,0,.01,0,walnut,20)
  disc(tray,.193,.005,0,.022,0,oak,20)
  const set=group(tray,0,.025,0)
  cup(set,-.105,.081,blue);cup(set,.053,.11,sage)
  const pot=group(set,.035,0,-.058)
  elliptic(pot,0,.072,0,.098,.074,.089,jade)
  taper(pot,.061,.075,.026,0,.137,0,sage)
  disc(pot,.018,.025,0,.162,0,walnut)
  rod(pot,[-.053,.054,0],[-.157,.129,0],.019,jade)
  rod(pot,[.062,.085,0],[.178,.108,0],.021,walnut)
  const magazine=turn(g,-.262,.391,.024,.215)
  box(magazine,.326,.021,.235,0,.011,0,'#efedda')
  const spread=paint(384,280,(c,w,h)=>{
    c.fillStyle='#fff7de'; c.fillRect(0,0,w,h)
    c.fillStyle='#d5bda4'; c.fillRect(189,0,6,h)
    label(c,'花と暮らし',97,36,27,jade,151,700)
    c.fillStyle='#839671'
    for(let i=0;i<13;i++)c.fillRect(i<5?214:27,69+i*14,i<5?119:137,4)
    c.fillStyle='#d4dfaf'; c.fillRect(218,145,138,109)
    for(let i=0;i<6;i++){
      c.fillStyle=i%2?clay:white;c.beginPath()
      c.arc(244+(i%3)*38,176+Math.floor(i/3)*47,17,0,π*2); c.fill()
    }
  })
  panel(magazine,.32,.23,0,.024,0,spread,0,-π/2)
  // Woven ottoman on the glasshouse side of the rug.
  const stool=group(p,-.369,.019,1.32)
  for(let i=0;i<8;i++) disc(stool,.213+.008*(i%2),.032,0,.016+i*.032,0,i%2?'#c09361':'#e6b879',18)
  elliptic(stool,0,.252,0,.216,.063,.215,'#e4c190')
  disc(stool,.024,.011,0,.314,0,walnut)
}

function kitchen(p) {
  const fridge=group(p,.587,0,-1.57)
  flat(fridge,.629,.107,.591,0,.054,0,indigo)
  round(fridge,.703,1.722,.65,0,.921,0,'#a8c6b6',.043)
  for(const [y,h] of [[.366,.564],[1.219,1.107]]){
    round(fridge,.695,h,.101,0,y,.343,'#bbd6c1',.036)
    box(fridge,.028,h*.391,.046,-.262,y,.418,'#776758')
  }
  for(const [x,y,r,c] of [[-.093,1.356,-.109,white],[.113,1.277,.192,'#ffda86']]){
    const note=group(fridge,x,y,.397)
    note.rotation.z=r
    flat(note,.147,.192,.008,0,0,0,c)
    rod(note,[0,.071,0],[0,.071,.02],.019,clay)
    for(let j=0;j<4;j++) flat(note,.096-(j%2)*.02,.005,.006,0,.029-.023*j,.007,indigo)
  }
  flat(fridge,.32,.05,.019,.052,1.659,.394,indigo)
  flat(fridge,.095,.023,.01,.144,1.658,.408,'#b1d4ba')
  const clock=group(p,.58,2.211,-1.918)
  rod(clock,[0,0,-.032],[0,0,.034],.236,walnut,28)
  rod(clock,[0,0,.032],[0,0,.041],.209,white,28)
  for(let i=0;i<12;i++){
    const a=i*π/6
    flat(clock,.012,i%3?.022:.04,.008,.177*Math.sin(a),.177*Math.cos(a),.045,indigo).rotation.z=-a
  }
  rod(clock,[0,0,.055],[-.08,.068,.055],.012,indigo)
  rod(clock,[0,0,.055],[.119,.069,.055],.009,indigo)
  rod(clock,[0,0,.051],[0,0,.072],.02,clay)
  const row=group(p,2.532,0,-1.57)
  flat(row,2.798,.116,.492,0,.058,0,walnut)
  flat(row,2.812,.696,.579,0,.443,0,teak)
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*.466
    const N=(i===0||i===4)?3:1
    for(let j=0;j<N;j++) {
      const h=.677/N
      const y=.105+(j+.5)*h
      box(row,.45,h-.013,.047,x,y,.298,i%2?'#819b89':'#93a994')
      flat(row,.368,h-.094,.01,x,y,.326,'#a7b8a0')
      flat(row,.14,.024,.035,x,y+h/2-.072,.351,brass)
    }
  }
  // Striped linen towel folded over the brass drawer rail.
  const towel=group(row,-.233,.695,.393)
  rod(towel,[-.143,0,0],[.143,0,0],.015,brass)
  for(const s of [-1,1])rod(towel,[s*.132,0,-.071],[s*.132,0,0],.012,brass)
  round(towel,.206,.325,.043,0,-.143,0,white,.012)
  for(const y of [-.248,-.276])flat(towel,.203,.011,.006,0,y,.023,clay)
  // Countertop, enamel hob and a sink under the high window.
  box(row,2.846,.067,.702,0,.823,0,'#f3e8cd')
  flat(row,2.84,.074,.044,0,.891,-.298,'#b3ad9f')
  const sink=group(row,-.255,.859,0)
  round(sink,.663,.026,.465,0,.013,0,'#b1bdba',.012)
  flat(sink,.584,.009,.374,0,.029,0,'#6d8083')
  flat(sink,.496,.005,.281,0,.036,0,'#8d9e9d')
  disc(sink,.043,.009,-.098,.041,-.04,indigo)
  cord(sink,[[0,.015,-.249],[0,.238,-.249],[0,.288,-.189],[0,.284,-.09],[0,.218,-.04]],.018,'#9e9f97',13)
  disc(sink,.029,.047,0,.222,-.04,'#d7d3c9')
  for(const s of [-1,1])disc(sink,.026,.081,s*.109,.042,-.244,blue)
  for(let j=0;j<7;j++)flat(sink,.011,.009,.325,.383+.039*j,.004,0,'#bfb7ac')
  const hob=group(row,-1.007,.86,.017)
  box(hob,.65,.027,.475,0,.012,0,indigo)
  for(const s of [-1,1]){
    disc(hob,.13,.016,s*.155,.034,0,'#a09889',16)
    disc(hob,.108,.017,s*.155,.039,0,dark,16)
    for(let j=0;j<3;j++)flat(hob,.011,.012,.253,s*.155,.053,0,walnut).rotation.y=j*π/3
    disc(hob,.016,.025,s*.187,.033,.197,white)
  }
  const casserole=group(hob,-.155,.061,0)
  cyl(casserole,.127,.169,0,.085,0,clay,16)
  for(const s of [-1,1])flat(casserole,.065,.023,.041,s*.15,.117,0,walnut)
  taper(casserole,.115,.136,.032,0,.181,0,'#ee8760',16)
  disc(casserole,.032,.03,0,.211,0,dark)
  const pantry=group(row,.965,.858,-.017)
  round(pantry,.617,.387,.388,0,.197,-.053,'#dedacc',.025)
  box(pantry,.431,.289,.026,-.061,.201,.149,indigo)
  flat(pantry,.369,.208,.012,-.061,.201,.168,'#58626a')
  for(const y of [.147,.27]) rod(pantry,[.235,y,.135],[.235,y,.181],.039,dark,12)
  for(const x of [-.264,.264])flat(pantry,.045,1.278,.302,x,.784,-.147,teak)
  for(const y of [.47,.981,1.408])box(pantry,.633,.043,.362,0,y,-.123,oak)
  // Tea canisters, rice bowls and cookbooks.
  for(let i=0;i<3;i++){
    const x=(i-1)*.168
    cyl(pantry,.069,.208,x,.601,-.084,[blue,clay,sage][i])
    disc(pantry,.073,.023,x,.717,-.084,brass)
    flat(pantry,.068,.078,.007,x,.612,-.015,white)
  }
  for(let i=0;i<5;i++)taper(pantry,.114,.056,.087,.112,1.049+i*.043,-.099,i%2?white:blue)
  for(let i=0;i<4;i++) {
    const x=-.213+.045*i
    const h=.236+.032*(i%3)
    flat(pantry,.041,h,.171,x,1.005+h/2,-.088,[clay,jade,brass,walnut][i])
    flat(pantry,.033,.017,.009,x,1.073,.001,white)
  }
  const board=group(row,.277,.859,.071)
  box(board,.349,.028,.324,0,.014,0,maple)
  for(let i=0;i<3;i++)elliptic(board,.062-i*.069,.077,.051-.038*(i%2),.052,.051,.053,i===1?sage:clay)
  // A corner rail with lidded jars and utensils.
  const rack=group(row,.57,.859,-.208)
  disc(rack,.079,.17,0,.085,0,'#dd9a65')
  for(let i=0;i<3;i++) {
    const x=(i-1)*.064
    rod(rack,[x*.36,.07,0],[x,.323,0],.012,walnut)
    elliptic(rack,x,.337,0,.032,.054,.014,teak)
  }
  pot(row,-.67,.859,-.181,.24,'succulent',81)
}

function chair(p,x,z,a) {
  const g=turn(p,x,0,z,a)
  for(const s of [-1,1])for(const t of [-1,1])
    rod(g,[s*.195,0,t*.189],[s*.159,.425,t*.148],.022,teak)
  box(g,.421,.053,.419,0,.412,0,oak)
  round(g,.407,.059,.385,0,.464,.009,'#96ada1',.021)
  for(const s of [-1,1])rod(g,[s*.184,.38,-.169],[s*.184,.833,-.226],.022,teak)
  for(let j=0;j<2;j++)round(g,.427,.09,.051,0,.703+j*.112,-.215-j*.012,maple,.017)
}
function dining(p) {
  const g=group(p,2.03,0,.637)
  shade(g,2.33,1.31,0,0,0,.49)
  for(const s of [-1,1])for(const t of [-1,1]){
    rod(g,[s*.718,.004,t*.358],[s*.648,.698,t*.296],.044,teak)
    chair(g,s*.415,.679*t+(s===1?.05:0),t===1?π+s*.065:s*.074)
  }
  flat(g,1.421,.115,.691,0,.658,0,teak)
  round(g,1.584,.074,.896,0,.721,0,maple,.029)
  const top=group(g,0,.758,0)
  flat(top,.323,.006,.886,0,.003,0,'#728d8b')
  for(const s of [-1,1]) {
    flat(top,.012,.006,.881,s*.128,.008,0,white)
    for(const t of [-1,1]) {
      const place=turn(top,s*.444,.001,t*.241,t===1?0:π)
      flat(place,.456,.005,.317,0,.003,0,'#f0d19a')
      disc(place,.123,.016,-.039,.014,0,blue,18)
      disc(place,.112,.012,-.039,.025,0,white,18)
      disc(place,.077,.005,-.039,.032,0,'#d8d6bd',14)
      // Rice, pickles and tamagoyaki.
      elliptic(place,-.062,.052,0,.043,.024,.057,white)
      elliptic(place,-.065,.076,.006,.013,.009,.016,clay)
      flat(place,.037,.022,.057,.001,.044,.029,'#e7a340')
      for(const dz of [-.019,-.043])elliptic(place,.006,.043,dz,.018,.011,.012,sage)
      for(let i=0;i<2;i++)flat(place,.247,.008,.008,-.017,.012,.135+i*.014,walnut)
      cup(group(place,0,.006,0),.157,-.069,t===1?jade:clay)
    }
  }
  pot(top,0,.009,-.104,.366,'daisy',155)
  taper(top,.122,.081,.084,0,.049,.226,blue)
  for(let i=0;i<5;i++) {
    const a=2*π*i/5
    elliptic(top,.067*Math.cos(a),.093,.226+.067*Math.sin(a),.045,.043,.046,i===1?'#fab840':'#eb8630')
  }
}

function sideboard(p) {
  const g=turn(p,3.683,0,.631,-π/2)
  for(const s of [-1,1]) for(const t of [-1,1])disc(g,.027,.124,s*.832,.062,t*.127,walnut)
  for(const y of [.144,.387,.637])box(g,1.859,.044,.408,0,y,0,oak)
  for(const x of [-.894,-.297,.297,.894])flat(g,.048,.455,.392,x,.391,0,teak)
  flat(g,1.82,.478,.034,0,.383,-.18,walnut)
  const rng=random(396)
  for(const [x,y] of [[-.615,.166],[.584,.166],[-.02,.409]]) {
    for(let i=0;i<9;i++) {
      const h=.128+rng()*.07
      const xx=x+(i-4)*.054
      flat(g,.051,h,.238,xx,y+h*.5,.055,[clay,maple,blue,jade,white][i%5])
      flat(g,.047,.018,.008,xx,y+.042,.177,white)
    }
  }
  for(const [x,y] of [[0,.166],[-.59,.409],[.59,.409]]){
    box(g,.479,.163,.335,x,y+.082,.021,'#cfab75')
    flat(g,.102,.036,.012,x,y+.097,.193,walnut)
    for(let i=0;i<3;i++)flat(g,.476,.006,.004,x,y+.02+.021*i,.192,teak)
  }
  const radio=group(g,.504,.659,.006)
  round(radio,.466,.279,.205,0,.14,0,'#995640',.026)
  flat(radio,.398,.201,.017,0,.142,.106,'#f5d9a1')
  for(let i=0;i<8;i++)flat(radio,.21,.009,.008,-.072,.071+.02*i,.119,walnut)
  for(const y of [.104,.185])rod(radio,[.133,y,.115],[.133,y,.144],.034,walnut,12)
  rod(radio,[-.128,.276,.03],[-.313,.641,.03],.006,indigo)
  pot(g,-.521,.658,.008,.649,'fern',17)
  pot(g,-.045,.658,.031,.312,'cactus',42)
}

export function downstairs(p) {
  const room=group(p,0,.24,0)
  room.name='一层 · 玄关、茶室与餐厨'
  planks(room)
  entry(room)
  rug(room)
  sofa(room)
  tea(room)
  kitchen(room)
  dining(room)
  sideboard(room)
  pot(room,.231,0,1.451,.827,'monstera',77)
  return room
}

