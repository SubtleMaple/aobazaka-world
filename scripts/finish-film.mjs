// Chaptered playback copy, lossless stream copy of the continuous video.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const run=(name,...args)=>execFileSync(name,args,{encoding:'utf8',windowsHide:true,maxBuffer:16e6})
const from=process.env.OUT||'work/film'
const dest=process.env.VIDEO||'renders/walk.mp4'
await mkdir('renders',{recursive:true})
const {events,frame,walked,riding,options:{fps},bad,errors,network}=JSON.parse(await readFile(join(from,'journey.json'),'utf8'))
assert.deepEqual([...bad,...errors,...network],[])
const probe=src=>JSON.parse(run('ffprobe','-loglevel','error','-print_format','json','-show_streams','-show_chapters','-show_format',src))
const sec=frame/fps,ms=Math.round(1000*sec)
const at=(id,key)=>events.find(e=>id===e.id&&(!key||e.note.startsWith(key))).sec
const book=[
 [0,'山里木屋 · 围炉'],[at('leg','seven')+2.5,'山樱坂 · 雨中的山路'],
 [at('stop','seven')-9.1,'二丁目 · 雨夜便利店'],[at('leg','metro'),'过街 · 站前路口'],
 [at('stop','metro A1')-.85,'青叶坂 A1 · 沿楼梯下行'],[at('stop','metro 地下')-.83,'Q14 · 等候列车'],
 [at('board')-.5,'登车 · 车门开启'],[at('ride'),'青叶线 · 穿越隧道'],
 [at('alight')-.46,'Q15 · 水之宫站'],[at('stop','coast B1')-3.03,'海岸通 · 清晨出站'],
 [at('leg','beach')+4.8,'白砂滨 · 海上的鸟居']
].map(([t,title])=>[Math.round(t*1000),title])
const text=[';FFMETADATA1','title=青葉坂　从山里去看海','album=青葉坂散歩帖',
 'comment=First-person in-engine walk and train journey. One continuous take.']
book.forEach(([start,label],i)=>{
 const end=book[i+1]?.[0]??ms
 assert.ok(start<end)
 text.push('[CHAPTER]','TIMEBASE=1/1000','START='+start,'END='+end,'title='+label)
})
const file=join(from,'chapters.txt')
await writeFile(file,text.join('\n')+'\n')
const loudness=src=>{
 const raw=run('ffmpeg','-hide_banner','-loglevel','error','-t',String(sec),'-i',src,'-vn','-af',
  'ebur128=metadata=1:peak=true,ametadata=mode=print:file=-','-f','null','-')
 const v=k=>Number([...raw.matchAll(new RegExp('lavfi.r128.'+k+'=(-?[0-9.]+)','g'))].at(-1)?.[1])
 return {integrated:v('I'),peak:+(20*Math.log10(v('true_peak'))).toFixed(2)}
}
const video=join(from,'journey.mp4'),audio=join(from,'journey.wav')
const info=probe(video).streams[0]
assert.equal(+info.nb_frames,frame)
assert.ok(+probe(audio).streams[0].duration>=sec)
const input=loudness(audio)
const gain=+(Math.min(15,-20.5-input.integrated,-2.65-input.peak)).toFixed(2)
console.log({input,gain})
assert.ok(Number.isFinite(gain))
run('ffmpeg','-v','error','-y','-i',video,'-i',audio,'-f','ffmetadata','-i',file,'-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2',
 '-c:v','copy','-c:a','aac','-b:a','192k','-af',`volume=${gain}dB,afade=t=in:d=0.155,afade=t=out:st=${sec-2.23}:d=2.21`,
 '-t',String(sec),'-movflags','+faststart',dest)
const {streams,format,chapters}=probe(dest),[screen,mix]=streams
const output=loudness(dest)
const recap={dimensions:[screen.width,screen.height],fps:screen.avg_frame_rate,frames:+screen.nb_frames,sec:+screen.duration,
 audio:{codec:mix.codec_name,duration:+mix.duration,hz:+mix.sample_rate,channels:mix.channels,input,gain,output},
 chapters:chapters.map(c=>[+c.start_time,c.tags.title]),size:+format.size,walked,riding}
console.log(recap)
assert.equal(screen.codec_name,'h264')
assert.equal(mix.codec_name,'aac')
assert.equal(+screen.nb_frames,frame)
assert.ok(Math.abs(+mix.duration-sec)<.055)
assert.equal(chapters.length,book.length)
assert.equal(mix.channels,2)
assert.ok(output.peak<-.05&&output.integrated>-40)
await writeFile(join(from,'encoded.json'),JSON.stringify(recap,null,2)+'\n')

