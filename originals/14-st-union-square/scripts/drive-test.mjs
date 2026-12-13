import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

await mkdir('work',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1350,height:844},offline:true,hasTouch:true})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,550));errors.push(m.text())}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  // Fixed RAF timestamps so a slow software renderer tests exactly the same positions.
  await page.addInitScript(()=>{
    window.simTime=100
    performance.now=()=>window.simTime
    const raf=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=cb=>raf(()=>cb(window.simTime))
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForSelector('canvas[data-ready=true]',{timeout:60000})
  const tick=milliseconds=>page.evaluate(ms=>new Promise(resolve=>{
    window.simTime+=ms
    requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))
  }),milliseconds)
  const shoot=async name=>{
    await page.mouse.move(0,0)
    await tick(0)
    const data=await page.screenshot({animations:'disabled',path:resolve('work/'+name+'.png'),timeout:60000})
    console.log(name,data.length)
    return data
  }
  const click=id=>page.locator('#'+id).click()
  const state=async s=>assert.equal(await page.locator('#run').getAttribute('data-state'),s)
  await state('ready')
  const initial=await shoot('parked')
  await click('run')
  await state('running')
  await tick(5520)
  await click('run')
  await state('paused')
  const slice=await shoot('section')
  assert(!slice.equals(initial))
  await tick(5000)
  assert(slice.equals(await shoot('still-paused')))
  await page.keyboard.press('5')
  await shoot('section-close')
  await page.keyboard.press('Home')
  await click('run')
  await tick(9160)
  await click('run')
  await state('paused')
  assert(!slice.equals(await shoot('middle')))
  await click('reset')
  await state('ready')
  assert((await shoot('rewound')).equals(initial),'Reset should restore the parked composition')
  await click('run')
  await tick(26300)
  await shoot('tail')
  await tick(3000)
  await state('finished')
  const empty=await shoot('departed')
  assert(!initial.equals(empty))
  await click('run')
  await tick(3000)
  await state('running')
  await click('reset')
  await state('ready')
  assert((await shoot('live-reset')).equals(initial),'Reset should also work during motion')
  await page.setViewportSize({width:390,height:814})
  await page.locator('#run').tap()
  await tick(5520)
  await page.locator('#run').tap()
  await state('paused')
  await shoot('drive-phone')
  await page.locator('#reset').tap()
  await state('ready')
  assert.deepEqual(errors,[])
  console.log('Departure, pause, resume, reset, replay and touch checks passed.')
}finally{await browser.close()}

