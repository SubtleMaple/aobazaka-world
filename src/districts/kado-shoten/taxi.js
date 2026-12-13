import * as THREE from 'three'
import { box, cyl, rod, group, panel, paint, luminous, shade, solid } from './kit.js'

const yellow = '#ffcd36', chrome = '#ccd0d0', rubber = '#302d42', ink = '#28253b'
const axle = 1.125
const pi = Math.PI

function label(text, bg, fg, width = 128, height = 44, size = 39) {
  return paint(width, height, c => {
    c.fillStyle = bg
    c.fillRect(0, 0, width, height)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 ' + size + 'px Arial, "Yu Gothic", sans-serif'
    c.fillText(text, width / 2, height * .54, width - 6)
  })
}

// The silhouette includes the two open wheel wells, so the tires read from below as well.
function coachwork(car) {
  const shape = new THREE.Shape()
  shape.moveTo(-1.8, .235)
  for (const z of [-axle, axle]) {
    shape.lineTo(z - .427, .235)
    for (let i = 0; i <= 10; i++) {
      const a = pi * (1 - i / 10)
      shape.lineTo(z + .427 * Math.cos(a), .362 + .427 * Math.sin(a))
    }
    shape.lineTo(z + .427, .235)
  }
  shape.lineTo(1.8, .235)
  shape.lineTo(1.8, .89)
  shape.lineTo(1.76, .935)
  shape.lineTo(-1.76, .935)
  shape.lineTo(-1.8, .89)
  shape.closePath()
  const body = new THREE.ExtrudeGeometry(shape, {
    depth: 1.904, bevelThickness: .036, bevelSize: .026, bevelSegments: 1,
  })
  body.translate(0, 0, -.952)
  body.rotateY(-pi / 2)
  solid(car, body, 0, 0, 0, yellow, true, 46)
  box(car, 1.5, .41, 3.47, 0, .397, 0, rubber, false)
  box(car, 1.57, .022, .788, 0, .965, 1.356, '#ffd444')
  box(car, 1.6, .018, .36, 0, .963, -1.551, yellow)
  for (const side of [-1, 1]) {
    box(car, .023, .046, 1.39, side * .979, .257, 0, '#635147', false)
    box(car, .031, .017, 1.37, side * .984, .275, 0, chrome, false)
    panel(car, 3.6, .7, side * .99, .585, 0, livery(side), side * pi / 2)
    for (const z of [-.91, .01]) {
      box(car, .028, .044, .164, side * 1.001, .729, z, rubber, false)
      box(car, .036, .021, .148, side * 1.008, .744, z, chrome, false)
    }
  }
}

function livery(side) {
  return paint(504, 98, (c, w) => {
    const pos = z => w / 2 - z * 140 * side
    for (const z of [-axle, axle]) {
      c.beginPath()
      c.arc(pos(z), 80, 57.5, pi, 2 * pi)
      c.lineWidth = 4
      c.strokeStyle = '#805130'
      c.stroke()
    }
    c.fillStyle = '#fef6dc'
    c.fillRect(0, 4, w, 11)
    c.fillStyle = '#32635a'
    for (let i = 0; i < w; i += 6) c.fillRect(i, (i / 6) % 2 ? 4 : 9, 6, 6)
    c.fillStyle = '#da843b'
    c.fillRect(0, 16, w, 2)
    c.fillStyle = '#925c33'
    c.fillRect(pos(-.19), 0, 1.7, 96)
    c.fillRect(pos(.91), 0, 1.7, 30)
    c.fillRect(pos(-1.12), 0, 1.7, 21)
    c.fillStyle = '#453750'
    c.textAlign = 'center'
    c.font = 'bold 17px "Yu Gothic", sans-serif'
    c.fillText('ひかり', pos(-.47), 58)
    c.font = 'bold 11px Arial'
    c.fillText('T A X I', pos(-.47), 73)
    c.translate(pos(.335), 53)
    c.fillStyle = '#ac3927'
    c.fillRect(-34, -4, 68, 5)
    c.fillRect(-26, 4, 52, 4)
    for (const [r, color] of [[18, '#a8372e'], [15, '#fff6da'], [11, '#e3392d']]) {
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * pi)
      c.fillStyle = color
      c.fill()
    }
    c.fillStyle = '#ffedca'
    for (let i = 0; i < 6; i++) {
      c.fillRect(-2, -9, 4, 6)
      c.rotate(pi / 3)
    }
  })
}

