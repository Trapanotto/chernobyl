// Fahrgeschäfte des Vergnügungsparks. Lage und Drehung nach OpenStreetMap (ODbL).
import { sin, cos, PI, TAU, abs, random, norm } from '../math.js'

export const rad = { x: -16.295, z: -265.82, a: .5634, hub: 14.155, r: 11.59 }
export const bahn = { x: -59.04, z: -181.89, a: .5146, w: 8.7, d: 24.15 }
export const boote = { x: -41.11, z: -212.92, a: .6355 }
export const karussell = { x: -35.83, z: -235.6, a: .586 }
export const lokal = (m, u, v) => [m.x + cos(m.a) * u + sin(m.a) * v, m.z - sin(m.a) * u + cos(m.a) * v]
// Lack im Frühjahr 1986, Rost im Herbst 2019
export const lack = (era, neu, alt, m = 'plain') => era === 2 ? ['rust', { color: alt }] : [m, { color: neu }]

// Drehkörper mit abgerundet rechteckigem Grundriss: profile [[Faktor, y], ...]
export function oval(b, hx, hz, profile, sides, mat, o = {}) {
  const P = [], N = [], T = [], I = [], w = sides + 1, e = 2 / (o.pow || 3)
  profile.forEach(([k, y], j) => {
    const p = profile[Math.max(0, j - 1)], q = profile[Math.min(profile.length - 1, j + 1)], ny = (p[0] - q[0]) * (hx + hz) / 2, nr = q[1] - p[1]
    for (let i = 0; i <= sides; i++) {
      const a = i / sides * TAU, s = sin(a), c = cos(a), x = Math.sign(s) * abs(s) ** e, z = Math.sign(c) * abs(c) ** e
      const n = norm([Math.sign(s) * abs(s) ** (2 - e) / hx, 0, Math.sign(c) * abs(c) ** (2 - e) / hz])
      P.push(b.point(x * hx * k, y, z * hz * k)); N.push(b.dir(n[0] * nr, ny, n[2] * nr)); T.push([i / sides * 4, y])
      if (i < sides && j < profile.length - 1) { const f = j * w + i; I.push(f, f + 1, f + w + 1, f, f + w + 1, f + w) }
    }
  })
  b.emit(P, N, T, I, mat, o)
}

export function gondel(b, era, fern) {
  const [m, g] = lack(era, '#e3a91c', '#a88a42'), [n, r] = lack(era, '#8c2b1f', '#6d3f2c'), s = fern ? 8 : 14
  const dach = [[1.0, -.62], [.98, -.4], [.82, -.16], [.45, -.03], [.02, .03]], wanne = [[.7, -1.9], [.88, -1.8], [.95, -1.5], [.95, -1.1]]
  b.lathe(0, 0, 0, dach, s, m, g); b.lathe(0, 0, 0, wanne, s, m, g)
  if (fern) { b.disc(0, -1.12, 0, .93, s, m, { color: era === 2 ? '#57462a' : '#8a6a22' }); b.disc(0, -.6, 0, .97, s, m, { ...g, down: true }); return }
  b.lathe(0, 0, 0, dach.map(([x, y]) => [x * .98, y - .02]), s, m, { ...g, inside: true }); b.lathe(0, 0, 0, wanne.map(([x, y]) => [x * .97, y + .01]), s, m, { ...g, inside: true })
  b.disc(0, -1.84, 0, .86, s, 'parquet', { color: era === 2 ? '#5b4a35' : '#94714a' }); b.disc(0, -1.9, 0, .7, s, m, { ...g, down: true })
  b.lathe(0, -1.1, 0, [[.94, -.03], [.99, 0], [.94, .03]], s, n, r); b.lathe(0, -.62, 0, [[.98, -.03], [1.03, 0], [.99, .03]], s, n, r)
  b.tube([[0, -1.85, 0], [0, .02, 0]], .045, 6, 'plain', { color: '#5a4a40' })
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = sin(a), z = cos(a); b.tube([[x * .93, -1.1, z * .93], [x * .97, -.6, z * .97]], .02, 4, n, r) }
  for (const k of [-1, 1]) { b.box(k * .36, -1.46, -.42, k * .78, -1.4, .42, m, { ...g, flat: true }); b.box(k * .74, -1.4, -.4, k * .8, -.98, .4, m, { ...g, flat: true }) }
}

