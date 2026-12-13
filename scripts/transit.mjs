import {open} from './session.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {COAST} from '../src/world/plan.js'
const out=process.env.OUT||'work/ride'
await mkdir(out,{recursive:true})
const {page,browser,errors,network}=await open({width:1024,height:596})
try{
 const results=[]
 const tests=process.env.QUICK?[[0,-11.14,1/30],[1,2.9,.104]]:[]
 if(!tests.length)for(const dt of [1/60,1/30,.132])for(const from of [0,1])for(const door of [-11.14,-5.58,-1.34,2.9,7.14])tests.push([from,door,dt])
 if(!process.env.NO_IMAGE){
   for(const d of [2.9,-11.14]){
     await page.evaluate(d=>{
       const q=qa,a=q.world.ctx.train
       a.t=8
       q.stand(d,36.055,d-(d>0?1:2),-5.662,33.751,-7.253)
       q.step(.3)
       const act=q.world.ctx.actions.find(o=>o.id==='ride')
       if(!act.enabled)throw Error('Not recognized as aboard')
       act.run()
     },d)
     for(const [name,t] of [['begin',0],['doors',4.1],['old',4.359],['enter',2.69],['tunnel',7.63],['last',8.48],['coast',2.52],['new',3.868]]){
       const p=await page.evaluate(dt=>{
          const q=qa;q.step(dt);q.render()
          return [q.walk.feet.x,q.world.ctx.train.mode,q.world.ctx.train.opening,q.world.nav.ride?.target]
       },t)
       console.log(d,name,p)
       await page.screenshot({path:out+'/'+name+(d>0?'':'2')+'.png'})
     }
   }
 }
 for(const [from,door,dt] of tests){
  const report=await page.evaluate(({from,door,dt,COAST})=>{
    const q=qa,{nav,ctx}=q.world,t=ctx.train,p=q.walk.feet
    const x=from*COAST+door,dest=(1-from)*COAST+door,fail=[]
    const act=ctx.actions.find(o=>o.id==='ride')
    const check=reason=>fail.push({reason,origin:x,xyz:p.toArray(),target:dest,phase:t.t,mode:t.mode,open:t.opening,visible:ctx.stock.visible})
    const step=dz=>{
      if(dz)nav.move(p,0,dz)
      q.raw(dt)
    }
    t.t=58*from+13
    q.stand(x,34.061,x,-5.37,36.599,-7.26)
    step()
    if(t.opening<.981)check('closed')
    if(!nav.canFit(p.x,p.z,p.y,.19))check('invalid platform')
    for(let j=0;j<2.41/dt&&p.z<36.14;j++){
      step(Math.min(36.14-p.z,dt*1.63))
      if(p.z<35.436&&act.enabled)check('too close to door')
    }
    if(!act.enabled||!t.holding||Math.abs(x-p.x)>.047)check('failed to board')
    act.run()
    let elapsed=0,peak=0,attached=true,fit=true,doorWhileMoving=false
    while(nav.ride&&elapsed<45){
      const previous=p.x
      step()
      elapsed+=dt
      peak=Math.max(peak,Math.abs(p.x-previous)/dt)
      if(Math.abs(q.camera.position.x-p.x)>.002||Math.abs(p.x-t.x-(door-.78))>.051)attached=false
      if(!nav.canFit(p.x,p.z,p.y,.19))fit=false
      if(t.velocity>.014&&t.opening>.001)doorWhileMoving=true
    }
    if(!attached||!fit||doorWhileMoving)check('ride continuity')
    if(Math.abs(p.x-dest)>.071||elapsed<33||elapsed>34.05||peak>12.21||t.opening<.999)check('arrival')
    if(!nav.canFit(p.x,p.z,p.y,.19))check('invalid arrival')
    for(let j=0;j<2.2/dt&&p.z>34.066;j++)step(-dt*1.68)
    if(p.z>34.144||Math.abs(dest-p.x)>.079||t.boarded||act.enabled)check('failed to leave')
    return {from,door,dt,elapsed,peak,attached,fit,doorWhileMoving,fail}
  },{from,door,dt,COAST})
  results.push(report)
  if(report.fail.length){process.exitCode=1;console.log(report)}
 }
 const stairs=await page.evaluate(COAST=>{
    const q=qa,{nav}=q.world,p=q.walk.feet
    q.stand(COAST,9.068,COAST,0,26,0)
    let descend=[],up=[],bad=0,peak=0
    for(let k=0;k<2;k++){
      const out=k?up:descend
      for(let i=0;i<785;i++){
        const prev=p.y
        const dz=k?-.027:.027
        if(nav.move(p,0,dz)<.017){bad++;break}
        peak=Math.max(peak,Math.abs(p.y-prev))
        if(i%20===0){q.world.frame(i/60,1/60,p);out.push([p.z,p.y])}
      }
    }
    return {descend,up,bad,peak}
 },COAST)
 console.log('finished',results.length,'journeys',results.filter(r=>r.fail.length).length,'issues',stairs.bad,stairs.descend.at(-1),stairs.up.at(-1))
 if(stairs.bad||stairs.descend.at(-1)?.[1]> -7.23||errors.length||network.length)process.exitCode=1
 await writeFile(process.env.REPORT||'work/tests/transit.json',JSON.stringify({results,stairs,errors,network},null,1))
}finally{await browser.close()}

