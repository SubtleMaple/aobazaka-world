import {open} from './session.mjs'
import {places} from '../src/player/places.js'
import {readView} from '../src/player/flight.js'
import assert from 'node:assert/strict'
const {browser,page,errors,network}=await open({width:1072,height:642,touch:true})
try{
  const refs=places.flatMap(p=>p.points.map((_,i)=>[p.id,i]))
  const result=await page.evaluate(refs=>{
    const q=window.qa,{walk,ui,world,sky}=q
    const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
    const tap=code=>{key(code,true);key(code,false)}
    const tick=(n=1,dt=.05)=>{for(let i=0;i<n;i++){q.raw(dt);ui.frame(dt)}}
    const press=(code,n,dt)=>{key(code,true);tick(n,dt);key(code,false)}
    const get=id=>document.getElementById(id)
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+walk.eye.toArray().join(',')+', foot '+walk.feet.toArray().join(','))}
    const close=(a,b)=>Math.abs(a-b)<1e-4
    function pose(x,y,z,yaw=0,pitch=0){
      walk.fly({x,y:y+1.585,z,yaw,pitch})
      tick(1,0)
    }
    q.audio.mute(true)
    q.sky.state.flow=false
    ui.show()
    const home=walk.feet.toArray()
    let stamps=ui.visited.size
    const start=walk.eye.clone()
    tap('KeyV')
    check(walk.flying&&get('flight-label').textContent==='落地','takeoff')
    press('KeyE',10)
    check(close(walk.eye.y,start.y+3),'ascent')
    const from=walk.eye.clone()
    press('KeyW',8)
    check(close(walk.eye.distanceTo(from),2.4),'fly continuous')
    const stop=walk.eye.clone()
    tick(5)
    check(walk.eye.equals(stop),'hover without drift')
    key('KeyQ',true);dispatchEvent(new Event('blur'));tick(3);key('KeyQ',false)
    check(walk.eye.equals(stop),'clear lost key')
    tap('KeyC')
    check(!get('readout').hidden&&get('axis').textContent.includes(walk.eye.x.toFixed(2)),'readout')
    tap('KeyH')
    check(get('hud').offsetWidth===0,'hide controls')
    tap('KeyH')
    tap('KeyB')
    check(!walk.flying&&walk.eye.equals(start),'return')
    get('flight').click()
    press('KeyE',8)
    tap('KeyV')
    check(!walk.flying&&walk.feet.toArray().every((v,i)=>close(home[i],v)),'land under visitor')
    pose(10,22,9)
    const wheel=y=>get('world').dispatchEvent(new WheelEvent('wheel',{deltaY:y,bubbles:true,cancelable:true}))
    wheel(-90);check(walk.flight.speed===12,'wheel up')
    wheel(90);check(walk.flight.speed===6,'wheel down')
    tap('Equal');tap('Minus')
    check(walk.flight.speed===6,'keyboard speed')
    key('ShiftLeft',true);press('KeyW',4);key('ShiftLeft',false)
    check(close(walk.eye.z,4.2),'boost')
    key('Space',true);press('KeyD',5);key('Space',false)
    check(close(walk.eye.x,10.18),'precise movement')
    pose(12,20,10,1.9,Math.PI/2)
    press('KeyW',3)
    check(close(walk.eye.y,22.485)&&close(walk.eye.z,10),'fly towards the sky')
    pose(12,63.98-1.585,10)
    press('KeyE',4);check(close(walk.eye.y,64),'ceiling of the world')
    pose(0,12,-3)
    key('ShiftLeft',true);press('KeyQ',6,.11);key('ShiftLeft',false)
    check(walk.observer.y>3.8&&walk.observer.y<4.25,'roof collision')
    const roof=walk.eye.clone()
    tap('KeyV')
    check(walk.flying&&walk.eye.equals(roof),'no landing through a roof')
    pose(-2,.31,2)
    key('ShiftLeft',true);press('KeyW',3,.11);key('ShiftLeft',false)
    check(walk.eye.z>.12,'no glass tunnelling')
    pose(1.6,.16,2.42)
    press('KeyW',19)
    check(world.ctx.opening>.8&&walk.eye.z<-.4,'automatic doors see a flying visitor')
    const store=walk.eye.clone()
    press('KeyE',14)
    check(walk.eye.y>store.y&&walk.eye.y<3.86,'shop ceiling')
    pose(39.27,-2.44,2.9,Math.PI)
    press('KeyW',43)
    check(walk.eye.z>15.69&&close(walk.observer.y,-2.44),'passage under the bridge')
    pose(39.27,-2.44,10.74)
    press('KeyE',10)
    check(walk.observer.y< -1.15&&walk.observer.y> -1.55,'underside of bridge')
    tap('KeyL')
    check(!walk.flying&&close(walk.feet.y,-2.44),'land on quay below road')
    pose(39.27,9,10.74)
    tap('KeyV')
    check(!walk.flying&&close(walk.feet.y,.66),'land on bridge above quay')
    // Structural shader materials participate in the same collision pass.
    pose(-16.53,.95,-24.685,Math.PI/2)
    press('KeyW',5)
    check(walk.eye.x> -17.05&&walk.eye.x< -16.81,'greenhouse glazing')
    pose(-23.765,5.13,-24.68)
    press('KeyQ',11)
    check(walk.observer.y>3.13,'greenhouse roof')
    for(const z of [-6,-9,-12,-15]){
      pose(190,.5,z)
      press('KeyQ',15)
      check(walk.observer.y> -2.78,'above sand')
      tap('KeyV')
      check(!walk.flying&&walk.feet.y< -1.9,'beach landing')
    }
    pose(190,6,-32)
    press('KeyQ',36)
    check(close(walk.observer.y,-2.98),'sea level')
    tap('KeyV');check(walk.flying,'no landing on water')
    pose(3.211,-7.26,32.51)
    press('KeyE',22)
    check(walk.eye.y< -2.32,'station ceiling')
    tap('KeyV')
    check(!walk.flying&&close(walk.feet.y,-7.26),'station floor')
    // Station floors remain available to route planning even when the
    // train is gone. Return to a platform, never to a virtual car floor.
    world.ctx.train.t=6
    q.stand(2.9,34.31,2.9,-5.675,38,-7.26)
    tick(5)
    press('KeyW',26)
    check(walk.feet.z>35.7,'board stopped train')
    walk.look(Math.PI,0)
    tap('KeyV');press('KeyW',9)
    check(walk.observer.z<34.55,'fly back through open doors')
    world.ctx.train.t=66
    tick(1)
    check(world.ctx.train.x>210,'other station')
    tap('KeyB')
    check(!walk.flying&&walk.feet.z<34.55&&close(walk.feet.y,-7.26),'return on platform')
    pose(2.9,-7.26,34.31,Math.PI)
    press('KeyW',7)
    check(walk.eye.z<34.8,'empty track barrier')
    tap('KeyB')
    let stairs=0
    for(const [x0,z0,sx,sz] of [[4.72,16.2,0,1],[27.9,22.25,-1,0],[218,10.225,0,1]]){
      for(let j=0;j<54;j++){
        const d=(j>=27?4.29:0)+(j%27+.5)*.31/3
        const x=x0+sx*d,z=z0+sz*d,h=world.nav.level(x,z,-(j>=27?1.565:0)-(j%27+.5)*1.565/27)
        check(world.nav.canFit(x,z,h),'invalid stair')
        pose(x,h+.6,z)
        check(walk.flight.canDescend(h),'step clearance '+j)
        if(j%9===2)check(walk.exitFlight(true),'step landing '+j)
        stairs++
      }
    }
    const otherStairs=[
      [42,t=>[-24.59+2.47*t,.345+2.93*t,-29.228]],
      [45,t=>[24.576,.589+2.726*t,-48.203+3.642*t]],
      [192,t=>[246+2.44*Math.sin(4*Math.PI*t),.092+10.56*t,-41.6+2.44*Math.cos(4*Math.PI*t)]]
    ]
    let other=0
    for(const [n,position] of otherStairs)for(let i=0;i<n;i++){
      const [x,y,z]=position((i+.5)/n),nav=world.nav,h=nav.level(x,z,y)
      if(!Number.isFinite(h)||Math.abs(h-y)>.06||!nav.canFit(x,z,h))continue
      pose(x,h+.36,z)
      check(walk.flight.canDescend(h),'wood or spiral stair clearance '+i)
      other++
    }
    check(other>=275,'insufficient stair coverage')
    stairs+=other
    tap('KeyR');tap('Tab')
    get('lead').click()
    stamps=ui.visited.size
    check(q.travel.state.goal,'navigation on')
    tap('KeyV')
    check(walk.flying&&!q.travel.state.goal,'flight cancels tour')
    tap('Tab')
    check(ui.view==='map'&&get('tours').hidden,'map during flight')
    const frozen=walk.eye.clone()
    press('KeyQ',3);tap('KeyV')
    check(walk.flying&&walk.eye.equals(frozen),'controls stay paused over map')
    get('pick').value='metro';get('pick').dispatchEvent(new Event('change'))
    get('fly-to').click()
    check(walk.flying&&!ui.view&&close(walk.eye.y,-5.675),'inspection jump')
    tick(18)
    check(ui.visited.size===stamps&&!ui.action,'no stamp or prompt in flight')
    const link=walk.link(sky.state)
    const begin=performance.now()
    for(const [id,index] of refs){
      const [, [x,z,h]]=q.lookup(id).points[index]
      pose(x,h,z)
      check(walk.exitFlight(true),'cannot land at '+id+' point '+index)
      check(Math.abs(walk.feet.y-h)<.071,'wrong floor at '+id+' point '+index)
    }
    const time=Math.round(performance.now()-begin)
    tap('KeyR');tick(1)
    return {home,link,time,stairs,store:store.toArray(),roof:roof.y}
  },refs)
  assert.ok(readView(result.link))
  console.log('Flight inputs, collisions and',refs.length,'landings passed.',result)
  // Exercise actual pointer capture and cancellation with emulated touch.
  const tick=()=>page.evaluate(()=>{qa.raw(.1);qa.ui.frame(.1);return qa.walk.eye.toArray()})
  const cdp=await page.context().newCDPSession(page)
  const touch=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await page.setViewportSize({width:390,height:812})
  await page.locator('#flight').tap()
  const at=await tick()
  const b=await page.locator('#ascend').boundingBox()
  await touch('touchStart',[{id:1,x:b.x+b.width/2,y:b.y+b.height/2}])
  const high=await tick()
  assert.ok(high[1]>at[1]+.5)
  await touch('touchCancel')
  assert.deepEqual(await tick(),high)
  await touch('touchStart',[{id:1,x:82,y:430},{id:2,x:279,y:428}])
  await touch('touchMove',[{id:1,x:82,y:354},{id:2,x:331,y:418}])
  const moved=await tick()
  await touch('touchEnd')
  assert.ok(Math.hypot(moved[0]-high[0],moved[2]-high[2])>.45)
  assert.deepEqual(await tick(),moved)
  for(const [width,height] of [[320,641],[375,812],[390,844],[568,320],[760,359],[1072,642]]){
    await page.setViewportSize({width,height})
    const ok=await page.evaluate(()=>{
      const rect=id=>document.getElementById(id).getBoundingClientRect()
      return rect('atlas').right<=rect('flight').left&&rect('flight').right+2<rect('flight-tools').left&&
        rect('flight-tools').right<=innerWidth&&rect('descend').bottom<innerHeight&&document.documentElement.scrollWidth<=innerWidth
    })
    assert.ok(ok,'control overlap at '+width)
  }
  await page.keyboard.press('r')
  await page.evaluate(hash=>{location.hash=hash},result.link)
  await page.waitForFunction(()=>qa.walk.flying&&qa.walk.eye.y< -5)
  await tick()
  const got=await page.evaluate(()=>[qa.sky.state.flow,qa.walk.link(qa.sky.state)])
  assert.deepEqual(got,[false,result.link])
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  console.log('Touch, compact layout and view link passed.')
}finally{await browser.close()}
