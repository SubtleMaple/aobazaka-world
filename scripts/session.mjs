import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
export const url=new URL('../dist/index.html',import.meta.url).href
export async function open({width=Number(process.env.W)||1136,height=Number(process.env.H)||669,touch=false,normal=false,paused=true}={}){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:process.env.NATIVE?[]:['--enable-webgl','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-precise-memory-info']})
 try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true})
 const errors=[],network=[]
 page.on('console',m=>{
   if(m.type()==='error'){errors.push(m.text());if(errors.length<4)console.error(m.text().slice(-2600))}
   else if(m.type()!=='warning'||!m.text().includes('ReadPixels'))console.log(m.text().slice(0,550))
 })
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await mkdir('work/qa',{recursive:true})
 await mkdir('work/tests',{recursive:true})
 const before=Date.now()
 const start=normal&&process.env.ROOT_ENTRY?new URL('../index.html',import.meta.url).href:url
 await page.goto(start+(normal?'':'#qa'),{waitUntil:start===url?'load':'commit'})
 if(start!==url)await page.waitForURL(url,{timeout:10000})
 if(normal)await page.screenshot({path:'work/qa/opening.png',timeout:25000})
 await page.waitForFunction(()=>document.querySelector('#world').dataset.ready||!document.querySelector('#failure').hidden,null,{timeout:90000})
 if(await page.locator('#failure').isVisible())throw Error(errors.join('\n'))
 if(!normal&&paused)await page.evaluate(()=>window.qa.stop())
 const load=(Date.now()-before)/1000
 console.log('ready',load+'s')
 if(!normal)console.log(await page.evaluate(()=>{
   const q=window.qa,s=q.state(),gl=q.renderer.getContext()
   return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),s.memory,s.stats,(performance.memory?.usedJSHeapSize/1e6).toFixed(1)+'MB']
 }))
 return {browser,page,errors,network,load}
 }catch(err){await browser.close();throw err}
}
export async function shot(page,path,args,hour,weather,time=0){
 const r=await page.evaluate(({args,hour,weather,time})=>{
   const q=window.qa
   if(args)q.stand(...args)
   if(hour!=null)q.sky.hour(hour,true)
   if(weather!=null)q.sky.weather(weather,true)
   q.step(time);q.render()
   const s=q.state()
   return {fit:s.fit,feet:s.feet,stats:s.stats}
 },{args,hour,weather,time})
 await page.screenshot({path})
 return r
}
