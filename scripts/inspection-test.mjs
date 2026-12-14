// Run after audit:world. Keep one copy of the town alive at a time.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {checkpoints} from './inspection.mjs'

const folder=process.argv.includes('--flight')?'inspection-flight':'inspection'
const report=new URL('../work/'+folder+'/index.html',import.meta.url)
const data=JSON.parse(await readFile(new URL('results.json',report),'utf8'))
const digest=createHash('sha256').update(await readFile(new URL('../../dist/index.html',report))).digest('hex')
assert.equal(digest,data.dist,'Run npm run audit:world to rebuild the report')
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',
  args:['--enable-webgl','--ignore-gpu-blocklist','--use-angle=d3d11']})
const context=await browser.newContext({viewport:{width:1240,height:738},hasTouch:true,offline:true})
const errors=[]
context.on('page',p=>{
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
})
context.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
// Do not replace the developer's clipboard while checking shared camera links.
await context.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){window.lastCopy=text}}})
})
async function launch(page,selector){
  const [game]=await Promise.all([page.waitForEvent('popup'),page.locator(selector).first().click()])
  await game.waitForFunction(()=>document.querySelector('#world')?.dataset.ready||
    document.getElementById('failure')?.hidden===false,null,{timeout:150000})
  assert.ok(await game.locator('#failure').isHidden(),errors.join('\n'))
  return game
}
async function checkDock(game){
  const key=code=>game.keyboard.press(code)
  const bar=game.locator('#visit-bar'),select=bar.locator('select')
  const visible=()=>bar.waitFor({state:'visible',timeout:5000})
  const hidden=()=>bar.waitFor({state:'hidden',timeout:5000})
  const button=c=>bar.locator('button.'+c)
  await visible()
  const size=await bar.boundingBox(),grip=await button('grip').boundingBox()
  const x=grip.x+grip.width/2,y=grip.y+grip.height/2
  await game.mouse.move(x,y)
  await game.mouse.down()
  await game.mouse.move(x+280,y-140,{steps:5})
  await game.mouse.up()
  const moved=await bar.boundingBox()
  assert.ok(Math.abs(moved.x-size.x-280)<2&&Math.abs(moved.y-size.y+140)<2,'Dock drag')
  await key('Tab')
  await hidden()
  await game.locator('#pick').waitFor({state:'visible'})
  await key('Escape')
  await visible()
  await button('fold').click()
  assert.ok(await select.isHidden())
  await button('fold').click()
  assert.ok(await select.isVisible())
  await button('hide').click()
  await hidden()
  await key('F8')
  await visible()
  await key('h')
  await hidden()
  await game.setViewportSize({width:360,height:480})
  await key('h')
  await visible()
  await game.waitForFunction(()=>{
    const box=id=>document.getElementById(id).getBoundingClientRect()
    const b=box('visit-bar'),a=box('atlas')
    return b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&(b.top>=a.bottom||b.left>=a.right)
  },null,{timeout:5000})
  await key('F8')
  await hidden()
  await key('F8')
  await visible()
  await game.setViewportSize({width:1240,height:738})
}
try{
  const page=await context.newPage()
  await page.goto(report.href)
  assert.ok((await page.locator('#version').innerText()).includes(digest))
  assert.equal(await page.locator('#facts b').count(),3)
  for(const k of ['support','clearance','surface','all']){
    await page.locator('button[data-kind='+k+']').click()
    assert.equal(await page.locator('#results section').count(),
      data.findings.filter(f=>k==='all'||f.kind===k).length)
  }
  await page.locator('button[data-kind=view]').click()
  const rows=page.locator('#results section')
  assert.equal(await rows.count(),checkpoints.length)
  await page.locator('input').fill(checkpoints[0].title)
  assert.equal(await rows.count(),1)
  await page.locator('input').fill('')
  for(const width of [320,390,700,1240]){
    await page.setViewportSize({width,height:738})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
  }
  const town=await launch(page,'#results section a')
  assert.equal(await town.evaluate(()=>typeof window.qa),'undefined')
  assert.equal(new URL(town.url()).hash,checkpoints[0].view)
  assert.ok(await town.locator('#flight-tools').isVisible())
  assert.ok(await town.locator('#visit-bar').count()===0)
  await town.keyboard.press('y')
  await town.waitForFunction(()=>window.lastCopy===location.href,null,{timeout:4000})
  await town.keyboard.press('v')
  await town.locator('#flight').waitFor({state:'hidden',timeout:4000})
  await town.setViewportSize({width:390,height:844})
  await town.locator('#atlas').tap()
  assert.ok(await town.locator('#fly-to').isHidden())
  const crest=town.locator('#crest .crest')
  await crest.tap()
  await crest.tap()
  assert.ok(await town.locator('#pick').isVisible())
  await crest.tap()
  await town.locator('#flight-tools').waitFor({state:'visible',timeout:4000})
  await town.locator('#return-flight').tap()
  assert.ok(await town.locator('#flight').isHidden())
  await town.close()
  const tour=await launch(page,'a[href="tour.html"]')
  await checkDock(tour)
  const sel=tour.locator('#visit-bar select')
  const num=data.findings.length+checkpoints.length
  assert.equal(await sel.locator('option').count(),num)
  await tour.keyboard.press('BracketLeft')
  assert.equal(await sel.inputValue(),'stop-'+num)
  await tour.keyboard.press('BracketRight')
  assert.equal(await sel.inputValue(),'stop-1')
  const visits=await tour.evaluate(n=>{
    qa.stop()
    const select=document.querySelector('#visit-bar select')
    const result=[]
    for(let i=0;i<n;i++){
      select.selectedIndex=i
      select.dispatchEvent(new Event('change'))
      const {sky,walk}=qa
      result.push([location.hash,walk.flying,sky.state.flow,walk.link(sky.state)])
    }
    return result
  },num)
  const points=[...data.findings,...checkpoints]
  for(const [i,f] of points.entries())assert.deepEqual(visits[i],['#stop-'+(i+1),true,false,f.view],f.title)
  assert.deepEqual(errors,[])
  console.log('Report filters, hidden entry, camera sharing and movable dock passed.',num,'views checked.')
}finally{
  await browser.close()
}
