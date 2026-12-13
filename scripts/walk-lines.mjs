// Build an offline XZ + height index from the game's route and navigation.
// At a landing or a bridge the surface is looked up relative to the last y.
// Long level stretches need only their endpoints in the field guide.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {open} from './session.mjs'
import {HOME} from '../src/world/plan.js'
import {places} from '../src/player/places.js'

const home={id:'start',point:[HOME[0],HOME[1],0],key:'start'}
const stops=places.map(p=>({id:p.id,point:p.points[0][1],key:p.id+'0'}))
const check=await readFile('work/accept/pairs.json','utf8').catch(()=>readFile('verification/paths.json','utf8'))
const samples=JSON.parse(check)
assert.equal(samples.metrics.length,614)
assert.equal(samples.failed.length,0)
const checked=new Map(samples.metrics.map(o=>[o.name,o]))
const routes={}
const {page,browser,errors,network}=await open({width:620,height:356})
try{
 let count=0,meters=0,events=0,probes=0,delta=0
 for(const a of [home,...stops]){
   routes[a.id]={}
   const paths=await page.evaluate(({start,stops})=>{
     const q=window.qa,nav=q.world.nav
     const result=[]
     for(const end of stops){
       if(end.id===start.id)continue
       const plan=q.route(start.point,end.point)
       if(!plan)throw Error('Cannot reach '+end.id+' from '+start.id)
       const points=[start.point],raw=plan.path
       let total=0,change=0
       for(let i=1;i<raw.length;i++){
         const [x,z,h]=raw[i-1],[u,v,y]=raw[i]
         const amount=Math.max(1,Math.ceil(Math.hypot(u-x,v-z,y-h)/.068))
         let Y=h,last
         const sample=[[x,z,h]]
         for(let j=1;j<=amount;j++){
           const X=x+(u-x)*j/amount,Z=z+(v-z)*j/amount
           last=Y
           Y=nav.level(X,Z,Y)
           if(!Number.isFinite(Y))throw Error('No ground '+[X,Z,last])
           sample.push([X,Z,Y])
           total++
         }
         if(Math.abs(y-Y)>.181)throw Error('Wrong floor '+[u,v,y,Y])
         // Keep xz bends verbatim. Thin the vertical profile to 3 cm.
         const fit=(i,j)=>{
           const a=sample[i][2],b=sample[j][2]
           let at=-1,max=.029
           for(let k=i+1;k<j;k++){
             const err=Math.abs(a+(b-a)*(k-i)/(j-i)-sample[k][2])
             if(err>max){max=err;at=k}
           }
           if(at<0){
             points.push(sample[j])
             return
           }
           fit(i,at);fit(at,j)
         }
         fit(0,amount)
         change=Math.max(change,Math.abs(Y-y))
       }
       result.push({id:end.id,meters:plan.length,total,change,points:points.map(p=>p.map(v=>Math.round(v*1000)/1000))})
     }
     return result
   },{start:a,stops})
   for(const path of paths){
     const test=checked.get(a.key+' → '+path.id+'0')
     assert.ok(test&&Math.abs(test.length-path.meters)<.0001,a.key+' / '+path.id)
     assert.equal(path.points.length>=2,true)
     routes[a.id][path.id]=path.points
     count++
     probes+=path.total;meters+=path.meters;events+=path.points.length
     delta=Math.max(delta,path.change)
   }
   console.log(a.id, count, Math.round(meters)+' m', events+' vertices')
 }
 assert.equal(count,places.length*places.length)
 assert.deepEqual([...errors,...network],[])
 await mkdir('renders/gallery',{recursive:true})
 const details={count,meters,events,probes,delta}
 await writeFile('renders/gallery/walk-lines.json',JSON.stringify({details,routes})+'\n')
 console.log(details)
}finally{await browser.close()}

