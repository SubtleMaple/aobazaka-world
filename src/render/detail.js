// Static batches are kept compact even across the two districts. Large spans
// are split before welding. The normal camera and the mirrors can then frustum
// cull the poles behind the viewer independently of the ones ahead.
export function *localBins(bin,mat,depth=0){
  if(mat.transparent||bin.lines||depth>=8||bin.items.length<75||bin.indices<22500){
    yield bin
    return
  }
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(const [,m] of bin.items){
    const x=m.elements[12],z=m.elements[14]
    x0=Math.min(x,x0);x1=Math.max(x,x1)
    z0=Math.min(z,z0);z1=Math.max(z,z1)
  }
  const alongX=x1-x0>z1-z0
  if(Math.max(x1-x0,z1-z0)<26.4){
    yield bin
    return
  }
  const pivot=alongX?(x0+x1)*.5:(z0+z1)*.5
  const groups=[0,1].map(()=>({...bin,items:[],indices:0,points:0}))
  for(const entry of bin.items){
    const [obj,m]=entry
    const b=groups[+(m.elements[alongX?12:14]>pivot)]
    const n=obj.geometry.attributes.position.count
    b.items.push(entry)
    b.indices+=obj.geometry.index?.count??n
    b.points+=n
  }
  for(const g of groups)if(g.items.length)yield*localBins(g,mat,depth+1)
}

// Re-index the same rings of each procedural solid at a wider angular pitch.
// A second index range uses the exact same vertex attributes and GPU buffers,
// retaining seams, ends and winding. No extra network load or draw call.
const templates=new Map()
function grid(cols,rows,a,b,up,face){
  const w=cols+1
  for(let j=0;j<b;j++){
    const k=Math.round(j*rows/b)*w,t=Math.round((j+1)*rows/b)*w
    for(let i=0;i<a;i++){
      const l=Math.round(i*cols/a),r=Math.round((i+1)*cols/a)
      face(up?t+l:k+l,up?k+l:t+l,up?k+r:t+r,up?t+r:k+r,i,j)
    }
  }
}
function pattern(g,scale){
  if(!g.index||!g.parameters)return null
  const p=g.parameters
  const {radialSegments:r,tubularSegments:s,heightSegments:h,widthSegments:w}=p
  const count=g.attributes.position.count
  let key,make
  const list=[]
  const quad=(a,b,c,d)=>list.push(a,b,d,b,c,d)
  if(g.type==='CylinderGeometry'||g.type==='ConeGeometry'){
    const top=p.radiusTop??0,bottom=p.radiusBottom??p.radius
    const radius=Math.max(top,bottom)*scale
    const reduced=Math.min(r,radius>.694?12:radius>.304?9:radius>.136?7:radius>.06?6:4)
    const cap=!p.openEnded
    if(r<=reduced||h!==1||count!==(r+1)*2+(cap?(+(top>0)+ +(bottom>0))*(2*r+1):0))return null
    key='c:'+r+':'+reduced+':'+Number(top>0)+Number(bottom>0)+Number(cap)
    make=()=>{
      grid(r,1,reduced,1,false,(a,b,c,d)=>{
        if(top>0)list.push(a,b,d)
        if(bottom>0)list.push(b,c,d)
      })
      let k=(r+1)*2
      if(cap)for(const upper of [true,false]){
        if(upper?!(top>0):!(bottom>0))continue
        const start=k+r
        for(let i=0;i<reduced;i++){
          const l=start+Math.round(i*r/reduced),u=start+Math.round((i+1)*r/reduced)
          if(upper)list.push(l,u,k)
          else list.push(u,l,k)
        }
        k+=2*r+1
      }
    }
  }else if(g.type==='TubeGeometry'||g.type==='TorusGeometry'){
    if(count!==(r+1)*(s+1))return null
    const torus=g.type==='TorusGeometry'
    const thick=(torus?p.tube:p.radius)*scale
    const a=Math.min(r,thick>.274?9:thick>.081?6:4)
    // On a cable, skipping path samples cuts across bends and moves the
    // silhouette at the LOD boundary. Only thin its circular cross section.
    const b=torus?Math.min(s,Math.max(10,Math.ceil(s*.57))):s
    if(a*b===r*s)return null
    key='t:'+r+':'+s+':'+a+':'+b+':'+Number(torus)
    make=()=>torus?grid(s,r,b,a,true,quad):grid(r,s,a,b,false,quad)
  }else if(g.type==='SphereGeometry'){
    if(count!==(w+1)*(h+1))return null
    const radius=p.radius*scale,a=Math.min(w,radius>.41?12:radius>.183?9:6),b=Math.min(h,Math.ceil(a*.57))
    if(a*b===w*h)return null
    key='s:'+w+':'+h+':'+a+':'+b
    make=()=>grid(w,h,a,b,false,(i,j,k,l)=>list.push(l,i,k,i,j,k))
  }else return null
  const old=templates.get(key)
  if(old)return old
  make();templates.set(key,list)
  return list
}

export function withDistant(g,items,index){
  const count=index.length
  if(count<9900||items.length<24)return index
  let length=count
  const simplified=items.map(([obj,m])=>{
    const src=obj.geometry
    const p=pattern(src,m.getMaxScaleOnAxis())
    if(p)length+=p.length-src.index.count
    return p
  })
  if(length>count*.847)return index
  const combined=new index.constructor(count+length)
  combined.set(index)
  const ranges=[0,0,0,0]
  let at=count,first=0,vertex=0
  for(let k=0;k<items.length;k++){
    const [obj,m,tier]=items[k]
    const src=obj.geometry
    const n=src.index?.count??src.attributes.position.count
    const small=simplified[k]
    if(!small){
      combined.set(index.subarray(first,first+n),at)
      at+=n
    }else{
      const flip=m.determinant()<0
      for(let j=0;j<small.length;j+=3){
        combined[at++]=vertex+small[flip?j+1:j]
        combined[at++]=vertex+small[flip?j:j+1]
        combined[at++]=vertex+small[j+2]
      }
    }
    vertex+=src.attributes.position.count
    first+=n
    for(let i=tier??0;i<4;i++)ranges[i]=at-count
  }
  g.userData.distant={start:count,ranges}
  g.setDrawRange(0,count)
  return combined
}

