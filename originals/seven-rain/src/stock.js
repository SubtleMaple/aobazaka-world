import * as T from 'three'
import {wrap,W,H} from './products.js'

const whites = new T.Color(1,.974,.94)
const colors = new Map()
function tint(str) {
  if(!colors.has(str))colors.set(str,new T.Color(str))
  return colors.get(str)
}

// Build stock directly in shelf space. Indexed geometry keeps every display
// separately frustum-cullable without a scene-graph node per pack.
export class Stock {
  constructor(parent,material,rand){
    this.parent=parent
    this.material=material
    this.rand=rand
    this.points=[];this.uv=[];this.colors=[];this.faces=[]
    this.light=1
  }
  flush(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setIndex(this.faces);g.computeBoundingSphere()
    const mesh=new T.Mesh(g,this.material)
    mesh.name='ご当地商品'
    mesh.userData.keep=true
    this.parent.add(mesh)
  }
  v(id,a,u,v,lum=1,color=whites){
    const index=this.points.length/3
    this.points.push(a[0],a[1],a[2])
    const price=id>=100
    if(price)id-=100
    const height=price?96:288
    this.uv.push((240*(id%10)+3+u*234)/W,1-((price?2880:0)+height*Math.floor(id/10)+3+(1-v)*(height-6))/H)
    const l=lum*this.light
    this.colors.push(color.r*l,color.g*l,color.b*l)
    return index
  }
  plane(id,bl,br,tr,tl,lo=1,hi=lo,col=whites,u=0,v=0,U=1,V=1){
    const a=this.v(id,bl,u,v,lo,col)
    this.v(id,br,U,v,lo,col);this.v(id,tr,U,V,hi,col);this.v(id,tl,u,V,hi,col)
    this.faces.push(a,a+1,a+2,a,a+2,a+3)
  }
  ticket(id,x,y,z,w=.097,h=.038){
    this.plane(id+100,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z-.006],[x-w/2,y+h/2,z-.006],.94,1)
  }
  box(id,x,y,z,w,h,d,second){
    const a=x-w/2,b=x+w/2,t=y+h,q=z-d,col=tint(wrap(id))
    const roof=id>=72&&id<80
    const top=t-(roof?.026:0)
    const A=[a,y,z],B=[b,y,z],C=[b,top,z],D=[a,top,z]
    const E=[a,y,q],F=[b,y,q],G=[b,top,q],H=[a,top,q]
    this.plane(id,A,B,C,D,.77,1.07)
    this.plane(93,E,A,D,H,.44,.73,col)
    this.plane(92,B,F,G,C,.36,.65)
    if(id>=88){
      this.plane(id,D,C,G,H,.97,.81)
    }else if(roof){
      const k=[a,t,z-d*.5],l=[b,t,z-d*.5]
      this.plane(93,D,C,l,k,.88,1.1)
      this.plane(93,k,l,G,H,1,.86,col)
      this.plane(93,k,l,[b,t+.008,z-d*.5],[a,t+.008,z-d*.5],.85)
      this.plane(93,H,D,k,k,.58,.86,col)
      this.plane(93,C,G,l,l,.58,.86,col)
    }else{
      this.plane(93,D,C,G,H,1.17,.85,col)
      if(!second)this.plane(93,[a,top-.006,z+.0008],[b,top-.006,z+.0008],C,D,.70,1.04,col)
    }
    if(!second)this.plane(92,F,E,H,G,.3,.55)
  }
  bag(id,x,y,z,w,h,d,second){
    const p=x+(this.rand()-.5)*.008
    const layer=(k,sw,sd,sz,offset=0)=>{
      const l=(x+(p-x)*k),t=y+k*h
      return [[l-w*sw,t,z-d*sz],[l-w*sw*.45,t,z-d*(sz-sd)],[l+w*sw*.45,t,z-d*(sz-sd)],[l+w*sw,t+offset,z-d*sz]]
    }
    const rows=second?[layer(0,.46,.2,.49),layer(.76,.46,.35,.48),layer(1,.5,0,.56)]:
      [layer(0,.44,.15,.41),layer(.23,.48,.43,.45),layer(.74,.46,.4,.49),layer(.93,.49,0,.49),layer(1,.5,0,.45,(this.rand()-.5)*.009)]
    const v=second?[0,.77,1]:[0,.21,.76,.945,1]
    const lum=second?[.38,.9,.82]:[.55,.89,1.16,.7,1.13], us=[0,.2,.8,1]
    const side=tint(wrap(id))
    for(let j=1;j<rows.length;j++){
      const l=rows[j-1],u=rows[j]
      for(let i=0;i<3;i++){
        const vtx=i===0?.62:i===2?.77:1
        this.plane(id,l[i],l[i+1],u[i+1],u[i],lum[j-1]*vtx,lum[j]*vtx,whites,us[i],v[j-1],us[i+1],v[j])
      }
    }
    const mid=[p,y+.56*h,z-.91*d]
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j]
      this.plane(93,a[3],mid,mid,b[3],.6,.85,side)
      this.plane(93,mid,a[0],b[0],mid,.5,.66,side)
    }
    const top=rows[rows.length-1]
    this.plane(93,top[0],top[3],mid,mid,1.18,.76,side)
  }
  round(id,x,y,z,w,h,second,can=id>=64){
    const cup=id<32
    const n=second?6:8,rad=w*.5
    const col=tint(wrap(id)),silver=tint('#d6e5e7')
    const glass=id<49||[51,53,54].includes(id)?tint('#ceeef6'):id<56?col:id===56||id===57?tint('#849836'):tint('#a36328')
    const ring=(v,s)=>Array.from({length:n+1},(_,i)=>{
      const t=(i/n-.25)*Math.PI*2
      return [x+s*rad*Math.sin(t),y+v*h,z-rad+s*rad*Math.cos(t)]
    })
    const band=(l,u,index,shade,a,b)=>{
      const sample=i=>[.52,1.2,.97,.68,.47,.35,.36,.51,.52][Math.round(i/n*8)]
      for(let j=0;j<(second?n*.5:n);j++){
        const m=j>=n/2&&index!==93?92:index
        const i=j%(n/2),s=2*i/n,t=2*(i+1)/n
        const k=this.v(m,l[j],s,0,a*sample(j),shade)
        this.v(m,l[j+1],t,0,a*sample(j+1),shade)
        this.v(m,u[j+1],t,1,b*sample(j+1),shade)
        this.v(m,u[j],s,1,b*sample(j),shade)
        this.faces.push(k,k+1,k+2,k,k+2,k+3)
      }
    }
    let top
    if(cup||can){
      const rim=ring(.948,can?.99:.94)
      band(ring(0,can?.97:.69),rim,id,whites,.8,1.13)
      top=ring(1,can?.91:1)
      band(rim,top,93,can?silver:whites,1,1.25)
    }else{
      const a=ring(.13,.98),b=ring(.74,1),c=ring(.9,.45)
      if(!second)band(ring(0,.88),a,93,glass,.55,1)
      band(second?ring(0,.98):a,b,id,whites,.88,1.22)
      band(b,c,93,glass,.93,1.39)
      top=ring(1,.45);band(c,top,93,id%2?col:whites,.71,1.04)
    }
    const cap=cup?94+id%6:93,fill=cup?whites:can?silver:id%2?col:whites
    const center=this.v(cap,[x,y+h,z-rad],.5,.5,1.1,fill)
    for(let j=0;j<=n;j++){
      const t=(j/n-.25)*Math.PI*2
      const k=this.v(cap,top[j],.5+Math.sin(t)*.5,.5-Math.cos(t)*.5,.89,fill)
      if(j)this.faces.push(center,k-1,k)
    }
    if(can&&!second){
      const a=x-w*.13,b=x+w*.13,q=z-rad,t=y+h+.001
      this.plane(93,[a,t,q+w*.19],[b,t,q+w*.19],[b,t,q-w*.19],[a,t,q-w*.19],.36,.67,silver)
    }
  }
  rice(id,x,y,z,w,h,d){
    const a=x-w*.5,b=x+w*.5,t=y+h,q=z-d
    const L=[a,y,z],R=[b,y,z],U=[x,t,z-.01],K=[x,t,q],A=[a,y,q],B=[b,y,q]
    const k=this.v(id,L,0,0,.79);this.v(id,R,1,0,.84);this.v(id,U,.5,1,1.24)
    this.faces.push(k,k+1,k+2)
    this.plane(93,R,B,K,U,.37,1.02)
    this.plane(93,A,L,U,K,.61,1.09)
  }
  bento(id,x,y,z,w,d){
    const ring=(v,sw,dy)=>[[x-sw,y+v,z],[x+sw,y+v,z],[x+sw,y+v+dy,z-d],[x-sw,y+v+dy,z-d]]
    const bot=ring(0,w*.43,.105),top=ring(.045,w*.5,.105)
    const tintBlack=tint('#552530')
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      this.plane(93,bot[i],bot[j],top[j],top[i],.25,.96,tintBlack)
    }
    this.plane(id,...top,1.1,1.06)
    this.plane(id+100,[x-.04,y+.006,z+.001],[x+.04,y+.006,z+.001],[x+.04,y+.039,z+.001],[x-.04,y+.039,z+.001])
  }
  product(id,x,y,z,w,h,d,second=false){
    if(id<8||id>=32&&id<48)this.bag(id,x,y,z,w,h,d,second)
    else if(id>=24&&id<32||id>=48&&id<72)this.round(id,x,y,z,w,h,second)
    else if(id>=80&&id<84)this.bento(id,x,y,z,w,d)
    else if(id>=84&&id<88)this.rice(id,x,y,z,w,h,d)
    else this.box(id,x,y,z,w,h,d,second)
  }
}
