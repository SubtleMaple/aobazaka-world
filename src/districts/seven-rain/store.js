import * as T from 'three'
import {box,group,metal,paint,panel,cyl,mesh,rod,glow,freeze,surface,random,lamp} from './kit.js'
import {badge,brand,stripes,text,ads,bricks,logo,notice} from './signs.js'
const alloy=metal('#748085',.33,.67), edge='#333440', white='#faf4e3'
export const basic=(c,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(intensity)})
export function luminous(p,w,h,x,y,z,map,ry=0,brightness=1){
  const m=mesh(p,new T.PlaneGeometry(w,h),x,y,z,new T.MeshBasicMaterial({map,color:new T.Color().setScalar(brightness),alphaTest:.39}))
  m.rotation.y=ry
  return m
}
export function shop(p,block,dynamic,glass) {
  const pi=Math.PI
  const brick=surface('terracotta',0xffffff,.7,.05,bricks(),[1.95,.92])
  const wall='#ede0c9'
  // Shell, service side, open glazed L and lowered entrance threshold
  box(p,16.12,3.65,.18,0,1.825,-11.45,brick)
  box(p,.18,3.65,11.52,-7.96,1.825,-5.73,brick)
  box(p,.18,3.65,5.52,7.96,1.825,-8.78,brick)
  box(p,15.8,3.26,.036,0,1.63,-11.334,wall)
  box(p,.032,3.26,11.1,-7.853,1.63,-5.73,wall)
  box(p,.032,3.26,5.34,7.853,1.63,-8.665,wall)
  for(let [x,z,w,d] of [[-7.96,-5.72,.22,11.55],[7.96,-5.72,.22,11.55],[0,-11.46,16,.21],[-3.72,0,8.62,.19],[5.3,0,5.39,.19]])block(x,z,w,d)
  const ceiling=paint(512,512,c=>{
   c.fillStyle='#e6decf';c.fillRect(0,0,512,512);const r=random()
   for(let i=0;i<3800;i++){c.fillStyle='#69544140';c.fillRect(r()*512,r()*512,1+r()*2,1+r()*1.5)}
   c.strokeStyle='#998976';c.lineWidth=3;c.strokeRect(0,0,512,512)
  })
  box(p,16.2,.15,11.72,0,3.318,-5.69,surface('acoustic',0xffffff,.74,.02,ceiling,[.67,.67]))
  box(p,16.34,.55,11.81,0,3.67,-5.7,brick)
  box(p,16.49,.126,11.92,0,3.98,-5.7,alloy)
  const tube=basic('#fff8d9',2.6)
  for(let x of [-6.4,-3.2,0,3.2,6.4]){
    for(let i=0;i<4;i++){
      let z=-1.46-i*2.72
      box(p,.346,.071,2.31,x,3.195,z,'#b5b3a8')
      for(const dz of [-.832,.832])box(p,.226,.023,.102,x,3.237,z+dz,alloy)
      for(let dx of [-.076,.076])box(p,.093,.051,2.25,x+dx,3.14,z,tube)
    }
  }
  for(let x of [-4.75,1.6,4.74])for(let z of [-3.6,-8.8]){
    box(p,.73,.028,.77,x,3.234,z,'#a9a69d')
    box(p,.86,.052,.9,x,3.199,z,white)
    box(p,.76,.035,.8,x,3.164,z,'#706461')
    box(p,.66,.035,.7,x,3.15,z,'#e6dacf')
    for(let i=0;i<14;i++)box(p,.42,.022,.011,x,3.13,z-.2+i*.03,'#9b9584')
    cyl(p,.066,.027,x,3.235,z+1.26,'#a9a69d')
    cyl(p,.085,.052,x,3.2,z+1.26,white)
  }
  function pane(g,w,h,x,y,z){
    const win=mesh(g,new T.PlaneGeometry(w,h),x,y,z,glass)
    win.renderOrder=2
  }
  const frosting=paint(512,80,(c,w,h)=>{
    stripes(c,0,0,w,h)
  })
  function windows(g,start,end,n) {
    let step=(end-start)/n
    for(let i=0;i<=n;i++){
      const x=start+i*step
      box(g,.074,2.94,.135,x,1.47,0,edge)
      box(g,.048,2.88,.014,x,1.47,.074,alloy)
      if(i<n){
        pane(g,step-.04,2.63,x+step/2,1.59,0)
        panel(g,step-.06,.062,x+step/2,1.09,.011,frosting,0,0,.24)
      }
    }
    const w=end-start,x=(end+start)*.5
    box(g,w,.22,.21,x,.11,0,brick)
    for(let [y,h,d] of [[.239,.048,.243],[.3,.075,.14],[2.54,.065,.126],[2.88,.133,.16]])box(g,w,h,d,x,y,0,alloy)
    box(g,w,.2885,.213,x,3.09075,0,wall)
  }
  windows(p,-6.52,.56,4); windows(p,2.64,7.71,3)
  const side=group(p,7.96,0,0);side.rotation.y=pi/2;windows(side,.28,6.02,4)
  for(let x of [-7.3,7.88]){
    box(p,x<0?1.53:.475,3.24,.44,x,1.62,-.057,brick)
    box(p,x<0?1.54:.495,.164,.46,x,.082,-.057,alloy)
  }
  // Cantilevered fascia following the corner
  const lights=[]
  const ribbon=paint(128,256,(c,w,h)=>stripes(c,0,0,w,h))
  // The front box occupies the corner. The return meets its back at
  // z=0, while the luminous strip carries round the full outside face.
  // Stack the four layers edge to edge so their end caps cannot fight.
  const frontage=1.259,returnDepth=1.084,outside=7.96+returnDepth
  function awning(g,start,end,depth,center){
    const front=g===p,from=front?start:0
    const x=(start+end)/2,w=end-start
    for(const [lo,hi,over,mat] of [
      [2.899,3.026,0,'#e6dfc8'],[3.026,3.1,.044,alloy],
      [3.1,3.997,0,edge],[3.997,4.075,.03,alloy]
    ]){
      const to=front?end+over:end
      box(g,to-from,hi-lo,depth+over,(from+to)/2,(lo+hi)/2,(depth+over)/2,mat)
    }
    const m=luminous(g,w,.877,x,3.555,depth+.007,ribbon,0,1.34)
    lights.push(m.material)
    const qty=Math.round(w/1.6)
    for(let j=0;j<=qty;j++){
      const at=start+j*w/qty+(j===0?.018:j===qty?-.018:0)
      box(g,.025,.887,.021,at,3.551,depth+.009,'#d0c8b3')
    }
    const spots=Math.round((end-from)/1.6)
    for(let j=0;j<spots;j++){
      const at=from+(j+.5)*(end-from)/spots
      cyl(g,.134,.045,at,2.887,depth*.59,alloy,24)
      cyl(g,.11,.019,at,2.858,depth*.59,tube,24)
      glow(g,at,2.817,depth*.59,1.16,'#ffcd7d',.23)
    }
    box(g,1.57,1.54,.175,center,3.587,depth+.084,edge,.022)
    box(g,1.505,1.492,.177,center,3.587,depth+.093,white,.016)
    luminous(g,1.46,1.46,center,3.586,depth+.184,logo,0,1.18)
    glow(g,center,3.6,depth+.225,3.6,'#ffd996',.091)
  }
  awning(p,-8.19,outside,frontage,1.6)
  awning(side,-frontage,6.28,returnDepth,2.77)
  const word=paint(1000,190,(c,w,h)=>{
    c.fillStyle='#fffaea';c.fillRect(0,0,w,h)
    badge(c,19,15,160);text(c,'セブン-イレブン',570,67,92,'#007457',702)
    text(c,'青 葉 坂 二 丁 目 店     24 HOURS',579,151,43,'#514741',700)
  })
  box(p,4.19,.417,.24,1.6,2.713,.028,alloy)
  luminous(p,2.06,.382,1.6,2.708,.156,word,0,1.01)
  const atm=notice('銀行ATM','#cb192c','white','24時間ご利用いただけます')
  const packs=notice('宅急便','#ffe547','#302f22','お荷物の発送・受取り')
  for(let [i,t] of [atm,packs].entries())luminous(p,.913,.325,.078+3.043*i,2.706,.16,t,0,.89)
  box(p,4.22,.102,.224,1.6,2.455,.052,alloy)
  box(p,.198,.058,.102,1.6,2.451,.207,edge,.015)
  box(p,.025,.012,.016,1.6,2.443,.256,basic('#68ffd0',2))
  box(p,2.16,.018,.18,1.6,.009,0,alloy)
  for(let i=-2;i<=2;i++)box(p,2.1,.004,.011,1.6,.019,.031*i,edge)
  const slider=notice('◀   自動ドア  ▶','#007c66','white','AUTOMATIC DOOR')
  const caution=notice('足もと注意','#fff4ac','#a72314')
  const leaves=[]
  for(const dir of [-1,1]){
    const leaf=group(dynamic,1.6+dir*.516,0,.083);leaves.push(leaf)
    pane(leaf,1.016,2.32,0,1.21,0)
    for(let x of [-.497,.497])box(leaf,.044,2.387,.064,x,1.217,0,alloy)
    for(let y of [.099,2.344])box(leaf,1.027,.144,.076,0,y,0,alloy)
    for(const d of [-1,1]){
      const s=group(leaf);s.rotation.y=d<0?pi:0
      panel(s,.955,.084,0,1.09,.011,frosting,0,0,.12)
      panel(s,.361,.108,0,1.344,.011,slider,0,0,.23)
      panel(s,.24,.074,0,.318,.011,caution)
      panel(s,.193,.194,0,1.724,.012,logo,0,0,.17)
    }
    freeze(leaf)
  }
  const mat=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#171c24';c.fillRect(0,0,w,h)
    for(let j=10;j<h-10;j+=5){c.fillStyle='#365354';c.fillRect(14,j,996,3)}
    badge(c,398,109,222)
    text(c,'い ら っ し ゃ い ま せ',512,389,48,'#f7e7b8')
  })
  box(p,2.22,.019,1.12,1.6,.011,.708,'#15272c')
  panel(p,2.19,1.09,1.6,.022,.708,mat,0,-pi/2,.12)
  box(p,2.1,.018,.88,1.6,.011,-.62,'#404342')
  for(const [i,x,y,w] of [[3,-5.7,1.64,.71],[0,-2.07,1.717,.595],[1,-1.19,1.717,.595],[2,4.88,1.67,.67],[1,7.17,1.676,.592]]){
    box(p,w+.021,w*1.5+.025,.013,x,y,.023,white)
    panel(p,w,1.5*w,x,y,.033,ads[i],0,0,.27)
    panel(p,w,1.5*w,x,y,.012,ads[i],pi,0,.1)
  }
  for(const [i,x] of [[1,1.31],[3,4.86]])panel(side,.73,1.095,x,1.747,.024,ads[i],0,0,.27)
  let amount=0
  return function(t,dt,x,z) {
    const open=Math.abs(x-1.6)<1.63&&Math.abs(z)<2.36||t%39>34
    amount=T.MathUtils.clamp(amount+(open?2.02:-1.12)*dt,0,1)
    const shift=.982*amount*amount*(3-2*amount)
    leaves[0].position.x=1.084-shift;leaves[1].position.x=2.116+shift
    for(let m of lights)m.color.setScalar(1.26+.026*Math.sin(9.21*t)+.012*Math.cos(19.*t)-.15*Math.pow(Math.max(0,Math.cos(t*1.47)),124))
    return shift
  }
}