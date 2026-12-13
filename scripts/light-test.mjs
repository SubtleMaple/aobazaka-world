import {open} from './session.mjs'
import {writeFile} from 'node:fs/promises'
const {browser,page,errors}=await open()
try{
 const r=await page.evaluate(()=>{
   const q=window.qa,nav=q.world.nav
   const fix=(x,z,h=0)=>[x,z,nav.level(x,z,h)]
   let low=fix(246,-37.394,.092),high=fix(246.387,-37.679,10.652)
   let results=[]
   const path=(a,b)=>{
     const start=performance.now()
     const plan=q.route(a,b)
     const took=(performance.now()-start).toFixed(2)
     if(!plan)return {a,b,took,success:false}
     const p={x:a[0],z:a[1],y:a[2]},fails=[]
     for(const [x,z,y] of plan.path.slice(1)){
       nav.move(p,x-p.x,z-p.z)
       if(Math.hypot(x-p.x,z-p.z,y-p.y)>.115)fails.push({x,z,y,p:{...p}})
     }
     return {a,b,took,success:fails.length===0,length:plan.length,count:plan.path.length,fails:fails.slice(0,3)}
   }
   for(const [a,b] of [[low,high],[high,low],[fix(243.44,-41.6,9.324),high],[low,fix(248.29,-41.6,6.691)],
    [fix(246,-2.11),high],[fix(218,9.167),high],[low,fix(241.864,-41.6,10.65)],[low,fix(246,-45.57,10.652)]]){
    results.push(path(a,b))
   }
   const profile=[]
   let s={x:246,z:-39.16,y:.092}
   for(let i=0;i<=90*8;i++){
     const a=i*Math.PI/180
     const x=246+2.44*Math.sin(a),z=-41.6+2.44*Math.cos(a)
     nav.move(s,x-s.x,z-s.z)
     const wanted=.092+i*10.56/720
     if(i%45===0||Math.abs(s.y-wanted)>.12)profile.push({i,x,z,wanted,y:s.y,moved:Math.hypot(x-s.x,z-s.z)})
   }
   return {results,profile}
 })
 console.log(JSON.stringify(r.results))
 console.log('profile',r.profile.length,JSON.stringify(r.profile.slice(0,19)))
 await writeFile('work/tests/spiral.json',JSON.stringify(r,null,2))
 if(errors.length||r.results.some(e=>!e.success)||r.profile.length>17)process.exitCode=1
}finally{await browser.close()}

