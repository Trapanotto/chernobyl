// Zerstörte Halle: Nacht zum 26. April 1986 und Zustand 2019. Beide teilen dieselbe Zufallsfolge,
// damit jedes Trümmerteil an derselben Stelle liegt.
import { sin, cos, PI, TAU, hypot, min, max, abs, clamp, smooth, random, norm, cross, round, ceil } from '../math.js'
import { X, S, N, H, W, G, DOOR, E, shade, onWall, seg, annulus, machine, bridge } from './halle-teile.js'
const { exp } = Math
const R0 = 7.35, STRIP = 8.3
const wave = (x, z) => sin(x * 1.3 + z * .7) * .5 + sin(z * 1.9 - x * .6) * .3 + sin(x * 2.9 + z * 3.3) * .2
// Höhe der Trümmer. Der Streifen an der Ostwand und der Schacht bleiben frei.
function heap(x, z) {
  const r = hypot(x, z), keep = max(smooth((STRIP - .1 - x) / 2.4), smooth((-26.4 - z) / 3.5))
  let h = .55 + 3.6 * exp(-(((z + 15) / 8) ** 2) - ((x + 1) / 9) ** 2) + 3.1 * smooth((-x - 6) / 6) * smooth((13 - z) / 8) * smooth((z + 40) / 14) + 1.5 * smooth((z - 7) / 5) + 1.4 * exp(-(((z + 40) / 7) ** 2)) + .8 * exp(-(((z + 29) / 3) ** 2))
  h += wave(x, z) * (.3 + h * .16); h = max(.05, h) * keep
  return r < 10 ? h * smooth((r - R0 + 1.6) / 3.2) : h
}
const gone = (x, z) => (x / 13.5) ** 2 + ((z + 7) / 25) ** 2 + wave(x * .5, z * .5) * .28 < 1 // Loch im Dach

// Obere Wandplatten eines Jochs, zum Schacht hin herausgebrochen
export function damage(b, side, i, z, P, wall) {
  const R = random(300 + i * 2 + (side > 0))
  for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) {
    const y0 = 21 + j * 3.5, x0 = -W / 2 + k * W / 2, zz = z - side * (x0 + W / 4), near = 1.18 - abs(zz + 7) / 26 + j * .1, r = R(), r2 = R(), r3 = R(), c = shade(wall, .8 + r3 * .3)
    if (r < near) {
      if (r2 < .55) b.frame({ x: x0 + W / 4 + (r3 - .5), y: y0 + .2, z: r2 * .8, rz: (r3 - .5) * .7, rx: (r2 - .25) * .5 }, () => b.box(-W / 4 * r3 - .3, 0, -.15, W / 4 * r2 + .5, 1 + r3 * 1.6, .15, 'block', { color: c, cell: 2.4 }))
      else for (let q = 0; q < 2; q++) { const u = x0 + 1 + q * 1.1; b.tube([[u, y0, -.1], [u + .1, y0 + .9, .1], [u + (r3 - .5) * 1.6, y0 + 1.4 + r3, .7 * q]], .025, 4, 'rust', { color: P.dark }) }
    } else b.box(x0, y0, -.3, x0 + W / 2, y0 + 3.5, 0, 'block', { color: c, cell: 2.4 })
  }
}

