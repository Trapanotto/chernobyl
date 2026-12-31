// Prypjat: Vergnügungspark hinter dem Kulturpalast, Stadt als Kulisse.
import { sin, cos, PI, TAU, hypot, random, abs, min } from '../math.js'
import { inside, flat2 } from './build.js'
import { rad, bahn, boote, karussell, lokal, riesenrad, autoscooter, schiffschaukeln, kettenkarussell } from './prypjat-park.js'
import * as D from './prypjat-dinge.js'
import { stadt, umland, haeuser } from './prypjat-stadt.js'

const G = [-98, -316, 34, -124] // begehbarer Rahmen
const weg = flat2([-6.3, -299.2, -2.1, -304, 3.6, -306.9, 8.3, -299.7, 14.8, -289.7, 6.9, -281.9, 11.4, -275.7, 20.4, -261.3, 7.2, -253.3, 1.5, -240.8, -2.3, -222.4, -6.9, -200.2, -16.7, -185.6, -22.4, -152.2, -28.1, -135.2, -38.2, -133.1, -50.2, -157.9, -46.3, -178.4, -46.3, -194.2, -47.2, -203.8, -29.4, -217, -30.7, -228.7, -22.4, -243.5, -20.3, -252.7, -5, -271, -10.2, -289.7])
const achse = [[4, -296], [3, -268], [-6, -246], [-14, -226], [-22, -207], [-31, -190], [-34, -170], [-33, -150]]
const strassen = [[7, [-34, -134, -40, -108, -43, -88, -70, -62, -135, 0]], [9, [-292, -235, -204, -110, -60, 105]], [9, [-300, -225, -92, -370, 100, -382, 262, -395]], [8, [110, -376, 103, -90]], [3.4, [6, -296, 40, -251, 104, -158]], [2.6, [-1, -221, 26, -199.5, 47, -183]], [6, [-92, -190, -88, -235, -60, -282, -16, -334, -5, -350]]]
const nahe = (x, z, p) => { let d = 1e9; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, e] = p[i + 1], t = min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = min(d, hypot(x - a - (c - a) * t, z - b - (e - b) * t)) } return d }
const spiel = [22, -229, .35], haus = haeuser.map(([q]) => { const p = flat2(q), x = p.map(a => a[0]), z = p.map(a => a[1]); return [[...p, p[0]], min(...x) - 4, min(...z) - 4, Math.max(...x) + 4, Math.max(...z) + 4] })
const imHaus = (x, z) => haus.some(([p, a, c, d, e]) => x > a && x < d && z > c && z < e && (inside(p, x, z) || nahe(x, z, p) < 4))
const wegRing = [...weg, weg[0]], spuren = strassen.map(([w, l]) => [w / 2 + 2, flat2(l)])
const imRad = (x, z) => { const dx = x - rad.x, dz = z - rad.z; return [dx * cos(rad.a) - dz * sin(rad.a), dx * sin(rad.a) + dz * cos(rad.a)] }
function frei(x, z, r = 0) { // Platz für einen Baum
  const [u, v] = imRad(x, z); if (abs(u) < 14.5 + r && v > -3.5 - r && v < 34 || nahe(x, z, achse) < 3.4 + r) return false
  if (hypot(x - karussell.x, z - karussell.z) < 8.2 + r || hypot(x - boote.x, z - boote.z) < 9 + r || hypot(x + 34, z + 144) < 9 || hypot(x - 24, z + 188.7) < 7.5 + r || hypot(x - spiel[0], z - spiel[1]) < 8.4 + r) return false
  const dx = x - bahn.x, dz = z - bahn.z, p = dx * cos(bahn.a) - dz * sin(bahn.a), q = dx * sin(bahn.a) + dz * cos(bahn.a)
  return !(abs(p) < 7 + r && abs(q) < 15 + r)
}

