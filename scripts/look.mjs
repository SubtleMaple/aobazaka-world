import {open,shot} from './session.mjs'
import {mkdir} from 'node:fs/promises'
import {views} from './views.mjs'
export {views}
const dir=process.env.OUT||'work/angles'
await mkdir(dir,{recursive:true})
const {browser,page,errors,network}=await open()
try{
 if(process.env.METRICS)await (await import('./scene-stats.mjs')).sceneReport(page,process.env.METRICS)
 for(let part of process.argv.slice(2)){
   const [key,h,w,t,label]=part.split(':')
   const args=views[key]||(key.includes(',')?key.split(',').map(Number):null)
   if(!args)throw Error('Unknown view '+key)
   const path=dir+'/'+(label||[key,h,w].filter(Boolean).join('-'))+'.png'
   console.log(path,await shot(page,path,args,h?+h:undefined,w?+w:undefined,+t||0))
   if(process.env.TRACE)await (await import('./scene-stats.mjs')).trace(page,dir+'/'+key+'.json')
 }
 if(errors.length||network.length)throw Error('Browser errors '+errors.length+' requests '+network.length)
}finally{await browser.close()}
