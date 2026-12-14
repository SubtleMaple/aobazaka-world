import * as THREE from 'three'
import { group, box, solid, cyl, rod, shade, paint, panel, random } from './kit.js'
import { pot, bush } from './plants.js'

const pi=Math.PI
const timber=['#956f50','#b98e61','#a67c57','#aa855e','#b2906a']
const ash=['#a29f94','#a8a49b','#b6afa2','#9f9995','#a99f9a']
const greens=['#3e6949','#769142','#619149','#98b34b','#548451']
const masonry='#938b85', metal='#574d48'
const strip=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)
function rock(p,x,y,z,w,h,d,col,r=0) {
  const stone=solid(p,new THREE.IcosahedronGeometry(1,0),x,y,z,col,false)
  stone.scale.set(w,h,d)
  stone.rotation.set(.13,r,.17)
}
function sedge(p,x,y,z,h,rng){
  for(let i=0;i<14;i++) {
    const a=2.4*i
    const ht=h*(.31+rng()*.47),r=(h-ht)*.67
    const leaf=solid(p,new THREE.OctahedronGeometry(1),x+r*Math.sin(a),y+ht*.46,z+r*Math.cos(a),greens[i%5],false)
    leaf.scale.set(h*.072,Math.hypot(ht*.52,r),h*.034)
    leaf.rotation.order='YXZ'
    leaf.rotation.set(Math.atan2(r,ht*.46),a,0)
  }
}

// A timber screen set on a low, staggered block base. Leave the door landing open.
function screen(p,x,z,angle,length,bays,heights,corner=false){
  const g=group(p,x,0,z)
  g.rotation.y=angle
  const bw=length/bays
  for(let i=0;i<=bays;i++){
    if(i===0&&corner) continue
    const h=Math.max(heights[i-1]??0,heights[i]??0)
    const a=i*bw
    box(g,.112,h,.119,a,h/2,0,'#866d58')
    strip(g,.135,.06,.135,a,h+.017,0,metal)
    box(g,.153,.41,.149,a,.205,0,'#a59b8d')
    strip(g,.173,.047,.168,a,.432,0,'#c3b8a5')
  }
  for(let i=0;i<bays;i++){
    const cx=(i+.5)*bw,h=heights[i]
    const dx=(bw-.146)/4
    for(let j=0;j<2;j++) for(let k=0;k<4+j;k++){
      const part=(k===0||k===4)&&j===1
      const left=Math.max(k-.5*j,0)
      const width=part?dx*.5:dx
      strip(g,width-.006,.172,.115,i*bw+.073+dx*left+width*.5,.088+j*.177,0,ash[(i+j*2+k)%5])
    }
    box(g,bw-.128,.055,.14,cx,.381,0,'#c0b4a3')
    const n=Math.round(bw/.108)
    for(let k=1;k<n;k++) strip(g,.067,h-.474,.024,i*bw+k*bw/n,.5*h+.204,0,timber[(i+k)%5])
    for(const y of [.453,h-.089]) strip(g,bw-.097,.047,.079,cx,y,0,'#785e4c')
    box(g,bw-.083,.043,.096,cx,h-.041,0,'#a88259')
  }
}

function wicket(p){
  const g=group(p,4.47,0,3.735)
  for(const x of [0,1.225,2.208]){
    if(x<2) {
      box(g,.119,1.079,.114,x,.539,0,'#886443')
      box(g,.152,.228,.153,x,.114,0,masonry)
      strip(g,.143,.042,.141,x,1.073,0,'#514947')
    }
    for(const y of [.296,.84])strip(g,.123,.053,.121,x,y,0,'#594634')
  }
  for(const [start,w,n] of [[.062,1.102,9],[1.309,.891,7]]){
    for(const y of [.252,.81]) strip(g,w,.075,.046,start+w/2,y,-.027,'#8f6a49')
    for(let i=0;i<n;i++){
      const x=start+(i+.5)*w/n,h=.932+.046*Math.cos(i*pi*2/n)
      box(g,.078,h-.065,.041,x,(h+.065)/2,.014,timber[(i+2)%5],false)
      strip(g,.083,.021,.046,x,h,.014,'#c7a477')
    }
  }
  strip(g,.91,.058,.067,1.76,.966,-.04,'#a78156')
  strip(g,1.012,.046,.035,1.759,.524,-.055,'#8a6849').rotation.z=.654
  for(const y of [.25,.811]){
    box(g,.22,.052,.017,1.29,y,.053,metal)
    cyl(g,.02,.093,1.295,y,.067,metal,8,false)
  }
  box(g,.207,.076,.021,2.116,.729,.053,metal)
  rod(g,[2.051,.726,.044],[2.051,.726,.103],.029,'#b89155')
}

