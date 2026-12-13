import { box, cyl, group, paint, panel, rod, shade } from './kit.js'

const steel = '#83899b'
const iron = '#555669'
const pipe = '#b4bec4'
const porcelain = '#ebe7dd'
const halfPi = Math.PI / 2

function rooftop(parent) {
  box(parent, 4.05, .07, 5.15, 0, -.034, 0, '#adb9b2', false)
  for (let i = -2; i <= 2; i++) {
    box(parent, 3.87, .005, .018, 0, .003, i * 1.01, '#9caea7', false)
  }
  for (const side of [-1, 1]) {
    box(parent, 4.10, .2, .135, 0, .10, side * 2.5325, '#eee3d2', false)
    box(parent, .135, .2, 4.93, side * 1.9825, .10, 0, '#eee3d2', false)
    box(parent, 4.16, .08, .20, 0, .24, side * 2.53, '#f2ede2')
    box(parent, .20, .08, 4.86, side * 1.98, .24, 0, '#f2ede2')
    box(parent, 3.82, .06, .08, 0, .03, side * 2.43, '#909e98', false)
    box(parent, .08, .06, 4.78, side * 1.87, .03, 0, '#909e98', false)
  }

  // Rubber flashing around the service hatch, and its paired hinges.
  const hatch = group(parent, -1.05, 0, .44)
  box(hatch, 1.15, .06, .91, 0, .03, 0, '#7d8a88', false)
  box(hatch, 1.08, .09, .86, 0, .095, 0, steel)
  box(hatch, 1.02, .055, .80, 0, .155, 0, '#ced0c9')
  for (const z of [-.25, .25]) {
    box(hatch, .11, .06, .14, -.49, .18, z, iron, false)
  }
  box(hatch, .07, .045, .23, .40, .205, 0, steel, false)

  const vent = group(parent, -.1, 0, 1.98)
  shade(vent, .75, .75, 0, .004, 0, .35)
  cyl(vent, .21, .075, 0, .038, 0, steel, 12, false)
  cyl(vent, .135, .31, 0, .22, 0, pipe, 12, false)
  cyl(vent, .21, .18, 0, .43, 0, iron, 12, false)
  for (let i = 0; i < 10; i++) {
    const fin = group(vent, 0, .43, 0)
    fin.rotation.y = i * Math.PI / 5
    box(fin, .11, .20, .057, 0, 0, .199, pipe, false).rotation.z = -.24
  }
  cyl(vent, .23, .047, 0, .55, 0, '#dee2db', 12, false)

  const exhaust = group(parent, 1.12, 0, -1.95)
  for (const x of [0, .23]) {
    cyl(exhaust, .088, .055, x, .028, 0, steel, 8, false)
    cyl(exhaust, .055, .47, x, .27, 0, pipe, 8, false)
  }
  rod(exhaust, [-.025, .50, 0], [.253, .50, 0], .06, pipe)
}

function fanTexture() {
  return paint(300, 180, ctx => {
    ctx.fillStyle = '#e4e4df'
    ctx.fillRect(0, 0, 300, 180)
    ctx.save()
    ctx.translate(123, 90)
    function ring(r, stroke, width, fill) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      if (fill) {
        ctx.fillStyle = fill
        ctx.fill()
      }
      ctx.lineWidth = width
      ctx.strokeStyle = stroke
      ctx.stroke()
    }
    ring(79, '#787888', 4, '#bcc0c5')
    ring(72, '#373344', 4, '#4b495c')
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#777484'
      ctx.beginPath()
      ctx.moveTo(2, 4)
      ctx.bezierCurveTo(30, -30, 62, -35, 66, -16)
      ctx.lineTo(65, 10)
      ctx.quadraticCurveTo(31, 2, 0, 16)
      ctx.fill()
      ctx.rotate(2 * Math.PI / 5)
    }
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = '#353345'
      ctx.fillRect(-2, -76, 4, 76)
      ctx.rotate(Math.PI / 4)
    }
    for (let i = 26; i <= 70; i += 11) {
      ring(i, '#393548', 6)
      ring(i, '#b6bec6', 2.5)
    }
    ring(16, '#363346', 4, '#a7a6af')
    ring(7, '#777584', 3, '#e1dedf')
    ctx.restore()
    ctx.fillStyle = '#acadb7'
    ctx.fillRect(222, 0, 3, 180)
    ctx.fillRect(5, 16, 9, 146)
    ctx.fillStyle = '#39608a'
    ctx.fillRect(238, 18, 44, 13)
    ctx.fillStyle = '#e67849'
    ctx.fillRect(238, 34, 25, 6)
    ctx.fillStyle = '#848a93'
    for (let i = 0; i < 4; i++) ctx.fillRect(238, 106 + i * 8, 37, 3)
    for (const x of [23, 284]) for (const y of [8, 172]) ctx.fillRect(x, y, 4, 4)
  })
}

