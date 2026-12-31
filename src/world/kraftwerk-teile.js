// Wiederverwendete Formen für das Außengelände: Fahrzeuge, Fassaden, Schläuche, Hügel.
import { PI, TAU, sin, cos, abs, min, max, hypot, clamp, mix, norm, smooth } from '../math.js'

export const hash = (x, z, k = 0) => { let h = Math.imul(x * 374761 | 0, 668265263) ^ Math.imul(z * 912271 | 0, 374761393) ^ Math.imul(k + 7, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export const noise = (x, z, k = 0) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v) }
// Große Bauten in wenige gemeinsame Abschnitte legen statt in 48-m-Kacheln
export const coarse = (b, cell, fn) => { const k = b.chunk; b.chunk = 1e5; try { return b.finer(cell, fn) } finally { b.chunk = k } }

// Gerundeter Rechteckquerschnitt, y ab Unterkante, gegen den Uhrzeiger von vorn (+z) gesehen
const ring = ({ w, h, y = 0, r = .15, x = 0, n = 3 }) => {
  const o = [], c = [[w / 2 - r, y + r, -PI / 2], [w / 2 - r, y + h - r, 0], [-w / 2 + r, y + h - r, PI / 2], [-w / 2 + r, y + r, PI]]
  for (const [cx, cy, a] of c) for (let i = 0; i <= n; i++) { const t = a + PI / 2 * i / n; o.push([x + cx + cos(t) * r, cy + sin(t) * r, cos(t), sin(t)]) }
  return o
}
// Karosserie: Querschnitte entlang z mit weichen Normalen
export function hull(b, secs, mat, o = {}) {
  const R = secs.map(s => ring(s)), n = R[0].length, P = [], N = [], T = [], I = []
  R.forEach((q, j) => {
    const a = secs[max(0, j - 1)], c = secs[min(secs.length - 1, j + 1)], dz = c.z - a.z || 1, sl = -(c.w - a.w) / 2 / dz, st = -((c.y || 0) + c.h - (a.y || 0) - a.h) / dz
    for (let i = 0; i <= n; i++) { const [x, y, nx, ny] = q[i % n]; P.push(b.point(x, y, secs[j].z)); N.push(b.dir(nx, ny, abs(nx) * sl + max(0, ny) * st)); T.push([secs[j].z, y + x]); if (i < n && j < R.length - 1) { const e = j * (n + 1) + i, w = n + 1; I.push(e, e + 1, e + w + 1, e, e + w + 1, e + w) } }
  })
  b.emit(P, N, T, I, mat, o)
  for (const [j, s] of [[0, -1], [R.length - 1, 1]]) {
    const q = R[j], K = [], c = [0, 0]; q.forEach(p => { c[0] += p[0] / n; c[1] += p[1] / n })
    const Q = [b.point(c[0], c[1], secs[j].z), ...q.map(p => b.point(p[0], p[1], secs[j].z))]
    for (let i = 0; i < n; i++) s > 0 ? K.push(0, i + 1, (i + 1) % n + 1) : K.push(0, (i + 1) % n + 1, i + 1)
    b.emit(Q, [b.dir(0, 0, s)], [[c[0], c[1]], ...q.map(p => [p[0], p[1]])], K, mat, o)
  }
}
const f = { flat: true }
export function wheel(b, x, z, r = .5, w = .26, hub = '#8a8a84') {
  const s = x < 0 ? 1 : -1
  b.frame({ x, y: r, z, rz: s * PI / 2 }, () => { // Achse zeigt nach außen
    b.lathe(0, -w / 2, 0, [[r * .5, 0], [r * .93, 0], [r, .05], [r, w - .05], [r * .93, w], [r * .62, w]], 22, 'plain', { color: '#1d1d1c' })
    b.lathe(0, -w / 2, 0, [[r * .62, w], [r * .56, w - .06], [r * .3, w - .07], [r * .26, w - .01], [0, w]], 12, 'plain', { color: hub })
  })
}
const eyes = (b, x, y, z, on, r = .12) => { for (const s of [-1, 1]) b.frame({ x: x * s, y, z, rx: PI / 2 }, () => { b.lathe(0, -.03, 0, [[r * 1.2, 0], [r * 1.2, .05], [r, .06], [0, .08]], 10, 'steel', { color: '#c9c8c0' }); b.disc(0, .065, 0, r * .92, 10, 'plain', { color: on ? '#ffe6b0' : '#d2d0c4', glow: on ? 7 : 0 }) }) }
const tails = (b, x, y, z, on) => { for (const s of [-1, 1]) b.box(x * s - .1, y, z - .03, x * s + .1, y + .16, z + .02, 'gloss', { ...f, color: '#a01c14', glow: on ? 3 : 0 }) }

