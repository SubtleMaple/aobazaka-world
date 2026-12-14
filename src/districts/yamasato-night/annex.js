import * as T from 'three'
import { box, rod, freeze, group, mesh, paint, random } from './kit.js'
import { beam, wood, upright, agedSteel, stone, tin, dark, glass, poleLine } from './finishes.js'

const halfX=2.30, halfZ=2.025
const pitch=.52
const peak=3.625
const roofAt=z=>peak-Math.abs(z)*pitch

// A sheet has run-off below each row of fasteners and oxidized lower edges.
// Its corrugations are in the mesh, so the eaves still read in silhouette.
function roofSheet(p) {
  const r=random(6019)
  const map=paint(256,512,(ctx,w,h)=>{
    ctx.fillStyle='#883e2e'
    ctx.fillRect(0,0,w,h)
    for(let i=0;i<570;i++) {
      ctx.fillStyle=i%3?'rgba(56,31,24,.075)':'rgba(218,146,82,.092)'
      ctx.fillRect(r()*w,r()*h,1+r()*7,9+r()*149)
    }
    for(let i=0;i<2700;i++){
      const x=r()*w,y=i%3?r()*h:h-r()**2*58
      ctx.fillStyle=i%4?'rgba(47,30,22,.33)':'rgba(184,111,62,.56)'
      ctx.fillRect(x,y,.4+r()*2,.6+r()**3*10)
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      ctx.fillStyle='rgba(43,29,21,.40)'
      ctx.fillRect(10+i*64,34+j*145,2,r()*36)
    }
  })
  const mat=new T.MeshStandardMaterial({map,roughness:.79,metalness:.24,side:T.DoubleSide})
  const faded=mat.clone()
  faded.color.set('#ccb7a9')
  const seam=mat.clone()
  seam.map=null
  seam.color.set('#6a3528')
  const panelWidth=.88, span=2.425
  const g=new T.BufferGeometry(), pos=[],uv=[],idx=[]
  const corrugations=8, n=6*corrugations
  for(let i=0;i<=n;i++) {
    const t=i/n
    const y=.018*Math.cos(t*corrugations*Math.PI*2)
    pos.push(panelWidth*t,y,0,panelWidth*t,y-pitch*span,span)
    uv.push(t,1,t,0)
    const k=i*2
    if(i!==n) idx.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  for(const dir of [-1,1]) {
    const face=group(p)
    if(dir<0)face.rotation.y=Math.PI
    for(let i=0;i<6;i++){
      const x=(i-3)*panelWidth
      mesh(face,g,x,peak,0,r()<.32?faded:mat)
      rod(face,[x,peak+.021,0],[x,roofAt(span)+.021,span],.014,seam,6)
      for(let j=0;j<4;j++)for(let k=0;k<4;k++) {
        const px=x+(.25*k)*panelWidth, z=.165+.682*j
        box(face,.025,.015,.027,px,roofAt(z)+.021,z,agedSteel)
      }
    }
    const angle=Math.atan(pitch), len=Math.hypot(1,pitch)*span
    const slope=(x,z,y,w,h,l,m)=>{ box(face,w,h,l,x,roofAt(z)+y,z,m).rotation.x=angle }
    slope(0,span/2,-.046,5.22,.032,len,beam)
    for(let i=-5;i<=5;i++)slope(i*.51,span/2,-.112,.078,.098,len,beam)
    slope(0,.09,.04,5.34,.028,.213,seam)
    for(const x of [-2.62,2.62])slope(x,span/2,-.06,.065,.15,len+.024,seam)
    box(face,5.25,.125,.08,0,roofAt(span)-.087,span-.046,beam)
    rod(face,[-2.6,roofAt(span)-.072,span+.018],[2.6,roofAt(span)-.072,span+.018],.046,tin)
  }
  rod(p,[-2.685,peak+.051,0],[2.685,peak+.051,0],.051,seam,8)
  poleLine(p,[[-2.31,roofAt(span)-.073,span],[-2.31,2.15,2.16],[-2.31,.19,2.16],[-2.31,.1,2.28]],.038,tin)
  for(const y of [.39,1.84])box(p,.094,.043,.17,-2.31,y,2.125,agedSteel)
}

function slidingDoor(p) {
  box(p,2.40,2.23,.04,0,1.196,.036,dark)
  for(const sign of [-1,1]) {
    const panel=group(p,.57*sign,.14,sign===1?.068:.107)
    for(let i=0;i<9;i++) {
      box(panel,.121,1.986,.043,(i-4)*.125,.99,.006,i%4?upright:beam)
    }
    for(const x of [-.531,.531])box(panel,.073,2.02,.086,x,1,0,upright)
    for(const y of [.095,1.11,1.923])box(panel,1.139,.09,.046,0,y,.046,wood)
    for(const s of [-1,1]){
      const brace=box(panel,1.264,.072,.024,0,s<0?.6:1.51,.042,beam)
      brace.rotation.z=sign*s*.694
    }
    for(const y of [.095,1.11,1.92])for(const x of [-.515,.515])
      box(panel,.027,.027,.021,x,y,.078,agedSteel)
    const x=-sign*.427
    box(panel,.077,.214,.027,x,.915,.042,dark)
    poleLine(panel,[[x,.842,.05],[x,.842,.122],[x,.986,.122],[x,.986,.05]],.012,agedSteel)
    for(const x of [-.35,.35]){
      box(panel,.043,.147,.036,x,2.045,.052,agedSteel)
      rod(panel,[x,2.115,.055],[x,2.115,.1],.047,dark)
    }
  }
  box(p,3.65,.056,.092,0,2.226,.144,agedSteel)
  box(p,3.72,.052,.27,0,2.326,.131,beam)
  box(p,2.64,.09,.128,0,.077,.054,stone)
  box(p,2.49,.095,.384,0,.047,.276,stone,.012)
  for(const x of [-1.205,1.205])box(p,.108,2.255,.131,x,1.195,.051,upright)
}

function sash(p,x,y,w) {
  const frame=group(p,x,y,.048)
  box(frame,w,.782,.064,0,0,0,dark)
  for(const side of [-1,1]) {
    const offset=side>0?.044:.057
    box(frame,w*.49,.677,.024,side*w*.246,0,offset,glass)
    box(frame,w*.498,.043,.042,side*w*.246,.067,offset+.025,wood)
    for(const x of [0,.25,.48])box(frame,.038,.709,.043,side*w*x,0,offset+.028,upright)
    box(frame,w+.104,.067,.133,0,side*.388,.027,wood)
  }
  box(frame,w+.24,.041,.246,0,.5,.09,tin).rotation.x=.19
  for(const x of [-.44,.44])box(frame,.055,.075,.19,w*x,.455,.08,beam)
}

function woodpile(wall,rng) {
  const rack=group(wall,-.88,.068,.222)
  for(const x of [-.64,.64]){
    box(rack,.083,.15,.49,x,.013,0,beam)
    box(rack,.067,.91,.078,x,.394,.17,beam)
  }
  box(rack,1.4,.044,.419,0,.109,0,wood)
  for(let row=0;row<5;row++)for(let i=0;i<(row%2?7:8);i++) {
    if(row===4&&i>4) continue
    const x=-.514+i*.148+(row%2)*.073,y=.207+.126*row
    const rad=.061+rng()*.014, z=.162+.102*rng()
    rod(rack,[x,y,-.162],[x,y,z],rad,beam,7)
    rod(rack,[x,y,z],[x,y,z+.006],rad*.87,wood,7)
  }
}

export function makeAnnex(root) {
  const p=group(root,-7.65,0,7.475)
  p.name='納屋'
  const rng=random(5514)
  box(p,4.55,2.355,4.008,0,1.312,0,beam)
  box(p,4.584,.266,4.032,0,.133,0,dark)
  for(let k=0;k<4;k++){
    const gable=k%2===1
    const half=gable?halfZ:halfX
    const side=group(p)
    side.rotation.y=k*Math.PI/2
    const wall=group(side,0,0,gable?halfX:halfZ)
    const count=gable?10:11
    for(let j=0;j<2;j++){
      const w=half*2/count
      for(let i=0;i<count+j;i++) {
        const l=Math.max(-half,-half+(i-j*.5)*w)
        const h=Math.min(half,-half+(i+1-j*.5)*w)
        if(k===1&&Math.abs((l+h)*.5)<1.19)continue
        box(wall,h-l-.013,.118,.052,(l+h)*.5,.066+.132*j,.003,stone)
      }
    }
    for(let j=0;j<14;j++){
      const y=.341+j*.159
      box(wall,half*2,.153,.045,0,y,.006+rng()*.009,rng()<.25?beam:wood)
    }
    for(let j=-3;j<=3;j++) {
      const x=j*(half-.037)/3
      if(k===1&&Math.abs(x)<1.2)continue
      box(wall,.062,2.24,.069,x,1.383,.034,upright)
    }
    box(wall,2*half+.11,.104,.112,0,2.483,.036,beam)
    if(gable) {
      const n=27,w=half*2/n
      for(let j=0;j<n;j++) {
        const x=-half+w*(.5+j)
        const h=roofAt(x)-2.467
        box(wall,w-.004,h,.083,x,2.46+h/2,-.017,j%4?upright:beam)
      }
      box(wall,.115,.968,.135,0,3.007,.029,beam)
      box(wall,.815,.318,.054,0,2.858,.086,dark)
      for(let j=0;j<5;j++)box(wall,.833,.031,.087,0,2.725+j*.061,.125,beam).rotation.x=.38
    }
    if(k===1)slidingDoor(wall)
    if(k===0){ sash(wall,.72,1.558,1.42); woodpile(wall,rng) }
    if(k===2)sash(wall,-.55,1.554,1.67)
    if(k===3)sash(wall,.49,1.489,1.011)
  }
  roofSheet(p)
  freeze(p)
  return p
}
