import {pointView,readView} from '../player/flight.js'
import './viewfinder.css'

export const flightControls=ico=>`
  <div id="trail-tools">
    <button class="hud-item" id="atlas" title="散步手帖 (Tab)" aria-label="打开散步手帖">${ico('book')}<span>手帖</span><kbd>Tab</kbd></button>
    <button class="hud-item" id="flight" hidden title="自由飞行 (V)" aria-pressed="false">${ico('plane')}<span id="flight-label">自由飞行</span><kbd>V</kbd></button>
    <button class="hud-item" id="shutter" hidden title="拍明信片" aria-label="拍明信片">${ico('camera')}</button>
  </div>
  <div id="viewfinder" hidden>
    <div id="flight-tools" class="hud-item" role="group" aria-label="自由飞行工具">
      <button id="slower" title="减速 (−)" aria-label="减速">−</button>
      <span id="speed" title="滚轮或加减键调速"></span>
      <button id="faster" title="加速 (+)" aria-label="加速">+</button>
      <button id="inspect" aria-pressed="false" title="显示机位与复制链接 (C)" aria-label="显示机位与复制链接">${ico('target')}<kbd>C</kbd></button>
      <button id="return-flight" title="返回起飞位置 (B)">返回<kbd>B</kbd></button>
    </div>
    <div id="readout" class="hud-item" hidden>
      <div><span id="axis"></span><span id="angles"></span></div>
      <button id="copy-view" title="复制含机位、时刻和天气的链接 (Y)">${ico('link')}复制机位</button>
      <input id="view-url" aria-label="机位链接" readonly hidden>
    </div>
    <span id="crosshair" aria-hidden="true"></span>
    <div id="lift" role="group" aria-label="升降">
      <button id="ascend" class="hud-item" aria-label="按住上升" title="按住上升 (E)">${ico('up')}<kbd>E</kbd></button>
      <button id="descend" class="hud-item" aria-label="按住下降" title="按住下降 (Q)">${ico('down')}<kbd>Q</kbd></button>
    </div>
  </div>`

// The view is disposable. A saved link restores a camera and the sky but
// never a journey, a stamp, a player position or a pending interaction.
export function viewfinder({walk,world,sky,notice,touch,$,put,on,active,qa,close}){
  const controls=walk.flight
  const url=$('view-url')
  let held=null,previousSpeed=0
  let armed=-Infinity,lastMark=-Infinity,marks=0
  // No first-run hint or permanent unlock. The inspection copy keeps a
  // single-key shortcut, and the regular town keeps its walking HUD.
  on('crest',()=>{
    if(walk.flying)return
    const now=performance.now()
    marks=now-lastMark<700?marks+1:1
    lastMark=now
    if(marks===3){marks=0;close();toggle()}
  })
  addEventListener('blur',()=>{armed=lastMark=-Infinity;marks=0})
  function frame(){
    if(previousSpeed!==controls.speed){
      previousSpeed=controls.speed
      put('speed',controls.speed+' m/s')
      $('faster').disabled=controls.atMax
      $('slower').disabled=controls.atMin
    }
    if($('readout').hidden)return
    const {x,y,z}=walk.eye
    const deg=angle=>(angle*180/Math.PI).toFixed(1)+'°'
    put('axis',`X ${x.toFixed(2)}  Y ${y.toFixed(2)}  Z ${z.toFixed(2)}`)
    put('angles',`转向 ${deg(Math.atan2(Math.sin(walk.yaw),Math.cos(walk.yaw)))}　俯仰 ${deg(walk.pitch)}`)
  }
  function show(){
    const free=walk.flying
    held=null
    url.hidden=true
    const label=free?'落地':'自由飞行'
    put('flight-label',label)
    $('flight').hidden=$('flight-help').hidden=!qa&&!free
    $('flight').title=label+' (V)'
    active($('flight'),free)
    $('viewfinder').hidden=!free
    $('tours').hidden=$('manual').hidden=$('lead').hidden=free
    $('fly-to').classList.toggle('primary',free)
    $('flight-note').hidden=!free
    if(free)frame()
  }
  function toggle(){
    if(walk.flying){land();return}
    if(!walk.fly()){notice('列车行驶中，请到站后再起飞');return}
    notice(touch?'左侧移动 · 右侧环顾 · 按住箭头升降 · 左上角落地':
      'WASD 飞行　E / Q 升降　滚轮调速　空格慢移　V 落地',4800)
  }
  function jump(place,index){
    const [name,at,aim]=place.points[index]
    if(!walk.fly(pointView(at,aim))){notice('请先下车');return}
    notice(place.name+' · '+name+(touch?'　点「落地」开始走':'　V 落地　B 返回'),3150)
  }
  function land(){
    if(!walk.flying)return
    if(world.nav.ride){notice('乘车中，可先返回车厢或等到站后落地');return}
    if(walk.exitFlight(true))notice('已落地 · 继续步行')
    else notice('脚下有阻挡或没有步道，请飞到空地上方，或'+(touch?'点「返回」':'按 B 返回'))
  }
  function inspect(){
    const panel=$('readout')
    panel.hidden=!panel.hidden
    active($('inspect'),!panel.hidden)
    url.hidden=true
    frame()
  }
  async function copy(){
    const link=new URL(location.href)
    link.hash=walk.link(sky.state)
    try{
      await navigator.clipboard.writeText(link.href)
      notice('已复制机位链接 · 包含时刻与天气')
    }catch{
      if(!walk.flying)return
      if($('readout').hidden)inspect()
      if(document.pointerLockElement)document.exitPointerLock?.()
      url.value=link.href;url.hidden=false
      url.focus();url.select()
      notice('浏览器限制了剪贴板，请手动复制所选链接')
    }
  }
  url.onclick=()=>url.select()
  url.onblur=()=>{url.hidden=true}
  const release=e=>{
    if(e.pointerId!==held)return
    held=null;controls.rise(0)
  }
  for(const [id,dy] of [['ascend',1],['descend',-1]]){
    const button=$(id)
    button.onpointerdown=e=>{
      if(e.button!==0||!walk.flying)return
      e.preventDefault()
      held=e.pointerId
      button.setPointerCapture(held)
      controls.rise(dy)
    }
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=release
    button.oncontextmenu=e=>e.preventDefault()
  }
  on('flight',toggle)
  function back(){
    if(walk.exitFlight())notice('已返回步行位置')
  }
  on('return-flight',back)
  on('inspect',inspect)
  on('copy-view',copy)
  on('slower',()=>controls.faster(-1))
  on('faster',()=>controls.faster(1))
  function key(code){
    if(code==='KeyV'){
      const now=performance.now()
      if(!qa&&!walk.flying&&now-armed>560){armed=now;return true}
      armed=-Infinity
      toggle()
      return true
    }
    armed=-Infinity
    if(!walk.flying)return false
    switch(code){
      case 'KeyC':inspect();break
      case 'KeyY':copy();break
      case 'KeyL':land();break
      case 'KeyB':back();break
      case 'Equal':case 'NumpadAdd':controls.faster(1);break
      case 'Minus':case 'NumpadSubtract':controls.faster(-1);break
      case 'KeyE':case 'KeyU':case 'KeyP':case 'KeyX':break
      default:return false
    }
    return true
  }
  function restore(){
    const pose=readView(location.hash)
    if(!pose||world.nav.ride)return
    if(pose.hour!==undefined){
      sky.state.flow=false
      sky.hour(pose.hour,true)
      sky.weather(pose.weather,true)
    }
    walk.fly(pose)
  }
  show()
  return {show,frame,jump,key,restore}
}
