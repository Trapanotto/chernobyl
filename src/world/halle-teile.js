// Bauteile der Reaktorhalle, die in mehreren Zeitständen vorkommen.
import { sin, cos, PI, TAU, hypot, clamp, random } from '../math.js'
import { hex } from '../materials.js'
export const X = 12, S = 17, N = -63, H = 35, BAYS = 13, W = 80 / BAYS, G = 6.4, PIT = 7.6, DOOR = S - W * 6.5
export const shade = (c, k) => hex(c).map(v => clamp(v * k, 0, 255))
export const E = PI / 2
// Rahmen an der Wand: lokales x entlang der Wand, z in die Halle hinein
export const onWall = (b, side, z, fn) => b.at(side * X, 0, z, -side * E, fn)
export const seg = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + (c[k] - v) * i / n))

export function palette(era) {
  return era === 0 ? { wall: '#d0c7ae', dado: '#5b9484', post: '#b3ab98', floor: '#77756f', steel: '#4c5557', mach: '#cf7a1c', deck: '#3a5450', rail: '#dca31c', tread: '#8d9089', pipe: '#90989a', dark: '#2a3032', cab: '#7f8c81', roof: '#8b887d' }
    : era === 1 ? { wall: '#978d7b', dado: '#4a7566', post: '#837b6e', floor: '#58544e', steel: '#3d4243', mach: '#a9601c', deck: '#33443f', rail: '#b98a1f', tread: '#6f716b', pipe: '#6d7172', dark: '#22262a', cab: '#5d665f', roof: '#5d5a55' }
      : { wall: '#8b857a', dado: '#64796e', post: '#7d776d', floor: '#77736a', steel: '#5a4639', mach: '#8a552f', deck: '#574a40', rail: '#8a6432', tread: '#7d766b', pipe: '#77695e', dark: '#35322f', cab: '#666962', roof: '#6b675f' }
}

export function ladder(b, x, y0, y1, z, c) {
  for (const s of [-.24, .24]) b.box(x + s - .025, y0, z - .03, x + s + .025, y1, z + .03, 'plain', { color: c, cell: 4 })
  b.detail(1, () => { for (let y = y0 + .3; y < y1; y += .33) b.tube([[x - .24, y, z], [x + .24, y, z]], .016, 3, 'plain', { color: c }) })
}
export function valve(b, x, y, z, r, c = '#9c2f22') { // Handrad, Achse nach +z
  const p = []; for (let i = 0; i <= 12; i++) p.push([x + sin(i * TAU / 12) * r, y + cos(i * TAU / 12) * r, z])
  b.tube(p, r * .1, 5, 'gloss', { color: c }); for (let i = 0; i < 2; i++) { const a = i * E + .5; b.bar([x - sin(a) * r, y - cos(a) * r, z], [x + sin(a) * r, y + cos(a) * r, z], .03, .02, 'gloss', { color: c, flat: true }) }
  b.tube([[x, y, z - .35], [x, y, z + .04]], .035, 6, 'steel')
}
export function cabinets(b, x, z, ry, n, P, tot) { // Reihe von Schränken, Front nach +z
  b.at(x, 0, z, ry, () => {
    const w = n * .9, h = 2.15
    b.box(-w / 2, .1, -.3, w / 2, h, .3, 'plain', { color: P.cab, solid: true }); b.box(-w / 2 + .03, 0, -.26, w / 2 - .03, .1, .26, 'plain', { color: P.dark, flat: true })
    b.sign(0, h / 2 + .06, .306, w - .04, h - .14, { art: 'h_schrank', n, tot: +tot })
    b.detail(2, () => { for (let i = 0; i < n; i++) b.tube([[-w / 2 + .3 + i * .9, h, -.1], [-w / 2 + .3 + i * .9, h + .5, -.1], [-w / 2 + .5 + i * .9, h + .7, -.45]], .03, 5, 'plain', { color: P.dark }) })
  })
}
// Loch im Boden: Übergang vom Kreis zum umgebenden Quadrat
export function floorRing(b, r0, half, mat, color) {
  const n = 64, T = [], P = [], I = [], w = 4
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, s = sin(a), c = cos(a), R = half / Math.max(Math.abs(s), Math.abs(c))
    for (let k = 0; k < w; k++) { const r = r0 + (R - r0) * k / (w - 1); P.push([s * r, 0, c * r]); T.push([s * r, -c * r]) }
    if (i < n) for (let k = 0; k + 1 < w; k++) { const e = i * w + k; I.push(e, e + 1, e + w + 1, e, e + w + 1, e + w) }
  }
  b.emit(P.map(p => b.point(...p)), [b.dir(0, 1, 0)], T, I, mat, { color })
}
export function annulus(b, r1, r0, y, mat, o = {}) { // ebener Ring mit gerader Kachelung
  const T = [], K = [], I = []; for (let i = 0; i <= 64; i++) { const s = sin(i / 64 * TAU), c = cos(i / 64 * TAU); for (const r of [r0, r1]) { T.push(b.point(s * r, y, c * r)); K.push([s * r, -c * r]) } if (i < 64) { const k = i * 2; I.push(k, k + 1, k + 3, k, k + 3, k + 2) } }
  b.emit(T, [b.dir(0, 1, 0)], K, I, mat, o)
}

