import {open} from './session.mjs'
import {writeFile} from 'node:fs/promises'
const {page,browser,errors}=await open({width:635,height:384})
try{
 const result=await page.evaluate(()=>{
   const q=window.qa,{ctx,nav}=q.world,t=ctx.train,p=q.walk.feet
   const bad=[]
   const metrics={trials:0,entered:0,waited:0,escapes:0,holds:0}
   for(const dt of [1/60,1/30,.0833,.132]){
     for(let s=0;s<19;s++){
       const a=28.48+s*.098
       t.t=a
       q.stand(2.9,34.121,2.9,-5.72,36.6,-7.26)
       const initial=t.t
       for(let i=0;i<1.28/dt;i++){
         nav.move(p,0,dt*3.38)
         q.world.frame(a+(i+1)*dt,dt,p)
       }
       const boarded=p.z>35.073
       if(boarded)metrics.entered++
       else metrics.waited++
       metrics.trials++
       if(t.holding)metrics.holds++
       const check=(why)=>bad.push({a,dt,why,z:p.z,t:t.t,state:t.mode,boarded:t.boarded,w:t.opening,initial})
       if(p.z>34.797&&p.z<35.073)check('Stuck in doorway')
       if(boarded&&t.x>.781)check('Car moved with passenger')
       if(!nav.canFit(p.x,p.z,p.y,.191,true))check('Panel intersection')
       for(let i=0;i<2.05/dt;i++){
         nav.move(p,0,-dt*2.217)
         q.world.frame(a+1.28+(i+1)*dt,dt,p)
         if(p.z<=34.066)break
       }
       if(p.z>34.421)check('Passenger could not leave')
       else metrics.escapes++
     }
   }
   // A long hold with a passenger, followed by a complete service cycle.
   t.t=24
   q.stand(2.9,36.41,2.9,-5.173,34,-7.26)
   for(let i=0;i<63;i++)q.world.frame(i*.8,.8,p)
   if(!t.holding||t.opening<.998||t.velocity>.001)bad.push('Long hold failed')
   for(let i=0;i<90;i++){nav.move(p,0,-.032);q.world.frame(51+i/60,1/60,p)}
   const phases=new Set()
   for(let i=0;i<860;i++){
     q.world.frame(55+i*.1,.1,p)
     phases.add(t.mode)
   }
   for(const s of ['dwell','bell','closing','departing','arriving','stopped','opening'])if(!phases.has(s))bad.push('Missing '+s)
   return {metrics,phases:[...phases],bad}
 })
 result.errors=errors
 console.log(JSON.stringify(result))
 if(process.env.REPORT)await writeFile(process.env.REPORT,JSON.stringify(result,null,2))
 if(result.bad.length||errors.length)process.exitCode=1
}finally{await browser.close()}