// Tobi-ishi, cut as uneven polygons and turned across the direction of travel.
function path(p,rng){
  const gravel=paint(448,1664,(c,w,h)=>{
    c.fillStyle='#bcb7a3';c.fillRect(0,0,w,h)
    for(let i=0;i<17000;i++){
      c.fillStyle=['#e4dac6','#8a877b','#968c7e','#fff7d7'][i%4]
      c.globalAlpha=.22+rng()*.34
      c.beginPath()
      c.ellipse(rng()*w,rng()*h,1+rng()*3,1+rng()*1.7,rng()*pi,0,pi*2)
      c.fill()
    }
  })
  panel(p,2.264,9.667,5.528,.009,-1.155,gravel,0,-pi/2)
  strip(p,.079,.054,9.678,4.44,.027,-1.155,'#968b7a')
  const route=[[6.139,3.384],[6.199,2.893],[6.156,2.438],[6.212,1.959],[6.173,1.463],[6.185,.964],
    [6.061,.487],[5.78,.092],[5.396,-.247],[5.204,-.716],[5.191,-1.214],[5.083,-1.693],[4.932,-2.19],
    [4.953,-2.688],[5.04,-3.179],[5.148,-3.635],[5.086,-4.113],[4.912,-4.593],[4.789,-5.1],[4.506,-5.509]]
  route.forEach(([x,z],i)=>{
    const shape=new THREE.Shape()
    const phase=rng()*pi
    for(let k=0;k<9;k++){
      const a=k*pi*2/9+phase,r=.86+rng()*.205
      const u=.326*Math.cos(a)*r,v=.229*Math.sin(a)*r
      if(k===0) shape.moveTo(u,v)
      else shape.lineTo(u,v)
    }
    shape.closePath()
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.029,bevelEnabled:true,bevelSize:.012,bevelThickness:.009,bevelSegments:1})
    const tile=solid(p,geo,x,.022,z,ash[(i*3)%5],true,49)
    tile.rotation.order='YXZ'
    tile.rotation.x=-pi/2
    const [nx,nz]=route[Math.min(i+1,route.length-1)]
    tile.rotation.y=i===route.length-1?-1:Math.atan2(x-nx,z-nz)+.42*(rng()-.5)
  })
}

function flowerBed(p,rng){
  const g=group(p,5.15,0,1.88)
  strip(g,1.153,.117,2.67,0,.06,0,'#755b44')
  for(const s of [-1,1]){
    for(let j=0;j<10;j++) box(g,.104,.156,.261,.571*s,.078,(j-4.5)*.266,j%3?'#ad7155':'#bc7e5f',false)
    for(let j=0;j<5;j++) box(g,.243,.156,.11,(j-2)*.248,.078,1.3875*s,j%3?'#c58b68':'#b27755',false)
  }
  for(let i=0;i<44;i++){
    const x=rng()-.5,z=(rng()-.5)*2.58
    if(i%3===0) sedge(g,x,.117,z,.14+rng()*.19,rng)
    else rock(g,x,.126,z,.039,.023,.055,i%2?'#c2a57b':'#a5835f',i)
  }
  bush(g,-.155,.11,-.934,.593,997)
  for(const [x,z,h,kind,seed] of [[.247,-.711,.446,'fern',933],[-.303,-.255,.66,'hydrangea',159],
    [-.236,.378,.835,'hydrangea',193],[.213,.52,.446,'fern',133],[.206,.944,.821,'hydrangea',323],[-.257,1.035,.55,'daisy',465]]){
    const plant=pot(g,x,.12,z,h,kind,seed)
    // Bury just the vessel, leaving the complete plant above the soil.
    plant.position.y-=h*(kind==='fern'?.309:.288)
  }
}


