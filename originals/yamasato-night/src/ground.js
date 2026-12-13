import * as T from 'three'
import {box,group,cyl,rod,metal,surface,mesh,paint,random,freeze,M} from './kit.js'
import {wood,beam,upright,dark,tin,stone,contact} from './finishes.js'

const rand=random(9971)
const soil=surface('Gravel and moss','#69614c',.92,0,M.concrete.map,[1.25,1.25],.016)
const basalt=surface('Basalt','#4e5156',.91,.012,M.concrete.map,[4,3],.015)
const moss=metal('#414c2d',.88,.023)
const greenery=['#3c5631','#4a6129','#4e6635','#324833','#5c7736','#466134'].map(c=>metal(c,.87,0))
const rocks=['#6d6759','#585748','#797268','#53554a'].map(c=>metal(c,.94,.015))
const geo=new T.IcosahedronGeometry(1,0)
const tri=new T.OctahedronGeometry(1,0)

function shrub(p,x,z,s) {
  const a=group(p,x,0,z)
  const n=9
  for(let i=0;i<n;i++){
    const t=i*2.4
    const r=.29+.62*rand()
    const h=.25+.54*rand()*(1-r)+.37*rand()
    const px=Math.cos(t)*r*.74,pz=Math.sin(t)*r*.74
    const m=greenery[Math.floor(rand()*5)]
    rod(a,[0,.018,0],[px,h,pz],.028,beam,5)
    const b=mesh(a,geo,px,h,pz,m)
    b.rotation.set(.2*rand(),t,.39*rand())
    b.scale.set(.23+.26*rand(),.21+.192*rand(),.24+.2*rand())
    for(let j=0;j<10;j++){
      const turn=rand()*6.28
      const l=mesh(a,tri,px+.29*Math.cos(turn),h+rand()*.315,pz+.29*Math.sin(turn),greenery[Math.floor(rand()*6)])
      l.scale.set(.113,.03,.197)
      l.rotation.set(.22+rand()*.68,-turn,rand()*.58)
    }
  }
  a.scale.setScalar(s)
}
function wall(p,x,z,n,rows) {
  const b=group(p,x,0,z)
  for(let j=0;j<rows;j++){
    const offset=j%2===0
    for(let i=0;i<n+(offset?0:1);i++){
      const edge=!offset && (i===0||i===n)
      const dx=(i+(offset?.5:0)+(edge?(i===0?.25:-.25):0))*.416
      box(b,edge?.203:.411,.191,.149,dx,j*.202+.098,0,stone,.005)
    }
  }
  for(let i=0;i<n;i++)box(b,.412,.062,.199,(i+.5)*.416,.202*rows+.018,0,basalt,.009)
  return b
}
function plankFence(p,x,z,n) {
  const fence=group(p,x,0,z)
  for(let j=0;j<=n;j++) {
    box(fence,.128,1.47,.128,j*1.42,.761,0,beam)
    box(fence,.185,.24,.18,j*1.42,.12,0,stone)
    box(fence,.157,.055,.15,j*1.42,1.521,0,tin)
    if(j===n)break
    for(let i=0;i<10;i++)box(fence,.131,1.28+rand()*.062,.038,j*1.42+i*.142+.071,.789,.104,rand()>.8?beam:upright)
    for(const h of [.346,1.23])box(fence,1.415,.068,.072,(j+.5)*1.42,h,.059,wood)
    box(fence,1.42,.052,.137,(j+.5)*1.42,1.482,.082,beam)
  }
  return fence
}
export function makeGround(root) {
  const p=group(root)
  p.name='敷地 · ground and yard'
  box(p,22,1.174,22,0,-.588,0,basalt,.054)
  box(p,21.852,.149,21.852,0,-1.24,0,dark,.032)
  box(p,22,.135,22,0,-.0675,0,soil,.012)
  box(p,21.994,.214,21.994,0,-.223,0,stone)
  box(p,22.008,.034,22.008,0,-.351,0,dark)
  for(const s of [-1,1]) {
    const z=s*11
    for(const x of [-7.5,6.84]){
      cyl(p,.136,.028,x,-.648,z,stone,16).rotation.x=Math.PI/2
      cyl(p,.103,.035,x,-.648,z,dark,16).rotation.x=Math.PI/2
    }
  }
  // Plinth by the sliding doors and a narrow side return.
  box(p,2.044,.155,8.65,-.303,.0775,-1.63,M.floor,.007)
  box(p,6.69,.151,1.416,-4.039,.0755,3.301,stone,.007)
  for(let i=0;i<5;i++)box(p,1.765,.012,.015,-.182,.155,2.557-i*1.69,basalt)
  for(let i=0;i<8;i++)box(p,.862,.075,.51,-7.603,.038,-5.101+i*.883,stone,.015)
  // Slab and aggregate footpath from the outbuilding, just beyond the garden wall.
  for(let i=0;i<7;i++){
    const x=-4.94+.55*i
    box(p,.542,.078,1.39,x,.039,6.4+.017*rand(),stone,.011)
  }
  for(let i=0;i<6;i++)box(p,.568,.13,.535,-1.034,.065,3.43+i*.56,stone,.018)
  wall(p,-9.3,4.753,17,4)
  wall(p,-9.3,4.753,17,3).rotation.y=Math.PI/2
  plankFence(p,-10.38,-6.812,7).rotation.y=-Math.PI/2
  plankFence(p,-10.38,-6.812,7)
  wall(p,-.277,-6.326,10,4).rotation.y=Math.PI/2
  // Low wall, irregular moss stones, and a planting bed visible through the lane.
  wall(p,-10.3,10.39,11,3)
  for(const [x,z,s] of [[-2.11,4.34,.6],[-.39,4.32,.55],[-5.28,4.25,.88],[-6.83,4.1,1.34],[-8.52,4.18,1.67],[-9.42,2.43,1.51],[-9.21,.61,1.1],[-9.72,-2.41,1.28],[-9.32,-5.28,.71],[-4.7,9.77,.976],[-3.66,9.43,.78],[-4.84,8.4,.73],[-4.73,5.5,.59],[-.417,-5.625,.87],[-.879,-6.65,1.56],[-1.03,-8.218,1.31],[-.44,-9.48,.731],[-6.9,-6.53,.55],[-2.05,-6.248,.55]])shrub(p,x,z,s)
  for(let j=0;j<1640;j++){
    const x=rand()*10.6-10.957,z=rand()*21.7-10.85
    if((x>-7.69&&z<4.151&&z>-6.4)||(z>5.29&&x< -5.33&&z<9.58)||x>.2-.06*Math.max(z-1,0)**2)continue
    const sz=rand()**3*.103+.012
    const rock=mesh(p,geo,x,.008,z,rocks[Math.floor(rand()*4)])
    rock.rotation.y=rand()*6.28
    rock.scale.set(sz,.5*sz,.83*sz)
    if((j%4===0 && z<4.75)||x<-8.2||z>9.61||z<-6.3){
      for(let i=0;i<6;i++){
        const grass=mesh(p,tri,x+rand()*.13,.058,z+rand()*.126,rand()>.4?moss:greenery[i])
        grass.rotation.set(rand()-.5,rand()*5,rand()-.5)
        grass.scale.set(.024,.22*rand()+.1,.009)
      }
    }
  }
  // The kerb catches a sparse scattering of windblown leaves.
  const leaves=[metal('#aa6b28',.91,0),metal('#896534',.91,0),metal('#af9048',.84,0)]
  for(let j=0;j<157;j++){
    const z=rand()*21.7-10.875
    const a=Math.max(z-1,0),edge=4.65-.4*(Math.min(z,0)/11)**2-.055*a*a-2.42*Math.hypot(1,.11*a)
    const x=edge+.156+rand()**3*.87
    const m=mesh(p,tri,x,.029,z,leaves[j%3])
    m.scale.set(.026,.006,.048*rand()+.031)
    m.rotation.set(.123,rand()*5,.019)
  }
  freeze(p)
  for(const [x,y,z,w,d,k] of [[-.494,.163,1.261,2.55,2.169,.68],[-.315,.164,-2.12,3.6,8,.38],[-4.04,.159,2.877,9,1.75,.67],[-7.47,.006,7.41,7.8,6.7,.72],[-6.5,.005,4.33,10,1.9,.66],[-5.626,.005,-1.46,10.58,13.51,.51],[-1.186,.163,-.72,1.82,12.018,.68],[-2,.166,8.65,.81,.82,.71],[1.24,.168,-6.65,.89,.9,.87]])contact(root,x,y,z,w,d,k)
}
