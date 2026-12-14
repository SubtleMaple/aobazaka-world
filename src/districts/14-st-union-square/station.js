import * as T from 'three'
import {M,group,box,cyl,rod,cable,panel,paint,random,metal,lamp,surface} from './kit.js'
import {stripe,digits,art,placard,mosaic,hanging} from './graphics.js'

const half=Math.PI/2, hazard=stripe(), number=digits()
const enamel=metal('#26272a',.364,.44), structural=metal('#292b2c',.433,.59)
const grey=metal('#524f49',.51,.48), bolt=metal('#686663',.42,.58)
const ochre=metal('#b8772b',.45,.31),red=metal('#6b3225',.32,.095)
const bronze=metal('#ad8655',.42,.39), butter=lamp('#fff4df',3.8)
const rand=random(274)
const yfloor=1.14
export function brickwork() {
  const t=paint(1536,768,(c,w,h)=>{
    c.fillStyle='#918e82'; c.fillRect(0,0,w,h)
    for(let j=0;j<12;j++)for(let i=-1;i<13;i++){
      const x=128*i+64*(j%2),y=j*64
      c.fillStyle='#bab5a8';c.fillRect(x+1,y+1,126,62)
      c.fillStyle=['#e4e0d3','#dedbd0','#e4e2d8','#eae7db','#e4e2d8'][Math.floor(rand()*5)]
      c.fillRect(x+1.6,y+1.6,124.9,60.9)
      c.fillStyle='#f1f1e9';c.fillRect(x+2,y+2,123.5,1.2)
    }
  })
  const mat=surface('Glazed ivory ceramic','#faf5ec',.285,.038,t,[3.66,1.83],.0028)
  return mat
}
function architecture(g) {
  const glazed=brickwork()
  for(let i=0;i<2;i++){
    const w=i?8.53:27.6
    const wall=i?group(g,-13.554,0,-2.335):group(g,0,0,-6.35)
    if(i)wall.rotation.y=half
    // Keep the two holes in the tiled return wall completely open.
    const segments=i?[[-w/2,w/2]]:[[-13.8,3.55],[3.55,5.89],[5.89,10.64],[10.64,12.94],[12.94,13.8]]
    for(const [a,b] of segments){
      const x=(a+b)/2,len=b-a,lo=a===10.64?3.85:1.134,hi=a===3.55?5.27:6.043
      // End the concrete at the back of the tile. At the A2 opening the
      // exposed return otherwise has two finishes on the very same plane.
      box(wall,len,hi-lo,.2095,x,(lo+hi)/2,-.13875,M.concrete)
      box(wall,len,hi-lo,.036,x,(lo+hi)/2,-.016,glazed)
      if(lo<2)box(wall,len-.006,.194,.059,x,1.237,.009,structural)
      for(const [y,height,mat] of [[1.38,.056,grey],[4.217,.026,bronze],[4.289,.07,red],[4.457,.164,red],[4.58,.041,bronze],[4.694,.094,red],[5.931,.054,red]]){
        if(y>lo&&y<hi)box(wall,len,height,.046,x,y,.023,mat)
      }
      if(hi>6)box(wall,len-.01,.088,.315,x,5.999,-.09,grey)
    }
    const n=i?4:11
    for(let k=0;k<n;k++) {
      const x=-w/2+(k+.5)*w/n
      box(wall,.541,.642,.053,x,4.465,.051,red,.007)
      panel(wall,.496,.603,x,4.465,.079,number,0,0,.04)
    }
    if(i){
      placard(wall,-.44,3.294,.058,4.195,.83,mosaic())
      for(let k=0;k<2;k++)placard(wall,-2.063+k*2.85,2.167,.05,.645,.975,art(k))
    }
    for(const y of [5.158,5.286,5.43]) {
      if(i)rod(wall,[-w/2,y,.089],[w/2,y,.089],.042,grey,12)
      else for(const [a,b] of [[-13.8,3.52],[5.93,13.8]])rod(wall,[a,y,.089],[b,y,.089],.042,grey,12)
      for(let j=0;j<w-1;j+=1.678)if(i||j-w/2+.345<3.49||j-w/2+.345>5.99)box(wall,.052,.099,.13,j-w/2+.345,y,.06,bolt)
    }
  }
  // Ceramic name tablet and framed prints along the Broadway line platform.
  placard(g,-9.912,3.102,-6.246,3.865,.819,mosaic(),.065)
  for(const [j,x] of [[0,-12.528],[1,-6.277],[2,4.784]]){
    box(g,1.287,1.962,.091,x,2.677,-6.259,M.steel,.011)
    placard(g,x,2.677,-6.182,1.18,1.811,art(j),.12)
  }
  for(const x of [-7.39,-5.139,6.17,9.981,13.04]) {
    const a=x>6?3.792:2.12
    for(const d of [0,.081])rod(g,[x+d,a,-6.265],[x+d,5.38,-6.265],.026,bolt)
    box(g,.256,.38,.139,x+.04,a,-6.189,grey,.011)
    box(g,.221,.326,.034,x+.04,a,-6.104,bolt,.007)
    cyl(g,.032,.026,x+.12,a-.084,-6.079,M.black,12).rotation.x=half
  }
  for(let i=0;i<4;i++){
    const x=-13.264+.123*i
    rod(g,[x,1.327,-5.963],[x,5.694,-5.963],.047,grey)
    for(const y of [1.741,3.558,4.979])box(g,.129,.062,.39,x,y,-6.109,bolt)
  }
}
function seat(p,x,z,rot=0) {
  const g=group(p,x,1.142,z);g.rotation.y=rot
  for(const dx of [-1.324,0,1.324]){
    box(g,.139,.392,.148,dx,.208,0,enamel,.009)
    box(g,.318,.031,.384,dx,.021,0,M.iron,.005)
    box(g,.109,.088,.614,dx,.392,0,structural,.009)
    box(g,.085,.63,.082,dx,.621,-.266,structural,.013).rotation.x=-.138
  }
  for(let i=0;i<7;i++)box(g,3.367,.059,.07,0,.449,-.238+i*.083,M.black,.009)
  for(let i=0;i<5;i++)box(g,3.367,.064,.052,0,.553+i*.081,-.207-i*.015,M.black,.009)
  for(const dx of [-1.631,-.548,.548,1.631]){
    rod(g,[dx,.455,.21],[dx,.667,.158],.026,enamel,12)
    rod(g,[dx,.667,.158],[dx,.682,-.229],.026,enamel,12)
  }
}
function pillar(g,x,z,gold=false,mark=false) {
  const p=group(g,x,yfloor,z),m=gold?ochre:structural
  box(p,.118,4.196,.249,0,2.098,0,m,.006)
  for(const s of [-1,1])box(p,.302,4.196,.042,0,2.098,s*.132,m,.006)
  for(const y of [.034,4.164]){
    box(p,.49,.063,.479,0,y,0,m,.005)
    for(const i of [-1,1])for(const j of [-1,1])cyl(p,.033,.08,i*.198,y<1?.088:4.108,j*.181,bolt,6)
  }
  for(const s of [-1,1]){
    box(p,.016,.412,.291,s*.15,.269,0,m)
    box(p,.032,.489,.332,s*.151,3.86,0,m,.004)
    for(const y of [.151,.343,3.709,3.841,3.979])for(const z of [-.091,.091])
      cyl(p,.027,.035,s*.176,y,z,gold?M.bronze:bolt,6).rotation.z=half
  }
  if(mark){
    for(const s of [0,1]){
      const side=group(p);side.rotation.y=s*half
      box(side,.273,.983,.013,0,1.049,.157,enamel)
      panel(side,.232,.933,0,1.049,.166,hazard)
      const t=paint(160,349,c=>{
        c.fillStyle='#101215';c.fillRect(0,0,160,349)
        c.fillStyle='white';c.fillRect(0,16,160,4)
        c.textAlign='center';c.font='bold 131px Arial';c.fillText('14',80,153,149)
        c.font='bold 100px Arial';c.fillText('Q',80,248)
      })
      box(side,.332,.734,.046,0,2.401,.181,M.black,.004)
      panel(side,.319,.718,0,2.401,.207,t,0,0,.11)
    }
  }
}
function beam(p,x,z,l,angle=0,y=5.544,h=.45) {
  const q=group(p,x,y,z);q.rotation.y=angle
  box(q,l,h-.034,.072,0,0,0,structural,.003)
  for(const sign of [-1,1])box(q,l,.042,.327,0,sign*(h/2-.021),0,structural,.006)
  for(let i=0;i<Math.floor(l/1.25);i++){
    const dx=-l/2+.29+i*1.25
    box(q,.025,h-.069,.294,dx,0,0,structural)
    if(i%3===0){
      box(q,.314,h-.08,.099,dx,0,0,structural)
      for(const s of [-1,1])for(const t of [-1,1]){
        cyl(q,.027,.034,dx+s*.105,t*h*.245,.063,bolt,6).rotation.x=half
      }
    }
  }
}
function tube(p,x,z,w,y,angle=0) {
  const f=group(p,x,y,z);f.rotation.y=angle
  box(f,w,.096,.239,0,0,0,grey,.011)
  box(f,w-.057,.042,.247,0,-.044,0,M.steel,.006)
  for(const s of [-1,1]){
    rod(f,[-w*.49,-.081,s*.066],[w*.49,-.081,s*.066],.034,butter,14)
    for(const i of [-1,1])box(f,.061,.089,.094,s*(w/2-.062),-.068,i*.066,cast)
    rod(f,[w*.42*s,.042,0],[w*.42*s,5.334-y,0],.015,M.iron)
  }
}
const cast=metal('#807e77',.54,.23)
export function makeStation(g,openTrack=false) {
  architecture(g)
  seat(g,-9.513,-5.41)
  seat(g,-12.472,-2.523,half)
  const xs=[-13.38,-4.89,6.127,13.422]
  for(const [i,x] of xs.entries()){
    for(const z of [-6.065,.676])pillar(g,x,z,(i===1&&z>0)||(i===3&&z<0),z>0)
    beam(g,x,-2.626,7.508,half)
    if(i===0||i===2)tube(g,x,-2.641,4.799,5.138,half)
  }
  for(const z of [.676,-6.096]){
    for(const [a,b] of [[-13.392,-4.89],[6.127,13.422]]){
      beam(g,(a+b)/2,z,b-a,0)
      for(const dx of [-1,1])tube(g,(a+b)/2+dx*(b-a)/4,z,3.307,5.132)
    }
  }
  // Exposed middle bay over the switchback is left open for the cutaway.
  beam(g,-9.18,-3.786,8.27,0,5.537,.37)
  tube(g,-9.158,-3.79,5.389,5.094)
  for(let i=0;i<3;i++){
    const z=-3.637-.149*i
    rod(g,[-13.535,5.792,z],[-4.838,5.792,z],.058,grey)
    for(const x of [-13.223,-10.244,-6.78,-4.941])box(g,.08,.156,.143,x,5.811,z,bolt,.005)
  }
  for(const z of [-4.784]){
    beam(g,9.62,z,7.49,0,5.473,.278)
    tube(g,9.615,z,4.877,5.12)
  }
  for(const x of [6.469,6.792,11.969,12.28]){
    rod(g,[x,5.83,-6.315],[x,5.83,.625],.037,grey)
    for(const z of [-6.016,-4.796,.676])box(g,.13,.239,.085,x,5.745,z,bolt)
  }
  // Heavy lintel at the left-hand cut end of the track.
  const x=-13.43
  const end=group(g,x,0,6.242)
  box(end,.351,5.702,.303,0,2.492,0,structural,.009)
  box(end,.613,.163,.568,0,-.268,0,M.iron,.011)
  panel(end,.293,1.22,0,1.361,.155,hazard)
  beam(g,x,3.588,5.647,half)
  if(openTrack){
    // The through service needs clearance through the west cut, including the trucks.
    box(g,.218,1.328,4.348,-13.682,4.674,4.101,structural,.012)
    box(g,.218,4.365,.718,-13.682,1.829,5.924,structural,.009)
    box(g,.267,.115,3.71,-13.65,4.02,3.761,grey,.008)
    for(let i=0;i<4;i++){
      const y=4.268+i*.172
      rod(g,[-13.5,y,1.949],[-13.5,y,6.131],.048,grey)
    }
  }else{
    box(g,.218,5.872,4.348,-13.682,2.587,4.101,'#151617')
    for(let i=0;i<6;i++){
      const y=.69+i*.151
      rod(g,[-13.5,y,1.959],[-13.5,y,6.131],.048,grey)
    }
  }
  for(const y of [1.848,2.329,2.807])box(end,.384,.069,.375,0,y,0,M.iron,.006)
  hanging(g,-9.184,4.43,.665,7.014,'station',5.337)
  hanging(g,9.177,4.658,.656,4.171,'exit',5.337)
  for(const s of [-1,1]){
    const x=s===1?6.127:-4.89
    cable(g,[[x,.983,.512],[x+.196,1.277,.523],[x+.199,3.829,.508],[x+.181,4.91,.448],[x,5.315,.147]],.022,M.rubber,24)
  }
}