export const prypjat = { grid: { chunk: 64, cell: 3 }, build(b, era) {
  const alt = era === 2, R = random(4711)
  b.bounds = G
  b.env({ ground: .04, shadow: [-118, -330, 48, -104, 27, -1],
    ...[{ sun: { az: 3.72, el: .52, power: 2.9 }, sky: { power: 1.36 }, fog: { density: .0009, color: [.74, .74, .7], sun: .3 }, exposure: .92, grade: { sat: 1.08, contrast: 1.05 } },
      { fog: { color: [.035, .04, .056], density: .0032 }, wet: .95, wind: .4, sky: { power: .15 }, mirror: .04, exposure: 2.1, volume: .0015 },
      { sun: { az: 3.85, el: .36, power: 2.7, color: [1, .84, .62] }, wet: .3, fog: { density: .0017, color: [.66, .68, .64] }, exposure: 1, grade: { sat: 1, contrast: 1 }, sky: { power: 1.4 }, wind: .8, mirror: .04 }][era] })
  boden(b, era, R); flecken(b, era)
  riesenrad(b, era); autoscooter(b, era); schiffschaukeln(b, era); kettenkarussell(b, era)
  b.chunk = 300; stadt(b, era); umland(b, era); b.chunk = 64; ausstattung(b, era); pflanzen(b, era)
  if (era === 1) { b.effect('halo', 560, 26, 520, 190, { color: '#ff7a34', k: .34 }); b.effect('halo', 600, 14, 560, 80, { color: '#ff9a50', k: .3 }) }

  const [sx, sz] = lokal(rad, 3.5, 31)
  b.spawn('start', sx, sz, rad.a + .06, .17); b.spawn('von-kraftwerk', -34.5, -153, -.13, .06)
  b.exit('kraftwerk', 'von-prypjat', -32.4, 1.2, -143.5, 3)
} }

