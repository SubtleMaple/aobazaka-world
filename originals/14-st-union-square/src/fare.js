import * as THREE from 'three'
import { group, box, cyl, rod, mesh, panel, paint, metal, lamp, glow, M } from './kit.js'

const PI = Math.PI
const dark = '#0a0d11'
const white = '#fffef6'
const blue = '#0456a0'
const gold = '#fecb39'
const aqua = '#23bbae'

function rect(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function text(c, message, x, y, size, color = white, align = 'center', weight = 700, width = 3000) {
  c.fillStyle = color
  c.font = weight + ' ' + size + 'px Arial, Helvetica, sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(message, x, y, width)
}

function disc(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, 2 * PI)
  c.fill()
}

function line(c, color, width, ...pts) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  for (let i = 0; i < pts.length; i += 2) {
    if (i === 0) c.moveTo(pts[i], pts[i + 1])
    else c.lineTo(pts[i], pts[i + 1])
  }
  c.stroke()
}

function faceButton(p, x, y, z, r, mat, segments = 12) {
  const m = cyl(p, r, .007, x, y, z, mat, segments)
  m.rotation.x = PI / 2
  return m
}

function readerTexture() {
  return paint(240, 288, c => {
    rect(c, 0, 0, 240, 288, '#131820')
    rect(c, 2, 55, 236, 174, '#093457')
    text(c, 'OMNY', 120, 30, 41)
    text(c, 'TAP HERE', 120, 256, 27, aqua)
    c.lineCap = 'round'
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = i === 3 ? aqua : white
      c.lineWidth = 9
      c.beginPath()
      c.arc(43, 143, 42 + i * 29, -.53, .53)
      c.stroke()
    }
    rect(c, 9, 61, 23, 6, aqua)
    rect(c, 209, 61, 23, 6, aqua)
  })
}

function directionTexture(inService) {
  return paint(160, 160, c => {
    rect(c, 0, 0, 160, 160, '#070a0a')
    if (inService) {
      line(c, '#65ff92', 18, 80, 136, 80, 27)
      line(c, '#65ff92', 18, 31, 79, 80, 24, 129, 79)
    } else {
      disc(c, 80, 80, 58, '#ed402d')
      rect(c, 38, 71, 84, 19, white)
    }
    for (let i = 0; i < 160; i += 6) {
      rect(c, i, 0, 1, 160, '#05081096')
      rect(c, 0, i, 160, 1, '#05081096')
    }
  })
}

// Three perpendicular bars on a spindle inclined down into the lane.
function tripod(p) {
  const shaft = [.248, .797, -.048]
  rod(p, [.115, .985, -.048], shaft, .113, M.iron, 20)
  rod(p, [.219, .838, -.048], [.271, .764, -.048], .116, M.steel, 20)
  for (const [dx, dy, dz] of [[1, 0, 0], [0, -.7071, -.7071], [0, -.7071, .7071]]) {
    const at = t => [shaft[0] + dx * t, shaft[1] + dy * t, shaft[2] + dz * t]
    rod(p, at(.042), at(.151), .044, M.iron, 14)
    rod(p, at(.145), at(.557), .022, M.chrome, 14)
    rod(p, at(.535), at(.563), .0228, M.rubber, 12)
  }
}

