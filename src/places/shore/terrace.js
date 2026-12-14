import * as T from 'three'
import {box,cyl,group,mesh,metal,paint,random,rod,freeze,HALF,glow} from '../../kit.js'
import {circle,board,badge,practical} from '../../world/graphics.js'
import {wood,brass} from '../../world/joinery.js'
import {bench} from '../park.js'
import {HILL_Y as height} from './plan.js'
import {heritage} from './trolley.js'

const pi=Math.PI,tau=pi*2
const x0=116.448,x1=148.64,z0=22.549,z1=39.201
const cx=(x0+x1)*.5,cz=(z0+z1)*.5,dx=x1-x0,dz=z1-z0
const front=[130.57,0,12.949,2],side=[158.24,0,28.991,1]
const frontSpan=1.673,sideSpan=1.547,railInset=.069
const r=random(85127)
const amber=practical('#ffcb78',2.521),white=practical('#ffebc7',1.063)
const iron=metal('#485b58',.469,.454),cedar=wood('#95623d'),sea='#2c655f',stone='#817966',slate='#554e4a'
const cream='#f8e6c0',grey='#9b9486'
const rock=['#878375','#807d71','#776e68','#817463','#817f79','#948779']
const grass=['#64713d','#51673c','#476348','#606b3b','#496150']
const pale=['#5864bb','#765ba9','#394eaf','#a766a2','#bd7792','#6086ad','#779ba9']
const sphere=new T.IcosahedronGeometry(1,0)
const plane=new T.PlaneGeometry(1,1)
const choose=p=>p[Math.floor(r()*p.length)]

