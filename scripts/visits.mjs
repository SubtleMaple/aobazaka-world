// Diagnostic point visits for interactions and seals. Path tests are in
// paths.mjs and stroll.mjs. The actual player never calls stand() to travel.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {places} from '../src/player/places.js'
import {open} from './session.mjs'
import {saveTrack} from './audio-out.mjs'
const out=process.env.OUT||'work/visits'
await mkdir(out,{recursive:true})
const {page,browser,errors,network}=await open({width:1280,height:720})
const log=[],bad=[]
const hit=k=>page.keyboard.press(k)
const shot=async name=>{
  await page.evaluate(()=>qa.render())
  await page.screenshot({path:out+'/'+name+'.png'})
}
const pause=(time=.273)=>page.evaluate(time=>{
  qa.step(time);qa.ui.frame(time)
},time)
const act=async(id,point,expected,duration=.8)=>{
  const report=await page.evaluate(({id,point})=>{
    const q=qa
    if(typeof point==='number'){
      const [,[x,z,y],aim]=q.lookup(id).points[point]
      q.stand(x,z,...aim,y)
    }else q.stand(...point)
    q.step(.71);q.ui.frame(.71)
    return {id,point,fit:q.state().fit,action:q.ui.action,location:q.walk.feet.toArray(),stamp:q.ui.visited.has(id)}
  },{id,point})
  log.push(report)
  console.log(id,point,report.fit,report.action,report.stamp)
  if(!report.fit||!report.stamp&&typeof point==='number'&&point===0||expected&&report.action!==expected)bad.push(report)
  if(expected&&expected===report.action){
    await hit('e');await pause(duration)
    await shot(expected==='cat'&&typeof point==='number'?'catClose':expected)
    if(expected==='scope'){await hit('e');await pause(1)}
    if(expected==='post'||expected==='map')await hit('Escape')
  }
}
try{
  await page.evaluate(()=>{qa.ui.show();qa.audio.capture(48);qa.sky.state.flow=false})
  await act('seven',[-.052,1.585,-.052,.694,.489],'umbrella')
  await hit('u');await pause(.47)
  await act('yamada',[-33.611,1.44,-34.525,2.492,.861,.18],'cat',.325)
  await pause(1);await shot('hello')
  await page.evaluate(()=>qa.stand(-32.717,1.816,-34.531,2.349,.883,.18))
  await pause(5.584);await shot('nap')
  const primary={yamada:'cat',shrine:'bell',records:'vinyl',bus:'bus',tram:'tram',post:'post',coffee:'brew'}
  const more={yamada:[2,'till'],park:[2,'tap'],hill:[1,'record'],tea:[1,'fish'],lookout:[2,'scope']}
  for(const p of places){
    await act(p.id,0,primary[p.id])
    if(more[p.id])await act(p.id,...more[p.id])
  }
  await act('metro',[-.526,19.717,-.524,1.6,20.49,.128],'map')
  await act('coast',[221.778,12.578,223.316,1.713,12.971],'map')
  const visited=await page.evaluate(()=>[...qa.ui.visited])
  console.log('seal count',visited.length,'bad',bad)
  await hit('Tab')
  await page.locator('[data-tab="stamp"]').click()
  await page.waitForTimeout(267)
  await shot('stamps')
  await hit('Escape')
  await page.evaluate(()=>{qa.sky.hour(17.67,true);qa.sky.weather(0,true);qa.stand(192.1,-19.12,190.422,1.429,-43.764,-2.815);qa.render()})
  await hit('f');await page.locator('#download[href]').waitFor({timeout:6000})
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()])
  await download.saveAs(out+'/postcard.png')
  const audio=await saveTrack(page,out+'/interactions.wav')
  await writeFile(out+'/visits.json',JSON.stringify({log,bad,visited,audio,errors,network},null,2))
  assert.deepEqual(visited.sort(),places.map(p=>p.id).sort())
  assert.deepEqual(bad,[])
  assert.deepEqual(network,[])
  assert.deepEqual(errors,[])
}finally{await browser.close()}

