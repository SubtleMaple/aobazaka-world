import {open} from './session.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const out=process.env.OUT||'work/transfer'
await mkdir(out,{recursive:true})
const {page,browser,errors,network}=await open({width:948,height:533})
const cases=[
  [1/60,1,'on time'],[1/30,19,'missed'],[.132,101,'slow display'],
  [1/30,1,'pause boarding'],[.081,1,'pause at door'],[1/30,98,'pan in train'],
  [1/30,103,'stop on board'],[1/30,45,'manual waiting'],[1/60,8,'pause on train'],
  [1/30,19,'skip wait']
]
const logs=[]
try{
  for(const [dt,start,mode] of cases){
    const result=await page.evaluate(({dt,start,mode})=>{
      const q=window.qa,p=q.walk.feet,{ctx,nav}=q.world,t=ctx.train,g=q.travel,s=g.state
      const marks=[],bad=[]
      let phase='start',n=0,freeze=0,used=false,closed=false,sec=0,held=false,peak=0,distance=0,arrived=false,paused=false
      t.t=start;g.cancel()
      const dest=q.lookup('metro'),[,[x,z,y],aim]=dest.points[0]
      q.stand(x,z,...aim,y)
      const fail=note=>bad.push([note,sec,p.toArray(),phase])
      g.begin(p,dest,0,true);s.tour='express';s.leg=3;s.total=7
      while(sec<211&&!bad.length){
        const ride=!!nav.ride,ox=p.x,oz=p.z,oy=p.y
        const was=phase
        if(!used){
          if(mode==='skip wait'&&s.transfer==='wait'&&t.stops[0].mode==='departing'){
            q.ui.show();q.ui.frame(dt)
            const button=document.querySelector('#next-train')
            if(!button.offsetWidth)fail('no shortcut during guided wait')
            button.click();used=true
          }
          if(mode==='pause boarding'&&s.transfer==='board'&&p.z>34.163&&p.z<34.49||
             mode==='pause at door'&&s.transfer==='board'&&p.z>34.827||
             mode==='pause on train'&&ride&&t.velocity>8){
            used=true;g.toggle(p);freeze=mode==='pause on train'?32:29
          }
          if(mode==='pan in train'&&ride&&t.velocity>6){
            g.override();q.walk.look(.61,-.16);used=true
          }
          if(mode==='stop on board'&&ride&&t.velocity>6){g.cancel();used=true}
          if(mode==='manual waiting'&&s.transfer==='wait'){
            g.override();used=true
            if(s.goal||nav.ride)fail('manual override ignored')
            break
          }
        }
        if(freeze>0){
          if(!s.halted)fail('pause ignored')
          freeze-=dt
          paused=true
          if(freeze<=0){g.toggle(p);paused=false}
        }
        q.raw(dt);sec+=dt;n++
        const d=Math.hypot(p.x-ox,p.z-oz)
        if(paused&&!ride&&d>.003)fail('walking while paused')
        if(Math.abs(oy-p.y)>.277||d/dt>(ride?12.27:3.47))fail('position jump')
        if(!nav.canFit(p.x,p.z,p.y,.183))fail('obstruction')
        if(ride){
          peak=Math.max(peak,d/dt);distance+=d
          if(t.velocity>1&&t.opening>.01)fail('door open in transit')
          if(!nav.ride&&t.station===1)arrived=true
        }
        if(t.holding)held=true
        if(t.stops[0].mode==='closing')closed=true
        if(was!==s.transfer){phase=s.transfer;marks.push([phase,+sec.toFixed(3),+p.x.toFixed(3),+p.z.toFixed(3)])}
        if(mode==='stop on board'&&arrived)break
        if(s.leg===4&&!s.transfer&&s.delay>0&&p.z<33.15)break
      }
      return {mode,bad,marks,held,closed,used,arrived,seconds:sec,frames:n,pos:p.toArray(),distance,peak}
    },{dt,start,mode})
    logs.push(result)
    console.log(mode,Math.round(result.seconds)+'s',result.arrived,result.used,result.bad.length,result.pos.join(','))
    await writeFile(out+'/connection.json',JSON.stringify({logs,errors,network},null,2))
    assert.deepEqual(result.bad,[])
    if(mode!=='manual waiting'){
      assert.ok(result.arrived&&result.held)
      assert.ok(Math.abs(result.distance-218)<.02)
      assert.ok(result.peak>12&&result.peak<12.26)
      if(mode==='stop on board')assert.ok(result.pos[2]>35.47)
      else assert.ok(result.pos[2]<33.15&&result.pos[0]>220)
    }
    if(mode==='missed')assert.ok(result.closed&&result.seconds>116)
    if(mode==='skip wait')assert.ok(result.seconds<logs.find(x=>x.mode==='missed').seconds-40)
    if(!['on time','missed','slow display'].includes(mode))assert.ok(result.used)
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
}finally{await browser.close()}

