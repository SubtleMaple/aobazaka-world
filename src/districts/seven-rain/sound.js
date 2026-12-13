// Small stereo rain bed. Two time scales of filtered noise cover the distant
// wash and individual impacts. No network requests or audio files are needed.
export function rainBuffer(ctx,rand=Math.random){
  const rate=24000, frames=rate*9
  const buffer=ctx.createBuffer(2,frames,rate)
  for(let channel=0;channel<2;channel++){
    const samples=buffer.getChannelData(channel)
    let low=0,mid=0
    for(let i=0;i<frames;i++){
      const n=rand()*2-1
      low+=.03*(n-low)
      mid+=.34*(n-mid)
      samples[i]=1.75*low+.26*mid+.048*n
    }
    // A diffuse layer of irregular splashes, shared neither in time nor pan.
    for(let count=0;count<1350;count++){
      const start=Math.floor(rand()*frames)
      const length=90+Math.floor(rand()*640)
      const amp=.019+.119*Math.pow(rand(),3)
      let water=0
      for(let j=0;j<length;j++){
        water+=.57*(rand()*2-1-water)
        const env=1-j/length
        samples[(start+j)%frames]+=amp*water*env*env
      }
    }
    // Ease the loop boundary to suppress periodic ticks.
    for(let i=0;i<192;i++){
      samples[i]*=i/192
      samples[frames-1-i]*=i/192
    }
  }
  return buffer
}