export function riesenrad(b, era) {
  const { hub, r: R } = rad, [m, red] = lack(era, '#8c2b1f', '#74432f'), eisen = lack(era, '#6d5244', '#5c3b2c'), W = 1.175, t = TAU / 20, F = { flat: true }
  b.at(rad.x, 0, rad.z, rad.a, () => {
    const p = (r, a, z) => [r * sin(a), hub - r * cos(a), z], S = (x, y, w, mm = m, c = red) => b.bar(x, y, w, w, mm, { ...c, flat: true, faces: 'ewtb' })
    b.finer(30, () => {
      for (const s of [-1, 1]) {
        const z = s * W
        for (let i = 0; i < 20; i++) {
          const a = i * t
          S(p(.5, a, z), p(R, a, z), .085); S(p(R, a, z), p(R, a + t, z), .075)
          S(p(3.67, a, z), p(3.67, a + t, z), .11); S(p(4.15, a, z), p(4.15, a + t, z), .09)
          if (s > 0) S(p(R, a, -W), p(R, a, W), .08)
          b.detail(1, () => {
            S(p(.6, a - t * 1.55, z), p(R, a, z), .036, ...eisen); S(p(10.85, a, z), p(R, a + t, z), .034, ...eisen)
            S(p(3.67, a, z), p(4.15, a + t, z), .055)
            if (s > 0) { S(p(3.9, a, -W), p(3.9, a, W), .08, ...eisen); S(p(3.9, a, -W), p(3.9, a + t, W), .04, ...eisen) }
          })
        }
        b.frame({ y: hub, z, rx: PI / 2 }, () => { b.cyl(0, -.12, 0, .12, .68, 16, m, red); b.disc(0, -.12, 0, .68, 16, m, { ...red, down: true }); b.lathe(0, 0, 0, [[.4, s > 0 ? .12 : -.6], [.4, s > 0 ? .6 : -.12]], 12, m, red) })
        for (const k of [-1, 1]) {
          const x = 4.81 * k, z0 = s * 3.27, leg = (d, u = 0) => [x * (1 - d) + u, .92 + (hub - .92) * d, z0 - s * 1.5 * d]
          b.box(x - .7, 0, z0 - .7, x + .7, .84, z0 + .7, 'concrete', { solid: true, color: '#8d877c', cell: .8 }); b.box(x - .5, .84, z0 - .5, x + .5, .95, z0 + .5, m, { ...red, flat: true })
          b.solid(x * .93 - .5, 0, z0 - s * .1 - .5, x * .93 + .5, 3, z0 - s * .1 + .5)
          b.bar(leg(0), leg(1), .46, .5, m, { ...red, cell: 2.5 })
          b.detail(1, () => { for (const u of [-.25, .25]) for (const v of [-.27, .27]) { const q = leg(0, u), w = leg(1, u); q[2] += v; w[2] += v; S(q, w, .07) } for (let i = 1; i < 6; i++) { const q = leg(i / 6), w = leg(i / 6 + .012); b.bar(q, w, .62, .64, m, { ...red, flat: true }) } })
          if (k < 0 && s > 0) b.detail(1, () => { for (const u of [.42, .84]) S(leg(.01, u), leg(.93, u), .05); for (let i = 0; i < 34; i++) S(leg(.02 + i * .027, .42), leg(.02 + i * .027, .84), .035, ...eisen) })
        }
        S([-3.35, 5.05, s * 2.79], [3.35, 5.05, s * 2.79], .2); S([-3.35, 5.05, s * 2.79], [1.6, 9.7, s * 2.25], .1); S([3.35, 5.05, s * 2.79], [-1.6, 9.7, s * 2.25], .1)
      }
      for (const k of [-1, 1]) S([3.35 * k, 5.05, -2.8], [3.35 * k, 5.05, 2.8], .16)
      b.frame({ y: hub, rx: PI / 2 }, () => b.cyl(0, -2.4, 0, 2.4, .27, 12, ...eisen)); b.frame({ y: hub, rx: PI / 2 }, () => b.disc(0, -2.4, 0, .27, 12, eisen[0], { ...eisen[1], down: true }))
    })
    // Bretterpodest mit Treppe
    const holz = era === 2 ? '#6d5e49' : '#a0774c', H = .674, X = 5.4, Z = 4.45
    for (let i = 0; i < 18; i++) for (const k of [-1, 0, 1]) { if (era === 2 && k && (i * 7 + k * 3) % 11 === 4) continue; const z = -Z + .25 + i * .494; b.box(k * 3.6 - 1.79, H - .05, z - .235, k * 3.6 + 1.79, H, z + .235, 'parquet', { color: holz, vary: .22, flat: true, faces: 'nsewt' }) }
    b.plane(-X, -Z, X, Z, .3, 'plain', { color: '#241f1a', cell: 4 }); for (const s of [-1, 1]) { b.box(-X, .1, s * Z - .06, X, H - .05, s * Z + .06, m, { ...red, cell: 3 }); b.box(s * X - .06, .1, -Z, s * X + .06, H - .05, Z, m, { ...red, cell: 3 }) }
    b.floor(-X, -Z, X, Z, H); b.ramp(-1.5, 6.1, 1.5, 4.4, 0, H)
    for (let i = 0; i < 4; i++) b.box(-1.5, .1 + i * .15, 6.1 - i * .42, 1.5, .16 + i * .15, 5.62 - i * .42, 'parquet', { color: holz, vary: .2, flat: true })
    const gel = era === 2 ? '#8b6a38' : '#c98f22', rl = { color: gel, step: 1.35, r: .024 }
    b.detail(1, () => { b.rail([[-1.5, Z], [-X, Z], [-X, -Z], [X, -Z], [X, Z], [1.5, Z]], H, era === 2 ? 'rust' : 'plain', rl); for (const s of [-1, 1]) b.rail([[s * 1.5, 6.1, .04], [s * 1.5, 4.4, H]], 0, era === 2 ? 'rust' : 'plain', { ...rl, step: 3 }) })
    b.solid(-1, H, -1, 1, 3, 1); for (const s of [-1, 1]) b.solid(s * 3.58 - 1, 1.2, -1, s * 3.58 + 1, 3.2, 1)
    // Schaltkasten
    b.box(-4.8, H, 2.9, -4, H + 1.15, 3.4, 'sheet', { color: era === 2 ? '#5d6a63' : '#4f7a78', solid: true, cell: .6 })
    const Q = i => p(R, i * t, 0), rest = []
    for (let i = 0; i < 20; i++) {
      const q = Q(i)
      if ([0, 1, 2, 18, 19].includes(i)) b.part('gondel', ...q, g => gondel(g, era), { kind: 'sway', axis: [0, 0, 1], speed: .7 + i % 3 * .13, amp: .012 + i % 4 * .006, phase: i * 1.3 })
      else rest.push([...q, (i * 37 % 7 - 3) * .012, 1, era === 2 ? ['#ffffff', '#d8c6b2', '#e8dccb'][i % 3] : '#ffffff'])
    }
    b.instance('gondeln', g => gondel(g, era), rest, { far: g => gondel(g, era, true), lod: 38 })
  })
}