// Linienbus, 9,2 m. Front nach +z.
export function bus(b, { top = '#bfb7a2', low = '#8c2c20', on = 0, modern = false } = {}) {
  const L = 4.6, sec = (y, h, k, r, g = 0) => [{ z: -L - g, w: 2.3 * k, h: h - .12, y: y + .05, r }, { z: -L + .18, w: 2.5 * k, h, y, r }, { z: L - .3, w: 2.5 * k, h, y, r }, { z: L - .06 + g, w: 2.38 * k + g, h: h - .1, y: y + .03, r }, { z: L + g, w: 2.2 * k + g, h: h - .24 + g, y: y + .1, r }]
  hull(b, sec(.42, 2.5, 1, .3), 'gloss', { color: top }); hull(b, sec(.4, .98, 1.012, .1, .02), 'gloss', { color: low })
  const g = { color: on ? '#a8874e' : '#1b2427', glow: on ? .3 : 0, flat: true }, gm = on ? 'plain' : 'pane'
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z0 = -4.15 + i * 1.36, x = 1.262, door = s < 0 && (i === 0 || i === 5), z1 = z0 + 1.2
    s > 0 ? b.quad([x, 1.5, z1], [x, 1.5, z0], [x, 2.42, z0], [x, 2.42, z1], gm, g) : b.quad([-x, door ? .62 : 1.5, z0], [-x, door ? .62 : 1.5, z1], [-x, 2.42, z1], [-x, 2.42, z0], gm, g)
    if (door) b.box(-x - .02, .55, z0 + .57, -x, 2.46, z0 + .63, 'steel', f)
  }
  b.quad([-1.02, 1.42, L + .012], [1.02, 1.42, L + .012], [.98, 2.4, L + .012], [-.98, 2.4, L + .012], 'pane', { color: '#141b1d', flat: true }); b.box(-.03, 1.42, L, .03, 2.4, L + .03, 'gloss', { ...f, color: top })
  b.quad([1, 1.6, -L - .01], [-1, 1.6, -L - .01], [-1, 2.35, -L - .01], [1, 2.35, -L - .01], gm, g)
  b.sign(0, 2.56, L + .02, 1.3, .22, { text: modern ? 'ЧАЕС – СЛАВУТИЧ' : 'ПРИПЯТЬ – ЧАЭС', bg: '#1b1b18', fg: '#e8dfb8' }, { glow: on ? .5 : 0 })
  b.box(-1.2, .42, L - .08, 1.2, .62, L + .1, 'steel', { ...f, color: '#b9b8b0' }); b.box(-1.2, .42, -L - .1, 1.2, .6, -L + .05, 'steel', { ...f, color: '#b9b8b0' })
  if (!modern) for (let i = 0; i < 4; i++) b.box(-.6, .74 + i * .1, L, .6, .78 + i * .1, L + .035, 'steel', f)
  eyes(b, .88, .88, L + .02, on, .13); tails(b, 1.02, .9, -L - .01, on)
  for (const z of [2.75, -2.35]) for (const s of [-1, 1]) { b.frame({ x: s * 1.27, y: .5, z, rz: -s * PI / 2 }, () => b.disc(0, 0, 0, .6, 26, 'plain', { color: '#191918' })); wheel(b, s * 1.17, z, .48, .28) }
  b.box(-1.1, .3, -4.3, 1.1, .5, 4.3, 'plain', { ...f, color: '#1b1b1a' })
  for (const z of [-2, 1.4]) b.box(-.45, 2.9, z - .45, .45, 3.02, z + .45, 'gloss', { ...f, color: top })
  for (const s of [-1, 1]) { b.tube([[s * 1.15, 2.1, L - .05], [s * 1.42, 2.15, L + .16]], .018, 4, 'plain', { color: '#222' }); b.box(s * 1.42 - .09, 1.8, L + .15, s * 1.42 + .09, 2.12, L + .18, 'plain', { ...f, color: '#222' }) }
  b.solid(-1.27, 0, -L - .05, 1.27, 3, L + .08)
}
// Hauben-Lkw. kind: 'fire' Tanklöschfahrzeug, 'bord' Pritsche, 'plane' Planenwagen
export function truck(b, { kind = 'bord', color = '#5f7a70', on = 0, old = 0 } = {}) {
  const fire = kind === 'fire', L = 3.5, tail = -3.75, m = old ? 'plain' : 'gloss', white = old ? '#8d877a' : '#cfcabd', c = { color }
  b.box(-.45, .55, tail + .1, .45, .8, L - .1, 'plain', { ...f, color: '#1e1e1d' })
  hull(b, [{ z: 1.75, w: 1.62, h: .98, y: .74, r: .2 }, { z: 2.6, w: 1.42, h: .92, y: .74, r: .22 }, { z: L - .12, w: 1.24, h: .82, y: .74, r: .22 }, { z: L, w: 1.05, h: .68, y: .8, r: .2 }], m, c)
  for (const s of [-1, 1]) hull(b, [{ z: 1.5, w: .5, h: .16, y: .72, r: .07, x: s * .98 }, { z: 1.85, w: .54, h: .42, y: .76, r: .16, x: s * .95 }, { z: 2.5, w: .56, h: .5, y: .82, r: .2, x: s * .93 }, { z: 3.1, w: .54, h: .42, y: .74, r: .18, x: s * .92 }, { z: L - .02, w: .5, h: .2, y: .74, r: .09, x: s * .9 }], m, c)
  const back = fire ? -.75 : .55, h = 2.32, W = 2.12
  hull(b, [{ z: back, w: W, h: h - .78, y: .78, r: .16 }, { z: 1.28, w: W, h: h - .78, y: .78, r: .16 }, { z: 1.62, w: W - .1, h: h - .98, y: .78, r: .16 }, { z: 1.86, w: W - .14, h: .84, y: .78, r: .14 }], m, c)
  b.quad([-.88, 1.66, 1.885], [.88, 1.66, 1.885], [.84, 2.12, 1.67], [-.84, 2.12, 1.67], 'pane', { color: '#141b1d', flat: true }); b.bar([0, 1.66, 1.89], [0, 2.12, 1.68], .05, .04, m, { ...f, ...c })
  for (const s of [-1, 1]) for (const [a, e] of fire ? [[.55, 1.5], [-.62, .4]] : [[.68, 1.5]]) {
    const x = s * (W / 2 + .008); s > 0 ? b.quad([x, 1.56, e], [x, 1.56, a], [x, 2.12, a], [x, 2.12, e], 'pane', { color: '#141b1d', flat: true }) : b.quad([x, 1.56, a], [x, 1.56, e], [x, 2.12, e], [x, 2.12, a], 'pane', { color: '#141b1d', flat: true })
    b.box(x - .012, .86, a - .05, x + .012, 2.18, a - .03, 'plain', { ...f, color: '#2a1512' }); b.box(x - .02, 1.4, a + .05, x + .02, 1.44, a + .2, 'steel', f)
  }
  for (let i = 0; i < 6; i++) b.box(-.5, .84 + i * .1, L - .01, .5, .89 + i * .1, L + .035, 'steel', { ...f, color: white })
  b.box(-1.12, .5, L - .02, 1.12, .7, L + .14, 'plain', { ...f, color: fire ? white : '#33352f' })
  eyes(b, .82, 1.02, L + .02, on, .11); tails(b, .95, .72, tail - .01, on)
  if (fire) {
    hull(b, [{ z: tail, w: 2.3, h: 1.44, y: .82, r: .14 }, { z: tail + .12, w: 2.4, h: 1.52, y: .8, r: .16 }, { z: back - .16, w: 2.4, h: 1.52, y: .8, r: .16 }, { z: back - .06, w: 2.3, h: 1.44, y: .82, r: .14 }], m, c)
    for (const s of [-1, 1]) {
      b.box(s * 1.2, 1.26, tail + .15, s * 1.212, 1.44, back - .2, 'gloss', { ...f, color: white }); b.box(s * 1.06, 1.26, back, s * 1.072, 1.44, 1.7, 'gloss', { ...f, color: white })
      for (const z of [-2.75, -1.85]) b.box(s * 1.2, .9, z, s * 1.214, 2.2, z + .025, 'plain', { ...f, color: '#3c0f0c' })
      b.sign(s * 1.08, 1.02, .5, .85, .26, { text: '01', bg: null, fg: '#e6e0d0' }, { ry: s * PI / 2 })
      b.frame({ x: s * .78, y: 1.35, z: tail - .1, rz: PI / 2 }, () => { b.lathe(0, -.12, 0, [[.1, 0], [.4, 0], [.4, .03], [.28, .05], [.28, .2], [.4, .22], [.4, .25], [.1, .25]], 14, 'plain', { color: '#8f8465' }) })
      b.bar([s * .5, 2.46, tail + .2], [s * .5, 2.46, 1.3], .06, .09, 'steel', { ...f, color: '#a9a69a' }); b.tube([[s * .95, 2.42, tail + .4], [s * .95, 2.42, -1]], .06, 6, 'plain', { color: '#26241f' })
    }
    for (let i = 0; i < 11; i++) b.box(-.5, 2.44, -3.4 + i * .43, .5, 2.48, -3.36 + i * .43, 'steel', { ...f, color: '#a9a69a' })
    b.box(-.5, 2.3, .95, .5, 2.36, 1.2, 'plain', { ...f, color: '#2a2a28' }); b.box(-.3, 2.36, -2.6, .3, 2.6, -2.1, m, { ...f, ...c })
    b.cyl(-.55, 2.3, 1.05, 2.52, .1, 10, 'gloss', { color: '#2a54d8', glow: on ? 6 : 0 }); b.cyl(.55, 2.3, 1.05, 2.5, .09, 10, 'gloss', { color: '#c9a34a' })
  } else if (kind !== 'chassis') {
    const wd = { ...f, color: old ? '#5b5043' : color, vary: .12 }
    b.box(-1.15, 1, tail, 1.15, 1.12, .4, 'parquet', { ...f, color: '#6e5b42' })
    for (let i = 0; i < 3; i++) { const y = 1.12 + i * .2; for (const s of [-1, 1]) b.box(s * 1.13, y, tail, s * 1.18, y + .18, .4, 'parquet', wd); b.box(-1.15, y, tail, 1.15, y + .18, tail + .05, 'parquet', wd); b.box(-1.15, y, .35, 1.15, y + .18, .4, 'parquet', wd) }
    if (kind === 'plane') hull(b, [{ z: tail + .02, w: 2.3, h: 1.5, y: 1.55, r: .3 }, { z: .4, w: 2.3, h: 1.5, y: 1.55, r: .3 }], 'plain', { color: '#5c6148' })
  }
  for (const s of [-1, 1]) { wheel(b, s * .92, 2.42, .5, .26, fire ? '#8f2a20' : '#77776f'); wheel(b, s * .92, -2.05, .5, .46, fire ? '#8f2a20' : '#77776f'); b.box(s * .7 - .02, .3, -2.75, s * 1.14, .8, -2.72, 'plain', { ...f, color: '#1c1c1b' }) }
  b.solid(-1.2, 0, tail - .2, 1.2, 2.6, L + .15)
}
// Limousine der Zeit, 4,1 m
export function car(b, { color = '#b9a76a', on = 0, old = 0, van = false } = {}) {
  const m = old ? 'plain' : 'gloss', c = { color }
  if (old) for (const s of [-1, 1]) { b.box(s * .79, .3, -1.9, s * .822, .46, 1.9, 'rust', { ...f, color: '#6b4632' }); b.box(s * .76, .5, .75, s * .826, .72, 1.75, 'rust', { ...f, color: '#7a4e36' }) }
  hull(b, [{ z: -2.03, w: 1.42, h: .42, y: .36, r: .1 }, { z: -1.95, w: 1.56, h: .54, y: .32, r: .12 }, { z: 0, w: 1.62, h: .6, y: .28, r: .14 }, { z: 1.85, w: 1.54, h: .5, y: .32, r: .12 }, { z: 2.03, w: 1.42, h: .38, y: .36, r: .1 }], m, c)
  const t = van ? [{ z: -1.95, w: 1.5, h: 1.05, y: .82, r: .12 }, { z: 1, w: 1.5, h: 1.05, y: .82, r: .12 }, { z: 1.7, w: 1.44, h: .1, y: .82, r: .04 }] : [{ z: -1.45, w: 1.4, h: .1, y: .82, r: .04 }, { z: -.95, w: 1.26, h: .56, y: .82, r: .12 }, { z: .3, w: 1.26, h: .57, y: .82, r: .12 }, { z: .95, w: 1.4, h: .1, y: .82, r: .04 }]
  hull(b, t, m, c); const g = { color: '#141b1d', flat: true }
  for (const s of [-1, 1]) for (const [a, e] of van ? [[-.1, .95]] : [[-.95, -.3], [-.24, .36]]) { const x = y => s * (van ? .757 : mix(.692, .642, (y - .9) / .38)), q = [[x(.9), .9, a], [x(.9), .9, e], [x(1.27), 1.27, van ? e : e - .06], [x(1.27), 1.27, van ? a : a + .04]]; s < 0 ? b.quad(...q, 'pane', g) : b.quad(q[1], q[0], q[3], q[2], 'pane', g) }
  const zf = van ? [1.66, 1.06] : [.93, .36], hf = van ? 1.74 : 1.33; b.quad([-.6, .94, zf[0]], [.6, .94, zf[0]], [.54, hf, zf[1]], [-.54, hf, zf[1]], 'pane', g); if (!van) b.quad([.58, .94, -1.42], [-.58, .94, -1.42], [-.52, 1.33, -1.02], [.52, 1.33, -1.02], 'pane', g)
  for (const z of [-2.06, 2.0]) b.box(-.8, .4, z, .8, .5, z + .07, 'steel', { ...f, color: '#b9b8b0' }); b.box(-.4, .58, 2.0, .4, .74, 2.05, 'plain', { ...f, color: '#20201e' })
  eyes(b, .58, .66, 2.03, on, .09); tails(b, .6, .6, -2.05, on)
  for (const z of [1.25, -1.2]) for (const s of [-1, 1]) wheel(b, s * .7, z, .3, .19)
  b.solid(-.82, 0, -2.1, .82, 1.4, 2.1)
}

