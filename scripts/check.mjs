import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {open} from './session.mjs'

const dir='work/qa'
await mkdir(dir,{recursive:true})
const result={desktop:{},mobile:{}}
async function shot(page,id,old){
  const png=await page.screenshot({path:dir+'/'+id+'.png'})
  const data=await page.evaluate(async src=>{
    const img=new Image()
    img.src='data:image/png;base64,'+src
    await img.decode()
    const c=document.createElement('canvas')
    c.width=128;c.height=72
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0,c.width,c.height)
    return Array.from(ctx.getImageData(0,0,c.width,c.height).data)
  },png.toString('base64'))
  let changed=0,varied=0
  for(let i=0;i<data.length;i+=4){
    const delta=(prior,j)=>Math.abs(data[i]-prior[j])+Math.abs(data[i+1]-prior[j+1])+Math.abs(data[i+2]-prior[j+2])
    if(delta(data,0)>18)varied++
    if(old&&delta(old,i)>35)changed++
  }
  assert.ok(varied>390,'Blank scene '+id)
  if(old)assert.ok(changed>360,'No view change '+id)
  console.log(id,'non-flat',varied,'changed',changed)
  return data
}
async function desktop(){
  const {browser,page,errors,network,load}=await open({width:1280,height:720,normal:true})
  const key=k=>page.keyboard.press(k)
  const hit=id=>page.locator(id).click()
  const visible=id=>page.locator(id).waitFor({state:'visible',timeout:6000})
  try{
    await page.waitForFunction(()=>!document.getElementById('loading'))
    assert.equal(await page.evaluate(()=>typeof window.qa),'undefined')
    await visible('#atlas')
    const start=await shot(page,'first')
    // The public UI must stay unobtrusive until the hidden gesture.
    const hidden=id=>page.locator(id).isHidden()
    assert.ok(await hidden('#flight'))
    await key('v')
    assert.ok(await hidden('#flight'))
    await key('v');await visible('#flight-tools')
    await key('v')
    assert.ok(await hidden('#flight'))
    await key('Tab');await visible('#pick')
    assert.ok(await hidden('#fly-to'))
    await page.locator('#crest .crest').click({clickCount:3})
    await visible('#flight-tools')
    await key('b')
    assert.ok(await hidden('#flight'))
    await page.mouse.move(607,366);await page.mouse.down()
    await page.mouse.move(881,414,{steps:7});await page.mouse.up()
    await page.waitForTimeout(276)
    const turned=await shot(page,'mouse',start)
    await key('r')
    await page.waitForTimeout(311)
    await shot(page,'home',turned)
    await page.mouse.click(596,357)
    await page.waitForTimeout(240)
    const lock=await page.evaluate(()=>document.pointerLockElement?.id||'')
    if(lock){
      assert.equal(lock,'world')
      await page.mouse.move(786,376,{steps:5});await page.waitForTimeout(243)
      await shot(page,'locked',start)
      await page.evaluate(()=>document.exitPointerLock())
      await page.waitForFunction(()=>!document.pointerLockElement)
    }
    await key('r')
    await page.keyboard.down('w');await page.waitForTimeout(889);await page.keyboard.up('w')
    await page.waitForTimeout(170)
    await shot(page,'walk',start)
    await key('Home')
    await key('Tab');await visible('#pick')
    assert.equal(await page.locator('#pick option').count(),24)
    await page.selectOption('#pick','tram')
    await visible('[data-point="2"]')
    assert.match(await page.innerText('#length'),/米/)
    await hit('#lead');await visible('#bearing')
    await key('p');await page.waitForFunction(()=>document.getElementById('run-desc').textContent.includes('暂停'))
    await key('p');await page.waitForTimeout(272);await key('x')
    await page.locator('#bearing').waitFor({state:'hidden',timeout:3000})
    await key('Tab');await hit('[data-tab="stamp"]')
    assert.equal(await page.locator('[data-seal]').count(),24)
    await hit('[data-tab="air"]')
    await hit('[data-time="1"]');await hit('[data-weather="0"]')
    await key('Escape');await page.waitForTimeout(3362)
    await shot(page,'sun',start)
    await key('m');await key('Tab');await hit('[data-tab="air"]')
    assert.ok(!(await page.isChecked('#ambient')))
    await key('m')
    assert.ok(await page.isChecked('#ambient'))
    await key('Escape')
    await key('f');await visible('#download[href]')
    const [download]=await Promise.all([page.waitForEvent('download'),hit('#download')])
    await download.saveAs(dir+'/postcard.png')
    await key('Escape')
    await key('h')
    assert.ok(!await page.locator('#ui').evaluate(el=>el.classList.contains('on')))
    await key('h')
    assert.deepEqual(errors,[]);assert.deepEqual(network,[])
    Object.assign(result.desktop,{load,errors,network,pointerLock:lock==='world',postcard:download.suggestedFilename()})
    console.log('Offline desktop controls',result.desktop)
  }finally{await browser.close()}
}

