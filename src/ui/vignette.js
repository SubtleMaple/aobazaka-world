// Two ink colours, a warm sun and a single continuous skyline. On shorter
// screens the panorama shrinks into the rule separating the tour list.
function train(x){
  let windows=''
  for(let j=0;j<4;j++){
    const u=x+2+j*11
    windows+=`<path d="M${u} 43h2.8v8h-2.8zM${u+4} 43h5.6v5h-5.6z"/>`
  }
  return `<rect x="${x}" y="40" width="46" height="14" rx="1.6" fill="#467069"/>
    <path fill="#f7efd9" d="M${x} 50h46v2h-46z"/>
    <path fill="#c05237" d="M${x} 50h46v1h-46z"/>
    <g fill="#f7efd9">${windows}</g>
    <g fill="#33544d"><path d="M${x+4} 53h7v3h-7zm28 0h7v3h-7zM${x+3} 39h8v2h-8zm23 0h11v2h-11z"/></g>`
}
function roof(x,y,w){
  const path=`M${x} ${y}l${w*.31} -7h${w*.38}l${w*.31} 7z`
  return `<path fill="#9aa887" d="M${x+2} ${y}h${w-4}v16h-${w-4}z"/><path fill="#507564" d="${path}"/>
    <path fill="#fcf2d6" d="M${x+6} ${y+2}h6v3h-6zm8 0h5v3h-5z"/>`
}
function trees(start,end,phase){
  let xml=''
  for(let x=start;x<end;x+=7.2){
    const w=5.9+1.6*Math.sin(.84*x+phase)
    const h=7.7+12.1*Math.abs(Math.sin(.14*x+phase))
    xml+=`<path fill="${x%14>7?'#456c63':'#779273'}" d="M${x} 63l${w} -${h} ${w} ${h}z"/>`
  }
  return xml
}
export const vignette=`<div class="print" aria-hidden="true">
  <svg viewBox="0 0 350 64" preserveAspectRatio="xMidYMax meet" fill="none">
    <circle cx="256" cy="24.7" r="16.4" fill="#c05a3d"/>
    <path fill="#d8ceac" d="M0 39 31 26 51 31 84 21 109 29 137 29 160 35 188 27 216 19 233 24 254 30 279 20 290 23 333 17 350 28v32H0Z"/>
    <path fill="#a8b59a" d="M0 34 31 28 57 40 85 31 100 36 120 30 161 42 185 38 218 29 257 40 294 27 309 29 341 22 350 24v34H0Z"/>
    <path fill="#819e88" d="M0 43 43 36 86 55 97 46 127 40 159 52 172 49 185 54 248 40 260 42 305 38 329 27 350 30v28H0Z"/>
    <g stroke="#f8efd8" stroke-linecap="round"><path d="M222 23h38m-26 4h32m-18-8h38" stroke-width="2.1"/></g>
    <path stroke="#436759" stroke-linejoin="round" d="m119 23 4-1 3 2 2-2 4-.4m-26-5.5 4 1 2 2 3-1h3m86-6 3-.9 3 1.5 2.9-2.2h3"/>
    ${roof(15,41,36)}${roof(46,48,26)}${roof(297,42,32)}
    ${trees(-8,13,0)}${trees(62,109,4)}${trees(244,281,2)}${trees(322,351,6)}
    <g stroke="#244744" stroke-width="1.22"><path d="M95 63V22m-5 3h12m-12 3h12m56 32V26m-4 3h9m57 33V26m-5 3h10m58 31V24m-5 3h10"/>
    <path d="M40 17Q64 32 95 25Q125 32 158 29Q189 33 220 29Q252 33 283 27Q309 31 354 20" stroke-width=".69"/>
    <path d="M95 34H283" stroke-width=".7"/>
    <path d="m139 40-5-3 6-3 6 3-6 3m48 0-5-3 6-3 6 3-6 3" stroke-width=".8"/></g>
    ${train(109)}${train(156)}
    <path d="M0 57h350v4H0zM83 61h13v5H83zm62 0h12v5h-12zm59 0h12v5h-12zm67 0h10v5h-10z" fill="#2a504b"/>
    <path d="M0 58h350" stroke="#fcf0c8" stroke-width=".77"/>
    <path d="m0 60 29-3 35 0 20 8H0ZM241 64l21-7h51l37-5v13z" fill="#44685a"/>
  </svg>
</div>`

