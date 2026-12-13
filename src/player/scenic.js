import {smooth} from '../world/plan.js'
import {route} from './guide.js'

// The hosted walk uses the marked crossing and the wide side of the bend.
// Each leg is searched independently. An ordinary point-to-point route
// remains available if any of these optional waypoints is obstructed.
const turnouts=[
  null,
  [[14.035,-44.523,0],[12.226,-33.12,0],[12.166,-6.1,0],[11.531,3.716,0],
   [9.069,4.987,0],[4.107,4.371,0],[1.762,2.993,0],[1.622,.796,0]],
  [[1.62,2.338,0],[3.356,4.473,0],[8.656,5.035,0],[9.344,6.859,0],
   [9.303,12.759,0],[8.422,14.165,0],[5.071,14.31,0]]
]
export function scenicPlan(nav,from,to,leg){
  const via=turnouts[leg]
  if(!via)return null
  const path=[]
  let length=0
  for(const point of [...via,to]){
    const step=route(nav,from,point)
    if(!step)return null
    if(path.length)path.pop()
    path.push(...step.path)
    length+=step.length
    from=point
  }
  return {path,length}
}

// A glance from one point of interest to another during a pause. All
// targets stay in world coordinates and the walker's head stays on its feet.
const scans=[
  [[21.921,1.161,-43.323],[20.071,1.521,-43.513],2.5,5.34],
  [[.92,1.362,-7.547],[5.69,1.397,-5.346],.44,4.43],
  [[4.72,1.632,21.053],[4.72,-.635,21.75],1.6,4.8],
  [[-3.217,-5.452,35.814],[3.15,-5.676,35.536],1.57,5.38],
  [[227.201,-5.17,26.73],[218.62,-4.957,26.31],2.32,5.346],
  [[241.258,6.782,-40.317],[190.023,1.801,-44.201],1.31,5.13],
  null
]
export function scenicLook(leg,elapsed,aim){
  if(!scans[leg])return aim
  const [a,b,min,max]=scans[leg],t=smooth(min,max,elapsed)
  return a.map((v,i)=>v+(b[i]-v)*t)
}
export function glance(leg,x,z){
  if(leg===1&&z<2.68&&x>10.382){
    // Passing the mountain inn, the little pharmacy, then the lit eaves.
    const tree=smooth(-45.5,-44.771,z)*(1-smooth(-44.123,-41.727,z))
    const west=smooth(-23.92,-19.49,z)*(1-smooth(-17.737,-14.131,z))
    const store=smooth(-8.691,3.312,z)
    return [.527*tree+.391*west-.686*store,.056*tree+.037*west+.104*store]
  }
  if(leg===1){
    const store=smooth(2.236,6.726,x)
    return [-.337*store-.336*smooth(8.678,11.692,x),.132*store]
  }
  if(leg===2){
    const station=smooth(6.5,11.416,z)*(1-smooth(12.372,14.27,z))
    return [-.411*station,.114*station]
  }
  if(leg===6&&z< -9){
    const water=smooth(-10.5,-14.65,z)
    const shore=1-smooth(189.541,205.713,x)
    return [-(.468+.592*shore)*water,(.054+.054*shore)*water]
  }
  return null
}

