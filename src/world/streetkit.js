import * as T from 'three'
import {mesh,box,cyl,rod,group,paint,HALF,metal,cable} from '../kit.js'
import {board,practical,rectangle,text,line,arrow} from './graphics.js'

const charcoal='#31383a',lead=metal('#68797c',.431,.386),green='#325952'
const granite='#8f8e87',ivory='#dedbc9',black='#282e37',yellow='#e4b032'
const signal=practical('#ffd266',1.096),lit=practical('#fff6d8',1.51),cool=practical('#dbf0fc',1.221)
// Each block meets the next on a radial joint of constant width. A ring
// made of rectangles leaves triangular gaps or overlapping horizontal faces.
export function curbBlock(count,radius,height,depth,joint){
  const geo=new T.BoxGeometry(1,height,depth)
  const pos=geo.attributes.position
  const angle=Math.PI/count,slope=Math.tan(angle),gap=joint/Math.cos(angle)
  for(let i=0;i<pos.count;i++){
    const width=2*(radius+pos.getZ(i))*slope-gap
    pos.setX(i,pos.getX(i)*width)
  }
  geo.computeVertexNormals()
  return geo
}

const grilles=new Map()
function chain(h,w,color){
  const key=h+'|'+w+'|'+color
  if(grilles.has(key))return grilles.get(key)
  const t=paint(144,144,(c,W,H)=>{
    for(let i=-4;i<=8;i++){
      for(const s of [-1,1]){
        line(c,[[i*36-2,0],[i*36+s*144-2,144]],'#18252a',4.3)
        line(c,[[i*36,0],[i*36+s*144,144]],color,3.24)
      }
    }
  })
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.repeat.set(Math.ceil(w*2.3),Math.ceil(h*1.743))
  t.anisotropy=4
  // Mesh openings become subpixel at distance. The filtered alpha
  // represents the wire's coverage, including between mip levels.
  const m=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:.59})
  grilles.set(key,m);return m
}
export function chainFence(ctx,parent,site,w,h=1.652,tint=green,low=.243,label='道路柵'){
  const [x,y,z,q]=site
  const g=group(parent,x,y,z);g.rotation.y=q*HALF
  if(low)box(g,w,low,.173,0,low/2-.012,0,granite)
  const m=chain(h-low,w,tint===green?'#568477':'#a7adb0')
  mesh(g,new T.PlaneGeometry(w,h-low),0,(h+low)/2,0,m)
  for(const b of [low+.017,h])rod(g,[-w/2,b,0],[w/2,b,0],.03,tint,7)
  const n=Math.ceil(w/1.881)
  for(let i=0;i<=n;i++){
    const j=(i/n-.5)*w
    cyl(g,.033,h+.061,j,h*.5,0,tint,8)
    if(i%5===0)rod(g,[j,h*.566,0],[j,.09,-.43],.022,tint,6)
  }
  ctx.nav.local(site,label).block(0,0,w,.121,-.21,h+.063)
  return g
}
export function railFence(ctx,parent,site,w,tint=ivory,height=.799){
  const [x,y,z,q]=site
  const g=group(parent,x,y,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'歩道柵')
  const num=Math.ceil(w/2.172)
  for(let j=0;j<=num;j++){
    const x=w*(j/num-.5)
    cyl(g,.054,height,x,height/2,0,tint,9)
    cyl(g,.059,.049,x,height-.029,0,signal,10)
    cyl(g,.089,.056,x,.03,0,granite,10)
    if(j!==num){
      for(let k=1;k<5;k++)cyl(g,.018,.492,x+k*w/(num*5),height-.339,0,tint,6)
    }
  }
  for(const y of [height-.073,height-.575])rod(g,[-w/2,y,0],[w/2,y,0],.033,tint,9)
  n.rail(-w/2,0,w/2,0,.047,-.194,height+.077)
}
export function streetlamp(ctx,p,x,z,q=0,style=0,h=4.901){
  const site=[x,0,z,q],g=group(p,x,0,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'街灯')
  const tint=style===0?lead:green
  cyl(g,.092,h,x*0,h*.5,0,tint,10)
  for(const y of [.194,.727,.814,h-.954,h-.069])cyl(g,.117,.064,0,y,0,tint,10)
  cyl(g,.14,.826,0,.379,0,tint,9)
  const offset=style?.833:1.155
  cable(g,[[0,h-.623,0],[0,h+.034,.028],[0,h+.317,offset*.5],[0,h+.323,offset]],.049,tint,8)
  if(style!==0){
    cyl(g,.219,.062,0,h+.161,offset,charcoal)
    cyl(g,.178,.481,0,h-.099,offset,lit,12)
    cyl(g,.207,.069,0,h-.345,offset,charcoal,10)
    mesh(g,new T.ConeGeometry(.328,.172,12),0,h+.235,offset,tint)
    for(let i=0;i<6;i++)cyl(g,.014,.539,.173*Math.sin(i*1.047),h-.087,offset+.173*Math.cos(i*1.047),tint,5)
  }else{
    box(g,.372,.112,.809,0,h+.217,offset,lead,.047)
    box(g,.311,.054,.678,0,h+.15,offset,cool,.023)
    box(g,.302,.389,.11,0,h-1.897,.061,lead,.017)
    box(g,.277,.356,.096,0,h-1.897,.084,ivory)
    for(let j=0;j<4;j++)box(g,.154,.011,.027,0,h-1.837+j*.022,.127,black)
  }
  n.rail(0,0,0,0,.113,-.258,h+.313)
  const [u,v]=n.at(0,offset)
  ctx.lamp(u,h-.156,v,style?'#ffdc9a':'#bcddfd',style?2.1:2.69,style?6.83:8.227,1.223)
  return g
}
export function cone(p,x,z,amber=false,scale=1){
  const g=group(p,x,0,z);g.scale.setScalar(scale)
  const tint=amber?yellow:'#d0522c'
  box(g,.343,.033,.339,0,.016,0,charcoal,.017)
  cyl(g,.164,.083,0,.071,0,tint,13)
  mesh(g,new T.CylinderGeometry(.038,.151,.614,14),0,.411,0,tint)
  for(let j=0;j<2;j++)mesh(g,new T.CylinderGeometry(.093-j*.034,.109-j*.034,.076,14),0,.397+j*.174,0,ivory)
  cyl(g,.028,.026,0,.714,0,charcoal,10)
  return g
}
export function directions(ctx,parent,site,lines){
  const [x,y,z,q]=site
  const g=group(parent,x,y,z);g.rotation.y=q*HALF
  const pitch=.467,extra=Math.max(0,lines.length-2)*pitch
  cyl(g,.064,2.911+extra,0,1.443+extra/2,0,green,11)
  cyl(g,.136,.201,0,.096,0,granite,11)
  cyl(g,.098,.064,0,2.913+extra,0,yellow,9)
  for(const [i,[label,roman,angle,tint=green]] of lines.entries()){
    const texture=paint(768,196,(c,w,h)=>{
      rectangle(c,0,0,w,h,tint)
      const right=angle===0
      const center=right?294:467
      arrow(c,right?665:96,98,angle,'#fff2c4',114)
      text(c,label,center,78,83,'#fff5d7',496)
      text(c,roman,center,151,33,'#efdba4',508)
      rectangle(c,17,11,w-34,3,'#ffeec39e')
      rectangle(c,17,h-14,w-34,3,'#ffeec39e')
    })
    const h=2.617+extra-i*pitch
    cyl(g,.081,.089,0,h,0,lead,10)
    box(g,.413,.073,.047,0,h,.062,lead)
    board(g,1.576,.381,0,h,.094,texture,0,.331,false,green,.044)
  }
  ctx.nav.local(site,'案内標').rail(0,0,0,0,.152,-.143,2.876)
}