function condensers(parent) {
  const units = group(parent, .72, 0, .72)
  units.rotation.y = halfPi
  shade(units, 2.11, 1.32, 0, .004, 0, .37)
  const fan = fanTexture()
  const fins = paint(128, 80, ctx => {
    ctx.fillStyle = '#535569'
    ctx.fillRect(0, 0, 128, 80)
    ctx.fillStyle = '#8d95a0'
    for (let x = 3; x < 128; x += 5) ctx.fillRect(x, 0, 2, 80)
    ctx.fillStyle = '#bac3c9'
    for (let y = 3; y < 80; y += 18) ctx.fillRect(0, y, 128, 3)
  })
  for (const x of [-.667, .667]) {
    box(units, .185, .10, .76, x, .052, 0, '#8b9498')
    for (const z of [-.282, .282]) {
      box(units, .068, 1.81, .068, x, .975, z, steel, false)
      box(units, .12, .06, .12, x, .136, z, iron, false)
    }
  }
  for (const y of [.59, 1.49]) {
    box(units, 1.40, .066, .61, 0, y - .414, 0, steel)
    box(units, 1.27, .768, .49, 0, y, 0, '#e4e4df')
    panel(units, 1.26, .756, 0, y, .249, fan)
    panel(units, 1.13, .64, 0, y, -.249, fins, Math.PI)
    panel(units, .365, .53, -.639, y, 0, fins, -halfPi)
    box(units, .085, .26, .20, .672, y - .15, 0, '#b5b9c0', false)
    rod(units, [.70, y - .11, 0], [.846, y - .11, 0], .036, pipe)
  }
  rod(units, [.84, .073, 0], [.84, 1.39, 0], .038, pipe)
  rod(units, [.84, .074, 0], [1.83, .074, 0], .038, pipe)
}

