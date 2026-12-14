// All distances are metres. +X is east, -Z is north. Preserve Seven's shop origin.
export const HOME = [9.52,13.44,1.60,1.78,0]
export const EYE = 1.585
export const SITES = {
  store:[0,0,0,0], yamada:[-35,0,3.12,0], komorebi:[-21.5,.105,-25,0],
  hill:[18.25,0,-47,2], metro:[0,-8.4,33,0],
}
export const COAST=218
export const BOUNDS = [-68,257,-65,54]
export const inSubway=(x,y,z=23)=>y<-.25&&(x<34||x>181&&z>6)
export const SEAM=91
export const WATER_LEVEL=-2.98
export const POND = [60.246,23.528,3.579,4.221]
export const RIVER = [38,48]
export const CROSSINGS = [[-20.3,-16.7],[4.4,14.6],[34.1,37.9]]
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
// The high part spans the west-bank footpath. The longer east descent
// clears the striped crossing at x=50.04 before reaching the junction.
export const ROAD_BRIDGE={west:29.45,top:37.7,end:41.1,east:49.9,rise:.66,curb:.077}
export function bridgeHeight(x){
  const {west,top,end,east,rise}=ROAD_BRIDGE
  return rise*clamp(Math.min((x-west)/(top-west),(east-x)/(east-end)))
}
export const ease=x=>x*x*(3-2*x)
export const smooth=(a,b,t)=>ease(clamp((t-a)/(b-a)))
export const inside=(x,z,[x0,x1,z0,z1],pad=0)=>x>x0-pad&&x<x1+pad&&z>z0-pad&&z<z1+pad
export const center=(a,b)=>(a+b)*.5
export function axes([x,y,z,quarter=0]){
  const c=Math.round(Math.cos(quarter*Math.PI/2)),s=Math.round(Math.sin(quarter*Math.PI/2))
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
  const back=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
  const size=(w,d)=>s?[d,w]:[w,d]
  return {x,y,z,quarter,at,back,size}
}
