import * as T from 'three'
import {group,box,cyl,rod,cable,mesh,metal,freeze,HALF,paint,panel,M} from '../../kit.js'
import {quilt,wood,beam} from '../../world/joinery.js'
import {text,circle,rectangle,badge,board,practical} from '../../world/graphics.js'
import {clamp} from '../../world/plan.js'
import {lifeRing} from './quay.js'
import {DOCK,DOCK_Y,WATER} from './plan.js'

const white='#edeada',navy='#233844',steel=metal('#858f8f'),blue='#2a667c'
const red='#cf4b31',cedar=wood('#7e5542'),rope='#c6a16d'
const net='#284845',vermilion='#d8442c',yellow='#e49b23',ink='#2d353d'
const cool=practical('#c9f4f8',1.837),warm=practical('#ffe3a8',1.94)
const tau=2*Math.PI,ball=new T.SphereGeometry(1,10,7)
const names=['潮丸','ふく丸','みやび','第三朝日丸','新幸丸','みなみ','初雁丸']
const colors=[blue,red,'#266460','#3685a7','#264765','#608645','#c56e29']
const deckwood=[cedar,'#8e6149','#97684b','#886144']
const dockX=1.956,firstPost=-8.643,postSpacing=2.091,dockEnd=-29.772
function ring(p,r,s,x,y,z,col,n=17){
  return mesh(p,new T.TorusGeometry(r,s,7,n),x,y,z,col)
}
export function basket(p,x,y,z,c=blue,d=.494){
  const a=group(p,x,y,z)
  box(a,.77,.036,d,0,.024,0,c)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      box(a,.767,.055,.031,0,.064+.085*j,s*d*.48,c)
      box(a,.028,.055,d*.96-.031,s*.367,.064+.085*j,0,c)
    }
    for(let i=-3;i<=3;i++)box(a,.021,.276,.063,i*.12,.131,d*.46*s,c)
    box(a,.79,.039,.05,0,.289,s*d*.466,c)
    box(a,.068,.046,d,s*.362,.288,0,c)
    box(a,.026,.083,.174,s*.372,.239,0,ink)
  }
  return a
}
export function floats(p,x,y,z,length=2.277){
  const count=Math.ceil(length/.21)
  rod(p,[x,y,z],[x+length,y,z],.031,rope,7)
  for(let i=0;i<count;i++){
    const u=x+length*(i+.5)/count
    const b=mesh(p,ball,u,y,z,[red,white,yellow][i%3])
    b.scale.set(.081,.107,.109)
    cyl(p,.111,.045,u,y,z,navy,9).rotation.z=HALF
  }
}
function rigging(p,tint,v,detail,section){
  const f=group(p,0,0,-.799)
  cyl(f,.066,2.477,0,3.919,0,white,9)
  for(const h of [2.951,3.361,4.326,4.937])cyl(f,.081,.079,0,h,0,navy,9)
  for(const [w,h] of [[2.591,3.917],[1.097,4.771]])rod(f,[-w/2,h,0],[w/2,h,0],.039,steel,8)
  cyl(f,.114,.146,0,5.179,0,warm,10)
  mesh(f,new T.CylinderGeometry(.069,.139,.093,10),0,5.294,0,vermilion)
  for(const s of [-1,1]){
    rod(f,[s*.911,2.909,-.054],[0,4.741,0],.023,navy,6)
    const stern=section(.125,s),bow=section(.75,s)
    stern[1]+=.352;bow[1]+=.352
    rod(p,[0,4.117,-.799],stern,.014,rope,5)
    rod(p,[0,4.317,-.799],bow,.012,ink,5)
    if(detail){
      cable(p,[[s*1.194,3.92,-.799],[s*.94,3.19,.713],bow],.012,ink,12)
      for(let j=0;j<4;j++){
        const x=s*(.383+.278*j)
        cyl(f,.031,.273,x,3.792,0,ink,8)
        const l=mesh(f,ball,x,3.542,0,v%2?cool:warm);l.scale.set(.102,.147,.102)
        cyl(f,.073,.054,x,3.691,0,tint,9)
      }
    }
  }
  const flag=paint(444,252,(c,w,h)=>{
    rectangle(c,0,0,w,h,tint)
    for(let i=-1;i<9;i++){
      c.save();c.translate(84,119);c.rotate(i*.52)
      rectangle(c,0,-6,367,12,'#fff1ab67');c.restore()
    }
    circle(c,83,117,63,'#fff1bd');circle(c,83,117,48,red)
    text(c,'大漁',295,123,99,white,218)
  })
  const paper=new T.MeshStandardMaterial({map:flag,side:T.DoubleSide,roughness:.81})
  paper.userData.cloth=true
  quilt(f,8,4,(u,v)=>[.062+u*.822,4.435+.448*v+.107*u+.056*Math.sin(5.3*u)*u,.101*Math.sin(6.28*u)],paper)
}
function hull(p,tint,detail){
  const n=detail?24:13
  // Round bilges, pinched bow and a broad, nearly vertical transom.
  const beamAt=u=>1.451*Math.pow(Math.max(0,1-u**3.97),.664)*(.81+.26*Math.sin(u*3.458))
  const sheer=u=>1.023+.416*Math.pow(u,5)+.041*Math.cos(6.18*u)
  const at=(u,v,s)=>[s*beamAt(u)*(.464+.536*Math.pow(v,.495)),(sheer(u)+.779)*v-.779,-3.848+7.86*u+(v-.71)*(.91*u**5+.246*(1-u))]
  const section=(u,x)=>[x*beamAt(u),sheer(u),at(u,1,1)[2]]
  for(const s of [-1,1]){
    for(const [u,v,m] of [[0,.461,'#a23529'],[.461,.593,tint],[.593,.853,white],[.853,.949,tint],[.949,1,white]]){
      quilt(p,n,u===0?4:1,(a,b)=>at(a,u+(v-u)*b,s),m)
    }
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      rod(p,section(a,s),section(b,s),.045,navy,6)
      if(i%3===0&&i<n-2){
        const a0=section(a,s)
        rod(p,a0,[a0[0],a0[1]+.347,a0[2]],.021,steel,6)
      }
      const A=section(a,s),B=section(b,s)
      rod(p,[A[0],A[1]+.352,A[2]],[B[0],B[1]+.352,B[2]],.021,steel,6)
    }
  }
  quilt(p,2,4,(u,v)=>at(0,v,2*u-1),tint)
  quilt(p,n,4,(u,v)=>section(u,v*2-1),'#99a198')
  for(const s of [-1,1]){
    for(const u of [.125,.333,.583,.792]){
      const [railX,railY,z]=section(Math.round(n*u)/n,s)
      const x=railX*.93+s*.062
      const f=group(p,x,.51,z)
      f.rotation.y=s*HALF
      ring(f,.211,.073,0,0,0,M.rubber,12)
      for(const a of [-1,1])rod(p,[x,.724,z+a*.116],[railX,railY+.352,z],.013,rope,5)
    }
  }
  box(p,1.479,.307,1.04,0,1.247,2.38,white,.056)
  box(p,1.541,.048,1.047,0,1.422,2.38,tint)
  cyl(p,.157,.407,0,1.425,3.317,ink,10)
  rod(p,[-.321,1.638,3.317],[.321,1.638,3.317],.056,steel,8)
  return section
}
function bridge(p,tint,v,detail){
  const g=group(p,0,1.049,-.631)
  box(g,1.863,.799,2.423,0,.341,0,white,.051)
  box(g,1.834,.083,2.464,0,.555,0,tint)
  box(g,1.774,.881,2.298,0,1.142,0,navy,.033)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      box(g,.829,.76,.053,s*.435,1.159,t*1.157,detail&&v%3===1?warm:'#80a5ab')
      box(g,.863,.053,.061,s*.435,1.128,t*1.168,ink)
      box(g,.069,.91,.084,s*.867,1.148,t*1.142,white)
      box(g,.483,.748,.048,s*.417,1.148,t*1.167,detail&&s===t?'#c3d2c7':'#5c8695')
      box(g,.512,.093,.067,s*.415,1.467,t*1.168,ink)
    }
    for(let j=0;j<3;j++){
      box(g,.067,.726,.671,s*.897,1.134,(j-1)*.733,detail&&j===0?warm:'#75979c')
      box(g,.082,.811,.053,s*.914,1.143,(j-1)*.733+.349,white)
    }
    box(g,.083,.071,2.433,.933*s,1.568,0,tint)
    box(g,.019,.356,1.338,.931*s,.318,.377,white)
    panel(g,1.291,.329,.943*s,.318,.377,badge(names[v],'',white,navy,{ratio:4.17,mincho:true}),s*HALF,0,.231)
    if(detail)lifeRing(g,s*1.057,.457,-.699,s,false)
  }
  box(g,2.209,.141,2.771,0,1.673,0,white,.042)
  box(g,2.212,.069,2.787,0,1.749,0,tint)
  box(g,.951,.177,.25,0,1.872,.719,ink,.022)
  box(g,.894,.096,.142,0,1.901,.802,cool)
  cyl(g,.211,.279,-.557,1.911,.024,white,11)
  box(g,.278,.266,.387,.653,1.912,-.859,navy,.021)
  for(const s of [-1,1]){
    cyl(g,.066,.076,s*.931,1.797,1.001,navy,8)
    cyl(g,.075,.125,s*.931,1.881,1.001,s>0?cool:warm,8)
  }
  if(detail){
    // Level cargo boards above the curved hull; keep tubs alongside the chest.
    const aft=group(p,0,1.094,-2.818)
    box(aft,2.126,.093,1.563,0,-.0465,.174,cedar)
    for(let k=-1;k<=1;k++){
      basket(aft,k*.678,0,-.251,tint).scale.set(.783,1,1)
      if(k!==1)basket(aft,k*.678,.311,-.251,k?white:blue).scale.set(.78,1,1)
    }
    box(aft,1.066,.332,.784,.36,.166,.569,'#b3cbca')
    floats(aft,-.944,.434,.63,1.868)
    for(const u of [-.781,-.418]){
      cyl(aft,.146,.423,u,.211,.327,'#095761',10)
      cyl(aft,.156,.041,u,.44,.327,white,10)
    }
    const q=group(p,.617,1.081,1.057)
    cyl(q,.414,.11,0,-.055,0,navy,18)
    for(let j=0;j<5;j++)ring(q,.359,.039,0,.038+.067*j,0,rope).rotation.x=HALF
    board(g,1.132,.304,0,.341,1.236,badge('水ノ宮  •  '+(470+v*23),'',tint,white,{ratio:3.6}),0,.238)
  }
}
// A line stays pinned to its dock post and a rail stanchion as the boat rolls.
// Shear a prebuilt sagging tube instead of rebuilding its mesh every frame.
function moor(ctx,p,section){
  p.updateMatrix()
  const side=Math.sign(p.position.x-DOCK[0])
  const gunwale=-side*Math.sign(Math.cos(p.rotation.y))
  const x=DOCK[0]+side*dockX,y=DOCK_Y+.773
  const ties=[.25,.75].map(u=>{
    const anchor=new T.Vector3(...section(u,gunwale))
    anchor.y+=.352
    cyl(p,.052,.071,anchor.x,anchor.y,anchor.z,ink,9)
    const end=anchor.clone().applyMatrix4(p.matrix)
    const z=firstPost-postSpacing*Math.round((firstPost-end.z)/postSpacing)
    const length=Math.hypot(end.x-x,end.z-z)
    const line=cable(ctx.root,[[0,0,0],[length*.25,-.107,0],[length*.5,-.147,0],[length*.75,-.107,0],[length,0,0]],.024,rope,10)
    line.matrixAutoUpdate=false
    line.userData.noShadow=true
    return ()=>{
      end.copy(anchor).applyMatrix4(p.matrix)
      const dx=end.x-x,dz=end.z-z,d=Math.hypot(dx,dz)
      line.matrix.set(
        dx/length,0,-dz/d,x,
        (end.y-y)/length,1,0,y,
        dz/length,0,dx/d,z,
        0,0,0,1)
      line.matrixWorldNeedsUpdate=true
    }
  })
  return ()=>{
    p.updateMatrix()
    for(const tie of ties)tie()
  }
}
function boat(ctx,x,z,v,a=0,scale=1,detail=true){
  const tint=colors[v],p=group(ctx.root,x,WATER,z)
  p.name='漁船 ・ '+names[v]
  p.rotation.y=a
  p.scale.setScalar(scale)
  const section=hull(p,tint,detail)
  bridge(p,tint,v,detail)
  rigging(p,tint,v,detail,section)
  ctx.lamp(x,WATER+2.519,z,'#ffe4ac',1.573,5.637,1.316)
  if(detail){
    const pole=group(p,0,0,-3.388)
    for(const s of [-1,1]){
      rod(pole,[s*1.079,1.03,0],[s*1.046,3.218,.116],.044,steel,8)
      rod(pole,[s*1.117,1.037,.654],[s*1.046,3.218,.116],.021,ink,7)
      const skin=mesh(p,ball,s*.974,3.123,-3.279,cool);skin.scale.set(.094,.122,.094)
    }
    rod(pole,[-1.094,3.233,.121],[1.094,3.233,.121],.054,tint,8)
    if(v%2===0){
      quilt(pole,3,5,(u,w)=>[(u-.5)*2.253,3.246-.336*w-.117*Math.sin(w*Math.PI),.077+1.888*w],tint)
    }else floats(pole,-1.031,3.145,.149,2.04)
  }
  const ropes=v<4?moor(ctx,p,section):null
  freeze(p)
  ropes?.()
  ctx.update.push(t=>{
    p.position.y=WATER+.045*Math.sin(t*.903+v)+.048*Math.sin(t*1.317+x)
    p.rotation.set(.021*Math.sin(.691*t+z),a+.014*Math.sin(.541*t+v),.046*Math.sin(1.107*t+x),'YXZ')
    ropes?.()
  })
}

