/* global trailData, walks, drawMaps */
;(()=>{
 const {routes,sheet,eastSheet,survey}=trailData
 const el=id=>document.getElementById(id)
 const panel=el('trail'),start=el('from'),end=el('to'),launch=el('open-line')
 const map=el('route-map'),profile=el('profile'),slider=el('line-position'),play=el('play-line')
 const plate=Array.from(document.querySelectorAll('.board img'))
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
 const centered=(v,r,l,h)=>r*2>=h-l?(l+h)/2:clamp(v,l+r,h-r)
 const red='#c73e25',sea='#0d6666',paper='#fff9e5'
 const images=new Map()
 let version=0,layer='map'
 let line=[],length=0,photo=null,lens=false,follow=false,progress=0,screen,animation=0
 function ground([x,z,y]){
   if(x<34&&y<-.25)return '地下站内'
   if(x>=74.458&&x<=104.318&&z>6.24&&z<10.4)return '八幡隧道'
   if(x>239&&z< -35.5&&y>.26)return '灯塔'
   if(x>37.5&&x<48&&y<-.1)return '河岸步道'
   if(x>158&&z< -4.5&&x<222)return '白砂滨'
   return x>91?'水之宫':'青叶坂'
 }
 function segment(a,b){
   const kind=ground(a.map((v,i)=>(v+b[i])*.5))
   return kind==='地下站内'||kind==='八幡隧道'
 }
 function prepare(node){
   const pixel=clamp(devicePixelRatio*1.5,1.8,3)
   const w=node.clientWidth,h=node.clientHeight
   const a=Math.round(w*pixel),b=Math.round(h*pixel)
   if(node.width!==a||node.height!==b){node.width=a;node.height=b}
   const ctx=node.getContext('2d')
   ctx.setTransform(a/w,0,0,b/h,0,0)
   ctx.clearRect(0,0,w,h)
   return {ctx,w,h}
 }
 function interpolate(t){
   let k=1
   while(k<line.length-1&&line[k][3]<t)k++
   const a=line[k-1],b=line[k]
   const rate=clamp((t-a[3])/(b[3]-a[3]||1),0,1)
   const p=a.map((v,i)=>v+rate*(b[i]-v))
   return {p,k,a,b}
 }
 function press(id,active){el(id)?.setAttribute('aria-pressed',String(active))}
 function xz([x,z,y]){
   if(!lens)return [x,z]
   // Project a point into the photograph with the export camera matrix.
   // For tunnels and underground platforms draw the street projection.
   const m=survey.matrix
   if(x<34&&y<-.25)y=0
   const row=k=>x*m[k]+y*m[k+4]+z*m[k+8]+m[k+12]
   const inv=.5/row(3)
   return [survey.span*(.5+row(0)*inv),survey.span*survey.h/survey.w*(.5-row(1)*inv)]
 }
 function fit(parts,x,y,w,h){
   const xs=parts.map(v=>v[0]),ys=parts.map(v=>v[1])
   const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
   const bounds=lens?[0,survey.span,0,survey.span*survey.h/survey.w]:[sheet.x,eastSheet.x+eastSheet.w,sheet.z,sheet.z+sheet.h]
   const cap=lens?survey.w/survey.span*1.37:17.5
   const scale=Math.min(cap,follow?Math.max(w/78,h/48,Math.min(w,h)/30):Math.min((w-37)/Math.max(27,r-l+14),(h-32)/Math.max(22,b-t+14)))
   const cx=centered(follow?x:(l+r)/2,w/(2*scale),bounds[0],bounds[1])
   const cy=centered(follow?y:(t+b)/2,h/(2*scale),bounds[2],bounds[3])
   return {X:u=>(u-cx)*scale+w/2,Z:v=>(v-cy)*scale+h/2,scale}
 }
 function draw(){
   if(!panel.open||!map.clientWidth||!line.length)return
   map.dataset.follow=String(follow)
   const {p,k,a,b}=interpolate(progress)
   const {ctx:c,w,h}=prepare(map)
   const plotted=line.map(xz),here=xz(p)
   const {X,Z,scale}=fit(plotted,here[0],here[1],w,h)
   const xy=([x,z])=>[X(x),Z(z)]
   const pts=plotted.map(xy),pos=xy(here)
   screen=pts
   c.imageSmoothingEnabled=true
   c.imageSmoothingQuality='high'
   if(lens){
     c.drawImage(photo,X(0),Z(0),survey.span*scale,survey.span*survey.h/survey.w*scale)
   }else{
     drawMaps(c,scale,X(0),Z(0),plate,sheet,eastSheet)
   }
   function stroke(path,size,ink,dashes=false){
     c.lineJoin='round';c.lineCap='round';c.strokeStyle=ink;c.lineWidth=size
     c.beginPath();c.moveTo(...path[0])
     let covered=false
     for(let j=1;j<path.length;j++){
       const cut=dashes&&segment(line[j-1],line[j])
       if(cut!==covered){
         c.setLineDash(covered?[3.5,5.2]:[])
         c.stroke();c.beginPath();c.moveTo(...path[j-1]);covered=cut
       }
       c.lineTo(...path[j])
     }
     c.setLineDash(covered?[3.5,5.2]:[])
     c.stroke();c.setLineDash([])
   }
   stroke(pts,7,'#142b2d42')
   stroke(pts,5.5,paper)
   stroke(pts,3.05,sea,true)
   stroke(pts.slice(0,k).concat([pos]),3.41,red,true)
   function ring(q,r,fill,edge,s){
     c.fillStyle=fill;c.strokeStyle=edge;c.lineWidth=s;c.beginPath()
     c.arc(...q,r,0,Math.PI*2);c.fill();c.stroke()
   }
   ring(pts[0],6.25,paper,sea,2.7)
   ring(pts.at(-1),6.25,paper,red,2.7)
   ring(pts.at(-1),2.5,red,red,0.5)
   ring(pos,16,'#ac2a1d32','#9a301622',1)
   ring(pos,9.6,red,paper,2.25)
   const [x,z]=xy(xz(a)),[u,v]=xy(xz(b))
   c.save();c.translate(...pos);c.rotate(Math.atan2(v-z,u-x))
   c.fillStyle=paper;c.beginPath()
   c.moveTo(7,0);c.lineTo(-4.9,4.6);c.lineTo(-2.31,0);c.lineTo(-4.9,-4.6)
   c.closePath();c.fill();c.restore()
   const y=p[2]
   const height=(Math.abs(y)<.05?'0.0':(y>0?'+':'−')+Math.abs(y).toFixed(1))+' m'
   el('osd').textContent=ground(p)+'　·　相对街面 '+height
   el('trace-length').textContent=Math.round(progress*length)+' / '+Math.round(length)+' m'
   slider.value=Math.round(progress*10000)
   slider.setAttribute('aria-valuetext',el('trace-length').textContent+' '+el('osd').textContent)
   map.dataset.meters=(progress*length).toFixed(3)
   map.dataset.height=y.toFixed(3)
   map.dataset.layer=layer
   drawProfile(p)
 }
 function drawProfile(p){
   const {ctx:c,w,h}=prepare(profile)
   const ys=line.map(pt=>pt[2])
   const lo=Math.min(-.55,...ys),hi=Math.max(.75,...ys)
   const y=u=>8+(h-16)*(hi-u)/(hi-lo)
   const x=t=>6+(w-12)*t
   c.lineWidth=1;c.strokeStyle='#bec7ae'
   c.setLineDash([5,3]);c.beginPath();c.moveTo(0,y(0));c.lineTo(w,y(0));c.stroke();c.setLineDash([])
   c.beginPath();c.moveTo(x(0),y(0))
   for(const item of line)c.lineTo(x(item[3]),y(item[2]))
   c.lineTo(x(1),y(0));c.closePath();c.fillStyle='#c1d8bf';c.fill()
   c.beginPath();c.lineJoin='round'
   for(const item of line)c.lineTo(x(item[3]),y(item[2]))
   c.lineWidth=1.66;c.strokeStyle=sea;c.stroke()
   c.beginPath();c.moveTo(x(progress),4);c.lineTo(x(progress),h-4)
   c.strokeStyle=red;c.lineWidth=1.25;c.stroke()
   c.beginPath();c.arc(x(progress),y(p[2]),4.28,0,2*Math.PI)
   c.fillStyle=red;c.fill()
 }
 function stop(){
   cancelAnimationFrame(animation);animation=0;play.textContent='演示'
 }
 function jump(t){
   stop();progress=clamp(t,0,1);draw()
 }
 play.onclick=()=>{
   if(animation)return stop()
   if(progress>=.99999)progress=0
   const rate=clamp(length*59,6600,21000)
   const time=performance.now()-progress*rate
   function tick(now){
     progress=clamp((now-time)/rate,0,1)
     draw()
     if(progress===1)stop()
     else animation=requestAnimationFrame(tick)
   }
   play.textContent='暂停';animation=requestAnimationFrame(tick)
 }
 slider.oninput=()=>jump(Number(slider.value)/10000)
 profile.onpointerdown=e=>{
   profile.setPointerCapture(e.pointerId)
   jump((e.clientX-profile.getBoundingClientRect().left-6)/(profile.clientWidth-12))
 }
 profile.onpointermove=e=>{
   if(profile.hasPointerCapture(e.pointerId))jump((e.clientX-profile.getBoundingClientRect().left-6)/(profile.clientWidth-12))
 }
 map.onclick=e=>{
   const r=map.getBoundingClientRect(),x=e.clientX-r.left,z=e.clientY-r.top
   let best=24,t
   for(let j=1;j<screen.length;j++){
     const [u,v]=screen[j-1],dx=screen[j][0]-u,dz=screen[j][1]-v
     const f=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
     const d=Math.hypot(x-u-f*dx,z-v-f*dz)
     if(d<best){best=d;t=line[j-1][3]+(line[j][3]-line[j-1][3])*f}
   }
   if(t!=null)jump(t)
 }
 async function view(mode){
   const wanted=mode||'map',token=++version
   if(mode){
     if(!images.has(mode)){
       const img=new Image()
       img.src=mode==='air'?survey.path:survey.night
       images.set(mode,img)
     }
     const img=images.get(mode)
     try{await img.decode()}
     catch{el(mode+'-view').disabled=true;return}
     if(version!==token)return
     photo=img
   }
   layer=wanted
   lens=!!mode
   press('plan-view',!mode);press('air-view',mode==='air');press('lamp-view',mode==='lamp')
   draw()
 }
 function zoom(value){
   follow=value
   press('fit-line',!value);press('follow-line',value);draw()
 }
 if(survey){
   el('plan-view').onclick=()=>view(false)
   el('air-view').onclick=()=>view('air')
   el('lamp-view').onclick=()=>view('lamp')
 }
 el('fit-line').onclick=()=>zoom(false)
 el('follow-line').onclick=()=>zoom(true)
 panel.onclose=stop
 el('quit-line').onclick=()=>panel.close()
 new ResizeObserver(draw).observe(map)
 function available(){launch.hidden=start.value===end.value}
 start.addEventListener('change',available);end.addEventListener('change',available);available()
 launch.onclick=async()=>{
   const a=start.value,b=end.value
   if(a===b)return
   length=walks[a][b]
   const raw=routes[a][b]
   let sum=0
   line=raw.map((p,i)=>{
     if(i)sum+=dist(p,raw[i-1])
     return [...p,sum]
   })
   for(const item of line)item[3]/=sum
   const name=input=>input.selectedOptions[0].textContent.replace(/^\d+\s*/,'')
   el('route-title').textContent=name(start)+' → '+name(end)
   const xs=line.map(p=>p[0]),zs=line.map(p=>p[1])
   const ratio=(Math.max(...zs)-Math.min(...zs)+31)/(Math.max(...xs)-Math.min(...xs)+31)
   map.style.setProperty('--line-h',clamp(ratio*90,35,105).toFixed(2)+'vw')
   await Promise.all(plate.map(img=>img.decode()))
   if(panel.open)return
   progress=0
   view(false);zoom(false)
   panel.showModal();panel.scrollTop=0
   play.focus({preventScroll:true})
   draw()
 }
})()

