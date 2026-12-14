import {open} from './session.mjs'
import {views} from './views.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'work/umbrella'
await mkdir(dir,{recursive:true})
const {page,browser,errors,network}=await open({width:1280,height:720})
const key=k=>page.keyboard.press(k)
const log=[]
const shot=async(name,time,view,weather,hour)=>{
  const info=await page.evaluate(async ({view,time,weather,hour})=>{
    await new Promise(r=>requestAnimationFrame(r))
    const q=window.qa,u=q.world.ctx.umbrella
    if(view)q.stand(...view)
    if(hour!=null)q.sky.hour(hour,true)
    if(weather!=null)q.sky.weather(weather,true)
    q.step(time);q.ui.frame(Math.max(.014,time));q.render()
    const state=q.state()
    const gl=q.renderer.getContext()
    const pixel=new Uint8Array(4)
    let total=0
    for(let i=0;i<4;i++){
      gl.readPixels(Math.round(gl.drawingBufferWidth*(i+1)/6),Math.round(gl.drawingBufferHeight*.476),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      total+=pixel[0]+pixel[1]+pixel[2]
    }
    if(total===0)throw Error('Empty WebGL frame')
    return [u.selected,u.amount,q.world.ctx.rack.visible,state.fit,q.ui.action,state.feet]
  },{view,time,weather,hour})
  await page.screenshot({path:dir+'/'+name+'.png'})
  log.push([name,...info])
  console.log(name,info)
  return info
}
try{
  const start=[9.52,13.44,1.60,1.78,0]
  const shelf=[-.052,1.585,-.052,.694,.489]
  const covered=[1.62,-1.733,3.689,1.39,-6.143,.006]
  await page.evaluate(()=>{qa.ui.show();qa.sky.state.flow=false})
  assert.equal((await shot('rack',.1,shelf))[4],'umbrella')
  await key('e')
  await key('h')
  assert.deepEqual((await shot('borrowed',.931,shelf)).slice(0,3),[true,1,false])
  await key('e')
  assert.deepEqual((await shot('returned',.736,shelf)).slice(0,3),[false,0,true])
  await key('e')
  await shot('corner',1,start)
  await shot('canopy',.48,[9.52,13.44,1.60,7.1,0])
  await shot('up',.867,[9.52,13.44,7.41,10.637,11.033])
  await shot('canal',1.23,views.canal)
  await shot('shrine',1.27,[61,-8.938,61,3.54,-27,.037])
  await shot('dry',1,[61,-8.938,61,6.38,-27,.037],0,13)
  await shot('day',1,[9.52,13.44,1.6,6.38,0],2,13)
  assert.deepEqual((await shot('autoFold',.864,covered,2,21)).slice(0,3),[true,0,false])
  assert.equal((await shot('train',1,[2.9,36.428,2.9,-5.626,32,-7.253]))[1],0)
  assert.equal((await shot('open',1,start))[1],1)
  await key('u')
  assert.deepEqual((await shot('away',1)).slice(0,3),[false,0,true])
  await key('h');await key('Tab')
  await page.locator('[data-tab="air"]').click()
  await page.locator('label:has(#umbrella)').click()
  await shot('controls',1)
  assert.equal(await page.isChecked('#umbrella'),true)
  await key('Escape')
  await page.setViewportSize({width:390,height:844})
  await shot('portrait',1,start)
  await shot('portraitUp',.78,[9.52,13.44,1.60,7.1,0])
  await page.setViewportSize({width:1366,height:768})
  await shot('approach',.3,[1.61,4.54,1.616,1.622,-.413])
  await page.keyboard.down('w')
  let amounts=[]
  for(let i=0;i<12;i++){
    const st=await shot('step'+i,.379)
    amounts.push(st[1])
    assert.equal(st[3],true)
  }
  await page.keyboard.up('w')
  assert.equal(amounts.at(-1),0)
  assert.ok(log.at(-1).at(-1)[2]<-.961)
  await page.keyboard.down('s')
  const st=await shot('return',4.512)
  await page.keyboard.up('s')
  assert.equal(st[1],1)
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  console.log('Rack, rain, doors, folding and both controls passed.')
}finally{
  await writeFile(dir+'/report.json',JSON.stringify({log,errors,network},null,2))
  await browser.close()
}

