// All exposures are real renderer output. No remote or generated source art.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {open} from './session.mjs'
import {views} from './views.mjs'
import {album} from './catalog.mjs'
const dir='renders/gallery'
await mkdir(dir,{recursive:true})
const selected=process.argv.slice(2)
const shots=album.filter(o=>!selected.length||selected.includes(o.name))
assert.ok(shots.length)
const width=Number(process.env.W)||2560,height=Math.round(width*9/16)
const {page,browser,network,errors}=await open({width,height})
const report=[]
try{
 for(const photo of shots){
   const {data,image,notes}=await page.evaluate(({photo,args})=>{
     const {h,w,train,dt,umbrella,name}=photo
     const q=window.qa
     q.sky.state.flow=false
     q.sky.hour(h,true)
     q.sky.weather(w,true)
     q.world.ctx.train.t=train
     const u=q.world.ctx.umbrella
     if(u.selected!==!!umbrella)u.run()
     q.stand(...(photo.args||args))
     if(photo.action)q.world.ctx.actions.find(o=>o.id===photo.action).run()
     q.step(dt)
     q.render()
     const s=q.state(),src=q.renderer.domElement
     const thumb=document.createElement('canvas')
     thumb.width=1920;thumb.height=1080
     const pen=thumb.getContext('2d',{alpha:false})
     pen.imageSmoothingEnabled=true;pen.imageSmoothingQuality='high'
     pen.drawImage(src,0,0,thumb.width,thumb.height)
     const image=name==='first'?src.toDataURL('image/png').split(',')[1]:null
     const data=thumb.toDataURL('image/jpeg',.951).split(',')[1]
     const notes={name,h,w,fit:s.fit,position:s.feet,stats:s.stats,width:src.width,height:src.height}
     return {data,image,notes}
   },{photo,args:views[photo.key]})
   if(image)await writeFile('renders/preview.png',Buffer.from(image,'base64'))
   await writeFile(dir+'/'+photo.name+'.jpg',Buffer.from(data,'base64'))
   report.push(notes)
   console.log(photo.index+1,photo.name,notes.fit,Math.round(.75*data.length/1024)+'k')
 }
 assert.deepEqual([...network,...errors],[])
 await writeFile('work/tests/gallery'+(selected.length?'-subset':'')+'.json',JSON.stringify(report,null,2))
}finally{await browser.close()}

