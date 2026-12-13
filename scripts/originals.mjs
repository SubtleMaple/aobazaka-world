import {readFile,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const base=new URL('../originals/',import.meta.url)
const content=(await readFile(new URL('SHA256SUMS',base),'utf8')).replace(/^\uFEFF/,'').trim()
const hash=async file=>createHash('sha256').update(await readFile(file)).digest('hex').toUpperCase()
const siblings=new URL('../../',import.meta.url)
const required=process.argv.includes('--siblings')
const reports=new Map()
for(const row of content.split(/\r?\n/)){
  const m=/^([a-fA-F0-9]{64})  ([^:]+)$/.exec(row)
  assert.ok(m&&m[2].includes('/')&&!m[2].includes('..')&&!m[2].startsWith('/')&&!m[2].includes('\\'),'Invalid manifest row')
  const [,expected,path]=m
  const key=path.split('/')[0]
  if(!reports.has(key)){
    const exists=await stat(new URL(key+'/',siblings)).then(s=>s.isDirectory(),()=>false)
    if(required)assert.ok(exists,'Missing original '+key)
    reports.set(key,{exists,backups:0,verified:0})
  }
  const group=reports.get(key)
  assert.equal(await hash(new URL(path,base)),expected,'Modified backup '+path)
  group.backups++
  if(group.exists){
    assert.equal(await hash(new URL(path,siblings)),expected,'Changed original '+path)
    group.verified++
  }
}
assert.equal(reports.size,5)
console.table(Object.fromEntries(reports))
console.log(content.split(/\r?\n/).length,'SHA-256 entries verified')

