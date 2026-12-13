import {open} from 'node:fs/promises'
export async function saveTrack(page,filename){
  const report=await page.evaluate(async()=>{
    const buffer=await window.qa.audio.finish()
    const a=buffer.getChannelData(0),b=buffer.getChannelData(1),rate=buffer.sampleRate
    const db=v=>Number((20*Math.log10(Math.max(v,.00000001))).toFixed(1))
    const times=[]
    for(let first=0;first<a.length;first+=rate){
      let peak=0,sum=0,n=0
      for(let i=first;i<first+rate&&i<a.length;i++){
        const left=a[i],right=b[i]
        peak=Math.max(peak,Math.abs(left),Math.abs(right))
        sum+=.5*(left*left+right*right);n++
      }
      times.push([db(Math.sqrt(sum/n)),db(peak)])
    }
    const pcm=new Int16Array(a.length*2)
    const sample=v=>Math.round(Math.min(32767,Math.max(-32768,32767*v)))
    for(let i=0;i<a.length;i++){
      pcm[i*2]=sample(a[i]);pcm[i*2+1]=sample(b[i])
    }
    window.audioBytes=new Uint8Array(pcm.buffer)
    return {size:pcm.byteLength,times,rate}
  })
  const {size,rate}=report
  const handle=await open(filename,'w')
  try{
    const head=Buffer.alloc(44)
    head.write('RIFF',0);head.writeUInt32LE(36+size,4)
    head.write('WAVEfmt ',8);head.writeUInt32LE(16,16)
    head.writeUInt16LE(1,20);head.writeUInt16LE(2,22)
    head.writeUInt32LE(rate,24);head.writeUInt32LE(rate*4,28)
    head.writeUInt16LE(4,32);head.writeUInt16LE(16,34)
    head.write('data',36);head.writeUInt32LE(size,40)
    await handle.write(head)
    const chunk=32768*25
    for(let i=0;i<size;i+=chunk){
      const code=await page.evaluate(({i,chunk})=>{
        let str=''
        for(let j=i;j<Math.min(i+chunk,audioBytes.length);j+=32768)str+=String.fromCharCode.apply(null,audioBytes.subarray(j,j+32768))
        return btoa(str)
      },{i,chunk})
      await handle.write(Buffer.from(code,'base64'))
    }
    await page.evaluate(()=>{delete window.audioBytes})
  }finally{await handle.close()}
  return report
}