function rubble(b, era, P) {
  const late = era === 2, col = late ? '#8d877b' : '#6d665c', pt = (x, z) => { const h = heap(x, z); return [x, h < .04 ? -.07 : h, z] }, T = [], Q = [], K = [], I = []
  const nrm = (x, z) => norm([heap(x - .3, z) - heap(x + .3, z), .6, heap(x, z - .3) - heap(x, z + .3)])
  // Um den Schacht als Ring, dahinter als Raster
  const n = 72, w = 8
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, s = sin(a), c = cos(a), e = max(abs(s) / (s > 0 ? STRIP + .1 : X), abs(c) / (c > 0 ? S : 12)), far = 1 / e
    for (let k = 0; k < w; k++) { const r = R0 + (far - R0) * (k / (w - 1)) ** 1.15, x = s * r, z = c * r; T.push(pt(x, z)); Q.push(nrm(x, z)); K.push([x, -z]); if (i < n && k + 1 < w) { const q = i * w + k; I.push(q, q + 1, q + w + 1, q, q + w + 1, q + w) } }
  }
  // Je Viertel ausgeben, damit die Abschnitte passen
  b.emit(T, Q, K, I, 'debris', { color: col })
  const grid = (x0, z0, x1, z1, c) => { const nx = round((x1 - x0) / c), nz = round((z1 - z0) / c), P = [], M = [], U = [], J = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; P.push(pt(x, z)); M.push(nrm(x, z)); U.push([x, -z]); if (i < nx && j < nz && max(heap(x, z), heap(x + c, z), heap(x, z + c), heap(x + c, z + c)) > .04) { const q = j * (nx + 1) + i; J.push(q, q + nx + 1, q + nx + 2, q, q + nx + 2, q + 1) } } b.emit(P, M, U, J, 'debris', { color: col }) }
  grid(-X, -30, X, -12, 1.1); grid(-X, -48, X, -30, 1.5); grid(-X, N, X, -48, 2)
  // Brocken in Gruppen, damit wenige Aufrufe genügen
  const R = random(8611), rr = (a, c) => a + (c - a) * R()
  const shard = (m, Z, x, y, z, w, h, d, o) => {
    const c = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]].map(([a, e, f]) => [a * w * (.38 + Z() * .24), e * h * (.4 + Z() * .2), f * d * (.38 + Z() * .24)])
    m.frame({ x, y, z, rx: (Z() - .5) * o.tilt, ry: Z() * 6.3, rz: (Z() - .5) * o.tilt }, () => [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7]].forEach((f, i) => m.quad(...f.map(k => c[k]), o.mat || 'concrete', { flat: true, color: i === 4 ? o.top : o.side })))
  }
  const side = late ? '#7d766a' : '#7f776b', top = late ? '#bdb8ac' : '#8d8578', L = [[], [], [], []]
  const put = (k, x, z, s, sink = .1) => { if (k > 1 && [-10.4, 6.8].some(a => [-20, -28].some(c => hypot(x - a, z - c) < 3.4)) || hypot(x, z) < R0 + .5 || x > STRIP - .5 && z > -27.5 || abs(x) > 11.6 || z > S - .5 || z < N + 1) return; L[k].push([x, heap(x, z) - s * (sink + .45 * hypot(heap(x + .4, z) - heap(x - .4, z), heap(x, z + .4) - heap(x, z - .4))), z, R() * TAU, s, '#' + (0xffffff - Math.floor(R() * 5) * 0x101010).toString(16)]) }
  for (let i = 0; i < 220; i++) put(i % 2, rr(-11.5, 8), rr(-24, 12.4), rr(.6, 1.35))
  for (let i = 0; i < 70; i++) { const a = R() * TAU, r = R0 + rr(.6, 2.4); put(i % 2, sin(a) * r, cos(a) * r, rr(.5, .95)) }
  for (let i = 0; i < 85; i++) put(i % 2, rr(-11.5, 11.5), rr(-60, -24), rr(.5, 1.2))
  for (let i = 0; i < 46; i++) put(2, rr(-11, 7), rr(-34, 12), rr(.7, 1.5), -.1)
  for (let i = 0; i < 90; i++) put(3, rr(-11.5, 7.8), rr(-36, 12.4), rr(.7, 1.6), 0)
  const cluster = (seed, n) => m => { const Z = random(seed); for (let i = 0; i < n; i++) { const s = i ? .18 + Z() * .5 : .8; shard(m, Z, i ? (Z() - .5) * 1.7 : 0, .08 + s * .2, i ? (Z() - .5) * 1.7 : 0, s, s * (.25 + Z() * .4), s * (.7 + Z() * .7), { tilt: 1.1, top, side }) } }
  b.instance('schutt1', cluster(3, 7), L[0], { far: cluster(3, 4), lod: 17 }); b.instance('schutt2', cluster(8, 7), L[1], { far: cluster(8, 4), lod: 17 })
  const grit = m => { const Z = random(63); for (let i = 0; i < 12; i++) { const s = .05 + Z() * .14; m.frame({ x: (Z() - .5) * 1.2, y: s * .1, z: (Z() - .5) * 1.2, ry: Z() * 6, rz: (Z() - .5), rx: (Z() - .5) }, () => m.box(-s / 2, -s * .3, -s * .4, s / 2, s * .3, s * .4, 'concrete', { flat: true, faces: 'nsewt', color: Z() < .15 ? '#7d4a38' : top })) } }
  const F = []; for (let i = 0; i < 900 && F.length < 420; i++) { const x = rr(-11.5, 8.2), z = rr(-26, 12.4); if (hypot(x, z) > R0 + .4) F.push([x, heap(x, z) - .02, z, R() * 6, rr(.6, 1.3)]) }
  b.detail(2, () => b.instance('kies', grit, F))
  b.instance('platte', m => { const Z = random(5); shard(m, Z, 0, .3, 0, 2.6, .28, 1.9, { tilt: .9, top, side, mat: 'block' }); shard(m, Z, .9, .2, 1, 1.3, .22, 1.1, { tilt: 1.2, top, side, mat: 'block' }) }, L[2])
  b.instance('stahl', m => { const Z = random(12), o = { color: late ? '#6b4732' : '#3b3634' }; for (let i = 0; i < 3; i++) { const a = Z() * 6, l = .8 + Z(); m.tube([[0, 0, 0], [cos(a) * l * .4, .5 + Z() * .4, sin(a) * l * .4], [cos(a + .4) * l, .7 + Z() * .7, sin(a + .4) * l], [cos(a + .8) * l * 1.6, .1 + Z() * .5, sin(a + .8) * l * 1.6]], .013 + Z() * .02, 4, 'plain', o) } }, L[3])
}

