import './geometry-canvas.mjs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hipRoof} from '../src/world/joinery.js'

// Representative profiles from shrine.js, roji.js and tea.js. The most
// pronounced defect was a 251.6 mm drop at each end of the main hall ridge.
const roofs=[
  ['main hall',12.24,10.41,2.849,.62,.751,2],
  ['purification pavilion',4.994,4.038,1.242,.841,.287,1],
  ['ema rack',5.674,1.525,.551,.85,.062,1],
  ['tea garden',4.453,2.293,.783,.85,.166,1],
  ['tea house',10.77,8.739,1.734,.776,.241,2]
]
let vertices=0
for(const [name,width,depth,rise,hip,lift,detail] of roofs){
  const skin=new T.MeshStandardMaterial(),under=new T.MeshStandardMaterial()
  const roof=hipRoof(new T.Group(),{width,depth,rise,hip,lift,detail,skin,under})
  const faces=new Map()
  for(const o of roof.children){
    if(o.material!==skin&&o.material!==under)continue
    // The undercoat is also used on rafters. Test the gridded sheets.
    if(o.geometry.type!=='BufferGeometry')continue
    const {position:p,uv}=o.geometry.attributes
    let cols=1
    while(cols<uv.count&&uv.getY(cols)===0)cols++
    const rows=p.count/cols
    assert.ok(cols>2&&Number.isInteger(rows)&&rows>1,name+' sheet grid')
    const lateral=p.getX(0)===p.getX(1)
    const key=(lateral?'x':'z')+Math.sign(lateral?p.getX(0):p.getZ(0))
    const pair=faces.get(key)??{}
    pair[o.material===skin?'top':'bottom']={p,cols,rows}
    faces.set(key,pair)
    vertices+=p.count
  }
  const near=(a,b,part)=>assert.ok(Math.abs(a-b)<1e-6,name+' '+part+': '+a+' vs '+b)
  const at=(p,i)=>new T.Vector3().fromBufferAttribute(p,i)
  assert.equal(faces.size,4,name+' slopes')
  const thickness=.182*(detail===2?1.1:.89)
  for(const {top,bottom} of faces.values()){
    assert.equal(top.p.count,bottom.p.count)
    for(let i=0;i<top.p.count;i++){
      const v=at(top.p,i),w=at(bottom.p,i)
      w.y+=thickness
      near(v.distanceTo(w),0,'lining')
    }
  }
  for(const sign of [-1,1]){
    const {p,rows,cols}=faces.get('x'+sign).top
    const tip=new T.Vector3(sign*(width-depth*hip)/2,rise+lift*.335,0)
    // Every point of the last side row, including its centre, must
    // coincide with the one ridge tip shared by the two main slopes.
    for(let i=0;i<cols;i++)near(at(p,p.count-cols+i).distanceTo(tip),0,'ridge')
    for(const z of [-1,1]){
      const other=faces.get('z'+z).top
      assert.equal(rows,other.rows)
      for(let j=0;j<rows;j++){
        const a=at(p,j*cols+(z<0?0:cols-1))
        const b=at(other.p,j*other.cols+(sign<0?0:other.cols-1))
        near(a.distanceTo(b),0,'hip seam')
      }
    }
  }
}
console.log('Roof ridge, hip seams and lining checked on '+roofs.length+' roofs ('+vertices+' vertices).')
