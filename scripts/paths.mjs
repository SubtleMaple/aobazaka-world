import {open} from './session.mjs'
import {trace} from './routes.mjs'
import {places} from '../src/player/places.js'
import {writeFile} from 'node:fs/promises'
const {page,browser,errors,network}=await open({width:646,height:375})
const all=places.flatMap(p=>p.points.map(([label,pt],i)=>({key:p.id+i,label,pt})))
const home={key:'start',pt:[9.52,13.44,0],label:'街角'}
const heads=all.filter(o=>o.key.endsWith('0'))
const pairs=process.env.ALL==='pairs'||process.argv.includes('--pairs')
const both=process.env.ALL==='both'
const walk=process.env.WALK!=='off'
const match=process.env.MATCH?new RegExp(process.env.MATCH):null
const report={errors,network,checks:{},failed:[],metrics:[]}
try{
  for(const d of all){
    const e=await page.evaluate(([x,z,y])=>{
      const n=window.qa.world.nav
      const real=n.level(x,z,y),ok=n.canFit(x,z,y,n.radius,false)&&Math.abs(y-real)<.14
      return {ok,real,blocks:ok?[]:n.blocks.filter(b=>n.project({x,y,z},b,n.radius)).map(b=>[b.label,b.x,b.z,b.w,b.d])}
    },d.pt)
    report.checks[d.key]=e
    if(!e.ok){console.log('ENDPOINT',d,JSON.stringify(e));report.failed.push([d.key,'endpoint',e]);process.exitCode=1}
  }
  const jobs=[]
  for(const to of all){
    jobs.push([home,to])
    if(both)jobs.push([to,home])
  }
  if(pairs)for(const from of heads)for(const to of heads)if(from!==to)jobs.push([from,to])
  if(process.env.EXTRA)for(const [a,b] of JSON.parse(process.env.EXTRA)){
    const t=[...all,home]
    jobs.push([t.find(v=>v.key===a),t.find(v=>v.key===b)])
  }
  for(const [from,to] of jobs){
    const name=from.key+' → '+to.key
    if(match&&!match.test(name))continue
    if(report.checks[from.key]?.ok===false||report.checks[to.key]?.ok===false)continue
    const {r,ms}=await page.evaluate(([a,b])=>{
      const start=performance.now(),r=window.qa.route(a,b)
      return {r,ms:Math.round(performance.now()-start)}
    },[from.pt,to.pt])
    const meta={name,ms,length:r?.length,legs:r?.path.length}
    if(!r){
      console.error('NO PATH',name,ms)
      report.failed.push([name,ms,'no path']);process.exitCode=1
    }else if(walk){
      const w=await page.evaluate(trace,{name,points:r.path,speed:3.38})
      if(w.bad.length){
        console.log('BLOCKED',name,JSON.stringify(w.bad));report.failed.push([name,w,r]);process.exitCode=1
      }else console.log('PASS',name,Math.round(r.length)+'m',ms+'ms')
    }else console.log('PATH',name,Math.round(r.length)+'m',ms+'ms')
    report.metrics.push(meta)
    if(process.env.REPORT&&report.metrics.length%15===0)await writeFile(process.env.REPORT,JSON.stringify(report,null,2))
  }
  const times=report.metrics.map(it=>it.ms).sort((a,b)=>a-b)
  console.log('FINISH',report.metrics.length,'cases',report.failed.length,'failed','median',times[Math.floor(times.length*.5)],'p95',times[Math.floor(times.length*.95)],'worst',times.at(-1))
  if(network.length||errors.length)process.exitCode=1
}finally{
  await browser.close()
  if(process.env.REPORT)await writeFile(process.env.REPORT,JSON.stringify(report,null,2))
}