function shaft(b, era, P) { // der offene Schacht mit der hochkant stehenden Platte
  const late = era === 2, R = random(1661), rr = (a, c) => a + (c - a) * R()
  b.lathe(0, -9, 0, Array.from({ length: 8 }, (_, i) => [R0 + (i % 2) * .06, 9.2 * i / 7]), 48, 'block', { color: late ? '#5c564d' : '#5e534a', inside: true })
  b.lathe(0, 0, 0, [[R0 + .9, -.2], [R0 + .8, .5], [R0 + .25, .62], [R0 - .05, .3], [R0, 0]], 48, 'rust', { color: late ? '#6d4a35' : '#4a4038' })
  // Reste der Kanäle und Halteringe an der Schachtwand
  for (let i = 0; i < 40; i++) { const a = i * TAU / 40, k = R(); b.at(sin(a) * (R0 - .1), 0, cos(a) * (R0 - .1), a, () => b.box(-.09, -8.6, -.16 - k * .12, .09, -.4 - k * k * 4.5, .1, 'plain', { color: late ? '#5a4a3e' : k > .6 ? '#4a3a32' : '#6b564a', cell: 2.7, faces: 'newt' })) }
  for (const y of [-1.6, -4.1, -6.4]) b.lathe(0, y, 0, [[R0 - .02, 0], [R0 - .34, 0], [R0 - .34, .16], [R0 - .02, .16]], 40, 'plain', { color: late ? '#6a4c3a' : '#53423a', inside: true })
  // Verbogene Reste des Stahlrings
  for (let i = 0; i < 40; i++) { const a = i * TAU / 40, k = R(); if (k < .35) continue; b.frame({ x: sin(a) * (R0 + .45), y: .6 + k * .15, z: cos(a) * (R0 + .45), ry: a, rx: (R() - .4) * 1.1, rz: (R() - .5) * .5 }, () => b.box(-.42, 0, -.45, .42, .08, .45, 'sheet', { color: late ? '#7d523a' : '#544840', flat: true })) }
  // Schachtgrund
  const n = 40, w = 11, bot = (r, a) => -7.6 + 3.4 * exp(-((r / 4) ** 2)) + wave(sin(a) * r * 1.4, cos(a) * r * 1.4) * .7
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < w; k++) {
    const p = (i, k) => { const r = k / (w - 1) * R0, a = i / n * TAU; return [sin(a) * r, bot(r, a), cos(a) * r] }, q = [p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k)], f = R(), hot = late ? 0 : .1 + 1.5 * smooth((wave(q[0][0] * 1.7, q[0][2] * 1.7) + f * .5 - .1) * 1.3) * (1 - k / w * .55)
    b.emit(q, [[0, 1, 0]], q.map(v => [v[0], v[2]]), [0, 1, 2, 0, 2, 3], 'debris', { color: late ? '#6a645a' : hot > .3 ? '#ff5a18' : '#5a2c1a', glow: hot })
  }
  const lumps = []; for (let i = 0; i < 60; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 6.6; lumps.push([sin(a) * r, bot(r, a) + .1, cos(a) * r, R() * 6, rr(.5, 1.5)]) }
  const lump = hot => m => { m.frame({ rx: .5, rz: .3 }, () => m.box(-.3, -.2, -.4, .3, .25, .4, 'debris', hot ? { color: '#ff6a1c', glow: 1.5, flat: true } : { color: late ? '#7b7468' : '#2c2522', flat: true })) }
  b.instance('glut', lump(!late), lumps.filter((_, i) => i % 3 === 0)); b.instance('klumpen', lump(false), lumps.filter((_, i) => i % 3))
  // Obere Platte: Scheibe, Rohrstutzen und abgerissene Kanalrohre
  const D = 7.4, tips = [], c1 = late ? '#7e543d' : '#6d6057'
  b.frame({ x: .3, y: 2.7, z: -2.4, rx: 1.29, ry: -.09, rz: .05 }, () => {
        const face = (y, s, n, w) => { // ebene Kachelung statt Strahlen
      const T = [], K = [], I = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= w; k++) { const a = i / n * TAU, r = D * k / w, x = sin(a) * r, z = cos(a) * r; T.push(b.point(x, y, z)); K.push([x, z]); if (i < n && k < w) { const q = i * (w + 1) + k, f = [q, q + 1, q + w + 2, q, q + w + 2, q + w + 1]; I.push(...(s > 0 ? f : f.reverse())) } }
      b.emit(T, [b.dir(0, s, 0)], K, I, 'sheet', { color: c1 })
    }
    face(0, 1, 48, 9); face(-2.5, -1, 32, 5)
    b.lathe(0, -2.5, 0, [[D, 0], [D, .8], [D, 1.7], [D, 2.5]], 56, 'sheet', { color: shade(c1, .85) })
    for (const y of [-2.4, -1.25, -.12]) b.lathe(0, y, 0, [[D, 0], [D + .16, 0], [D + .16, .14], [D, .14]], 56, 'plain', { color: shade(c1, 1.05) })
    const list = []
    for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) {
      const x = i * .53, z = j * .53; if (hypot(x, z) > 7) continue
      const k = R(), s = .55 + R() * .85, t = R(); if (k < .06) continue
      list.push([x, .42 * s, z, 0, s, late ? ['#8f6049', '#7c5340', '#a3826c', '#6d584c'][floor4(t)] : ['#8f857c', '#6f645c', '#a5978a', '#5f5650'][floor4(t)]])
      if (k > .87) tips.push([b.point(x, .3, z), b.dir(0, 1, 0), t, R()])
    }
    b.instance('stutzen', m => { m.tube([[0, -.45, 0], [0, 0, 0]], .115, 5, 'plain', { color: '#ffffff' }); m.disc(0, -.03, 0, .1, 5, 'plain', { color: '#1c1a19' }) }, list)
  })
  for (const [p, d, t, k] of tips) { // hängende Rohre: erst aus der Platte, dann der Schwere nach
    const l = 1.6 + t * 4.4, side = (k - .5) * 2.4, q = [p]; for (let i = 1; i <= 6; i++) { const u = i / 6; q.push([p[0] + side * u * u + sin(u * 5 + k * 9) * .22, max(p[1] + d[1] * u - l * u * u * (.6 + k * .5), -6.5), p[2] + d[2] * (.5 + k * 1.3) * (1 - (1 - u) ** 2) * 1.7]) }
    b.tube(q, .05 + t * .05, 6, 'plain', { color: late ? (t < .5 ? '#7f5c48' : '#8f7f70') : (t < .5 ? '#80756b' : '#574e48'), cap: true })
  }
}
const floor4 = t => Math.floor(t * 4)

