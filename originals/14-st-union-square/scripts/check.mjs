import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
await mkdir('work',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try {
  const page=await browser.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1,hasTouch:true,offline:true})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1000));errors.push(m.text())}else if(m.type()==='warning')console.log(m.text().slice(0,300))})
  page.on('pageerror',m=>{errors.push(m.message);console.error(m.message,m.stack)})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.goto(pathToFileURL(resolve('dist/index.html')).href,{timeout:60000})
  await page.waitForSelector('canvas[data-ready=true]',{timeout:60000})
  const shot=async(name,delay=1500)=>{
    await page.waitForTimeout(delay)
    const a=await page.screenshot({path:'work/'+name+'.png',timeout:60000})
    assert(a.length>20000)
    console.log(name,a.length)
    return a
  }
  const initial=await shot('three',400)
  if(!process.argv.includes('--first')){
    await page.mouse.move(907,576)
    await page.mouse.wheel(0,-624)
    const nose=await shot('detail',1000)
    assert(!nose.equals(initial))
    await page.mouse.move(1052,506);await page.mouse.down()
    await page.mouse.move(827,620,{steps:3})
    await page.mouse.up()
    assert(!(await shot('angle')).equals(nose))
    await page.mouse.dblclick(643,515)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowUp')
    assert(!(await shot('key')).equals(initial))
    await page.keyboard.press('Home')
    await page.keyboard.press('Space')
    await page.waitForTimeout(1100)
    await page.keyboard.press('Space')
    assert(!(await shot('spin')).equals(initial))
    for(const key of ['1','2','3','4']){
      await page.keyboard.press(key)
      assert(!(await shot('inspect'+key,650)).equals(initial))
    }
    await page.setViewportSize({width:416,height:833})
    await page.keyboard.press('Home')
    const phone=await shot('mobile')
    const cdp=await page.context().newCDPSession(page)
    const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',[{x:163,y:409,id:1},{x:230,y:409,id:2}])
    await send('touchMove',[{x:71,y:436,id:1},{x:343,y:423,id:2}])
    await send('touchEnd',[])
    assert(!(await shot('pinch')).equals(phone))
  }
  assert.deepEqual(errors,[])
  console.log('Offline WebGL checks passed.')
} finally {
  await browser.close()
}