function gangway(ctx,p){
  const u=DOCK[0],y=DOCK_Y
  const site=[u,y,0,0],n=ctx.nav.local(site,'港の桟橋')
  const hi=-4.496,lo=-8.625,d=hi-lo,w=4.074,k=12
  for(let j=0;j<k;j++){
    const h=-(j+1)*(-y/k),z=hi-(j+.5)*d/k
    box(p,w,.183,d/k,u,h-.093,z,deckwood[j%4])
    box(p,w-.023,.039,.057,u,h-.013,z-d/(2*k)+.018,j%3?white:yellow)
  }
  n.floor(0,(hi+lo)/2,w+.086,d+.095,(_,z)=>-y*(1-clamp((hi-z)/d)),'wood')
  for(const i of [-1,1]){
    const x=u+i*dockX
    for(const h of [.247,.847])rod(p,[x,h,hi],[x,y+h,lo],.043,ink,8)
    for(let j=0;j<k;j+=3){
      const z=hi-j*d/k,h=y*j/k
      box(p,.114,1.091,.126,x,h+.337,z,cedar)
      box(p,.131,.127,.131,x,h+.861,z,white)
    }
    beam(p,[x,-.262,hi],[x,y-.212,lo-.131],.231,.247,ink)
    n.rail(i*dockX,hi,i*dockX,lo,.069,-.644,3.278)
    for(const h of [.316,.816]){
      rod(p,[x,y+h,lo],[x,y+h,dockEnd],.033,ink,7)
    }
    n.rail(i*dockX,lo,i*dockX,dockEnd,.089,-.464,1.142)
  }
  const g=group(p,u,y,0)
  const deck=(x,z,a,b,rot=0)=>{
    const q=group(g,x,0,z);q.rotation.y=rot
    const count=Math.ceil(b/.242)
    box(q,a-.06,.123,b-.019,0,-.179,0,ink)
    for(let i=0;i<count;i++){
      const v=b*((i+.5)/count-.5)
      box(q,a,.135,b/count-.012,0,-.069,v,deckwood[(i*7+(i%6))%4])
      if(i%2===0)for(const s of [-1,1])cyl(q,.023,.012,a*.411*s,-.002,v,ink,6)
    }
    for(const s of [-1,1])box(q,.183,.252,b,a*.359*s,-.257,0,cedar)
    n.floor(x,z,rot?b:a,rot?a:b,0,'wood')
  }
  const head=-30.952,depth=2.685,joint=head+depth/2
  deck(0,(lo+joint)/2,4.116,lo-joint)
  deck(.379,head,depth,13.414,HALF)
  function post(x,z,light=false){
    cyl(g,.131,2.542,x,-.344,z,cedar,9)
    cyl(g,.153,.241,x,.81,z,ink,10)
    cyl(g,.149,.051,x,.947,z,white,10)
    if(light){
      cyl(g,.071,1.673,x,1.761,z,navy,9)
      cyl(g,.191,.416,x,2.761,z,warm,10)
      for(const h of [2.541,3.011])cyl(g,.224,.083,x,h,z,ink,12)
      ctx.lamp(u+x,y+2.671,z,'#ffda90',2.187,6.561,1.312)
    }
    n.rail(x,z,x,z,.146,-1.457,light?3.041:1.066)
  }
  for(const i of [-1,1]){
    for(let j=0;j<10;j++){
      const x=i*dockX,z=firstPost-j*postSpacing
      post(x,z,j%5===2)
      if(j%2===0){
        ring(g,.241,.089,i*2.229,-.469,z,M.rubber,13).rotation.y=HALF
        rod(g,[i*2.224,-.279,z],[x,.649,z],.013,rope,5)
      }
      if(j===4)lifeRing(g,x-i*.152,1.091,z,-i,false)
    }
  }
  // Walk around the T once, sharing the corner posts with adjoining spans.
  const edge=[[-dockX,dockEnd],[-6.22,dockEnd],[-6.22,-32.131],[6.978,-32.131],[6.978,dockEnd],[dockX,dockEnd]]
  // The outer run has seven bays. A gull perches on its fifth post.
  const bays=[2,1,7,1,2]
  post(-dockX,dockEnd)
  for(let j=1;j<edge.length;j++){
    const [a,b]=edge[j-1],[c,d]=edge[j],k=bays[j-1]
    for(let i=1;i<=k;i++)post(a+(c-a)*i/k,b+(d-b)*i/k,(j===2||j===3)&&i===k)
    for(const h of [.363,.811])rod(g,[a,h,b],[c,h,d],.037,ink,7)
    n.rail(a,b,c,d,.1,-.446,1.121)
  }
  const coil=group(g,-1.253,0,-24.583)
  for(let k=0;k<6;k++)ring(coil,.364,.048,0,.051+k*.072,0,rope).rotation.x=HALF
  cable(coil,[[.341,.409,0],[.486,.053,.422],[.293,.04,1.042],[-.553,.073,1.239],[-.648,.653,1.321]],.031,rope,16)
  n.block(-1.253,-24.583,.79,.814,-.34,.55)
  for(const [x,z,c,num] of [[1.413,-10.943,blue,2],[-1.321,-16.286,yellow,3],[1.34,-23.786,red,2],[-4.673,-30.111,blue,1],[5.836,-31.414,'#42634e',3]]){
    for(let j=0;j<num;j++){
      const q=basket(g,x,j*.31,z,j%2?white:c)
      q.rotation.y=HALF+.071*j
    }
    n.block(x,z,.543,.814,-.21,.317*num)
  }
  for(const [x,z] of [[-3.17,-30.153],[-3.985,-30.273],[4.975,-31.511]]){
    const q=group(g,x,0,z)
    for(let i=0;i<6;i++)ring(q,.346,.014,0,.347,(i-2.5)*.143,net,13)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      rod(q,[.35*Math.sin(a),.347+.35*Math.cos(a),-.356],[.35*Math.sin(a),.347+.35*Math.cos(a),.356],.012,net,5)
    }
    n.block(x,z,.719,.748,-.17,.741)
  }
  const plaque=badge('水ノ宮漁港','MIZUNOMIYA   /   FISHING PORT',blue,white,{ratio:3.729})
  // A bottom socket leaves both faces readable from the boardwalk.
  board(p,1.823,.497,u-2.193,2.3,-4.031,plaque,0,.488,true,navy)
  cyl(p,.067,2.085,u-2.193,1,-4.031,navy,9)
  cyl(p,.084,.044,u-2.193,2.01,-4.031,steel,12)
  n.rail(-2.193,-4.031,-2.193,-4.031,.067,-y-.043,2.043-y)
  lifeRing(p,u+2.687,1.077,-4.109)
  ctx.lamp(u,1.411,-5.721,'#ffe6bc',1.364,5.837,1.518)
}
export function fishery(ctx){
  const p=group(ctx.root);p.name='水ノ宮漁港・波止場'
  gangway(ctx,p)
  freeze(p)
  for(const spec of [[224.876,-14.155,0,.084,.877],[233.967,-13.439,1,-.068,.949],
    [224.811,-24.236,2,Math.PI+.089,.936],[234.208,-23.435,3,Math.PI-.026,1.013],
    [240.272,-19.368,4,.134,.879],[143.077,-34.053,5,-.907,.936,false],[211.838,-60.321,6,1.912,1.112,false]]){
    boat(ctx,...spec)
  }
}

