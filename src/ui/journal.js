import './album.css'
import {letters,ico} from './letters.js'
import {viewfinder} from './viewfinder.js'
import {postcard} from './postcard.js'
import {clockText,weatherNames,times} from '../world/climate.js'
import {geography,mapFace,impression,fromMap} from '../world/mapart.js'
import {places,lookup,currentPlace} from '../player/places.js'

const two=n=>String(n).padStart(2,'0')
const KEY='aobazaka.guide.1'
function collect(){
  try{
    const ids=JSON.parse(localStorage.getItem(KEY)||'[]')
    if(Array.isArray(ids))return new Set(ids.filter(id=>lookup(id)))
  }catch{/* A private window or a file: sandbox can disable local storage. */}
  return new Set()
}
function seal(canvas,p,visited){
  const c=canvas.getContext('2d')
  c.clearRect(0,0,220,220)
  if(visited){
    impression(c,110,110,104,p.stamp,'#b24231',p.east?'水ノ宮':'青葉坂',Math.sin(p.index*27)*.157)
    c.save()
    c.globalCompositeOperation='destination-out';c.fillStyle='#0005'
    for(let i=0;i<4000;i++)c.fillRect(110+110*Math.sin(i*449),110+110*Math.cos(i*198.62),1.4,1.4)
    c.restore()
  }else{
    c.save()
    c.strokeStyle='#899d856f';c.lineWidth=3;c.setLineDash([6,6])
    c.beginPath();c.arc(110,110,98,0,Math.PI*2);c.stroke()
    c.fillStyle='#657b6a8a';c.font='54px Georgia';c.textAlign='center';c.textBaseline='middle'
    c.fillText(two(p.index),110,110)
    c.restore()
  }
}

