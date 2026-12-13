import {drawMaps} from './panorama-map.mjs'
import {readFile,writeFile,access} from 'node:fs/promises'
import assert from 'node:assert/strict'
const get=path=>readFile(path,'utf8')
const data=async path=>JSON.parse(await get(path))
const proof=await data('work/film/journey.json').catch(()=>data('verification/journey.json'))
const movie=await data('work/film/encoded.json').catch(()=>data('verification/movie.json'))
const grids=await data('renders/gallery/grids.json')
const style=await get('scripts/replay.css')
const client=await get('scripts/replay-client.js')
const {events,points,options,walked,riding}=proof,{sec,chapters}=movie
assert.equal(proof.frame/options.fps,sec)
assert.equal(proof.frame,movie.frames)
await access('renders/walk-720p.mp4')
const event=id=>events.find(o=>o.id===id)
const duration=sec
const mark=e=>[e.sec,...e.position,e.yaw]
const route=[mark(event('start')),...points.map(p=>p.slice(0,5)),mark(event('finish'))]
const clock=options.hour
const compact={...grids,clock,chapters,route,duration,on:event('ride').sec,off:event('alight').sec,walked,riding}
const pad=t=>String(t).padStart(2,'0')
const clockText=seconds=>[Math.trunc(seconds/60),Math.trunc(seconds%60)].map(pad).join(':')
const buttons=chapters.map(([s,title],i)=>`<button type="button" data-idx="${i}" data-sec="${s}">
 <time datetime="PT${s}S">${clockText(s)}</time><span>${title}</span><i aria-hidden="true">▶</i></button>`).join('\n')
const html=`<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>从山里去看海　·　青葉坂旅程回放</title>
<style>${style}</style>
</head><body>
<header><a class="brand" href="guide.html"><i>坂</i> 青葉坂 <span>散歩帖</span></a>
 <nav><a href="guide.html#spots">小镇图册</a><a href="../dist/index.html">进入 3D 世界　↗</a></nav>
</header>
<main>
 <div class="title">
  <h1>从山里去看海</h1>
  <p>山樱坂　<span></span>　青叶坂站 <b>Q14</b>　<span class="rail"></span>　水之宫站 <b>Q15</b>　<span></span>　白砂滨</p>
 </div>
 <div id="journey">
  <div class="scene">
   <video controls playsinline preload="metadata" poster="gallery/irori.jpg" aria-label="从山里去看海的连续第一人称录像">
    <source src="walk-720p.mp4" type="video/mp4">
   </video>
   <div id="failure" hidden>请将 walk-720p.mp4 和这个页面放在同一文件夹，再打开回放。</div>
  </div>
  <div class="chart">
   <canvas title="点击沿途路线跳转" id="locator" width="1024" height="864" aria-label="根据片中坐标绘制的人物位置、朝向、步行和乘车路线"></canvas>
   <div id="point-time" hidden aria-hidden="true"></div>
   <div class="badge"><span id="area">青叶坂</span><span id="mode">步行</span></div>
  </div>
 </div>
 <div class="metrics">
   <div class="location"><small id="num">01 / 11</small><strong id="loc" aria-live="polite">山里木屋 · 围炉</strong></div>
   <div><small>小镇时刻</small><strong id="day">04:03</strong></div>
   <div><small>步行</small><strong id="foot">0 m</strong></div>
   <div><small>乘车</small><strong id="rail">0 m</strong></div>
   <div><small>相对街面</small><strong id="level">+0.6 m</strong></div>
 </div>
 <section>
  <div class="section"><h2>沿途章节</h2><p>点选章节或地图上的路线即可跳转</p></div>
  <div id="chapters">${buttons}<a class="return" href="../dist/index.html">自己走一趟　↗</a></div>
 </section>
 <footer>
 <p>这段旅程从山屋围炉拍起，沿用游戏里的步行和列车。地图按每秒记录的位置和视角插值，里程为近似值。早晨的雨在乘车途中渐停。</p>
 <p>想自己走，在离线世界按 <kbd>Tab</kbd>，打开手帖「地图」并选择「从山里去看海」。会先从街角走去山屋，再沿片中的路线出发。</p>
 </footer>
</main>
<script>${drawMaps}\nconst pathData=${JSON.stringify(compact)};\n${client}</script>
</body></html>`
await writeFile('renders/journey.html',html)