export function wagen(b, era, fern) {
  const mat = era === 2 ? 'rust' : 'gloss', body = { color: '#e9e4da' }, s = fern ? 10 : 18
  oval(b, .62, .98, fern ? [[.9, .04], [1, .14], [.9, .26]] : [[.88, .03], [.98, .06], [1.02, .14], [.98, .22], [.88, .25]], s, 'plain', { color: '#232426' })
  oval(b, .54, .87, fern ? [[.93, .24], [1, .45], [.8, .66], [0, .6]] : [[.93, .22], [1, .36], [.99, .5], [.9, .62], [.8, .66], [.72, .65], [.68, .38], [0, .36]], s, mat, body)
  // Motorhaube, Lehne, Sitz
  b.frame({ y: .56, z: -.46, s: [.46, .2, .36] }, () => b.sphere(0, 0, 0, 1, mat, { ...body, half: true, seg: fern ? 3 : 5, sides: s }))
  b.box(-.36, .36, .34, .36, .92, .5, 'plain', { color: '#5a3a30', flat: true })
  if (fern) return
  b.box(-.36, .36, .0, .36, .47, .36, 'plain', { color: '#5a3a30', flat: true })
  oval(b, .56, .89, [[1, .4], [1.02, .42], [1, .44]], s, 'steel', { color: '#a8a49c' })
  for (const k of [-1, 1]) { b.frame({ x: k * .24, y: .5, z: -.84, rx: -PI / 2 }, () => { b.cyl(0, 0, 0, .05, .085, 10, 'steel', { color: '#a5a29a' }); b.disc(0, .052, 0, .065, 10, 'plain', { color: '#d5cfb8' }) }) }
  b.box(-.36, .36, -.875, .36, .4, -.83, 'steel', { flat: true }); b.tube([[0, .5, -.25], [0, .76, -.06]], .02, 5, 'steel')
  b.frame({ y: .77, z: -.05, rx: .9 }, () => { b.lathe(0, 0, 0, [[.15, -.012], [.172, 0], [.15, .012], [.142, 0], [.15, -.012]], 12, 'plain', { color: '#1f1f20' }); b.box(-.15, -.006, -.012, .15, .006, .012, 'steel', { flat: true }) })
  b.tube([[0, .6, .72], [0, 1.4, .76], [0, 3.62, .74]], .018, 5, 'steel', { color: '#8c7f74' })
}
const autos = [[-2.44, -10.32, 2.75, 1], [1.49, -9.55, 3.64, 0], [2.82, -6.01, 1.87, 2], [-2.75, -6.45, 3.61, 2], [-1.65, -3.4, 2.43, 0], [2.47, -2.64, 3.32, 1], [-2.58, .11, .42, 1], [2.31, 1.16, 1.95, 3], [-2.26, 3.58, 2.78, 0], [2.72, 5.09, 1.74, 0], [-1.97, 7.43, -.14, 1], [2.11, 9.13, 3.96, 0]]