// Weiche Kurve durch Punkte, für Schläuche und Kabel
export function curve(p, n = 5) {
  const o = []
  for (let i = 0; i + 1 < p.length; i++) { const [a, b, c, d] = [p[max(0, i - 1)], p[i], p[i + 1], p[min(p.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))) } }
  o.push(p.at(-1)); return o
}
// Höhenfeld mit echten Normalen. h(x,z) in m, Flächen unter .03 entfallen.
export function heap(b, x0, z0, x1, z1, step, h, mat, o = {}) {
  const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), P = [], N = [], T = [], I = [], H = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, y = h(x, z), e = step * .6; H.push(y); P.push(b.point(x, y, z)); N.push(b.dir(...norm([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)]))); T.push([x, -z]) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; if (max(H[a], H[a + 1], H[c], H[c + 1]) > .03) I.push(a, c, c + 1, a, c + 1, a + 1) }
  b.emit(P, N, T, I, mat, o)
}
// Fassade im lokalen Rahmen: Blick auf die Wand, x nach rechts, y absolut, Außenseite +z.
export function front(b, [x0, z0, x1, z1], y0, y1, o, extra) {
  const len = hypot(x1 - x0, z1 - z0), H = y1 - y0
  b.frame({ x: x0, y: y0, z: z0, ry: Math.atan2(-(z1 - z0), x1 - x0) }, () => {
    b.quad([0, 0, 0], [len, 0, 0], [len, H, 0], [0, H, 0], o.mat || 'panels', { color: o.color, uv: [0, y0] })
    const n = max(1, Math.round(len / (o.bay || 6))), s = len / n
    if (o.rib) for (let i = 0; i <= n; i++) { const x = clamp(i * s, .3, len - .3); b.box(x - .3, 0, 0, x + .3, H, o.rib, 'plaster', { color: o.ribColor || '#b9b2a2', faces: 'sew', cell: 14 }) }
    for (const w of o.bands || []) {
      const [v0, v1, u0 = 0, u1 = len, g = 0] = w, a = max(u0, .05), e = min(u1, len - .05)
      b.quad([a, v0 - y0, .06], [e, v0 - y0, .06], [e, v1 - y0, .06], [a, v1 - y0, .06], 'pane', { color: '#27363c', cell: 12 })
      if (g) { const m = max(1, Math.round((e - a) / (w[5] || 4.5))), d = (e - a) / m; for (let i = 0; i < m; i++) { const q = hash(i, v0 * 9, x0 + z0); if (q > .4) b.quad([a + d * i, v0 - y0, .075], [a + d * i + d, v0 - y0, .075], [a + d * i + d, v1 - y0, .075], [a + d * i, v1 - y0, .075], 'plain', { color: q > .8 ? '#c9d0b8' : '#dba860', glow: g * (.35 + q * .6), flat: true }) } }
      for (const v of [v0 - .25, v1]) b.box(a, v - y0, 0, e, v - y0 + .25, .22, 'plaster', { color: o.ribColor || '#b9b2a2', faces: 'stb', flat: true })
      const k = max(1, Math.round((e - a) / (w[5] || 4.5))); if (o.fine !== false) for (let i = 1; i < k; i++) { const x = a + (e - a) * i / k; b.box(x - .07, v0 - y0, .05, x + .07, v1 - y0, .13, 'plain', { color: '#8d8b80', faces: 'sew', flat: true }) }
      if (v1 - v0 > 2.4) { const v = (v0 + v1) / 2 - y0; b.box(a, v - .06, .05, e, v + .06, .12, 'plain', { color: '#8d8b80', faces: 'stb', flat: true }) }
    }
    extra?.(len, H)
  })
}
// Baukörper aus vier Fassaden mit Dach und Attika. sides: 'nsew', o.n/o.s/... überschreiben je Seite.
export function mass(b, x0, z0, x1, z1, y0, y1, o = {}) {
  const S = { n: [x1, z0, x0, z0], s: [x0, z1, x1, z1], w: [x0, z0, x0, z1], e: [x1, z1, x1, z0] }
  for (const k of o.sides || 'nsew') front(b, S[k], y0, y1, { ...o, ...o[k] }, o[k]?.extra)
  b.plane(x0, z0, x1, z1, y1 - .6, 'asphalt', { color: '#4a4845', cell: 16 })
  if (o.parapet !== false) { const c = { color: o.ribColor || '#b9b2a2', cell: 14 }, t = .35; b.box(x0 - .12, y1 - .7, z0 - .12, x1 + .12, y1 + .1, z0 + t, 'plaster', c); b.box(x0 - .12, y1 - .7, z1 - t, x1 + .12, y1 + .1, z1 + .12, 'plaster', c); b.box(x0 - .12, y1 - .7, z0 + t, x0 + t, y1 + .1, z1 - t, 'plaster', c); b.box(x1 - t, y1 - .7, z0 + t, x1 + .12, y1 + .1, z1 - t, 'plaster', c) }
}
