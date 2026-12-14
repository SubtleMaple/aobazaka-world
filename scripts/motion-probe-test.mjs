import assert from 'node:assert/strict'
import {compareMotion} from './motion-probe.mjs'

// The first row checks foreground occlusion and the lower threshold.
// The second row includes a new hit, a persistent hit, and a resolved hit.
// Its last pixel moves from 20+ to 8+ so only the 8 m count includes it.
const a={distance:[2,1,0,2,2,2],swing:[38,11,79,22,2,12]}
const b={distance:[0,1,2,2,1,1],swing:[42,10,29,12,12,3]}
assert.deepEqual(compareMotion(3,2,a,b),{
  far:{sample:4,before:2,after:2,cleared:1,added:1},
  remote:{sample:1,before:1,after:1,cleared:0,added:0},
  pixels:[0,22,12,2,1,2,12,1,2,12,3,1]
})
assert.throws(()=>compareMotion(4,2,a,b),/buffer size/)
console.log('Distance intersection, image coordinates and threshold crossings passed.')
