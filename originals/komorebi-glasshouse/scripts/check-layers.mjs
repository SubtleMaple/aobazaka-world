import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const output=new URL('../work/qa/',import.meta.url)
await mkdir(output,{recursive:true})
const errors=[]
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
async function open(phone=false){
  const page=await browser.newPage({offline:true,serviceWorkers:'block',
    viewport:phone?{width:390,height:844}:{width:1280,height:860},
    isMobile:phone,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.goto(new URL('../dist/index.html',import.meta.url).href)
  await page.waitForSelector('canvas[data-ready="true"]',{timeout:40000})
  return page
}
const state=(p,name)=>p.waitForSelector('#viewer[data-state="'+name+'"]',{state:'attached',timeout:14000})
const progress=p=>p.locator('canvas').getAttribute('data-pose').then(Number)
const at=(p,value)=>p.waitForSelector('canvas[data-pose="'+value+'"]',{timeout:8000})
const entered=(p,n)=>p.waitForFunction(t=>Number(document.querySelector('canvas').dataset.pose)>=t,n,{timeout:11000})
async function shot(page,name){
  await page.waitForTimeout(320)
  return page.screenshot({path:fileURLToPath(new URL(name+'.png',output))})
}
async function compare(page,a,b){
  return page.evaluate(async pair=>{
    const pixels=await Promise.all(pair.map(async data=>{
      const image=new Image()
      image.src='data:image/png;base64,'+data
      await image.decode()
      const cv=document.createElement('canvas')
      cv.width=144;cv.height=96
      const ctx=cv.getContext('2d')
      ctx.drawImage(image,0,0,144,96)
      return ctx.getImageData(0,0,144,96).data
    }))
    return pixels[0].filter((x,i)=>Math.abs(x-pixels[1][i])>12).length/(144*96*3)
  },[a.toString('base64'),b.toString('base64')])
}
try{
  const p=await open()
  assert.equal(await p.locator('#deck').isVisible(),false)
  const start=await shot(p,'assembled')
  await p.click('#toggle')
  await state(p,'opening')
  await entered(p,210)
  await p.click('#playback')
  await state(p,'paused')
  const stop=await progress(p)
  assert.ok(stop>150&&stop<950,'未在中途暂停')
  await p.waitForTimeout(520)
  assert.equal(await progress(p),stop,'暂停后模型仍在移动')
  const slider=await p.locator('#spread').boundingBox()
  const x=slider.x+slider.width/2,y=slider.y+slider.height/2
  await p.mouse.move(x-42,y)
  await p.mouse.down()
  await p.mouse.move(x,y,{steps:4})
  await p.mouse.up()
  await p.waitForTimeout(380)
  assert.ok(Math.abs(await progress(p)-500)<12,'拖动未到达半程')
  await shot(p,'halfway')
  await p.keyboard.press('Space')
  await state(p,'opening')
  await entered(p,600)
  await p.click('#toggle')
  await state(p,'closing')
  const from=await progress(p)
  await p.waitForTimeout(610)
  assert.ok(await progress(p)<from,'反向操作未收合')
  await p.keyboard.press('e')
  await state(p,'expanded')
  await at(p,1000)
  const exploded=await shot(p,'exploded')
  assert.ok(await compare(p,start,exploded)>.15)
  let last=exploded
  for(const id of ['base','upper','nursery','']){
    await p.click('[data-part="'+id+'"]')
    await state(p,id||'expanded')
    const pic=await shot(p,'layer-'+(id||'overview'))
    assert.ok(await compare(p,last,pic)>.07,'单独查看没有切换 '+id)
    last=pic
  }
  assert.ok(await compare(p,exploded,last)<.01,'从单层返回后视角偏移')
  await p.keyboard.press('h')
  assert.equal(await p.isVisible('#toggle'),false)
  await p.keyboard.press('h')
  await p.click('#playback')
  await state(p,'opening')
  await entered(p,200)
  assert.ok(await progress(p)<850,'重播未从头开始')
  await state(p,'expanded')
  await p.keyboard.press('Escape')
  await state(p,'closed')
  await at(p,0)
  await p.mouse.move(610,524)
  const end=await shot(p,'closed')
  assert.ok(await compare(p,start,end)<.01,'收合后组装图未精确还原')
  await p.close()
  const mobile=await open(true)
  await mobile.tap('#toggle')
  await state(mobile,'expanded')
  await at(mobile,1000)
  await shot(mobile,'phone-explosion')
  await mobile.tap('[data-part=upper]')
  await state(mobile,'upper')
  await shot(mobile,'phone-upper')
  await mobile.tap('[data-part=""]')
  await mobile.tap('#toggle')
  await state(mobile,'closed')
  await at(mobile,0)
  assert.deepEqual(errors,[])
  console.log('离线分层测试通过。播放、暂停、拖动、反向、重播、逐层查看、恢复、触屏和减少动态效果均已核对。')
}finally{
  await browser.close()
  if(errors.length)console.error(errors)
}

