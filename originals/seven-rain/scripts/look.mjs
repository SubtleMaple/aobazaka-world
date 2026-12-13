import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:{width:+process.env.W||1360,height:+process.env.H||820}})
page.on('console',m=>console.log(m.text().slice(0,5000)))
page.on('pageerror',e=>console.error(e))
await mkdir('work/qa',{recursive:true})
try {
 await page.goto(new URL('../dist/index.html#qa', import.meta.url).href)
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.ready,{},{timeout:18000})
 await page.waitForTimeout(650)
 await page.evaluate(()=>window.qa.stop())
 const frames={first:null,front:[2,9,1.9,1.8,0],door:[1.94,3.22,1.51,1.58,0],store:[1.6,-1.85,1,.98,-6],cash:[3.68,-2.5,5.5,1.56,-5.8],lot:[-2.8,4.68,-5.2,1.55,0],side:[10.4,2.4,7.8,1.86,-3.6],rear:[1.6,-8.8,1.65,1.2,-2],alley:[-8.96,4.6,-8.98,1.86,-6],street:[3.15,1.85,11,2.55,9.87],food:[1.4,-4.56,.5,1.04,-5],corner:[10.2,7.9,2.55,1.97,0],low:[7.1,9.3,1.53,1.95,0],far:[11.4,11.34,1.46,1.8,0]}
 for (let key of process.argv.slice(2)){
   const pos=frames[key]|| (key.includes(',')?key.split(',').map(Number):null)
   await page.evaluate(p=>{if(p)window.qa.stand(...p);else window.qa.render()},pos)
   await page.waitForTimeout(150)
   await page.screenshot({path:'work/qa/'+key+'.png'})
 }
 console.log(await page.evaluate(()=>({...window.qa.state(),blocks:window.qa.state().blocks.length})))
}finally{await browser.close()}