function turnstiles(p) {
  const reader = readerTexture()
  const status = [directionTexture(false), directionTexture(true)]
  const trim = metal('#747b7e', .33)
  const jacket = metal('#adb0ae', .42)
  const leds = [lamp('#e22b1b', 1.65), lamp('#48e892', 1.78)]
  for (let i = 0; i < 5; i++) {
    const gate = group(p, 6.417 + i * 1.025, 0, -1.32)
    const active = i > 0
    const open = i === 1 || i === 2 || i === 4
    box(gate, .348, .048, 1.385, 0, .024, 0, M.iron, .009)
    box(gate, .29, .121, 1.31, 0, .101, 0, M.black, .008)
    for (const sign of [-1, 1]) {
      for (const end of [-1, 1]) cyl(gate, .013, .012, sign * .157, .049, end * .604, M.chrome, 6)
    }
    box(gate, .292, .809, 1.277, 0, .538, 0, trim, .023)
    // Separate service panels with visible recesses, fasteners and vents.
    for (const sign of [-1, 1]) {
      for (const end of [-1, 1]) {
        box(gate, .015, .705, .565, sign * .15, .524, end * .305, jacket, .003)
        for (let j = 0; j < 4; j++) {
          box(gate, .003, .009, .192, sign * .158, .232 + j * .021, end * .305, M.iron)
        }
        box(gate, .013, .817, .041, sign * .144, .544, end * .59, M.chrome)
      }
      box(gate, .251, .75, .016, 0, .535, sign * .638, M.steel, .004)
      const side = group(gate, 0, 0, sign * .648)
      if (sign < 0) side.rotation.y = PI
      box(side, .216, .232, .021, 0, .77, .003, M.rubber, .008)
      const direction = sign > 0 ? open : i < 4
      panel(side, .155, .155, 0, .765, .0146, status[+direction], 0, 0, 1.4)
      box(side, .146, .022, .008, 0, .567, .001, M.iron)
      for (const x of [-.088, .088]) faceButton(side, x, .217, .003, .008, M.chrome, 6)
    }
    box(gate, .319, .025, 1.337, 0, .953, 0, M.rubber, .006)
    box(gate, .324, .096, 1.377, 0, 1.009, 0, M.steel, .025)
    box(gate, .291, .009, .022, 0, .997, .689, leds[+open])
    box(gate, .176, .012, .203, .012, 1.057, -.503, trim, .004)
    if (i < 4) tripod(gate)
    if (!active) continue
    // A MetroCard swipe rail alongside a modern angled contactless reader.
    box(gate, .09, .031, .679, -.096, 1.059, -.034, M.iron, .009)
    box(gate, .014, .005, .636, -.109, 1.075, -.03, M.rubber)
    box(gate, .016, .006, .576, -.074, 1.075, -.031, gold)
    box(gate, .125, .132, .157, .022, 1.119, .398, M.black, .018)
    const screen = group(gate, .019, 1.211, .429)
    screen.rotation.x = -.84
    box(screen, .225, .261, .078, 0, 0, 0, M.rubber, .02)
    box(screen, .212, .247, .027, 0, 0, .033, M.black, .012)
    panel(screen, .183, .217, 0, 0, .0475, reader, 0, 0, .58)
    box(screen, .093, .007, .006, 0, .116, .047, leds[+open])
  }
}

// Bent sheet-steel guard bands concentric with the moving rotor.
function band(p, r, from, to, y, h, mat) {
  const s = new THREE.Shape()
  s.absarc(0, 0, r, from, to, false)
  s.absarc(0, 0, r - .04, to, from, true)
  s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, {depth: h, curveSegments: 18, bevelEnabled: false})
  geo.rotateX(-PI / 2)
  mesh(p, geo, 0, y - h / 2, 0, mat)
}

