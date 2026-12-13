import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='work/replay'
await mkdir(folder,{recursive:true})
const url=new URL('../renders/journey.html',import.meta.url).href
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-gpu']})
const reports=[]
try{
 const context=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
 const page=await context.newPage(),errors=[],network=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await page.goto(url)
 await page.waitForFunction(()=>document.querySelector('video').duration&&document.querySelector('canvas').dataset.ready)
 const duration=await page.evaluate(()=>{const v=document.querySelector('video');v.muted=true;return v.duration})
 assert.ok(Math.abs(duration-195.7)<.041)
 const frame=async(name,t)=>{
   if(t!==null)await page.evaluate(t=>{
    const v=document.querySelector('video')
    v.pause();v.currentTime=t
   },t)
   await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.readyState>=2})
   await page.waitForTimeout(129)
   const entry=await page.evaluate(()=>{
     const map=document.getElementById('locator')
     return {width:innerWidth,height:innerHeight,full:document.documentElement.scrollWidth,
       x:+map.dataset.x,z:+map.dataset.z,t:document.querySelector('video').currentTime,place:document.getElementById('loc').textContent,
       foot:document.getElementById('foot').textContent,train:document.getElementById('rail').textContent,
       level:document.getElementById('level').textContent,mode:document.getElementById('mode').textContent}
   })
   if(name)await page.screenshot({path:folder+'/'+name+'.jpg',quality:88})
   reports.push(entry)
   console.log(entry.t,entry.width,entry.place,entry.foot,entry.train,entry.x,entry.z)
   assert.ok(entry.full<=entry.width)
   if(t!==null)assert.ok(Math.abs(t-entry.t)<.1)
   return entry
 }
 await frame('start',null)
 const position=await page.locator('canvas').boundingBox()
 const scale=Math.max(position.width/156,position.height/132)
 const x=position.x+position.width/2+(12.206-4)*scale
 const y=position.y+position.height/2+(-23.436+2)*scale
 await page.mouse.move(x,y)
 assert.ok(await page.locator('#point-time').isVisible())
 await page.mouse.click(x,y)
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>19&&v.currentTime<22&&!v.paused},null,{timeout:3100})
 const jump=await frame('track',null)
 assert.equal(jump.place,'山樱坂 · 雨中的山路')
 const chapters=await page.locator('button[data-idx]').count()
 assert.equal(chapters,11)
 for(const j of [5,7,10,0,3,1,2,6,9,8,4]){
   await page.locator('[data-idx="'+j+'"]').click()
   await page.waitForFunction(j=>{
    const el=document.querySelector('button[aria-current="true"]'),v=document.querySelector('video')
    return el.dataset.idx==j&&!v.paused&&!v.seeking&&v.currentTime>=Number(el.dataset.sec)
   },j,{timeout:4600})
 }
 await page.evaluate(()=>{document.querySelector('video').pause();scrollTo(0,0)})
 const a=await frame('train',120)
 assert.ok(Math.abs(a.x-120.681)<.25&&a.mode==='乘车')
 assert.equal(a.level,'−7.3 m')
 const b=await frame('dawn',163.8)
 assert.ok(b.x>217&&b.train==='218 m')
 assert.equal(b.mode,'步行')
 const c=await frame('end',195.68)
 assert.equal(c.foot,'200 m')
 assert.equal(c.train,'218 m')
 await frame('station',63.67)
 for(const [width,height] of [[390,844],[844,390],[768,960],[320,646],[1080,760]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>scrollTo(0,0))
   await frame('small-'+width,width===390?131:width===844?46:192)
 }
 assert.deepEqual([...errors,...network],[])
 await writeFile(folder+'/report.json',JSON.stringify({duration,chapters,reports,errors,network},null,2))
}finally{await browser.close()}

