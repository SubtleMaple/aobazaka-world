import {open} from './session.mjs'
import {saveTrack} from './audio-out.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {browser,page,errors,network}=await open({width:1120,height:630})
const dir=process.env.OUT||'work/records'
await mkdir(dir,{recursive:true})
try{
  const events=await page.evaluate(()=>{
    const q=window.qa,s=q.world.ctx,r=[]
    q.ui.show()
    function at(name,index){
      const [,[x,z,y],aim]=q.lookup(name).points[index]
      q.stand(x,z,...aim,y)
    }
    function wait(n){for(let j=0;j<n*30;j++)q.raw(1/30);q.ui.frame(.042)}
    function action(){
      const id=q.ui.action
      q.ui.trigger()
      r.push([id,s.jukebox.selection])
    }
    q.audio.capture(44)
    at('yamada',2);wait(1);action();wait(2)
    at('records',0);wait(1);action();wait(11);action();wait(11);action();wait(10)
    q.stand(-18.71,15.028,-18.76,1.93,19.74);wait(3)
    at('records',0);wait(1);action();wait(4);q.render()
    return r
  })
  console.log(events)
  assert.deepEqual(events,[['till',0],['vinyl',1],['vinyl',2],['vinyl',3],['vinyl',0]])
  const report=await saveTrack(page,dir+'/records.wav')
  console.log(report.times)
  assert.equal(report.times.length,44)
  assert.ok(report.times.every(([r,p])=>r> -78&&p<0))
  const mean=(start,end)=>report.times.slice(start,end).reduce((s,v)=>s+v[0],0)/(end-start)
  console.log('Listening',mean(8,35),'outside',mean(37,39),'paused',mean(42,44))
  assert.ok(mean(8,35)>mean(42,44)+5)
  await page.evaluate(()=>{qa.ui.trigger();qa.step(.5);qa.render();qa.ui.frame(.31)})
  await page.screenshot({path:dir+'/play.png'})
  await page.evaluate(()=>{qa.stand(-19.088,8.257,-18.539,1.983,16.622);qa.step(.77);qa.render();qa.ui.frame(.04)})
  await page.screenshot({path:dir+'/windows.png'})
  await writeFile(dir+'/test.json',JSON.stringify({events,report,errors,network}))
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
}finally{await browser.close()}

