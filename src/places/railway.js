import {box,cyl,rod,group,panel,cable,freeze,HALF,metal,glow} from '../kit.js'
import {badge,board,practical} from '../world/graphics.js'
import {beam} from '../world/joinery.js'

const zRail=61.647,railY=6.822,head=.149,railOffset=(1.435+head)/2
const piers=[-125,-101,-77,-55,-32,-10,11,34.658,51.51,74,96,118,143]
const mortar='#908d81',stone='#ada799',shadow='#554d47',old='#848174',painted='#d3dad0'
const green='#436f68',darkGreen='#244844',wire='#262735',soot='#302f30',ink='#20282d',gray='#5b6669'
const black=metal('#2d3033',.437,.467),chrome=metal('#bdc7ca',.194,.85),steel=metal('#80817f',.48,.497)
const ruby=practical('#ff3924',2.617),lit=practical('#fff2d6',3.17)
const whistle=practical('#ffc482',1.322)
const sign=badge('翡翠川橋梁','KAWASEMI RIVER',darkGreen,'#f8edbf',{ratio:4.02})
const carLight=[practical('#ffe2a9',1.187),practical('#ffd68e',.912),practical('#fcf4d6',1.215),practical('#bddcdb',1.023)]
const teal='#197869',cream='#efe2c4',ochre='#d39943'

