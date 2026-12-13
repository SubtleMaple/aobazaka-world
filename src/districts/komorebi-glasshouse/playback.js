// One normalised clock drives all joints. Pause, reverse and drag share a pose,
// including when a user changes direction halfway through the demonstration.
export function playback({assembly,redraw,quality,select,openView,restoreView}){
  const $=id=>document.getElementById(id)
  const viewer=$('viewer'), toggle=$('toggle'), deck=$('deck'), play=$('playback')
  const spread=$('spread'), percent=$('percent')
  const layers=[...document.querySelectorAll('[data-part]')]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let active=false, running=false, dir=1, clock=0, start=0, moving=false
  let value=0, selection='',hidden=new URLSearchParams(location.search).has('clean')
  const duration=4800
  const status=()=>{
    deck.hidden=!active
    toggle.setAttribute('aria-expanded',String(active))
    toggle.querySelector('span').textContent=active&&dir>0?'收合模型':'爆炸视图'
    const mode=running?'pause':value===1&&dir>0?'replay':'play'
    play.dataset.mode=mode
    play.title=({pause:'暂停',play:dir===1?'继续展开':'继续收合',replay:'重播动画'})[mode]
    play.setAttribute('aria-label',play.title)
    for(const el of layers)el.setAttribute('aria-pressed',String(selection===el.dataset.part))
    viewer.hidden=hidden
    viewer.dataset.state=running?(dir===1?'opening':'closing'):!active?'closed':selection|| (value===1?'expanded':'paused')
  }
  function update(v){
    value=Math.min(1,Math.max(0,v))
    assembly.place(value,selection)
    const amount=Math.round(value*1000)
    spread.value=amount
    spread.style.setProperty('--p',amount/10+'%')
    spread.setAttribute('aria-valuetext',Math.round(amount/10)+'%')
    percent.value=Math.round(amount/10)+'%'
    redraw()
  }
  function focus(id){
    if(id===selection)return
    if(id){running=false;dir=1}
    selection=id
    update(value)
    select(id)
    quality(running||moving)
    status()
  }
  function finish(){
    running=false
    if(dir===-1){
      active=false
      dir=1
      restoreView()
    }
    quality(moving)
    status()
    redraw()
  }
  function tick(now){
    if(!running)return
    const elapsed=Math.max(0,now-clock)
    update(start+dir*elapsed/duration)
    if(dir===1?value>=1:value<=0)finish()
  }
  function animate(direction){
    focus('')
    dir=direction
    if(!active){
      active=true
      openView()
    }
    if(reduced.matches||(dir<0&&value===0)){
      update(dir===1?1:0)
      finish()
      return
    }
    clock=performance.now()
    start=value
    running=true
    quality(true)
    status()
    redraw()
  }
  function toggleView(){animate(!active||dir===-1?1:-1)}
  function pause(){
    running=false
    quality(moving)
    status()
  }
  function playPause(){
    if(!active)return
    if(running){pause();return}
    focus('')
    if(value>=1&&dir>0)update(0)
    animate(dir)
  }
  function scrub(){
    if(!active)return
    if(running)pause()
    focus('')
    dir=1
    update(Number(spread.value)/1000)
    status()
  }
  spread.addEventListener('pointerdown',()=>{
    moving=true;pause()
  })
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])spread.addEventListener(ev,()=>{
    if(!moving)return
    moving=false;quality(running)
  })
  spread.addEventListener('input',scrub)
  toggle.addEventListener('click',toggleView)
  play.addEventListener('click',playPause)
  for(const el of layers)el.addEventListener('click',()=>focus(el.dataset.part))
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
    if(e.key.toLowerCase()==='e')toggleView()
    if(e.key==='Escape'&&active)animate(-1)
    if(e.key.toLowerCase()==='h'){hidden=!hidden;status();redraw()}
    if(e.code==='Space'&&active&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();playPause()
    }
  })
  // A pointer click on a button must not make the next space press click it again.
  viewer.addEventListener('click',e=>{if(e.detail>0)e.target.closest('button')?.blur()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()})
  status()
  return {tick,focus,get running(){return running},get active(){return active},
    get deckHeight(){return active?deck.offsetHeight:0}}
}

