// Compare a saved build with the current dist, using the same GPU, camera,
// lighting, screen size and sequence of sub-centimetre camera displacements.
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {EYE} from '../src/world/plan.js'
import {pointView,viewHash,readView} from '../src/player/flight.js'
import {checkpoints} from './inspection.mjs'
import {installMotionProbe,compareMotion} from './motion-probe.mjs'

// Add long sight lines, rain, reflections and previous mesh cutoffs to
// the shared inspection views. Units and heading follow the QA camera.
const extra=[
  ['山城 · 远处的铁丝网',[-32.012,21.34,0],[-30,1,53.782]],
  ['车站 · 挡车柱与单车',[7.286,16.303,0],[26.624,.238,16.257]],
  ['川沿街 · 两侧门面',[78.206,8.072,.081],[32.064,.547,-8.368]],
  ['便利店 · 路面倒影',[1.052,-1.147,0],[-3,1.762,3.402],22,2],
  ['二丁目 · 清晨薄雾',[-2.318,3.941,0],[2.317,1.508,-4.61],6.2,1],
  ['青叶坂 · 站前铺装',[-2.733,29.462,0],[1.56,.115,16.051]],
  ['青叶通 · 夜雨中的灯线',[-28.317,-17.528,0],[5,2,-17],23,2],
  ['绿町 · 林荫街道',[-29.19,-5.774,0],[-27.9,.063,-28.462]],
  ['水之宫 · 海岸线',[127.815,7.982,0],[156.426,.096,8.119]],
  ['水之宫 · 雨中站前',[195.71,10.28,0],[226,.22,9.65],21,2],
  ['水之宫 · 车棚',[209.696,10.924,0],[191.455,.332,10.997]],
  ['水之宫 · 远处的灯塔',[211.271,-6.12,.32],[245,9,-41],23,2],
  ['汐待咖啡 · 雨天窗边',[181.143,15.984,.148],[178.074,.823,14.854],18,2],
  ['港口 · 地砖与堤岸',[202.983,9.68,0],[219,0,9.42]],
  ['八幡隧道 · 路旁网格',[65.248,9.915,0],[74.732,2.93,13.253]],
  ['翡翠川 · 桥下暮色',[39.271,17.657,-2.44],[39.231,-.942,5.816],19,1]
].map(([title,at,aim,hour=10.5,weather=0])=>{
  const p=pointView(at,aim)
  return {title,view:viewHash(p,p.yaw,p.pitch,{hour,weather})}
})
const locations=[...checkpoints,...extra].map(({title,view})=>({title,view}))
const out='work/motion'
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex')
const beforeFile=process.argv[2]||'docs/index.html',afterFile='dist/index.html'
const hashes=await Promise.all([beforeFile,afterFile].map(digest))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',
  args:['--enable-webgl','--ignore-gpu-blocklist','--use-angle=d3d11']})
const reference=[],points=[]
async function sample(file,stage){
  const page=await browser.newPage({viewport:{width:1008,height:567},offline:true})
  try{
    const errors=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.goto(pathToFileURL(file).href+'#qa')
    await page.waitForFunction(()=>window.qa&&document.querySelector('#world')?.dataset.ready,null,{timeout:150000})
    const info=await page.evaluate(installMotionProbe,EYE)
    assert.equal(info.w,1008)
    assert.equal(info.h,567)
    let far=0,remote=0
    for(const [i,p] of locations.entries()){
      const lens=readView(p.view)
      assert.ok(lens,p.title)
      const raw=await page.evaluate(args=>window.sampleMotion(args),lens)
      assert.deepEqual(errors,[])
      assert.equal(raw.error,0)
      assert.equal(raw.noise,0,'Centre frame changed on repeat at '+p.title)
      const data={distance:Buffer.from(raw.distance,'base64'),swing:Buffer.from(raw.swing,'base64')}
      const filename=stage+'-'+i
      await Promise.all(raw.frames.map((jpg,j)=>writeFile(out+'/'+filename+'-'+j+'.jpg',Buffer.from(jpg,'base64'))))
      if(stage==='before')reference.push(data)
      else{
        const {pixels,...counts}=compareMotion(info.w,info.h,reference[i],data)
        points.push({...p,...counts})
        far+=counts.far.sample
        remote+=counts.remote.sample
        p.pixels=pixels
      }
      console.log(stage,i+1,p.title)
    }
    if(stage==='after')assert.ok(far>0&&remote>0,'No shared distant pixels')
    return info
  }finally{await page.close()}
}
try{
  const before=await sample(beforeFile,'before'),after=await sample(afterFile,'after')
  assert.deepEqual(await Promise.all([beforeFile,afterFile].map(digest)),hashes,'Build changed during audit')
  const report={before,after,hashes,points}
  const html=await readFile(new URL('motion.html',import.meta.url),'utf8')
  const pixels=locations.map(p=>p.pixels)
  await writeFile(out+'/results.json',JSON.stringify(report,null,2)+'\n')
  const json=JSON.stringify({...report,pixels}).replace(/</g,'\\u003c')
  await writeFile(out+'/index.html',html.replace('/*@report*/',()=>json))
  for(const key of ['far','remote']){
    const sum=t=>points.reduce((n,p)=>n+p[key][t],0)
    console.log(key,sum('sample'),'pixels',sum('before'),'to',sum('after'))
  }
  console.log('Open '+out+'/index.html to compare the full colour frames and marked locations.')
}finally{await browser.close()}
