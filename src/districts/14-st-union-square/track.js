import * as T from 'three'
import {box,cyl,metal,M,mesh,group,random,rod,cable,lamp,glow,surface,mineral,paint,panel} from './kit.js'

const blackened=metal('#302d2a',.57,.49)
const cast=metal('#565453',.52,.54)
const rail=metal('#797875',.37,.83)
const clamp=metal('#8e7c68',.48,.61)
const clips=metal('#9b9387',.44,.63)
const joint=metal('#232323',.75,.09)
const tie=surface('Composite sleepers','#443f3a',.81,.04,mineral(285,.85),[.9,2.9],.004)
const bed=surface('Track slab','#544f49',.93,.01,mineral(948,1.64),[1.9,1.9],.009)
const rand=random(51),half=Math.PI/2
export const trackZ=3.64

export function base(g) {
  box(g,27.38,.118,12.98,0,-1.793,0,'#242220',.03)
  box(g,27.6,1.282,13.2,0,-1.106,0,M.concrete,.042)
  box(g,27.58,.043,13.18,0,-.471,0,'#332f2b',.006)
  box(g,27.6,.116,13.2,0,-.411,0,bed,.012)
  // Expansion joints, formwork holes and cast-in edge trim on each face of the section.
  for(let side=0;side<4;side++){
    const face=group(g);face.rotation.y=side*half
    const w=side%2?13.2:27.6,z=side%2?13.799:6.599,n=side%2?3:6
    box(face,w-.16,.026,.016,0,-1.659,z,blackened)
    for(let i=0;i<n;i++){
      const x=-w/2+i*w/n
      if(i)box(face,.015,1.169,.01,x,-1.071,z,blackened)
      for(const off of [.268,w/n-.268]) for(const y of [-.661,-1.438]){
        cyl(face,.035,.006,x+off,y,z+.003,blackened,12).rotation.x=half
        cyl(face,.022,.007,x+off,y,z+.004,joint,10).rotation.x=half
      }
    }
  }
  // Raised platform over the cable void. Floor paving has true recessed control joints.
  box(g,27.6,1.221,8.416,0,.253,-2.389,M.concrete,.017)
  box(g,27.6,.242,8.56,0,.91,-2.32,M.floor,.012)
  box(g,27.6,.04,8.554,0,1.04,-2.32,cast)
  const width=27.6/15,depth=(6.6+1.324)/5
  for(let i=0;i<15;i++)for(let j=0;j<5;j++)
    box(g,width-.011,.087,depth-.011,-13.8+(i+.5)*width,1.0965,-6.6+(j+.5)*depth,M.floor,.004)
  box(g,27.6,.028,.036,0,1.123,1.315,cast)
  box(g,27.6,.084,.089,0,1.098,1.939,cast,.009)
  const yellow=surface('Detectable warning tiles','#e8b339',.57,.07,mineral(123,.626),[2.72,1.27],.00124)
  const nipple=metal('#e2b341',.47,.095)
  const dome=new T.CylinderGeometry(.011,.014,.0068,8,1,true)
  const lid=new T.CircleGeometry(.011,8)
  lid.rotateX(-Math.PI/2)
  for(let i=0;i<46;i++){
    const start=-13.8+i*.6
    box(g,.595,.089,.586,start+.30,1.099,1.611,yellow,.003)
    for(let row=0;row<10;row++)for(let j=0;j<10;j++){
      const x=start+.041+j*.0575,z=1.354+row*.0572
      mesh(g,dome,x,1.1457,z,nipple)
      mesh(g,lid,x,1.149,z,nipple)
    }
    if(i%3===0)box(g,.12,.115,.21,start+.13,.76,1.894,blackened,.007)
  }
  for(const y of [.08,.195,.312,.42]){
    rod(g,[-13.79,y,1.856],[13.79,y,1.856],.034,blackened,12)
  }
  for(let i=0;i<20;i++){
    const x=-13.34+i*1.414
    box(g,.052,.556,.117,x,.238,1.862,cast)
    for(const y of [.012,.448])cyl(g,.026,.033,x,y,1.927,clips,6).rotation.x=half
  }
}

