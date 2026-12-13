import {open} from './session.mjs'
import {lines,trace} from './routes.mjs'
import {writeFile} from 'node:fs/promises'

const cases=[
  ['山里二层 → A1站台',lines.inn.at(-1),[3.22,32.531,-7.26]],
  ['A2楼梯 → 木漏れ日二层',[21.611,22.232,-2.689],[-21.51,-26.55,3.275]],
  ['便利店 → 翡翠川岸',[1.511,-2.3,.006],[39.397,1.72,-2.44]],
  ['翡翠川 → 拜殿',[39.404,11.021,-2.44],[61,-29.124,2.612]],
  ['富士乃汤 → 月見屋',lines.sento.at(-1),lines.market[0]],
  ['山里二层 → 富士乃汤',lines.inn.at(-1),lines.sento.at(-1)],
  ['青葉坂站台 → 山里二层',[7.951,33.119,-7.26],lines.inn.at(-1)],
  ['月見屋 → 拜殿',lines.market[0],[61,-29.132,2.612]],
  ['赤桥 → 拜殿',[44.09,-18.57,.952],[61,-29.114,2.612]],
  ['便利店 → 站台',[1.605,-1.9,.006],[3.22,32.531,-7.26]],
  ['A2斜向进入',[31.37,18.341,0],[10.52,33.092,-7.26]]
]
const {page,browser,errors,network}=await open({width:872,height:490})
let reports=[]
try{
  for(const [name,from,to] of cases){
    if(process.env.MATCH&&!new RegExp(process.env.MATCH).test(name))continue
    const {ms,route}=await page.evaluate(({from,to})=>{
      const nav=window.qa.world.nav
      for(const [x,z,y] of [from,to]){
        if(!nav.canFit(x,z,y,nav.radius,false))throw Error('Test endpoint intersects a wall '+[x,z,y])
      }
      const start=performance.now(),route=window.qa.route(from,to)
      return {ms:performance.now()-start,route}
    },{from,to})
    if(!route){ console.log(name,'no path',ms);reports.push({name,route});process.exitCode=1;continue }
    const report={name,ms,route,walks:[]}
    for(const speed of process.env.ALL?[.62,1.63,3.38]:[3.38]){
      const test=await page.evaluate(trace,{name,points:route.path,speed})
      console.log(name,speed,Math.round(ms)+'ms',Math.round(route.length)+'m',test.bad.length?JSON.stringify(test.bad):'PASS')
      if(test.bad.length)process.exitCode=1
      report.walks.push(test)
    }
    reports.push(report)
  }
  if(errors.length||network.length)process.exitCode=1
}finally{
  await writeFile(process.env.OUT||'work/tests/traversal.json',JSON.stringify(reports,null,2))
  await browser.close()
}