async function mobile(){
  const {browser,page,errors,network,load}=await open({width:390,height:844,touch:true})
  const tick=t=>page.evaluate(t=>{qa.step(t);qa.render();qa.ui.frame(t);return qa.state()},t)
  const press=k=>page.keyboard.press(k)
  try{
    await page.evaluate(()=>{qa.ui.show();qa.sky.state.flow=false})
    const initial=await tick(.1),px=await shot(page,'phone')
    const cdp=await page.context().newCDPSession(page)
    const touch=(type,n=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
      {id:1,x:84+3*n,y:688-14*n},{id:2,x:275+13*n,y:394-7*n}
    ]})
    await touch('touchStart')
    for(let j=1;j<=6;j++){await touch('touchMove',j);await tick(.057)}
    const moved=await tick(.56)
    assert.ok(await page.locator('#thumb').isVisible())
    await touch('touchEnd')
    await tick(.2)
    assert.ok(!(await page.locator('#thumb').isVisible()))
    await shot(page,'dual-touch',px)
    const dist=(a,b)=>Math.hypot(a.feet[0]-b.feet[0],a.feet[2]-b.feet[2])
    assert.ok(dist(initial,moved)>1.5)
    assert.ok(Math.abs(initial.angles[1]-moved.angles[1])>.254)
    assert.ok(Math.abs(initial.angles[0]-moved.angles[0])>.105)
    assert.equal(moved.angles[2],0)
    assert.equal(await page.evaluate(()=>visualViewport.scale),1)
    const restored=await tick(.5)
    assert.ok(dist(moved,restored)<.025)
    await press('r')
    const home=await tick(0)
    await shot(page,'touch-reset')
    assert.ok(dist(initial,home)<1e-4)
    assert.ok(home.fit)
    const speeds=[]
    for(const mode of ['Space','','Shift']){
      await press('r')
      if(mode)await page.keyboard.down(mode)
      await page.keyboard.down('w')
      speeds.push(dist(initial,await tick(.91)))
      await page.keyboard.up('w')
      if(mode)await page.keyboard.up(mode)
    }
    assert.ok(speeds[0]<.6&&speeds[1]>1.28&&speeds[2]>2.63)
    await press('r')
    await page.keyboard.down('ArrowLeft');await page.keyboard.down('i')
    const angled=await tick(.56)
    await page.keyboard.up('ArrowLeft');await page.keyboard.up('i')
    assert.ok(angled.angles[1]-initial.angles[1]>.68&&angled.angles[0]-initial.angles[0]>.442)
    await page.locator('#atlas').tap()
    assert.equal(await page.evaluate(()=>qa.ui.view),'map')
    await page.selectOption('#pick','hill')
    assert.match(await page.innerText('#length'),/米/)
    await shot(page,'phone-map')
    await page.setViewportSize({width:844,height:390});await tick(0)
    await shot(page,'landscape')
    await page.locator('#lead').tap()
    await tick(1.3)
    assert.ok(await page.evaluate(()=>qa.travel.state.auto))
    await page.keyboard.down('a');await tick(.1);await page.keyboard.up('a')
    assert.ok(!(await page.evaluate(()=>qa.travel.state.auto)))
    await press('x');await press('r')
    await press('g');await press('n')
    const change=await tick(5)
    assert.equal(change.climate.weather,0)
    assert.ok(change.climate.day>.7&&change.climate.rain<.01)
    assert.deepEqual(errors,[]);assert.deepEqual(network,[])
    Object.assign(result.mobile,{load,network,errors,speeds,dualTouch:dist(initial,moved),angles:moved.angles})
    console.log('Emulated dual touch and keyboard',result.mobile)
  }finally{await browser.close()}
}
await desktop()
await mobile()
await writeFile(dir+'/check.json',JSON.stringify(result,null,2))
console.log('Passed both offline views. See work/qa for frame captures.')

