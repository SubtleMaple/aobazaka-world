// Render the same slider positions used by the interactive viewer. Frame
// spacing stays deterministic even when the local GPU cannot run at video rate.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {once} from 'node:events'

const renders=new URL('../renders/',import.meta.url)
await mkdir(renders,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const page=await browser.newPage({viewport:{width:1728,height:1080},offline:true,reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const fps=30, n=144
const frames=[]
try{
  await page.goto(new URL('../dist/index.html?clean',import.meta.url).href)
  await page.waitForSelector('canvas[data-ready]')
  await page.keyboard.press('e')
  await page.waitForSelector('canvas[data-pose="1000"]')
  for(let f=0;f<=n;f++){
    const value=Math.round(f/n*1000)
    await page.evaluate(v=>{
      const bar=document.querySelector('#spread')
      bar.value=v
      bar.dispatchEvent(new Event('input'))
    },value)
    await page.waitForSelector('canvas[data-pose="'+value+'"]')
    if(errors.length)throw Error(errors.join(' / '))
    frames.push(await page.screenshot({type:'jpeg',quality:97}))
    if(f%36===0)console.log('Render',f,'/',n)
  }
}finally{await browser.close()}
const file=fileURLToPath(new URL('exploded.mp4',renders))
const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',
  '-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-an',file],
  {windowsHide:true,stdio:['pipe','ignore','inherit']})
const done=once(encoder,'close')
async function push(frame,count=1){
  for(let i=0;i<count;i++)if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain')
}
await push(frames[0],24)
for(const frame of frames)await push(frame)
await push(frames[n],50)
for(let i=n-1;i>=0;i--)await push(frames[i])
await push(frames[0],15)
encoder.stdin.end()
const [code]=await done
if(code!==0)throw Error('ffmpeg failed '+code)
console.log(file)