function boden(b, era, R) {
  const alt = era === 2, [x0, z0, x1, z1] = G
  b.finer(6, () => {
    // Wiese: außen grob, im Park fein
    const gras = alt ? { color: '#6d6638' } : { color: '#586540' }, m = alt ? 'forest' : 'grass'
    b.field([[x0 - 8, z0 - 8], [x1 + 10, z0 - 8], [x1 + 10, z1 + 8], [x0 - 8, z1 + 8]], 0, m, { ...gras, cell: 6 })
    for (const [a, c, d, e] of [[-560, -760, 500, z0 - 8], [-560, z1 + 8, 500, 330], [-560, z0 - 8, x0 - 8, z1 + 8], [x1 + 10, z0 - 8, 500, z1 + 8]]) b.plane(a, c, d, e, 0, m, { ...gras, cell: 34 })
    b.field(weg, .04, 'pavers', { color: alt ? '#6f6b5e' : '#8d867a', cell: 3 })
  })
  // Plattenband entlang der Promenade
  achse.forEach((p, i) => { const q = achse[i + 1]; if (!q) return; const d = hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * 1.8, (q[0] - p[0]) / d * 1.8], v = achse[i - 1] || p, w = achse[i + 2] || q, mi = (a, c, e) => { const k = [e[0] - a[0], e[1] - a[1]], l = hypot(...k); return [-k[1] / l * 1.8, k[0] / l * 1.8] }, A = mi(v, p, q), B = mi(p, q, w)
    b.quad([p[0] - A[0], .055, p[1] - A[1]], [p[0] + A[0], .055, p[1] + A[1]], [q[0] + B[0], .055, q[1] + B[1]], [q[0] - B[0], .055, q[1] - B[1]], 'concrete', { color: alt ? '#757166' : '#a59e90', cell: 4, uv: [0, i * 22] }) })
  weg.forEach((p, i) => { const q = weg[(i + 1) % weg.length]; const l = hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l * .1, nz = (p[0] - q[0]) / l * .1; b.bar([p[0] + nx, .05, p[1] + nz], [q[0] + nx, .05, q[1] + nz], .16, .16, 'concrete', { color: alt ? '#77746a' : '#a7a192', cell: 5, faces: 'ewt' }) })
  for (const [w, l] of strassen) { const p = flat2(l), o = []; p.forEach((c, i) => { const a = p[i - 1] || c, e = p[i + 1] || c, k = hypot(e[0] - a[0], e[1] - a[1]); o.push([-(e[1] - a[1]) / k * w / 2, (e[0] - a[0]) / k * w / 2]) }); for (let i = 0; i + 1 < p.length; i++) { const [a, c, u, v] = [p[i], p[i + 1], o[i], o[i + 1]]; b.quad([a[0] - u[0], .05, a[1] - u[1]], [a[0] + u[0], .05, a[1] + u[1]], [c[0] + v[0], .05, c[1] + v[1]], [c[0] - v[0], .05, c[1] - v[1]], 'asphalt', { color: alt ? '#5f5e54' : '#65635e', cell: 12 }) } }
  // Bewuchsmaske, nur 2019: der gemähte Rasen von 1986 ist reine Textur
  const wiese = (...a) => { if (alt) b.meadow(...a) }
  const all = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], kreis = (x, z, r, n = 9, k = .3) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = r * (1 - k + k * 2 * R()); return [x + cos(a) * q, z + sin(a) * q] }), quer = (m, w, d) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => lokal(m, u, v))
  wiese(all, alt ? .62 : 0, alt ? .75 : 0, 1) // gemähter Rasen 1986: nur Textur
  if (alt) for (let i = 0; i < 60; i++) wiese(kreis(x0 + R() * 132, z0 + R() * 192, 3 + R() * 5), .3 + R() * .5, .7, i % 3 === 0 ? 2 : i % 5 === 1 ? 0 : 1)
  for (const [w, l] of strassen) for (let i = 0; i + 3 < l.length; i += 2) { if (Math.max(l[i], l[i + 2]) < x0 - w || min(l[i], l[i + 2]) > x1 + w || Math.max(l[i + 1], l[i + 3]) < z0 - w || min(l[i + 1], l[i + 3]) > z1 + w) continue; const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], k = hypot(dx, dz) * 2 / w, nx = -dz / k, nz = dx / k; wiese([[l[i] - nx, l[i + 1] - nz], [l[i + 2] - nx, l[i + 3] - nz], [l[i + 2] + nx, l[i + 3] + nz], [l[i] + nx, l[i + 1] + nz]], alt ? .35 : 0, alt ? .3 : 0, 1) }
  // Weg in Querstreifen räumen: die Maske prüft je Streifen nur wenige Kanten
  if (alt) { const halb = (q, v, s) => q.flatMap((p, i) => { const n = q[(i + 1) % q.length], a = (p[1] - v) * s, c = (n[1] - v) * s, o = a >= 0 ? [p] : []; if (a * c < 0) { const t = a / (a - c); o.push([p[0] + (n[0] - p[0]) * t, v]) } return o }); for (let z = -310; z < -130; z += 6) { const q = halb(halb(weg, z, 1), z + 6, -1); if (q.length > 2) wiese(q, 0, 0) } }
  if (alt) {
    // Gras folgt den Fugen, Laub und Moos sammeln sich in flachen Flecken
    for (let i = 0; i < 74; i++) {
      let x, z, n = 0; do { x = -50 + R() * 70; z = -306 + R() * 170 } while (!inside(weg, x, z) && n++ < 40)
      let a = R() * TAU; const l = 5 + R() * 9 | 0
      for (let j = 0; j < l; j++) { a += (R() - .5) * 1.1; x += cos(a) * .8; z += sin(a) * .8; if (!inside(weg, x, z) || nahe(x, z, achse) < 1.3) continue; wiese(kreis(x, z, .45 + R() * .45, 6), .1 + R() * R() * .55, .5, j % 4 === 2 ? 0 : 1) }
    }
    for (let i = 0; i + 1 < weg.length; i++) { const [a, c] = [weg[i], weg[i + 1]], dx = c[0] - a[0], dz = c[1] - a[1], l = hypot(dx, dz), n = [dz / l * .9, -dx / l * .9]; wiese([[a[0] - n[0], a[1] - n[1]], [c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], .4, .6, 1) }
  }
  for (const s of [[bahn, 6.3, 13.8], [boote, 7.4, 3], [rad, 5.9, 4.8]]) wiese(quer(...s), 0, 0); wiese(kreis(karussell.x, karussell.z, 6.8, 12, 0), 0, 0)
  wiese(quer({ ...rad, x: lokal(rad, 0, 5.4)[0], z: lokal(rad, 0, 5.4)[1] }, 1.7, 1.2), 0, 0)
  if (alt) { wiese(quer(bahn, 3.6, 2.4).map(([x, z]) => [x + 2, z - 4]), .3, .35, 1) }
}

