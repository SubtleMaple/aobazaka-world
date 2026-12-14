import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {open} from './session.mjs'

const {page,browser,errors,network}=await open({width:390,height:844,touch:true,normal:true})
const tap=selector=>page.locator(selector).tap({timeout:15000})
async function clearOf(...selectors){
  for(const selector of selectors){
    const reachable=await page.locator(selector).evaluate(el=>{
      const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
      const min=el.id==='shutter'?44:30 // compact flight controls are 31px wide
      return left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight&&width>=min&&height>=min&&
        el.contains(document.elementFromPoint(left+width/2,top+height/2))
    })
    assert.ok(reachable,selector+' obstructed at '+page.viewportSize().width)
  }
}
try{
  // Check the public HUD without QA shortcuts. Never invoke the OS share sheet.
  await page.evaluate(()=>{
    Object.defineProperties(navigator,{
      canShare:{configurable:true,value:({files})=>files[0] instanceof File&&files[0].type==='image/png'},
      share:{value:async({files})=>{
        window.shared=[files[0].name,files[0].size,navigator.userActivation.isActive]
        throw new DOMException('Blocked','NotAllowedError')
      }}
    })
  })
  for(const [width,height] of [[390,844],[844,390],[320,568]]){
    await page.setViewportSize({width,height})
    await clearOf('#atlas','#shutter')
    await tap('#shutter')
    await page.waitForSelector('#download[href]',{timeout:15000})
    await page.locator('#picture').evaluate(img=>img.decode())
    await page.waitForFunction(()=>!document.querySelector('#photo').getAnimations().length)
    await clearOf('#photo [data-close]','#download')
    const [download]=await Promise.all([page.waitForEvent('download'),tap('#download')])
    const bytes=await readFile(await download.path())
    assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a')
    assert.equal(bytes.readUInt32BE(16)>bytes.readUInt32BE(20),width>height)
    assert.ok(bytes.length>50000)
    if(width===390){
      await tap('#share-photo')
      assert.deepEqual(await page.evaluate(()=>window.shared),[download.suggestedFilename(),bytes.length,true])
      assert.match(await page.innerText('#photo-status'),/长按/)
      await page.evaluate(()=>Object.defineProperty(navigator,'canShare',{value:undefined}))
      await clearOf('#download')
    }else assert.ok(await page.isHidden('#share-photo'))
    await tap('#photo [data-close]')
    console.log(width,height,download.suggestedFilename(),bytes.length)
  }
  await tap('#atlas')
  await page.selectOption('#pick','beacon')
  await tap('#lead')
  await page.waitForSelector('#bearing')
  await clearOf('#atlas','#shutter','#auto','#end')
  await tap('#end')
  await tap('#atlas')
  await page.locator('#crest').click({clickCount:3})
  await page.waitForSelector('#inspect')
  await clearOf('#atlas','#shutter','#flight','#inspect','#return-flight')
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
}finally{await browser.close()}
