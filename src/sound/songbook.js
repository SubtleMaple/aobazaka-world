// 从山里去看海 · 四首六八拍小品
// One row per measure. Bass + four inner voices, then the right hand.
// D major scale degrees: 1 = D4, 8 = D5, a = F#5. A dot carries the
// note, a dash lifts the hand. The falling B–A and rising E–F# recur.
export const chords={
 D:[38,45,54,61,64], D6:[38,45,54,59,64], F:[42,49,57,62,64],
 G:[43,50,54,59,62], G6:[43,50,57,59,64], B:[35,47,54,62,69],
 B7:[35,42,50,57,62], E:[40,47,55,62,66], E7:[40,47,52,55,62],
 A:[33,45,52,59,62], A9:[33,45,52,59,61], C:[37,45,52,57,64],
 M:[42,49,52,57,61], H:[38,47,55,59,66], L:[36,43,52,55,62],
 J:[43,50,55,58,64], S:[45,52,55,61,64], T:[38,45,52,54,62]
}
const scale=[57,62,64,66,67,69,71,73,74,76,78,79,81]
function bars(text){
  return text.trim().split(/\s+/).map(word=>{
    const [key,line]=word.split('/')
    return {key,chord:chords[key],notes:[...line].map(x=>x==='.'?-1:x==='-'?0:scale[parseInt(x,16)])}
  })
}
export const movements=[
  {name:'山樱坡的早信',tempo:54,bars:bars(`
    G/--235. F/6.53.. E/2..123 A/5...--
    B/--356. F/8.975. G/6..523 D/2.....
    H/6.589. D/a..95. E/8.653. A/2..-23
    G/4..56. F/3..2.1 E/2...0. A/1...--
    D/3..256 C/5...32 B7/1..35. M/2...--
    G/6.589. F/5..32. E/1.2.0. T/1...--
  `)},
  {name:'风穿过绿町',tempo:63,bars:bars(`
    D/3.5-65 C/2..-32 B7/1.3.56 M/5...--
    G/4.6-86 F/5..3.1 E/2.43.2 A/5..-02
    D/3..589 C/7.59.. B/8..6.5 M/3...35
    G/6.58.6 D/5..3.2 L/4.32.1 A/2...--
    B7/--1356 M/5.32.. G/6.89.8 F/a..95.
    E/8.6-52 A9/7..5.2 D6/3.21.. T/----02
  `)},
  {name:'末班车的余晖',tempo:49,bars:bars(`
    G/6...58 F/5..3.. E/4.32.1 A/2...--
    D/3..5.6 C/7..9.5 B/8..6.. M/5...--
    G/6..89. D/a...95 L/8.6-54 E7/2...--
    H/4..3.2 D/3..15. E/6.5-32 S/2...--
    G/8..6.5 F/3...23 B7/1..35. M/2...--
    G/4.56.. J/4..2.. D6/1..... T/------
  `)},
  {name:'玻璃上的月台',tempo:46,bars:bars(`
    B7/-356.. G/5...32 D/3..1.. A/2...--
    B/--356. G/8..65. E/2..3.1 A/0...--
    G/--568. F/9..5.. E/6.532. B7/1...--
    G/4..32. F/3....1 E7/2..0.. A/----02
    D/3..56. C/5...32 B7/1..3.. M/2...--
    G/6..5.3 E/2...01 A/2...0. T/1...--
  `)}
]
// Eight-bar interludes between statements of a theme. They return to
// the same open fifth even if the weather changes halfway through.
export const interludes=[
  bars(`D6/--135. H/6..8.. F/5...3. B7/1...-- E/2.346. G/5..42. A/0..2.. T/1...--`),
  bars(`E/2....6 H/4..... L/--421. D/3...-- E7/--6.8. G/5..... A/2..... T/------`),
  bars(`G/--32.1 D/-----0 E7/--42.1 B7/----35 G/6...52 F/3...1. A/0...2. T/1...--`)
]
export const bridge=bars('A/2...--')[0]
export const movementAt=h=>h<5||h>=19.25?3:h<10?0:h<16?1:2
export const weatherParts=['晴光','雾纱','雨滴']
