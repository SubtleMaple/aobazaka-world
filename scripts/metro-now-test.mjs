import {open} from './session.mjs'
import {COAST} from '../src/world/plan.js'
import assert from 'node:assert/strict'

const {page,browser,errors}=await open({width:390,height:844,touch:true})
try{
  const button=page.locator('#next-train')
  await page.evaluate(()=>{qa.ui.show();qa.ui.frame(.01)})
  assert.ok(await button.isHidden())
  for(const side of [0,1]){
    const x=side*COAST+2.9
    await page.evaluate(({x,side})=>{
      qa.world.ctx.train.t=58*side+32
      qa.stand(x,34.06,x,-5.37,36.599,-7.26)
      qa.raw(.02);qa.ui.frame(.02)
    },{x,side})
    assert.ok(await button.isVisible())
    if(side)await page.keyboard.press('t')
    else await button.tap()
    const result=await page.evaluate(()=>{
      const {ctx,nav}=qa.world,t=ctx.train,p=qa.walk.feet
      qa.raw(.02);qa.ui.frame(.02)
      const state=[t.station,t.opening,t.stops[t.side].opening,p.x,t.velocity,t.canSummon()]
      for(let i=0;i<40;i++){nav.move(p,0,.05);qa.raw(.03)}
      qa.ui.frame(.03)
      return [...state,ctx.actions.find(a=>a.id==='ride').enabled,t.canSummon()]
    })
    assert.deepEqual(result,[side,1,1,x,0,false,true,false])
    assert.ok(await button.isHidden())
    console.log('Immediate boarding passed',side)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
