/* global pathData, drawMaps */
const get=id=>document.getElementById(id)
const player=document.querySelector('video')
const map=get('locator'),ctx=map.getContext('2d')
const {sheet,eastSheet,route,clock,on,off,walked,riding,duration,chapters}=pathData
const chaptersUI=[...document.querySelectorAll('button[data-sec]')]
const pad=v=>String(v).padStart(2,'0')
const clamp=(x,l=0,r=1)=>Math.max(l,Math.min(r,x))
const media=['town','sea'].map(id=>{
 const img=new Image()
 img.src='gallery/map-'+id+'.png'
 return img
})
const samples=[]
let idx=0,feet=0,train=0,started=false,prior=-1,pulse=0,projection=null
for(const [s,x,y,z,b] of route){
 const last=samples.at(-1)
 if(last){
   const d=Math.hypot(x-last.x,z-last.z)
   if(s>on&&s<off)train+=d
   else feet+=d
 }
 samples.push({s,x,y,z,b,feet,train})
}
for(const p of samples){p.feet*=walked/feet;p.train*=riding/train}
function locate(t){
 while(samples[idx+1]&&samples[idx+1].s<=t)idx++
 while(samples[idx].s>t&&idx)idx--
 const a=samples[idx],b=samples[idx+1]||a
 const f=a===b?0:clamp((t-a.s)/(b.s-a.s))
 const val=k=>a[k]+(b[k]-a[k])*f
 const yaw=b.b-a.b
 return {s:t,x:val('x'),y:val('y'),z:val('z'),b:a.b+Math.atan2(Math.sin(yaw),Math.cos(yaw))*f,
    feet:val('feet'),train:val('train')}
}
function draw(t,p){
 if(!started)return
 const w=map.width,h=map.height,ratio=map.width/Math.max(1,map.clientWidth)
 const progress=clamp(p.train/riding)
 const ease=a=>a*a*(3-2*a)
 const pan=ease(progress)
 const zoom=ease(clamp((progress-.82)/.18))
 const pageWidth=sheet.w+(eastSheet.w-sheet.w)*zoom
 const pageHeight=sheet.h+(eastSheet.h-sheet.h)*zoom
 const scale=Math.max(w/pageWidth,h/pageHeight)
 const centerX=clamp(4+165*pan,sheet.x+w/scale/2,eastSheet.x+eastSheet.w-w/scale/2)
 const top=sheet.z+(eastSheet.z-sheet.z)*zoom
 const centerZ=top+pageHeight/2
 const X=v=>w/2+(v-centerX)*scale,Z=v=>h/2+(v-centerZ)*scale
 projection={X,Z,ratio}
 ctx.clearRect(0,0,w,h)
 drawMaps(ctx,scale,X(0),Z(0),media,sheet,eastSheet)
 const line=(pts,ink,size,dash=[])=>{
   ctx.beginPath()
   ctx.lineJoin='round';ctx.lineCap='round'
   ctx.setLineDash(dash.map(v=>v*ratio))
   ctx.lineWidth=size*ratio;ctx.strokeStyle=ink
   for(const pt of pts)ctx.lineTo(X(pt.x),Z(pt.z))
   ctx.stroke()
 }
 line(samples,'#fff9e9cb',3.6)
 line(samples,'#6e584bc9',1.79,[3.2,4.2])
 const part=samples.slice(0,idx+1).concat(p)
 line(part,'#fffaeb',5.9)
 line(part,'#c93d24',3.08)
 const rail=part.filter(v=>v.s>=Math.floor(on)&&v.s<=off)
 if(rail.length>1)line(rail,'#127387',3.5)
 ctx.save()
 ctx.translate(X(p.x),Z(p.z))
 const moving=t>=on&&t<off,ink=moving?'#12677b':'#b83722'
 ctx.scale(ratio,ratio)
 ctx.setLineDash([])
 ctx.fillStyle=ink+'35'
 ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill()
 ctx.lineWidth=2.25;ctx.strokeStyle='#fffaf0';ctx.fillStyle=ink
 ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.stroke()
 ctx.rotate(-p.b)
 ctx.beginPath();ctx.moveTo(0,-6.6);ctx.lineTo(4.8,4.8);ctx.lineTo(0,2.66);ctx.lineTo(-4.8,4.8);ctx.closePath()
 ctx.fillStyle='#fffaf0';ctx.fill()
 ctx.restore()
 map.dataset.x=p.x.toFixed(3);map.dataset.z=p.z.toFixed(3)
}
function show(force=false){
 const t=clamp(player.currentTime||0,0,duration)
 if(!force&&Math.abs(t-prior)<.024)return
 prior=t
 const p=locate(t)
 draw(t,p)
 const j=chapters.findLastIndex(c=>c[0]<=t)
 const moving=t>=on&&t<off
 const minutes=Math.floor(clock*60+t+.00001)
 const put=(id,v)=>{const el=get(id);if(el.textContent!==v)el.textContent=v}
 put('num',pad(j+1)+' / '+chapters.length)
 put('loc',chapters[j][1])
 chaptersUI.forEach((btn,k)=>{
   if(btn.getAttribute('aria-current')!==String(k===j))btn.setAttribute('aria-current',String(k===j))
 })
 put('mode',moving?'乘车':p.y< -4.3?'站内':'步行')
 get('mode').dataset.rail=String(moving)
 put('area',moving?'青叶线':p.x>90?'水之宫':'青叶坂')
 put('day',pad(Math.floor(minutes/60)%24)+':'+pad(minutes%60))
 put('foot',Math.round(p.feet)+' m')
 put('rail',Math.round(p.train)+' m')
 put('level',(Math.abs(p.y)<.05?'0.0':(p.y>0?'+':'−')+Math.abs(p.y).toFixed(1))+' m')
}
function resize(){
 const dpi=clamp(devicePixelRatio*1.45,1.6,2.5)
 map.width=Math.max(1,Math.round(map.clientWidth*dpi))
 map.height=Math.max(1,Math.round(map.clientHeight*dpi))
 show(true)
}
new ResizeObserver(resize).observe(map)
function play(){
 cancelAnimationFrame(pulse)
 const update=()=>{
   show()
   if(!player.paused&&!player.ended)pulse=requestAnimationFrame(update)
 }
 update()
}
function jump(time){
 const top=player.getBoundingClientRect()
 if(top.top<0||top.bottom>innerHeight)document.getElementById('journey').scrollIntoView({block:'start'})
 player.currentTime=clamp(time,0,duration-.02)
 show(true)
 player.play().catch(()=>show(true))
}
for(const b of chaptersUI)b.onclick=()=>jump(Number(b.dataset.sec))
const bubble=get('point-time')
function atPoint(e){
 if(!projection)return
 const {X,Z,ratio}=projection
 const rect=map.getBoundingClientRect()
 const x=(e.clientX-rect.x)*map.width/rect.width,z=(e.clientY-rect.y)*map.height/rect.height
 let closest=ratio*(e.pointerType==='touch'?18:11),hit
 for(let j=1;j<samples.length;j++){
   const a=samples[j-1],b=samples[j]
   const u=X(a.x),v=Z(a.z),dx=X(b.x)-u,dz=Z(b.z)-v
   const frac=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1))
   const d=Math.hypot(u+dx*frac-x,v+dz*frac-z)
   if(d<closest){
     closest=d;hit={time:a.s+frac*(b.s-a.s),x:(u+dx*frac)/ratio,y:(v+dz*frac)/ratio}
   }
 }
 return hit
}
const clearBubble=()=>{bubble.hidden=true;map.style.cursor=''}
map.onpointermove=e=>{
 const near=atPoint(e)
 if(!near||e.pointerType==='touch')return clearBubble()
 map.style.cursor='pointer'
 bubble.style.left=clamp(near.x,35,map.clientWidth-35)+'px'
 bubble.style.top=clamp(near.y-15,30,map.clientHeight-3)+'px'
 bubble.textContent=pad(Math.floor(near.time/60))+':'+pad(Math.floor(near.time%60))
 bubble.hidden=false
}
map.onpointerleave=clearBubble
map.onclick=e=>{
 const near=atPoint(e)
 clearBubble()
 if(near)jump(near.time)
}
for(const key of ['seeking','seeked','loadedmetadata','timeupdate','ended','pause'])player.addEventListener(key,()=>show(true))
player.addEventListener('play',play)
player.querySelector('source').addEventListener('error',()=>{get('failure').hidden=false})
Promise.all(media.map(img=>img.decode())).then(()=>{
 started=true;resize()
 map.dataset.ready='true'
})