function runningRail(g,z) {
  const profile=[[0,0],[.028,-.002],[.034,-.008],[.034,-.032],[.011,-.049],[.01,-.118],[.069,-.135],[.069,-.152],[-.069,-.152],[-.069,-.135],[-.01,-.118],[-.011,-.049],[-.034,-.032],[-.034,-.008],[-.028,-.002]]
  const shape=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)))
  const geom=new T.ExtrudeGeometry(shape,{depth:27.59,bevelEnabled:false})
  geom.rotateY(half)
  mesh(g,geom,-13.795,0,z,rail)
  box(g,27.59,.006,.051,0,.0005,z,M.chrome,.002)
  for(let i=0;i<46;i++){
    const x=-13.49+i*.6
    box(g,.185,.023,.372,x,-.163,z,cast,.004)
    for(const s of [-1,1]){
      const a=z+s*.137
      box(g,.126,.023,.082,x,-.143,a,blackened)
      cyl(g,.031,.025,x,-.121,a,clips,6)
      cyl(g,.018,.014,x,-.105,a,rail,8)
      rod(g,[x-.046,-.126,a],[x+.046,-.126,z+s*.05],.014,clamp,8)
      rod(g,[x+.046,-.126,z+s*.05],[x-.049,-.126,z+s*.057],.014,clamp,8)
    }
  }
  for(const x of [-10.8,-3.78,3.45,10.78]){
    box(g,.56,.056,.029,x,-.083,z+.028,cast,.005)
    for(let i=-2;i<3;i++)cyl(g,.021,.019,x+i*.103,-.082,z+.048,clips,6).rotation.x=half
  }
}
function trackside(g,x,z) {
  const s=group(g,x,-.35,z)
  box(s,.458,.143,.407,0,.072,0,blackened,.013)
  for(const i of [-1,1])for(const j of [-1,1])cyl(s,.031,.063,i*.165,.168,j*.141,clips,6)
  cyl(s,.057,.867,0,.546,0,cast)
  box(s,.231,.658,.294,0,1.076,0,M.black,.023)
  for(let i=-1;i<=1;i++){
    const y=1.08+.198*i
    cyl(s,.094,.084,.149,y,0,blackened,24).rotation.z=half
    cyl(s,.074,.012,.197,y,0,i===1?lamp('#ff3515',4):'#222119',24).rotation.z=half
    box(s,.153,.021,.19,.214,y+.097,0,M.black,.007)
  }
  glow(s,.225,1.284,0,.51,'#ff220c',.38)
  panel(s,.191,.12,.125,.697,0,paint(156,94,c=>{
    c.fillStyle='white';c.fillRect(0,0,156,94)
    c.font='bold 64px Arial';c.fillStyle='#111';c.fillText('214',19,71)
  }),half)
}
export function makeTrack(g) {
  for(let i=0;i<46;i++){
    const x=-13.49+i*.6
    box(g,.231,.18,2.534,x,-.264,trackZ,tie,.01)
    for(const z of [2.50,4.798])box(g,.156,.014,.041,x,-.17,z,cast)
  }
  for(const sign of [-1,1])runningRail(g,trackZ+sign*.72)
  for(const z of [2.231,5.163]){
    box(g,27.59,.038,.165,0,-.315,z,blackened)
    box(g,27.59,.057,.074,0,-.067,z,rail,.005)
    box(g,27.59,.025,.146,0,-.022,z,cast)
    for(let i=0;i<23;i++){
      const x=-13.2+i*1.2
      cyl(g,.075,.219,x,-.204,z,cast,12)
      for(let j=0;j<3;j++)cyl(g,.092,.027,x,-.15-j*.059,z,blackened,12)
      box(g,.21,.035,.237,x,-.302,z,rail)
    }
  }
  // Covered auxiliary conductor rail with regularly spaced support saddles.
  for(let i=0;i<12;i++){
    const x=-12.65+i*2.3
    box(g,2.287,.044,.231,x,.082,5.163,metal('#776955',.57,.23),.009)
    for(const j of [-.61,.61]){
      box(g,.073,.242,.052,x+j,-.004,5.289,cast,.006)
      box(g,.073,.026,.263,x+j,.115,5.172,rail,.003)
      cyl(g,.019,.012,x+j,.132,5.181,clips,8)
    }
  }
  // Service trench, walk boards and feeder cables in galvanized saddles.
  box(g,27.59,.018,.85,0,-.343,5.889,joint)
  for(let j=0;j<6;j++){
    const z=5.53+j*.117
    rod(g,[-13.795,-.25,z],[13.795,-.25,z],.049,j===0?cast:j===4?blackened:M.rubber,12)
  }
  for(let i=0;i<18;i++){
    const x=-13.132+i*1.539
    box(g,.057,.044,.893,x,-.197,5.84,cast,.004)
    for(const z of [5.409,6.269]){
      cyl(g,.025,.179,x,-.264,z,cast,8)
      cyl(g,.03,.03,x,-.167,z,clips,6)
    }
    if(i%3===2){
      box(g,.543,.163,.351,x,-.155,5.9,cast,.015)
      box(g,.572,.022,.377,x,-.065,5.9,rail,.006)
      for(const s of [-1,1])for(const t of [-1,1])cyl(g,.016,.012,x+.252*s,-.049,5.901+.14*t,clips,6)
      for(let j=0;j<2;j++)cable(g,[[x+.174,-.12,5.796],[x+.54,-.09,5.7],[x+.8,-.25,5.59-j*.103],[x+1.06,-.238,5.462-j*.062]],.024,blackened)
    }
  }
  for(const z of [2.545,4.801])for(let i=0;i<2;i++)rod(g,[-13.796,-.126,z+i*.048],[13.796,-.126,z+i*.048],.019,i?blackened:cast,10)
  // Sparse chips of aggregate in the drainage channel.
  const chip=new T.IcosahedronGeometry(1,0)
  for(let j=0;j<1140;j++){
    const a=mesh(g,chip,27.44*(rand()-.5),-.354,rand()>.53?3.064+rand()*1.152:6.311+rand()*.203,j%2?blackened:cast)
    a.scale.set(.01+rand()*.038,.013+rand()*.016,.016+rand()*.032)
    a.rotation.y=rand()*3
  }
  trackside(g,9.556,2.52)
}

