import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const dest=process.argv[2]||'work/layers'
const width=+(process.argv[3]||1420),height=+(process.argv[4]||960)
const folder=new URL('../'+dest+'/',import.meta.url)
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true,reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',e=>{console.error(e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
page.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
async function save(name){
  await page.waitForTimeout(440)
  await page.screenshot({path:fileURLToPath(new URL(name+'.png',folder))})
  console.log(name)
}
try{
  await page.goto(new URL('../dist/index.html',import.meta.url).href)
  await page.waitForSelector('canvas[data-ready="true"]',{timeout:25000})
  await page.click('#toggle')
  await page.waitForSelector('canvas[data-pose="1000"]',{timeout:7000})
  await save('exploded')
  for(const layer of ['base','upper','nursery']){
    await page.click('[data-part="'+layer+'"]')
    await save(layer)
  }
  await page.click('[data-part=""]')
  if(process.argv[5]!=='gallery'){
    for(const value of [150,330,540,720,840]){
      await page.locator('#spread').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},value)
      await save('stage'+value)
    }
  }
}finally{await browser.close()}
if(errors.length)throw Error('渲染错误')

