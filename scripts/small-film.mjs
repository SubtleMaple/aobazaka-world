import {execFileSync} from 'node:child_process'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dest='renders/walk-720p.mp4'
const run=(name,...args)=>execFileSync(name,args,{encoding:'utf8',windowsHide:true,maxBuffer:8e6})
const probe=src=>JSON.parse(run('ffprobe','-v','error','-print_format','json','-show_streams','-show_chapters','-show_format',src))
const original=process.env.VIDEO||'renders/walk.mp4'
const master=probe(original)
run('ffmpeg','-hide_banner','-loglevel','error','-y','-i',original,'-map','0:v','-map','0:a','-map_metadata','0',
 '-map_chapters','0','-vf','scale=1280:720:flags=lanczos,format=yuv420p','-colorspace','bt709','-color_trc','bt709',
 '-color_primaries','bt709','-c:v','libx264','-crf','22','-preset','medium','-threads','4','-maxrate','3450k','-bufsize','6750k',
 '-c:a','copy','-movflags','+faststart',dest)
const {streams:[video,sound],chapters,format}=probe(dest)
assert.equal(video.nb_frames,master.streams[0].nb_frames)
assert.equal(video.duration,master.streams[0].duration)
assert.equal(video.width,1280);assert.equal(video.height,720)
assert.equal(sound.channels,2)
assert.equal(chapters.length,master.chapters.length)
assert.ok(+format.size<104857600)
const stats={frames:+video.nb_frames,width:video.width,height:video.height,duration:+video.duration,audio:+sound.duration,
 chapters:chapters.length,bytes:+format.size}
console.log(stats)
await writeFile('work/tests/small-film.json',JSON.stringify(stats,null,2)+'\n')

