// The offline build in an archive can be checked without opening the game.
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const manifest=JSON.parse(await readFile('verification/manifest.json','utf8'))
for(const [path,hash] of Object.entries(manifest.files)){
  assert.ok(!path.startsWith('/')&&!path.includes('..')&&!path.includes(':'))
  const expected=createHash('sha256').update(await readFile(path)).digest('hex')
  assert.equal(expected,hash,'Difference in '+path)
}
const report=async name=>JSON.parse(await readFile('verification/'+name+'.json','utf8'))
const pass=await report('tests')
assert.equal(pass.dist,manifest.files['docs/index.html'])
assert.equal(pass.results.length,19)
assert.ok(pass.results.every(t=>t.status===0))
const routes=await report('paths')
assert.equal(Object.keys(routes.checks).length,62)
assert.equal(routes.metrics.length,614)
assert.deepEqual(routes.failed,[])
assert.deepEqual(routes.network,[])
assert.deepEqual(routes.errors,[])
const guided=await report('stroll')
assert.equal(guided.tests.length,6)
for(const t of guided.tests){
 assert.equal(t.stops.length,t.n)
 assert.equal(t.fail,null)
}
const climate=await report('weather')
assert.deepEqual(climate.bad,[])
assert.equal(climate.roofs.length,62)
assert.equal(climate.samples.length,6)
const trip=await report('journey')
const repeat=await report('walk')
for(const k of ['frame','events','points','stops','walked','riding','maxY','peak','bad']){
 assert.deepEqual(repeat[k],trip[k],'The replay did not match the source recording at '+k)
}
assert.equal(trip.frame,5871)
assert.deepEqual(trip.bad,[])
assert.ok(Math.abs(trip.riding-218)<.01)
assert.equal((await report('controls')).desktop.network.length,0)
assert.equal((await report('visits')).visited.length,24)
assert.equal((await report('train')).results.length,30)
assert.equal((await report('platform')).metrics.trials,76)
const keys=await report('keys')
assert.equal(keys.stamps.length,24)
assert.deepEqual(keys.bad,[])
assert.ok(Math.abs(keys.rail-218)<.015)
const trails=await report('trails')
assert.equal(trails.paths,576)
assert.ok(trails.aerial&&trails.extents.every(p=>p>0&&p<1))
assert.deepEqual([...trails.errors,...trails.network],[])
assert.equal(new Set(trails.screens.map(f=>f.width)).size,5)
assert.equal(JSON.parse(await readFile('renders/gallery/walk-lines.json','utf8')).details.events,trails.vertices)
assert.equal((await report('replay')).chapters,11)
const shots=await report('gallery')
assert.equal(shots.length,56)
const guide=await report('guidebook')
assert.equal(guide.length,5)
assert.ok(guide.every(o=>o.mapLinks===24&&o.distanceCombinations===600))
console.log(Object.keys(manifest.files).length,'SHA-256 hashes verified')
console.log(pass.results.length,'test groups,',routes.metrics.length,'routes,',trip.frame,'frames')

