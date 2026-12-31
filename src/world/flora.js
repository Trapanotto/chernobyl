// Baumnetze, 10 m hoch normiert: Stamm und Äste als Rohre, Laub als Karten aus dem Pflanzenatlas.
import { Builder } from './build.js'
import { TAU, sin, cos, norm, cross, random, mix } from '../math.js'
// Atlasreihe, Spalten grün/herbstlich, Kronenform, Rinde
const kinds = {
  birch:  { row: 0, green: [0, 1], fall: [2, 3], bark: 'birch', color: '#d8d5ca', base: .3, wide: .23, cards: 62, size: 2.5, top: .8, droop: .35, r: .11 },
  poplar: { row: 1, green: [0, 1], fall: [2, 3], bark: 'bark', color: '#8a8272', base: .14, wide: .15, cards: 60, size: 2.4, top: .7, droop: -.5, r: .14 },
  aspen:  { row: 3, green: [2, 2], fall: [3, 2], bark: 'birch', color: '#a9a893', base: .3, wide: .26, cards: 58, size: 2.7, top: .85, droop: .05, r: .13 },
  maple:  { row: 3, green: [0, 0], fall: [1, 1], bark: 'bark', color: '#6c6256', base: .24, wide: .36, cards: 74, size: 3, top: 1, droop: 0, r: .18 },
  pine:   { row: 2, green: [0, 1], fall: [0, 1], bark: 'bark', color: '#96684a', base: .52, wide: .24, cards: 50, size: 2.6, top: .8, droop: .1, r: .16 },
  spruce: { row: 2, green: [2, 2], fall: [2, 2], bark: 'bark', color: '#5d4c40', base: .06, wide: .27, cards: 70, size: 2.5, top: .05, droop: .55, r: .15, cone: true },
  bare:   { row: 2, green: [3, 3], fall: [3, 3], bark: 'bark', color: '#5a4c42', base: .3, wide: .25, cards: 26, size: 2.8, top: .8, droop: 0, r: .13 },
  bush:   { row: 1, green: [0, 1], fall: [2, 0], bark: 'bark', color: '#5f5546', base: .02, wide: .6, cards: 30, size: 5.2, top: .9, droop: .1, r: .05, low: true }
}
export const floraKinds = Object.keys(kinds)
export function flora(autumn) {
  const out = []
  for (const kind of floraKinds) for (let v = 0; v < 2; v++) {
    const k = kinds[kind], R = random(kind.charCodeAt(0) * 91 + kind.length * 7 + v * 13), b = new Builder('flora', 0, { cell: 100, chunk: 1e6 })
    const lean = [(R() - .5) * .7, (R() - .5) * .7], axis = h => [lean[0] * h * h * .01 * 10 / 10 + sin(h * .9 + v) * .08, h, lean[1] * h * h * .01 + cos(h * .7 + v) * .08 - .08]
    const trunk = b.mesh(m => {
      if (k.low) return
      const H = k.cone ? 9.6 : 8.6, n = 6
      m.tube(Array.from({ length: n + 1 }, (_, i) => i ? axis(H * i / n) : [axis(0)[0], -.3, axis(0)[2]]), Array.from({ length: n + 1 }, (_, i) => mix(k.r * 1.25, k.r * .18, i / n) + (i ? 0 : k.r * .4)), 6, k.bark, { color: k.color })
      for (let i = 0; i < 8; i++) { const h = mix(k.base * 10 + .3, 8, i / 8), a = i * 2.4 + v, p = axis(h), l = k.wide * 10 * (1 - i / 11) * .7; m.tube([p, [p[0] + sin(a) * l * .5, h + l * .3, p[2] + cos(a) * l * .5], [p[0] + sin(a) * l, h + l * (k.droop > .3 ? .2 : .6), p[2] + cos(a) * l]], [k.r * .4, k.r * .25, .015], 4, k.bark, { color: k.color }) }
    })
    const leaf = b.mesh(m => {
      for (let i = 0; i < k.cards; i++) {
        const t = (i + .5) / k.cards, h = mix(k.base * 10, k.low ? 6.5 : 9.3, k.cone ? t ** 1.15 : t), a = i * 2.39996 + R() * .8
        // Kronenradius: Kegel, Säule oder Ei
        const u = (h / 10 - k.base) / (1 - k.base), prof = k.cone ? 1.03 - u : Math.sqrt(Math.max(.04, 1 - (u * 1.75 - .75) ** 2)) * mix(1, k.top, u)
        const rad = k.wide * 10 * prof * mix(.35, .95, Math.sqrt(R())), c = axis(h), s = k.size * mix(.8, 1.2, R()) * (k.cone ? mix(1.15, .55, u) : 1)
        const o = norm([sin(a), -k.droop + (R() - .5) * .5 + (u > .75 ? .7 : 0), cos(a)]), P = [c[0] + sin(a) * rad * .55, c[1], c[2] + cos(a) * rad * .55]
        const side = norm(cross(o, norm([R() - .5, 1.2, R() - .5]))), tip = P.map((p, q) => p + o[q] * s), w = s * .52
        const col = (autumn ? k.fall : k.green)[(i + v) % 2], x0 = (col + .02) / 8, x1 = (col + .98) / 8, y0 = (k.row + .985) / 4, y1 = (k.row + .02) / 4
        const cen = [c[0], mix(k.base * 10, 9.5, .45), c[2]], other = norm(cross(o, side))
        const shade = Math.round(mix(140, 255, Math.min(1, .2 + rad / (k.wide * 10) * .55 + u * .35))) // innen dunkler
        for (const [q2, sw] of [[side, 1], [other, .9]]) { // zwei gekreuzte Karten je Zweig
          const pts = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => P.map((p, q) => p + q2[q] * x * w * sw + (tip[q] - p) * y))
          const N = pts.map(p => norm([p[0] - cen[0], (p[1] - cen[1]) * .6 + 1.2, p[2] - cen[2]]))
          m.emit(pts, N, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [0, 1, 2, 0, 2, 3], 'leaf', { color: [shade, shade, shade], glow: 2 + R() * 4 })
        }
      }
    })
    b.buckets.clear()
    const world = b.finishMesh(trunk), leaves = b.finishMesh(leaf)
    let w = 1; for (let i = 0; i < leaves.pos.length; i += 3) w = Math.max(w, Math.hypot(leaves.pos[i], leaves.pos[i + 2]))
    out.push({ kind, v, trunk: world, leaves, width: w * 2 / 10 * .96 })
  }
  return out
}