function bent(b, a, c, h, n, o, R, k = .6) { // geknickter Fachwerkträger: zwei Stücke mit versetzter Mitte
  const m = a.map((v, i) => (v + c[i]) / 2 + (R() - .5) * k * 2); b.truss(a, m, h, n, 'plain', o); b.truss(m, c, h, n, 'plain', o)
}

function overhead(b, era, P) {
  const late = era === 2, R = random(2604), o = { t: .2, color: P.steel, flat: true }
  // Dachplatten außerhalb des Lochs
  for (let i = 0; i < 8; i++) for (let j = 0; j < 26; j++) {
    const x = -X + i * 3, z = S - (j + 1) * 80 / 26, w = 80 / 26, cx = x + 1.5, cz = z + w / 2, k = R(), k2 = R()
    if (!gone(cx, cz)) b.box(x, H, z, x + 3, H + .3, z + w, 'block', { color: shade(P.roof, .85 + k * .3), cell: 3.2, faces: 'bnsew' })
    else if (!gone(cx * .8, (cz + 7) * .82 - 7) && k < .5) b.frame({ x: cx, y: H - .7 - k * 2, z: cz, rx: (k2 - .5) * 1.4, rz: (k - .25) * 2 }, () => b.box(-1.4, 0, -1.4, 1.4, .28, 1.4, 'block', { color: shade(P.roof, .9), cell: 2.8 }))
  }
  const whole = [], z = i => S - W * i
  for (let i = 0; i <= 13; i++) {
    if (z(i) > 14 || z(i) < -31) { whole.push([0, 30, z(i) + (i ? i === 13 ? .3 : 0 : -.3)]); continue }
    for (const s of [-1, 1]) { const l = 2.5 + R() * 5, d = 1 + R() * 5, y = 30 + R(); if (R() < .85) b.truss([s * X, y, z(i)], [s * (X - l), y - d, z(i) + (R() - .5) * 2], 3.2, 4, 'plain', o) }
  }
  b.instance('binder', m => { m.truss([-X, 0, 0], [X, 0, 0], 4.8, 8, 'plain', { t: .22, color: P.steel, flat: true }) }, whole)
  // Herabgestürzte Träger rahmen den Blick zur Platte
  bent(b, [-11.4, 20.5, 6.5], [-5.6, 1.6, 9.6], 1.1, 6, { ...o, t: .17 }, R, .5)
  bent(b, [11.6, 24, -9], [3.2, .8, -9.5], 1.2, 7, { ...o, t: .18 }, R, .6)
  bent(b, [-11.6, 26, -6], [-1.2, 8.6, -7.6], 1.1, 6, { ...o, t: .17 }, R, .7)
  bent(b, [11.4, 29, -26], [-7, 4, -23], 1.3, 9, { ...o, t: .2 }, R, .8)
  // Hängende Kabel und Bewehrung
  for (let i = 0; i < 22; i++) { const s = R() < .5 ? -1 : 1, x = s * (4.5 + R() * 7), zz = -30 + R() * 42, l = 3 + R() * 9, y = 32 - R() * 6; if (abs(x) < 6 && zz > -2) continue; b.tube([[s * 11.8, y + 1, zz], [x, y - 1, zz + .2], [x + (R() - .5), y - l * .6, zz + (R() - .5)], [x + (R() - .5) * 1.6, y - l, zz + (R() - .5) * 1.6]], .035, 4, 'plain', { color: P.dark }) }
  // Lademaschine: aus der Bahn gerissen, lehnt an der Westwand
  b.frame({ x: -2.6, y: -.6, z: -14.5, rz: .4, rx: -.05, ry: .16 }, () => machine(b, P, false))
  b.frame({ x: 3.4, y: 8.2, z: -17.6, rz: .62, ry: .2 }, () => bridge(b, P, 0, 8.6, .9, 1.3, ''))
  b.frame({ x: 0, y: 0, z: -36, rz: -.05, ry: .03 }, () => { bridge(b, { ...P, mach: shade(P.mach, .85) }, 24.5, 10.6, 1.7, 1.7, 'г/п 50/10 т'); for (let i = 0; i < 4; i++) b.tube([[3.7 + i * .2, 24.6, 0], [3.8 + i * .24, 13 - i, .3 * i]], .035, 4, 'plain', { color: P.dark }) })
}

