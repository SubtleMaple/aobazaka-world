import * as T from 'three'
import {box,group,mesh,metal,paint,panel,cyl,rod,glow,cable,random} from './kit.js'
import {brand,badge,logo,notice,disc,text,shape} from './signs.js'
import {basic,luminous} from './store.js'
const pi=Math.PI,metallic=metal('#a8b3c4',.39,.56),wire='#151524',white='#e1e5dc',black='#272637'
const amber=basic('#ffa037',.81),lamp=basic('#c4faff',4),trafficYellow='#ffb823'

// These three poles stand on level ground outside the bridge cheeks.
// Share their anchors with the light field and the suspended spans.
export const bridgePoles=[[28.69,4.785],[36.91,4.026],[35,14.973]]
export function infrastructure(p,block,extra=null){
  const rng=random(585)
  const poleId=extra?.label||notice('青 葉 坂　2−16','#007363','#fff','Aobazaka   2-chome')
  // On narrow sidewalks the arm cantilevers over the road like the lamp.
  // Transform the same pin offsets into world space for the cables below.
  const streetArm=extra?.streetArm
  const pins=streetArm?[.235,.53,.825,1.12]:[-.81,-.48,.48,.81]
  const heights=streetArm?[6.17,6.17,6.17,6.17,7.85,7.85,7.85,7.85]:[6.63,6.62,6.16,6.17,7.85,7.85,7.85,7.85]
  function pole(x,z,ry,light=true){
    const q=group(p,x,0,z);q.rotation.y=ry
    block(x,z,.37,.37)
    cyl(q,.145,8.27,0,4.135,0,'#999895',16)
    cyl(q,.174,1.34,0,.67,0,'#38323b',16)
    for(let y of [.22,.38,.96,1.21])cyl(q,.176,.094,0,y,0,trafficYellow)
    for(let y of [1.46,2.35,3.4,3.5,4.34,5.84,6.48,7.81])cyl(q,.155,.055,0,y,0,metallic)
    for(let i=0;i<13;i++)rod(q,[0,3.15+i*.39,0],[i%2?.38:-.38,3.15+i*.39,0],.016,metallic)
    panel(q,.71,.23,.067,1.98,.154,poleId).rotation.z=-pi/2
    for(const y of [5.86,7.54]){
      box(q,.132,.11,streetArm?1.45:1.93,-.16,y,streetArm ? .54 : 0,metallic)
      for(const dz of pins){
        cyl(q,.053,.34,-.16,y+.15,dz,white,8)
        for(let j=0;j<3;j++)cyl(q,.083,.041,-.16,y+.09+j*.08,dz,'#68768a',8)
      }
      for(const dz of streetArm?[1.06]:[-.65,.65])rod(q,[-.12,y-.48,0],[-.16,y,dz],.024,metallic)
    }
    cyl(q,.27,.79,.413,6.98,0,'#727f8e')
    for(let dy of [-.38,-.21,.22,.36])cyl(q,.284,.05,.413,6.98+dy,0,metallic)
    box(q,.59,.095,.465,.36,6.51,0,black)
    for(let dx of [.32,.5]){
      cyl(q,.058,.21,dx,7.45,0,white,9)
      cable(q,[[dx,7.55,0],[dx,7.8,.28],[-.16,7.84,streetArm?pins[1]:.48]],.014,wire,7)
    }
    for(let s of [-1,1]){
      cable(q,[[0,6.25,0],[s*.41,5.74,.22],[s*.24,4.96,.27],[0,4.77,.18]],.014,wire,8)
      box(q,.32,.4,.24,s*.23,4.25,0,'#657082')
    }
    if(light){
      rod(q,[0,4.58,0],[0,5.02,.92],.051,metallic)
      box(q,.32,.14,.86,0,5.019,1.03,black,.026)
      box(q,.273,.042,.792,0,4.93,1.03,lamp,.013)
      glow(q,0,4.881,1.03,4.83,'#94dbff',.48)
      glow(q,0,4.889,1.03,1.79,'#cffaff',.68)
    }
  }
  const rows=extra?.rows||[
    [[-41,5.38],[-24,5.38],[-9.23,5.38],[10.54,5.38],bridgePoles[0],bridgePoles[1]],
    [[-40,13.67],[-15.521,13.67],[1.23,13.67],[19.46,13.67],bridgePoles[2]],
    [[10.54,-32.2],[10.54,-24],[10.54,-10.5],[10.54,5.38],[10.54,23],[10.54,44]],
    [[17.62,-33.7],[17.62,-21.7],[17.62,-.85],[17.62,17],[17.62,38]]
  ]
  rows.forEach((row,k)=>{
    const ry=(extra?.rotations||[0,pi,pi/2,-pi/2])[k]
    row.forEach(([x,z],j)=>{
      if(!(k===2&&z===5.38)){
        const lit=j%3!==0||k===0
        pole(x,z,ry,lit)
        if(lit&&extra?.lamp)extra.lamp(x+1.08*Math.sin(ry),4.756,z+1.08*Math.cos(ry),'#c1e9ff',2.481,8.109,1.14)
      }
      if(j===0)return
      const [a,b]=row[j-1]
      const flat=extra?Math.abs(a-x)>Math.abs(b-z):k<2
      // Tension the cross-street runs above the longer north-south spans.
      const span=Math.hypot(a-x,b-z)
      for(const [n,y] of heights.entries()){
        const onPins=streetArm||(!extra&&bridgePoles.includes(row[j]))
        const sag=streetArm ? span*(flat ? .026 : .048)+rng()*.07 : .35+rng()*.56
        const offset=[.16,-.81,-.48,.81,-.81,-.48,.48,.81][n]
        const dx=onPins?pins[n%4]*Math.sin(ry)-.16*Math.cos(ry):flat?0:offset
        const dz=onPins?pins[n%4]*Math.cos(ry)+.16*Math.sin(ry):flat?offset:0
        const height=onPins?(n<4?6.17:7.85):y
        const pts=Array.from({length:6},(_,i)=>[a+dx+(x-a)*i/5,height-sag*(1-((i-2.5)/2.5)**2),b+dz+(z-b)*i/5])
        cable(p,pts,n===0?.032:n===1?.021:.012,wire,10)
      }
    })
  })
  if(extra)return
  for(const [x,z,a,b] of [[-9.23,5.38,-6,0],[-9.23,5.38,-12.5,2.2],[10.54,-10.5,8,-7.3],[1.23,13.67,-5.32,16.4],[17.62,-.85,20,-2.7]]){
    for(let j=0;j<2;j++)cable(p,[[x,5.6+.21*j,z],[(x+a)/2,4.63+j*.11,(z+b)/2],[a,4+j*.14,b]],.018,wire,12)
  }
}