// Risse, Laub, Moos und Flecken als gezeichnete Flächen dicht über dem Pflaster
function flecken(b, era) {
  const R = random(99), alt = era === 2, leg = (art, v, x, z, w, y = .061) => b.sign(x, y + R() * .003, z, w, w, { art, v, era, px: art === 'laub' ? 84 : 74 }, { rx: -PI / 2, ry: R() * TAU })
  const punkt = rand => { for (let n = 0; n < 60; n++) { let x, z; if (rand) { const j = R() * weg.length | 0, p = weg[j], q = weg[(j + 1) % weg.length], t = R(); x = p[0] + (q[0] - p[0]) * t + (R() - .5) * 5; z = p[1] + (q[1] - p[1]) * t + (R() - .5) * 5 } else { x = -50 + R() * 70; z = -306 + R() * 172 } if (inside(weg, x, z) && nahe(x, z, wegRing) > 1) return [x, z] } return weg[0] }
  b.detail(1, () => {
    for (let i = 0; i < (alt ? 70 : 26); i++) leg('riss', i % 3, ...punkt(), 3 + R() * 3)
    for (let i = 0; i < (alt ? 20 : 30); i++) leg('fleck', i % 2, ...punkt(), 1.5 + R() * 3)
    if (alt) { for (let i = 0; i < 70; i++) leg('moosfleck', i % 3, ...punkt(i % 3), 1.2 + R() * 2.6, .064); for (let i = 0; i < 190; i++) leg('laub', i % 3, ...punkt(i % 3), 2 + R() * 2.4, .068) }
  })
}

