import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const target=pathToFileURL(resolve('dist/index.html')).href
const output='test-output'
await mkdir(output,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try {
  const page=await browser.newPage({viewport:{width:1200,height:960},deviceScaleFactor:1,offline:true,hasTouch:true})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',m=>errors.push(m.stack))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.goto(target)
  assert.equal(await page.isVisible('#error'),false)
  const shot=async (name,wait=1250)=>{
    await page.mouse.move(0,0)
    await page.waitForTimeout(wait)
    const png=await page.screenshot({path:output+'/'+name+'.png'})
    assert(png.length>35000, 'Unexpectedly small screenshot of '+name)
    console.log('Verified '+name)
    return png
  }
  const click=id=>page.click('#'+id)
  const day=await shot('day',1100)
  if(!process.argv.includes('--day')){
    await click('night')
    const night=await shot('night',1900)
    assert(!night.equals(day))
    await click('night')
    for(const name of ['right','back','left']){
      await click('right')
      assert(!(await shot(name)).equals(day))
    }
    await click('home')
    await page.waitForTimeout(1350)
    await page.mouse.move(711,484)
    for(let i=0;i<5;i++)await page.mouse.wheel(0,-130)
    const zoom=await shot('zoom')
    await page.mouse.move(818,458)
    await page.mouse.down({button:'right'})
    await page.mouse.move(728,598,{steps:6})
    await page.mouse.up({button:'right'})
    assert(!(await shot('pan')).equals(zoom))
    await page.mouse.dblclick(456,623)
    await page.waitForTimeout(1400)
    await page.mouse.move(721,450)
    await page.mouse.down()
    await page.mouse.move(488,550,{steps:10})
    await page.mouse.up()
    assert(!(await shot('drag')).equals(day))
    await click('auto')
    const a=await shot('spin',650)
    assert(!(await shot('orbit',800)).equals(a))
    await click('home')
    assert.equal(await page.getAttribute('#auto','aria-pressed'),'false')
    await page.setViewportSize({width:1280,height:720})
    await shot('desktop')
    await page.setViewportSize({width:390,height:844})
    const phone=await shot('phone',500)
    const cdp=await page.context().newCDPSession(page)
    const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',[{x:116,y:445,id:1}])
    await send('touchMove',[{x:238,y:475,id:1}])
    await send('touchEnd',[])
    assert(!(await shot('touch')).equals(phone))
    await send('touchStart',[{x:163,y:420,id:1},{x:230,y:420,id:2}])
    await send('touchMove',[{x:90,y:420,id:1},{x:320,y:420,id:2}])
    await send('touchEnd',[])
    assert(!(await shot('pinch')).equals(phone))
  }
  assert.deepEqual(errors,[])
  console.log('Offline build passed.')
} finally {
  await browser.close()
}
