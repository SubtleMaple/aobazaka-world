/* global refs, walks */
// Loaded by scripts/guidebook.mjs as a classic script so that file:// works.
const byId=id=>document.getElementById(id)
const all=query=>Array.from(document.querySelectorAll(query))
const viewer=byId('viewer')
const large=byId('large')
const places=all('.place')
const filters=all('[data-area]')
if(walks){
  const from=byId('from'),to=byId('to'),swap=byId('swap')
  function measure(){
    const a=from.selectedOptions[0],b=to.selectedOptions[0]
    const meters=walks[a.value][b.value]
    const seconds=Math.round(meters/1.63)
    const time=(seconds>=60?Math.floor(seconds/60)+' 分 ':'')+(seconds%60||!seconds?seconds%60+' 秒':'')
    swap.disabled=a.value==='start'||a.value===b.value
    const where=a.dataset.end+' → '+b.dataset.end+(a.dataset.zone!==b.dataset.zone?'　经八幡隧道':'')
    const result=document.createElement('strong')
    result.textContent=meters?'约 '+Math.round(meters)+' 米　·　'+time:'同一地点　·　0 米'
    byId('estimate').replaceChildren(result,document.createTextNode(where))
  }
  from.onchange=to.onchange=measure
  swap.onclick=()=>{
    const before=from.value
    from.value=to.value
    to.value=before
    measure()
  }
  measure()
}
let current=0,sequence=[],swipe=null
function filter(area){
  for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.area===area))
  for(const p of places)p.hidden=!!area&&!p.classList.contains(area)
}
for(const b of filters)b.onclick=()=>{
  const sticky=byId('filter').getBoundingClientRect().top<1
  const y=byId('filter').getBoundingClientRect().top+scrollY
  filter(b.dataset.area)
  if(sticky)scrollTo(0,y)
}
function gotoPlace(id){
  const here=byId(id)
  if(!here||!here.classList.contains('place'))return
  if(here.hidden)filter('')
  if(viewer.open)viewer.close()
  if(location.hash!=='#'+id)location.hash=id
  here.focus({preventScroll:true})
  here.scrollIntoView({block:'start'})
}
for(const p of all('.pin'))p.onclick=e=>{
  e.preventDefault()
  gotoPlace(p.hash.slice(1))
}
addEventListener('hashchange',()=>gotoPlace(location.hash.slice(1)))
if(location.hash)gotoPlace(location.hash.slice(1))
function display(i){
  const shot=refs[i]
  current=i
  large.src=shot.path
  large.alt=shot.title
  large.style.cursor=shot.path.endsWith('.png')?'crosshair':'default'
  byId('caption').textContent=shot.title
  byId('exposure').textContent=(sequence.indexOf(i)+1)+' / '+sequence.length+'　'+(shot.path.endsWith('.jpg')?shot.place+'　'+shot.t:shot.t)
}
function next(step){
  display(sequence[(sequence.indexOf(current)+step+sequence.length)%sequence.length])
}
for(const b of all('button[data-ref]'))b.onclick=()=>{
  const n=Number(b.dataset.ref)
  sequence=refs[n].path.endsWith('.png')?[refs.length-2,refs.length-1]:
   [...new Set(all('button.photo[data-ref]').filter(el=>!el.closest('[hidden]')&&!el.classList.contains('hero')).map(el=>Number(el.dataset.ref)))]
  if(b.classList.contains('hero'))sequence=refs.map((_,i)=>i).slice(0,-2)
  display(n)
  viewer.showModal()
  byId('close').focus({preventScroll:true})
}
byId('next').onclick=()=>next(1)
byId('previous').onclick=()=>next(-1)
byId('close').onclick=()=>viewer.close()
viewer.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault()
    next(e.code==='ArrowRight'?1:-1)
  }
}
large.draggable=false
large.onpointerdown=e=>{swipe={x:e.clientX,y:e.clientY,uid:e.pointerId}}
large.onpointercancel=()=>{swipe=null}
large.onpointerup=e=>{
  if(!swipe||e.pointerId!==swipe.uid)return
  const x=e.clientX-swipe.x,y=e.clientY-swipe.y
  swipe=null
  if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.53){next(x>0?-1:1);return}
  if(!refs[current].path.endsWith('.png')||Math.hypot(x,y)>8||!large.naturalWidth)return
  const rect=large.getBoundingClientRect()
  const scale=Math.min(rect.width/large.naturalWidth,rect.height/large.naturalHeight)
  const w=scale*large.naturalWidth,h=scale*large.naturalHeight
  const u=(e.clientX-rect.x-(rect.width-w)/2)/w,v=(e.clientY-rect.y-(rect.height-h)/2)/h
  const map=all('.board')[current-refs.length+2]
  let best='',score=Math.max(15,w*.038)
  for(const b of map.querySelectorAll('.pin')){
    const d=Math.hypot((parseFloat(b.style.left)/100-u)*w,(parseFloat(b.style.top)/100-v)*h)
    if(d<score){score=d;best=b.hash.slice(1)}
  }
  if(best)gotoPlace(best)
}