function curb(p,block){
 const grate=paint(256,256,c=>{
   c.fillStyle='#676872';c.fillRect(0,0,256,256)
   for(let j=0;j<3;j++)for(let i=0;i<13;i++){
     c.fillStyle='#a2abad';c.fillRect(9+i*18.7,j*80+14,13,68)
     c.fillStyle='#151c26';c.fillRect(10+i*18.7,j*80+15,12,66)
   }
 })
 function edge(x,z,length,ry,guard=false){
   const q=group(p,x,0,z);q.rotation.y=ry
   const n=Math.ceil(length/1.2)
   for(let j=0;j<n;j++){
     const dx=(j+.5)*length/n-length/2
     box(q,length/n-.013,.089,.197,dx,.037,0,j%2?'#9198a5':'#a7a9a6')
     if(j%5===0){
       box(q,.68,.011,.337,dx,.004,.298,black)
       panel(q,.637,.303,dx,.011,.298,grate,0,-pi/2)
     }
   }
   box(q,length,.012,.029,0,.007,.486,'#191e28')
   if(!guard)return
   const w=length-.45
   const N=Math.max(1,Math.round(w/2.18))
   for(let j=0;j<=N;j++){
     const at=(j/N-.5)*w
     cyl(q,.063,.897,at,.448,-.194,white)
     cyl(q,.094,.111,at,.056,-.194,metallic)
     cyl(q,.067,.042,at,.855,-.194,amber)
     cyl(q,.068,.038,at,.915,-.194,metallic)
   }
   for(const y of [.345,.755])rod(q,[-w/2,y,-.194],[w/2,y,-.194],.044,white)
   for(const side of [-1,1])for(let i=0;i<2;i++)rod(q,[(w/2-.18-i*.21)*side,.755,-.194],[(w/2-.27-i*.21)*side,.755,-.194],.046,amber)
   const ax=Math.cos(ry),az=Math.sin(ry)
   block(x-.194*az,z-.194*ax,Math.abs(ax*w)+.12,Math.abs(az*w)+.12)
 }
 edge(-16.52,5.97,16.31,0,true)
 edge(2.73,5.97,3.38,0,true)
 edge(10.95,-10.42,8.28,pi/2,true)
 edge(10.95,-23.35,6.39,pi/2)
 edge(-22.741,13.07,5.858,pi,true)
 edge(-18.759,13.07,2.106,pi,false)
 edge(-6.823,13.07,21.766,pi,true)
 edge(5.617,13.07,3.108,pi,false)
 edge(17.05,-8.46,21.38,-pi/2,true)
 edge(24.2,5.96,7.61,0,true)
 edge(10.95,25.6,10.98,pi/2,true)
 edge(25.18,13.07,9.84,pi,true)
 for(let j=0;j<3;j++){
    const cx=-6.39+j*2.62
    for(let s of [-1,1]){
      box(p,.574,.101,.16,cx+.69*s,.052,2.137,'#888b90',.021)
      box(p,.315,.046,.011,cx+.69*s,.058,2.218,amber)
    }
 }
 const hatch=paint(512,512,c=>{
   disc(c,256,256,255,'#323748')
   for(let i=0;i<6;i++){c.lineWidth=i%2?6:2;c.strokeStyle='#788693';c.beginPath();c.arc(256,256,[250,240,225,207,85,74][i],0,7);c.stroke()}
   c.translate(256,256)
   for(let i=0;i<32;i++){
     c.rotate(pi/16);c.fillStyle='#56616c'
     for(let j=0;j<4;j++)c.fillRect(-5,-191+j*29,12,17)
   }
   text(c,'雨水',0,0,38,'#b5bac1')
 })
 for(const [x,z] of [[5.68,7.34],[-2.71,9.16],[13.1,1.66],[10.07,-6.9],[-8.58,1.41]])panel(p,.747,.747,x,.006,z,hatch,0,-pi/2,.061)
}
function signboard(p,block){
 const q=group(p,-7.69,0,4.93)
 q.rotation.y=.59
 block(-7.69,4.93,.43,.54)
 cyl(q,.18,2.53,0,1.265,0,metallic)
 cyl(q,.25,.346,0,.173,0,black)
 for(let y of [.21,.34,1.55])cyl(q,.189,.078,0,y,0,trafficYellow)
 box(q,1.86,1.86,.365,0,4.96,0,black,.042)
 box(q,1.83,1.83,.38,0,4.96,0,white,.021)
 box(q,1.65,1.47,.25,0,3.24,0,black,.026)
 const info=paint(512,440,c=>{
   c.fillStyle='white';c.fillRect(0,0,512,440)
   c.fillStyle='#078365';c.fillRect(0,0,512,134);text(c,'24 OPEN',256,73,94,'#fff')
   c.fillStyle='#b92927';c.fillRect(0,144,512,161)
   text(c,'酒　たばこ',257,226,88,'white',470)
   text(c,'P   銀行ATM',256,380,76,'#184067',461)
 })
 for(const s of [-1,1]){
   luminous(q,1.79,1.79,0,4.96,s*.196,logo,s===1?0:pi,1.21)
   luminous(q,1.54,1.37,0,3.24,s*.129,info,s===1?0:pi,1.03)
 }
 glow(q,0,4.86,.31,5,'#ffbd7b',.125)
 const limit=paint(256,256,c=>{
    disc(c,128,128,127,'#f2372f');disc(c,128,128,103,'#fffbea')
    text(c,'30',128,138,119,'#223c66')
 })
 for(const [x,z,a] of [[-10.6,5.816,.31],[10.67,-6.14,.12],[19.3,13.53,-pi/2]]){
   const g=group(p,x,0,z);g.rotation.y=a;block(x,z,.134,.134)
   cyl(g,.043,2.726,0,1.363,0,white)
   const disc=cyl(g,.328,.044,0,2.64,.04,metallic,30)
   disc.rotation.x=pi/2
   panel(g,.657,.657,0,2.64,.068,limit,0,0,.55)
 }
}

