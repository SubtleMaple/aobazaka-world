import {flightControls} from './viewfinder.js'
import {vignette} from './vignette.js'
const drawings={
  plane:'<path d="M2 10.2 22 3l-6.9 18-4.4-7.3L2 10.2ZM10.7 13.7 22 3M10.7 13.7l-.8 5.4 3.2-1.5"/>',
  link:'<path d="m10.1 6.3 2.2-2.1a5.2 5.2 0 0 1 7.5 7.4l-3.6 3.6a5.2 5.2 0 0 1-7.4 0M13.9 17.7l-2.2 2.1a5.2 5.2 0 0 1-7.5-7.4l3.6-3.6a5.2 5.2 0 0 1 7.4 0"/>',
  target:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1"/>',
  up:'<path d="M5 13l7-7 7 7M5 19l7-7 7 7"/>',
  down:'<path d="M5 5l7 7 7-7M5 11l7 7 7-7"/>',
  book:'<path d="M3 5.2 9.3 3l5.6 2.2L21 3v15.8L14.9 21l-5.6-2.2L3 21zM9.3 3v15.8m5.6-13.6V21"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  pause:'<path stroke-width="3.5" d="M8.4 6v12m7.2-12v12"/>',
  resume:'<path d="M7 4.5 19 12 7 19.5z"/>',
  aim:'<path d="M12 3 20 20l-8-4-8 4Z" fill="currentColor"/>',
  next:'<path d="M9 6.5 14.5 12 9 17.5"/>',
  small:'<path d="M7 10 12 15 17 10"/>',
  back:'<path d="M15 6.5 9.5 12l5.5 5.5"/>',
  guide:'<path d="M3 12 21 3l-9 18-1.7-7.3z"/>',
  camera:'<path d="M3 7h4l1.5-2.5h7L17 7h4v12H3Z"/><circle cx="12" cy="12.5" r="3.8"/>',
  save:'<path d="M4 15v5h16v-5m-8-12v12M7.5 10.5 12 15l4.5-4.5"/>',
  dry:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  mist:'<path d="M3 12a4 4 0 0 1 4.2-4 5.15 5.15 0 0 1 10-.5A4.1 4.1 0 0 1 21 12M2 15h13m3 0h4M4 19h3m3 0h10"/>',
  rain:'<path d="M17 14h1a3.67 3.67 0 0 0-.53-7.3 5.7 5.7 0 0 0-10.8.6A3.4 3.4 0 0 0 6 14h1m2.8-1.5L8 18m6.2-5.5-2.7 8M17 17l-1 3"/>',
  dot:'<circle cx="12" cy="12" r="8.6"/><path d="M5.5 12h13M12 5.5v13"/>'
}
export const ico=name=>`<svg class="ico" width="22" height="22" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">${drawings[name]}</svg>`

const seal=`<svg class="crest" viewBox="0 0 44 44" aria-hidden="true">
  <circle fill="#bf4733" cx="24.8" cy="16.4" r="10.7"/>
  <g stroke="#f7efd9" stroke-width="2.35" stroke-linejoin="round">
    <path d="M-1 29 12 13 25 29 33 21 45 31v6H0Z" fill="#497867"/>
    <path d="m-3 32 10-9 12 4.9L34 15l13 17Z" fill="#224849"/>
    <path fill="none" d="M-1 34c9-7 19 5 28-1s12-2 18 1"/>
  </g>
  <path d="M1 37c8-5 16 5 26-1s11-2 16 0" fill="none" stroke="#224849" stroke-width="2"/>
</svg>`