function exitCage(p) {
  const cage = group(p, 12.135, 0, -1.34)
  const enamel = metal('#262829', .4, .58)
  const axle = metal('#444849', .35, .72)
  const halfAngle = .90, radius = 1.024
  for (const axis of [0, PI]) {
    for (const [y, h] of [[.067, .079], [1.106, .044], [2.192, .112]]) {
      band(cage, radius, axis - halfAngle, axis + halfAngle, y, h, enamel)
    }
    for (let i = 0; i <= 15; i++) {
      const t = axis - halfAngle + 2 * halfAngle * i / 15
      const x = Math.cos(t), z = -Math.sin(t)
      const end = i === 0 || i === 15
      const post = box(cage, end ? .072 : .029, 2.18, end ? .065 : .03, x, 1.117, z, enamel)
      post.rotation.y = t
      if (!end) continue
      box(cage, .169, .043, .169, x, .022, z, M.iron, .006)
      for (const s of [-1, 1]) cyl(cage, .011, .018, x + .058 * s, .047, z + .053, M.chrome, 6)
    }
  }
  // A comb of stationary tines interlocks with three banks of moving tines.
  cyl(cage, .117, .086, 0, .044, 0, axle, 20)
  cyl(cage, .072, 2.238, 0, 1.152, 0, axle, 20)
  box(cage, .086, 2.13, .083, -.972, 1.113, 0, enamel)
  for (let i = 0; i < 14; i++) {
    const y = .159 + .143 * i
    for (let n = 0; n < 3; n++) {
      const a = .302 + n * 2 * PI / 3
      rod(cage, [0, y, 0], [.89 * Math.cos(a), y, .89 * Math.sin(a)], .018, axle, 10)
    }
    rod(cage, [-.975, y + .0715, 0], [-.138, y + .0715, 0], .017, enamel, 10)
  }
  for (const z of [-.789, .789]) {
    box(cage, 1.38, .141, .086, 0, 2.183, z, enamel, .006)
  }
  box(cage, 2.012, .09, .109, 0, 2.244, 0, M.iron, .007)
  box(cage, .412, .151, 1.604, 0, 2.276, 0, enamel, .009)
  box(cage, .33, .017, 1.434, 0, 2.356, 0, M.iron, .005)
  cyl(cage, .14, .038, 0, 2.379, 0, axle, 20)
  for (const x of [-.142, .142]) for (const z of [-.605, .605]) {
    cyl(cage, .012, .018, x, 2.367, z, M.chrome, 6)
  }
  const tex = paint(480, 96, c => {
    rect(c, 0, 0, 480, 96, dark)
    rect(c, 6, 6, 151, 84, '#bf2921')
    text(c, 'Exit', 80, 53, 58)
    text(c, 'Only', 256, 53, 57)
    text(c, '↑', 420, 41, 81)
  })
  box(cage, 1.157, .258, .068, 0, 2.164, .828, M.black, .008)
  panel(cage, 1.122, .224, 0, 2.164, .864, tex, 0, 0, .14)
  // A narrow stainless return closes the gap beside the last lane.
  for (const x of [10.733, 11.115]) {
    cyl(p, .032, 1.019, x, .517, -1.34, M.steel, 12)
    cyl(p, .071, .04, x, .02, -1.34, M.iron, 12)
  }
  for (const y of [.229, .605, 1.013]) rod(p, [10.65, y, -1.34], [11.155, y, -1.34], .023, M.chrome)
}

function kioskArt(isOmny) {
  const header = paint(640, 152, (c, w, h) => {
    rect(c, 0, 0, w, h, isOmny ? dark : gold)
    if (isOmny) {
      text(c, 'OMNY', 29, 78, 108, white, 'left', 800)
      rect(c, 391, 32, 7, 90, aqua)
      text(c, 'Buy a card', 425, 59, 30, white, 'left')
      text(c, 'or reload', 425, 99, 30, white, 'left')
    } else {
      c.save()
      c.transform(1, 0, -.16, 1, 9, 0)
      text(c, 'MetroCard', 285, 86, 105, blue, 'center', 800, 487)
      c.restore()
      disc(c, 573, 77, 49, blue)
      text(c, 'MTA', 573, 81, 37, white, 'center', 800, 74)
    }
  })
  const screen = paint(416, 334, (c, w, h) => {
    rect(c, 0, 0, w, h, isOmny ? '#163542' : '#134291')
    rect(c, 0, 0, w, 8, isOmny ? aqua : gold)
    text(c, isOmny ? 'Hello.' : 'Welcome', w / 2, 71, 60)
    text(c, 'Touch to begin', w / 2, 139, 29, white, 'center', 400)
    for (let i = 0; i < 3; i++) {
      rect(c, 24 + i * 126, 207, 113, 53, isOmny ? aqua : gold)
      text(c, ['English', 'Español', '中文'][i], 81 + i * 126, 235, 20, dark)
    }
    text(c, 'More languages  ›', w / 2, 298, 18, white, 'center', 400)
  })
  const badge = paint(320, 76, (c, w, h) => {
    rect(c, 0, 0, w, h, dark)
    for (let i = 0; i < 3; i++) {
      rect(c, 7 + i * 104, 6, 97, 64, [white, '#b32118', '#1775b7'][i])
      text(c, ['VISA', 'Debit', 'AMEX'][i], 56 + i * 104, h / 2, 25, !i ? blue : white)
    }
  })
  return {header, screen, badge}
}

