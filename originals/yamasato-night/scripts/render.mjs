import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const width=Number(process.argv[2] || 2160)
const args=process.argv.slice(3)
const picks=args.length ? args : ['preview','entrance','roof','bend','back','overhead']
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'})
const out=new URL('../renders/',import.meta.url)
await mkdir(out,{recursive:true})
const page=await browser.newPage({viewport:{width,height:Math.round(width*2/3)},offline:true})
const errors=[]
page.on('pageerror',e=>{console.error(e);errors.push(e)})
page.on('console',m=>{ if(m.type()==='error'||m.type()==='warning')console.log(m.text()) })
try {
  await page.goto(new URL('../dist/index.html',import.meta.url).href)
  await page.waitForSelector('canvas[data-ready="true"]',{timeout:45000})
  for(const pick of picks) {
    const key={preview:'Home',entrance:'1',roof:'2',bend:'3',back:'4',overhead:'5'}[pick]
    if(!key) throw Error('Unknown view '+pick)
    await page.keyboard.press(key)
    await page.waitForTimeout(400)
    await page.screenshot({path:fileURLToPath(new URL(pick+'.png',out)),timeout:60000})
    console.log('Saved',pick)
  }
  if(errors.length) throw errors[0]
} finally {await browser.close()}