function strip(b, era, P) { // der begehbare Rand und die Reste der Galerie
  const late = era === 2, R = random(77)
  // Alles außerhalb von Galerie, Treppe und Streifen ist gesperrt
  b.solid(-X, -8, N, STRIP, 2.7, S); b.solid(STRIP, 0, N, X, 2.7, -27); b.solid(STRIP, 0, 12.6, X, 2.7, S); b.solid(-X, 4, 12.4, -7.4, 9, S)
  b.solid(STRIP, 0, 1.9, 8.9, 2.7, 12.6) // toter Spalt neben der Treppe
  b.solid(-X, 4, N, 8.2, 9, 12.3) // beim Zeitsprung von der Galerie nicht über den Trümmern landen
  b.solid(8.3, 0, -11.5, 9, 1.6, -9.4) // Ecke der umgestürzten Wandplatte
  // Westteil der Galerie hängt herab
  b.frame({ x: -7.5, y: G - .1, z: 14.8, rz: .55 }, () => { b.box(-5, -.12, -2.1, 0, 0, 2.1, 'tread', { color: P.tread, cell: 1.7 }); for (const z of [-2, 0, 2]) b.box(-5, -.5, z - .1, .2, -.12, z + .1, 'plain', { color: P.deck, cell: 3 }); b.rail([[-4.8, -2.05], [-.6, -2.05]], 0, 'gloss', { color: P.rail, solid: false }) })
  b.rail([[-7.35, 12.7], [-7.35, S - .1]], G, 'gloss', { color: late ? '#c79a26' : P.rail })
  // Einzelne Brocken auf Streifen und Galerie, alle flach genug zum Darübersteigen
  const chip = m => { const Z = random(41); for (let i = 0; i < 9; i++) { const s = .06 + Z() * .16; m.frame({ x: (Z() - .5) * 1.5, y: s * .22, z: (Z() - .5) * 1.5, ry: Z() * 6, rz: (Z() - .5) * .5, rx: (Z() - .5) * .5 }, () => m.box(-s / 2, -s * .25, -s * .4, s / 2, s * .25, s * .4, 'concrete', { flat: true, faces: 'nsewt', color: late ? '#9a9488' : '#857c70' })) } }
  const L = []; for (let i = 0; i < 34; i++) L.push([8.7 + R() * 2.9, 0, 1.4 - R() * 28, R() * 6, .7 + R() * .7]); for (let i = 0; i < 22; i++) L.push([-6.8 + R() * 18, G, 12.95 + R() * 3.8, R() * 6, .4 + R() * .5])
  b.detail(1, () => b.instance('splitt', chip, L))
  onWall(b, 1, -6, () => { b.box(-1, 2.1, 0, 1, 2.2, .3, 'plain', { color: P.steel, flat: true }) })
}

export function ruin(b, era, P) {
  const late = era === 2
  rubble(b, era, P); shaft(b, era, P); overhead(b, era, P); strip(b, era, P)
  late ? today(b, P) : night(b, P)
}