const hints=[
  ['W A S D','行走与侧移'],['Shift / 空格','快走 / 放慢'],['← →  ·  I K','左右转向 · 抬头低头'],
  ['鼠标拖动','环顾四周'],['单击 / Esc','锁定 / 释放鼠标'],['R','回到起点'],
  ['Tab','打开或收起手帖'],['E','使用附近物件'],['P / X','切换带路 / 结束路线'],
  ['N / G','切换时段 / 天气'],['F / M','制作明信片 / 静音'],['H / U','切换界面 / 透明伞']
]
export const tours=[
  ['express','从山里去看海','木屋 · 便利店 · 搭乘青叶线 · 白砂滨',7],
  ['five','五景寻访','便利店 · 酒铺 · 花房 · 山里 · 地铁',9],
  ['river','水岸参道','站前 · 地下铁 · 翡翠川 · 八幡宫',6],
  ['lights','街灯与暖帘','拉面 · 小路 · 足汤 · 唱片 · 庭园',11],
  ['coast','乘着海风','花坂电车 · 咖啡 · 沙滩 · 渔港 · 灯塔',11]
]
export function letters(destinations){
  return `<div id="hud">
    <div id="scope-view" hidden><i></i></div>
    ${flightControls(ico)}
    <div class="hud-item" id="bearing" hidden>
      <div id="arrow">${ico('aim')}</div>
      <div class="lead"><div><b id="run-title"></b><small id="leg"></small></div><span id="run-desc"></span></div>
      <button id="auto" title="切换自动带路 (P)" aria-label="切换自动带路">${ico('pause')}</button>
      <button id="end" title="结束路线 (X)" aria-label="结束路线">${ico('close')}</button>
    </div>
    <div id="train-info" class="hud-item" hidden><span id="line-icon">Q</span><span class="lead"><b id="transit-title"></b><span id="transit-note"></span></span></div>
    <div id="info">
      <div id="notice" role="status"></div>
      <button class="hud-item" id="next-train" hidden><kbd>T</kbd>让下一班车立即到站</button>
      <button class="hud-item" id="use" hidden><kbd>E</kbd><span></span></button>
      <div id="greeting" class="hud-item"><span class="keys">W A S D</span> 行走 <i></i> 拖动环顾 <i></i> <span class="keys">Tab</span> 地图</div>
    </div>
    <div id="thumb" hidden><i></i></div>
  </div>
  <div id="shade" hidden>
    <section id="journal" role="dialog" aria-modal="true" aria-label="青叶坂散步手帖" tabindex="-1">
      <header>
        <div class="logo" id="crest">${seal}<div><b>青葉坂</b><small>AOBAZAKA</small></div></div>
        <nav>${[['map','地图'],['stamp','集章'],['air','光景'],['help','操作']].map(([name,label])=>`<button data-tab="${name}">${label}</button>`).join('')}</nav>
        <button class="cross" aria-label="收起手帖" title="收起 (Esc)" data-close>${ico('close')}</button>
      </header>
      <div id="sheets">
        <div data-page="map" id="fold">
          <div class="plate">
            <div id="district" role="group" aria-label="地图分页">
              <button data-district="town" aria-pressed="true">青叶坂 <small>01 – 16</small></button>
              <button data-district="sea" aria-pressed="false">水之宫 <small>17 – 24</small></button>
              <button id="here" title="查看当前所在街区" aria-label="当前街区">${ico('aim')} 我的位置</button>
            </div>
            <canvas id="chart" width="1560" height="1320" aria-label="点击地图编号选择目的地"></canvas>
            <div class="legend"><span>${ico('aim')}你在这里</span><span id="first-key"><i class="old"></i>五处原景</span><span><i class="more"></i>街坊</span><span id="walk-key"><i class="line"></i>步行路线</span></div>
          </div>
          <div class="leaf">
            <div class="selector">
              <button id="prev" title="上一个地点" aria-label="上一个地点">${ico('back')}</button>
              <div class="place">
                <div id="num"></div><h2 id="where"></h2>${ico('small')}
                <select title="选择目的地" id="pick" aria-label="选择目的地">${destinations.map(p=>`<option value="${p.id}">${String(p.index).padStart(2,'0')}　${p.name}</option>`).join('')}</select>
              </div>
              <button id="following" title="下一个地点" aria-label="下一个地点">${ico('next')}</button>
            </div>
            <div id="subtitle"><span id="area"></span><b id="length"></b></div>
            <p id="story"></p>
            <div id="points"></div>
            <div class="actions" id="journey">
              <button id="manual">${ico('guide')}指路</button>
              <button id="lead" class="primary">${ico('resume')}自动带路</button>
              <button id="fly-to" title="开发版定位工具，直接跳到所选机位">${ico('target')}定位机位</button>
            </div>
            <div id="flight-note" class="foot" hidden><h3>自由飞行</h3><p>飞行时可以越过屋顶，进屋请走门。点「落地」在脚下的空地开始散步，点「返回」回到起飞点。落地后即可互动、集章和使用自动带路。</p></div>
            ${vignette}
            <div id="tours"><h3>沿途漫步<span>多站自动带路</span></h3>
              ${tours.map(([name,title,desc,n])=>`<button data-tour="${name}"><div><b>${title}</b><small>${desc}</small></div><span>${n}站</span>${ico('next')}</button>`).join('')}
            </div>
          </div>
        </div>
        <div data-page="stamp" hidden class="open-page">
          <div class="page-title"><h2>町歩き <span>纪念印章</span></h2><b id="stamp-amount"></b></div>
          <p id="stamp-intro">走近各处景点即可盖章。点击印章，查看去那里的路线。</p>
          <div id="collection">${destinations.map(p=>`<button data-seal="${p.id}"><canvas width="220" height="220"></canvas><span>${p.short}</span></button>`).join('')}</div>
        </div>
        <div data-page="air" hidden class="open-page">
          <div class="page-title"><h2>光景</h2><b id="clock"></b></div>
          <input type="range" min="0" max="1439" value="1215" id="hours" aria-label="调整时刻">
          <div id="period">${['清晨','正午','黄昏','夜晚'].map((t,i)=>`<button data-time="${i}">${t}</button>`).join('')}</div>
          <div id="forecasts">${['晴','薄雾','雨'].map((t,i)=>`<button data-weather="${i}">${ico(['dry','mist','rain'][i])}${t}</button>`).join('')}</div>
          <div id="score">
            <small id="track"></small>
            ${[['music','配乐'],['street','环境']].map(([id,label])=>`<div><label for="${id}">${label}</label><input type="range" min="0" max="100" step="1" id="${id}"><output for="${id}" id="${id}-value"></output></div>`).join('')}
          </div>
          <div id="fidelity" role="group" aria-label="画面精度"><span>画面精度</span>
            <div>${[['auto','自动'],['fast','流畅'],['fine','精细']].map(([mode,name])=>`<button data-quality="${mode}">${name}</button>`).join('')}</div>
          </div>
          <div id="switches">${[['flow','时间流逝','一分钟走过一小时'],['ambient','全部声音','配乐、脚步与街区声响'],['steady','平稳行走','关闭走路时的镜头起伏'],['umbrella','透明伞','室外撑伞，走进屋檐下收起']].map(([name,title,desc])=>`<label><span>${title}<small>${desc}</small></span><input type="checkbox" id="${name}" role="switch"><i></i></label>`).join('')}</div>
          <button class="primary" id="expose">${ico('camera')}制作风景明信片</button>
        </div>
        <div data-page="help" hidden class="open-page">
          <div class="page-title"><h2>散步手帖 <span>青葉坂の歩き方</span></h2></div>
          <div id="controls">${hints.map(([key,desc])=>`<div><b>${key}</b><span>${desc}</span></div>`).join('')}</div>
          <div class="foot" id="flight-help" hidden><h3>自由飞行</h3><p>按 V 在脚下空地落地。WASD 沿视线移动，E 上升，Q 下降。滚轮或加减键调速，按住 Shift 加速，按住空格微移。触屏可按住右侧箭头升降。</p>
          <p>可以飞越屋顶，也可以经过门洞、沿楼梯进入车站。按 C 查看坐标，按 Y 复制机位链接。落地后可互动、集章。若脚下是屋顶或水面，按 B 返回起飞点。</p></div>
          <div class="foot"><h3>触屏漫游</h3><p>左半屏拖动行走，拉远加速。右半屏滑动环顾，点按左上角手帖查看地图。靠近物件时，点按下方提示即可互动。</p>
          <p>点左上角相机拍明信片。可下载图片，也可以长按预览图保存。</p></div>
          <div class="foot"><h3>步行与乘车</h3><p>在地图上方切换青叶坂和水之宫。点编号、地名或印章选目的地。自动带路会走过八幡隧道，按方向键或拖动画面可接管，按 P 继续前往当前一站。</p>
          <p>「从山里去看海」会带你走到站台、等车和乘车。途中可以环顾，到站后继续自动步行。</p>
          <p>自行乘车时，从青叶坂站 A1 或 A2 走下去，等列车开门，走进车厢按 E 乘车。途中可环顾四周，到站后从 B1 出站。回程也能在水之宫上车。</p></div>
          <div class="actions"><button id="home">回到起点</button><button class="primary" data-close>继续散步</button></div>
        </div>
      </div>
    </section>
    <section id="photo" hidden role="dialog" aria-modal="true" aria-label="制作风景明信片" tabindex="-1">
      <img id="picture" hidden alt="青叶坂风景明信片">
      <span id="photo-status" role="status"></span>
      <div class="actions">
        <button data-close>返回街头</button>
        <a id="download" hidden class="primary" download>${ico('save')}保存明信片</a>
        <button id="share-photo" hidden>分享</button>
      </div>
    </section>
  </div>`
}

