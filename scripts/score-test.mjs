// Render the music stem on the actual Web Audio graph with no display/GPU.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {saveTrack} from './audio-out.mjs'
import {movements,interludes,bridge,movementAt} from '../src/sound/songbook.js'

assert.deepEqual([7.35,12.5,17.65,20.25,0].map(movementAt),[0,1,2,3,3])
for(const m of movements)assert.equal(m.bars.length,24)
for(const m of interludes)assert.equal(m.length,8)
for(const {chord,notes} of [...movements.flatMap(m=>m.bars),...interludes.flat(),bridge]){
  assert.equal(chord.length,5)
  assert.equal(notes.length,6)
  assert.ok(notes.every(Number.isFinite))
}
const {outputFiles}=await build({stdin:{contents:`
 export {instruments} from './src/sound/instruments.js'
 export {score} from './src/sound/score.js'
 export {climate} from './src/world/climate.js'
`,resolveDir:process.cwd()},format:'iife',globalName:'musicTest',bundle:true,write:false})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try{
 const page=await browser.newPage({offline:true})
 await page.addScriptTag({content:outputFiles[0].text})
 // Let the sky advance at its normal rate for 24 in-game hours.
 // Muting suppresses synthesis but must not stop the bar clock. Change
 // weather mid-phrase, cross midnight and observe every interlude.
 const day=await page.evaluate(()=>{
   const sky=musicTest.climate(),ctx=new OfflineAudioContext(2,128,44100)
   const mix={music:0},song=musicTest.score(musicTest.instruments(ctx),sky.state,mix)
   const bars=new Set(),parts=[],bridges=[]
   let bridge=false
   for(let j=0;j<1440*10;j++){
     if(j%370===0)sky.nextWeather()
     sky.update(.1)
     song.tick(j/10,{level:0},0)
     const s=song.status
     if(s.joining&&!bridge)bridges.push(j/10)
     bridge=s.joining
     if(!bridge){
       bars.add(s.part*32+s.bar)
       if(parts.at(-1)!==s.part)parts.push(s.part)
     }
   }
   return {bars:bars.size,parts,bridges}
 })
 console.log('Full day',day)
 assert.equal(day.bars,128)
 assert.deepEqual(day.parts,[3,0,1,2,3])
 assert.equal(day.bridges.length,4)
 const changes=await page.evaluate(()=>{
   const rate=44100,ctx=new OfflineAudioContext(2,rate*112,rate)
   const sky=musicTest.climate(),kit=musicTest.instruments(ctx),mix={music:72}
   const song=musicTest.score(kit,sky.state,mix),changes=[]
   kit.master.gain.value=1
   sky.state.flow=false
   let previous=''
   for(let j=0;j<112*24;j++){
     const t=j/24
     if(j===24*18)sky.weather(1)
     if(j===24*25)sky.hour(7.35)
     if(j===24*39)sky.weather(0)
     if(j===24*45)sky.hour(12.5)
     if(j===24*63)sky.hour(17.65)
     if(j===24*79)sky.hour(20.25)
     if(j===24*81)sky.weather(2)
     if(j===24*92)mix.music=0
     if(j===24*96)mix.music=72
     sky.update(1/24)
     song.tick(t,{level:0},t>=102&&t<107?1:0)
     const key=song.status.joining?'bridge':song.status.part
     if(key!==previous)changes.push([t,key])
     previous=key
   }
   kit.master.gain.setTargetAtTime(0,111,.18)
   window.qa={audio:{finish:()=>ctx.startRendering()}}
   return changes
 })
 console.log('Transitions',changes)
 assert.deepEqual(changes.map(x=>x[1]),[3,'bridge',0,'bridge',1,'bridge',2,'bridge',3])
 await mkdir('work/tests',{recursive:true})
 const {times}=await saveTrack(page,'work/tests/score.wav')
 for(const [a,b] of [[0,18],[18,25],[30,39],[50,63],[69,79],[86,92],[94,96],[104,107],[109,111]]){
   const rows=times.slice(a,b)
   const rms=10*Math.log10(rows.reduce((s,[v])=>s+10**(v/10),0)/rows.length)
   const peak=Math.max(...rows.map(x=>x[1]))
   console.log(a,b,'rms',rms.toFixed(1),'peak',peak)
   if(a===94||a===104)assert.ok(peak< -80)
   else assert.ok(rms> -54&&peak< -4)
 }
}finally{await browser.close()}
