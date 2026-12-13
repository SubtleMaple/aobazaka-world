import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
import {places} from '../src/player/places.js'
const url=new URL('../renders/guide.html',import.meta.url).href
const out='work/guidebook'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-gpu']})
const reports=[]
try{
 for(const [width,height] of [[1440,914],[390,844],[844,390],[768,960],[320,600]]){
  const errors=[],network=[]
  const mobile=width<900
  const page=await browser.newPage({offline:true,viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  const shot=id=>page.screenshot({path:out+'/'+width+'-'+id+'.jpg',quality:89})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
  await page.goto(url)
  await page.waitForLoadState('load')
  assert.equal(await page.locator('article').count(),24)
  const images=await page.evaluate(async()=>{
    const list=[...new Set(Array.from(document.images,o=>o.src))]
    for(const src of list){
      const image=new Image();image.src=src;await image.decode()
      if(!(image.naturalWidth>=1920))throw Error(src)
    }
    return list.length
  })
  assert.equal(images,58)
  await shot('top')
  const boundary=await page.evaluate(()=>({width:innerWidth,full:document.documentElement.scrollWidth,
    height:document.documentElement.scrollHeight,refs:document.querySelectorAll('button[data-ref]').length}))
  assert.ok(boundary.width>=boundary.full,JSON.stringify(boundary))
  await page.locator('.hero').click()
  await page.keyboard.press('ArrowRight')
  await page.locator('#large').evaluate(img=>img.decode())
  assert.match(await page.textContent('#caption'),/自动门/)
  await shot('photo')
  await page.keyboard.press('Escape')
  await page.locator('a[href="#maps"]').first().click()
  await shot('maps')
  await page.locator('figcaption button').last().click()
  await page.locator('#large').evaluate(img=>img.decode())
  const pinLoc=await page.evaluate(()=>{
    const pin=document.querySelector('.pin[href="#beacon"]')
    const img=document.querySelector('#large')
    const r=img.getBoundingClientRect()
    const s=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight)
    const x=r.x+r.width/2+img.naturalWidth*s*(parseFloat(pin.style.left)/100-.5)
    const y=r.y+r.height/2+img.naturalHeight*s*(parseFloat(pin.style.top)/100-.5)
    return {x,y}
  })
  if(mobile)await page.touchscreen.tap(pinLoc.x,pinLoc.y)
  else await page.mouse.click(pinLoc.x,pinLoc.y)
  await page.waitForFunction(()=>location.hash==='#beacon'&&!document.getElementById('viewer').open,null,{timeout:2500})
  await shot('coast')
  for(const [area,n] of [['sea',8],['town',16],['original',5],['',24]]){
    await page.locator('[data-area="'+area+'"]').click()
    assert.equal(await page.locator('.place:visible').count(),n)
  }
  await page.locator('[data-area="original"]').click()
  await page.locator('a[href="#maps"]').last().click()
  await page.locator('.pin[href="#coffee"]').click()
  await page.waitForFunction(()=>location.hash==='#coffee'&&!document.getElementById('coffee').hidden,null,{timeout:2500})
  await shot('pair')
  assert.equal(await page.locator('#from option').count(),25)
  assert.equal(await page.locator('#to option').count(),24)
  const distance=()=>page.textContent('#estimate')
  assert.match(await distance(),/93 米.*57 秒.*围炉 → 地下站台/)
  await page.selectOption('#to','beacon')
  assert.match(await distance(),/332 米.*3 分 24 秒.*经八幡隧道/)
  await page.locator('.ruler').evaluate(o=>o.scrollIntoView({block:'center'}))
  await shot('trip')
  await page.locator('#swap').click()
  assert.match(await distance(),/335 米.*展望回廊 → 围炉/)
  await page.selectOption('#to','beacon')
  assert.equal(await page.locator('#swap').isDisabled(),true)
  assert.match(await distance(),/同一地点.*0 米/)
  await page.selectOption('#from','start')
  assert.equal(await page.locator('#swap').isDisabled(),true)
  assert.match(await distance(),/308 米.*起始街角/)
  const tested=await page.evaluate(()=>{
    const a=document.getElementById('from'),b=document.getElementById('to')
    let n=0
    for(const p of a.options){
      a.value=p.value
      for(const q of b.options){
        b.value=q.value
        b.dispatchEvent(new Event('change'))
        const s=document.getElementById('estimate').textContent
        if(!s.includes(p.dataset.end)||!s.includes(q.dataset.end)||s.includes('八幡隧道')!==(p.dataset.zone!==q.dataset.zone)
           ||s.includes('NaN')||s.includes('同一地点')!==(p.value===q.value))throw Error([p.value,q.value,s].join(' '))
        n++
      }
    }
    return n
  })
  assert.equal(tested,600)
  const pins=await page.evaluate(()=>{
    const links=[...document.querySelectorAll('.pin')]
    return links.map(p=>{
      p.scrollIntoView({block:'center'})
      const r=p.getBoundingClientRect()
      const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      return el?.closest('.pin')?.hash||null
    })
  })
  assert.deepEqual(pins,places.map(p=>'#'+p.id))
  assert.deepEqual([...errors,...network],[])
  const data={width,height,images,boundary,mapLinks:pins.length,distanceCombinations:tested,errors,network}
  reports.push(data)
  console.log(data)
  await page.close()
 }
 await writeFile(out+'/report.json',JSON.stringify(reports,null,2))
}finally{await browser.close()}

