import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {open} from './session.mjs'
import {saveTrack} from './audio-out.mjs'
const {browser,page,errors,network}=await open({width:752,height:452})
try{
 const start=Date.now()
 const positions=await page.evaluate(()=>{
   const q=qa,events=[],state=q.world.ctx
   function go(name,i=0){
     const [,p,aim]=q.lookup(name).points[i]
     q.stand(p[0],p[1],...aim,p[2])
     events.push([name,i,q.world.nav.shelter(p[0],p[2]+1.4,p[1])])
   }
   function trigger(id){state.actions.find(a=>a.id===id).run()}
   function wait(n){for(let i=0;i<n*30;i++)q.raw(1/30)}
   q.audio.capture(145)
   wait(2);q.travel.begin(q.walk.feet,q.lookup('seven'),0,true)
   wait(13);q.travel.cancel()
   go('seven',2);wait(2)
   go('hill',1);trigger('record');wait(10);trigger('record')
   go('shrine');trigger('bell');wait(5)
   q.sky.weather(0,true)
   go('tea',1);trigger('fish');wait(4)
   q.sky.hour(11.25,true)
   go('park',2);trigger('tap');wait(5)
   go('bus');trigger('bus');wait(3)
   state.train.t=24
   go('metro',3);wait(1)
   go('metro',0);wait(12)
   state.train.t=110
   wait(11)
   go('glass',0);q.sky.weather(2,true);wait(4)
   state.train.t=21
   q.stand(2.9,36.437,2.9,-5.74,33,-7.253)
   wait(1);trigger('ride');wait(34)
   go('coffee',0);trigger('brew');wait(8)
   go('ichiba',2);wait(4)
   q.sky.weather(0,true)
   go('lookout',2);trigger('scope');wait(3);trigger('scope')
   go('beach');wait(12)
   go('port',1);wait(8)
   go('beacon',0);wait(3)
   return events
 })
 console.log(positions,Date.now()-start)
 const report=await saveTrack(page,'work/tests/soundscape.wav')
 console.log(report.times,Date.now()-start)
 assert.equal(report.times.length,145)
 assert.ok(report.times.every(([r,p])=>Number.isFinite(r)&&r>-90&&p<0&&p> -77))
 await writeFile('work/tests/sound.json',JSON.stringify({report,positions,errors,network}))
 await page.keyboard.press('w')
 await page.evaluate(()=>{qa.stop(false)})
 await page.waitForTimeout(430)
 const state=()=>page.evaluate(()=>[qa.audio.state,qa.audio.muted])
 console.log('live',await state())
 assert.deepEqual(await state(),['running',false])
 await page.keyboard.press('m')
 await page.waitForTimeout(355)
 assert.deepEqual(await state(),['suspended',true])
 await page.keyboard.press('m')
 await page.waitForTimeout(352)
 assert.deepEqual(await state(),['running',false])
 assert.deepEqual(errors,[]);assert.deepEqual(network,[])
}finally{await browser.close()}

