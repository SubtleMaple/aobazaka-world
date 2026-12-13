import {box,cyl,group,paint,panel,HALF,metal} from '../kit.js'
import {text,circle,practical} from './graphics.js'

const faces=new Map(),edge=metal('#866844',.46,.42)
function dial(caption){
  if(faces.has(caption))return faces.get(caption)
  const t=paint(512,512,(c,w,h)=>{
    const fg='#233638'
    circle(c,256,256,256,'#e3dfc5')
    circle(c,256,256,242,fg)
    circle(c,256,256,239,'#fff4d6')
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30
      c.save();c.translate(256,256);c.rotate(a)
      c.fillStyle=fg
      if(i%5)c.fillRect(-1.4,-229,2.8,13)
      else c.fillRect(-4.6,-231,9.2,22)
      c.restore()
      if(i%5===0)text(c,String(i/5||12),256+171*Math.sin(a),260-171*Math.cos(a),50,fg,76,'center','Arial',800)
    }
    text(c,caption,256,176,17,'#794c2c',147)
    circle(c,256,256,11,'#ad4331')
  })
  faces.set(caption,t)
  return t
}
export function clockFace(ctx,parent,x,y,z,r=.42,angle=0,caption='青葉時計'){
  const p=group(parent,x,y,z);p.rotation.y=angle
  const rim=practical('#fff0bf',.252)
  cyl(p,r*1.134,r*.31,0,0,0,'#45392d',36).rotation.x=HALF
  cyl(p,r*1.071,r*.125,0,0,r*.145,edge,36).rotation.x=HALF
  cyl(p,r*.981,r*.043,0,0,r*.2,rim,36).rotation.x=HALF
  panel(p,r*2,r*2,0,0,r*.235,dial(caption),0,0,.362)
  p.updateWorldMatrix(true,false)
  const hands=group(ctx.root)
  p.matrixWorld.decompose(hands.position,hands.quaternion,hands.scale)
  const minute=group(hands),hour=group(hands)
  box(minute,.042*r,.932*r,.018*r,0,.367*r,.267*r,'#192326')
  box(hour,.074*r,.638*r,.024*r,0,.246*r,.298*r,'#262227')
  cyl(hands,.069*r,.051*r,0,0,.331*r,'#ab3028',12).rotation.x=HALF
  ctx.update.push(()=>{
    const t=ctx.climate.state.hour
    minute.rotation.z=-t*2*Math.PI
    hour.rotation.z=-t*Math.PI/6
  })
  ctx.range(hands,hands.position.x,hands.position.z,37)
  return p
}