function vendingMachine(p, x, omny) {
  const g = group(p, x, 0, -5.965)
  const art = kioskArt(omny)
  const main = metal(omny ? '#254955' : '#124d85', .437, .275)
  const accent = omny ? aqua : gold
  const panelMetal = metal('#8a9499', .44, .73)
  // Flat pedestal, locked chassis, articulated front panel and edge trims.
  box(g, .903, .14, .681, 0, .07, 0, M.iron, .015)
  box(g, .968, 1.976, .701, 0, 1.118, 0, panelMetal, .019)
  box(g, .925, 1.882, .049, 0, 1.106, .37, M.rubber, .007)
  box(g, .906, .494, .067, 0, .418, .389, main, .008)
  box(g, .907, 1.057, .064, 0, 1.23, .398, main, .007)
  box(g, .993, .278, .796, 0, 1.927, .045, main, .021)
  panel(g, .951, .226, 0, 1.929, .446, art.header, 0, 0, .21)
  for (const s of [-1, 1]) {
    box(g, .052, 1.667, .089, s * .456, .962, .401, M.steel, .009)
    for (let j = 0; j < 9; j++) {
      box(g, .003, .015, .373, s * .485, .256 + j * .035, -.051, M.iron)
    }
  }
  for (let j = 0; j < 7; j++) box(g, .32, .013, .004, -.168, .275 + j * .032, .423, M.iron)
  faceButton(g, .362, .548, .425, .029, M.steel)
  faceButton(g, .362, .548, .432, .013, M.rubber)
  box(g, .759, .021, .019, 0, 1.759, .446, lamp('#e9f0fd', 1.29), .003)
  // Recessed touch screen and card reader.
  const monitor = group(g, -.147, 1.411, .46)
  monitor.rotation.x = -.125
  box(monitor, .495, .435, .089, 0, 0, 0, M.iron, .019)
  box(monitor, .449, .382, .043, 0, 0, .04, M.rubber, .013)
  panel(monitor, .406, .328, 0, 0, .063, art.screen, 0, 0, .47)
  box(g, .228, .677, .049, .274, 1.304, .456, M.steel, .009)
  box(g, .193, .087, .057, .274, 1.535, .506, M.black, .009)
  box(g, .169, .021, .009, .274, 1.536, .537, accent)
  box(g, .143, .01, .006, .274, 1.535, .545, M.rubber)
  panel(g, .189, .045, .274, 1.436, .482, art.badge)
  box(g, .156, .196, .031, .274, 1.289, .49, M.black, .007)
  for (let i = 0; i < 12; i++) {
    box(g, .032, .024, .012, .228 + .045 * (i % 3), 1.348 - Math.floor(i / 3) * .039, .507, i === 11 ? aqua : panelMetal)
  }
  faceButton(g, .271, 1.078, .49, .055, M.iron, 18)
  faceButton(g, .271, 1.078, .499, .031, M.chrome, 16)
  box(g, .012, .052, .003, .271, 1.078, .504, M.rubber)
  // Receipt printer, payment slot and lower ticket tray.
  box(g, .431, .103, .05, -.146, 1.085, .462, M.iron, .009)
  box(g, .361, .056, .027, -.146, 1.088, .491, accent, .005)
  box(g, .304, .018, .009, -.146, 1.087, .509, M.rubber)
  box(g, .618, .176, .052, -.047, .812, .449, panelMetal, .012)
  box(g, .55, .121, .042, -.047, .819, .481, M.black, .012)
  box(g, .571, .029, .117, -.047, .746, .514, M.steel, .009)
  box(g, .53, .011, .015, -.047, .759, .567, accent)
  box(g, .261, .011, .011, -.043, .86, .508, lamp('#e4e8ea', .8))
}