export function lid(b) { // das Muster aus Kanaldeckeln
  const R = random(1986), list = []
  for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) {
    const x = i * .25, z = j * .25; if (hypot(x, z) > 7.03) continue
    if (i === 24 && j === -9) continue // der herausgehobene Block
    const key = (i & 3) === 1 && (j & 3) === 1, k = R(), g = .72 + R() * .5
    const c = key && k < .72 ? shade(k < .3 ? '#a8382a' : k < .5 ? '#c4942a' : '#2f7d7c', g) : k > .965 ? shade('#c9c2ae', g) : shade(k < .12 ? '#727b80' : k < .3 ? '#a59f90' : '#90918b', g)
    list.push([x, R() * .012, z, floorTurn(R()), 1, '#' + c.map(v => (v | 0).toString(16).padStart(2, '0')).join('')])
  }
  const cap = fine => m => {
    const a = .117, t = .105, y = .034, q = (p, n, o) => m.quad(...p, 'sheet', { flat: true, color: '#ffffff', ...o })
    q([[-t, y, t], [t, y, t], [t, y, -t], [-t, y, -t]], 0, { uv: [.3, .3] })
    for (let i = 0; i < 4; i++) m.at(0, 0, 0, i * E, () => m.quad([-a, -.03, a], [a, -.03, a], [t, y, t], [-t, y, t], 'sheet', { flat: true, color: '#9a9a9a' }))
    if (fine) q([[-.045, y + .002, .014], [.045, y + .002, .014], [.045, y + .002, -.014], [-.045, y + .002, -.014]], 0, { color: '#262626' })
  }
  b.instance('deckel', cap(true), list, { far: cap(false), lod: 14 })
  b.lathe(0, -.035, 0, [[7.3, 0], [4, 0], [0, 0]], 32, 'plain', { color: '#1d1f20' })
  annulus(b, 8.02, 7.06, .045, 'tread', { color: '#6a6c69' }); b.lathe(0, 0, 0, [[8.02, 0], [8.02, .045]], 64, 'steel', { color: '#8b8b86' })
  annulus(b, 8.3, 8.14, .012, 'plain', { color: '#c9971c' })
  b.instance('ringplatte', m => { m.box(-.27, 0, -.32, .27, .03, .32, 'sheet', { flat: true, faces: 'nsewt', color: '#8f918c' }); for (const s of [-.2, .2]) m.box(-.03, .03, s - .03, .03, .05, s + .03, 'steel', { flat: true, faces: 'nsewt' }) },
    Array.from({ length: 72 }, (_, i) => { const a = i * TAU / 72; return [sin(a) * 7.55, .045, cos(a) * 7.55, a, 1, i % 6 ? '#ffffff' : '#e8b83a'] }))
}
const floorTurn = k => Math.floor(k * 4) * E

