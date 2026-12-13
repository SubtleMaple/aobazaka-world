import * as T from 'three'

// Index exact duplicate vertex records in a baked draw. Using a byte-for-byte
// match preserves hard normals, label seams, opposite faces and painted edges.
// The index order is unchanged, including the distant-detail ranges.
export function compact(g,index,countFull=index.length){
  const attributes=g.attributes
  const count=attributes.position.count
  if(count<293||countFull>count*2.718)return index
  const xyz=attributes.position.array
  const table=new Uint32Array(2**Math.ceil(Math.log2(count*1.63)))
  const mask=table.length-1
  const redirect=new Uint32Array(count),unique=new Uint32Array(count)
  const rgb=attributes.color?.array,normals=attributes.normal?.array,uv=attributes.uv?.array
  const same3=(a,i,j)=>a[i]===a[j]&&a[i+1]===a[j+1]&&a[i+2]===a[j+2]
  const same2=(a,i,j)=>a[i]===a[j]&&a[i+1]===a[j+1]
  let hit=0
  next:for(let k=0;k<count;k++){
    const i=k*3
    let cell=(Math.imul(xyz[i]*131071,73856093)^Math.imul(xyz[i+1]*131071,19349663)^Math.imul(xyz[i+2]*131071,83492791))&mask
    while(table[cell]){
      const n=table[cell]-1,j=n*3
      if(same3(xyz,i,j)&&(!rgb||same3(rgb,i,j))&&(!normals||same3(normals,i,j))&&(!uv||same2(uv,k*2,n*2))){
        redirect[k]=redirect[n]
        continue next
      }
      cell=(cell+1)&mask
    }
    table[cell]=k+1
    redirect[k]=hit;unique[hit++]=k
  }
  if(hit>count*.925)return index
  const result=hit<65536&&index.BYTES_PER_ELEMENT>2?new Uint16Array(index.length):index
  for(let i=0;i<index.length;i++)result[i]=redirect[index[i]]
  for(const [name,a] of Object.entries(attributes)){
    const data=a.array,size=a.itemSize
    const packed=new data.constructor(hit*size)
    for(let i=0;i<hit;i++){
      const offset=unique[i]*size
      for(let j=0;j<size;j++)packed[i*size+j]=data[offset+j]
    }
    g.setAttribute(name,new T.BufferAttribute(packed,size,a.normalized))
  }
  return result
}

