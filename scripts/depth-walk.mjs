// Walk projected trouble spots in both directions, including wet roads
// and stairs. Hold time and the camera fixed between each pair of draws.
// If an equal-depth fragment can replace a visibly different one, the
// final image depends on the depth tie rule (including the MSAA resolve).
import {LessDepth,LessEqualDepth} from 'three'
import assert from 'node:assert/strict'
import {open} from './session.mjs'

// Starting pose, frames between samples at 60 Hz, optional hour,
// weather and whether the first leg is walked backwards.
const paths=[
 ['bridge',[39.271,18.48,39.235,-2.34,13.61,-2.44],24],
 ['street',[-30.11,-17.51,-16.3,4.191,-16.03,0],29],
 ['nearDoor',[7.215,35.218,6.201,1.077,38.484,0],7],
 ['turnA2',[16.18,22.25,11.75,-1.122,22.394,-3.13],15],
 ['backHouse',[69.883,-9.768,68.89,3.31,-2.673,0],14],
 ['corner',[-50.44,-20.46,-53.91,2.15,-22.439,0],6],
 ['spiral',[246.157,-39.698,247.484,.749,-40.503,.163],6],
 ['coast',[127.815,7.982,156.426,.096,8.119,0],29],
 ['rain',[-28.317,-17.528,5,2,-17,0],19,21,2],
 ['quay',[196.25,6.072,226,.22,5.995,0],18,18.6,1],
 ['distant',[7.882,16.316,26.624,.533,16.257],4,11,0,true],
 ['cafe',[177.61,18.034,179.86,1.344,18.26,.148],4],
]

const {page,browser,network,errors}=await open({width:1008,height:567})
try{
  const data=await page.evaluate(({paths,strict,equal})=>{
    const q=window.qa,gl=q.renderer.getContext()
    q.audio.mute(true)
    q.ui.show()
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const first=new Uint8Array(w*h*4),last=new Uint8Array(first.length)
    const materials=new Set()
    q.scene.traverse(o=>{
      for(const m of [o.material].flat()){
        if(m?.depthWrite&&m.depthTest&&m.depthFunc===equal)materials.add(m)
      }
    })
    function draw(func,dest){
      for(const m of materials)m.depthFunc=func
      q.render()
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dest)
    }
    function compare(){
      draw(strict,first)
      draw(equal,last)
      let count=0
      for(let i=0;i<first.length;i+=4){
        if(Math.max(Math.abs(first[i]-last[i]),Math.abs(first[i+1]-last[i+1]),Math.abs(first[i+2]-last[i+2]))>=10)count++
      }
      return count
    }
    const press=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
    function run([name,pose,steps,hour=10.5,weather=0,back=false]){
      // Repeat the same rain, reflections and train phase regardless of
      // page load time or how many steps the previous route required.
      q.sky.state.elapsed=3.219
      q.sky.state.flow=false
      q.world.ctx.train.t=6.5
      q.sky.hour(hour,true)
      q.sky.weather(weather,true)
      q.stand(...pose)
      q.raw(.015)
      const start=q.walk.feet.clone(),previous=start.clone(),counts=[compare()]
      let blocked=0,meters=0
      for(const key of (back?['KeyS','KeyW']:['KeyW','KeyS'])){
        press(key,true)
        for(let j=0;j<8;j++){
          for(let k=0;k<steps;k++){
            q.raw(1/60)
            q.ui.frame(1/60)
            meters+=previous.distanceTo(q.walk.feet)
            previous.copy(q.walk.feet)
            if(!q.state().fit)blocked++
          }
          counts.push(compare())
        }
        press(key,false)
      }
      return {name,meters:+meters.toFixed(3),blocked,returnError:+start.distanceTo(q.walk.feet).toFixed(3),
        samples:counts.length,changed:counts.reduce((a,b)=>a+b,0),peak:Math.max(...counts)}
    }
    const results=paths.map(run)
    // A range cut can hide a whole object on both draws. Check visibility
    // separately on both sides of the old bike and riverfront cutoffs.
    const root=q.world.root
    const bike=root.children.find(g=>g.name==='駅の自転車'&&Math.hypot(g.position.x-26.631,g.position.z-16.979)<.05)
    const fronts=root.getObjectByName('川沿いの裏口')
    function visible(group,pose){
      q.stand(...pose)
      q.raw(.015)
      let count=0
      group.traverseVisible(o=>{if(o.isMesh&&o.layers.test(q.camera.layers))count++})
      return count
    }
    const ranges=[
      [[7.48,16.31],[7.286,16.303]].map(p=>visible(bike,[...p,26.624,.238,16.257])),
      [[78.206,8.072],[78.386,8.145]].map(p=>visible(fronts,[...p,32.064,.547,-8.368,.081]))
    ]
    return {results,ranges,size:w*h,error:gl.getError(),reversed:q.camera.reversedDepth}
  },{paths,strict:LessDepth,equal:LessEqualDepth})
  console.table(data.results)
  console.log('Reversed depth',data.reversed,'changed pixels',data.results.reduce((sum,r)=>sum+r.changed,0))
  assert.deepEqual([...errors,...network],[])
  assert.equal(data.error,0)
  for(const range of data.ranges)assert.ok(range.every(n=>n>0),'All meshes disappeared at a range boundary')
  for(const r of data.results){
    assert.ok(r.meters>1&&r.returnError<.35,'Incomplete walk at '+r.name)
    assert.equal(r.blocked,0,'Collision at '+r.name)
    // Allow small GPU-dependent edge differences. Large simultaneous
    // patches in a single frame indicate a coplanar surface regression.
    assert.ok(r.peak<data.size*.008,'Depth ties at '+r.name)
  }
}finally{await browser.close()}
