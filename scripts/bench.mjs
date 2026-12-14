import {open} from './session.mjs'
import {views} from './views.mjs'
import {writeFile} from 'node:fs/promises'
const {page,browser}=await open({width:+process.env.W||1280,height:+process.env.H||720})
try{
 const data=await page.evaluate(async ({seconds,canal})=>{
  const q=window.qa,out={}
  const gl=q.renderer.getContext()
  const read=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  function summary(g){
    let list=[]
    for(const p of g.children){
      const info={name:p.name,meshes:0,tris:0,mb:0}
      p.traverse(o=>{
        if(o.isMesh){
          info.meshes++
          const a=o.geometry
          info.tris+=(a.userData.distant?.start||a.index?.count||a.attributes.position.count)/3
          for(const t of Object.values(a.attributes))info.mb+=t.array.byteLength/1e6
        }
      })
      info.mb=+info.mb.toFixed(2)
      list.push(info)
    }
    return list
  }
  const sets={shop:[9.52,13.44,1.6,1.78,0],hill:[13,-55,18.8,2.03,-47],nursery:[-24.66,-17.51,-21.31,2.25,-23.7],station:[10.99,33.25,2,-5.42,35.49,-7.26],park:[5.74,6.89,11,2.88,16.4],shrine:[61,-8.938,61,3.54,-27,.037],canal,market:[-59.32,11.053,-59.6,2.372,.918],ramen:[-44.36,2.993,-46.58,1.385,-.576,.127]}
  Object.assign(sets,{tram:[130.57,23.502,131.615,6.347,31.771,4.32],vinyl:[-18.51,19.88,-18.117,1.451,22.465,.119],port:[229.35,-9.445,228,.394,-22.373,-1.917],beach:[189.49,-19.33,190.12,1.08,-44.22,-2.71],lighthouse:[242.094,-41.75,208,.58,-7.71,10.652],shore:[218,5.411,234,2.278,10],sake:[-37.246,3.989,-37.059,1.659,1.121,.285]})
  for(const key of Object.keys(sets)){
    q.stand(...sets[key]);q.step(.2)
    q.render();read()
    let times=[],start=performance.now(),prev=start,now=0
    do{
      await new Promise(resolve=>requestAnimationFrame(resolve))
      q.walk.look(.006,0)
      q.step(1/60);q.render()
      if(times.length%8===0)read()
      now=performance.now()
      times.push(now-prev);prev=now
    }while(now-start<seconds*1000||times.length<24)
    read()
    times.sort((a,b)=>a-b)
    out[key]={...q.state().stats,fps:+(times.length*1000/(performance.now()-start)).toFixed(1),p50:Math.round(times[Math.floor(times.length*.5)]),p95:Math.round(times[Math.floor(times.length*.95)])}
  }
  return {perf:out,root:summary(q.world.root),subway:summary(q.world.subway),heap:performance.memory?.usedJSHeapSize}
 },{seconds:+(process.env.SECONDS||3.2),canal:views.canal})
 console.table(data.perf)
 console.table(data.root)
 console.log('Heap',data.heap)
 await writeFile(process.env.REPORT||'work/bench.json',JSON.stringify(data,null,2))
}finally{await browser.close()}
