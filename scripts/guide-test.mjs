import {open} from './session.mjs'
import {trace} from './routes.mjs'
const places=[
 ['store',[1.62,-1.73,.006]],['yamada',[-33.81,1.45,.18]],['nursery',[-23.658,-23.767,.218]],
 ['home',[-21.51,-26.55,3.275]],['hill',[16.65,-45.7,.142]],['platform',[3.21,32.51,-7.26]],['east',[32.3,22.25,0]]
]
const {page,browser}=await open({width:686,height:396})
try{
 for(const [source,at] of [['start',[9.52,13.44,0]],...places]){
   for(const [dest,end] of places){
     if(source===dest)continue
     const {r,ms}=await page.evaluate(({at,end})=>{
       const t=performance.now(),r=window.qa.route(at,end)
       return {r,ms:Math.round(performance.now()-t)}
     },{at,end})
     const name=source+' to '+dest
     if(!r){
       console.error(name,'unreachable',ms+'ms');process.exitCode=1;continue
     }
     const test=await page.evaluate(trace,{name,points:r.path,speed:3.38})
     if(test.bad.length){
       console.error(name,ms+'ms',JSON.stringify(test.bad));process.exitCode=1
     }else console.log(name,ms+'ms',Math.round(r.length)+'m',r.path.length+' legs')
   }
 }
}finally{await browser.close()}