function waterTank(parent) {
  const tank = group(parent, -.93, 0, -1.58)
  shade(tank, 2, 2, 0, .004, 0, .32)
  const blue = '#c9dbe1'
  for (const x of [-.49, .49]) {
    box(tank, .095, .09, 1.25, x, .49, 0, iron, false)
    for (const z of [-.50, .50]) {
      box(tank, .21, .11, .21, x, .055, z, '#9ca3a5')
      box(tank, .074, .385, .074, x, .284, z, iron, false)
      rod(tank, [x, .13, z], [x, .46, -z], .022, steel)
    }
  }
  box(tank, 1.22, 1.10, 1.22, 0, 1.08, 0, '#91a8b7')
  // Molded FRP panels. Use the same texture on all sides, including the
  // sections normally hidden from the default isometric camera.
  const frp = paint(80, 80, ctx => {
    ctx.fillStyle = blue
    ctx.fillRect(0, 0, 80, 80)
    ctx.strokeStyle = '#acbfc8'
    ctx.lineWidth = 2
    ctx.strokeRect(2, 2, 76, 76)
    ctx.beginPath()
    ctx.moveTo(8, 8)
    ctx.lineTo(72, 72)
    ctx.moveTo(8, 72)
    ctx.lineTo(72, 8)
    ctx.stroke()
    ctx.translate(0, 3)
    ctx.strokeStyle = '#e6eef2'
    ctx.stroke()
    ctx.fillStyle = '#96a8b5'
    for (const x of [5, 72]) for (const y of [2, 69]) ctx.fillRect(x, y, 3, 3)
  })
  for (let i = 0; i < 4; i++) {
    const side = group(tank)
    side.rotation.y = i * halfPi
    for (const x of [-.305, .305]) {
      for (const y of [.805, 1.355]) panel(side, .60, .54, x, y, .614, frp)
    }
  }
  const label = paint(160, 48, ctx => {
    ctx.fillStyle = '#dfeaec'
    ctx.fillRect(0, 0, 160, 48)
    ctx.fillStyle = '#4a6a7d'
    ctx.font = 'bold 36px sans-serif'
    ctx.fillText('受水槽', 42, 37)
    ctx.beginPath()
    ctx.moveTo(22, 6)
    ctx.bezierCurveTo(-21, 52, 65, 52, 22, 6)
    ctx.fill()
  })
  panel(tank, .72, .216, -.136, 1.31, .623, label)
  for (const x of [-.307, .307]) for (const z of [-.307, .307]) {
    box(tank, .602, .027, .602, x, 1.637, z, blue, false)
  }
  cyl(tank, .245, .04, 0, 1.677, 0, steel, 16, false)
  cyl(tank, .21, .035, 0, 1.715, 0, '#e3e8e7', 16, false)
  box(tank, .12, .035, .045, 0, 1.75, 0, iron, false)
  for (const z of [-.28, .12]) {
    rod(tank, [.745, .06, z], [.745, 1.79, z], .031, iron)
    rod(tank, [.745, 1.78, z], [.544, 1.78, z], .031, iron)
    rod(tank, [.54, 1.78, z], [.54, 1.64, z], .031, iron)
    rod(tank, [.744, .67, z], [.596, .67, z], .024, iron)
  }
  for (let i = 0; i < 7; i++) {
    rod(tank, [.745, .18 + i * .24, -.28], [.745, .18 + i * .24, .12], .022, steel)
  }
  rod(tank, [-.28, .55, .23], [-.28, .112, .23], .065, pipe)
  rod(tank, [-.28, .112, .23], [1.65, .112, .23], .065, pipe)
  cyl(tank, .104, .15, 1.65, .075, .23, steel, 10, false)
}

function televisionAerial(parent) {
  const mast = group(parent, -1.44, 0, 1.70)
  box(mast, .30, .15, .34, 0, .076, 0, '#92939a')
  cyl(mast, .035, 2.005, 0, 1.128, 0, iron, 8, false)
  for (const [x, z] of [[-.4, .6], [-.3, -.58], [.60, .20]]) {
    rod(mast, [x, .045, z], [0, 1.12, 0], .013, steel)
    box(mast, .09, .08, .085, x, .045, z, iron, false)
  }

  const aerial = group(mast, 0, 2.06, 0)
  aerial.rotation.y = .24
  rod(aerial, [-.53, 0, 0], [1.12, 0, 0], .021, iron)
  for (let i = 0; i < 10; i++) {
    const offset = -.48 + i * .17
    const width = .37 - i * .023
    rod(aerial, [offset, .012, -width], [offset, .012, width], .014, iron)
  }
  box(aerial, .16, .09, .13, .1, .023, 0, '#484457', false)
  box(aerial, .25, .077, .15, .85, .03, 0, '#373644', false)

  rod(mast, [0, 1.33, 0], [-.1, 1.33, .33], .035, iron)
  const dish = group(mast, -.10, 1.35, .36)
  dish.rotation.order = 'YXZ'
  dish.rotation.y = -.42
  dish.rotation.x = -.27
  cyl(dish, .31, .064, 0, 0, 0, steel, 16, false).rotation.x = halfPi
  cyl(dish, .289, .019, 0, 0, .037, porcelain, 16, false).rotation.x = halfPi
  rod(dish, [0, -.26, 0], [0, -.095, .345], .015, steel)
  box(dish, .071, .075, .132, 0, -.078, .353, iron, false)
}

export function makeRoof(parent) {
  rooftop(parent)
  waterTank(parent)
  condensers(parent)
  televisionAerial(parent)
}