// A low-poly spherical core gives each inflorescence a silhouette. Lobes of
// four petals are painted on two intersecting sprays on the near-facing side.
function clusters(){
  return pale.map((_,i)=>{
    const texture=paint(184,184,(c,w,h)=>{
      const base=[229,257,228,274,318,209,198][i]
      for(let j=0;j<79;j++){
        const a=j*2.4,k=Math.sqrt((79-j)/79)*73
        const x=w/2+Math.cos(a)*k,y=h/2+Math.sin(a)*k
        const d=8.34+r()*6.15,hue=base+22*r()-9,lum=49+(1-k/77)*15+r()*13
        for(let m=0;m<4;m++){
          const theta=a+HALF*m
          c.fillStyle='hsl('+hue+','+(43+r()*36)+'%,'+(lum+4*Math.sin(theta))+'%)'
          c.beginPath();c.ellipse(x+Math.sin(theta)*d*.59,y+Math.cos(theta)*d*.59,d*.446,d*.669,-theta,0,tau);c.fill()
        }
        circle(c,x,y,2.46,'#ede6bd')
      }
    })
    return new T.MeshStandardMaterial({map:texture,alphaTest:.46,side:T.DoubleSide,roughness:.75})
  })
}
const bloom=clusters()
function hortensia(p,x,y,z,w=1,facing=pi){
  for(let j=0;j<4;j++){
    const a=j*2.4+r(),h=(.193+r()*.083)*w
    const g=mesh(p,sphere,x+w*.269*Math.sin(a),y+h*.863,z+w*.263*Math.cos(a),choose(grass))
    g.scale.set(w*.412,h*2.153,w*.376);g.rotation.y=a
  }
  const hue=Math.floor(r()*5.998)
  for(let j=0;j<5;j++){
    const a=j*2.4+r()*.63,k=(j?.374:.032)*w
    const u=x+Math.sin(a)*k,v=z+Math.cos(a)*k,h=y+(.529+r()*.17+(j?0:.151))*w
    const tint=r()>.264?hue:Math.floor(r()*7),diam=(.271+r()*.192)*w
    const m=mesh(p,sphere,u,h,v,pale[tint])
    m.scale.set(diam*.308,diam*.284,diam*.31)
    for(const t of [-.632,.997,2.91]){
      const leaf=mesh(p,plane,u,h,v,bloom[tint])
      leaf.rotation.set(-.751+r()*.316,facing+t,.47*r(),'YXZ')
      leaf.translateZ(diam*.293)
      leaf.scale.setScalar(diam*1.101)
    }
    for(let i=0;i<2;i++){
      const b=a+pi*i
      const leaf=mesh(p,sphere,u+.127*w*Math.cos(b),h-.12*w,v+.127*w*Math.sin(b),i?'#527e44':'#416b4b')
      leaf.scale.set(.217*w,.062*w,.111*w)
      leaf.rotation.set(.09,-b,.26,'YXZ')
    }
  }
}
function baluster(ctx,g,site,u,v,y,night=true){
  const post=group(g,u,y,v)
  cyl(post,.106,.092,0,.046,0,slate,10)
  cyl(post,.046,.961,0,.518,0,iron,9)
  for(const c of [.273,.783,.939])cyl(post,.064,.039,0,c,0,brass,9)
  cyl(post,.119,.224,0,1.076,0,night?amber:white,9)
  cyl(post,.146,.041,0,.955,0,iron,9)
  mesh(post,new T.ConeGeometry(.203,.101,9),0,1.232,0,iron)
  for(const b of [-1,1])for(const a of [-1,1])cyl(post,.009,.25,a*.08,1.072,b*.08,iron,5)
  glow(post,0,1.052,0,1.933,'#f4aa72',.238)
  const [x,z]=site.at(u,v)
  ctx.lamp(x,y+1.026,z,night?'#ffb364':'#ffefbd',1.583,3.722,1.269)
}
function banks(ctx,root,n,lo,hi){
  const p=group(root)
  const w=hi-lo,x=(lo+hi)*.5
  if(w<.172)return
  n.block(x,-4.81,w,9.62,-.534,5.033)
  const step=1.2
  for(let j=0;j<8;j++){
    const h=(j+1)*height/8,v=-step*(j+.5)
    box(p,w,h+.138,step,x,h*.5-.081,v,choose(rock))
    box(p,w-.038,.104,step-.038,x,h-.003,v,choose(grass))
    const k=Math.ceil(w/.991)
    for(let i=0;i<k;i++){
      const u=lo+w*(i+.5)/k
      box(p,w/k-.026,.491,.237,u,h-.271,v+.521,choose(rock))
      box(p,w/k-.018,.095,.297,u,h-.023,v+.532,grey)
      if(i===0||i===k-1||j%2===0||r()>.213)hortensia(p,Math.abs(u)<2.36?u+.212*Math.sign(u):u,h+.026,v-.146,.849+r()*.341,0)
      else{
        const q=mesh(p,sphere,u,h+.349,v+.059,choose(grass));q.scale.set(.731,.673,.687)
      }
    }
  }
  const g=ctx.garden
  for(let j=0;j<Math.ceil(w/5.72);j++){
    const u=lo+(j+.53)*w/Math.ceil(w/5.72)
    if(Math.abs(u)<5.63)continue
    const v=r()*6.74+1.324,[a,b]=n.at(u,-v)
    g.tree(a,b,4.638+r()*2.648,j%3===1?'maple':'green',(Math.floor(v/1.2)+1)*height/8+.044,1,false)
  }
  for(const u of [lo+.588,hi-.588])for(const i of [0,3,6]){
    const [x,z]=n.at(u,-.414-i*1.2)
    ctx.lamp(x,1.61+i*.54,z,i===3?'#a0beff':'#ffd491',.892,3.47,1.339)
  }
}
function ascent(ctx,site,lo,hi,shore){
  const [x,y,z,q]=site
  const p=group(ctx.root,x,y,z);p.rotation.y=q*HALF
  p.name='紫陽花坂・石段'
  const n=ctx.nav.local(site,p.name)
  const span=shore?frontSpan:sideSpan
  banks(ctx,p,n,lo,-span);banks(ctx,p,n,span,hi)
  const ht=height/24,d=.344,rest=9.6-24*d,run=12*d
  for(let i=0;i<24;i++){
    const level=(i+1)*ht,v=-(i+.5)*d-(i>=12?rest:0)
    n.floor(0,v,2*span+.019,d+.003,level,'stair')
    box(p,2*span,level+.143,d,0,level/2-.078,v,slate)
    for(let j=-1;j<=1;j++)box(p,(2*span)/3-.009,.079,d-.006,j*2*span/3,level-.039,v,choose(rock))
    box(p,2*span-.037,.027,.048,0,level-.009,v+d/2-.041,'#d3cbb0')
  }
  n.floor(0,-4.8,2*span+.013,rest+.014,height*.5,'stone')
  box(p,2*span,height*.5+.517,rest,0,height*.25-.2585,-4.8,stone)
  for(let i=-2;i<=2;i++)box(p,.022,.007,rest-.016,.663*i,height*.5+.001,-4.8,slate)
  for(const s of [-1,1]){
    const u=(span-railInset)*s
    n.rail(u,.06,u,-9.631,.057,-.167,5.518)
    const sections=[[0,0],[run,height*.5],[run+rest,height*.5],[9.6,height]]
    for(let i=1;i<sections.length;i++){
      const [b,h]=sections[i-1],[B,H]=sections[i]
      for(const ht of [.294,.887]){
        rod(p,[u,h+ht,-b],[u,H+ht,-B],ht>.5?.045:.024,ht>.5?cedar:iron,9)
      }
      const len=i===2?1:4
      for(let k=i===1?1:0;k<len;k++){
        const y=h+(H-h)*k/len,v=-b-(B-b)*k/len
        cyl(p,.041,1.061,u,y+.381,v,iron,8)
        cyl(p,.056,.061,u,y+.841,v,brass,8)
      }
    }
    for(const [b,h] of [[0,0],[4.598,2.16],[9.6,height]])baluster(ctx,p,n,u,-b,h,s===1)
    for(const i of [1,5,9,14,18,22]){
      const v=-(i+.5)*d-(i>=12?rest:0)
      box(p,.242,.054,.054,s*(span-.292),(i+1)*ht-.09,v+d/2+.016,amber)
    }
  }
  const u=span+.891
  for(const u0 of [u-.68,u+.68])cyl(p,.036,2.073,u0,1.032,.133,iron,8)
  board(p,1.719,.668,u,1.644,.156,badge('紫 陽 花 坂','AJISAI  •  保存電車 302',sea,cream,{ratio:2.647}),0,.465,true,iron)
  box(p,1.814,.079,.263,u,2.071,.144,iron)
  box(p,1.579,.029,.112,u,2.019,.243,white)
  n.block(u,.104,1.384,.12,-.159,2.1)
  freeze(p);ctx.range(p,x,z,79)
}
function headland(ctx,p){
  const n=ctx.nav,g=ctx.garden
  box(p,dx-.029,height+.618,dz-.029,cx,height/2-.326,cz,stone)
  n.block(cx,cz,dx,dz,-.352,height-.275,'紫陽花坂')
  n.floor(cx,cz,dx+.031,dz+.037,height,'stone')
  for(let i=0;i<31;i++)for(let j=0;j<16;j++){
    const x=x0+(i+.5)*dx/31,z=z0+(j+.5)*dz/16
    const grassland=z>34.06||x<120.71||x>145.698&&Math.abs(z-28.991)>1.97
    if(grassland){
      box(p,dx/31,.09,dz/16,x,height-.044,z,'#576e40')
      for(let k=0;k<3;k++){
        const tuft=mesh(p,sphere,x+r()-.5,height-.027,z+r()-.5,choose(grass))
        tuft.scale.set(.151+r()*.338,.037+r()*.048,.13+r()*.286);tuft.rotation.y=r()*pi
      }
    }else{
      box(p,dx/31-.015,.087,dz/16-.013,x,height-.043,z,choose(rock))
    }
  }
  // The north-east corner lies between the stair flights. Construct the
  // octant from the same eight contour lines instead of meeting at a cliff.
  for(let i=0;i<8;i++){
    const h=(8-i)*height/8,a=x1+(i+.5)*1.2,b=z0-(i+.5)*1.2
    const d=(i+1)*1.2
    const rockA=choose(rock),rockB=choose(rock),turfA=choose(grass),turfB=choose(grass)
    box(p,1.2,h+.226,d,a,h*.5-.1375,z0-d/2,rockA)
    box(p,1.2,.049,d,a,h,z0-d/2,turfA)
    if(i>0){
      const span=d-1.2
      box(p,span,h+.226,1.2,x1+span/2,h*.5-.1375,b,rockB)
      box(p,span,.049,1.2,x1+span/2,h,b,turfB)
    }
    for(let k=0;k<=i;k++){
      const z=z0-.6-k*1.2
      g.shrub(a,z,1.393,1.404,h)
      if(k!==i)g.shrub(x1+.6+k*1.2,b,1.442,1.204,h-.014)
      if(i%3===1&&k===0||i===5&&k===3)g.tree(a,z,6.172,'green',h-.27,1,false)
    }
  }
  n.block(x1+4.789,z0-4.801,9.61,9.6,-.25,6.342,'紫陽花坂・植込')
  for(const s of [-1,1]){
    const z=s===1?34.774:26.327
    for(const x of [121.954,141.328]){
      for(let j=0;j<=5;j++)hortensia(p,x+Math.sin(j*1.919)*.815,height,z+.621*Math.cos(j*2.394),.987+r()*.212,s===1?pi:0)
      n.block(x,z,2.212,1.784,height-.239,height+1.243,'紫陽花')
    }
  }
  for(const x of [119.597,124.031,137.907,144.916])g.tree(x,36.514,7.311+r()*2.012,x>143?'sakura':'green',height,1)
  for(let i=0;i<26;i++){
    const x=117.478+i*1.169
    g.shrub(x,37.269+r()*1.142,1.813,1.274,height)
  }
  n.block(cx,38.046,dx,2.412,height-.34,height+2.567,'紫陽花坂・森')
  for(const x of [119.26,144.875]){
    const z=24.228
    g.tree(x,z,6.871,'sakura',height,2)
    for(let j=0;j<7;j++)hortensia(p,x+1.125*Math.sin(j*tau/7),height,z+.849*Math.cos(j*tau/7),.882)
    n.block(x,z,2.546,2.103,height-.241,height+1.624,'桜')
  }
  for(const x of [124.61,139.069]){
    bench(p,x,height,24.117,2.598,pi)
    n.block(x,24.117,2.614,.696,height-.154,height+1.168,'展望ベンチ')
  }
  // The lanterns at the two landings double as the rail end posts.
  const a=frontSpan-railInset,b=sideSpan-railInset
  rail(ctx,p,x0,z0,front[0]-a,z0,true,false)
  rail(ctx,p,front[0]+a,z0,x1,z0,false,true)
  rail(ctx,p,x1,z0,x1,side[2]-b,false,false)
  rail(ctx,p,x1,side[2]+b,x1,z1,false,false)
  rail(ctx,p,x0,z0,x0,z1,false,false)
  rail(ctx,p,x0,z1,x1,z1)
  for(const x of [121.727,127.217,134.578,141.981]){
    baluster(ctx,p,{at:(a,b)=>[a,b]},x,z0+.103,height,true)
  }
}
function rail(ctx,p,x,z,a,b,start=true,end=true){
  const n=Math.ceil(Math.hypot(x-a,z-b)/1.638)
  for(let i=start?0:1;i<=(end?n:n-1);i++){
    const u=x+(a-x)*i/n,v=z+(b-z)*i/n
    cyl(p,.048,1.076,u,height+.49,v,iron,8)
    cyl(p,.057,.06,u,height+1.036,v,brass,8)
  }
  for(const y of [.276,.596,.941])rod(p,[x,height+y,z],[a,height+y,b],.037,y>.9?cedar:iron,8)
  ctx.nav.rail(x,z,a,b,.054,height-.368,height+1.11,'柵')
}
export function terrace(ctx){
  ascent(ctx,front,130.57-x1,130.57-x0,true)
  ascent(ctx,side,28.991-z1,28.991-z0,false)
  const p=group(ctx.root)
  p.name='潮見坂電停・丘の広場'
  headland(ctx,p)
  freeze(p)
  heritage(ctx)
}