function glass(face) {
  return paint(288, 112, (c, w, h) => {
    c.fillStyle = yellow
    c.fillRect(0, 0, w, h)
    const pad = face === 'side' ? 10 : 7
    c.fillStyle = '#252337'
    c.fillRect(pad, 2, w - pad * 2, h - 3)
    c.fillStyle = '#414469'
    c.fillRect(pad + 4, 7, w - pad * 2 - 8, 91)
    c.fillStyle = '#505785'
    c.fillRect(pad + 4, 7, w - pad * 2 - 8, 18)
    c.fillStyle = '#34385a'
    c.fillRect(pad + 4, 69, w - pad * 2 - 8, 28)
    // Stepped sky highlights in the laminated glass.
    for (let y = 7; y < 97; y++) {
      const x = 62 - Math.floor(y * .38)
      c.fillStyle = '#737caa'
      c.fillRect(x, y, 6, 1)
      c.fillStyle = '#636893'
      c.fillRect(x + 11, y, 23, 1)
      c.fillRect(x + 146, y, 7, 1)
    }
    if (face === 'side') {
      c.fillStyle = ink
      c.fillRect(136, 3, 16, 103)
      c.fillStyle = '#a7acb2'
      c.fillRect(138, 3, 3, 103)
    } else if (face === 'front') {
      c.fillStyle = ink
      c.fillRect(126, 10, 36, 9)
      c.fillStyle = '#9e2e34'
      c.fillRect(206, 75, 49, 22)
      c.fillStyle = '#ffe9bb'
      c.font = 'bold 19px "Yu Gothic", sans-serif'
      c.fillText('空車', 211, 93)
    } else {
      c.fillStyle = '#b63839'
      c.fillRect(114, 91, 60, 6)
    }
  })
}

function cabin(car) {
  const bottom = [[-.93, .956, .958], [.93, .956, .958], [.93, .956, -1.36], [-.93, .956, -1.36]]
  const top = [[-.82, 1.59, .5], [.82, 1.59, .5], [.82, 1.59, -.97], [-.82, 1.59, -.97]]
  const side = glass('side')
  const panes = [glass('front'), side, glass('rear'), side]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    // Divide the trapezoid so the window divider stays straight across the UV diagonal.
    const g = new THREE.PlaneGeometry(1, 1, 12, 4)
    const { position, uv } = g.attributes
    const low = new THREE.Vector3(), high = new THREE.Vector3()
    const bl = new THREE.Vector3(...bottom[i]), br = new THREE.Vector3(...bottom[j])
    const tl = new THREE.Vector3(...top[i]), tr = new THREE.Vector3(...top[j])
    for (let k = 0; k < position.count; k++) {
      low.lerpVectors(bl, br, uv.getX(k))
      high.lerpVectors(tl, tr, uv.getX(k))
      low.lerp(high, uv.getY(k))
      position.setXYZ(k, low.x, low.y, low.z)
    }
    g.computeVertexNormals()
    solid(car, g, 0, 0, 0, new THREE.MeshLambertMaterial({map: panes[i]}), false)
    rod(car, bottom[i], top[i], .025, yellow)
  }
  box(car, 1.687, .064, 1.523, 0, 1.594, -.235, yellow)
  for (const side of [-1, 1]) {
    box(car, .027, .031, 2.34, side * .929, .964, -.2, chrome, false)
    rod(car, [side * .825, .98, 1.45], [side * .9, 1.119, 1.43], .027, ink)
    box(car, .136, .109, .078, side * .9, 1.139, 1.42, rubber)
    box(car, .106, .079, .014, side * .9, 1.139, 1.377, '#95a5bc', false)
    rod(car, [side * .405 + .32, .992, .955], [side * .405 - .32, 1.035, .912], .012, ink)
  }
  box(car, .66, .042, .237, 0, 1.649, -.156, '#a57c39')
  luminous(box(car, .576, .177, .207, 0, 1.749, -.156, '#fff2c8'))
  luminous(box(car, .445, .041, .184, 0, 1.85, -.156, '#ffedb2', false))
  const sign = label('TAXI', '#fff2c8', '#403344')
  for (const s of [-1, 1]) luminous(panel(car, .48, .162, 0, 1.75, -.156 + s * .106, sign, s > 0 ? 0 : pi))
  cyl(car, .045, .046, -.625, 1.645, -.789, ink, 8, false)
  rod(car, [-.625, 1.654, -.789], [-.625, 2.022, -.879], .011, ink)
}

