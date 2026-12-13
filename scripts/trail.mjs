// Small optional illustrated route reader inside the offline field guide.
// Data is embedded during the book build. No fetch(), even on file://.
import {drawMaps} from './panorama-map.mjs'
import {readFile} from 'node:fs/promises'
const load=async file=>{
 try{return JSON.parse(await readFile(file,'utf8'))}
 catch(e){if(e.code==='ENOENT')return null;throw e}
}
const source=name=>readFile(new URL(name,import.meta.url),'utf8')
export async function trail(){
 const lines=await load('renders/gallery/walk-lines.json')
 if(!lines)return {html:'',button:'',code:'',style:''}
 const survey=await load('renders/gallery/aerial.json')
 const grid=await load('renders/gallery/grids.json')
 const config={routes:lines.routes,...grid,survey}
 const html=`<dialog id="trail" aria-labelledby="route-title">
  <div class="route-head">
   <h2 id="route-title"></h2>
   <div class="trace-tools">
    ${survey?' <div class="trace-nav" role="group" aria-label="底图"><button id="plan-view" aria-pressed="true">地图</button><button id="air-view" aria-pressed="false">鸟瞰</button><button id="lamp-view" aria-pressed="false">暮色</button></div>':''}
    <div class="trace-nav" role="group" aria-label="取景"><button id="fit-line" aria-pressed="true">全程</button><button id="follow-line" aria-pressed="false">跟随</button></div>
    <button type="button" id="quit-line" aria-label="关闭路线">✕</button>
   </div>
  </div>
  <div class="map-drawing"><canvas id="route-map" aria-label="标有起点和终点的步行示意图，点路线跳转"></canvas></div>
  <div class="trace-meta"><div id="osd"></div><small>虚线为地下或隧道路段　·　点路线或高度图定位</small></div>
  <div class="track"><canvas id="profile" aria-label="沿途相对街面高度，点按改变进度"></canvas></div>
  <div class="controls">
   <button type="button" id="play-line">演示</button>
   <input type="range" id="line-position" aria-label="行程进度" min="0" max="10000" step="1" value="0">
   <span id="trace-length"></span>
  </div>
 </dialog>`
 const code=`${drawMaps}\nconst trailData=${JSON.stringify(config)};\n${await source('trail-client.js')}`
 const style=await source('trail.css')
 const button='<button class="launch" type="button" id="open-line">查看步行路线　↗</button>'
 return {html,code,style,button}
}

