import {inSubway} from '../world/plan.js'
import {shoreJunction,tunnelEast,tunnelWest,bGate,beachStairs,DOCK,lightGate,pierGate,gardenGates} from '../places/shore/plan.js'
import {RADIUS} from './navigation.js'

// A weighted A* on the same stacked walking surfaces used by the player.
// Planning ignores sliding doors, which sense an approaching pedestrian.
// It never treats a closed wall as a path and never changes player position.
class Heap {
  items=[]
  push(v){
    const a=this.items
    let i=a.length
    while(i>0){
      const parent=(i-1)>>1
      if(a[parent].cost<=v.cost)break
      a[i]=a[parent];i=parent
    }
    a[i]=v
  }
  pop(){
    const a=this.items,first=a[0],v=a.pop()
    if(a.length){
      let i=0
      while(i*2+1<a.length){
        let next=i*2+1
        if(next+1<a.length&&a[next+1].cost<a[next].cost)next++
        if(v.cost<=a[next].cost)break
        a[i]=a[next];i=next
      }
      a[i]=v
    }
    return first
  }
}
const offsets=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]
const code=(i,j,y)=>i+4096*(j+2048*Math.round(y))
const distance=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
function clear(nav,a,b,r){
  const n=Math.ceil(distance(a,b)/.068)
  let y=a[2]
  for(let j=1;j<=n;j++){
    const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n
    y=nav.level(x,z,y)
    if(!Number.isFinite(y)||!nav.canFit(x,z,y,r,false))return false
  }
  return Math.abs(y-b[2])<.18
}
function smooth(nav,points,r){
  const path=[points[0]]
  for(let i=0;i<points.length-1;){
    let k=i+1
    for(let j=k+1;j<points.length;j++){
      if(!clear(nav,points[i],points[j],r))break
      k=j
    }
    i=k;path.push(points[i])
  }
  return path
}
function search(nav,start,goal,step,maxNodes){
  const [sx,sz,sy]=start,[gx,gz,gy]=goal
  const open=new Heap(),visited=new Map()
  const root={i:0,j:0,x:sx,z:sz,y:sy,cost:0,g:0}
  visited.set(code(0,0,sy),root)
  open.push(root)
  const radius=RADIUS+.016
  const trainStart=sy< -6.5&&sz>34.743
  while(open.items.length&&visited.size<maxNodes){
    const from=open.pop()
    if(from.closed)continue
    from.closed=true
    if(Math.hypot(from.x-gx,from.z-gz)<step*1.38&&Math.abs(from.y-gy)<.25&&clear(nav,[from.x,from.z,from.y],goal,RADIUS)){
      const path=[goal]
      for(let n=from;n;n=n.from)path.push([n.x,n.z,n.y])
      return smooth(nav,path.reverse(),radius)
    }
    for(const [di,dj] of offsets){
      const i=from.i+di,j=from.j+dj,x=sx+i*step,z=sz+j*step
      const y=nav.level(x,z,from.y)
      if(!Number.isFinite(y)||(!trainStart&&y< -6.5&&z>34.743))continue
      const key=code(i,j,y),old=visited.get(key)
      if(old?.closed)continue
      const cost=from.g+Math.hypot(step*di,step*dj,y-from.y)
      if(old&&old.g<=cost)continue
      if(!nav.canFit(x,z,y,radius,false))continue
      if(di&&dj){
        const a=(x+from.x)*.5,b=(z+from.z)*.5
        if(!nav.canFit(a,b,nav.level(a,b,from.y),radius,false))continue
      }
      const margin=nav.canFit(x,z,y,.364,false)?0:step*.71
      const g=cost+margin
      if(old&&old.g<=g)continue
      if(old)old.closed=true
      const heuristic=Math.hypot(x-gx,z-gz,(y-gy)*1.75)
      const node={x,y,z,i,j,g,cost:g+1.47*heuristic,from}
      visited.set(key,node)
      open.push(node)
    }
  }
  return null
}

const stationGates=[[4.72,15.12,0],[29.03,22.25,0]]
const inn=p=>p[0]>19.28&&p[0]<25.392&&p[1]>-49.69&&p[1]<-41.236&&p[2]>.39
const innGate=[19.4,-45.465,.435]
const houseGate=[-24.878,-24.71,.105]
const below=p=>inSubway(p[0],p[2],p[1])
const sand=p=>p[1]<-4.469&&p[0]>=158&&p[0]<=222
const dock=p=>p[1]<-4.469&&p[0]>222&&p[0]<239
const pier=p=>p[1]<-4.469&&p[0]>239
const tower=p=>pier(p)&&p[1]<-35.667
const garden=p=>p[0]>116.424&&p[0]<158.317&&p[1]>12.914&&p[1]<39.241&&p[2]>.09
function viaShore(a,b){
  const join=[]
  if(garden(a)&&!garden(b)){
    const east=b[0]>158.771&&b[1]>1.817&&a[1]>22.647
    join.push(gardenGates[east?1:0])
  }
  if(tower(a)&&!tower(b)&&a[2]>.16)join.push(lightGate)
  if(pier(a)&&!pier(b))join.push(pierGate)
  if(dock(a)&&!dock(b))join.push(DOCK)
  if(sand(a)&&!sand(b)){
    const score=x=>Math.hypot(a[0]-x,a[1]+8.92)+Math.hypot(b[0]-x,b[1]+3.42)
    const x=score(beachStairs[0])<score(beachStairs[1])?beachStairs[0]:beachStairs[1]
    join.push([x,-3.316,0])
  }
  if(below(a)&&(!below(b)||(a[0]>92)!==(b[0]>92))){
    join.push(a[0]>92?bGate:stationGates[stationFor(a,b)])
  }
  if(home(a)&&!home(b))join.push(houseGate)
  if(inn(a)&&!inn(b))join.push(innGate)
  return join
}
const home=p=>p[0]>-25.63&&p[0]<-17.33&&p[1]>-29.96&&p[1]<-25.74&&p[2]>.18
function stationFor(inside,outside){
  if(inside[2]>-4.91)return inside[0]>10?1:0
  const score=p=>distance(inside,p)+distance(outside,p)
  return score(stationGates[0])<score(stationGates[1])?0:1
}
export function route(nav,from,to){
  if(!nav.canFit(to[0],to[1],to[2],RADIUS,false))return null
  const points=[from,...viaShore(from,to)]
  const end=[to,...viaShore(to,from)]
  const east=points.at(-1)[0]<end.at(-1)[0]
  const links=[tunnelWest,tunnelEast,shoreJunction]
  // The walking route never shortcuts by warping to a station. Segment at
  // entrances, then run the same geometry search in both neighbourhoods.
  for(const pt of east?links:links.reverse()){
    const start=points.at(-1)[0],goal=end.at(-1)[0]
    if(pt[0]>Math.min(start,goal)+.018&&pt[0]<Math.max(start,goal)-.018)points.push(pt)
  }
  points.push(...end.reverse())
  const path=[]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const stair=below(a)||below(b)||home(a)||home(b)
    const line=clear(nav,a,b,RADIUS+.016)?[a,b]:search(nav,a,b,stair?.179:.265,stair?31000:42000)
      ||search(nav,a,b,.175,90000)
    if(!line)return null
    if(path.length)path.pop()
    path.push(...line)
  }
  return {path,length:path.reduce((sum,p,i)=>sum+(i?distance(p,path[i-1]):0),0)}
}