export function journal({walk,travel,sky,world,audio,handlers,snapshot,qa,display}){
  const ui=document.createElement('div')
  ui.id='ui';ui.innerHTML=letters(places);ui.hidden=qa
  document.body.insertBefore(ui,document.querySelector('#loading'))
  const $=name=>ui.querySelector('#'+name)
  const all=sel=>Array.from(ui.querySelectorAll(sel))
  const put=(name,text)=>{
    const el=$(name)
    if(el.textContent!==text)el.textContent=text
  }
  const on=(name,f)=>$(name).addEventListener('click',f)
  const active=(el,ok)=>{
    el.classList.toggle('active',ok)
    el.setAttribute('aria-pressed',String(ok))
  }
  const visited=qa?new Set():collect()
  const touch=matchMedia('(pointer: coarse)').matches
  const touchScreen=touch||navigator.maxTouchPoints>0
  $('shutter').hidden=!touchScreen
  const guide=travel.state,skyline=sky.state
  const charts=[]
  let east=false,onBoard=false
  let place=lookup('seven'),point=0,plan,view='',hidden=false,object=null,started=false
  let noticeTimer,introTimer,saveURL,shareFile,serial=0,steady=matchMedia('(prefers-reduced-motion:reduce)').matches
  let near=null,standing=0,lastRun=-1,lastUse=-1,lastObject,visiting
  const rot=$('arrow'),bearing=$('bearing'),use=$('use'),greeting=$('greeting')
  for(const id of ['music','street']){
    const key='aobazaka.'+id+'.v1',slider=$(id)
    if(!qa)try{
      const saved=localStorage.getItem(key)
      if(saved!==null)audio[id]=Number(saved)
    }catch{}
    slider.value=audio[id]
    put(id+'-value',audio[id]+'%')
    slider.oninput=()=>{
      audio[id]=slider.valueAsNumber
      put(id+'-value',audio[id]+'%')
      put('track',audio.track)
    }
    slider.onchange=()=>{
      if(!qa)try{localStorage.setItem(key,String(audio[id]))}catch{}
    }
  }
  const updateControls=()=>{
    all('[data-quality]').forEach(el=>active(el,el.dataset.quality===display.mode))
    $('umbrella').checked=world.ctx.umbrella.selected
    $('flow').checked=skyline.flow;$('steady').checked=steady;$('ambient').checked=!audio.muted
    all('[data-weather]').forEach(b=>active(b,Number(b.dataset.weather)===skyline.weather))
  }
  function time(){
    put('track',audio.track)
    put('clock',clockText(skyline.hour))
    const value=Math.floor(skyline.hour*60)
    if(value!==$('hours').valueAsNumber)$('hours').value=String(value)
  }
  if(touch)greeting.innerHTML='<span class="keys">左侧</span> 拖动行走 <i></i> <span class="keys">右侧</span> 滑动环顾'
  function fade(immediate=false){
    if(greeting.hidden)return
    clearTimeout(introTimer)
    if(immediate)greeting.hidden=true
    else{
      greeting.classList.add('fading')
      introTimer=setTimeout(()=>{greeting.hidden=true},780)
    }
  }
  function start(){
    if(!started){
      started=true;clearTimeout(introTimer)
      introTimer=setTimeout(()=>fade(),880)
    }
  }
  function show(){
    ui.hidden=false
    if(!hidden)ui.classList.add('on')
    clearTimeout(introTimer)
    introTimer=setTimeout(()=>fade(),7500)
  }
  function notice(msg,duration=2280){
    if(ui.hidden||hidden||view)return
    put('notice',msg);$('notice').classList.add('show')
    clearTimeout(noticeTimer)
    noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),duration)
  }
  // Keep the optional jump tool separate from continuous flight.
  $('fly-to').hidden=!qa
  const finder=viewfinder({walk,world,sky,notice,touch,$,put,on,active,qa,close:()=>togglePanel('')})
  function thumb(position){
    $('thumb').hidden=!position
    if(!position)return
    const [x,y,dx,dy]=position,thumb=$('thumb')
    thumb.style.left=x+'px';thumb.style.top=y+'px'
    thumb.firstElementChild.style.transform=`translate(${dx}px, ${dy}px)`
  }
  function redraw(){
    if(view!=='map')return
    const bg=charts[+east]??=geography(10,false,east)
    all('[data-district]').forEach(btn=>active(btn,(btn.dataset.district==='sea')===east))
    $('first-key').hidden=east
    $('chart').setAttribute('aria-label',(east?'水之宫':'青叶坂')+'地图，点击编号选择目的地')
    mapFace(bg,{selected:place.id,visited,feet:walk.observer,yaw:walk.yaw,route:plan,
      canvas:$('chart'),reveal:$('chart').clientWidth<452?1:0})
  }
  function choose(dest,idx=0){
    place=dest;point=idx;east=place.east
    $('pick').value=place.id
    put('num',two(place.index));put('where',place.name)
    put('area',place.area+'  ·  '+place.en)
    put('story',place.copy)
    const points=$('points')
    if(points.dataset.place!==place.id){
      points.dataset.place=place.id
      points.innerHTML=place.points.map(([name],i)=>`<button data-point="${i}">${name}</button>`).join('')
    }
    all('[data-point]').forEach(el=>active(el,Number(el.dataset.point)===idx))
    plan=world.nav.ride||walk.flying?null:travel.preview(walk.feet,place,point)
    if(walk.flying){
      const {x,y,z}=walk.observer,[px,pz,py]=place.points[point][1]
      put('length','直线 '+Math.round(Math.hypot(x-px,y-py,z-pz))+' 米')
    }else put('length',plan?plan.length<.8?'已在附近':'步行 '+Math.ceil(plan.length)+' 米':world.nav.ride?'乘车中':'请先移到路中')
    $('manual').disabled=$('lead').disabled=!plan
    redraw()
  }
  function stampPage(){
    put('stamp-amount',two(visited.size)+' / '+places.length)
    if(visited.size===places.length)put('stamp-intro','二十四景踏破。制作明信片时会附上走遍青叶坂和水之宫的纪念题字。')
    for(const el of all('[data-seal]')){
      const p=lookup(el.dataset.seal),marked=visited.has(p.id)
      el.classList.toggle('found',marked)
      el.setAttribute('aria-label',p.name+(marked?'，已盖章':'，待探索'))
      seal(el.firstElementChild,p,marked)
    }
  }
  function togglePanel(name){
    if(view==='photo'&&name!=='photo')serial++
    view=name;walk.pause(!!name)
    fade(true);$('notice').classList.remove('show')
    $('hud').hidden=!!name
    $('shade').hidden=!name;$('shade').dataset.view=name
    $('journal').hidden=name==='photo'
    $('photo').hidden=name!=='photo'
    if(!name){$('journal').blur();$('photo').blur();return}
    if(name==='photo'){$('photo').focus({preventScroll:true});return}
    all('[data-tab]').forEach(el=>active(el,el.dataset.tab===name))
    all('[data-page]').forEach(el=>el.hidden=el.dataset.page!==name)
    if(name==='map')choose(place,point)
    if(name==='stamp')stampPage()
    if(name==='air'){time();updateControls()}
    $('sheets').scrollTop=0
    $('journal').focus({preventScroll:true})
  }
  function open(){
    if(view){togglePanel('');return}
    if(guide.goal){place=guide.goal;point=guide.index}
    else if(place.east!==(walk.observer.x>91)){
      place=currentPlace(walk.observer)??lookup(walk.observer.x>91?'coast':'seven')
      point=0
    }
    onBoard=!walk.flying&&!!world.nav.ride
    togglePanel('map')
  }
  function photo(){
    const number=++serial
    togglePanel('photo')
    const picture=$('picture'),download=$('download'),share=$('share-photo')
    picture.hidden=download.hidden=share.hidden=true
    picture.removeAttribute('src')
    download.removeAttribute('href')
    shareFile=null
    put('photo-status','正在制作明信片…')
    const failed=()=>put('photo-status','明信片制作失败，请返回街头重试。')
    try{
      const {canvas,filename}=snapshot(source=>postcard(source,walk.observer,skyline,visited.size===places.length,walk.yaw))
      canvas.toBlob(blob=>{
        if(number!==serial)return
        if(!blob){failed();return}
        if(saveURL)URL.revokeObjectURL(saveURL)
        saveURL=URL.createObjectURL(blob)
        picture.src=download.href=saveURL
        download.download=filename
        picture.hidden=download.hidden=false
        put('photo-status',touchScreen?'也可以长按图片保存':'')
        if(touchScreen&&navigator.share&&navigator.canShare){
          try{
            const file=new File([blob],filename,{type:blob.type})
            if(navigator.canShare({files:[file]})){shareFile=file;share.hidden=false}
          }catch{/* File sharing may be restricted in embedded browsers. */}
        }
      },'image/png')
    }catch(error){
      console.warn('Postcard capture failed',error)
      failed()
    }
  }
  on('shutter',photo)
  on('share-photo',async()=>{
    if(!shareFile)return
    const number=serial
    try{await navigator.share({files:[shareFile]})}
    catch(error){
      if(number===serial&&error.name!=='AbortError')put('photo-status','无法分享，请长按图片保存或下载明信片。')
    }
  })
  all('[data-tab]').forEach(el=>el.onclick=()=>togglePanel(el.dataset.tab))
  all('[data-close]').forEach(el=>el.onclick=()=>togglePanel(''))
  $('shade').onclick=e=>{if(e.target===$('shade'))togglePanel('')}
  on('atlas',open)
  all('[data-district]').forEach(el=>el.onclick=()=>{
    east=el.dataset.district==='sea'
    redraw()
  })
  on('here',()=>{
    east=walk.observer.x>91
    redraw()
  })
  $('pick').onchange=e=>choose(lookup(e.target.value))
  $('points').onclick=e=>{
    const btn=e.target.closest('[data-point]')
    if(btn)choose(place,Number(btn.dataset.point))
  }
  on('prev',()=>choose(places[(place.index-2+places.length)%places.length]))
  on('following',()=>choose(places[place.index%places.length]))
  on('chart',e=>{
    const rect=$('chart').getBoundingClientRect()
    const dest=fromMap((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height,east)
    if(dest)choose(dest)
  })
  addEventListener('resize',()=>{if(view==='map')requestAnimationFrame(redraw)})
  all('[data-seal]').forEach(el=>el.onclick=()=>{
    place=lookup(el.dataset.seal);point=0
    togglePanel('map')
  })
  on('fly-to',()=>{togglePanel('');finder.jump(place,point)})
  function go(auto){
    if(walk.flying)return
    if(world.nav.ride){togglePanel('');notice('到站后可以开始步行');return}
    if(travel.begin(walk.feet,place,point,auto,plan)){
      togglePanel('')
      notice(auto?'自动带路 · '+(touch?'滑动屏幕接管':'P 暂停，移动键接管'):'跟随箭头前往 '+place.name)
    }
  }
  on('manual',()=>go(false));on('lead',()=>go(true))
  all('[data-tour]').forEach(el=>el.onclick=()=>{
    if(walk.flying)return
    if(world.nav.ride){togglePanel('');notice('到站后可以开始步行');return}
    if(travel.startTour(walk.feet,el.dataset.tour)){
      togglePanel('')
      notice(el.querySelector('b').textContent+' · '+(touch?'滑动屏幕接管':'P 暂停，移动键接管'))
    }else{
      togglePanel('');notice('请先走到空旷处再试')
    }
  })
  on('auto',()=>travel.toggle(walk.feet))
  on('end',travel.cancel)
  on('expose',photo)
  on('home',()=>{togglePanel('');walk.home()})
  all('[data-quality]').forEach(el=>el.onclick=()=>{
    display.set(el.dataset.quality)
    updateControls()
  })
  $('hours').oninput=e=>{
    skyline.flow=false
    $('flow').checked=false
    sky.hour((e.target.valueAsNumber+.001)/60,true);time()
  }
  $('umbrella').onchange=e=>{if(e.target.checked!==world.ctx.umbrella.selected)world.ctx.umbrella.run()}
  $('flow').onchange=e=>skyline.flow=e.target.checked
  $('steady').onchange=e=>steady=e.target.checked
  $('ambient').onchange=e=>audio.mute(!e.target.checked)
  all('[data-time]').forEach(el=>el.onclick=()=>sky.hour(times[Number(el.dataset.time)]))
  all('[data-weather]').forEach(el=>el.onclick=()=>{sky.weather(Number(el.dataset.weather));updateControls()})
  function trigger(){
    if(walk.flying||!object||object===lastObject&&skyline.elapsed-lastUse<.4)return
    lastObject=object;lastUse=skyline.elapsed
    if(object.id==='ride')travel.cancel()
    if(object.id==='scope')travel.override()
    object.run()
    if(object.id==='map'){open();return}
    if(object.id==='post'){photo();return}
    notice(object.tip)
  }
  on('use',trigger)
  function nextTrain(){
    if(view||walk.flying||$('next-train').hidden)return
    world.ctx.train.summon()
    $('next-train').hidden=true
  }
  on('next-train',nextTrain)
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
    if(e.code==='Tab'){
      const el=document.activeElement
      if(!view||el===$('journal')||el===$('photo')){
        e.preventDefault();open()
      }else{
        const buttons=all('#shade :is(button,select,a,input)').filter(b=>b.offsetWidth&&!b.disabled)
        if(e.shiftKey&&el===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}
        if(!e.shiftKey&&el===buttons.at(-1)){e.preventDefault();buttons[0]?.focus()}
      }
      return
    }
    if(e.code==='Escape'&&view){e.preventDefault();togglePanel('');return}
    if(e.code==='KeyM'){
      audio.mute(!audio.muted);updateControls()
      notice(audio.muted?'已静音':'声音已开启')
      return
    }
    if(view)return
    if(finder.key(e.code)){e.preventDefault();return}
    switch(e.code){
      case 'KeyE':trigger();break
      case 'KeyT':nextTrain();break
      case 'KeyN':sky.nextTime();break
      case 'KeyU':{
        const u=world.ctx.umbrella
        u.run();notice(u.selected?'透明伞 · 室外自动撑开':'已收起透明伞')
        break
      }
      case 'KeyG':sky.nextWeather();notice('天气 · '+weatherNames[skyline.weather]);break
      case 'KeyH':hidden=!hidden;ui.classList.toggle('on',!hidden);fade(true);break
      case 'KeyF':photo();break
      case 'KeyP':travel.toggle(walk.feet);break
      case 'KeyX':travel.cancel();break
      case 'F1':e.preventDefault();togglePanel('help');break
    }
  })
  function refreshAction(){
    const {x,y,z}=walk.feet
    object=null
    let best=Infinity
    for(const act of world.ctx.actions){
      if(act.enabled===false||world.nav.ride||act.id==='ride'&&guide.transfer)continue
      const d=Math.hypot(act.x-x,act.z-z)
      if(d<act.radius&&d<best&&Math.abs(y-act.y)<.59){object=act;best=d}
    }
    if(object){
      const title=use.lastElementChild
      if(title.textContent!==object.hint)title.textContent=object.hint
      if(!greeting.hidden)fade(true)
    }
    use.hidden=!object
    $('scope-view').hidden=!world.ctx.scope.active
  }
  function checkPlace(dt){
    if(world.nav.ride)return
    const next=currentPlace(walk.feet)
    if(next!==near){standing=0;near=next}
    if(!near||visited.has(near.id))return
    standing+=dt
    if(standing<.59)return
    visited.add(near.id)
    if(!qa)try{localStorage.setItem(KEY,JSON.stringify([...visited]))}catch{/* local to this walk */}
    if(visited.size===places.length)notice('二十四景踏破 · 两地印章已集齐',4200)
    else if(visiting!==near.id)notice('印章  '+two(visited.size)+' / '+places.length+'　'+near.name)
    visiting=null
  }
  function updateLead(){
    const active=!!guide.goal&&!world.nav.ride
    if(bearing.hidden===active)bearing.hidden=!active
    if(!active)return
    const run=guide.auto&&!guide.halted
    if(lastRun!==guide.counter){
      lastRun=guide.counter
      put('run-title',guide.goal.name)
      put('leg',guide.tour?(guide.leg+1)+' / '+guide.total:'')
      $('auto').innerHTML=ico(run?'pause':'resume')
      const action=run?'暂停带路':'自动带路'
      $('auto').setAttribute('aria-label',action)
      $('auto').title=action+' (P)'
    }
    const remain=guide.stopped?'待重新指路':guide.halted?'暂停':guide.delay>0?'已到达':Math.ceil(guide.meters)+' m'
    put('run-desc',guide.transfer&&!guide.halted?guide.prompt:travel.read()[0]+' · '+remain)
    rot.style.transform=`rotate(${guide.delay?0:guide.angle.toFixed(3)}rad)`
  }
  function transit(){
    const {x,z,y}=walk.feet
    const train=world.ctx.train,ride=world.nav.ride
    const inStation=y< -4.271&&z>22.741&&(x<34||x>181)
    $('next-train').hidden=!(inStation&&train.canSummon())
    const visible=!!ride||!guide.goal&&inStation
    const box=$('train-info')
    if(box.hidden===visible)box.hidden=!visible
    if(!visible)return
    const side=train.side,stop=train.stops[side]
    const target=ride?ride.target:side?'青叶坂':'水之宫'
    put('transit-title',(ride?'下一站　':'开往 ')+target)
    put('line-icon',ride?'Q':side?'15':'14')
    if(ride){
      const sec=train.stops[ride.to].remaining
      put('transit-note',train.station===ride.to?'正在开门':train.velocity<.1?'准备发车':'约 '+sec+' 秒到站')
    }else{
      const mode=stop.mode
      const stay=mode==='hold'
      const message=stay?train.boarded?'乘车或原路下车':'请走进车厢':
        mode==='dwell'||mode==='bell'?'车门已开 · 可上车':
        mode==='closing'?'即将发车':
        mode==='away'||mode==='arriving'||mode==='departing'?'列车约 '+stop.remaining+' 秒后到站':'列车开门中'
      put('transit-note',message)
    }
  }
  function frame(dt){
    if(ui.hidden)return
    if(view==='map'&&onBoard){
      if(!world.nav.ride){
        onBoard=false
        choose(place,point)
      }else if((skyline.elapsed*4|0)!==((skyline.elapsed-dt)*4|0))redraw()
    }
    if(view==='air')time()
    if(view)return
    if(walk.flying){finder.frame();return}
    refreshAction()
    checkPlace(dt)
    updateLead()
    transit()
  }
  Object.assign(handlers,{
    notice,arrive(p,title){visiting=p.id;notice(p.name+' · '+title)},
    steady:()=>steady,thumb,start,
    viewChanged(){
      if(view)togglePanel('')
      fade(true)
      object=near=null;standing=0
      world.ctx.scope.active=false
      use.hidden=bearing.hidden=$('train-info').hidden=$('next-train').hidden=$('scope-view').hidden=true
      $('walk-key').hidden=walk.flying
      finder.show()
    },
    reset(){travel.cancel();object=null;notice('青叶通 · 散步起点')}
  })
  addEventListener('hashchange',finder.restore)
  finder.restore()
  return {show,frame,open,photo,trigger,visited,get action(){return object?.id},get view(){return view},get steady(){return steady}}
}