// Fest ins Netz statt als Instanz: spart Zeichenaufrufe und erhält feineres Licht
const viele = (b, fn, list) => list.forEach(([x, y, z, ry = 0]) => b.at(x, y, z, ry, () => fn(b)))
// Lange Beete neben dem Mittelband gliedern die Promenade
export const beete = [[2.6, -227.5, .32, 4.5], [-6.6, -208, .36, 5], [-39.5, -186, .02, 6], [-26.6, -186.5, .2, 5], [-40.6, -167, -.16, 5], [-27, -167, .1, 5]]
const blueten = (n, stiel) => m => { for (let i = 0; i < n; i++) { const X = cos(i * 2.4) * .1 * Math.sqrt(i + 1), Z = sin(i * 2.4) * .1 * Math.sqrt(i + 1), h = .36 + i % 4 * .03; if (stiel) m.bar([X, 0, Z], [X * 1.1, h, Z * 1.1], .012, .012, 'plain', { color: '#4e7a34', flat: true, faces: 'ew' }); m.lathe(X * 1.1, h, Z * 1.1, stiel ? [[.012, 0], [.036, .035], [.022, .085]] : [[.04, 0], [.03, .08]], 4, 'plain', { color: '#ffffff' }) } }
function beet(b, era, [x, z, a, l], R, tulpen) {
  const alt = era === 2, w = 1.15
  b.at(x, .04, z, a, () => {
    for (const s of [-1, 1]) { b.box(s * w - .1, 0, -l, s * w + .1, .3, l, 'concrete', { color: alt ? '#7d796d' : '#aaa394', cell: 2, faces: 'nsewt' }); b.box(-w + .1, 0, s * l - .1, w - .1, .3, s * l + .1, 'concrete', { color: alt ? '#7d796d' : '#aaa394', cell: 2, faces: 'nst' }) }
    b.plane(-w + .1, -l + .1, w - .1, l - .1, .22, alt ? 'forest' : 'grass', { color: alt ? '#5f5a34' : '#4a3c2c', cell: 2 }); b.solid(-w - .1, 0, -l - .1, w + .1, .3, l + .1)
    const n = alt ? 9 : 26; for (let i = 0; i < n; i++) b.tree((R() - .5) * 1.5, -l + .6 + (i + R() * .6) / n * (2 * l - 1), 'bush', alt ? .8 + R() * 1.5 : .42 + R() * .2, { y: .16, solid: false, tint: R() })
    if (!alt) for (let i = 0; i < 34; i++) { const q = b.point((R() - .5) * 1.6, .2, (R() - .5) * (2 * l - 1)); tulpen.push([...q, R() * 6, 1, ['#c23a2a', '#e0b02c', '#c23a2a', '#d9c8b8'][R() * 4 | 0]]) }
  })
}
function ausstattung(b, era) {
  { const R = random(515), tulpen = []; for (const q of beete) beet(b, era, q, R, tulpen); b.detail(2, () => b.instance('tulpen', blueten(10, true), tulpen, { solid: false, far: blueten(7), lod: 14 })) }
  const alt = era === 2, y = .04, W = (u, v) => lokal(rad, u, v), an = (u, v, ry, fn, m = rad) => { const [x, z] = lokal(m, u, v); return b.at(x, y, z, m.a + ry, fn) }
  an(7.4, 8.4, -.12, () => D.kasse(b, era)); an(-6.4, 6, PI / 2 + .1, () => D.kasse(b, era), { ...bahn, a: bahn.a })
  // Laternen beiderseits der Promenade
  const lat = [W(-4.4, 11.2), W(4.6, 11.6), [-17.6, -240.5], [6.8, -257.5], [-3.6, -278], [11, -285.8], [2.2, -236], [-1.8, -217], [-27.6, -226.5], [-8.6, -197.5], [-43.6, -204], [-19.4, -180.5], [-44.4, -184], [-22.6, -160], [-47, -162.5], [-3.5, -300]]
  lat.forEach(([x, z], i) => b.at(x, y, z, i, () => D.laterne(era, !alt || i % 3 === 1)(b)))
  if (era === 1) for (const [x, z] of lat) b.lamp(x, 4.44, z, { w: 1.1, d: 1.1, power: 34, color: '#ffc27c', visible: false, halo: 1 })
  const st = [[-39, -118, 0], [-47, -95, 0], [-232, -140, -.6], [-205, -100, -.6], [-178, -58, -.6], [-255, -262, .6], [-200, -300, .6], [-150, -334, .6], [-104, -368, .6], [-50, -379, 1.5], [0, -382, 1.5], [50, -384, 1.5], [100, -388, 1.5], [107, -340, PI], [106, -290, PI], [105, -240, PI], [104, -190, PI], [103, -140, PI]]
  viele(b, D.mast(era), st.map(([x, z, a]) => [x, 0, z, a]))
  if (era === 1) for (const [x, z] of st.filter((_, i) => i % 2 === 0)) b.effect('halo', x, 8.5, z, 2.6, { color: '#ffcb8c', k: .8 }); if (era === 1) b.lamp(-37, 8.5, -118, { w: 1.2, d: 1.2, power: 40, color: '#ffc27c', visible: false, halo: 0 })
  // Bänke, Urnen, Blumenschalen
  const bk = [[-11, 17.5, -2.2], [15.6, 16.2, 2.6], [16.5, 24, 2.2], [-9.4, 24.5, -2.0]].map(([u, v, a]) => [...W(u, v), rad.a + a + PI]), w2 = [[-6.4, -207.5, -1.3], [-26.4, -221, 1.2], [-15.5, -189, -1.0], [-45.2, -190, 1.5], [-20.4, -168.5, -1.4], [-48.2, -170, 1.4]]
  const bl = [...bk, ...w2]; viele(b, D.bank(era), bl.map(([x, z, a], i) => [x, y, z, a + (alt ? (i % 3 - 1) * .12 : 0)]))
  viele(b, D.urne(era), bl.map(([x, z, a], i) => [x + cos(a) * 1.4, y - (alt && i % 3 === 1 ? .1 : 0), z - sin(a) * 1.4, i]))
  const sch = [[-2.6, 9.4], [2.6, 9.4], [-13.6, 9], [14.4, 8.6]].map(p => W(...p)).concat([[-9, -212], [-40.5, -199], [-19, -175.5]]); viele(b, D.kuebel(era), sch.map(([x, z]) => [x, y, z]))
  for (const [x, z] of sch) for (let i = 0; i < (alt ? 2 : 5); i++) b.tree(x + b.range(-.35, .35), z + b.range(-.35, .35), 'bush', b.range(.5, .75) * (alt ? 1.4 : 1), { y: .32, tint: alt ? .4 : .9 })
  // Schnappende Fahnen nur 1986
  const fl = [[-10.5, 12.4], [-8, 12.9], [14.8, 12.6], [17, 12]].map(p => W(...p)).concat([[-24.5, -156], [-23.6, -160.5], [-48.4, -166.4]])
  if (!alt) viele(b, D.fahne('#b3231c'), fl.map(([x, z], i) => [x, y, z, .5 + i % 3 * .12]))
  else viele(b, m => { m.tube([[0, 0, 0], [.04, 6.4, 0]], [.05, .03], 5, 'rust', { color: '#83705a' }); m.solid(-.08, 0, -.08, .08, 4, .08) }, fl.map(([x, z], i) => [x, y, z, i * 1.7]))
  b.detail(1, () => {
    const [ax, az] = [-11.2, -197]; if (era < 2) { b.instance('automaten', D.automat, [0, 1, 2].map(i => [ax + i * .35, y, az - i * .95, -1.2, 1, ['#b8332a', '#3b7396', '#b8332a'][i]])) } else b.instance('automaten', D.automat, [0, 2].map(i => [ax + i * .35, y, az - i * .95, -1.2 + i * .1, 1, ['#8a5a44', 0, '#7d5646'][i]]))
  })
  if (!alt) { an(20.2, 16, 2.2, () => D.kwas(b)); b.detail(1, () => { an(-9.4, 21.8, 2.7, () => D.kinderwagen(b)); an(14.2, 21, .5, () => b.frame({ rz: -.12 }, () => D.rennrad(b))); an(14.8, 21.3, .62, () => b.frame({ rz: .1 }, () => D.rennrad(b, '#3b6a86'))) }) }
  else b.detail(1, () => { an(14.2, 21, .5, () => b.frame({ rz: -1.38, y: .05 }, () => D.rennrad(b, '#6e4a36'))) })
  D.trafo(b, era)
  b.at(spiel[0], y, spiel[1], spiel[2], () => D.spielplatz(b, era))
  // Wimpelketten zum 1. Mai, Strahler am Podest, Tauben
  const hoch = (u, v, h) => { const [x, z] = W(u, v); return [x, h, z] }
  b.detail(1, () => { for (const [p, q] of [[hoch(-8, 12.9, 5), hoch(-4.4, 11.2, 4.1)], [hoch(-4.4, 11.2, 4.1), hoch(4.6, 11.6, 4.1)], [hoch(4.6, 11.6, 4.1), hoch(14.8, 12.6, 5)], [hoch(-10.5, 12.4, 5), hoch(-8, 12.9, 5)], [hoch(14.8, 12.6, 5), hoch(17, 12, 5)], [[-24.5, 5, -156], [-23.6, 5, -160.5]]]) D.wimpel(b, p, q, era) })
  if (era < 2) for (const s of [-1, 1]) an(s * 6.7, 5.6, 0, () => { b.frame({ ry: s * .5 }, () => D.strahler(b, era)); if (era === 1) b.lamp(0, .5, 0, { w: .5, d: .5, power: 190, dir: [-s * .36, .85, -.38], visible: false, halo: 0, color: '#ffd9a4', range: 60 }) })
  if (era === 0) b.detail(2, () => b.instance('tauben', D.taube, [[4.4, 23.4], [5.1, 22.7], [3.6, 22.4], [5.9, 23.9], [4.9, 24.6], [2.7, 23.6], [6.8, 22.2], [-3, 20.4], [-3.8, 19.8], [7.6, 25]].map(([u, v], i) => [...W(u, v).toSpliced(1, 0, .045), i * 2.3, 1 + i % 3 * .07, ['#ffffff', '#d8dade', '#f2e9e0'][i % 3]]), { solid: false }))
  // Drei Spuren
  an(-7.6, 13.6, .5, () => { D.plakatwand(b, era); if (era === 0) b.trace('plakat', 0, 1.45, .1, 2.6) })
  if (era === 1) an(-4.6, 19.5, 2.4, () => { D.dreirad(b); b.trace('dreirad', 0, .35, 0, 2.2) })
  if (era === 0) an(1.2, 25.6, .3, () => b.sign(0, .025, 0, 1.3, 3.4, { art: 'kreide', px: 90 }, { rx: -PI / 2 }))
  if (alt) an(-5.2, 17.8, -.35, () => { D.warnpfahl(b); b.trace('moos', 0, .8, 0, 2.2) })
  if (era === 1) an(16.5, 6.5, -2.95 - rad.a + .35, () => D.sprengwagen(b))
  // Haltestelle, Bus und Schranke
  b.at(-28.2, y, -144, -PI / 2, () => D.haltestelle(b, era)); b.at(-34.6, y, -143.6, .06, () => D.bus(b, era))
  b.at(-36, y, -126.5, .2, () => { for (const s of [-1, 1]) b.box(s * 4.6 - .14, 0, -.14, s * 4.6 + .14, 1.15, .14, 'concrete', { color: '#8c877c', solid: true, cell: 1 }); for (let i = 0; i < 9; i++) b.box(-4.5 + i, .92, -.05, -3.5 + i, 1.04, .05, 'plain', { color: i % 2 ? '#d3cdbc' : alt ? '#8a4a38' : '#ad2f24', flat: true }); b.solid(-4.6, 0, -.1, 4.6, 1.2, .1) })
}

