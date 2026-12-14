import {clamp} from '../../world/plan.js'

export const quay=x=>4.5-9*clamp((x-149)/9)
export const TUNNEL_Z=8.32
export const strand=[158,222]
export const groyneTip=-18.469
export const beachStairs=[166.81,214.39]
export const sandLine=x=>-22.71-2.061*Math.cos(x*.176)-1.317*Math.sin(x*.329)
export const beachY=(x,z)=>-1.896+1.084*(z+4.5)/(-sandLine(x)-4.5)
export const WATER=-2.98
export const quayBands=[[104,149],[149,158],[158,222],[222,258]]
export const bGate=[218,9.167,0]
export const shoreJunction=[159,7.976,0]
export const tunnelWest=[73.118,TUNNEL_Z,0]
export const tunnelEast=[106.413,TUNNEL_Z,0]


export const TOWER=[246,-41.6]
export const PIER_Y=.092
export const TOWER_RISE=10.56
export const TOP=PIER_Y+TOWER_RISE
export const pierGate=[246,-3.386,0]
export const lightGate=[246,-37.394,PIER_Y]
export const gallery=[246.387,-37.679,TOP]


export const HILL_Y=4.32
export const TRAM_Y=5.292
export const TRAM_X=131.254
export const TRAM_Z=31.771
export const gardenGates=[[130.57,11.726,0],[159.359,28.991,0]]
export const DOCK=[229.35,-3.414,0]
export const DOCK_Y=-1.917

