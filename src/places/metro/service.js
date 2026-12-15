import {group,freeze} from '../../kit.js'
import {SITES,clamp,ease,COAST} from '../../world/plan.js'
import {trackZ} from '../../districts/14-st-union-square/track.js'
import {carNotices} from './notices.js'
import {makeTrain,carNumberTexture} from '../../districts/14-st-union-square/train.js'

// One train, two stops and a continuous double-ended shuttle. Only the four
// doorways on car 1 and the platform end of car 2 are in the platform zone.
const spacing=18.28,first=.78,axles=10
const dwell=31,run=27,half=dwell+run
export const cycle=half*2
const opened=2.4,closing=dwell-2.15
const positions=[-6.36,-2.12,2.12,6.36],entrances=[]
for(let i=0;i<2;i++)for(const d of positions){
  const x=first-spacing*i+d
  if(x>=-12.68)entrances.push(x)
}
entrances.sort((a,b)=>a-b)
const zone=[0,COAST],edge=1.986,screenZ=SITES.metro[2]+edge
export const names=['青叶坂','水之宫']
const approach=9.1,cruise=COAST/(run-approach)
export function trainPosition(t){
  const a=t%half,s=clamp(a-dwell,0,run),tail=run-s
  const offset=s<approach?.5*cruise*s*s/approach:
    tail<approach?COAST-.5*cruise*tail*tail/approach:cruise*(s-approach*.5)
  return first+(t>=half?COAST-offset:offset)
}
export function doorProgress(t){
  return ease(clamp(Math.min((t-.76)/(opened-.76),(dwell-.72-t)/(dwell-.72-closing))))
}
function build(role,opening,notices){
  const car=group({add(){}})
  const leaves=opening?[group(car),group(car)]:null
  if(leaves)for(const g of leaves)g.rotation.y=Math.PI
  if(leaves&&role==='middle')leaves.endOnly=true
  const shell=makeTrain(car,role,leaves,notices)
  notices.gallery(shell,role)
  freeze(shell)
  if(leaves)for(const g of leaves)freeze(g)
  return {car,leaves}
}
function platformDoors(ctx,stop,screens){
  const origin=zone[stop],site=[origin,SITES.metro[1],SITES.metro[2],0]
  const n=ctx.nav.local(site,'青葉線 車内')
  const wall=(x,z,w,d)=>n.block(x,z,w,d,1.12,3.084)
  const doors=[]
  let left=-26.142
  for(const x of entrances){
    screens.push(wall((left+x-.635)*.5,edge,x-left-.635,.128))
    left=x+.635
    for(const s of [-1,1]){
      const leaf=ctx.nav.dynamic(origin+x+s*.326,screenZ,.654,.102,-7.28,-5.23,'乗降口')
      screens.push(leaf.body)
      doors.push([leaf,origin+x,s])
    }
  }
  screens.push(wall((left+13.64)*.5,edge,13.64-left,.128))
  for(let i=0;i<2;i++){
    const x=first-i*spacing
    n.floor(x,3.49,17.35,3.47,1.147,'train')
    wall(x,5.065,17.42,.15)
    wall(x-8.536,3.64,.202,2.96)
    wall(x+(i===0?7.23:8.536),3.64,.194,2.96)
    for(const dx of [-4.24,0,4.24]){
      wall(x+dx,3.64,.068,.068)
      for(const s of [-1,1])wall(x+dx,3.64+s*1.08,2.516,.677)
    }
    for(const a of [-1,1])for(const s of [-1,1])wall(x+a*7.88,3.64+s*1.08,1.52,.677)
  }
  return opening=>{
    for(const [b,cx,s] of doors)b.move(cx+s*(.326+.714*opening),screenZ)
  }
}
function modeAt(a,hold){
  return hold?'hold':a<.76?'stopped':a<opened?'opening':a<closing-2?'dwell':
    a<closing?'bell':a<dwell?'closing':a<dwell+run*.5?'departing':'arriving'
}
export function service(ctx){
  const p=group(ctx.subway,0,-8.4,33)
  ctx.stock=p
  const screens=[]
  const stops=zone.map((x,i)=>({x,i,mode:'away',remaining:0,opening:0,setDoors:platformDoors(ctx,i,screens)}))
  const train={t:6,opening:1,x:first,velocity:0,mode:'dwell',holding:false,boarded:false,stops,station:0,side:0}
  const notices=carNotices()
  const second=build('middle',true,notices)
  const cars=[build('lead',true,notices),second]
  for(let i=2;i<axles-1;i++)cars.push({car:second.car.clone()})
  cars.push(build('tail',false,notices))
  for(let i=0;i<cars.length;i++){
    const {car}=cars[i]
    car.name='青葉線 Q・'+(i+1)+'号車'
    if(i){
      const number=carNumberTexture(9468-i)
      car.traverse(o=>{
        if(!o.material?.userData.carNumber)return
        o.material=o.material.clone()
        o.material.map=number
      })
    }
    p.add(car)
    car.position.z=trackZ
    car.visible=false
  }
  p.traverse(o=>o.userData.coach=true)
  const nav=ctx.nav
  // Skip only the shuttle clock. The next simulation tick updates the train,
  // platform barriers, boarding action and signs together before rendering.
  train.canSummon=()=>{
    const stop=stops[train.side]
    return !nav.ride&&!train.boarded&&!train.holding&&!stop.ready
  }
  train.summon=()=>{
    if(!train.canSummon())return
    train.t=half*train.side+opened
  }
  // Keep the track boundary in force even when there is no visible train.
  // Use the same sliding panels as walking. A flying visitor cannot hover
  // in the path of the incoming stock by rising above the panels.
  const projected={x:0,y:-7.26,z:0}
  train.constrainFlight=(p,r)=>{
    r=Math.max(r,nav.radius)
    if(p.y>=-3||Math.abs(p.z-screenZ)>r+.07)return
    projected.x=p.x;projected.z=p.z
    for(const wall of screens)nav.project(projected,wall,r)
    p.x=projected.x;p.z=projected.z
  }
  // Navigation stores a carriage floor at both stations, even between
  // trains. A saved flight origin in a car must resolve to a real platform.
  train.platformAt=x=>{
    const station=zone[Number(x>COAST/2)]
    const exits=entrances.map(d=>station+d).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))
    for(const cx of exits){
      const z=34.31,y=nav.level(cx,z,-7.26)
      if(Number.isFinite(y)&&nav.lastKind!=='train'&&nav.canFit(cx,z,y))return [cx,y,z]
    }
  }
  ctx.train=train
  const action={
    id:'ride',x:0,y:-7.253,z:36.41,radius:3.3,enabled:false,hint:'',tip:'',
    run(){
      if(!action.enabled||nav.ride)return
      const from=train.station,to=1-from
      nav.ride={from,to,target:names[to],dx:action.x-train.x,x:action.x,z:action.z}
      train.t=half*from+closing-2.029
      action.enabled=false
    }
  }
  ctx.actions.push(action)
  ctx.update.push((t,dt,feet)=>{
    let {x,y,z}=feet
    const ride=nav.ride
    const origin=train.t>=half?1:0
    let a=train.t%half
    const local=x-zone[origin]
    const inCoach=y< -6&&z>35.038&&z<38.26&&local> -26.38&&local<8.624
    const threshold=y< -6&&z>34.53&&z<35.6&&entrances.some(cx=>Math.abs(local-cx)<.98)
    // A person who is still across the yellow line always has priority over
    // the timetable. An explicit ride is available only inside a stopped car.
    const canEnter=threshold&&doorProgress(a)>.251
    const hold=!ride&&(inCoach||canEnter)&&a>=opened&&a<dwell
    if(hold){
      a=a>closing?Math.max(closing,a-1.63*dt):Math.min(a+dt,closing-3.52)
      train.t=half*origin+a
    }else train.t=(train.t+dt)%cycle
    a=train.t%half
    const stop=train.t>=half?1:0
    const opening=doorProgress(a)
    const px=trainPosition(train.t)
    train.station=stop;train.holding=hold
    train.mode=modeAt(a,hold)
    train.x=px;train.opening=opening
    train.direction=stop?-1:1
    train.velocity=Math.abs((trainPosition((train.t+.01)%cycle)-px)*100)
    train.boarded=!!ride||inCoach
    if(ride){
      x=feet.x=ride.x=px+ride.dx
      if(stop===ride.to&&a>=opened){
        nav.ride=null
        ctx.notice?.(names[stop]+'站到了 · 车门已开',3961)
      }
    }
    train.side=Number(x>COAST*.5)
    for(const info of stops){
      const here=stop===info.i
      const phase=(train.t+cycle-half*info.i)%cycle
      info.mode=here&&phase<dwell+run*.5?train.mode:phase>cycle-run*.5?'arriving':'away'
      info.remaining=Math.ceil(phase<dwell?dwell-phase:cycle-phase)
      info.opening=here?opening:0
      info.ready=info.mode==='dwell'&&info.opening>.996&&info.remaining>=6
      info.setDoors(info.opening)
    }
    action.enabled=!nav.ride&&inCoach&&z>=35.436&&hold&&opening>.992
    action.x=x;action.z=z;action.hint='乘车去'+names[1-stop]
    action.tip='青叶线 · 开往'+names[1-stop]
    const visible=y< -3.142&&z>19.37
    p.visible=visible
    ctx.uni.trainPosition.value=px
    if(!visible)return
    notices.update(train)
    for(let i=0;i<cars.length;i++){
      const {car,leaves}=cars[i]
      car.position.x=px-i*spacing
      car.visible=Math.abs(car.position.x-x)<40
      if(leaves){
        leaves[0].position.x=-opening*.715
        leaves[1].position.x=opening*.715
        for(const leaf of leaves)leaf.position.z=opening*.032
      }
    }
  })
}