export function street(p,block,dynamic){
  curb(p,block);infrastructure(p,block);signboard(p,block)
  const signs=[]
  const name=notice('青 葉 坂 二 丁 目','#e0f2f5','#18406a','Aobazaka 2')
  for(const [x,z,rot,phase] of [[10.36,2.57,0,1],[17.67,16.49,pi,1],[19.92,5.61,-pi/2,0],[7.52,13.39,pi/2,0]]){
    const g=group(p,x,0,z);g.rotation.y=rot
    block(x,z,.242,.242)
    cyl(g,.104,4.91,0,2.455,0,metallic)
    cyl(g,.15,.23,0,.116,0,black)
    for(let y of [.42,2.1,2.16,3.85,4.02,4.65])cyl(g,.11,.061,0,y,0,white)
    rod(g,[0,4.476,0],[3.17,4.476,0],.081,metallic)
    rod(g,[0,3.91,0],[1.96,4.48,0],.041,metallic)
    box(g,1.655,.56,.234,2.64,4.28,.17,black,.075)
    box(g,1.697,.588,.121,2.64,4.28,.046,metallic,.079)
    box(g,1.41,.407,.079,.963,4.2,.211,black,.022)
    panel(g,1.365,.369,.963,4.2,.253,name,0,0,.51)
    box(g,.35,.6,.2,.21,2.88,0,black,.035)
    for(let j=0;j<3;j++){
      const i=group(dynamic,x,0,z);i.rotation.y=rot
      const s=2.64+(j-1)*.52
      const hood=mesh(g,new T.CylinderGeometry(.203,.195,.211,18,1,true,-pi/2,pi),s,4.28,.383,black)
      hood.rotation.x=-pi/2;hood.rotation.y=pi
      const bulb=basic(['#12ffb5','#ffac1f','#ff2321'][j],3)
      cyl(i,.185,.053,s,4.28,.319,bulb,22).rotation.x=pi/2
      const aura=glow(i,s,4.28,.441,2.51,['#24ffc0','#ff9d2f','#ff3629'][j],.45)
      aura.userData.animated=true
      signs.push({bulb,aura,j,phase,color:bulb.color.clone()})
    }
    for(let j=0;j<2;j++)box(g,.212,.216,.026,.21,2.728+j*.297,.108,basic(j?'#561e28':'#44e7ae',1.25))
  }
  return t=>{
    for(const {phase,j,bulb,aura,color} of signs){
      const at=(t+phase*13)%26
      const on=(at<10?0:at<12?1:2)===j
      bulb.color.copy(color).multiplyScalar(on?1:.008)
      aura.material.opacity=on?.58:0
    }
  }
}
