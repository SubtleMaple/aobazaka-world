// One browser at a time. Run after "npm run build". Files in verification/
// are produced separately by the pack script, never modified by a local test.
import {spawn} from 'node:child_process'
import {createWriteStream} from 'node:fs'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {once} from 'node:events'

const release='work/accept'
const jobs=[
 ['originals','originals'],['detail','detail-test'],['weather','weather-test'],['controls','check',{NATIVE:'1',ROOT_ENTRY:'1'}],
 ['pairs','paths',{ALL:'pairs',REPORT:release+'/pairs.json'}],
 ['cross','traversal',{ALL:'1',OUT:release+'/cross.json'}],
 ['stroll','stroll',{HZ:'30',STROLL:'five,river,lights,coast,express,all',REPORT:release+'/stroll.json'}],
 ['platform','platform-test',{REPORT:release+'/platform.json'}],
 ['train','transit',{NO_IMAGE:'1',REPORT:release+'/train.json'}],
 ['transfer','transfer-test',{OUT:release+'/transfer'}],
 ['lighthouse','light-test'],
 ['book','book-test',{OUT:release+'/book'}],
 ['umbrella','umbrella-test',{OUT:release+'/umbrella'}],
 ['visits','visits',{OUT:release+'/visits'}],
 ['sound','sound-test'],
 ['records','records-test',{OUT:release+'/records'}],
 ['walk','journey',{OUT:release+'/walk'}],
 ['guidebook','guidebook-test'],
 ['benchmark','bench',{SECONDS:'1.73',REPORT:release+'/benchmark.json'}]
]
await mkdir(release,{recursive:true})
const digest=async name=>createHash('sha256').update(await readFile(name)).digest('hex')
const dist=await digest('dist/index.html')
const reports={dist,results:[]}
const selection=process.argv.slice(2)
const world=selection.length===1&&selection[0]==='--world'
// A checkout of the playable world does not need the separately rendered
// photo guide. Keep this report distinct from the archival release suite.
const suite=world?[
 ['placement','placement-test'],['bridge','bridge-test'],['shell','metro-shell-test'],['depth','depth-test'],
 ['fixtures','audit-test'],['geometry','audit-world'],['airspace','airspace-test'],['flight','flight-test'],
 ['motion','depth-walk'],['keys','keys-test'],...jobs.filter(([label])=>label!=='guidebook')
]:jobs.filter(([label])=>!selection.length||selection.includes(label))
const report=world?'world':selection.length?'subset':'report'
for(const [label,name,opts] of suite){
 const env={...process.env,...opts}
 const start=Date.now()
 console.log('Testing',label)
 const dest=release+'/'+label+'.log'
 const log=createWriteStream(dest)
 const child=spawn(process.execPath,['scripts/'+name+'.mjs'],{windowsHide:true,stdio:['ignore','pipe','pipe'],env})
 for(const pipe of [child.stdout,child.stderr])pipe.pipe(log,{end:false})
 const [status]=await once(child,'close')
 log.end()
 await once(log,'finish')
 const seconds=+(0.001*(Date.now()-start)).toFixed(2)
 reports.results.push({label,seconds,status})
 console.log(label,seconds+'s',status===0?'PASS':'FAILED')
 if(status!==0){
   console.error((await readFile(dest,'utf8')).slice(-1650))
   process.exitCode=1
 }
 if(await digest('dist/index.html')!==dist)throw Error('Build changed during tests')
 await writeFile(release+'/'+report+'.json',JSON.stringify(reports,null,2)+'\n')
}
if(!reports.results.length)throw Error('No tests selected')

