import * as T from 'three'
import {box,mesh,cyl,group,freeze,paint,panel,glow,random,lamp,HALF,M} from '../kit.js'
import {badge,board,circle,text,practical} from '../world/graphics.js'

const mossy=['#384f31','#53663e','#5d7143','#66734a','#425739','#314f35']
const rock=['#605f57','#554f44','#6c665c','#666659','#636759']
const gold='#eba640',light=practical('#ffe5a9',2.34)
const grass=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
const rootMark='山道 ・ 山際'

export function slope(ctx,path,seed=927,treeLine=true){
  const {nav,garden:g}=ctx
  const r=random(seed),pick=pal=>pal[Math.floor(pal.length*r())]
  const xyz=[],rgb=[],idx=[]
  const n=6
  let row=0
  const vec=(a,b)=>new T.Vector2(b[1]-a[1],a[0]-b[0]).normalize()
  const dirs=path.map((pt,i)=>i===0?vec(pt,path[i+1]):i===path.length-1?vec(path[i-1],pt):
    vec(pt,path[i+1]).add(vec(path[i-1],pt)).normalize())
  for(let i=1;i<path.length;i++){
    const [x,z,h,d]=path[i-1],[X,Z,H,D]=path[i],len=Math.hypot(X-x,Z-z)
    const count=Math.ceil(len/.954)
    nav.rail(x,z,X,Z,.157,-.38,9,rootMark)
    for(let a=i===1?0:1;a<=count;a++){
      const t=a/count,v=dirs[i-1].clone().lerp(dirs[i],t).normalize()
      const u=x+(X-x)*t,w=z+(Z-z)*t
      const rise=h+(H-h)*t,breadth=d+(D-d)*t
      for(let j=0;j<=n;j++){
        const f=j/n,k=breadth*(j?f*f*.76+f*.24:0)+r()*.21
        let y=j?rise*(.14+.86*Math.sin(f*HALF))*(.78+r()*.25):-.27
        const px=u+v.x*k,pz=w+v.y*k
        const u0=(px-24.4)*.67267+(pz+62.808)*.73994
        const v0=-(px-24.4)*.73994+(pz+62.808)*.67267
        const inRoof=px>16&&pz< -58&&v0<.14&&v0> -21&&Math.abs(u0)<5.34
        if(inRoof)y=Math.max(6.96+y*.49,6.92)
        xyz.push(px,y,pz)
        rgb.push(...new T.Color(pick(j===1||r()<.38?rock:mossy)).toArray())
        if(j&&row){
          const q=row*(n+1)+j
          idx.push(q-n-2,q-1,q,q-n-2,q,q-n-1)
        }
        if(treeLine&&!inRoof){
          if(j===n||j===4&&r()<.63)g.tips(px,pz,5+r()*8,y-2.52)
          if(j===2&&r()<.24)g.pine(px,pz,6.4+r()*7.1,y-1.84,0,false)
          if(j===0&&r()<.27)g.tree(px,pz,3.2+r()*4.6,r()<.06?'maple':'green',-.22,0,false)
        }
        if(j===0&&!inRoof){
          if(r()<.55)g.shrub(px-.18*v.x,pz-.18*v.y,.76+r()*.89,.61+r())
          else g.stone(px,pz,.94+r()*.64,.68+r()*1.39)
        }
      }
      row++
    }
  }
  const terrain=new T.BufferGeometry()
  terrain.setIndex(idx)
  terrain.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  terrain.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  terrain.computeVertexNormals()
  const p=mesh(ctx.root,terrain,0,0,0,grass())
  p.name=rootMark
}
function tunnel(ctx){
  const r=random(5123)
  const x=24.4,z=-62.808,angle=-Math.atan(1.1)
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
  const p=group(ctx.root,x,0,z)
  p.rotation.y=angle
  p.name='山桜隧道'
  const nav=ctx.nav
  const rail=(a,b,u,v,d)=>nav.rail(...at(a,b),...at(u,v),d,-.24,9,'山桜隧道')
  const R=3.257,h=2.323,depth=18
  function boundary(j,d=0){return [(R+d)*Math.cos(Math.PI*j/20),h+(R+d)*Math.sin(Math.PI*j/20)]}
  const rockface=['#6d7069','#75726b','#60625e','#72736a','#8e897f']
  for(const u of [-1,1]){
    box(p,1.8,6.86,.88,u*(R+.9),3.4,-.464,M.concrete)
    box(p,.549,h+.1,.623,u*(R+.237),h/2,.084,'#686661')
    box(p,1.08,.327,.82,u*(R+.369),h-.04,.049,'#989587')
    for(let j=0;j<4;j++)box(p,.539,.49,.122,u*(R+.237),.268+.503*j,.39,rockface[j])
    box(p,.279,h+.1,depth,u*(R+.128),h*.5,-depth/2,'#5c605e')
    box(p,.371,.191,depth,u*(R-.173),.074,-depth/2,'#71746a')
    rail(u*R,0,u*R,-depth,.23)
    rail(u*R,0,u*5.96,0,.3)
    box(p,.034,.18,depth,u*(R-.013),.93,-depth/2,'#e6aa31')
    for(let j=0;j<8;j++){
      box(p,.022,.081,.244,u*(R-.044),1.27,-j*2.43,'#d9dcbb')
      box(p,.124,.18,.72,u*(R-.094),2.348,-j*2.43,light)
    }
    box(p,.127,.005,depth+3,u*2.121,.013,-depth/2+1.5,'#d8d4c1')
    for(let j=0;j<3;j++){
      const y=2.51+j*.934
      box(p,.228,.861,.127,u*(R+.879),y,.084,'#3b423f')
      box(p,.044,.817,.094,u*(R+.879),y,.138,'#bdbeb1')
    }
  }
  for(let j=0;j<20;j++){
    const t=Math.PI*(j+.5)/20
    const [a,b]=boundary(j),[A,B]=boundary(j+1)
    const span=Math.hypot(a-A,b-B)
    box(p,span+.032,.21,depth,(a+A)/2,(b+B)/2,-depth/2,'#5b5d5a').rotation.z=t-HALF
    // Radial joints let the adjoining stones share a single edge at both
    // radii. Rectangular stones overlapped along the inside of the arch.
    const stone=new T.Shape()
    stone.moveTo(...boundary(j,-.12))
    stone.lineTo(...boundary(j,.466))
    stone.lineTo(...boundary(j+1,.466))
    stone.lineTo(...boundary(j+1,-.12))
    stone.closePath()
    mesh(p,new T.ExtrudeGeometry(stone,{depth:.64,bevelEnabled:false}),
      0,0,-.184,rockface[Math.floor(r()*rockface.length)])
    const low=Math.min(b,B)+.234
    box(p,Math.abs(a-A)+.031,6.98-low,.826,(a+A)/2,(6.98+low)/2,-.413,M.concrete)
  }
  box(p,10.3,.281,1.27,0,6.957,-.364,'#86867b')
  box(p,10.19,.139,1.164,0,7.152,-.354,'#656760')
  // Progressively darker baffles prevent the far valley from glowing
  // through the bend from either side of the mountain.
  box(p,6.81,6.087,.233,0,3.01,-depth,'#0b1020')
  for(let j=0;j<8;j++){
    box(p,.107,.015,1.161,0,.009,-j*2.38+2.001,'#febc59')
    if(j%2)continue
    box(p,1.61,.147,.397,0,5.412,-.69-j*2.39,light)
  }
  board(p,2.43,.614,0,6.46,.141,badge('山 桜 隧 道','YAMAZAKURA  •  1967','#293734','#d1be89',{ratio:4.02,mincho:true}),0,.26)
  const [a,b]=at(.1,1.27)
  ctx.lamp(a,3.33,b,'#ffe5a4',2.91,7.99,1.45)
  rail(-R,.684,R,.684,.161)
  const marker=paint(512,512,c=>{
    circle(c,256,256,245,'#fdfae8');circle(c,256,256,237,'#b32f23')
    circle(c,256,256,191,'#fff8df');text(c,'20',253,270,264,'#23528b',323,'center','Arial')
  })
  cyl(p,.048,2.718,-3.292,1.35,1.109,'#878d88')
  panel(p,.663,.663,-3.292,2.48,1.161,marker,0,0,.116)
  for(let i=-2;i<=2;i++){
    const u=i*1.274,pitch=1.262/8
    for(const t of [-1,1])for(const s of [-1,1])
      box(p,.079,.767,.065,u+t*.408,.37,.826+s*.154,gold).rotation.x=-s*.349
    for(let j=0;j<8;j++){
      const x=u+(j-3.5)*pitch
      box(p,pitch,.175,.061,x,.689,.826,j%2?gold:'#373132')
      box(p,pitch-.004,.05,.012,x,.693,.859,j%2?'#ffda74':'#463a2d')
    }
    if(i%2===0){
      // Two rear uprights tie the sign into the striped barricade.
      // Keep the central flasher clear of both the lettering and posts.
      for(const s of [-1,1])box(p,.041,.531,.048,u+s*.356,.951,.808,'#6a6961')
      cyl(p,.036,.132,u,.838,.84,'#6a6961',10)
      cyl(p,.069,.039,u,.898,.84,'#383a38',12)
      cyl(p,.06,.104,u,.961,.84,lamp('#ff5527',2.97))
      glow(p,u,.958,.84,.73,'#ff592a',.42)
      board(p,1.037,.269,u,1.213,.839,badge(i?'通行止':'工事中','',i?'#faeee4':'#e9b447',i?'#a5372c':'#3d3432',{ratio:4}),0,.34)
    }
  }
  const [lx,lz]=at(-4.932,.356),[rx,rz]=at(4.932,.356)
  // There is a valley on the other side of the canal. The two banks
  // stay open to the sky even at the ends of the walk.
  slope(ctx,[[-73,-57,8,21],[-64,-59,7,23],[-50,-62,13,23],[-33,-63,9,25],[-15,-57,8,22],[-5,-58,11,28],[5,-63,10,22],[16,-66,8,19],[lx,lz,7.7,18]],81)
  slope(ctx,[[rx,rz,7.61,16],[30.02,-59.78,6.01,19],[34,-62,5.47,17],[37.991,-64.2,4,18]],831)
  slope(ctx,[[lx-1.237,lz-.812,7.91,17],[x+4.98,z-3.241,8.86,16],[rx+1.29,rz-1.528,7.53,14]],839,false)
  box(p,8.88,.7,6,0,6.6,-3.53,'#595c3c')
  for(let j=0;j<9;j++){
    const [a,b]=at(r()*10-5,r()*-1.5-.34)
    ctx.garden.shrub(a,b,1.45+r(),1.36+2.89*r(),6.979)
    if(j%2)ctx.garden.pine(a,b,5.5+r()*7,6.96,1,false)
  }
  freeze(p)
}