function night(b, P) {
  // Glut im Schacht: großes Licht nach oben, dazu Schein auf Platte und Wände
  b.lamp(0, -3.6, 2.8, { w: 8, d: 5, dir: [0, 1, 0], power: 11, color: '#ff7a2c', visible: false, halo: 0, range: 90 })
  b.lamp(-2, -4, -4.6, { w: 6, d: 1.6, dir: [0, 1, 0], power: 14, color: '#ff6a20', visible: false, halo: 0, range: 90 })
  b.lamp(.5, -1, 5.6, { w: 7, d: 4, dir: [0, .35, -1], power: 6, color: '#ff8436', visible: false, halo: 0, range: 40 })
  for (const s of [-1, 1]) b.lamp(s * 2, 1.2, 1.5, { w: 5, d: 5, dir: [s * .9, .45, .1], power: 5, color: '#ff7a30', visible: false, halo: 0, range: 70 })
  b.lamp(0, 1.4, 3, { w: 6, d: 4, dir: [0, .5, .87], power: 3.2, color: '#ff7a30', visible: false, halo: 0, range: 50 })
  b.effect('halo', 0, -2, 3, 9, { color: '#ff6a20', k: .55 }); b.effect('fire', -1.5, -5, 2.2, 3.2, { k: .4 }); b.effect('fire', 2.6, -5.4, 2.4, 2.4, { k: .4 }); b.effect('fire', -4.4, -5.6, -.5, 2.2, { k: .4 })
  b.effect('ember', 0, -3, 2.5, 7, { color: '#ff8a34' }); b.effect('ember', 1, 2, 0, 11, { color: '#ff7a24' })
  b.effect('smoke', 0, 1, -4, 4.4, { color: '#5b4a42', k: .5 }); b.effect('smoke', -3, 14, -12, 6, { color: '#3c3634', k: .5 })
  b.lamp(0, 27, -6, { w: 18, d: 40, power: 1.5, color: '#ff8a4c', visible: false, halo: 0, range: 120 }) // von unten beleuchteter Rauch
  for (const z of [-1, -15]) onWall(b, 1, z, () => b.lamp(0, 4.6, .3, { w: 9, d: 1.2, dir: [0, -.3, .95], power: 5, color: '#b9c6e6', visible: false, halo: 0, range: 18 })) // Streulicht der Notleuchten
  b.lamp(0, 31, -34, { w: 18, d: 34, power: 1.3, color: '#90a8dc', visible: false, halo: 0, range: 120 }) // kaltes Himmelslicht im Nordteil
  // Kleine Brandnester in den Trümmern
  for (const [x, z, s] of [[-7.4, -12, 1.1], [5.4, -16, 1.2], [-8.6, 5, .8]]) { const y = heap(x, z); b.effect('fire', x, y, z, s, { k: .5 }); b.lamp(x, y + .5, z, { w: 1, d: 1, dir: [0, 1, 0], power: 40, color: '#ff8434', visible: false, halo: 0, range: 22 }) }
  // Notleuchten
  const em = (x, y, z, ry) => b.at(x, y, z, ry, () => { b.box(-.2, 0, 0, .2, .26, .14, 'plain', { color: P.dark, flat: true }); b.lamp(0, -.05, .16, { w: .34, d: .16, power: 260, color: '#dfe9ff', range: 20, halo: .9, dir: [0, -.9, .44] }) })
  em(-.9, G + 3.2, S - .02, PI); em(7.6, G + 3.2, S - .02, PI); em(X - .02, 3.2, DOOR + 1.9, -E); em(X - .02, 3.6, -8.6, -E); em(X - .02, 4.4, .6, -E)
  // Spur: Graphitblock auf der Galerie
  b.frame({ x: 4.9, y: G + .12, z: 14.6, ry: .7, rz: .03 }, () => {
    const c = '#46474b', q = .125, n = 16, r = .057, l = .3
    for (let i = 0; i < 4; i++) b.frame({ rx: i * E }, () => b.quad([-l, -q, q], [l, -q, q], [l, q, q], [-l, q, q], 'concrete', { color: c, cell: .3 }))
    for (const s of [-1, 1]) { const P = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU + PI / 4, u = sin(a), v = cos(a), e = q / max(abs(u), abs(v)); P.push(b.point(s * l, u * r, v * r), b.point(s * l, u * e, v * e)); if (i < n) { const k = i * 2; s > 0 ? I.push(k, k + 2, k + 3, k, k + 3, k + 1) : I.push(k, k + 3, k + 2, k, k + 1, k + 3) } } b.emit(P, [b.dir(s, 0, 0)], null, I, 'concrete', { color: '#55565a' }) }
    b.frame({ x: -l, rz: -E }, () => b.lathe(0, 0, 0, [[r, 0], [r, l * 2]], n, 'plain', { color: '#1c1c1e', inside: true }))
    for (let i = 0; i < 14; i++) b.block(-.5 + b.rnd() * 1.1, -.12, -.4 + b.rnd() * .8, .04 + b.rnd() * .05, .03, .05, 'concrete', { color: c, ry: b.rnd() * 6, flat: true })
  })
  // Liegengebliebene Handlampe, leuchtet den Block an
  b.plane(3.7, 13.8, 6, 15.4, G + .006, 'tread', { color: P.tread, cell: .32 })
  b.at(3.95, G + .06, 13.95, 1.1, () => { b.frame({ rx: E }, () => { b.cyl(0, -.26, 0, 0, .028, 10, 'gloss', { color: '#30363a' }); b.lathe(0, 0, 0, [[.028, 0], [.05, .05], [.05, .09]], 12, 'gloss', { color: '#b8322a' }) }); b.sign(0, 0, .092, .09, .09, { bg: '#fff3d0', text: '' }, { glow: 6 }); b.lamp(0, .12, .14, { w: .1, d: .1, dir: [0, -.05, 1], power: 900, color: '#ffe9c0', visible: false, halo: .5, range: 9 }) })
  b.trace('graphit', 4.9, G + .15, 14.6, 2.8)
  b.env({ sun: { az: 2.5, el: .95, power: 1 }, sky: { power: .22 }, fog: { color: [.085, .042, .026], density: .011, height: 40, sun: .1 }, exposure: 2.1, volume: .012, wet: .12 })
}

