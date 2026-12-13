import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true,viewport:{width:960,height:620}})
 page.on('pageerror',e=>console.log(e.message))
 await page.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
     if(dest===this.context.destination){
       const a=this.context.createAnalyser()
       connect.call(this,a)
       const buf=new Float32Array(a.fftSize)
       window.meter=()=>{
         a.getFloatTimeDomainData(buf)
         return Math.sqrt(buf.reduce((n,x)=>n+x*x,0)/buf.length)
       }
     }
     return connect.call(this,dest,...args)
   }
 })
 await page.goto(new URL('../dist/index.html',import.meta.url).href)
 async function menu(){
   await page.waitForFunction(()=>document.querySelector('#world')?.dataset.ready,null,{timeout:90000})
   await page.waitForTimeout(1250)
   await page.keyboard.press('Tab')
   await page.locator('[data-tab="air"]').click()
 }
 await menu()
 async function read(id){
   const values=await page.evaluate(async()=>{
     const values=[]
     await new Promise(r=>setTimeout(r,1850))
     for(let i=0;i<16;i++){
       values.push(window.meter())
       await new Promise(r=>setTimeout(r,100))
     }
     return values
   })
   const peak=Math.max(...values)
   console.log(id,peak)
   return peak
 }
 await page.locator('#street').focus()
 await page.keyboard.press('Home')
 assert.ok(await read('live score')>.001)
 await page.locator('#music').focus()
 await page.keyboard.press('Home')
 assert.ok(await read('silence')<.0001)
 await page.locator('#street').focus()
 await page.keyboard.press('End')
 assert.ok(await read('live street')>.001)
 await page.reload()
 await menu()
 assert.equal(await page.locator('#music').inputValue(),'0')
 assert.equal(await page.locator('#street').inputValue(),'100')
 console.log('Volume retained after reload')
}finally{await browser.close()}
