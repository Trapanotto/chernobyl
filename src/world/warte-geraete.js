// Tafeln, Pulte und Geräte der Leitwarte. Flächenrahmen: x rechts, y hoch, z aus der Fläche heraus.
// Die Anordnung kommt aus einem eigenen Zufall und ist in allen drei Zeiten gleich, nur der Zustand wechselt.
import { sin, cos, PI, random, floor } from '../math.js'
import { hex } from '../materials.js'
const OFF = .25
export const X = 16, Z = 12.9, R = 11, D = PI / 30 // Mitte des Bogens, Radius, 6 Grad je Feld
export function kit(b, era) {
  const late = era === 2, night = era === 1, L = random(1986), sets = new Map(), pick = a => a[floor(L() * a.length)], lost = p => b.rnd() < p && late
  const col = late ? { blech: '#a09a84', tuer: '#96907b', rippe: '#6f6a5a', sockel: '#33312b', pult: '#8e8973', platte: '#8b8067', holz: '#5d4a35', dunkel: '#2b2a25' }
    : { blech: '#adb5a3', tuer: '#a0a998', rippe: '#707c74', sockel: '#2f3534', pult: '#8f9c8d', platte: '#98937c', holz: '#7a4f2e', dunkel: '#23282a' }
  const lack = late ? 'peel' : 'plain'
  // Flächiges Kleinteil: steht auf der Fläche, der Bezugspunkt liegt davor, damit das gebackene Licht stimmt
  const put = (name, x, y, z, s = 1, tint = '#ffffff', turn = 0) => {
    const k = Array.isArray(s) ? s[1] : s
    b.frame({ x, y, z, rx: PI / 2 }, () => b.frame({ y: OFF * k, ry: turn, s }, () => { if (!sets.has(name)) sets.set(name, []); sets.get(name).push({ m: b.M, tint: hex(tint) }) }))
  }
  const sign = (x, y, z, w, h, spec, o) => b.sign(x, y, z, w, h, spec, late && spec.art !== 'spur' ? { color: '#c2baa4', ...o } : o)
  const M = {
    rahmen: [1, m => stumpf(m, 1, 1, .022, .035, 'gloss', '#ffffff')],
    ring: [1, m => m.lathe(0, 0, 0, [[1, 0], [.97, .022], [.84, .02]], 14, 'gloss', { color: '#ffffff' })],
    taste: [2, m => stumpf(m, 1, 1, .013, .1, 'gloss', '#ffffff')],
    knopf: [2, m => { m.lathe(0, 0, 0, [[.5, 0], [.5, .008]], 8, 'steel', { color: '#777b7a' }); m.lathe(0, 0, 0, [[.4, .008], [.36, .022]], 8, 'gloss', { color: '#ffffff' }); m.disc(0, .022, 0, .36, 8, 'gloss', { color: '#ffffff' }) }],
    knebel: [2, m => { m.cyl(0, 0, 0, .008, .5, 8, 'gloss', { color: '#444746', flat: true }); m.box(-.13, .008, -.46, .13, .03, .46, 'gloss', { color: '#ffffff', flat: true, faces: 'nsewt' }); m.box(-.05, .0302, -.42, .05, .031, -.1, 'plain', { color: '#d8d5cc', flat: true, faces: 't' }) }],
    kipp: [2, m => { m.cyl(0, 0, 0, .006, .4, 8, 'steel', { color: '#8d9092', flat: true }); m.frame({ rx: .5 }, () => m.cyl(0, 0, 0, .03, .12, 5, 'steel', { color: '#c0c2c2', flat: true, r1: .2 })) }],
    lampe: [2, m => m.lathe(0, 0, 0, [[.5, 0], [.44, .01], [.02, .018]], 7, 'gloss', { color: '#ffffff' })],
    licht: [1, m => m.lathe(0, 0, 0, [[.5, 0], [.44, .01], [.02, .018]], 7, 'plain', { color: '#ffffff', glow: night ? 3.4 : 1.7 })],
    schlitz: [2, m => m.box(-.5, 0, -.5, .5, .008, .5, 'plain', { color: '#ffffff', flat: true, faces: 'nst' })],
    latte: [1, m => m.box(-.5, 0, -.5, .5, .045, .5, 'plain', { color: '#ffffff', flat: true, faces: 'ewt' })],
    griff: [2, m => { m.box(-.5, .02, -.5, .5, .03, .5, 'steel', { color: '#a8abaa', flat: true, faces: 'nsewt' }) }],
    steg: [3, m => m.box(-.5, 0, -.5, .5, .012, .5, 'plain', { color: '#ffffff', flat: true, faces: 'nsewt' })],
    schraube: [3, m => m.cyl(0, 0, 0, .004, .5, 6, 'steel', { color: '#8d9092', flat: true })]
  }
  function stumpf(m, w, d, h, i, mat, color) {
    const a = w / 2, c = d / 2, p = a - i, q = c - i, o = { color, flat: true }
    m.quad([-p, h, q], [p, h, q], [p, h, -q], [-p, h, -q], mat, o); m.quad([-a, 0, c], [a, 0, c], [p, h, q], [-p, h, q], mat, o); m.quad([a, 0, -c], [-a, 0, -c], [-p, h, -q], [p, h, -q], mat, o)
    m.quad([a, 0, c], [a, 0, -c], [p, h, -q], [p, h, q], mat, o); m.quad([-a, 0, -c], [-a, 0, c], [-p, h, q], [-p, h, -q], mat, o)
  }
  const flush = () => { for (const [n, items] of sets) { const [level, fn] = M[n], near = b.mesh(m => m.frame({ y: -OFF }, () => fn(m))); b.instances.push({ name: n, near, far: null, lod: 60, level, items }) } }

  // --- Einzelgeräte ---
  const schwarz = late ? '#34322c' : '#202526'
  const glas = (x, y, z, w, h) => { if (!late) b.detail(3, () => b.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], 'glass', { flat: true })) }
  const kabel = (x, y, z, n, l) => b.detail(2, () => { for (let i = 0; i < n; i++) { const a = b.range(-.05, .05), e = b.range(-.12, .12), d = l * b.range(.5, 1); b.tube([[x + a, y, z], [x + a + e * .2, y - d * .12, z + .035], [x + a + e * .8, y - d * .7, z + .045], [x + a + e * .7, y - d, z + b.range(.03, .07)]], .0045, 3, 'gloss', { color: b.pick(['#2a2a28', '#6d2c22', '#34506a', '#8d876e', '#7a6428']) }) } })
  function rechteck(x, y, w, h, spec, p, tief = 1) {
    const v = floor(L() * 5)
    if (lost(p)) { sign(x, y, .003, w * .98, h * .98, { art: 'loch', n: v }); if (b.rnd() < .22) kabel(x, y + h * .15, .008, 3, h * .75); return false }
    put('rahmen', x, y, 0, [w, tief, h], schwarz); sign(x, y, .023 * tief, w * .94, h * .94, spec); return true
  }
  const messer = (x, y, w, h = w * .9, p = .62) => { const v = floor(L() * 9), t = night ? [.05, .95, .1, .62, .02, .88, .3, .97, .04][v] : .28 + v * .06; if (rechteck(x, y, w, h, { art: 'messer', v: late ? .02 : t, u: ['МПа', '°C', 'т/ч', 'МВт', 'кПа', 'м', 'об/с', 'кА', '%'][v], ...(late && { c: '#b3aa8d' }) }, p)) glas(x, y + h * .1, .0245, w * .84, h * .68) }
  const profil = (x, y, w, h, i, p = .6) => { const v = floor(L() * 7); rechteck(x, y, w, h, { art: 'profil', v: late ? .03 : night ? [.96, .04, .7, .1, .9, .03, .5][v] : .42 + v * .035, n: v + 1 }, p) }
  const schreiber = (x, y, w, h, p = .6) => { if (rechteck(x, y, w, h, { art: 'schreiber', n: floor(L() * 6), s: era }, p, 2.2)) glas(x, y, .053, w * .92, h * .92) }
  const rund = (x, y, r, c = schwarz, p = .5, glow = 0) => {
    const v = floor(L() * 8); if (lost(p)) return sign(x, y, .003, r * 2, r * 2, { art: 'loch', o: 1, n: v % 4 })
    put('ring', x, y, 0, [r, 1, r], c); sign(x, y, .0215, r * 1.74, r * 1.74, { art: 'stellung', v: night ? [.02, .5, .03, .98, .06, .3, .01, .72][v] : .08 + v * .045, ...(late && { c: '#aca386' }) }, { glow })
  }
  const FARBE = late ? ['#8d8671', '#7f7965', '#5b3a30', '#4d5a4b'] : ['#cfcbb6', '#cfcbb6', '#202526', '#9c2c20'], GLUT = ['#ff3a1c', '#ffae34', '#8df07a', '#fff0c8'], MATT = late ? ['#5c3a30', '#7d6d45', '#4e5b48', '#8b8571'] : ['#7c2f24', '#94702f', '#3f6a4a', '#b8b39c']
  const lampe = (x, y, z, s = .024, k = floor(L() * 4)) => { const on = !late && b.rnd() < (night ? (k < 2 ? .7 : .1) : (k > 1 ? .4 : .05)); if (!lost(.3)) put(on ? 'licht' : 'lampe', x, y, z, [s, 1, s], (on ? GLUT : MATT)[k]) }
  // Feld gleichartiger Bedienelemente mit Schildleiste
  function tasten(x, y, c, r, st = .064, z = 0, art = pick(['taste', 'knopf', 'knebel', 'kipp', 'taste', 'knebel'])) {
    const f = pick(FARBE), n = floor(L() * 6)
    if (!lost(.3)) b.detail(2, () => sign(x, y + (r / 2 + .02) * st + .006, z + .002, c * st, .02, { art: 'leiste', n, c: 8, ...(late && { s: 2 }) }))
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
      const u = x + (i - (c - 1) / 2) * st, v = y + (j - (r - 1) / 2) * st - .004, q = L(), t = L()
      if (j === r - 1 && r > 1 && art !== 'taste') { lampe(u, v - st * .12, z, st * .34); continue }
      if (lost(.34)) { b.detail(2, () => sign(u, v, z + .002, st * .5, st * .5, { art: 'loch', o: 1, n: 0 })); continue }
      if (art === 'taste') put('taste', u, v, z, [st * .72, 1, st * .72], q < .12 ? pick(FARBE) : f); else if (art === 'knopf') put('knopf', u, v, z, [st * .62, 1, st * .62], q < .3 ? '#9c2c20' : late ? '#5a564a' : '#23282a')
      else if (art === 'knebel') put('knebel', u, v, z, [st * .72, 1, st * .72], late ? '#55524a' : '#2a2f30', t < .7 ? 0 : t < .85 ? .8 : -.8); else put('kipp', u, v, z, [st * .5, 1, st * .5], '#ffffff', q < .7 ? 0 : PI)
    }
  }
  const tablo = (x, y, w, h, c, r, tilt = 0) => b.frame({ x, y, z: .02, rx: tilt }, () => { put('rahmen', 0, 0, -.018, [w + .03, 1, h + .03], schwarz); sign(0, 0, .006, w, h, { art: 'tablo', n: floor(L() * 5), c, r, on: night ? .52 : .13, s: era }, { glow: late ? 0 : night ? .75 : .42 }) })

  // --- Tafelfelder ---
  const H = 3.12
  function koerper(w, n, breit) { // Blechkörper mit Türen, Sockel, Gesims
    const o = { color: col.blech, cell: .7 }
    b.box(-w / 2, 0, -.5, w / 2, .12, -.05, 'plain', { color: col.sockel, faces: 's' }); b.quad([-w / 2, .12, 0], [w / 2, .12, 0], [w / 2, H, 0], [-w / 2, H, 0], lack, o); b.quad([-w / 2, .12, -.06], [w / 2, .12, -.06], [w / 2, .12, 0], [-w / 2, .12, 0], 'plain', { color: col.sockel, flat: true })
    b.quad([-w / 2, H, .0], [w / 2, H, 0], [w / 2, H, -.5], [-w / 2, H, -.5], 'plain', { color: col.rippe, cell: 1.2 })
    b.box(-w / 2, .8, 0, w / 2, .83, .022, 'plain', { color: col.rippe, flat: true, faces: 'stb' }); b.box(-w / 2, H - .05, 0, w / 2, H + .02, .05, 'plain', { color: col.rippe, flat: true, faces: 'stb' })
    for (const f of [-1, 1]) b.box(f * w / 2 - .014, .12, 0, f * w / 2 + .014, H, .026, 'plain', { color: col.rippe, cell: 1.5, faces: 'sew' })
    const t = w / n
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * t; if (lost(.16)) { b.quad([u - t * .44, .17, .004], [u + t * .44, .17, .004], [u + t * .44, .76, .004], [u - t * .44, .76, .004], 'plain', { color: '#1a1814', flat: true }); kabel(u, .7, .01, 7, .6); continue }
      b.box(u - t * .46, .16, 0, u + t * .46, .77, .014, lack, { color: col.tuer, flat: true, faces: 'sewt' }); for (let k = 0; k < 6; k++) put('schlitz', u, .25 + k * .03, .012, [t * .56, 1, .009], late ? '#4a463a' : '#5a645d'); put('griff', u + t * .36, .5, .014, [.018, 1, .13]) }
    b.detail(3, () => { for (const x of [-.47, .47]) for (const y of [.88, 1.75, 2.62]) put('schraube', x * w, y, 0, [.016, 1, .016]) })
  }
  const FELD = {
    schreiber(w) { for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) schreiber((i - 1) * .355, 2.4 - j * .41, .31, .36); for (let i = 0; i < 6; i++) messer((i - 2.5) * .176, 1.6, .15, .14); tasten(0, 1.36, 14, 2, .07); tasten(-.27, 1.06, 7, 3, .066); tasten(.27, 1.06, 7, 3, .066) },
    messer(w) { for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) profil((i - 3) * .15, 2.36 - j * .43, .115, .38, i); for (let i = 0; i < 4; i++) messer((i - 1.5) * .265, 1.5, .23, .2); tasten(0, 1.22, 15, 1, .068); tasten(0, 1.0, 15, 3, .068) },
    rund(w) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) rund((i - 2.5) * .175, 2.52 - j * .18, .076); schreiber(-.27, 1.76, .48, .34); schreiber(.27, 1.76, .48, .34); tasten(-.27, 1.38, 7, 3, .068); tasten(.27, 1.38, 7, 3, .068); tasten(0, 1.05, 15, 3, .068) },
    hoch(w) { for (let i = 0; i < 4; i++) messer((i - 1.5) * .265, 2.48, .24, .22); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) schreiber((i - 1.5) * .265, 2.14 - j * .36, .235, .31); for (let i = 0; i < 7; i++) rund((i - 3) * .15, 1.46, .064); tasten(0, 1.12, 15, 5, .068) },
    mimik(w, k) { sign(0, 2.02, .004, w - .16, 1.22, { art: 'mimik', k, s: era === 2 ? 2 : 0 }); for (const y of [1.395, 2.645]) b.box(-w / 2 + .06, y, 0, w / 2 - .06, y + .02, .018, 'steel', { color: '#8d918c', flat: true, faces: 'stb' }); for (const [u, v] of k === 'strom' ? Array.from({ length: 24 }, (_, i) => [.14 + (i % 6) * .156, [.24, .44, .6, .75][i / 6 | 0]]) : [[.22, .14], [.42, .14], [.62, .14], [.82, .14], [.33, .22], [.73, .22], [.2, .5], [.8, .5], [.33, .69], [.73, .69], [.38, .8], [.66, .8], [.45, .8], [.55, .8], [.54, .6], [.27, .69], [.77, .69]]) lampe((u - .5) * (w - .16), 2.63 - v * 1.22, .005, .028); for (let i = 0; i < 9; i++) messer((i - 4) * .235, 1.22, .19, .17); tasten(-.56, .98, 15, 3, .066); tasten(.56, .98, 15, 3, .066) }
  }
  function tafel(art, n, i0) {
    const a = (i0 + n / 2 - 14) * D, w = 2 * R / cos(D / 2) * sin(n * D / 2), r = R / cos(D / 2) * cos(n * D / 2)
    b.at(X + r * sin(a), 0, Z - r * cos(a), -a, () => {
      koerper(w, n * 2 > 2 ? n * 2 - 1 : 2)
      if (art === 'stellung' || art === 'kanaele') scheibe(art, w)
      else { FELD[art[0] === 'm' && n === 2 ? 'mimik' : art](w, art === 'mimikS' ? 'strom' : 'dampf'); for (let k = 0; k < n; k++) tablo((k - (n - 1) / 2) * w / n, 2.88, w / n - .12, .3, 7, 4, 0) }
      if (late) { sign(b.range(-.1, .1), 1.7, .0275, w * .98, 2.7, { art: 'spur', k: 0, n: i0 % 3 }); sign(0, .4, .0165, w * .98, .62, { art: 'spur', k: 2, n: 0 }) }
      b.solid(-w / 2, 0, -.5, w / 2, H, .06)
    })
  }
  // Die beiden runden Tafeln: Stabstellungen und Kanäle
  function scheibe(art, w) {
    const y = 1.93, r = 1.1
    b.frame({ y, rx: PI / 2 }, () => { b.lathe(0, 0, 0, [[r + .075, 0], [r + .06, .05], [r + .02, .05]], 48, 'steel', { color: late ? '#7c7768' : '#a4a9a6' }); b.lathe(0, 0, 0, [[r + .02, .05], [r + .02, .012]], 48, 'plain', { color: col.dunkel }) })
    b.frame({ y, z: .012, rx: PI / 2 }, () => b.disc(0, 0, 0, r + .025, 48, 'plain', { color: late ? '#5b5647' : '#39423f' }))
    if (art === 'kanaele') { sign(0, y, .02, r * 2, r * 2, { art: 'kanaele', s: era }, { glow: late ? 0 : night ? .3 : .16 }); const c = 2 * r / 50.6; for (let i = -24; i <= 25; i++) { const e = (i - .5) * c, l = 2 * Math.sqrt(Math.max(0, (24.6 * c) ** 2 - e * e)); if (l > .1) for (const q of [0, PI / 2]) put('steg', q ? e : 0, y + (q ? 0 : e), .02, [l, 1, c * .13], late ? '#3b382f' : '#2c3335', q) } }
    else for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const g = .1285, k = pick(late ? ['#34322c', '#34322c', '#3d3a33', '#5b3a30', '#4d5a4b', '#7d6d45'] : ['#202526', '#202526', '#202526', '#9c2c20', '#2f7048', '#b88a2c']); if (Math.hypot(i, j) * g > 1.055) continue; b.frame({ z: .013 }, () => rund(i * g, y + j * g, .055, k, .2, late ? 0 : night ? .22 : .1)) }
    for (const f of [-1, 1]) { const x = f * (w / 2 - .27); tablo(x, 2.93, .42, .18, 3, 2); for (let k = 0; k < 3; k++) messer(x, 2.62 - k * .3, .3, .26); profil(x - .1, 1.6, .13, .38, 0); profil(x + .1, 1.6, .13, .38, 1); tasten(x, 1.14, 5, 6, .07) }
  }

  // --- Pulte: gekrümmter Körper um die Bogenmitte, Fächer zu je 8,4 Grad ---
  const r0 = 6.2, S = 8.4 * PI / 180, SLOPE = 25.6 * PI / 180
  const WANGE = [[0, .12], [-.73, .16], [-.73, .6], [-.79, .6], [-.79, .13], [-1.05, -.34], [-1.31, -.42], [-1.31, -.58], [0, -.58]]
  // Je Fach eine ebene Fläche, sonst versinken die Bedienelemente am Rand im Blech
  const pultkreis = (mid, segs) => {
    const h = segs * S / 2, g = 1 / cos(S / 2), seg = (p, q, mat, color, o = {}) => b.lathe(X, 0, Z, [[p[0] * g, p[1]], [q[0] * g, q[1]]], segs, mat, { from: PI - mid - h, to: PI - mid + h, color, ...o })
    seg([6.1, .1], [6.1, 0], 'plain', col.sockel); seg([6.04, .735], [6.04, .1], lack, col.pult); seg([5.62, .735], [6.04, .735], 'plain', col.sockel)
    seg([5.62, .775], [5.62, .735], 'parquet', col.holz); seg([6.08, .775], [5.62, .775], late ? 'peel' : 'plain', col.platte); seg([6.08, .8], [6.08, .775], 'plain', col.dunkel)
    seg([6.54, 1.02], [6.08, .8], lack, col.pult); seg([6.62, 1.27], [6.54, 1.02], lack, col.pult); seg([6.76, 1.285], [6.62, 1.27], 'plain', col.rippe); seg([6.76, 0], [6.76, 1.285], lack, col.tuer)
    for (const f of [-1, 1]) b.at(X + r0 * sin(mid + f * h), 0, Z - r0 * cos(mid + f * h), -(mid + f * h), () => b.frame({ rz: -PI / 2 }, () => { b.prism(WANGE, f < 0 ? -.045 : 0, f < 0 ? 0 : .045, 'plain', { color: col.rippe, cell: .6 }); b.poly(WANGE, f < 0 ? -.045 : 0, 'plain', { color: col.rippe, down: true }) }))
    for (let i = 0; i < segs; i++) { const a = mid + (i - (segs - 1) / 2) * S; b.at(X + r0 * sin(a), 0, Z - r0 * cos(a), -a, () => b.solid(-.5, 0, -.57, .5, 1.28, .56)) }
  }
  const face = (a, y, z, rx, fn) => b.at(X + r0 * sin(a), 0, Z - r0 * cos(a), -a, () => b.frame({ y, z, rx }, fn))
  function pult(mid, segs, name, fill) {
    pultkreis(mid, segs)
    for (let i = 0; i < segs; i++) {
      const a = mid + (i - (segs - 1) / 2) * S
      face(a, 1.145, -.38, -.31, () => { for (let k = 0; k < 4; k++) k === 1 && i % 2 ? rund((k - 1.5) * .225, .02, .085) : messer((k - 1.5) * .225, .02, .2, .17); for (let k = 0; k < 12; k++) lampe((k - 5.5) * .075, -.098, 0, .026) })
      face(a, .91, -.11, SLOPE - PI / 2, () => { if (!fill?.(i, a)) { const c = 6; tasten(-.225, .13, c, 3, .066); tasten(.225, .13, c, 3, .066); tasten(-.225, -.115, c, 3, .066); tasten(.225, -.115, c, 3, .066) } if (late) sign(0, 0, .003, .9, .48, { art: 'spur', k: 1, n: i % 3 }) })
      face(a, .42, .165, 0, () => { b.box(-.4, -.26, -.005, .4, .26, .008, lack, { color: col.tuer, flat: true, faces: 'sewt' }); put('griff', .3, .12, .008, [.12, 1, .016]) })
      b.at(X + 6.755 * sin(a), 0, Z - 6.755 * cos(a), PI - a, () => { if (lost(.2)) { b.quad([-.42, .14, .012], [.42, .14, .012], [.42, 1.16, .012], [-.42, 1.16, .012], 'plain', { color: '#1c1a16', flat: true }); kabel(0, .9, .02, 5, .7); return } b.box(-.44, .13, 0, .44, 1.17, .022, lack, { color: col.pult, flat: true, faces: 'sewt' }); for (let j = 0; j < 7; j++) put('schlitz', 0, .24 + j * .03, .02, [.56, 1, .009], late ? '#4a463a' : '#4f5a53'); put('griff', .36, .72, .022, [.018, 1, .13]) })
    }
    face(mid, .745, .582, 0, () => sign(0, .01, .001, .17, .034, { text: name, bg: '#1d2322', fg: '#e2dfcd' }))
  }
  return { b, era, late, night, col, lack, put, sign, face, tasten, lampe, messer, rund, tablo, kabel, tafel, pult, flush, schwarz, stumpf, r0, S, H, L }
}