// Lademaschine (РЗМ): Turm um die eigene Achse, unten y = 0
export function machine(b, P, on) {
  const c = P.mach, o = { color: c }, fl = { color: c, flat: true }, decks = [3.1, 7.3, 11.5, 15.3]
  for (const x of [-1.55, 1.55]) for (const z of [-1.55, 1.55]) {
    b.box(x - .24, 1.1, z - .24, x + .24, 16.6, z + .24, 'sheet', { ...o, cell: 2.4 })
    b.detail(1, () => { for (let y = 1.6; y < 16; y += .7) b.box(x - .27, y, z - .06, x + .27, y + .05, z + .06, 'plain', { color: shade(c, .55), flat: true, faces: 'ewt' }) })
  }
  // Aussteifung je Geschoss
  for (const [y0, y1] of [[1.3, 3.1], [3.4, 7.3], [7.6, 11.5], [11.8, 15.3]]) for (let s = 0; s < 4; s++) b.at(0, 0, 0, s * E, () => {
    if (s === 0 && y0 === 7.6) return
    b.bar([-1.4, y0, 1.6], [1.4, y1 - .2, 1.6], .14, .1, 'plain', fl); if (y1 - y0 > 2) b.bar([1.4, y0, 1.6], [-1.4, y1 - .2, 1.6], .14, .1, 'plain', fl)
    b.box(-1.4, y1 - .32, 1.45, 1.4, y1 - .02, 1.7, 'sheet', { ...fl, faces: 'nsb' })
  })
  // Behälter in der Mitte
  b.cyl(0, 2, 0, 16.2, .98, 20, 'steel', { color: '#7e888b', cap: false, cell: 1.6 })
  b.lathe(0, .16, 0, [[.34, 0], [.34, .5], [.62, .8], [.62, 1.2], [.98, 1.9]], 20, 'steel', { color: '#6f7678' })
  for (let y = 2.3; y < 16; y += 1.35) b.cyl(0, y, 0, y + .16, 1.08, 20, 'plain', { color: shade(P.steel, .8), flat: true })
  for (const y of [4.6, 8.7, 12.8]) b.cyl(0, y, 0, y + .5, 1.02, 20, 'gloss', { color: c, flat: true, cap: false })
  b.detail(1, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2; b.tube(seg([sin(a) * 1.22, 2, cos(a) * 1.22], [sin(a) * 1.22, 15.6, cos(a) * 1.22], 4), i % 3 ? .035 : .06, 5, 'steel', { color: i % 3 ? '#a2a6a4' : '#5a6d72' }) } })
  // Schürze
  for (let s = 0; s < 4; s++) b.at(0, 0, 0, s * E, () => { b.box(-1.8, .75, 1.35, 1.8, 1.35, 1.84, 'sheet', { ...o, cell: 1.8 }); b.sign(0, 1.05, 1.85, 3.4, .32, { art: 'h_streifen' }); b.bar([-.9, .8, 1.4], [-.5, .3, .5], .1, .1, 'plain', { color: P.dark, flat: true }) })
  decks.forEach((y, i) => {
    const r = i === 3 ? 2.9 : 2.55
    for (let s = 0; s < 4; s++) b.at(0, 0, 0, s * E, () => {
      b.box(-r, y, 1.3, r, y + .12, r, 'tread', { color: P.deck, cell: 1.8, faces: 'snewtb' }); b.box(-r, y - .22, r - .08, r, y, r, 'plain', { color: shade(P.deck, .8), flat: true, faces: 'nsb' })
      b.rail([[-r + .04, r - .05], [r - .04, r - .05]], y + .12, 'gloss', { color: P.rail, solid: false, step: 1.3, r: .02 })
      b.box(-r, y + .12, r - .04, r, y + .24, r - .02, 'plain', { color: P.rail, flat: true, faces: 'ns' })
      for (const k of [-1, 1]) b.bar([k * 1.55, y - .9, 1.6], [k * 1.55, y - .05, r - .1], .09, .09, 'plain', { color: P.deck, flat: true })
    })
    if (on) { b.lamp(0, y - .3, 2.05, { w: 1.5, d: .18, power: 26, color: '#ffe2b0', range: 16, halo: .8 }); if (i & 1) b.lamp(2.1, y - .3, 0, { w: .3, d: 1.2, power: 16, color: '#ffe2b0', range: 14, halo: .5 }) }
  })
  ladder(b, 2.05, .6, 7.4, 1.95, P.rail); ladder(b, -2.05, 7.4, 15.4, -1.95, P.rail)
  // Fahrerkabine
  b.at(0, 7.42, 1.62, 0, () => {
    b.box(-1.3, 0, 0, 1.3, 2.5, 1.02, 'sheet', { color: shade(P.deck, 1.15), cell: 1.3 }); b.box(-1.45, 2.5, -.1, 1.45, 2.62, 1.2, 'sheet', { ...o, flat: true })
    b.sign(0, 1.62, 1.03, 2.36, 1.1, on ? { art: 'h_kabine', n: 4 } : { bg: '#15191a' }, { glow: on ? .34 : 0 }); b.box(-1.24, 1.02, 1, 1.24, 1.07, 1.12, 'plain', fl)
    b.sign(0, .52, 1.03, 1.7, .62, { text: 'РЗМ', fg: '#e8e2cc', bg: null })
  })
  b.box(-1.2, 12.3, 1.6, 1.2, 14.3, 1.85, 'sheet', { ...o, cell: 1.5 }); b.sign(0, 13.3, 1.86, 1.5, 1.5, { art: 'h_strahlung' })
  b.box(1.75, 7.8, -.9, 2.15, 9.6, .9, 'plain', { color: P.cab, cell: 2 }); b.box(-2.15, 3.6, -.7, -1.75, 5.2, .7, 'plain', { color: P.cab, cell: 2 }); b.box(-.5, 3.6, 1.7, .5, 4.9, 1.95, 'plain', { color: P.dark, flat: true })
  b.sign(0, 4.25, 1.96, .9, .9, { art: 'h_schrank', n: 1 })
  b.detail(2, () => { for (let i = 0; i < 6; i++) b.tube([[1.2 + i * .1, 15.2, 1.9], [1.35 + i * .1, 12, 2.05], [1.2 + i * .07, 9, 1.95], [1.5 + i * .05, 7.5, 1.85]], .03, 4, 'plain', { color: '#1f2224' }) })
  // Laufkatze mit Winden
  b.box(-2.7, 16.7, -2.5, 2.7, 17.5, 2.5, 'sheet', { color: shade(c, .85), cell: 2.5 })
  for (const x of [-1.5, 1.5]) { b.frame({ x, y: 18.2, z: -1.3, rx: E }, () => b.cyl(0, 0, 0, 2.6, .62, 14, 'steel', { color: '#5e6668', cap: true })); b.box(x - .5, 17.5, 1.5, x + .5, 18.6, 2.3, 'sheet', { color: P.cab, flat: true }) }
}
// Brücke mit zwei Kastenträgern über die Hallenbreite, Mitte bei (0, y, 0)
export function bridge(b, P, y, half, z0, h, text) {
  for (const s of [-1, 1]) {
    b.box(-half, y, s * z0 - .32, half, y + h, s * z0 + .32, 'sheet', { color: P.mach, cell: 2.5 })
    for (const v of [0, h - .1]) b.box(-half, y + v, s * z0 - .45, half, y + v + .1, s * z0 + .45, 'plain', { color: shade(P.mach, .8), cell: 6 })
    b.detail(1, () => { for (let x = -half + .8; x < half; x += 1.5) b.box(x - .04, y + .1, s * z0 + s * .32, x + .04, y + h - .1, s * z0 + s * .42, 'plain', { color: shade(P.mach, .7), flat: true }) })
    b.rail([[-half, s * (z0 + .36)], [half, s * (z0 + .36)]], y + h, 'gloss', { color: P.rail, solid: false, step: 2 })
    if (text) for (const x of [-half * .56, half * .56]) b.sign(x, y + h / 2, s * (z0 + .43), half * .62, h * .5, { text, fg: '#efe8d2', bg: '#7a3f0c00' }, { ry: s > 0 ? 0 : PI })
    b.box(s * (half + .05) - .3, y - .5, -z0 - .9, s * (half + .05) + .3, y + .35, z0 + .9, 'sheet', { color: P.steel, cell: 3 })
    for (const z of [-z0 - .3, z0 + .3]) b.frame({ x: s * half - .35, y: y - .42, z, rz: -E }, () => b.cyl(0, 0, 0, .7, .3, 12, 'steel'))
  }
}