export function autoscooter(b, era) {
  const [m, red] = lack(era, '#8a2e20', '#70402d'), hell = lack(era, '#cfc6ae', '#a18f74'), y = .19, D = bahn.d / 2, W = bahn.w / 2
  b.at(bahn.x, 0, bahn.z, bahn.a, () => {
    b.plane(-6.2, -13.7, 6.2, 13.7, .06, 'concrete', { color: '#7f7b72', cell: 3 }); b.box(-W - .1, 0, -D - .1, W + .1, y, D + .1, 'tread', { color: era === 2 ? '#6b5442' : '#7b7770', cell: 2, faces: 'nsewt' }); b.floor(-W - .1, -D - .1, W + .1, D + .1, y); b.floor(-6.2, -13.7, 6.2, 13.7, .06)
    // Bande
    const zaun = (a, c) => {
      const l = Math.hypot(c[0] - a[0], c[1] - a[1])
      b.at(a[0], y, a[1], Math.atan2(-(c[1] - a[1]), c[0] - a[0]), () => { b.box(0, 0, -.07, l, .26, .07, 'plain', { color: '#3a3330', cell: 3 }); b.box(0, .26, -.08, l, .31, .08, 'steel', { color: '#8f887c', flat: true }); b.solid(0, 0, -.08, l, 1, .08) })
      b.detail(1, () => b.rail([a, c], y, hell[0], { ...hell[1], h: .92, step: 1.35, solid: false }))
    }
    for (const s of [-1, 1]) { zaun([s * W, -D], [s * W, -1.2]); zaun([s * W, 1.2], [s * W, D]) }
    zaun([-W, -D], [W, -D]); zaun([-W, D], [-1.2, D]); zaun([1.2, D], [W, D])
    // Stützen und Binder
    const stuetze = i => { i.box(-.13, 0, -.13, .13, 4.12, .13, hell[0], { ...hell[1], cell: 1.6 }); i.box(-.26, 0, -.23, .26, .45, .23, 'concrete', { color: '#77726a', flat: true }); for (const s of [-1, 1]) i.bar([s * .16, .3, 0], [s * .42, 4.1, 0], .07, .07, m, { ...red, flat: true }); i.solid(-.26, 0, -.24, .26, 4, .24) }
    const P = []; for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) P.push([s * 4.96, 0, i * 4.09, 0]); b.instance('stuetzen', stuetze, P)
    const binder = i => { const B = (p, q, w = .07) => i.bar(p, q, w, w, m, { ...red, flat: true, faces: 'ewtb' }); B([-5.3, 4.12, 0], [5.3, 4.12, 0], .13); for (const s of [-1, 1]) { B([s * 5.3, 4.37, 0], [0, 5.22, 0], .12); for (let j = 1; j <= 5; j++) { const x = s * j * .9; B([x, 4.12, 0], [x, 5.22 - j * .144, 0]); B([x, 4.12, 0], [s * (j - 1) * .9, 5.22 - (j - 1) * .144, 0]) } } }
    b.instance('binder', binder, Array.from({ length: 7 }, (_, i) => [0, 0, (i - 3) * 4.09]), { solid: false })
    for (const x of [-5.3, -3.4, -1.7, 0, 1.7, 3.4, 5.3]) b.box(x - .05, 5.24 - abs(x) * .16, -12.6, x + .05, 5.34 - abs(x) * .16, 12.6, m, { ...red, cell: 5 })
    for (const s of [-1, 1]) b.detail(1, () => b.truss([s * 4.96, 4.06, -12.27], [s * 4.96, 4.06, 12.27], .3, 24, m, { ...red, t: .06, flat: true, faces: 'ewtb' }))
    // Dach: 1986 geschlossen, 2019 fehlen die meisten Bahnen
    const R = random(77)
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
      const k = R(); if (era === 2 && k < .8) continue
      const x0 = s * j * 2.7, x1 = s * (j + 1) * 2.7, z0 = -12.27 + i * 4.09, z1 = z0 + 4.07, h = x => 5.36 - abs(x) * .16, q = [[x0, h(x0), z1], [x1, h(x1) + (era === 2 ? -.25 * k : 0), z1], [x1, h(x1), z0], [x0, h(x0), z0]]
      b.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), 'sheet', { color: era === 2 ? '#6e4c3a' : '#8c4334', double: true, cell: 2.5 })
    }
    b.detail(2, () => { for (let i = -12; i <= 12; i++) if (era < 2 || i % 4 === 1) b.box(i * .4 - .008, 3.88, -12.2, i * .4 + .008, 3.9, 12.2, 'plain', { color: '#4a4440', flat: true, faces: 'bew' }); if (era < 2) for (let i = -15; i <= 15; i++) b.box(-4.9, 3.87, i * .8 - .008, 4.9, 3.885, i * .8 + .008, 'plain', { color: '#4a4440', flat: true, faces: 'bns' }) })
    // Schriftblende über dem Zugang
    b.frame({ z: 12.7, y: 4.66 }, () => { b.box(-2.6, -.36, -.05, 2.6, .36, .05, hell[0], { ...hell[1], cell: 2 }); b.sign(0, 0, .065, 4.7, .6, { text: 'АВТОДРОМ', fg: era === 2 ? '#7d4634' : '#a03325', weight: 800, pad: .05 }); for (const k of [-1.9, 1.9]) b.bar([k, -.5, -.1], [k, .1, -.1], .08, .08, m, red) })
    const col = [era === 2 ? '#d9a83a' : '#f2b61f', era === 2 ? '#a8513f' : '#bb3226', era === 2 ? '#8e9a58' : '#9ab63a', era === 2 ? '#6f8794' : '#3f7cad']
    const mit = c => { wagen(c, era); c.solid(-.6, 0, -.94, .6, .9, .94) }
    b.instance('wagen', mit, autos.map(([x, z, a, c]) => [x, y, z, a, 1, col[c]]), { far: c => wagen(c, era, true), lod: 22 })
    if (era === 1) for (const z of [-8, 0, 8]) b.lamp(0, 3.8, z, { w: 1.6, d: .7, power: 34, color: '#ffcf94', halo: .7 })
  })
}

