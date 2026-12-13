import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {Vector4} from 'three'
const fps=30
// Timed camera keys [seconds, x, z, yaw, pitch]. Height is held by the walk controller.
const keys=[
 [0,9.52,13.44,30.5,.72],[1.5,9.53,12.7,32,.58],[4,9.29,9.34,39,1.68],
 [6.1,7.69,6.66,42.5,.72],[8.3,5.35,4.86,39,1.83],[10.4,3.22,3.50,24,1.21],
 [11.8,2.03,2.81,10,-2.2],[13.6,1.59,1.66,1.3,-5],[15.5,1.57,-.58,0,-5.2],
 [17.5,1.6,-2.47,2,-6],[19.5,1.57,-4.29,21,-14],[21.3,1.63,-5.79,11,-10],
 [23.4,1.71,-7.96,-4,-6],[25.2,2.63,-8.65,-38,-8],[26.7,3.93,-8.41,-94,-6],
 [28.4,4.12,-7.04,-144,-10],[30.65,4.07,-5.24,-136,-12],
 [32.3,4.06,-4.41,-109,-14],[33.6,4.04,-3.79,-97,-13],
 [35.5,3.97,-2.4,-141,-7],[37.7,2.84,-1.62,-195,-5.4],[39.7,1.72,-1.4,-206,-2],
 [42,1.61,-1.33,-210,0]]
const duration=keys.at(-1)[0]
function pose(t){
 const i=Math.max(1,keys.findIndex(k=>k[0]>=t))
 const v=j=>new Vector4(...keys[Math.max(0,Math.min(j,keys.length-1))].slice(1))
 const u=(t-keys[i-1][0])/(keys[i][0]-keys[i-1][0])
 const t2=u*u,t3=u*t2
 const [x,z,a,b]=v(i-1).multiplyScalar(1-3*t2+2*t3).addScaledVector(v(i),3*t2-2*t3)
 .addScaledVector(v(i).sub(v(i-2)),.5*(t3-2*t2+u)).addScaledVector(v(i+1).sub(v(i-1)),.5*(t3-t2)).toArray()
 const yaw=a*Math.PI/180
 return [x,z,x-Math.sin(yaw),1.585+Math.tan(b*Math.PI/180),z-Math.cos(yaw)]
}
const browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist']})
await mkdir('renders',{recursive:true});await mkdir('work',{recursive:true})
const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}})
p.on('pageerror',e=>console.error(e))
try{
 await p.goto(new URL('../dist/index.html#qa',import.meta.url).href)
 await p.waitForFunction(()=>window.qa?.state().count>2,{},{timeout:60000})
 await p.evaluate(()=>window.qa.stop())
 const blocks=await p.evaluate(()=>window.qa.state().blocks)
 const path=Array.from({length:fps*duration},(_,i)=>pose(i/fps))
 for(const [x,z] of path){
   for(const b of blocks){
     if(Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2))<.228)throw Error('tour collision '+JSON.stringify({x,z,b}))
   }
 }
 // Render this same ambience graph in an offline audio context with the camera path as automation.
 const sound=(await readFile('src/sound.js','utf8')).split('export function ambience')[0]
 await p.addScriptTag({content:sound+'\nwindow.soundScene=makeScene;'})
 const samples=await p.evaluate(async({path,fps,duration})=>{
   const ctx=new OfflineAudioContext(2,24000*duration,24000)
   // Audio nodes belong to the offline context, with a manual clock for scheduling.
   let t=0
   const proxy=new Proxy(ctx,{get(target,k){
     if(k==='currentTime')return t
     if(k==='state')return 'running'
     const item=target[k]
     return typeof item==='function'?item.bind(target):item
   }})
   const sound=window.soundScene(proxy)
   sound.master.gain.setValueAtTime(.0,0)
   sound.master.gain.linearRampToValueAtTime(1.86,1)
   sound.master.gain.setValueAtTime(1.86,duration-1.6)
   sound.master.gain.linearRampToValueAtTime(.0,duration-.01)
   let a=0
   for(let i=0;i<path.length;i++){
     const [x,z]=path[i];t=i/fps
     a=Math.max(0,Math.min(1,a+(Math.abs(x-1.6)<1.63&&Math.abs(z)<2.36||t%39>34?2.02:-1.12)/fps))
     sound.move(x,z,.982*a*a*(3-2*a),true)
   }
   const buf=await ctx.startRendering(),left=buf.getChannelData(0),right=buf.getChannelData(1)
   const pcm=new Int16Array(buf.length*2)
   for(let i=0;i<buf.length;i++){
     pcm[i*2]=left[i]*32767;pcm[i*2+1]=right[i]*32767
   }
   const bytes=new Uint8Array(pcm.buffer)
   let out=''
   for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192))
   return btoa(out)
 },{path,fps,duration})
 await writeFile('work/walk.pcm',Buffer.from(samples,'base64'))
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','24000','-ac','2','-i','work/walk.pcm','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart','renders/walk-in.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(ff,'close')
 let n=0
 for(const args of path){
   const data=await p.evaluate(({args,fps})=>window.qa.capture(args,1/fps),{args,fps})
   if(!ff.stdin.write(Buffer.from(data.slice(data.indexOf(',')+1),'base64')))await once(ff.stdin,'drain')
   if(++n%150===0)console.log('Rendered',n,'of',path.length)
 }
 ff.stdin.end()
 if((await done)[0])throw Error('encoding failed')
 console.log('Done',duration,'s')
}finally{await browser.close()}