function today(b, P) {
  const yel = '#c9981f', o = { color: yel }
  // Rohrdach des alten Sarkophags mit Lücken, darüber die helle Verkleidung der neuen Hülle
  const R = random(1998), gaps = [-21, -11, -4.6, 2.9, 7.9, 11.7, 14.2]
  for (let z = S - .6; z > -40; z -= 1.26) {
    if (gaps.some(g => abs(g - z) < .63)) continue
    b.tube(seg([-X - .5, H + 1.2, z], [X + .5, H + 1.2, z], 3), .645, 8, 'rust', { color: shade('#7d7266', .85 + R() * .3) })
  }
  for (const g of gaps) for (let i = 0; i < 6; i++) { const x = -X + i * 4; if (R() < .4) b.box(x, H + 1.75, g - 1, x + 4 - R(), H + 1.8, g + 1, 'sheet', { color: '#7d8284', cell: 4 }) }
  b.sign(0, 52, -14, 120, 120, { bg: '#c3ced6', text: '', px: 2 }, { rx: E, glow: 1.1 })
  b.quad([-X - 1.5, 0, S + 2], [-X - 1.5, 0, N - 2], [-X - 1.5, H + 2, N - 2], [-X - 1.5, H + 2, S + 2], 'plain', { color: '#3a3b3b', cell: 20 }); b.quad([X + 1.5, 21, N - 2], [X + 1.5, 21, S + 2], [X + 1.5, H + 2, S + 2], [X + 1.5, H + 2, N - 2], 'plain', { color: '#3a3b3b', cell: 20 })
  b.lamp(0, 32, -42, { w: 17, d: 26, power: 7, color: '#c9dcec', visible: false, halo: 0, range: 120 }); b.lamp(0, 32, -6, { w: 17, d: 36, power: 8, color: '#c9dcec', visible: false, halo: 0, range: 120 }) // Streulicht durch die vielen Lücken
  for (const z of [-1, -15]) onWall(b, 1, z, () => b.lamp(0, 5.2, .3, { w: 9, d: 1.2, dir: [0, -.3, .95], power: 8, color: '#d6e0ea', visible: false, halo: 0, range: 22 }))
  // Gerüstdurchgang auf dem Streifen und Stützturm
  const bay = (x0, x1, z0, z1, y0, y1, step, solid) => {
    for (const x of [x0, x1]) for (const z of [z0, z1]) { b.tube(seg([x, y0, z], [x, y1, z], ceil((y1 - y0) / 4)), .045, 6, 'gloss', o); b.box(x - .14, y0, z - .14, x + .14, y0 + .03, z + .14, 'steel', { flat: true }); if (solid) b.solid(x - .05, y0, z - .05, x + .05, y0 + 3, z + .05) }
    for (let y = y0 + step; y <= y1; y += step) { for (const z of [z0, z1]) b.tube([[x0 - .15, y, z], [x1 + .15, y, z]], .035, 5, 'gloss', o); for (const x of [x0, x1]) b.tube([[x, y - .1, z0 - .15], [x, y - .1, z1 + .15]], .035, 5, 'gloss', o); for (const x of [x0, x1]) b.tube([[x, y - step + .1, z0], [x, y - .1, z1]], .028, 4, 'gloss', o) }
  }
  for (let i = 0; i < 4; i++) { const z = -6.4 - i * 3; bay(8.75, 11.25, z - 3, z, 0, 9.2, 2.3, true); b.box(8.6, 2.36, z - 3, 11.35, 2.42, z, 'tread', { color: '#83796a', cell: 1.6 }); b.box(8.6, 6.96, z - 3, 11.35, 7.02, z, 'tread', { color: '#83796a', cell: 1.6 }) }
  for (const [x, z] of [[-6.4, 9.6], [4.6, -11.5]]) bay(x - 1.1, x + 1.1, z - 1.1, z + 1.1, heap(x, z) - .4, H + .5, 3.2)
  for (const x of [-10.4, 6.8]) for (const z of [-20, -28]) { const y = heap(x, z); b.cyl(x, y - .3, z, H + .4, .32, 12, 'gloss', { color: yel, cell: 3 }); b.box(x - .6, y - 1.4, z - .6, x + .6, y + .15, z + .6, 'plain', { color: shade(yel, .8), flat: true }) }
  // Laufsteg aus Bohlen, Kabel, Absperrung
  for (let i = 0; i < 9; i++) b.box(9.35 + (b.rnd() - .5) * .08, .02, 1.2 - i * 3, 10.65, .07, -1.7 - i * 3, 'tread', { color: shade('#8b8375', .85 + b.rnd() * .3), cell: 1.5 })
  b.tube([[11.3, .05, DOOR + 1], [11.1, .05, -16], [11.35, .05, -10], [11, .05, -5.2], [10.6, .05, -3.6]], .025, 5, 'gloss', { color: '#c4551d' })
  b.rail([[8.42, 1.2], [8.42, -26.4]], 0, 'gloss', { color: yel, step: 2.4 })
  // Strahler auf Stativen: zeigen auf die Platte
  const spot = (x, y, z, ry, p) => b.at(x, y, z, ry, () => { for (let i = 0; i < 3; i++) b.tube([[0, 1.3, 0], [sin(i * 2.1) * .5, 0, cos(i * 2.1) * .5]], .018, 4, 'steel'); b.box(-.22, 1.3, -.1, .22, 1.62, .06, 'plain', { color: '#c9981f', flat: true }); b.solid(-.35, 0, -.35, .35, 1.6, .35); b.lamp(0, 1.46, .1, { w: .36, d: .24, dir: [0, .1, 1], power: p, color: '#e8f1ff', visible: false, halo: .5, range: 34 }); b.sign(0, 1.46, .065, .36, .24, { bg: '#ffffff', text: '' }, { glow: 3 }) })
  spot(1.6, G, 13.15, PI + .2, 190); spot(8.8, 0, -14.6, -1.05, 120); spot(-6.6, G, 13.3, PI - .5, 150)
  for (const z of [-7.9, -13.2, -17.6]) b.lamp(10, 2.3, z, { w: .9, d: .14, power: 90, color: '#f2f0e2', range: 12, halo: .5 })
  onWall(b, 1, DOOR, () => b.lamp(0, 3.6, .5, { w: .8, d: .14, power: 110, color: '#f2f0e2', range: 14, halo: .5 })); b.lamp(-3, G + 3.5, S - .5, { w: .9, d: .14, power: 110, color: '#f2f0e2', range: 16, halo: .5 })
  // Spur: Messgerät auf Stativ
  b.at(10.9, 0, -3.4, -.9, () => { for (let i = 0; i < 3; i++) b.tube([[0, .95, 0], [sin(i * 2.1) * .38, .02, cos(i * 2.1) * .38]], .014, 5, 'steel'); b.box(-.11, .95, -.07, .11, 1.2, .07, 'gloss', { color: '#c9a02a', flat: true }); b.sign(0, 1.1, .072, .17, .1, { text: 'мкЗв/ч', fg: '#1d2417', bg: '#a9b89a', weight: 600 }, { glow: .35 }); b.tube([[0, 1.2, 0], [0, 1.46, 0]], .035, 10, 'steel', { cap: true }); b.tube([[.11, 1, 0], [.3, .6, .05], [.32, .05, .1], [-.2, .05, .5]], .01, 5, 'plain', { color: '#222' }); b.solid(-.3, 0, -.3, .3, 1.2, .3) })
  b.trace('messfuehler', 10.9, 1.15, -3.4, 2.8)
  const d = norm([.09, -1, -.32]); for (const [g, x] of [[14.2, -2], [11.7, 3], [7.9, -4], [2.9, -7], [11.7, -5], [7.9, 5]]) b.shaft([x - 1, H, g], [x + 1, H, g], d, 36, { k: .2, color: '#c9d8e6' })
  b.effect('dust', 1, 7, 7, 9, { color: '#dfe6ea', k: .5 }); b.effect('dust', 9, 3, -8, 6, { color: '#dfe6ea', k: .4 })
  b.env({ closed: false, sun: { az: PI + .28, el: 1.25, power: 4.2, color: [.84, .93, 1] }, sky: { power: .3, tint: [.9, 1, 1.1], ground: [.02, .02, .02] }, fog: { color: [.08, .09, .1], density: .009, height: 60, sun: .12 }, exposure: 1.7, volume: .02, wet: 0 })
}