function transferMap(p) {
  const art = paint(560, 862, (c, w, h) => {
    rect(c, 0, 0, w, h, '#f4f2e9')
    rect(c, 0, 0, w, 124, dark)
    text(c, '14 St–Union Sq', 28, 43, 51, white, 'left')
    text(c, 'Subway and neighborhood map', 29, 95, 24, white, 'left', 400)
    c.save()
    c.beginPath()
    c.rect(17, 145, w - 34, 508)
    c.clip()
    rect(c, 0, 120, w, 580, '#efeee9')
    c.translate(281, 413)
    c.rotate(-.24)
    for (let i = -9; i <= 9; i++) {
      for (let j = -5; j <= 5; j++) {
        rect(c, j * 98, i * 51, 84, 37, '#d5d2cb')
      }
    }
    rect(c, -91, -144, 94, 181, '#a5c68e')
    line(c, '#23804d', 13, 41, -330, 41, 20, -53, 114, -53, 375)
    line(c, '#dfb122', 14, -215, -336, -215, -69, -63, 83, -63, 328)
    line(c, '#8d95a2', 12, -435, 61, 395, 61)
    line(c, dark, 27, -80, 61, 33, 61)
    for (const x of [-79, -35, 8, 32]) disc(c, x, 61, 9, white)
    text(c, 'UNION', -45, -64, 17, '#40604c')
    text(c, 'SQUARE', -45, -41, 17, '#40604c')
    text(c, '14 St', 158, 30, 26, dark)
    text(c, 'You are here', 133, 100, 21, dark)
    c.restore()
    text(c, 'Subway connections', 25, 698, 28, dark, 'left')
    for (const [i, ch] of [...'456LNQRW'].entries()) {
      const x = 52 + i * 65
      disc(c, x, 770, 27, i < 3 ? '#008956' : i === 3 ? '#898d97' : gold)
      text(c, ch, x, 771, 34, i < 4 ? white : dark)
    }
    rect(c, 0, h - 22, w, 22, dark)
  })
  const frame = group(p, 9.492, 1.482, -6.29)
  box(frame, .987, 1.491, .075, 0, 0, 0, M.black, .007)
  panel(frame, .924, 1.423, 0, 0, .039, art, 0, 0, .07)
}

// The top of the street stair is beyond the cross-section. A dark backing at
// the rear clipping plane fades the last visible steps into the stairwell.
function stairRecess() {
  return paint(768, 616, (c, w, h) => {
    const ramp = c.createLinearGradient(0, 0, 0, h)
    ramp.addColorStop(0, '#090c0d')
    ramp.addColorStop(.54, '#1c2122')
    ramp.addColorStop(1, '#515150')
    rect(c, 0, 0, w, h, ramp)
    for (let j = 0; j < 11; j++) {
      const y = 224 + j * 23 + j * j * 1.81
      const v = 23 + j * 6
      rect(c, 0, y, w, 4 + j, 'rgb(' + v + ',' + v + ',' + v + ')')
      rect(c, 0, y + 4 + j, w, 4, '#00000060')
    }
    for (let s = 0; s < 2; s++) {
      c.save()
      if (s === 1) c.transform(-1, 0, 0, 1, w, 0)
      c.fillStyle = '#222424'
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(94, 0)
      c.lineTo(94, 220)
      c.lineTo(0, h)
      c.fill()
      line(c, '#686665', 7, 109, 72, 32, 337)
      line(c, '#434547', 5, 107, 96, 31, 360)
      c.restore()
    }
  })
}