function crossing(ctx,p,a,b,index){
  const span=b-a,c=(a+b)/2,g=group(p,c,0,zRail)
  box(g,span-.036,.71,4.313,0,5.932,0,mortar)
  box(g,span-.023,.263,4.698,0,6.313,0,stone)
  box(g,span-.019,.114,3.847,0,6.461,0,shadow)
  for(const s of [-1,1]){
    box(g,span-.012,.086,.134,0,6.482,2.207*s,shadow)
    box(g,span,.221,.302,0,6.553,2.207*s,old)
    for(let k=0;k<4;k++){
      const x=span*((k+.5)/4-.5)
      box(g,span/4-.039,.662,.063,x,5.946,s*2.152,index%3===1?stone:mortar)
      box(g,.026,.626,.039,x+span/8-.019,5.933,s*2.151,shadow)
    }
    if(index%4===1)box(g,span,.122,.107,0,5.696,s*2.134,shadow)
    if(index!==7){
      for(let j=0;j<2;j++)box(g,span,.054,.046,0,6.909+j*.376,s*2.177,gray)
      const n=Math.ceil(span/1.43)
      for(let j=0;j<n;j++)box(g,.046,.801,.044,span*(j/n-.5),6.914,s*2.177,gray)
    }
  }
  const count=Math.ceil(span/.677)
  // The sleeper seats in the ballast and supports the bottom of the rail.
  for(let i=0;i<count;i++)box(g,.227,.128,2.237,span*((i+.5)/count-.5),6.576,0,mortar)
  if(index===7){
    for(const s of [-1,1]){
      const t=group(g,0,0,s*2.38)
      for(const y of [5.693,6.227,9.545]){
        box(t,span,.211,.134,0,y,0,green)
        for(const u of [-1,1])box(t,span+.016,.063,.327,0,y+u*.087,0,darkGreen)
      }
      const w=span/6
      for(let i=0;i<=6;i++){
        const x=w*(i-3)
        box(t,.144,3.353,.142,x,7.905,0,green)
        if(i<6){
          const p0=[x,i%2?9.539:6.37,0],p1=[x+w,i%2?6.37:9.539,0]
          beam(t,p0,p1,.116,.158,green)
          beam(t,[x,6.314,0],[x+w,5.689,0],.098,.091,darkGreen)
        }
        for(const y of [6.247,9.538]){
          box(t,.326,.336,.226,x,y,0,green)
          for(const u of [-1,1])for(const v of [-1,1])box(t,.046,.045,.261,x+.094*u,y+.095*v,0,darkGreen)
        }
      }
      board(t,2.662,.614,0,5.934,s*.207,sign,s===1?0:Math.PI,.376)
    }
    for(const x of [-3.31,3.31]){
      box(g,.484,.327,4.63,x,5.547,0,darkGreen)
      box(g,.821,.181,.741,x,5.465,-1.81,whistle)
      ctx.lamp(c+x,4.893,zRail-1.916,'#ffb565',2.245,7.485,1.392)
    }
  }
}
function pier(p,x,j){
  const g=group(p,x,0,zRail)
  box(g,1.421,5.948,3.13,0,2.501,0,mortar)
  box(g,1.617,1.122,3.413,0,.473,0,old)
  for(const a of [-1,1]){
    box(g,1.624,.331,.423,0,4.905,a*1.676,old)
    beam(g,[0,3.677,1.5*a],[0,5.234,2.06*a],1.422,.463,mortar)
    box(g,.184,3.925,.123,.489*a,2.962,-1.551,stone)
  }
  box(g,1.953,.461,4.387,0,5.153,0,stone)
  box(g,1.703,.221,3.274,0,5.475,0,shadow)
  for(const h of [1.195,3.522,4.149])box(g,1.423,.039,3.155,0,h,0,old)
  if(j%2===0){
    board(g,.45,.636,0,3.778,-1.58,badge('青 '+(10+j),'柱  No.',green,painted,{ratio:.778}),Math.PI,.204,false,gray,.043)
  }
  if(j<4||j>11)return
  for(let i=0;i<4;i++)box(g,.044,.971,.059,-.433+i*.245,.74,-1.708,'#e9bd4a')
}
function catenary(p,x,x2,j){
  const s=j%2?1:-1
  const h=11.639,top=12.732
  cyl(p,.092,6.747,x,9.672,zRail+s*2.132,gray,10)
  for(const y of [6.781,10.611,12.169])cyl(p,.116,.114,x,y,zRail+s*2.132,skyMetal,9)
  rod(p,[x,h+.471,zRail+s*2.132],[x,h+.634,zRail-s*.614],.044,skyMetal)
  rod(p,[x,h-.486,zRail+s*2.132],[x,h+.571,zRail+s*.281],.037,skyMetal)
  for(const a of [.16,.24,.32,.4,.48])rod(p,[x,h+.565,zRail+s*a],[x,h+.565,zRail+s*(a+.047)],.071,painted)
  rod(p,[x,h+.12,zRail+s*1.071],[x,h+.026,zRail],.025,skyMetal)
  cyl(p,.045,.833,x,h+.396,zRail,gray)
  box(p,.08,.081,2.771,x,top,zRail+s*1.119,gray)
  if(x2!=null){
    const d=x2-x,c=(x+x2)*.5
    box(p,d,.023,.024,c,h,zRail,wire)
    const messenger=cable(p,[[x,top,zRail],[c,top-.652,zRail],[x2,top,zRail]],.019,wire,12)
    for(let k=1;k<=3;k++){
      const point=messenger.geometry.parameters.path.getPointAt(k/4)
      cyl(p,.012,point.y-h,point.x,(point.y+h)/2,zRail,wire,5)
    }
  }
}
const skyMetal='#787b7b'
// Both outer pairs of spans enter covered maintenance sheds. Their track
// floor is the existing viaduct and the overhead wire continues inside.
function depot(p,entrance,end){
  const s=Math.sign(end-entrance),length=Math.abs(end-entrance)
  const g=group(p,(entrance+end)/2+s*1.326,0,zRail)
  const rear=s*length/2,front=-rear,pitch=length/8
  box(g,length,5.746,6.342,0,2.782,0,old)
  box(g,length+.21,.767,6.417,0,5.926,0,stone)
  for(const side of [-1,1]){
    box(g,length,7.154,.278,0,9.763,side*2.987,painted)
    box(g,.382,7.11,.452,front,9.774,side*2.966,green)
    box(g,length+.17,.253,.178,0,6.451,side*3.132,darkGreen)
    for(let i=0;i<3;i++)box(g,1.341,.103,.123,front+s*(3.1+i*4.4),10.916,side*2.809,whistle)
  }
  box(g,.265,7.216,6.23,rear-s*.058,9.8,0,mortar)
  box(g,.46,.516,6.491,front,13.017,0,green)
  box(g,length+.821,.294,6.945,0,13.351,0,darkGreen)
  box(g,length+.525,.113,6.783,0,13.534,0,green)
  for(const x of [-pitch*2.3,0,pitch*2.3]){
    box(g,2.72,.578,1.247,x,13.854,0,gray)
    box(g,2.967,.098,1.444,x,14.152,0,skyMetal)
  }
  // Ribbed cladding, clerestory glazing and shuttered service bays face
  // the town. The glazing is backed so neither train can pop into view.
  for(let i=0;i<=8;i++){
    const post=(i-4)*pitch
    box(g,.227,13.37,.276,post,6.62,-3.148,gray)
    if(i===8)break
    const x=post+pitch/2
    box(g,pitch-.573,1.498,.088,x,11.081,-3.163,darkGreen)
    box(g,pitch-.812,1.257,.073,x,11.084,-3.235,i%3===1?carLight[3]:'#496675')
    for(const dx of [-1.48,0,1.48])box(g,.064,1.367,.093,x+dx,11.086,-3.246,steel)
    box(g,pitch-.524,.094,.367,x,11.879,-3.243,gray)
    box(g,pitch-.634,4.51,.098,x,2.312,-3.195,shadow)
    box(g,pitch-.942,4.23,.124,x,2.074,-3.26,i%3===1?green:skyMetal)
    for(let j=0;j<9;j++)box(g,pitch-1.047,.042,.051,x,.441+j*.421,-3.331,gray)
    box(g,pitch-.416,.331,.446,x,4.504,-3.278,stone)
  }
  const badgeText=badge('山手電鉄　'+(s>0?'東':'西')+'車両区','YAMATE   •   RAIL DEPOT',darkGreen,painted,{ratio:4})
  board(g,4.124,1.031,-pitch*.5,8.347,-3.167,badgeText,Math.PI,.28,false,green)
  for(const y of [.69,5.29,6.63,12.47])box(g,.227,.192,6.495,rear+s*.107,y,0,green)
  for(let j=0;j<6;j++)box(g,.167,.151,3.911,rear+s*.087,9.19+j*.264,0,gray)
}
function bogie(p,u){
  const g=group(p,u,0,0)
  box(g,3.311,.321,2.067,0,.576,0,black)
  for(const x of [-.961,.961])cyl(g,.091,2.104,x,.381,0,black,10).rotation.x=HALF
  for(const s of [-1,1]){
    for(const x of [-.961,.961]){
      cyl(g,.384,.171,x,.381,s*railOffset,ink,16).rotation.x=HALF
      cyl(g,.242,.068,x,.377,s*.974,steel,12).rotation.x=HALF
      cyl(g,.122,.136,x,.377,s*1.049,black,9).rotation.x=HALF
    }
    box(g,3.127,.25,.117,0,.501,s*1.069,ink)
    for(const x of [-.481,.481])box(g,.272,.37,.157,x,.468,s*1.124,steel)
  }
}

