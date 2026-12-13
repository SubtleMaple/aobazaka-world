// Export both leaves from exactly the same map generator as the in-world journal.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
/* global guideArt */
const dir='renders/gallery/'
await mkdir(dir,{recursive:true})
if(!process.argv.includes('--photos')){
 const {outputFiles}=await build({stdin:{contents:"export * from './src/world/mapart.js';export {eastSheet} from './src/world/coastmap.js'",resolveDir:process.cwd()},format:'iife',globalName:'guideArt',bundle:true,write:false})
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-gpu']})
 try{
  const page=await browser.newPage({offline:true})
  await page.addScriptTag({content:outputFiles[0].text})
  const grids=await page.evaluate(()=>({sheet:guideArt.sheet,eastSheet:guideArt.eastSheet}))
  await writeFile(dir+'grids.json',JSON.stringify(grids)+'\n')
  for(const east of [false,true]){
   const plate=await page.evaluate(east=>{
     const {mapFace,geography}=guideArt
     return mapFace(geography(13,false,east)).toDataURL('image/png').split(',')[1]
   },east)
   await writeFile(dir+(east?'map-sea':'map-town')+'.png',Buffer.from(plate,'base64'))
  }
 }finally{await browser.close()}
}
if(!process.argv.includes('--maps')){
 const files=['hill','first','yamada','glass','gate','a1','metro','pool','stepping','tramSide','waveRock','dock']
 const photos=await Promise.all(files.map(s=>readFile(dir+s+'.jpg')))
 execFileSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-i','-',
   '-vf','scale=672:378,setsar=1,tile=3x4:margin=6:padding=6:color=0xf7f1de','-frames:v','1','-q:v','2','renders/atlas.jpg'],
  {input:Buffer.concat(photos),windowsHide:true})
}