export function schiffschaukeln(b, era) {
  const [m, red] = lack(era, '#8c2b1f', '#70402d'), gelb = lack(era, '#e0a822', '#bb9038')
  b.at(boote.x, 0, boote.z, boote.a, () => {
    b.box(-7.3, 0, -2.9, 7.3, .14, 2.9, 'concrete', { color: '#7d786e', cell: 2.5, faces: 'nsewt' }); b.floor(-7.3, -2.9, 7.3, 2.9, .14)
    const top = 4.5, F = { ...red, flat: true, faces: 'ewtb' }
    for (let i = 0; i <= 5; i++) { const x = -6.75 + i * 2.7; for (const s of [-1, 1]) b.bar([x, .1, s * 2.4], [x, top, 0], .12, .12, m, F); b.bar([x, 1.5, -1.66], [x, 1.5, 1.66], .07, .07, m, F); b.solid(x - .1, 0, -2.5, x + .1, 2.2, 2.5) }
    b.bar([-6.9, top, 0], [6.9, top, 0], .16, .18, m, { ...red, cell: 3 }); for (const s of [-1, 1]) b.bar([-6.8, .2, s * 2.4], [6.8, .2, s * 2.4], .1, .1, m, { ...red, cell: 4 })
    const boot = g => {
      const seite = [[-1.35, -2.75], [-1.1, -3.35], [-.55, -3.72], [.55, -3.72], [1.1, -3.35], [1.35, -2.75]]
      for (let i = 0; i < 5; i++) { const [a, y0] = seite[i], [c, y1] = seite[i + 1]; g.quad([-.5, y0, a], [.5, y0, a], [.5, y1, c], [-.5, y1, c], gelb[0], { ...gelb[1], flat: true, double: true }) }
      for (const s of [-1, 1]) { const P = [[0, -2.75], ...seite.map(p => p)]; for (let i = 1; i < 6; i++) { const t = [P[0], P[i], P[i + 1]].map(([z, y]) => g.point(s * .5, y, z)); for (const d of [1, -1]) g.emit(t, [g.dir(d, 0, 0)], [[0, 0], [1, 0], [1, 1]], d > 0 ? [0, 1, 2] : [0, 2, 1], gelb[0], gelb[1]) } for (const k of [-1, 1]) g.bar([s * .5, -2.75, k * 1.2], [s * .42, 0, 0], .05, .05, m, F); g.bar([s * .5, -2.75, -1.35], [s * .5, -2.75, 1.35], .05, .06, m, F) }
      for (const k of [-.7, .7]) g.box(-.48, -3.3, k - .18, .48, -3.24, k + .18, 'parquet', { color: '#7a5f43', flat: true })
    }
    const still = []
    for (let i = 0; i < 5; i++) { const x = -5.4 + i * 2.7; b.solid(x - .55, .6, -1.35, x + .55, 1.9, 1.35); if (i % 2) b.part('boot', x, top, 0, boot, { kind: 'sway', axis: [1, 0, 0], speed: 1.1 + i * .08, amp: era === 2 ? .05 : .025, phase: i }); else still.push([x, top, 0]) }
    b.instance('boote', boot, still)
  })
}