function pflanzen(b, era) {
  const alt = era === 2, R = random(2019), wall = (x, z) => x < G[0] || x > G[2] || z < G[1] || z > G[3]
  const T = (x, z, k, h, o) => b.tree(x, z, k, h, { solid: !wall(x, z), ...o })
  // Junge Alleebäume, 33 Jahre später ausgewachsen
  const allee = [[11.5, -249.5], [5.6, -231], [2.4, -211], [-3.5, -193], [-14, -176], [-18.4, -160.6], [-52.5, -200], [-50.5, -150], [-33.4, -222.5], [-24, -248.5], [-24.5, -258], [23, -268], [17.5, -281], [13.5, -299], [-14, -284], [-13, -298], [-30.5, -264], [14, -240], [10, -220], [6, -200], [-6, -180], [-12, -165], [-70, -205], [-72, -170], [-56, -228], [-52, -246], [-44, -262]]
  allee.forEach(([x, z], i) => { if (frei(x, z)) T(x, z, ['maple', 'birch', 'poplar'][i % 3], alt ? 11 + R() * 5 : 3.4 + R() * 1.6) })
  if (alt) for (const [u, v, k, h] of [[-15.5, 22, 'birch', 15], [-14.2, 24.6, 'birch', 12], [15, 26, 'maple', 12], [17.5, 18, 'birch', 14], [19, 9, 'poplar', 15], [-18, 13, 'pine', 15]]) T(...lokal(rad, u, v), k, h)
  else { const r2 = random(8), n = weg.length; for (let i = 0; i < n; i++) { const p = weg[i], q = weg[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]); if (l < 12 || i > 21) continue; for (let u = 2; u < l - 2; u += 1.1) if (u % 9 > 2.4) T(p[0] + (q[0] - p[0]) * u / l + (q[1] - p[1]) / l * 1.1, p[1] + (q[1] - p[1]) * u / l - (q[0] - p[0]) / l * 1.1, 'bush', .85 + r2() * .25, { solid: false, tint: .3 }) } }
  const arten = ['birch', 'birch', 'poplar', 'pine', 'maple', 'birch']
  // Strauchsaum knapp außerhalb des begehbaren Rahmens verdeckt den Übergang zur Ferne
  for (let i = 0, n = alt ? 150 : 60; i < n; i++) { const e = i % 4, t = R(), d = 1.5 + R() * (alt ? 9 : 14), x = e < 2 ? (e ? G[2] + d : G[0] - d) : G[0] + t * 132, z = e < 2 ? G[1] + t * 192 : e < 3 ? G[1] - d : G[3] + d; if (x > -22 && z > -172 || nahe(x, z, [[-34, -134], [-43, -88]]) < 6 || imHaus(x, z) || inside([[-92, -326], [-75, -346], [-58, -350], [-44, -333], [-83, -304]], x, z)) continue; T(x, z, alt && i % 5 === 0 ? 'birch' : 'bush', alt && i % 5 === 0 ? 7 + R() * 7 : 1.3 + R() * 1.6, { solid: false }) }
  if (alt) {
    for (let i = 0, n = 0; i < 700 && n < 128; i++) { const x = G[0] + 2 + R() * 128, z = G[1] + 2 + R() * 188; if (!frei(x, z, .6)) { R(); continue } if (inside(weg, x, z) && R() < .6) continue; n++; T(x, z, arten[R() * 6 | 0], 8 + R() ** .8 * 9) }
    for (let i = 0, n = 0; i < 300 && n < 90; i++) { const x = G[0] + 2 + R() * 128, z = G[1] + 2 + R() * 188; if (frei(x, z, -1.2) && nahe(x, z, achse) > 4.4) { n++; T(x, z, 'bush', 1 + R() * 1.6, { solid: false }) } }
    for (let i = 0; i < 620; i++) { const a = R() * TAU, r = i < 420 ? 84 + R() ** 1.3 * 150 : 230 + R() * 190, x = -32 + cos(a) * r * .9, z = -220 + sin(a) * r * 1.12; if (!wall(x, z) || x > -20 && x < 72 && z > -172 && z < -36 || imHaus(x, z)) continue; T(x, z, arten[R() * 6 | 0], 9 + R() * 9, { solid: false }) }
    b.effect('leaf', 0, 0, 0, 20, { color: '#a88a3c' })
  } else {
    for (let i = 0; i < 100; i++) { const x = G[0] + 2 + R() * 128, z = G[1] + 2 + R() * 188; if (frei(x, z, 1) && !inside(weg, x, z) && nahe(x, z, achse) > 12) T(x, z, ['birch', 'maple', 'poplar', 'bush'][i % 4], i % 4 === 3 ? 1.2 + R() * .8 : 3.6 + R() * 2.6) }
    for (let i = 0; i < 430; i++) { const a = R() * TAU, r = i < 200 ? 90 + R() * 200 : 260 + R() * 170, x = -32 + cos(a) * r * .9, z = -220 + sin(a) * r * 1.12; if (!wall(x, z) || x > -20 && x < 72 && z > -172 && z < -36 || imHaus(x, z) || spuren.some(([w, l]) => nahe(x, z, l) < w)) continue; T(x, z, ['birch', 'maple', 'poplar', 'pine'][i % 4], 6 + R() * 6, { solid: false }) }
  }
}
