import * as THREE from 'three'
import { box, cyl, group, paint, panel, solid, luminous, shade } from './kit.js'

const ink = '#323049', ivory = '#fff9ed', red = '#e33c30', blue = '#1187c9'
const left = -Math.PI / 2

function label(ctx, text, x, y, size, color, maxWidth = 512) {
  ctx.fillStyle = color
  ctx.font = `900 ${size}px "Arial Black", "Yu Gothic", "Meiryo", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y, maxWidth)
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

// The cylindrical highlights, pull tabs and price strips stay legible when
// viewed close up without putting hundreds of tiny objects behind the glass.
function drinks(cold) {
  const flavors = [
    ['#e93e34', '#fff6ce', 'C'], ['#2a8f50', '#e8f4b5', '茶'],
    ['#2185d4', '#fff9df', '水'], ['#ffc227', '#d54d20', '果'],
    ['#624139', '#f9ddad', 'B'], ['#faf4d7', '#3154a7', '乳'],
    ['#ee7ca0', '#fffcef', '桃'], ['#93dcda', '#1673ae', 'S'],
  ]
  const rows = cold
    ? [[2, 2, 7, 5, 5, 3], [0, 1, 1, 3, 6, 2], [4, 4, 5, 6, 0, 0]]
    : [[1, 1, 3, 2, 2, 0], [2, 6, 5, 1, 4, 4], [0, 0, 3, 7, 2, 5]]
  return paint(192, 180, ctx => {
    rows.forEach((row, index) => {
      const y = index * 60
      rect(ctx, cold ? '#d9f9ff' : '#fffee9', 0, y, 192, 60)
      rect(ctx, '#a3bcc9', 0, y, 192, 4)
      rect(ctx, '#605e70', 0, y + 42, 192, 18)
      rect(ctx, '#e2e4df', 0, y + 44, 192, 14)
      row.forEach((flavor, i) => {
        const x = i * 32, [base, accent, mark] = flavors[flavor]
        const bottle = [1, 2, 3, 7].includes(flavor)
        const top = y + (bottle ? 15 : 13)
        rect(ctx, '#a2b3bb', x + 7, top + 2, 21, 42 + y - top - 2)
        if (bottle) {
          rect(ctx, base, x + 10, y + 10, 12, 6)
          rect(ctx, accent, x + 10, y + 6, 12, 5)
          rect(ctx, base, x + 8, y + 13, 16, 3)
        } else {
          rect(ctx, '#989dad', x + 7, top - 2, 18, 3)
        }
        rect(ctx, base, x + 6, top, 20, y + 41 - top)
        rect(ctx, accent, x + 6, top + 3, 20, 2)
        rect(ctx, accent, x + 8, y + 35, 16, 2)
        label(ctx, mark, x + 16, y + 28, 12, accent, 14)
        rect(ctx, '#ffffff70', x + 8, top + 1, 3, y + 39 - top)
        rect(ctx, '#28174840', x + 22, top, 4, y + 41 - top)
        const hot = index === 2 && !cold
        rect(ctx, hot ? red : '#1779ad', x + 3, y + 44, 26, 7)
        label(ctx, hot ? 'HOT' : 'COLD', x + 16, y + 48, 7, ivory, 22)
        rect(ctx, '#555269', x + 7, y + 52, 18, 5)
        rect(ctx, hot ? '#fba453' : '#53ecff', x + 9, y + 52, 14, 3)
      })
    })
    ctx.fillStyle = '#ffffff2a'
    for (const start of [8, 48, 170]) {
      ctx.beginPath()
      ctx.moveTo(start, 0)
      ctx.lineTo(start + 19, 0)
      ctx.lineTo(start - 59, 180)
      ctx.lineTo(start - 78, 180)
      ctx.fill()
    }
  })
}

function logo(cold) {
  return paint(240, 48, ctx => {
    if (cold) {
      rect(ctx, '#1658a3', 0, 0, 240, 48)
      rect(ctx, '#47cee1', 0, 43, 240, 5)
      rect(ctx, '#fff499', 11, 12, 24, 24)
      rect(ctx, '#ffe460', 16, 7, 14, 34)
      label(ctx, 'レモンソーダ', 137, 25, 32, ivory, 188)
    } else {
      rect(ctx, red, 0, 0, 240, 48)
      label(ctx, '全品', 39, 26, 29, ivory, 62)
      label(ctx, '100', 134, 28, 54, '#fff27d', 117)
      label(ctx, '円', 214, 26, 36, ivory, 37)
    }
  })
}

function sidePoster(cold) {
  return paint(108, 264, ctx => {
    rect(ctx, cold ? blue : ivory, 0, 0, 108, 264)
    rect(ctx, cold ? '#124b91' : red, 0, 0, 108, 29)
    label(ctx, cold ? 'さわやか' : 'つめたい', 54, 16, 20, ivory, 100)
    const caption = cold ? 'ソーダ' : 'ラムネ'
    for (let i = 0; i < 3; i++) label(ctx, caption[i], 75, 63 + i * 51, 55, cold ? ivory : red, 56)
    const glass = cold ? '#fbd03e' : '#38bbaa'
    rect(ctx, glass, 18, 69, 16, 40)
    rect(ctx, glass, 13, 90, 26, 20)
    rect(ctx, glass, 9, 96, 34, 16)
    rect(ctx, glass, 14, 112, 24, 10)
    rect(ctx, glass, 9, 122, 34, 54)
    rect(ctx, '#ffc64c', 15, 65, 22, 9)
    rect(ctx, cold ? '#174989' : '#207077', 9, 132, 34, 31)
    label(ctx, cold ? '檸' : '涼', 26, 149, 23, ivory)
    rect(ctx, '#ffffff80', 14, 96, 6, 34)
    rect(ctx, '#235596', 0, 190, 108, 74)
    label(ctx, '天然水', 54, 211, 27, ivory)
    for (let i = 0; i < 7; i++) {
      rect(ctx, '#6ccbdd', i * 18, 232 - (i % 2) * 6, 18, 38)
      rect(ctx, '#439cc8', i * 18, 242 + (i % 2) * 6, 18, 24)
    }
  })
}

function machine(parent, x, cold) {
  const g = group(parent, x, 0, 0)
  const casing = cold ? '#36b4d9' : '#f9f4df'
  const frame = cold ? '#27619a' : '#9c9496'
  box(g, 1.11, .115, .68, 0, .0575, .40, '#545162')
  box(g, 1.24, 2, .75, 0, 1.1, .39, casing)
  box(g, 1.22, 1.96, .064, 0, 1.10, .785, casing)
  const sign = cold ? 1 : -1
  panel(g, .691, 1.86, sign * .623, 1.108, .39, sidePoster(cold), sign * Math.PI / 2)
  box(g, 1.159, .243, .033, 0, 1.925, .828, frame)
  luminous(panel(g, 1.133, .222, 0, 1.925, .847, logo(cold)), .62, '#fffdfa')
  box(g, 1.155, 1.046, .05, 0, 1.258, .837, frame)
  luminous(panel(g, 1.103, 1.006, 0, 1.258, .864, drinks(cold)), .86, cold ? '#e1ffff' : '#fff7e8', .12)
  // The service panel, coin return, illuminated total and recessed door.
  box(g, .346, .35, .035, .396, .526, .837, '#d9d9d4')
  box(g, .272, .085, .02, .396, .627, .862, ink, false)
  luminous(box(g, .133, .025, .008, .436, .632, .875, '#83f5cd', false), 1, '#dfffee')
  const slot = cyl(g, .064, .03, .48, .497, .864, '#797887', 12, false)
  slot.rotation.x = Math.PI / 2
  box(g, .014, .092, .007, .48, .497, .881, ink, false)
  box(g, .102, .046, .044, .321, .489, .867, '#f5a437', false)
  box(g, .69, .234, .045, -.205, .352, .834, '#535565')
  box(g, .62, .156, .01, -.205, .357, .858, ink, false)
  box(g, .60, .046, .011, -.205, .402, .865, '#696979', false)
  box(g, .61, .029, .026, -.205, .267, .868, '#aaa8ae', false)
  panel(g, .66, .157, -.21, .6, .821, paint(144, 35, ctx => {
    rect(ctx, cold ? ivory : red, 0, 0, 144, 35)
    label(ctx, cold ? 'S O D A' : '天然仕込み', 72, 19, 25, cold ? '#1379b9' : ivory, 134)
  }))
  box(g, .208, .092, .024, .402, .243, .831, frame, false)
  box(g, .157, .042, .015, .402, .244, .845, ink, false)
}

function bottleCrate(parent) {
  const g = group(parent, -.4, 2.1, .401)
  shade(g, 1.10, .80, 0, 0, 0)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const b = group(g, (i - 1.5) * .202, 0, (j - 1) * .188)
      const color = i === 2 ? '#386441' : '#74431e'
      cyl(b, .08, .32, 0, .177, 0, color, 8, false)
      cyl(b, .061, .055, 0, .36, 0, color, 8, false)
      cyl(b, .037, .116, 0, .437, 0, color, 8, false)
      cyl(b, .043, .028, 0, .495, 0, '#e9c153', 8, false)
    }
  }
  box(g, .891, .26, .641, 0, .135, 0, '#eea138')
  for (const y of [.034, .264]) box(g, .914, .048, .666, 0, y, 0, '#ffce49', false)
  for (const x of [-.41, .41]) box(g, .04, .23, .665, x, .15, 0, '#ffc942', false)
  const logo = paint(140, 32, ctx => {
    rect(ctx, '#ffbe39', 0, 0, 140, 32)
    label(ctx, 'カドビール', 70, 18, 25, '#922d29', 132)
  })
  panel(g, .745, .17, 0, .149, .322, logo)
  panel(g, .58, .14, -.447, .149, 0, logo, left)
}

function cat(parent) {
  const g = group(parent, 1.005, 2.1, .43)
  g.name='山田酒店・三毛'
  shade(g, 1.23, .85, 0, 0, .05)
  const cream = '#fff0d9', black = '#423945', orange = '#ee8731'
  // Loaf silhouette and offset patches across the back.
  box(g, .73, .277, .464, .091, .153, .002, cream)
  box(g, .66, .106, .402, .097, .306, 0, cream, false)
  box(g, .22, .225, .442, .015, .254, 0, orange, false)
  box(g, .201, .18, .414, .321, .277, 0, black, false)
  box(g, .135, .19, .372, .434, .14, 0, orange, false)
  // Tail curls round the paws.
  box(g, .16, .135, .332, .444, .086, .157, orange, false)
  box(g, .318, .133, .132, .293, .082, .29, black, false)
  box(g, .121, .138, .137, .303, .084, .29, orange, false)
  const tip=group(g,.159,.084,.29)
  tip.name='三毛・しっぽ'
  box(tip, .112, .123, .13, -.063, 0, 0, cream, false)
  for (const x of [-.419, -.154]) box(g, .134, .113, .213, x, .06, .25, cream)
  box(g, .271, .206, .269, -.199, .229, .154, cream, false)
  const head = group(g, -.284, .225, .192)
  head.name='三毛・頭'
  head.rotation.y = -.472
  head.rotation.z = -.06
  box(head, .46, .327, .347, 0, 0, 0, cream)
  box(head, .239, .085, .316, -.088, .137, 0, orange, false)
  box(head, .128, .076, .361, .15, .139, 0, black, false)
  for (const s of [-1, 1]) {
    const fur = s === 1 ? black : orange
    box(head, .133, .122, .122, .16*s, .198, .05, fur, false)
    box(head, .077, .073, .088, .184*s, .273, .05, fur, false)
    box(head, .069, .052, .02, .16*s, .211, .113, '#f29b87', false)
  }
  const face=panel(head, .46, .327, 0, 0, .183, paint(46, 33, ctx => {
    rect(ctx, cream, 0, 0, 46, 33)
    rect(ctx, orange, 0, 0, 21, 6)
    rect(ctx, orange, 0, 6, 17, 4)
    rect(ctx, orange, 0, 10, 9, 3)
    rect(ctx, black, 31, 0, 15, 7)
    rect(ctx, black, 35, 7, 11, 5)
    for (const x of [11, 35]) {
      rect(ctx, ink, x-5, 15, 10, 3)
      rect(ctx, ink, x-3, 17, 6, 2)
      rect(ctx, '#edab92', x-5, 21, 10, 3)
    }
    rect(ctx, '#9e514c', 21, 19, 4, 3)
    rect(ctx, ink, 20, 23, 6, 2)
  }))
  face.name='三毛・顔'
}

function recycling(parent) {
  const g = group(parent, -1.333, 0, .434)
  const shell = '#e4e0d4', steel = '#9296aa'
  box(g, .541, .09, .546, 0, .045, 0, steel)
  box(g, .595, .866, .574, 0, .487, 0, shell)
  // Wedge supports a sloped lid facing the street.
  const section = new THREE.Shape()
  section.moveTo(-.287, .919)
  section.lineTo(-.287, .952)
  section.lineTo(.287, 1.209)
  section.lineTo(.287, .919)
  section.closePath()
  const mesh = solid(g,
    new THREE.ExtrudeGeometry(section, { depth: .587, bevelEnabled: false }),
    -.2935, 0, 0, steel, false
  )
  mesh.rotation.y = Math.PI / 2
  const lid = group(g, 0, 1.08, 0)
  lid.rotation.x = .42
  box(lid, .621, .045, .665, 0, 0, 0, '#b8bcca')
  for (const x of [-.146, .146]) {
    cyl(lid, .12, .017, x, .029, 0, '#f4f2e4', 16, false)
    cyl(lid, .097, .019, x, .035, 0, ink, 16, false)
  }
  const decal = paint(96, 91, ctx => {
    rect(ctx, '#218e7d', 0, 0, 96, 91)
    label(ctx, '♻', 48, 35, 64, ivory)
    label(ctx, '空き缶', 48, 76, 23, ivory)
  })
  panel(g, .424, .405, 0, .626, .29, decal)
  panel(g, .406, .383, -.299, .613, 0, decal, left)
  box(g, .547, .026, .582, 0, .185, 0, steel, false)
}

export function makeVending(parent) {
  shade(parent, 3.93, 1.37, 0, 0, .45)
  machine(parent, -.27, false)
  machine(parent, 1.005, true)
  bottleCrate(parent)
  cat(parent)
  recycling(parent)
}