export function kettenkarussell(b, era) {
  const [m, red] = lack(era, '#8c2b1f', '#70402d'), holz = era === 2 ? '#665743' : '#a5794a', H = .44
  b.at(karussell.x, 0, karussell.z, karussell.a, () => {
    for (let i = 0; i < 8; i++) b.at(0, 0, 0, i * PI / 4, () => {
      const r = 6.3, w = r * Math.tan(PI / 8)
      for (let j = 0; j < 9; j++) { if (era === 2 && (i * 5 + j * 3) % 13 === 2) continue; const a = 1.1 + j * .58, k = Math.tan(PI / 8); b.quad([-(a + .55) * k, H, a + .55], [(a + .55) * k, H, a + .55], [a * k, H, a], [-a * k, H, a], 'parquet', { color: holz, vary: .22, flat: true }) }
      b.quad([-w, 0, r + .05], [w, 0, r + .05], [w, H, r], [-w, H, r], m, { ...red, cell: 3 }); b.solid(-w, 0, 0, w, H, r)
      // Arm mit Doppelsitz
      const F = { ...red, flat: true, faces: 'ewtb' }
      b.bar([0, 2.6, .3], [0, 3.5, 5.2], .1, .12, m, F); b.bar([0, 1.5, .4], [0, 3.05, 3.4], .07, .07, m, F); b.bar([0, 3.5, 5.2], [Math.sin(PI / 4) * 5.2, 3.5, Math.cos(PI / 4) * 5.2], .06, .06, m, F)
      for (const s of [-.42, .42]) b.bar([s, 1.05, 5.2], [s * .3, 3.5, 5.2], .035, .035, m, F)
      b.box(-.5, 1, 4.95, .5, 1.05, 5.4, 'parquet', { color: holz, flat: true }); b.box(-.5, 1.1, 5.38, .5, 1.5, 5.42, 'parquet', { color: holz, flat: true }); b.solid(-.5, .9, 4.95, .5, 1.6, 5.45)
    })
    b.plane(-4.3, -4.3, 4.3, 4.3, .12, 'plain', { color: '#241f1a', flat: true })
    b.cyl(0, 0, 0, 1.2, .95, 14, m, { ...red, solid: true }); b.cyl(0, 1.2, 0, 3, .2, 10, m, red); b.cyl(0, 2.45, 0, 2.75, .5, 12, m, red)
  })
}
