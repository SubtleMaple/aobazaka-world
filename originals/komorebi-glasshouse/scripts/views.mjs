import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const dest=process.argv[2]||'work/angles'
const width=+(process.argv[3]||1350),height=+(process.argv[4]||960)
const folder=new URL('../'+dest+'/',import.meta.url)
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true})
const errors=[]
page.on('pageerror',e=>{console.error(e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
page.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
async function save(name){
  await page.waitForTimeout(520)
  await page.screenshot({path:fileURLToPath(new URL(name+'.png',folder))})
  console.log(name)
}
try{
  await page.goto(new URL('../dist/index.html?clean',import.meta.url).href)
  await page.waitForSelector('canvas[data-ready="true"]',{timeout:25000})
  await save('preview')
  if(process.argv[5]!=='quick'){
    for(const [key,name] of [['2','glasshouse'],['3','entrance'],['4','rear']]){
      await page.keyboard.press(key)
      await save(name)
    }
    if(process.argv[5]!=='gallery'){
      for(const [name,x,y] of [['east',-.3,0],['west',.2,0],['overhead',.08,.15]]){
        await page.keyboard.press('1')
        await page.mouse.move(width/2,height/2)
        await page.mouse.down()
        await page.mouse.move(width/2+x*height,height*(.5+y),{steps:4})
        await page.mouse.up()
        await page.waitForTimeout(1350)
        await save(name)
      }
    }
  }
}finally{await browser.close()}
if(errors.length)throw Error('渲染错误')


