import * as T from 'three'
import {group,box,cyl,mesh,metal,rod,cable,random} from './kit.js'
import {agedSteel,beam,wood,tin,dark,cableMat,roofMetal} from './finishes.js'

const tile=metal('#626165',.8,.035)
const lip=metal('#484951',.83,.06)
const ridge=metal('#73737a',.77,.02)

// Curved sections across the eaves, stepped overlaps along the fall.
function tiles(p,half,pitch,deep,h0) {
  const rand=random(816), vs=[],cs=[], ns=[]
  const rows=14, cols=33
  const dx=half/rows, dz=deep/cols
  const wave=[.036,.064,.066,.046,.021,.011,.013,.021,.036]
  const v=(a,k)=>{ vs.push(...a); cs.push(k,k,k) }
  function quad(a,b,c,d,k){
    v(a,k);v(b,k);v(c,k);v(c,k);v(d,k);v(a,k)
  }
  for(const side of [-1,1]) {
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const x=i*dx, z=j*dz-deep/2, amp=rand()*.009
      const k=.77+rand()*.36
      for(let q=0;q<8;q++){
        const point=(a,b)=>[side*(x+dx*a),h0-(x+dx*a)*pitch+wave[b]+amp+.032*a,z+dz*b/8]
        const [u,w]=side===1?[q+1,q]:[q,q+1]
        const a=point(0,u), b=point(1,u), c=point(1,w), d=point(0,w)
        quad(a,b,c,d,k)
        quad(b,[b[0],b[1]-.048,b[2]],[c[0],c[1]-.048,c[2]],c,k*.66)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vs,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
  geo.computeVertexNormals()
  const m=tile.clone()
  m.vertexColors=true
  m.side=T.DoubleSide
  // Keep the tile color attribute separate from the static trim.
  mesh(p,geo,0,0,0,m)
}
function aerial(p){
  const a=group(p,-1.05,7.31,-1.4)
  const steel=metal('#929397',.51,.43)
  cyl(a,.035,2.22,0,1.06,0,steel,10)
  for(const z of [-.94,.95]) rod(a,[0,1.08,0],[.25,.03,z],.009,agedSteel)
  rod(a,[0,.89,0],[-.83,-.37,.08],.012,agedSteel)
  for(let i=0;i<2;i++){
    const arm=group(a,0,2.14-i*.56,0)
    arm.rotation.y=i?-.9:.34
    const len=i?1.1:1.96
    box(arm,len,.035,.034,.09,0,0,steel)
    const count=i?6:11
    for(let j=0;j<count;j++){
      const x=.09+len*(j/(count-1)-.5)
      rod(arm,[x,.015,-.45+j*.022],[x,.015,.45-j*.022],.013,steel)
    }
    box(arm,.16,.11,.085,-.06,-.056,0,dark)
    cyl(arm,.055,.075,0,.018,0,agedSteel,10)
  }
  cable(a,[[.06,2.04,0],[.16,1.38,.12],[0,.47,.21],[-.03,.13,.13],[-1.21,-.49,.03],[-2.6,-1.23,.14],[-2.67,-1.41,.1],[-2.15,-1.44,0]],.014,cableMat)
}
export function kawara(root,trim){
  const x=-4.125,z=-1.575,h=7.81,half=3.69,pitch=.506,deep=9.78
  const p=group(trim,x,0,z)
  tiles(group(root,x,0,z),half,pitch,deep,h)
  const slope=Math.atan(pitch),run=half/Math.cos(slope)
  for(const side of [-1,1]){
    const panel=group(p,side*half/2,h-half*pitch/2,0)
    panel.rotation.z=-side*slope
    box(panel,run,.105,deep,0,-.055,0,beam)
    for(let i=0;i<23;i++)box(panel,run-.08,.098,.086,0,-.151,(i-11)*.428,wood)
    for(const end of [-1,1]){
      box(panel,run+.06,.212,.115,0,-.071,end*(deep/2-.006),beam)
      box(panel,run+.06,.064,.173,0,.046,end*deep/2,lip)
      for(let i=0;i<14;i++){
        const x=side*(-run/2+run*(i+.5)/14)
        box(panel,run/14+.025,.065,.18,x,.088,end*deep/2,ridge,.012)
      }
    }
    const y=h-half*pitch
    box(p,.133,.205,deep+.18,side*(half-.045),y-.125,0,wood)
    box(p,.1,.105,deep+.14,side*half,y-.014,0,lip)
    for(let i=0;i<33;i++){
      const z=(i+.17)*deep/33-deep/2
      cyl(p,.071,.112,side*(half-.001),y+.04,z,tile,10).rotation.z=Math.PI/2
      cyl(p,.047,.015,side*(half+.06),y+.04,z,ridge,10).rotation.z=Math.PI/2
    }
    // Gutter, clips, two elbows and vertical downspout.
    const gx=side*(half+.082)
    cyl(p,.078,deep-.06,gx,y-.157,0,roofMetal,10).rotation.x=Math.PI/2
    for(let i=0;i<9;i++) {
      cyl(p,.089,.047,gx,y-.157,i*1.15-4.62,agedSteel,10).rotation.x=Math.PI/2
      box(p,.35,.035,.044,side*half,y-.228,i*1.15-4.62,agedSteel)
    }
    const tz=side>0?-4.06:3.94
    const px=side*3.08
    for(const [a,b] of [[[gx,y-.16,tz],[gx,y-.43,tz]],[[gx,y-.43,tz],[px,y-.79,tz]],[[px,y-.79,tz],[px,.21,tz]]])rod(p,a,b,.052,tin)
    for(const h of [.46,1.9,3.02,4.9])cyl(p,.067,.067,px,h,tz,agedSteel,10)
  }
  for(let i=0;i<3;i++)box(p,.36-i*.04,.071,deep+.22,0,h+.085+i*.07,0,i%2?ridge:tile)
  for(let i=0;i<24;i++){
    const z=(i-11.5)*deep/24
    cyl(p,.153,deep/24-.006,0,h+.266,z,tile,14).rotation.x=Math.PI/2
    cyl(p,.161,.035,0,h+.266,z+.193,lip,14).rotation.x=Math.PI/2
  }
  for(const side of [-1,1]){
    const z=side*(deep/2+.12)
    box(p,.54,.21,.13,0,h+.133,z,tile,.021)
    cyl(p,.236,.15,0,h+.25,z,lip,18).rotation.x=Math.PI/2
    cyl(p,.162,.16,0,h+.26,z,tile,18).rotation.x=Math.PI/2
    cyl(p,.092,.17,0,h+.26,z,ridge,18).rotation.x=Math.PI/2
  }
  aerial(p)
}