function woods(ctx){
  const g=ctx.garden,L=ctx.land,r=random(32178)
  function patch(a,b,c,d,n,h=8,bamboo=false){
    for(let i=0;i<n;i++){
      const u=a+(b-a)*r(),v=c+(d-c)*r()
      const height=h*(.61+.66*r())
      if(bamboo)g.bamboo(u,v,height)
      else if(r()<.74)g.pine(u,v,height,0,r()<.52?1:0)
      else g.tree(u,v,height*.77,r()<.076?'maple':'green',0,1)
      if(r()<.67)g.shrub(u+.29,v+.21,r()+.84,.41+r()*.69)
      g.tuft(u+r(),v+r(),.41,.42)
    }
  }
  patch(-57,-53,-55,-40,17)
  patch(-52,-35,-57,-49,16,9.7)
  patch(-26,-9,-54,-49,17,10.86)
  patch(-1,11.21,-56.7,-50.55,19,10.35)
  patch(-3.85,6.98,-43.51,-34.3,16,7.39)
  patch(-25.4,-19.77,-42.51,-33.46,22,7.13,true)
  patch(-43,-35,-41.35,-32.51,17,6.52)
  patch(30.11,32.46,-55.39,-36.57,9,7.33)
  patch(19.64,30.32,-35.14,-33.12,6,6.54)
  patch(53,73.34,-58.62,-51.77,21,11)
  patch(65.47,73.26,-48.61,-40.23,23,8.8,true)
  patch(52.82,55.18,-50.08,-41.42,7,8.16)
  L.line([[-47.89,-39.54],[-47.71,-45.16],[-42.61,-47.58],[-29.89,-47.51]],1.69,'earth')
  L.line([[-30,-47.7],[-30,-53]],2.08,'sand')
  L.line([[49.85,-36],[51.6,-46],[58.76,-48.71],[62.2,-45.4],[61,-36]],2,'earth')
  for(const [x,z,h] of [
    [7.911,-44.31,7.13],[6.46,-47.99,7.93],[9.79,-49,8.61],
    [13.13,-54.94,7.6],[14.32,-56.11,9.15],[11.47,-52.81,5.8],
    [10.091,-35.13,9.81],[18.44,-35.1,6.075],[19.69,-33.16,4.71],
    [-17,-34,7.5],[-16.47,-36.51,6.8],[-15.71,-34.57,6.32],[-13.711,-33.224,4.81],
    [-32.66,-48.99,7.33],[-27,-49.6,8.14],[-27.44,-42.85,6.76],
    [-49.62,-40.92,6.41],[-46,-43,5.86],[-47.17,-48.89,7.41],
    [-13.73,-43,6.84],[-10.78,-46.76,7.77],[-6.75,-47.79,7.93]
  ]){
    if(r()<.63)g.pine(x,z,h)
    else g.tree(x,z,h*.84,r()<.31?'maple':'green')
    for(let j=0;j<4;j++)g.shrub(x+r()-.5,z+r()-.5,r()*.54+.77,r()*.61+.46)
  }
  for(const [a,b,c,d,n] of [
    [7.52,10.45,-49.83,-39.93,16],[9.61,12.39,-57,-54.13,16],
    [30.48,32.47,-53.5,-37.89,17],[-26,-17,-42.36,-34.05,24],
    [-25,-9,-51.66,-47.77,29],[21.76,30,-35.81,-33.71,12]
  ])for(let i=0;i<n;i++){
    const x=a+r()*(b-a),z=c+r()*(d-c)
    if(r()<.66)g.stone(x,z,.5+r()*.58,.34+r()*.661)
    else g.shrub(x,z,1.14+r()*.4,.53+r()*.48)
    g.tuft(x+r()-.5,z+r()-.5,.18+r()*.337,.213+r()*.291)
  }
}
export function hillside(ctx){
  tunnel(ctx)
  slope(ctx,[[48,-63.84,4.93,17],[55.11,-60.89,11.72,16],[68.09,-63.12,13.31,18],[74.36,-60.1,8.59,15],[74.78,-46.4,7.71,16],[74.49,-30.9,9.56,18],[74.1,-16.21,5.71,16],[74.99,-5.51,8.09,15],[74.71,2.79,5.7,17],[78.23,5.213,4.09,15]],384)
  slope(ctx,[[78.6,13.54,5.24,17],[73,17.51,6.24,19],[74.78,35.72,5.45,14],[73.27,46.56,5.91,14],[76.13,60.14,6.57,16]],382)
  woods(ctx)
}