function stationExit(p) {
  const opening = group(p, 11.79, 0, -6.336)
  const jamb = metal('#696867', .43, .60)
  const lining = '#a09d90'
  panel(opening, 2.39, 1.923, 0, 1.379, .012, stairRecess())
  for (const s of [-1, 1]) {
    const x = 1.251 * s
    box(opening, .195, 2.628, .712, x, 1.314, .365, jamb, .013)
    box(opening, .019, 2.311, .579, s * 1.153, 1.159, .303, lining)
    box(opening, .049, 2.377, .079, s * 1.145, 1.191, .625, M.iron)
    box(opening, .216, 2.324, .057, x, 1.167, .721, M.steel, .008)
    box(opening, .231, .172, .074, x, .089, .718, M.iron, .004)
    for (let j = 0; j < 12; j++) {
      box(opening, .003, .009, .579, s * 1.142, .192 + j * .171, .303, '#686862')
    }
  }
  // Three physical treads with non-slip inserts and stainless nosing.
  for (let j = 0; j < 3; j++) {
    const top = .152 * (j + 1)
    const z = .625 - j * .238
    box(opening, 2.285, top, .238, 0, top / 2, z, M.floor, .003)
    box(opening, 2.276, .027, .031, 0, top - .011, z + .111, M.steel)
    box(opening, 2.194, .006, .047, 0, top + .003, z + .069, M.rubber)
    if (j === 0) box(opening, 2.218, .016, .018, 0, top - .041, z + .119, M.yellow)
  }
  for (const s of [-1, 1]) {
    const x = s * 1.044
    rod(opening, [x, 1.42, .018], [x, 1.004, .674], .026, M.chrome, 12)
    for (const z of [.13, .629]) {
      const y = 1.432 - z * .632
      rod(opening, [x, y, z], [s * 1.169, y, z], .019, M.steel, 12)
    }
  }
  box(opening, 2.722, .402, .721, 0, 2.507, .372, M.black, .009)
  box(opening, 2.739, .037, .732, 0, 2.715, .372, jamb, .006)
  box(opening, 1.942, .05, .075, 0, 2.299, .501, lamp('#fff2da', 2.1))
  const sign = paint(1400, 196, (c, w, h) => {
    rect(c, 0, 0, w, h, dark)
    rect(c, 16, 13, w - 32, 5, white)
    rect(c, 20, 34, 272, 145, '#b42524')
    text(c, 'Exit', 154, 111, 115)
    text(c, '14 Street & 4 Avenue', 338, 110, 87, white, 'left', 700, 845)
    line(c, white, 20, 1291, 162, 1291, 51)
    line(c, white, 20, 1236, 109, 1291, 49, 1346, 109)
  })
  panel(opening, 2.679, .375, 0, 2.511, .735, sign, 0, 0, .27)
  for (const s of [-1, 1]) box(opening, .045, .144, .063, s * .311-.51, 2.791, .594, M.iron)
  const exit = paint(556, 172, (c, w, h) => {
    rect(c, 0, 0, w, h, '#008047')
    text(c, 'EXIT', 208, 96, 138, white, 'center', 800)
    line(c, white, 19, 457, 146, 457, 33)
    line(c, white, 19, 405, 88, 457, 33, 510, 88)
  })
  box(opening, .988, .342, .18, -.51, 2.984, .599, M.black, .012)
  panel(opening, .934, .288, -.51, 2.984, .691, exit, 0, 0, 1.38)
  glow(opening, -.51, 2.984, .709, 1.069, '#40ff8f', .095)
}

export function makeFare(parent) {
  const floor = group(parent, 0, 1.14, 0)
  floor.name = 'Fare control and street exit'
  stationExit(floor)
  transferMap(floor)
  vendingMachine(floor, 7.041, false)
  vendingMachine(floor, 8.209, true)
  turnstiles(floor)
  exitCage(floor)
  return floor
}