function wheels(car) {
  for (const s of [-1, 1]) for (const z of [-axle, axle]) {
    const tire = group(car, s * .875, .362, z)
    tire.rotation.z = -s * pi / 2
    for (const [r, h, y, color] of [
      [.362, .259, 0, rubber], [.333, .024, .131, ink], [.253, .029, .143, '#9b9aa6'],
      [.224, .027, .151, '#d6d5d5'], [.12, .018, .166, chrome], [.076, .016, .18, '#726f86']
    ]) cyl(tire, r, h, 0, y, 0, color, 20, false)
    for (let i = 0; i < 6; i++) {
      const a = i * pi / 3
      cyl(tire, .032, .012, .161 * Math.cos(a), .167, .161 * Math.sin(a), '#68657a', 6, false)
    }
  }
}

function trim(car) {
  const plate = label('12-08', '#24584c', '#f4f0d4', 112, 48, 37)
  for (const s of [-1, 1]) {
    box(car, 1.981, .19, .223, 0, .366, s * 1.801, rubber)
    box(car, 1.949, .056, .23, 0, .444, s * 1.8, '#9792a3', false)
    box(car, .498, .22, .035, 0, .388, s * 1.919, '#d6d0bc')
    panel(car, .466, .193, 0, .39, s * 1.939, plate, s > 0 ? 0 : pi)
    box(car, .235, .066, .02, s * .769, .37, 1.917, '#ffa53d', false)
    box(car, .451, .228, .063, s * .698, .699, 1.833, '#bcb6a8')
    luminous(box(car, .328, .165, .031, s * .668, .699, 1.869, '#fff7d7', false), 1.45)
    box(car, .011, .165, .032, s * .639, .699, 1.874, '#c7beae', false)
    box(car, .061, .166, .032, s * .878, .699, 1.869, '#ff9c38', false)
    box(car, .45, .217, .031, s * .702, .675, -1.836, '#702e39')
    luminous(box(car, .305, .164, .033, s * .658, .675, -1.85, '#e54638', false), .95, '#ff5942')
    box(car, .093, .164, .033, s * .868, .675, -1.85, '#ff922b', false)
    box(car, .17, .057, .035, s * .604, .626, -1.854, '#ffebc7', false)
  }
  box(car, .962, .272, .074, 0, .7, 1.841, chrome)
  box(car, .902, .213, .048, 0, .7, 1.865, ink, false)
  for (const y of [.628,.7,.772]) box(car, .89, .018, .016, 0, y, 1.891, '#bcb7b6', false)
  box(car, .078, .125, .021, 0, .706, 1.91, '#f6d28d')
  box(car, .335, .033, .037, 0, .695, -1.832, '#716773', false)
  cyl(car, .044, .019, 0, .985, 1.641, chrome, 8, false)
}

export function makeTaxi(parent) {
  const car = group(parent)
  car.name = 'ひかりタクシー'
  shade(car, 3.15, 5.28, 0, 0, 0, .69)
  coachwork(car)
  cabin(car)
  wheels(car)
  trim(car)
  return car
}
