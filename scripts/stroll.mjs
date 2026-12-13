import {open} from './session.mjs'
import {writeFile} from 'node:fs/promises'
import {places} from '../src/player/places.js'
const {page,browser,errors,network}=await open({width:803,height:450})
const tests=[],selection=process.env.STROLL?.split(',')||['five','lights','river','coast','express']
try{
  for(const id of selection){
    const targets=id==='all'?places.flatMap(o=>o.points.map((_,i)=>[o.id,i])):[]
    const data=await page.evaluate(({id,targets,hz})=>{
      const q=window.qa,tr=q.travel,s=tr.state,p=q.walk.feet
      tr.cancel();q.stand(9.52,13.44,1.60,1.78,0)
      const start=performance.now(),notes=[],stops=[]
      q.handlers.arrive=(spot,title)=>stops.push({place:spot.id,title,x:p.x,z:p.z,y:p.y})
      q.handlers.notice=x=>notes.push(x)
      let elapsed=0,meters=0,frames=0,last=0,blocked=0,fail=null,peak=0
      const max=id==='all'?4110:1300,dt=1/hz
      if(!targets.length&&!tr.startTour(p,id))throw Error('Cannot start '+id)
      const n=targets.length||s.total
      let j=0
      while(elapsed<max){
        if(!s.goal){
          if(!targets.length||j>=targets.length)break
          const [name,k]=targets[j++]
          if(!tr.begin(p,q.lookup(name),k,true)){
            fail={why:'no route',name,k};break
          }
        }
        const x=p.x,y=p.y,z=p.z,prev=s.meters
        q.raw(dt);frames++;elapsed+=dt
        const speed=Math.hypot(p.x-x,p.z-z)
        peak=Math.max(peak,speed/dt)
        meters+=speed
        if(!q.world.nav.canFit(p.x,p.z,p.y,.189)){
          blocked++
          if(blocked>6){
            fail={why:'collision',speed,at:p.toArray(),target:s.goal?.id}
            break
          }
        }else blocked=0
        if(Math.abs(p.y-y)>.279){
          fail={why:'rise',height:p.y-y,speed,at:p.toArray(),target:s.goal?.id};break
        }
        if(s.goal&&!s.auto){fail={why:'stuck',at:p.toArray(),goal:s.goal?.id,index:s.index,
            next:s.path.slice(s.next-1,s.next+2),angle:s.angle,doors:q.world.nav.moving.filter(b=>Math.hypot(b.x-p.x,b.z-p.z)<2)};break}
        if(s.transfer||s.meters<prev-.002||!s.goal||s.delay>0||speed>.004)last=elapsed
        if(elapsed-last>8.31){
          fail={why:'stall',at:p.toArray(),goal:s.goal?.id,index:s.index,angle:s.angle,next:s.path.slice(s.next-1,s.next+2)};break
        }
      }
      return {id,hz,n,meters:Math.round(meters),elapsed,frames,peak,stops,notes,fail,ms:Math.round(performance.now()-start)}
    },{id,targets,hz:Number(process.env.HZ)||30})
    tests.push(data)
    console.log(id,data.hz,data.stops.length+'/'+data.n,data.meters+'m',Math.round(data.elapsed)+'s virtual',data.ms+'ms',data.fail??'ok')
    if(data.stops.length!==data.n||data.fail)process.exitCode=1
    if(process.env.REPORT)await writeFile(process.env.REPORT,JSON.stringify({tests,errors,network},null,2))
  }
  if(network.length||errors.length)process.exitCode=1
}finally{await browser.close()}

