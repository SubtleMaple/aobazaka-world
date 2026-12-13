import {scenicPlan,scenicLook,glance} from './scenic.js'
import {connection} from './connection.js'
import {route} from './guide.js'
import {lookup,arrived} from './places.js'
import {EYE,clamp,smooth} from '../world/plan.js'

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const point=p=>[p.x,p.z,p.y]
function segDist(p,a,b){
  const x=b[0]-a[0],z=b[1]-a[1],y=b[2]-a[2]
  const t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*z+(p[2]-a[2])*y)/(x*x+z*z+y*y||1))
  return Math.hypot(a[0]+t*x-p[0],a[1]+t*z-p[1],a[2]+t*y-p[2])
}
const tours={
  express:[['hill',0],['seven',0],['metro',1],['metro',0],['coast',1],['coast',0],['beach',0]],
  five:[['seven',0],['yamada',1],['yamada',2],['glass',0],['glass',1],['hill',0],['hill',1],['metro',0],['metro',2]],
  lights:[['ramen',0],['market',0],['sento',0],['laundry',0],['records',0],['park',0],['river',2],['tea',1],['tea',0],['bus',0],['shrine',0]],
  coast:[['lookout',1],['lookout',0],['tram',0],['coffee',0],['coffee',1],['beach',0],['coast',0],['ichiba',1],['port',1],['beacon',1],['beacon',0]],
  river:[[ 'metro',1],['metro',0],['metro',2],['river',0],['river',1],['shrine',0]]
}
export function trip(nav,callbacks={},ctx=null){
  const state={goal:null,index:0,path:[],next:1,meters:0,angle:0,auto:false,stopped:false,halted:false,
    tour:'',transfer:'',leg:0,total:0,delay:0,prompt:'',counter:0}
  let idle=0,last=null,stuck=0,tries=0,running=0
  const notify=msg=>callbacks.notice?.(msg)
  const train=ctx&&connection(nav,ctx,state,next,notify)
  function cancel(){
    state.transfer='';state.prompt=''
    state.goal=null;state.path=[];state.halted=false;state.auto=false;state.tour='';state.delay=0;state.stopped=false
    state.counter++
    last=null;idle=stuck=tries=running=0
  }
  function read(){
    return state.goal?.points[state.index]
  }
  function preview(feet,destination,index=0){
    if(nav.ride)return null
    const pt=destination.points[index][1]
    return route(nav,point(feet),pt)
  }
  function begin(feet,destination,index=0,automatic=false,plan=null,sequence=false){
    plan=plan||preview(feet,destination,index)
    if(!plan){
      notify('这一步位置太窄，请走到开阔处再试')
      return false
    }
    if(!sequence)cancel()
    state.goal=destination;state.index=index;state.auto=automatic
    state.path=plan.path;state.meters=plan.length;state.next=1;state.delay=0
    state.stopped=false;state.counter++;state.prompt=''
    last=point(feet);stuck=idle=running=tries=0
    callbacks.changed?.(destination)
    return true
  }
  function startTour(feet,id){
    const stages=tours[id]
    if(!stages)return false
    const [poi,idx]=stages[0]
    if(!begin(feet,lookup(poi),idx,true))return false
    state.tour=id;state.leg=0;state.total=stages.length
    return true
  }
  function next(feet){
    const stages=tours[state.tour]
    if(!stages||state.leg>=stages.length-1){
      if(stages)notify('漫步结束 · '+state.total+' 处风景')
      cancel()
      return
    }
    const [poi,idx]=stages[++state.leg]
    const place=lookup(poi)
    const plan=state.tour==='express'?scenicPlan(nav,point(feet),place.points[idx][1],state.leg):null
    if(!begin(feet,place,idx,true,plan,true))cancel()
  }
  function override(){
    if(!state.auto||train?.control())return
    if(state.transfer){
      cancel()
      notify('已接管行走 · 可自行上下车')
      return
    }
    state.auto=false;state.tour='';state.halted=false
    if(state.delay>0){cancel();return}
    state.counter++
    notify('已接管行走 · P 继续引路')
  }
  function replan(feet){
    const trip=preview(feet,state.goal,state.index)
    if(trip){
      state.path=trip.path;state.next=1;state.meters=trip.length;state.stopped=false
    }else{
      state.stopped=true
      if(state.auto){override();notify('请向路中间走几步，再继续引路')}
    }
    last=point(feet);idle=0;state.counter++
    return !!trip
  }
  function toggle(feet){
    if(!state.goal)return
    if(state.auto){
      state.halted=!state.halted;state.counter++
      notify(state.halted?'已暂停带路':'继续带路')
    }else if(replan(feet)){state.auto=true;state.counter++;running=0;tries=0;stuck=0}
  }
  function target(path,i,p,d){
    let a=p
    for(;i<path.length;i++){
      const b=path[i],k=near(a,b)
      if(d<k){
        const t=d/(k||1)
        return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]
      }
      d-=k;a=b
    }
    return path.at(-1)
  }
  function frame(dt,feet,yaw,pitch,speed){
    if(!state.goal)return null
    if(state.halted)return {length:0,turn:0,tilt:0}
    if(state.transfer)return train.frame(dt,feet,yaw,pitch)
    const p=point(feet),[title,pt,aim]=read()
    let path=state.path,i=state.next,auto=state.auto
    if(state.delay>0){
      state.delay=Math.max(0,state.delay-dt)
      if(!state.delay){
        if(train&&state.tour==='express'&&state.leg===3)train.start()
        else next(feet)
        return null
      }
      const [x,y,z]=state.tour==='express'?scenicLook(state.leg,5.411-state.delay,aim):aim
      const d=Math.hypot(x-p[0],z-p[1])
      return {turn:wrap(Math.atan2(p[0]-x,p[1]-z)-yaw),tilt:Math.atan2(y-EYE-p[2],d)-pitch,length:0}
    }
    const d=near(p,pt)
    if(arrived(feet,pt,auto?.024:1.156)){
      callbacks.arrive?.(state.goal,title)
      if(!auto){cancel();return null}
      state.delay=state.tour?5.411:2.171;state.meters=0
      state.counter++
      return {length:0,turn:0,tilt:0}
    }
    while(i<path.length-1&&near(path[i],p)<(auto?.018:.62))i++
    const at=path[i]
    if(!at){cancel();return null}
    idle+=dt
    if(!auto){
      if(idle>.52&&last&&dist(p,last)>.633){
        const off=segDist(p,path[i-1],at)
        if(off>1.43||state.stopped||near(p,at)>near(path[i-1],at)+1.1){
          if(replan(feet)){i=1;path=state.path}
        }else{last=p;idle=0}
      }
    }else{
      if(last&&dt>.001&&running>.387&&near(last,p)<.00022)stuck+=dt
      else if(near(last,p)>.003)stuck=Math.max(0,stuck-dt*3)
      if(stuck>1.711){
        if(tries++<2)replan(feet)
        else{override();notify('前方暂时不通 · 可自行绕行');state.stopped=true}
        stuck=running=0
        return null
      }
      last=p
    }
    state.next=i
    let m=dist(p,path[i])
    for(let j=i;j<path.length-1;j++)m+=dist(path[j],path[j+1])
    state.meters=m
    const lookahead=target(path,i,p,Math.min(1.927,Math.max(.57,m)))
    const ax=lookahead[0]-p[0],az=lookahead[1]-p[1]
    const desired=Math.atan2(-ax,-az)
    const facing=wrap(desired-yaw)
    state.angle=-facing
    if(!auto)return null
    const x=at[0]-p[0],z=at[1]-p[1],len=Math.hypot(x,z)
    const slope=Math.atan2(lookahead[2]-p[2],Math.max(.72,Math.hypot(ax,az)))
    const climb=Math.abs(slope)>.137
    const look=state.tour==='express'&&glance(state.leg,p[0],p[1])
    const change=wrap(facing+(look?look[0]:0))
    const incline=-.046+clamp(slope*.57,-.49,.351)+(look?look[1]:0)
    const start=1-smooth(.716,1.566,Math.abs(change))
    const pace=speed===.62?.62:speed>2.2?3.246:1.966
    const walk=pace*start*(climb?.808:1)*(.35+.65*smooth(.01,.81,d))
    running+=dt*start
    return {turn:change,tilt:incline-pitch,x:x/(len||1),z:z/(len||1),speed:walk,length:len}
  }
  return {state,begin,startTour,ride:train?.ride,toggle,cancel,preview,override,frame,read}
}

