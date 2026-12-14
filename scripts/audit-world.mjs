import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {geometryWorld} from './geometry-world.mjs'
import {auditSurfaces} from './surface-audit.mjs'
import {createSupportAudit} from './support-audit.mjs'
import {auditClearance} from './clearance-audit.mjs'
import {inspectView,inspectionHtml,inspectionGame} from './inspection.mjs'

const flightViews=process.argv.includes('--flight')
const output=flightViews?'work/inspection-flight':'work/inspection'
const digest=async()=>createHash('sha256').update(await readFile('dist/index.html')).digest('hex')
function revision(){
  try{
    const git=args=>execFileSync('git',args,{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']}).trim()
    return git(['rev-parse','--short','HEAD'])+(git(['status','--porcelain','--','src','scripts','index.html'])?'+':'')
  }catch{return ''}
}
const dist=await digest()
const report={time:new Date().toISOString(),revision:revision(),dist,stats:{},findings:[]}
const start=performance.now()
const support=createSupportAudit()
const input=await geometryWorld({onGroup:support.onGroup})
// Air-only scenery stays outside the ordinary street-level release gate.
input.flightViews=flightViews
const {nav}=input.world
report.stats.navigation={blocks:nav.blocks.length,floors:nav.floors.length}
console.log('Built the town in '+((performance.now()-start)/1000).toFixed(1)+' s')
for(const [name,scan] of [['support',support.scan],['clearance',auditClearance],['surface',auditSurfaces]]){
  const t=performance.now()
  const {stats,findings}=await scan(input)
  for(const f of findings){
    assert.equal(f.kind,name)
    assert.ok(f.position.length===3&&f.position.every(Number.isFinite))
    assert.ok(['error','warning'].includes(f.severity))
    report.findings.push({...f,view:inspectView(f)})
  }
  report.stats[name]=stats
  console.log(name,findings.length,'findings in',((performance.now()-t)/1000).toFixed(1)+'s',stats)
}
// A missing import or a broken mesh iterator must not pass as a clean world.
const {support:s,clearance:c,surface:r}=report.stats
assert.ok(s.primitives>0&&s.legAssemblies>0&&s.contacts>0&&s.probes>0,'No support samples')
assert.ok(c.reachable>0&&c.multilevel>0&&c.triangles>0,'No accessible floors')
assert.ok(r.indexedTriangles>0&&r.draws>0,'No surfaces')
report.findings.sort((a,b)=>a.severity.localeCompare(b.severity))
report.errors=report.findings.filter(f=>f.severity==='error').length
report.warnings=report.findings.length-report.errors
report.elapsed=+((performance.now()-start)/1000).toFixed(2)
assert.equal(await digest(),dist,'Game changed during check')
await mkdir(output,{recursive:true})
await writeFile(output+'/results.json',JSON.stringify(report,null,2)+'\n')
await writeFile(output+'/index.html',inspectionHtml(report))
await writeFile(output+'/tour.html',inspectionGame(await readFile('dist/index.html','utf8'),report))
console.log(report.errors,'errors,',report.warnings,'warnings.',output+'/index.html')
for(const f of report.findings.slice(0,10))console.log(f.severity,f.position.join(','),f.message)
if(report.errors)process.exitCode=1