// Small stone water basin, bamboo spout, mossy granite and a standing lantern.
function waterGarden(p,rng) {
  const g=group(p,5.932,.011,-2.478)
  const granite='#908d80', sand='#a9a090'
  function taper(parent,y,top,bottom,height,col,n=8){
    return solid(parent,new THREE.CylinderGeometry(top,bottom,height,n),0,y,0,col,false)
  }
  shade(g,1.343,1.622,0,.006,.042,.33)
  taper(g,.181,.361,.269,.355,granite,12)
  cyl(g,.365,.054,0,.371,0,sand,12)
  cyl(g,.286,.008,0,.403,0,'#545753',16,false)
  cyl(g,.258,.009,0,.407,0,'#67948c',16,false)
  for(let i=0;i<5;i++){
    const a=i*.813
    strip(g,.033+.04*rng(),.002,.009,.152*Math.cos(a),.413,.152*Math.sin(a),'#b5cec0').rotation.y=a*.221
  }
  cyl(g,.063,.891,.408,.447,-.061,'#989451',10)
  for(const y of [.229,.468,.709,.886]) cyl(g,.071,.025,.408,y,-.061,'#797342',10,false)
  rod(g,[.434,.729,-.061],[.049,.632,-.061],.048,'#a8a05e',10)
  rod(g,[.048,.632,-.061],[.043,.631,-.061],.031,'#645239',10)
  for(const f of [0,.04]){
    rod(g,[.358-f,.714-f*.25,-.061],[.331-f,.707-f*.25,-.061],.053,'#60543b',10)
  }
  const lamp=group(g,.055,0,-1.407)
  shade(lamp,1.064,.923,0,.004,0,.38)
  taper(lamp,.071,.263,.331,.142,granite,6)
  taper(lamp,.187,.114,.206,.119,sand)
  cyl(lamp,.101,.42,0,.422,0,granite,8,false)
  taper(lamp,.644,.241,.122,.126,sand)
  box(lamp,.393,.046,.393,0,.722,0,granite)
  strip(lamp,.283,.243,.283,0,.855,0,'#f4daa7')
  for(const s of [-1,1]){
    for(const t of [-1,1]) strip(lamp,.05,.266,.05,s*.14,.86,t*.14,'#807f73')
    for(const t of [-.043,.043]){
      strip(lamp,.013,.244,.016,t,.86,s*.145,'#9e8b70')
      strip(lamp,.016,.244,.013,s*.145,.86,t,'#9e8b70')
    }
  }
  box(lamp,.523,.064,.523,0,1.014,0,'#868377')
  taper(lamp,1.089,.206,.37,.102,'#a29c89',4).rotation.y=pi/4
  taper(lamp,1.183,.051,.207,.093,granite,4).rotation.y=pi/4
  rock(lamp,0,1.262,0,.086,.101,.085,sand)
  for(const [x,z,w,h,d] of [[-.083,.563,.273,.227,.259],[.304,.442,.154,.354,.185],[.057,-.521,.203,.207,.151],
    [.283,-.832,.249,.253,.315],[-.172,-.84,.172,.107,.228],[-.18,-1.883,.283,.22,.201],[.278,-1.961,.209,.346,.281]]){
    rock(g,x,.033,z,w,h,d,ash[Math.floor(rng()*5)],rng()*pi)
    rock(g,x,.055+h*.724,z,w*.727,h*.228,d*.622,'#829353',rng())
  }
  for(let i=0;i<33;i++){
    const x=.386-rng()*.694,z=rng()*3.683-2.865
    if(x*x+z*z<.16||x*x+(z+1.407)**2<.094) continue
    sedge(g,x,0,z,Math.min(.248+rng()*.417,(.655-x)*.99),rng)
  }
}

export function courtyard(parent){
  const p=group(parent)
  p.name='通り庭 ｜ 后院与侧庭'
  const rng=random(2928)
  screen(p,-4.845,-6.035,0,3.677,3,[.791,.791,.791])
  screen(p,.262,-6.035,0,6.416,5,[.776,.776,.776,1.086,1.206])
  screen(p,6.678,-6.035,-pi/2,9.77,8,[1.206,1.206,1.206,1.206,1.058,1.058,1.058,1.058],true)
  wicket(p)
  path(p,rng)
  flowerBed(p,rng)
  waterGarden(p,rng)
  for(const [x,z,h,kind,seed] of [
    [-4.421,-1.204,.616,'hydrangea',563],[-4.47,-1.561,.424,'fern',66],[-4.447,-1.897,.393,'daisy',371],
    [-3.638,-5.241,.634,'fern',253],[-3.164,-5.233,.47,'rose',473],[-2.844,-5.245,.351,'succulent',73],
    [.614,-5.222,.642,'monstera',963],[1.03,-5.215,.442,'daisy',26],[2.911,-5.188,.618,'rose',412],
    [3.27,-5.21,.436,'succulent',16],[3.545,-5.245,.445,'fern',92],
    [4.73,-1.183,.44,'daisy',807],[4.763,-.871,.445,'fern',73]
  ]){
    const plant=pot(p,x,0,z,h,kind,seed)
    plant.rotation.y=z< -5?pi:-pi/2
    shade(p,h*.752,h*.661,x,0,z,.473)
  }
  for(const [x,z,h] of [[5.858,-5.535,.695],[6.045,-.955,.631],[4.828,-.238,.457]]){
    bush(p,x,.008,z,h,Math.floor(425*rng()))
  }
  return p
}


