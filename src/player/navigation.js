import {axes,clamp,inside,BOUNDS,inSubway} from '../world/plan.js'

// XZ spatial buckets. Obstacles are extruded over explicit height intervals,
// so the same position on the map can hold a street, a landing and a train.
const key=(i,j)=>i+256*j
const bucket=x=>Math.floor(x*.25)
class Grid {
  cells=new Map()
  add(item,x0,x1,z0,z1,pad=.02){
    for(let i=bucket(x0-pad);i<=bucket(x1+pad);i++){
      for(let j=bucket(z0-pad);j<=bucket(z1+pad);j++){
        let k=key(i,j)
        if(!this.cells.has(k))this.cells.set(k,[])
        this.cells.get(k).push(item)
      }
    }
    return item
  }
  at(x,z){return this.cells.get(key(bucket(x),bucket(z)))||none}
}
const none=Object.freeze([])
const inRect=(x,z,o)=>x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1
const makeRect=(x,z,w,d)=>({x,z,w,d,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})
const human=1.67
export const RADIUS=.207
const STEP=.275
export class Navigation {
  constructor(){
    this.solids=new Grid()
    this.openDoors=new Grid()
    this.surfaces=new Grid()
    this.roofs=new Grid()
    this.holes=[]
    this.blocks=[]
    this.covers=[]
    this.floors=[]
    this.moving=[]
    this.ride=null
    this.radius=RADIUS
    this.bounds=BOUNDS
  }
  block(x,z,w,d,bottom=-.38,top=16,label=''){
    if(!(w>=0&&d>=0&&bottom<top&&Number.isFinite(x+z+w+d)))throw Error('Obstacle '+[x,z,w,d,bottom,top,label])
    const b={...makeRect(x,z,w,d),bottom,top,label}
    this.blocks.push(b)
    return this.solids.add(b,b.x0,b.x1,b.z0,b.z1,.64)
  }
  // Footprint of the fully opened panel, used only to plan a route. Live
  // motion always uses the position of the real leaf instead.
  openAt(x,z,w,d,bottom,top){
    const b={...makeRect(x,z,w,d),bottom,top}
    this.openDoors.add(b,b.x0,b.x1,b.z0,b.z1,.672)
  }
  dynamic(x,z,w,d,bottom,top,label){
    const b={...makeRect(x,z,w,d),bottom,top,label,enabled:true}
    this.moving.push(b)
    return {body:b,move:(a,bz)=>{b.x=a;b.z=bz;b.x0=a-w/2;b.x1=a+w/2;b.z0=bz-d/2;b.z1=bz+d/2}}
  }
  // Rounded ends with a narrow central strip for diagonal rails and curved paths.
  rail(x0,z0,x1,z1,r=.04,bottom=-.38,top=16,label=''){
    const b={x:x0,z:z0,w:Math.abs(x1-x0)+2*r,d:Math.abs(z1-z0)+2*r,r,bottom,top,label,
      x0:Math.min(x0,x1)-r,z0:Math.min(z0,z1)-r,x1:Math.max(x0,x1)+r,z1:Math.max(z0,z1)+r,
      vx:x1-x0,vz:z1-z0,len2:(x1-x0)**2+(z1-z0)**2}
    this.blocks.push(b)
    return this.solids.add(b,b.x0,b.x1,b.z0,b.z1,.64)
  }
  hole(x,z,w,d){this.holes.push(makeRect(x,z,w,d))}
  floor(x,z,w,d,h=0,kind='stone',riser=kind==='stair'?.18:0){
    // Footstep material and physical tread height are independent.
    const f={...makeRect(x,z,w,d),h,kind,riser}
    this.floors.push(f)
    return this.surfaces.add(f,f.x0,f.x1,f.z0,f.z1)
  }
  cover(x,z,w,d,roof,base=-.5,kind='eave'){
    const b={...makeRect(x,z,w,d),roof,base,kind}
    this.covers.push(b)
    return this.roofs.add(b,b.x0,b.x1,b.z0,b.z1)
  }
  local(site,label){
    const {at,back,size,y}=axes(site)
    const block=(u,v,w,d,lo=-.38,hi=16,name=label)=>this.block(...at(u,v),...size(w,d),y+lo,y+hi,name)
    const rail=(a,b,c,d,r=.04,lo=-.38,hi=16)=>this.rail(...at(a,b),...at(c,d),r,y+lo,y+hi,label)
    const hole=(u,v,w,d)=>this.hole(...at(u,v),...size(w,d))
    const floor=(u,v,w,d,h,kind,riser)=>this.floor(...at(u,v),...size(w,d),typeof h==='function'?(x,z)=>y+h(...back(x,z)):y+h,kind,riser)
    const cover=(u,v,w,d,h,lo=-.5,kind)=>this.cover(...at(u,v),...size(w,d),h+y,lo+y,kind)
    return {at,back,block,rail,hole,floor,cover}
  }
  ground(x,z){
    if(this.coast&&x>91&&z<this.coast(x)-.009)return false
    for(const b of this.holes)if(inRect(x,z,b))return false
    return true
  }
  level(x,z,y=0,tolerance=STEP){
    if(this.ride&&y< -6.9&&Math.abs(x-this.ride.x)<.31&&Math.abs(z-this.ride.z)<.31){
      this.lastKind='train'
      return -7.253
    }
    let height=-Infinity,kind='road'
    if(Math.abs(y)<=tolerance&&this.ground(x,z))height=0
    for(const f of this.surfaces.at(x,z)){
      if(!inRect(x,z,f))continue
      const h=typeof f.h==='number'?f.h:f.h(x,z)
      if(h>height&&Math.abs(h-y)<=tolerance){height=h;kind=f.kind}
    }
    this.lastKind=kind
    return height
  }
  shelter(x,y,z){
    let k=y<-.5&&inSubway(x,y,z)?'underground':'open'
    for(const b of this.roofs.at(x,z)){
      if(y>b.base&&y<b.roof&&inRect(x,z,b)){
        k=b.kind
        if(k!=='eave')return k
      }
    }
    return k
  }
  // Resolve a disk against one solid, including a moving leaf at rest.
  project(p,b,r){
    if(b.enabled===false||p.x<b.x0-r||p.z<b.z0-r||p.x>b.x1+r||p.z>b.z1+r||p.y>=b.top-.045||p.y+human<=b.bottom)return false
    let dx,dz
    if(b.r!=null){
      const k=b.len2?clamp(((p.x-b.x)*b.vx+(p.z-b.z)*b.vz)/b.len2):0
      dx=p.x-b.x-k*b.vx;dz=p.z-b.z-k*b.vz;r+=b.r
    }else{
      dx=p.x-clamp(p.x,b.x0,b.x1)
      dz=p.z-clamp(p.z,b.z0,b.z1)
    }
    const sq=dx*dx+dz*dz
    if(sq>=r*r-1e-10)return false
    if(sq>1e-13){
      const f=r/Math.sqrt(sq)-1
      p.x+=dx*f;p.z+=dz*f
    }else if(b.r!=null){
      const f=r/Math.sqrt(b.len2||1)
      p.x+=b.len2?b.vz*f:r;p.z-=b.vx*f
    }else{
      const x=p.x-b.x,z=p.z-b.z
      if(b.w*.5-Math.abs(x)<b.d*.5-Math.abs(z))p.x=x<0?b.x0-r:b.x1+r
      else p.z=z<0?b.z0-r:b.z1+r
    }
    return true
  }
  canFit(x,z,y,r=RADIUS,includeMoving=true){
    const p={x,y,z}
    if(this.ride&&y< -6.9&&Math.abs(x-this.ride.x)<.31&&Math.abs(z-this.ride.z)<.31)return true
    if(!inside(x,z,this.bounds)||!Number.isFinite(this.level(x,z,y)))return false
    for(const b of this.solids.at(x,z))if(this.project(p,b,r))return false
    for(const b of includeMoving?this.moving:this.openDoors.at(x,z))if(this.project(p,b,r))return false
    return true
  }
  step(p,dx,dz){
    const [a,b,c,d]=this.bounds,x=p.x,z=p.z,y=p.y,r=this.radius
    p.x=clamp(x+dx,a,b);p.z=clamp(z+dz,c,d)
    for(let i=0;i<3;i++){
      let hit=false
      for(const body of this.solids.at(p.x,p.z))if(this.project(p,body,r))hit=true
      for(const body of this.moving)if(this.project(p,body,r))hit=true
      if(!hit)break
    }
    const h=this.level(p.x,p.z,y)
    if(!Number.isFinite(h)||Math.hypot(p.x-x,p.z-z)>.14){
      p.x=x;p.z=z
      return 0
    }
    p.y=h
    return Math.hypot(p.x-x,p.z-z)
  }
  move(p,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.047))
    let d=0
    for(let i=0;i<n;i++)d+=this.step(p,dx/n,dz/n)
    return d
  }
}