function localCar(train,front){
  const g=group(train,front?9.02:-9.02,0,0)
  if(!front)g.rotation.y=Math.PI
  box(g,17.63,.282,2.65,0,.839,0,ink,.037)
  box(g,17.6,2.632,2.691,0,2.235,0,cream,.073)
  box(g,17.621,.863,2.743,0,1.291,0,teal)
  box(g,17.621,.088,2.759,0,1.835,0,ochre)
  box(g,17.617,.138,2.738,0,3.295,0,teal)
  box(g,17.557,.332,2.655,0,3.533,0,gray,.096)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*1.481
    box(g,1.447,.535,2.043,x,.513,0,i%2?gray:ink)
    for(const s of [-1,1])box(g,1.248,.317,.097,x,.537,s*1.032,i%3?steel:black)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*3.29
    box(g,3.164,.276,1.579,x,3.767,0,steel,.059)
    for(const s of [-1,1])for(let j=0;j<3;j++)box(g,2.613,.029,.031,x,3.718+j*.062,s*.798,gray)
  }
  for(const a of [-1,1]){
    const shell=group(g,0,0,1.362*a)
    if(a<0)shell.rotation.y=Math.PI
    for(const pos of [-6.863,-.143,6.579]){
      const x=pos*a
      box(shell,1.478,2.251,.039,x,2.056,.024,gray)
      for(const s of [-1,1]){
        const u=x+s*.347
        box(shell,.664,2.174,.051,u,2.041,.051,cream)
        box(shell,.683,.812,.057,u,1.359,.055,teal)
        box(shell,.489,.884,.056,u,2.381,.061,ink)
        box(shell,.434,.811,.031,u,2.381,.087,carLight[1])
        box(shell,.053,.141,.057,u-s*.219,1.756,.074,black)
      }
    }
    for(const [k,u] of [-8.051,-5.296,-3.981,-2.731,-1.517,1.212,2.483,3.743,5.018,8.026].entries()){
      const x=u*a,w=k===0||k===9?.651:1.191
      box(shell,w,1.076,.062,x,2.453,.01,ink,.037)
      box(shell,w-.078,.978,.047,x,2.45,.041,k===9&&front?'#36606a':carLight[(k+Number(front))%4])
      box(shell,w,.046,.037,x,2.754,.078,gray)
      if(k%3===0)box(shell,.061,1.011,.044,x,2.459,.079,gray)
      if(k===1||k===7){
        box(shell,.58,.153,.074,x,3.085,.015,soot)
        panel(shell,.464,.111,x,3.09,.054,badge(front?'青葉坂':'山手町','','#252d35','#f7b65c',{ratio:4.211,rim:false}),0,0,.757)
      }
      if(k%3===1)box(shell,w-.081,.145,.043,x,1.559,.028,cream)
    }
    panel(shell,1.041,.262,1.218*a,1.309,.013,badge(front?'A  214':'A  213','','#20695e','#fff9db',{ratio:4.03,rim:false}),0,0,.155)
  }
  // Curved cab cheeks, head code, tail lamps and a diamond pantograph.
  const cab=group(g,8.809,0,0);cab.rotation.y=HALF
  box(cab,2.625,2.581,.202,0,2.177,0,teal,.087)
  box(cab,2.52,1.447,.193,0,2.688,.064,ink,.066)
  box(cab,2.268,.874,.052,0,2.529,.184,'#263c48')
  for(const s of [-1,1]){
    box(cab,.057,1.262,.041,s*.374,2.481,.21,gray)
    box(cab,.373,.199,.08,s*.831,1.529,.138,front?lit:ruby,.036)
    rod(cab,[s*.626,2.124,.224],[s*1.106,2.711,.224],.017,black,7)
    if(front)glow(cab,s*.831,1.534,.201,1.727,'#ffe6ae',.595)
  }
  box(cab,2.496,.145,.059,0,1.77,.108,cream)
  box(cab,2.291,.427,.134,0,.789,.129,gray)
  panel(cab,1.374,.214,0,3.18,.164,badge('普通  ｜  青葉坂','','#1f252f','#ffb663',{ratio:6.084,rim:false}),0,0,1.169)
  const u=front?-6.646:6.598
  box(g,1.901,.189,1.391,u,3.753,0,charcoal)
  const top=11.639-railY
  for(const j of [-1,1]){
    for(const k of [-1,1]){
      rod(g,[u,3.85,.556*j],[u+k*.784,4.302,.556*j],.032,black)
      rod(g,[u+k*.784,4.302,.556*j],[u,top-.039,.556*j],.032,black)
    }
  }
  box(g,.196,.052,1.932,u,top-.027,0,steel)
  freeze(g)
}
const charcoal='#393f42'
function local(ctx){
  const t=group(ctx.root,0,railY,zRail)
  t.name='山手電鉄 二両編成';t.visible=false
  // The suspension moves the car bodies and their shared gangway. The
  // bogies stay at rail height, including at the top of the oscillation.
  const running=group(t),coach=group(t)
  for(const x of [-9.02,9.02])for(const d of [-6.045,6.045])bogie(running,x+d)
  freeze(running)
  const gangway=group(coach)
  box(gangway,.558,2.31,1.549,0,2.184,0,black)
  for(const x of [-.163,-.059,.059,.163])box(gangway,.055,2.35,1.609,x,2.184,0,charcoal)
  freeze(gangway)
  localCar(coach,true);localCar(coach,false)
  // A moving train needs its own visibility test. It must not inherit
  // occlusion from its position when the scene is built.
  t.traverse(o=>o.userData.skipSight=true)
  const state={x:0,y:railY+1.6,z:zRail,direction:1,velocity:0,visible:false}
  ctx.localTrain=state
  ctx.update.push((seconds,dt,p)=>{
    const cycle=(seconds+9.118)%106.474
    const back=cycle>51.459
    const time=back?cycle-51.459:cycle
    const dir=back?-1:1,v=back?11.586:12.423
    const x=(time*v-120.116)*dir
    state.velocity=v*dir;state.x=x;state.direction=dir
    // Only spawn or retire a consist when both cars are inside a shed.
    const onRails=x>piers[0]+18.5&&x<piers.at(-1)-18.5
    state.visible=onRails&&Math.abs(x-p.x)<117&&p.z>-29.3&&p.y> -2.755
    t.visible=state.visible
    if(t.visible){
      t.position.x=x;t.rotation.y=back?Math.PI:0
      coach.position.y=.009*Math.sin(time*16.76)
    }
  })
}
export function railway(ctx){
  const p=group(ctx.root);p.name='山手電鉄 ・ 翡翠川橋梁'
  const length=piers.at(-1)-piers[0],middle=piers[0]+length*.5
  for(const s of [-1,1]){
    const z=zRail+s*railOffset
    box(p,length,.151,.122,middle,6.703,z,steel)
    box(p,length-.012,.052,head,middle,railY-.026,z,chrome)
  }
  for(let i=0;i<piers.length;i++){
    const x=piers[i],next=piers[i+1]
    pier(p,x,i)
    if(next)crossing(ctx,p,x,next,i)
    catenary(p,x,next,i)
  }
  depot(p,piers[2],piers[0])
  depot(p,piers.at(-3),piers.at(-1))
  freeze(p)
  local(ctx)
}
