// Replay keyboard events through the actual walker, separate from the built-in
// tour. Read route points as a map only. Never set the position or the view.
// No guide, no stand(), no home(), no nav.move(). Includes the user-facing E.
import {open} from './session.mjs'
import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
const dir=process.env.OUT||'work/keyboard'
await mkdir(dir,{recursive:true})
const {page,browser,network,errors}=await open({width:960,height:540})
try{
 const result=await page.evaluate(hz=>{
   const q=window.qa,{world,ui,walk}=q,{nav}=world,{train}=world.ctx,p=walk.feet
   q.audio.mute(true)
   ui.show()
   const keys=new Set(),dt=1/hz,leg=[],pushed={},bad=[],views=[]
   const pos=()=>[p.x,p.z,p.y]
   let elapsed=0,feet=0,rail=0,frames=0,max=0,waiting=0,rideStarted=0,turn=0,stop=''
   const event=(code,on)=>{
     if(keys.has(code)===on)return
     if(on){keys.add(code);pushed[code]=(pushed[code]||0)+1}
     else keys.delete(code)
     dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
   }
   const tap=code=>{event(code,true);event(code,false)}
   const check=(ok,why)=>{
     if(!ok)throw Error(why+' during '+stop+' '+JSON.stringify({position:pos(),held:[...keys],elapsed,action:ui.action}))
   }
   function step(d=dt){
     const x=p.x,z=p.z,y=p.y,riding=!!nav.ride
     q.raw(d);ui.frame(d)
     frames++
     const meters=Math.hypot(p.x-x,p.z-z)
     elapsed+=d
     if(riding||nav.ride)rail+=meters
     else feet+=meters
     max=Math.max(max,Math.abs(y-p.y))
     check(Math.abs(p.y-y)<.28,'step height')
     check(meters/d<(riding||nav.ride?12.251:3.42),'speed')
     check(!q.travel.state.goal&&!q.travel.state.auto,'autopilot')
     check(nav.canFit(p.x,p.z,p.y,.179),'obstruction')
     check(Math.abs(q.camera.position.x-p.x)+Math.abs(q.camera.position.z-p.z)<.005,'lost camera')
     check(elapsed<2300,'time limit')
   }
   function hold(seconds){
     for(let t=0;t<seconds-.0000001;t+=dt)step(Math.min(dt,seconds-t))
   }
   function pulse(key,seconds){
     if(seconds<.00001)return
     event(key,true);hold(seconds);event(key,false)
   }
   function aim(x,z){
     const u=Math.atan2(p.x-x,p.z-z)-walk.yaw
     const angle=Math.atan2(Math.sin(u),Math.cos(u))
     turn+=Math.abs(angle)
     pulse(angle>0?'ArrowLeft':'ArrowRight',Math.abs(angle)/1.56)
   }
   function move([x,z,y],slow=false){
     const dist=()=>Math.hypot(p.x-x,p.z-z)
     if(dist()<=.009)return
     aim(x,z)
     const duration=dist()*4+4,start=elapsed
     const speed=slow?.62:dist()>6?3.38:1.63
     const key=slow?'Space':speed>2?'ShiftLeft':null
     if(key)event(key,true)
     const go=slow?'ArrowUp':'KeyW'
     let stalls=0
     while(dist()>.008){
       const before=dist(),bearing=Math.atan2(p.x-x,p.z-z)-walk.yaw
       if(Math.abs(Math.atan2(Math.sin(bearing),Math.cos(bearing)))>.021){
         event(go,false);aim(x,z)
       }
       event(go,true)
       step(Math.min(dt,before/Math.max(speed,walk.pace)))
       stalls=dist()>=before-.0001?stalls+1:0
       check(stalls<2.2*hz&&elapsed-start<duration,'blocked reaching '+[x,z,y])
     }
     event(go,false);if(key)event(key,false)
     if(y!=null)check(Math.abs(y-p.y)<.079,'wrong floor reaching '+[x,z,y])
   }
   function note(label,snap=false){
     leg.push({label,position:pos().map(n=>+n.toFixed(3)),elapsed:+elapsed.toFixed(2),meters:+(feet+rail).toFixed(2),stamps:ui.visited.size})
     if(snap){
       q.render()
       views.push([label,q.renderer.domElement.toDataURL('image/jpeg',.88).split(',')[1]])
     }
   }
   function visit(name,i=0,snap=false){
     stop=name+i
     const [,goal,face]=q.lookup(name).points[i]
     const route=q.route(pos(),goal)
     check(!!route,'missing route')
     for(const pt of route.path.slice(1))move(pt)
     aim(face[0],face[2]);hold(.67)
     check(ui.visited.has(name),'missing stamp')
     note(stop,snap)
   }
   try{
     stop='street'
     note('street',true)
     // The original Seven control reference walks straight from spawn to the
     // glass doors holding only W. Check the new crossing and moving doors.
     event('KeyW',true)
     while(p.z>-.79&&elapsed<16)step()
     event('KeyW',false)
     check(p.z<-.77&&p.x>0&&p.x<3,'straight walk to Seven')
     hold(.7);note('entrance',true)
     visit('hill',1)
     visit('hill',0,true)
     visit('seven',0,true)
     visit('metro',1,true)
     visit('metro',0,true)
     stop='boarding'
     move([2.9,34.02,-7.26])
     aim(2.9,36.41)
     const t=elapsed
     while(!(train.t>=2.59&&train.t<=19.5&&train.opening>.995)){
       step();check(elapsed-t<120,'no service')
     }
     waiting=elapsed-t
     move([2.9,36.41,-7.253],true);hold(.43)
     check(ui.action==='ride','E action missing')
     note('aboard',true)
     tap('KeyE')
     check(nav.ride,'E did not dispatch train')
     rideStarted=elapsed
     pulse('ArrowLeft',.855);pulse('KeyI',.092)
     while(nav.ride){step();check(elapsed-rideStarted<36,'shuttle time')}
     check(Math.abs(rail-218)<.015,'rail distance')
     pulse('KeyK',.092)
     move([220.9,32.513,-7.26])
     visit('coast',1,true)
     visit('coast')
     visit('beach',0,true)
     visit('ichiba');visit('port');visit('beacon',0,true)
     visit('coffee');visit('tram');visit('lookout');visit('lookout',1,true)
     visit('bus');visit('tea');visit('shrine',0,true);visit('river')
     visit('park');visit('records');visit('post');visit('laundry')
     visit('ramen');visit('market');visit('sento');visit('glass',0,true);visit('glass',1)
     visit('yamada',0,true);visit('yamada',2)
     stop='return'
     const r=q.route(pos(),[9.52,13.44,0])
     check(!!r,'no route back')
     for(const point of r.path.slice(1))move(point)
     check(ui.visited.size===24,'stamp total')
     check(Math.hypot(p.x-9.52,p.z-13.44,p.y)<.02,'return error')
     note('home-on-foot',true)
   }catch(e){bad.push(e.message);note('problem',true)}
   return {hz,frames,seconds:elapsed,walk:feet,rail,waiting,turn,maxRise:max,stamps:[...ui.visited],pushed,leg,bad,views}
 },Number(process.env.HZ)||30)
 const {views,...log}=result
 for(const [name,data] of views)await writeFile(dir+'/'+name+'.jpg',Buffer.from(data,'base64'))
 await writeFile(dir+'/keys.json',JSON.stringify({...log,errors,network},null,2))
 console.table(log.leg)
 console.log(log.hz,log.frames,log.walk,log.rail,log.pushed,log.bad)
 assert.deepEqual([...network,...errors,...log.bad],[])
 assert.equal(log.stamps.length,24)
}finally{await browser.close()}

