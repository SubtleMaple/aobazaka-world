// Make review sheets from a directory of frame-numbered JPEGs.
import {spawnSync} from 'node:child_process'
import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'

const [root='work/rehearsal',prefix='proof',sx='4',sy='5',w='316',offset='0']=process.argv.slice(2)
const xs=+sx,ys=+sy,width=+w,height=Math.round(width*9/16)
const list=(await readdir(root)).filter(s=>/^\d+\.jpg$/.test(s)).sort((a,b)=>parseInt(a)-parseInt(b))
for(let j=+offset;j<list.length;j+=xs*ys){
  const files=list.slice(j,j+xs*ys)
  const output=join(root,prefix+Math.floor(j/(xs*ys))+'.jpg')
  const input=Buffer.concat(await Promise.all(files.map(s=>readFile(join(root,s)))))
  const proc=spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-i','-',
    '-vf',`scale=${width}:${height},setsar=1,tile=${xs}x${ys}:margin=1:padding=1:color=black`,'-frames:v','1','-q:v','2',output],
    {input,windowsHide:true})
  if(proc.status)throw Error(proc.stderr.toString())
  console.log(files[0],files.at(-1),output)
}

