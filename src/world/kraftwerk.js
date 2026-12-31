// Vor Block 4: Werkshof an der Nordwestseite, Blick auf den Block. x Ost, z Süd, Ursprung Mitte Block 4.
// Der Hof endet in allen drei Zeiten an x = -84: 1986 am inneren Zaun, 2019 vor der Stirnwand der Schutzhülle.
import { PI, TAU, sin, cos, abs, min, max, hypot, clamp, mix } from '../math.js'
import { hash, noise, coarse, hull, bus, truck, car, curve, mass, front, heap } from './kraftwerk-teile.js'
import { plant, ruin, arch, stack, HX } from './kraftwerk-bau.js'
const X0 = -236, X1 = -84, Z0 = -128, Z1 = 2, f = { flat: true }
const paved = [[X0, -100, X1, -92], [-126, -92, -118, Z1], [-146, -92, -126, -66], [-118, -92, -110, -78], [-216, -92, -178, -68], [-228, -110, -188, -100], [-118, -18, X1, 0]]
const box4 = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]]

function ground(b, era) {
  const g = ['#56682c', '#4d5c2b', '#6b6a34'][era], A = ['#5b5a57', '#4e4d4b', '#5e5c57'][era], o = { color: A, cell: era === 1 ? 3 : 4 }, y = .03
  b.plane(X0, Z0, X1, Z1, 0, 'grass', { color: g, cell: era === 1 ? 3.8 : 4.4 })
  const [ra, rb, p, p2, lot, yard, plaza] = paved
  for (const r of [ra, rb, p, p2]) b.plane(r[0], r[1], r[2], r[3], y, 'asphalt', o)
  b.plane(...[lot[0], lot[1], lot[2], lot[3]], y, 'asphalt', { ...o, cell: 4 }); b.plane(yard[0], yard[1], yard[2], yard[3], y, 'concrete', { color: '#8b867b', cell: 5 }); b.plane(-118, -18, X1, 0, y, 'pavers', { color: '#8d8275', cell: 3 })
  // Gehwege
  const w = (a, c, d, e) => b.plane(a, c, d, e, .05, 'pavers', { color: era === 2 ? '#7d776a' : '#93897b', cell: 4 })
  w(-174, -91.6, -146.4, -89.4); w(-130.4, -65.6, -126.4, -18); w(-216, -56.2, -130.4, -54); w(-117.6, -77.6, -115.6, -18)
  // Bordsteine
  const K = (a, c, d, e) => b.box(a, 0, c, d, .15, e, 'concrete', { color: '#a39c8e', cell: 8, faces: 'nsewt' })
  K(X0, -100.35, -228, -100); K(-188, -100.35, X1, -100); K(X0, -92, -216, -91.65); K(-178, -92, -146.35, -91.65); K(-110, -92, X1, -91.65)
  K(-146.35, -92, -146, -66); K(-146.35, -66, -126, -65.65); K(-126.35, -65.65, -126, Z1); K(-118, -78, -117.65, -18.35); K(-118, -78, -109.65, -77.65); K(-110, -91.65, -109.65, -78)
  K(-216.35, -91.65, -216, -68); K(-216.35, -68, -177.65, -67.65); K(-178, -91.65, -177.65, -68); K(-117.65, -18.35, X1, -18)
  // Markierung
  const L = (a, c, d, e, k = 1) => b.plane(a, c, d, e, .045, 'plain', { color: era === 2 ? '#8f8c82' : '#bdb9ab', flat: true })
  for (let x = X0 + 3; x < X1 - 4; x += 8) L(x, -96.07, x + 3.4, -95.93); for (let z = -88; z < 0; z += 8) L(-122.07, z, -121.93, z + 3.4); for (let i = 0; i < 9; i++) L(-214 + i * 4, -80, -213.88 + i * 4, -68.4)
  L(-125.8, -62, -125.66, -36)
  b.instance('schacht', m => { m.lathe(0, 0, 0, [[.5, 0], [.48, .02], [0, .025]], 14, 'rust', { color: '#4c4741' }) }, [[-140, .035, -95, 0], [-122.9, .035, -70, 0], [-160, .035, -98, 0], [-200, .035, -84, 0]], { solid: false })
  // Außerhalb des Hofs, grob
  coarse(b, 60, () => {
    const G = era === 2 ? '#66652f' : g, q = (a, c, d, e, m = 'grass', k = { color: G }) => b.plane(a, c, d, e, -.02, m, k)
    q(-900, -900, 900, Z0); q(-900, Z0, X0, 900); q(X0, Z1, X1, 900); q(X1, 140, 900, 900)
    b.finer(era === 1 ? 7 : 16, () => q(X1, Z0, 60, 140, 'asphalt', { color: era === 2 ? '#77736a' : '#625f59' })); q(60, Z0, 900, 140, 'asphalt', { color: '#625f59' })
    for (const r of [[-900, -100, X0, -92], [-126, Z1, -118, 134], [-900, 134, X1, 142]]) b.plane(...r, .04, 'asphalt', { color: A })
  })
}
function fences(b, era) {
  const post = era === 2 ? '#8f8a7d' : '#a7a092'
  // Betonzaun mit Rautenrelief
  const P = []; for (let x = X0; x < X1 - .1; x += 4) { P.push([x + 2, 0, Z0 + .3, 0]); if (x + 2 < -128 || x + 2 > -116 && x + 2 < -116) P.push([x + 2, 0, Z1 - .3, PI]) } for (let z = Z0; z < Z1 - .1; z += 4) if (z + 2 < -101 || z + 2 > -91) P.push([X0 + .3, 0, z + 2, PI / 2])
  b.instance('zaun', m => {
    const c = { color: '#9d978a', flat: true }; m.box(-1.95, .1, -.07, 1.95, 2.7, .07, 'concrete', c); m.box(-2.12, 0, -.13, -1.9, 2.85, .13, 'concrete', c); m.box(-1.9, 0, -.2, 1.9, .22, .2, 'concrete', c)
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = -1.56 + i * .78, y = .62 + j * .74, z = .07; for (const s of [1]) { const t = [x, y, z + .09], q = [[x + .36, y, z], [x, y + .34, z], [x - .36, y, z], [x, y - .34, z]]; for (let k = 0; k < 4; k++) m.quad(q[k], q[(k + 1) % 4], t, t, 'concrete', c) } }
  }, P, { far: m => { m.box(-1.95, .1, -.07, 1.95, 2.7, .07, 'concrete', { color: '#9d978a', flat: true }); m.box(-2.12, 0, -.13, -1.9, 2.85, .13, 'concrete', { color: '#9d978a', flat: true }) }, lod: 45, solid: false })
  b.solid(X0, 0, Z0, X1, 3, Z0 + .5); b.solid(X0, 0, Z0, X0 + .5, 3, Z1); b.solid(X0, 0, Z1 - .5, X1, 3, Z1)
  // Tore: West (Straße) und Süd
  const gate = (x, z, ry, w) => b.at(x, 0, z, ry, () => { for (const s of [-1, 1]) { b.box(s * w / 2 - .22, 0, -.22, s * w / 2 + .22, 3.1, .22, 'concrete', { color: post, flat: true }); const c = { color: era === 2 ? '#6d5a45' : '#4f6b5f', flat: true }, a = s < 0 ? -w / 2 + .25 : .05, e = s < 0 ? -.05 : w / 2 - .25; for (const y of [.15, 1.3, 2.4]) b.box(a, y, -.04, e, y + .09, .04, 'rustpaint', c); for (let i = 0; i <= 12; i++) { const q = mix(a, e, i / 12); b.box(q - .025, .15, -.025, q + .025, 2.45, .025, 'rustpaint', { ...c, faces: 'nsew' }) } } })
  gate(X0 + .4, -96, PI / 2, 9.4); gate(-122, Z1 - .4, 0, 9.4)
  // Innerer Zaun bei x = -84: Maschendraht, 2019 Gittermatten vor der Hülle
  const art = era === 2 ? 'gitter' : 'masche', h = era === 2 ? 2.4 : 2.3, seg = []
  for (let z = Z0; z < -.1; z += 4) if (z + 2 < -101 || z + 2 > -91) seg.push(z)
  const x = X1 + .1
  for (const z of seg) { const bent = era === 1 && z > -78 && z < -28 && hash(z, 1) < .55, k = bent ? .3 + hash(z, 2) * .7 : 0; b.sign(x - sin(k) * h * .5, h / 2 * cos(k) + .12, z + 2, 4, h, { art, px: 95 }, { ry: -PI / 2, rx: -k }) }
  b.instance('pfosten', m => { m.box(-.045, 0, -.045, .045, 2.55, .045, 'steel', { color: '#7f827c', faces: 'nsewt', flat: true }); if (era < 2) m.bar([0, 2.5, 0], [-.35, 2.85, 0], .04, .04, 'steel', { color: '#7f827c', flat: true }) }, seg.flatMap(z => [[x, 0, z, 0]]), { solid: false })
  b.box(x - .12, 0, Z0, x + .12, .2, -100.4, 'concrete', { color: post, cell: 8 }); b.box(x - .12, 0, -91.6, x + .12, .2, -18, 'concrete', { color: post, cell: 8 })
  if (era < 2) for (const s of [0, .17]) b.tube([[x - .2 - s, 2.68 + s, Z0], [x - .2 - s, 2.68 + s, -100.5]], .012, 3, 'steel')
  b.solid(x - .2, 0, Z0, x + .2, 3, Z1)
  b.sign(x - .1, 1.6, -88, .7, .7, era === 2 ? { art: 'radiation' } : { text: 'СТОЙ\nЗОНА ОХРАНЫ', bg: '#c9c2ae', fg: '#9c2a20', border: '#9c2a20' }, { ry: -PI / 2 }); if (era === 2) for (const z of [-60, -36]) b.sign(x - .1, 1.6, z, .6, .6, { art: 'radiation' }, { ry: -PI / 2 })
  // Schranke und Wachhaus am Osttor
  b.at(-88, 0, -103.4, 0, () => { b.box(-1.5, 0, -1.4, 1.5, 2.7, 1.4, 'facade', { color: '#a9a08e', solid: true, cell: 2 }); b.box(-1.8, 2.7, -1.7, 1.8, 2.9, 1.7, 'concrete', { color: '#8d877a' }); b.quad([-1.1, 1.05, 1.42], [1.1, 1.05, 1.42], [1.1, 2.1, 1.42], [-1.1, 2.1, 1.42], era === 1 ? 'plain' : 'pane', { color: era === 1 ? '#d8b070' : '#26343a', glow: era === 1 ? .8 : 0, flat: true }); b.quad([-1.52, 1.05, -1], [-1.52, 1.05, 1], [-1.52, 2.1, 1], [-1.52, 2.1, -1], era === 1 ? 'plain' : 'pane', { color: era === 1 ? '#d8b070' : '#26343a', glow: era === 1 ? .8 : 0, flat: true }) })
  if (era < 2) { b.box(-85.7, 0, -91.7, -85.3, 1.15, -91.3, 'plain', { ...f, color: '#b0402e' }); for (let i = 0; i < 8; i++) b.frame({ x: -85.5, y: 1.05, z: -91.5, rx: era ? .9 : 0 }, () => b.box(-.05, 0, -1 - i * 1.05, .05, .1, .05 - i * 1.05, 'gloss', { ...f, color: i % 2 ? '#d0c9b8' : '#b0402e' })) }
}
// Eingang für das Personal mit Übergang zum Block
function entry(b, era) {
  const col = ['#b9ae97', '#b9ae97', '#bdb6a6'][era], lit = era === 1 ? .8 : 0, W = b.pick([0])
  b.finer(3, () => {
    mass(b, -116, 0, X1 - 1, 18, 0, 11, { color: col, ribColor: era === 2 ? '#8f8a7d' : '#c2b8a2', mat: era === 2 ? 'peel' : 'plaster', sides: 'nwe', rib: .25, bay: 5, w: { bands: [[4.8, 6.6, 1, 17, 0, 2], [8.2, 10, 1, 17, 0, 2]] }, n: { bands: [[4.8, 6.6, 1, 15.2, lit, 1.5], [4.8, 6.6, 21, 30, 0, 1.5], [8.2, 10, 1, 15.2, 0, 1.5], [8.2, 10, 21, 30, lit * .7, 1.5], [1.2, 2.9, 1, 9.9, 0, 1.5]] } })
    // Vorbau mit Tür
    b.box(-107.1, 3.1, -3.4, -99.1, 3.45, .1, 'concrete', { color: '#a59d8c' }); for (const x of [-106.7, -99.5]) b.box(x - .16, 0, -3.1, x + .16, 3.1, -2.78, 'concrete', { color: '#a59d8c', solid: true, faces: 'nsew' })
    b.box(-107.1, 0, -3.4, -99.1, .16, 0, 'concrete', { color: '#97907f', faces: 'nsewt' }); b.floor(-107.1, -3.4, -99.1, 0, .16)
    b.box(-104.9, .16, -.12, -101.3, 2.95, 0, 'plain', { color: '#4d3a2a', faces: 'nsewt' })
    for (const s of [0, 1]) { const x = -104.75 + s * 1.7; b.quad([x + 1.6, 1.1, -.14], [x, 1.1, -.14], [x, 2.7, -.14], [x + 1.6, 2.7, -.14], lit ? 'plain' : 'pane', { color: lit ? '#e0b56a' : '#26343a', glow: lit * 1.2, flat: true }); b.box(x + .05, .3, -.15, x + 1.55, 1, -.12, 'parquet', { ...f, color: era === 2 ? '#63584a' : '#7a5836' }); b.box(x + (s ? .1 : 1.42), 1, -.22, x + (s ? .16 : 1.48), 1.5, -.16, 'steel', f) }
    b.sign(-103.1, 3.28, -3.42, 5.6, .3, { text: era === 2 ? 'ПРОХІДНА' : 'ПРОХОДНАЯ', bg: era === 2 ? '#6f7466' : '#2f5f74', fg: '#e6dfca' }, { ry: PI, glow: lit * .4 })
    if (era < 2) b.sign(-101.5, 11.5, .1, 17, 1.3, { art: 'parole', t: 'МИРНЫЙ АТОМ – В КАЖДЫЙ ДОМ' }, { ry: PI })
    b.sign(-96.4, 2, -.03, 1.25, .85, { text: era === 2 ? 'ДСП\n«ЧАЕС»' : 'БЛОК 4', bg: '#c9c2ae', fg: '#22343c', border: '#22343c' }, { ry: PI })
    if (era) b.lamp(-103.1, 3.02, -1.6, { w: 1.3, d: .3, power: era === 1 ? 14 : 26, color: '#ffe0b0', halo: .5, range: 16 })
    // Geschlossene Brücke zum Block, 2019 endet sie in der Hülle
    const e = era === 2 ? HX : -50; b.box(X1 - 1, 5, 7, e, 5.4, 11, 'concrete', { color: '#9b9484', faces: 'nsb' }); b.box(X1 - 1, 5.4, 7.1, e, 8.4, 10.9, 'sheet', { color: era === 2 ? '#7f8a88' : '#a7aa9f', faces: 'ns' }); b.box(X1 - 1, 8.4, 6.9, e, 8.6, 11.1, 'concrete', { color: '#8b8576', faces: 'nst' }); b.quad([e, 6.4, 7.05], [X1 - 1, 6.4, 7.05], [X1 - 1, 7.7, 7.05], [e, 7.7, 7.05], lit ? 'plain' : 'pane', { color: lit ? '#d9ab62' : '#26343a', glow: lit * .7 })
    if (era < 2) for (const x of [-76, -63]) b.box(x - .3, 0, 8.6, x + .3, 5, 9.4, 'concrete', { color: '#9b9484', faces: 'nsew' })
  })
  b.solid(-116.2, 0, -.2, X1, 11, 18)
  b.instance('kuebel', m => { m.box(-.9, 0, -.35, .9, .5, .35, 'concrete', { color: '#a09886', solid: true, flat: true }); m.box(-.82, .44, -.28, .82, .5, .28, 'forest', { color: '#4b3f2c', flat: true }) }, [[-109.4, .03, -3, 0], [-95.4, .03, -3, 0], [-109.4, .03, -9, PI / 2], [-95.4, .03, -9, PI / 2]])
  for (const [x, z] of [[-109.4, -3], [-95.4, -3], [-109.4, -9], [-95.4, -9]]) b.tree(x, z, 'bush', era === 2 ? 1.7 : .9, { y: .3, solid: false })
}
function stop(b, era) { // Haltestelle, Rückwand nach Westen
  const old = era === 2, c = old ? '#8f897b' : '#aba392'
  b.at(-129.2, 0, -39, PI / 2, () => b.finer(.75, () => { // lokal: offen nach +z (Osten)
    if (era !== 1) b.lamp(0, 2.2, .9, { w: 5, d: 1, dir: [0, -.5, -.86], power: old ? 1.6 : 2, color: '#e8ecf2', halo: 0, visible: false, range: 6 }) // Tageslicht vom Vorplatz
    b.box(-2.8, .05, -1, 2.8, 2.56, -.86, 'concrete', { color: c, solid: true }); for (const s of [-1, 1]) b.box(s * 2.8 - .07, .05, -.86, s * 2.8 + .07, 2.56, .3, 'concrete', { color: c, solid: true })
    b.frame({ y: 2.5, z: -.2, rx: .06 }, () => b.box(-3.1, 0, -1.1, 3.1, .16, 1.2, 'concrete', { color: old ? '#7f7a6c' : '#a59d8c' })); b.box(-2.3, .42, -.72, 2.3, .5, -.28, 'parquet', { ...f, color: old ? '#6c6455' : '#8a5f3a' }); for (const x of [-1.9, 1.9]) b.box(x - .1, .05, -.65, x + .1, .42, -.35, 'concrete', { ...f, color: c }); b.solid(-2.3, 0, -.75, 2.3, .55, -.25)
    for (let i = 0; i < 7; i++) b.quad([-2.7 + i * .78, .75, -.855], [-1.98 + i * .78, .75, -.855], [-1.98 + i * .78, 1.9, -.855], [-2.7 + i * .78, 1.9, -.855], 'tiles', { color: ['#4f7d8a', '#c9b26a', '#b5654a'][(i * 2) % 3], flat: true })
  }))
  b.cyl(-127, 0, -34.8, 2.9, .035, 6, 'steel', { color: '#8d8d84' }); b.box(-127.31, 2.09, -34.86, -126.69, 2.91, -34.74, 'plain', { ...f, color: '#6f6d62' }); b.sign(-127, 2.5, -34.73, .6, .8, { art: 'halt', old }, { ry: 0 }); b.sign(-127, 2.5, -34.87, .6, .8, { art: 'halt', old }, { ry: PI })
  b.exit('prypjat', 'von-kraftwerk', -125.2, 1.3, -47, 2.4); b.spawn('von-prypjat', -128.2, -44.2, -1.96, .14)
  if (era === 2) b.at(-123.9, 0, -50, 0, () => bus(b, { top: '#b9bab4', low: '#2f5064', modern: true })); else b.at(-123.9, 0, -50, 0, () => bus(b, { on: era === 1 }))
}
function pipes(b, era) { // Fernwärme auf Sockeln, mit Dehnungsbogen
  const c = era === 2 ? { color: '#8f8c80' } : { color: '#a8a89e' }, run = (dx, dy) => [[-99 + dx, .75, -30], [-99 + dx, .75, -44 + dy], [-99 + dx, 4.4 + dx * 0, -44 + dy], [-99 + dx, 4.4, -49 - dy], [-99 + dx, .75, -49 - dy], [-99 + dx, .75, -70]]
  for (const [dx, d] of [[0, 0], [.95, .1]]) { b.tube(run(dx, d), .36, 10, 'sheet', { ...c, cell: 4 }); for (const z of [-30, -70]) b.tube([[-99 + dx, .75, z], [-99 + dx, -.2, z + (z < -50 ? -.1 : .1)]], .36, 10, 'sheet', c) }
  b.instance('sockel', m => { m.box(-.95, 0, -.3, .95, .4, .3, 'concrete', { color: '#a19a8b', flat: true }); m.box(-1, .4, -.12, 1, .5, .12, 'rust', { color: '#5f5046', flat: true }) }, [-33, -39, -53, -58, -63, -68].map(z => [-98.5, 0, z, 0]), { solid: false })
  b.solid(-99.4, 0, -70.3, -97.6, 1.2, -49.4); b.solid(-99.4, 0, -43.6, -97.6, 1.2, -29.7); for (const z of [-44, -49]) b.solid(-99.4, 0, z - .4, -97.6, 4.8, z + .4)
  for (const s of [-.6, 1.5]) for (const z of [-44.8, -48.2]) b.box(-99 + s - .06, 0, z - .06, -99 + s + .06, 4.1, z + .06, 'rust', { ...f, color: '#5f5046' })
}
function lamps(b, era) {
  const L = [[-226, -90.8, 0], [-198, -90.8, 0], [-170, -90.4, 0], [-104, -90.8, 0], [-116.6, -62, PI / 2], [-116.6, -34, PI / 2], [-147.2, -76, PI / 2], [-150, -101.4, PI], [-184, -101.4, PI]], on = era === 1 ? [0, 1, 3, 5, 8] : []
  const mast = g => m => { const c = { color: era === 2 ? '#8b887c' : '#a39f92' }; m.cyl(0, 0, 0, 1, .13, 8, 'concrete', c); m.tube([[0, 1, 0], [0, 8.4, 0], [0, 9, -.5], [0, 9.25, -1.7]], .06, 6, 'steel', c); m.box(-.15, 9.17, -2.4, .15, 9.36, -1.6, 'plain', { color: '#8a8a80', flat: true }); m.box(-.12, 9.13, -2.35, .12, 9.17, -1.65, 'plain', { color: g ? '#ffd9a0' : '#d8d5c8', glow: g ? 8 : 0, flat: true }); m.solid(-.14, 0, -.14, .14, 9, .14) }
  b.instance('mast', mast(0), L.filter((_, i) => !on.includes(i)).map(([x, z, r]) => [x, 0, z, r])); b.instance('mast an', mast(1), L.filter((_, i) => on.includes(i)).map(([x, z, r]) => [x, 0, z, r]))
  for (const i of on) { const [x, z, r] = L[i]; b.at(x, 9.1, z, r, () => b.lamp(0, 0, -2, { w: 1, d: 1, power: 26, color: '#ffce8c', visible: false, halo: .9, range: 45 })) }
}
function trees(b, era) {
  // Gleiche Bäume in allen Zeiten: 1986 jung, 2019 hoch
  const T = [[-158, -86, 'birch'], [-153.5, -70, 'poplar'], [-132.6, -58.6, 'maple'], [-112.5, -70, 'birch'], [-111, -44, 'poplar'], [-108, -26, 'poplar'], [-91.5, -84, 'birch'], [-90, -62, 'aspen'], [-91, -36, 'birch'], [-134, -28, 'maple'], [-137, -14, 'birch'], [-150, -40, 'maple'], [-161, -60, 'aspen'], [-168, -48, 'birch'], [-172, -76, 'poplar'], [-172, -66, 'poplar'], [-152, -24, 'poplar'], [-166, -12, 'maple'], [-186, -36, 'birch'], [-200, -48, 'birch'], [-222, -60, 'maple'], [-224, -30, 'poplar'], [-206, -10, 'aspen'], [-140, -108, 'poplar'], [-128, -108, 'poplar'], [-116, -108, 'poplar'], [-104, -108, 'poplar'], [-152, -112, 'birch'], [-166, -107, 'birch'], [-178, -114, 'maple'], [-122, -120, 'pine'], [-98, -121, 'birch'], [-144, -122, 'pine'], [-232, -118, 'spruce'], [-160, -121, 'spruce'], [-230, -84, 'spruce']]
  T.forEach(([x, z, k], i) => { const q = hash(i, 1), burnt = era === 1 && x > -96 && z > -90; b.tree(x, z, burnt ? 'bare' : k, era === 2 ? 9 + q * 8 : 4.5 + q * 3.5) })
  if (era === 2) for (let i = 0; i < 46; i++) { const x = b.range(X0 + 3, X1 - 4), z = b.range(Z0 + 3, Z1 - 3); if (x > -188 && x < -166 && z > -35 && z < -17 || paved.some(p => x > p[0] - 1 && x < p[2] + 1 && z > p[1] - 1 && z < p[3] + 1) || hypot(x + 150, z + 92) < 16 || x > -150 && x < -96 && z > -88 && z < -40) continue; b.tree(x, z, b.pick(['birch', 'birch', 'aspen', 'pine', 'bush', 'bush']), b.range(1.6, 7)) }
  else for (let i = 0; i < 9; i++) b.tree(-174 + i * 3.2, -88.5, 'bush', .95, { solid: false })
  if (era === 2) for (const [x, z] of [[-147.5, -80], [-131, -64], [-117, -50], [-112, -76], [-94, -88]]) b.tree(x, z, 'bush', 1.5, { solid: false })
  // Wald ringsum
  for (let i = 0; i < 230; i++) { const s = i % 3, x = s === 2 ? b.range(-420, X0 - 8) : b.range(-420, s ? -86 : 120), z = s === 2 ? b.range(-130, 130) : s ? b.range(60, 190) : b.range(-330, -146); if (abs(z + 96) < 9 || x > -132 && x < -112 && z > 0 || abs(z - 138) < 8 || s === 0 && x > -240 && x < -60 && z > -205 && z < -168) continue; b.tree(x, z, b.pick(['pine', 'pine', 'birch', 'aspen', 'spruce']), b.range(9, 19), { solid: false }) }
}
function horizon(b, era) {
  coarse(b, 40, () => {
    // Waldsaum als zwei Ringe mit unregelmäßiger Oberkante
    for (const [R, k, c] of [[560, 0, ['#37452a', '#1c211c', '#54532f'][era]], [820, 1, ['#46523a', '#1c211e', '#5c5d44'][era]]]) { const n = 150, P = [], N = [], T = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, h = 13 + noise(i * .3, k) * 9 + hash(i % n, k) * 5, s = sin(a), d = cos(a); P.push([s * R - 60, -1, d * R], [s * R - 60, h + k * 6, d * R]); N.push([-s, .3, -d], [-s, .6, -d]); T.push([i, 0], [i, 1]); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) } b.emit(P, N, T, I, 'forest', { color: c }) }
    // Nebenbauten im Norden und Westen
    const o = { color: '#a29b8b', ribColor: '#aaa392', rib: .3, fine: false }, lit = era === 1 ? .5 : 0
    if (era < 2) { mass(b, -60, -330, 60, -290, 0, 21, { ...o, sides: 'sw', s: { bands: [[4, 8], [13, 17, 0, 60, lit]] }, w: { bands: [[13, 17]] } }) }
    mass(b, -200, -196, -96, -174, 0, 14, { ...o, sides: 'swe', s: { bands: [[2, 5, 0, 104, lit], [8, 10.5]] }, w: { bands: [[8, 10.5]] } })
    mass(b, -330, -86, -270, -52, 0, 12, { ...o, sides: 'ne', e: { bands: [[3, 5.5], [7.5, 10, 0, 20, lit]] }, n: { bands: [[7.5, 10]] } })
    mass(b, -206, 40, -140, 58, 0, 13, { ...o, sides: 'nwe', n: { bands: [[2.5, 4.6], [6, 8.1, 20, 50, lit], [9.4, 11.5]] }, e: { bands: [[6, 8.1]] } })
    if (era < 2) { mass(b, 330, -36, 480, 36, 0, 40, { ...o, sides: 'nw', n: { bands: [[10, 13], [30, 34]] } }); stack(b, 407, 0, 145, 40, era, true) }
  })
  // Leitungsmasten Richtung Südwesten und Norden
  const M = [], ry = 1.1; for (let i = 0; i < 5; i++) M.push([-250 - i * 58, 0, 40 + i * 62, ry]); for (let i = 0; i < 2; i++) M.push([-330 - i * 20, 0, -180 - i * 90, .3])
  const S = [[0, 5.2], [16, 3], [30, 1.3], [44, .5]]
  b.instance('leitungsmast', m => { const c = { color: '#83857f', flat: true, faces: 'nsew' }
    for (const [a, d] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < 3; i++) m.bar([a * S[i][1], S[i][0], d * S[i][1]], [a * S[i + 1][1], S[i + 1][0], d * S[i + 1][1]], .26, .26, 'steel', c)
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const [y0, r0] = S[i], [y1, r1] = S[i + 1]; for (const d of [-1, 1]) { m.bar([s * r0, y0, d * r0], [-s * r1, y1, d * r1], .16, .16, 'steel', c); m.bar([d * r0, y0, s * r0], [d * r1, y1, -s * r1], .16, .16, 'steel', c) } }
    for (const [y, w] of [[28, 9], [35, 12], [42, 7]]) { m.bar([-w, y, 0], [w, y, 0], .5, .3, 'steel', c); for (const s of [-1, 1]) { m.bar([s * w, y, 0], [0, y + 3, 0], .16, .16, 'steel', c); m.bar([s * w * .95, y, 0], [s * w * .95, y - 2.6, 0], .2, .2, 'plain', { color: '#5d5148', flat: true, faces: 'nsew' }) } } }, M, { solid: false })
  coarse(b, 60, () => { for (const L of [M.slice(0, 5)]) for (let i = 0; i + 1 < L.length; i++) for (const [y, w] of [[25.4, 8.6], [32.4, 11.4], [39.4, 6.6]]) for (const s of [-1, 1]) { const e = ([x, , z]) => [x + cos(ry) * w * s, y, z - sin(ry) * w * s], p = e(L[i]), q = e(L[i + 1]); b.tube([0, .25, .5, .75, 1].map(t => [mix(p[0], q[0], t), y - 5 * 4 * t * (1 - t), mix(p[2], q[2], t)]), .06, 3, 'plain', { color: '#3a3a38' }) } })
}
function depot(b, era) { // Garage und Fuhrpark im Nordwesten
  const c = era === 2 ? '#8f887a' : '#aaa08c'
  b.finer(3.4, () => mass(b, -226, -126, -190, -110, 0, 6.4, { color: c, ribColor: '#9d9584', mat: era === 2 ? 'peel' : 'facade', sides: 'swe', rib: .25, bay: 6, e: { bands: [[3.6, 5, 1, 15, 0, 1.5]] }, s: { extra: () => { for (let i = 0; i < 6; i++) if (era < 2 || i !== 2) { b.box(i * 6 + .9, 0, .02, i * 6 + 5.1, 4.3, .12, 'rustpaint', { color: era === 2 ? '#6a5a44' : '#4f6b5f', flat: true, faces: 'sewt' }); b.box(i * 6 + 2.97, 0, .1, i * 6 + 3.03, 4.3, .15, 'plain', { ...f, color: '#2b332f' }) } else b.box(i * 6 + .9, 0, .02, i * 6 + 5.1, 4.3, .06, 'plain', { ...f, color: '#1b1a18' }) } } }))
  b.solid(-226.2, 0, -126, -189.8, 6, -109.8)
  const V = era === 2 ? [[-209, -78, .1, () => truck(b, { color: '#6d6a58', old: 1 })], [-199, -76, PI, () => car(b, { color: '#7d8583', old: 1 })], [-186, -80, .05, () => car(b, { color: '#c6c7c2', van: true })]]
    : [[-212, -78, 0, () => truck(b, { color: '#5f7a70' })], [-206, -79, PI, () => truck(b, { color: '#6f7d52', kind: 'plane' })], [-196, -75, 0, () => car(b, { color: '#b9a76a' })], [-192, -75.4, PI, () => car(b, { color: '#6d8a99' })], [-184, -75, 0, () => car(b, { color: '#a5492f' })], [-203, -104.4, PI / 2, () => truck(b, { color: '#7a6a4c', kind: 'chassis' })]]
  for (const [x, z, r, fn] of V) b.at(x, 0, z, r, fn)
  if (era === 0) b.at(-112.6, 0, -81.6, -PI / 2, () => truck(b, { color: '#54707c' }))
  if (era < 2) b.at(-128, 0, -98.7, PI / 2, () => car(b, { color: '#b08c3a' }))
  // Fahnenmasten am Platz
  for (let i = 0; i < 3; i++) { const x = -143.6 + i * 2.6, z = -64.2; b.cyl(x, 0, z, .35, .3, 10, 'concrete', { color: '#9b9484' }); b.cyl(x, .35, z, era === 2 && i === 1 ? 6.4 : 9.2, .055, 8, era === 2 ? 'rust' : 'steel', { color: era === 2 ? '#75624f' : '#b5b2a6' }); b.solid(x - .2, 0, z - .2, x + .2, 3, z + .2)
    if (era < 2) b.part('fahne', x, 8.4, z, m => { const P = [], N = [], T = [], I = [], n = 8; for (let k = 0; k <= n; k++) { const u = k / n, w = sin(u * 5.5 + i) * .16 * u; for (const y of [-.62, .62]) { P.push([.06 + u * 1.9, y - u * u * .32, w]); N.push([-cos(u * 5.5 + i) * .4, 0, .9]); T.push([u, y]) } if (k < n) { const a = k * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1) } } m.emit(P, N, T, I, 'plain', { color: ['#a3241c', '#a3241c', '#a3241c'][i] }); m.emit(P, N.map(v => v.map(c => -c)), T, I.slice().reverse(), 'plain', { color: '#96201a' }) }, { kind: 'sway', axis: [0, 1, 0], speed: 1.1 + i * .17, amp: .3, phase: i * 1.3, ry: -.5 }) }
  // Tanks
  for (const x of [-222, -211]) { b.cyl(x, 0, -44, 8, 4.4, 32, 'plaster', { color: era === 2 ? '#8f8a7c' : '#b8b5a8', cell: 4 }); b.lathe(x, 8, -44, [[4.5, 0], [4.4, .2], [0, 1.2]], 32, 'plaster', { color: '#a09d92' }); b.lathe(x, 6.4, -44, [[4.43, 0], [4.43, .5]], 32, era === 2 ? 'rustpaint' : 'gloss', { color: '#a13c2c' }); for (let i = 0; i < 4; i++) { const a = i * PI / 4; b.frame({ x, z: -44, ry: a }, () => b.solid(-1.8, 0, -4.35, 1.8, 8, 4.35)) } }
}
// Umspannfeld auf der Südwestwiese und Bänke am Gehweg
function trafo(b, era) {
  const old = era === 2, C = '#a19a8b', g = old ? '#777a6e' : '#8f9a94', m = 'plain', x0 = -186, x1 = -168
  b.finer(3, () => b.box(x0, 0, -33, x1, .12, -19, 'concrete', { color: old ? '#827d70' : '#9a9486', faces: 'nsewt' })); b.floor(x0, -33, x1, -19, .12)
  for (const x of [-182, -177, -172]) b.at(x, .12, -26.5, 0, () => {
    b.box(-1.5, 0, -1.9, 1.5, .35, 1.9, 'concrete', { ...f, color: C }); b.box(-1.05, .35, -1.5, 1.05, 2.5, 1.5, m, { ...f, color: g }); b.box(-1.15, 2.5, -1.6, 1.15, 2.62, 1.6, m, { ...f, color: g })
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box(s * 1.05, .6, -1.3 + i * .32, s * 1.5, 2.3, -1.22 + i * .32, m, { ...f, color: g })
    b.frame({ x: .5, y: 3.15, z: -1.2, rx: PI / 2 }, () => b.cyl(0, 0, 0, 2.4, .32, 12, m, { color: g, flat: true })); for (const z of [-.9, .9]) b.box(.42, 2.6, z - .05, .58, 2.9, z + .05, m, { ...f, color: g })
    for (let i = 0; i < 3; i++) { const z = -1 + i; b.lathe(-.5, 2.6, z, [[.1, 0], [.16, .1], [.09, .2], [.15, .3], [.08, .4], [.13, .5], [.06, .6], [.02, .95]], 8, 'gloss', { color: old ? '#6b4a3a' : '#7a4632' }); b.tube([[-.5, 3.5, z], [-.5, 5, z - .6], [-.5 + (i - 1) * .6, 7.15, -4.5]], .025, 4, 'plain', { color: '#33332f' }) }
    b.solid(-1.55, 0, -1.95, 1.55, 3.4, 1.95)
  })
  // Portal für die Freileitung
  for (const x of [x0 + 1, x1 - 1]) { b.box(x - .22, .1, -31.2, x + .22, 8.2, -30.8, 'concrete', { color: C, cell: 4, solid: true }); b.box(x - .5, .1, -31.5, x + .5, .5, -30.5, 'concrete', { ...f, color: C }) }
  b.truss([x0 + .6, 7.2, -31], [x1 - .6, 7.2, -31], .9, 12, 'rust', { t: .14, color: old ? '#6a4c3a' : '#7d7a70', flat: true })
  b.box(-176, .12, -21.6, -172.6, 2.3, -20.4, m, { ...f, color: old ? '#7a7c70' : '#9aa39a', solid: true }); for (let i = 0; i < 4; i++) { b.box(-175.9 + i * .84, .3, -20.4, -175.14 + i * .84, 2.2, -20.36, m, { ...f, color: old ? '#85877b' : '#a8b0a6' }); b.box(-175.24 + i * .84, 1.2, -20.36, -175.2 + i * .84, 1.4, -20.31, 'steel', f) }
  b.box(-181.46, .62, -18.98, -180.54, 1.18, -18.95, 'plain', { ...f, color: '#77766c' }); b.sign(-181, .9, -18.93, .9, .55, { text: old ? 'НЕБЕЗПЕЧНО\nДЛЯ ЖИТТЯ' : 'НЕ ВЛЕЗАЙ\nУБЬЁТ', bg: '#d0b23c', fg: '#1d1b18', border: '#1d1b18' })
  // Niedriges Geländer rundum
  b.rail([[x0, -33], [x1, -33], [x1, -19], [-178, -19]], .12, old ? 'rust' : 'plain', { color: old ? '#6a4c3a' : '#b3aa90', step: 3, h: 1.1 }); b.rail([[-180, -19], [x0, -19], [x0, -33]], .12, old ? 'rust' : 'plain', { color: old ? '#6a4c3a' : '#b3aa90', step: 3, h: 1.1 })
  b.instance('bank', m => { for (const s of [-1, 1]) m.box(s * .75 - .09, 0, -.25, s * .75 + .09, .42, .25, 'concrete', { color: C, flat: true }); for (let i = 0; i < 4; i++) m.box(-1, .42, -.24 + i * .125, 1, .46, -.135 + i * .125, 'parquet', { color: old ? '#756a58' : '#8f6440', flat: true }); m.solid(-1, 0, -.26, 1, .5, .26) }, [-208, -196, -184, -164, -156, -144].map(x => [x, .04, -57.1, 0]))
}
// Platz am Südrand der Kreuzung: 1986 Werkstafel, 2019 Denkmal
const SX = -134, SZ = -76, SR = -2.39
function place(b, era) {
  b.at(SX, 0, SZ, SR, () => { // Vorderseite (+z lokal) zeigt nach Nordwesten
    b.finer(1.2, () => b.box(-3, 0, -1.7, 3, .16, 2.2, 'pavers', { color: '#9a9184', faces: 'nsewt' })); b.floor(-3, -1.7, 3, 2.2, .16)
    if (era < 2) {
      for (const s of [-1, 1]) b.tube([[s * 1.75, .1, -.06], [s * 1.75, 3.5, -.06]], .06, 8, 'gloss', { color: '#c9c3b2' })
      b.box(-1.8, 1.05, -.05, 1.8, 3.3, 0, 'plain', { color: '#8d8b80', flat: true }); b.sign(0, 2.17, .02, 3.5, 2.15, { art: 'werk' }); for (const [y, h] of [[1, .07], [3.3, .07]]) b.box(-1.86, y, -.08, 1.86, y + h, .06, 'steel', f)
      b.box(-1.6, .16, .7, 1.6, .5, 1.25, 'concrete', { color: '#a59d8c', flat: true }); b.box(-1.5, .5, .76, 1.5, .54, 1.2, 'forest', { color: '#4b3f2c', flat: true }); b.solid(-1.9, 0, -.15, 1.9, 3, .15); b.solid(-1.6, 0, .7, 1.6, .7, 1.25)
      if (era === 0) b.trace('tafel', 0, 2.1, .1, 6)
    } else {
      // Zwei Hände aus Stein halten den Sarkophag
      const st = { color: '#a5a19a' }, dk = { color: '#75726d', flat: true }
      b.finer(.9, () => {
        b.box(-2.1, .16, -.9, 2.1, .55, .9, 'concrete', { color: '#77746e' }); b.box(-1.5, .55, -.6, 1.5, 1.5, .6, 'tiles', { color: '#666462' }); b.sign(0, 1.02, .612, 2.4, .8, { art: 'widmung' })
        for (const s of [-1, 1]) { // Handfläche und Finger
          b.frame({ x: s * 1.05, y: 1.5, z: 0, rz: -s * .3 }, () => { hull(b, [{ z: -.5, w: .34, h: 1.25, y: -.1, r: .12, x: 0 }, { z: 0, w: .44, h: 1.35, y: -.1, r: .16 }, { z: .5, w: .34, h: 1.25, y: -.1, r: .12 }], 'concrete', st) })
          for (let i = 0; i < 4; i++) { const z = -.4 + i * .27, x = s * 1.42; b.tube([[x, 2.45, z], [x + s * .1, 2.95 + (i % 3) * .08, z], [x - s * .12, 3.35 + (i % 3) * .1, z], [x - s * .3, 3.52 + (i % 3) * .1, z]], [.15, .15, .13, .09], 8, 'concrete', { ...st, cap: true }) }
          b.tube([[s * .95, 2.1, .5], [s * .8, 2.4, .74], [s * .6, 2.62, .74]], [.16, .14, .1], 8, 'concrete', { ...st, cap: true })
        }
        // Kleiner Sarkophag mit Stufen und Schornstein
        b.box(-.95, 1.9, -.4, .95, 2.3, .4, 'concrete', dk); b.box(-.7, 2.3, -.34, .8, 2.62, .34, 'concrete', dk); b.box(-.35, 2.62, -.3, .55, 2.92, .3, 'concrete', dk); for (let i = 0; i < 6; i++) b.box(-.82 + i * .3, 1.9, .4, -.76 + i * .3, 2.35, .47, 'concrete', dk); b.cyl(.42, 2.92, 0, 3.75, .075, 8, 'concrete', { color: '#6f6d69' })
        b.lathe(-1.2, .55, 1.0, [[.16, 0], [.2, .02], [.22, .2], [0, .24]], 10, 'gloss', { color: '#9c2f26' })
      })
      for (const [x, c] of [[-.7, '#c03a2c'], [-.45, '#d8c24a'], [.1, '#c8c2b8'], [.5, '#b8322a'], [.8, '#d0653a']]) b.detail(2, () => { for (let i = 0; i < 4; i++) b.sphere(x + hash(i, x * 9) * .2 - .1, .66 + hash(i, 2) * .1, .72 + hash(i, 3) * .12, .045, 'plain', { color: c, seg: 3 }); b.tube([[x, .58, .85], [x + .05, .62, .7]], .02, 4, 'plain', { color: '#3f5a2c' }) })
      b.solid(-2.1, 0, -.9, 2.1, 3, .9); b.trace('denkmal', 0, 1.9, .3, 6)
    }
  })
}
function night(b) {
  // Löschzüge: am Platz, auf dem Rasen, am Osttor
  const E = [[-133, -90.5, .45], [-105, -57.5, 2.5], [-95, -96.6, 1.75]]
  for (const [x, z, r] of E) {
    b.at(x, 0, z, r, () => { truck(b, { kind: 'fire', color: '#a82418', on: 1 })
      for (const s of [-1, 1]) b.frame({ x: s * .8, y: 1.05, z: 3.6, rx: PI / 2 + .12 }, () => { b.lamp(0, 0, 0, { w: .4, d: .4, power: 160, dir: [0, 1, 0], color: '#ffe2b0', visible: false, halo: .75, range: 34 }) })
      b.lamp(-.55, 2.8, 1.05, { w: .5, d: .5, power: 34, color: '#4a78ff', visible: false, halo: 3.4, range: 26 }); b.part('blaulicht', -.55, 2.42, 1.05, m => { m.box(-.09, -.08, .04, .09, .1, .11, 'plain', { color: '#8fb0ff', glow: 8, flat: true }); m.box(-.1, -.08, -.1, .1, .1, .03, 'plain', { color: '#142a66', flat: true }) }, { kind: 'spin', axis: [0, 1, 0], speed: 7 + x * .01 }) })
  }
  // Schläuche
  const H = (p, r = .055) => b.tube(curve(p.map(([x, z]) => [x, r + .02, z]), 6), r, 6, 'plain', { color: '#a8986f' })
  H([[-131.5, -90.8], [-128.8, -90], [-126.6, -84], [-128, -71.6], [-134, -70.6], [-140, -72.5], [-141, -67.6], [-133, -67.4], [-120, -66], [-112, -64.5], [-104, -68], [-95, -66], [-88, -60], [-79, -56]]); H([[-134.9, -94.4], [-137.5, -97], [-142, -97.4], [-147, -94], [-153, -92.8], [-160, -96], [-166, -104]]); H([[-107, -54.8], [-109, -50], [-104, -46], [-101, -50.5], [-96, -53.5], [-88, -49], [-78, -46]]); H([[-98.7, -96], [-101, -93.4], [-96, -88], [-90, -82], [-80, -74]])
  b.instance('hydrant', m => { m.cyl(0, 0, 0, .75, .12, 10, 'gloss', { color: '#a83222' }); m.cyl(0, .75, 0, .9, .16, 10, 'gloss', { color: '#a83222' }); m.frame({ y: .55, rz: PI / 2 }, () => m.cyl(0, -.24, 0, .24, .07, 8, 'gloss', { color: '#a83222' })); m.solid(-.15, 0, -.15, .15, .9, .15) }, [[-166, 0, -104.2, 0]])
  // Graphit und Trümmer im Gras
  const graphite = m => { const c = { color: '#4a4c51' }, s = .125, n = 8, l = .3; for (const d of [-1, 1]) m.frame({ y: .125, z: d * l, ry: d < 0 ? PI : 0 }, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU + PI / 8, e = (i + 1) / n * TAU + PI / 8, q = t => { const k = s / max(abs(cos(t)), abs(sin(t))); return [cos(t) * k, sin(t) * k, 0] }, r = .057, p = t => [cos(t) * r, sin(t) * r, 0]; m.quad(p(a), q(a), q(e), p(e), 'plain', { ...c, flat: true }); m.quad(p(e), [...p(e).slice(0, 2), -.3], [...p(a).slice(0, 2), -.3], p(a), 'plain', { color: '#181818', flat: true }) } })
    m.box(-s, 0, -l, s, .25, l, 'plain', { ...c, faces: 'ewtb', flat: true }) }
  b.at(-140.6, .04, -82.6, .9, () => b.finer(.2, () => graphite(b))); b.block(-140.05, .03, -82.1, .24, .1, .16, 'debris', { color: '#44464b', flat: true, ry: 1.2 }); b.block(-141.3, .03, -82.2, .12, .08, .14, 'debris', { color: '#484a4e', flat: true, ry: .3 })
  b.at(-141.35, .03, -83.05, .5, () => { b.cyl(0, 0, 0, .06, .11, 10, 'rust', { color: '#6b2a20' }); b.cyl(0, .06, 0, .27, .075, 10, 'plain', { color: '#ffd28a', glow: 5 }); b.cyl(0, .27, 0, .33, .1, 10, 'rust', { color: '#6b2a20' }); b.tube([[-.1, .1, 0], [-.11, .34, 0], [0, .46, 0], [.11, .34, 0], [.1, .1, 0]], .008, 4, 'steel') }); b.lamp(-141.35, .8, -83.05, { w: .3, d: .3, power: 90, color: '#ffc680', visible: false, halo: 0, range: 14 }); b.plane(-144.6, -86, -138, -80.2, .036, 'asphalt', { color: '#4e4d4b', cell: .7 }); b.trace('graphit', -140.6, .18, -82.6, 4.5)
  const G = [], D = []; for (let i = 0; i < 90; i++) { const k = b.rnd() ** .7, x = mix(-146, -86, k), z = b.range(-100, -20); if (E.some(e => hypot(x - e[0], z - e[1]) < 3) || hypot(x + 150, z + 93) < 4 || hypot(x + 134, z + 76) < 4.5) continue; (i % 3 ? D : G).push([x, .02, z, b.range(0, TAU), b.range(.6, i % 3 ? 1.5 : 1.15), b.pick(['#ffffff', '#d8d2c6', '#b9b2a4'])]) }
  b.detail(1, () => { b.instance('graphit', graphite, G, { solid: false }); b.instance('platte', m => m.frame({ rx: .04, rz: -.07, y: .06 }, () => { m.box(-.7, -.05, -.45, .5, .06, .5, 'concrete', { color: '#8a8273', flat: true }); m.box(.55, -.05, -.2, .85, .1, .15, 'debris', { color: '#7d7568', flat: true }) }), D, { solid: false }) })
  for (const [x, z, r] of [[-119, -88.6, .4], [-113, -60, 1.6], [-108, -86, 2.4], [-93, -44, .8]]) b.frame({ x, y: .12, z, ry: r, rx: .07 }, () => heap(b, -2, -1.3, 2, 1.3, .65, (a, c) => .06 + noise(a * 1.3 + x, c * 1.3) * .4, 'rust', { color: '#4e4038' }))
  // Lichtmast der Einsatzkräfte
  b.at(-111, 0, -83, -2.1, () => { b.cyl(0, 0, 0, 5.6, .07, 8, 'steel'); for (let i = 0; i < 3; i++) b.bar([0, 1.4, 0], [sin(i * 2.1) * 1.1, 0, cos(i * 2.1) * 1.1], .05, .05, 'steel', f); for (const s of [-.5, .5]) b.frame({ x: s, y: 5.6, z: 0, rx: .2 }, () => { b.box(-.32, -.22, -.24, .32, .22, 0, 'plain', { ...f, color: '#30322f' }); b.box(-.28, -.18, 0, .28, .18, .03, 'plain', { ...f, color: '#fff0d0', glow: 8 }) }); b.lamp(0, 5.6, -.4, { w: 1.2, d: 1, dir: [0, .22, -1], power: 900, color: '#ffeccc', visible: false, halo: .8, range: 170 }); b.solid(-.3, 0, -.3, .3, 5, .3) })
  // Feuer: große Flächen strahlen auf Hof, Wände und Rauch
  const F = '#ff7a30'
  b.lamp(-12, 34, -12, { w: 26, d: 24, dir: [-.75, -.1, -.5], power: 14, color: F, visible: false, halo: 0, range: 320 }); b.lamp(-6, 24, -8, { w: 22, d: 18, dir: [0, 1, 0], power: 16, color: F, visible: false, halo: 0, range: 120 }); b.lamp(-2, 45, -8, { w: 24, d: 18, dir: [.8, .1, .2], power: 9, color: F, visible: false, halo: 0, range: 90 }); b.lamp(-6, 100, -8, { w: 46, d: 46, dir: [-.3, -1, -.2], power: 5, color: '#ff8a4c', visible: false, halo: 0, range: 320 })
  for (const [x, y, z, s, k] of [[-16, 22, -20, 4.5, .5], [-5, 26, -10, 6, .5], [5, 27, 2, 5, .45], [-22, 17, -30, 3.2, .5], [-26, 18, 0, 3, .4], [11, 37, 10, 3.4, .45], [-12, 22, -4, 5, .4], [24, 50, -20, 2, .5], [40, 57.5, 12, 1.7, .5]]) b.effect('fire', x, y, z, s, { k })
  b.effect('fire', -6, 30, -10, 17, { k: .09 }); b.effect('fire', -2, 46, -8, 22, { k: .035 }); b.effect('halo', -9, 30, -12, 46, { color: '#ff8a30', k: .3 }); b.effect('halo', -2, 58, -8, 62, { color: '#ff8030', k: .12 })
  for (const [x, y, z, s, c, k] of [[-14, 30, -14, 11, '#ffb078', .75], [2, 32, -4, 14, '#f4a474', .8], [-4, 40, -8, 17, '#d0906c', .85], [8, 66, 10, 22, '#b08a72', .9], [22, 104, 32, 29, '#8a7468', .85], [42, 150, 66, 38, '#70635c', .8]]) b.effect('smoke', x, y, z, s, { color: c, k })
  b.effect('smoke', 40, 57, 12, 4, { color: '#8a7468', k: .6 }); b.effect('ember', -10, 28, -14, 34, { color: '#ff8a3a' }); b.effect('ember', -30, 14, -30, 26, { color: '#ff8a3a' }); b.effect('steam', -60, 3, -52, 5, { color: '#a08478', k: .25 })
}
function modern(b) { // 2019: Container, Tor, Betonblöcke
  b.at(HX - .55, 0, -96, -PI / 2, () => { b.box(-5, 0, 0, 5, 9, .5, 'plaster', { color: '#b7bab8', faces: 'sewt' }); b.sign(0, 4, .52, 8.6, 8, { art: 'rolltor' }); })
  b.at(HX - .5, 0, -76, -PI / 2, () => { b.box(-.7, 1.5, 0, .7, 3.8, .12, 'gloss', { color: '#4e6470', flat: true }); b.box(-1.6, 1.3, 0, 1.6, 1.5, 1.6, 'tread', { ...f, color: '#77797a' }); for (const x of [-1.5, 1.5]) b.bar([x, 0, 1.5], [x, 1.35, 1.5], .1, .1, 'steel', f); b.rail([[-1.6, 1.55], [1.6, 1.55]], 1.5, 'steel', { solid: false }) })
  const C = [[-91, -108, .02, '#8c3a2c'], [-91.3, -110.56, .02, '#3c5a70'], [-103, -112, 1.57, '#6f7a70'], [-93, -26, 1.57, '#3c5a70'], [-89.6, -26.4, 1.57, '#a5a49c']]
  b.instance('container', m => { const c = { color: '#ffffff', flat: true }; m.box(-3.03, .12, -1.22, 3.03, 2.6, 1.22, 'rustpaint', c); for (let i = 0; i < 17; i++) for (const s of [-1, 1]) m.box(-2.9 + i * .36, .25, s * 1.22, -2.72 + i * .36, 2.48, s * 1.255, 'rustpaint', { ...c, faces: 'nsew' }); for (const x of [-3.03, 2.93]) for (const z of [-1.24, 1.14]) m.box(x, 0, z, x + .12, 2.62, z + .12, 'rustpaint', c); m.solid(-3.05, 0, -1.25, 3.05, 2.6, 1.25) }, C.map(([x, z, r, c]) => [x, .02, z, r, 1, c]))
  b.instance('betonblock', m => { m.box(-1.2, 0, -.3, 1.2, .35, .3, 'concrete', { color: '#a5a196', flat: true }); m.box(-1.2, .35, -.16, 1.2, .85, .16, 'concrete', { color: '#a5a196', flat: true }); m.solid(-1.2, 0, -.3, 1.2, .9, .3) }, [[-87.5, .03, -98.4, PI / 2], [-87.5, .03, -95.8, PI / 2], [-87.5, .03, -93.2, PI / 2], [-107, 0, -90, .1], [-104.4, 0, -89.8, 0]])
  // Laub in Rinnen und unter Bäumen
  const leaves = []; for (let i = 0; i < 900; i++) { const k = i % 4, x = k < 2 ? b.range(-175, -108) : k === 2 ? b.range(-146, -118) : b.range(-128, -116), z = k === 0 ? -92.2 - b.rnd() ** 2 * 5 : k === 1 ? -99.8 + b.rnd() ** 2 * 4 : k === 2 ? -66.4 - b.rnd() ** 2 * 12 : b.range(-64, -2); leaves.push([x, .05, z, b.range(0, TAU), b.range(.7, 1.5), b.pick(['#b07a24', '#8d5a22', '#a5862e', '#6f4a26'])]) }
  b.detail(2, () => b.instance('laub', m => { m.quad([0, 0, .055], [.03, .012, -.005], [0, .004, -.05], [-.03, .014, -.005], 'plain', { color: '#ffffff', flat: true }) }, leaves, { solid: false }))
}
export const kraftwerk = { grid: { chunk: 64, cell: 3 }, build(b, era) {
  b.bounds = [X0, Z0, X1, Z1]
  b.spawn('start', -152, -95.4, -2.13, .17); b.spawn('von-halle', -103.1, -5, .55, .12)
  b.exit('halle', 'von-kraftwerk', -103.1, 1.5, -.1, 2.2)
  ground(b, era); fences(b, era); entry(b, era); stop(b, era); place(b, era); pipes(b, era); lamps(b, era); depot(b, era); trafo(b, era); trees(b, era); horizon(b, era)
  if (era < 2) plant(b, era); else { arch(b); modern(b) }
  if (era === 1) { ruin(b); night(b) }
  // Bewuchs, Wege bleiben frei
  const free = [...paved, [-174, -91.6, -146.4, -89.4], [-130.4, -65.6, -126.4, -18], [-216, -56.2, -130.4, -54], [-117.6, -77.6, -115.6, -18], [-226, -126, -190, -110], [-186, -33, -168, -19], [X0, Z0, X1, Z0 + .8]]
  if (era !== 1) { b.meadow(box4([X0, Z0, X1, Z1]), [.13, 0, .6][era], [.28, 0, .85][era], era === 2 ? 1 : 2)
  if (era === 2) for (let i = 0; i < 16; i++) { const x = b.range(X0 + 8, X1 - 8), z = b.range(Z0 + 6, Z1 - 6), r = b.range(3, 8); b.meadow(Array.from({ length: 9 }, (_, k) => [x + cos(k * .7) * r * b.range(.7, 1.2), z + sin(k * .7) * r]), b.range(.4, 1), .8, i % 3 ? 2 : 1) }
  for (const p of free) b.meadow(box4([p[0] - .3, p[1] - .3, p[2] + .3, p[3] + .3]), 0, 0) }
  if (era === 2) for (let i = 0; i < 26; i++) { const [a, c, d, e] = b.pick(paved.slice(0, 6)), h = b.rnd() < .5, x = b.range(a, d), z = b.range(c, e), l = b.range(2, 7); b.meadow(box4(h ? [x, z, min(d, x + l), z + .7] : [x, z, x + .7, min(e, z + l)]), .35, .5, 2) }
  if (era !== 1) b.at(SX, 0, SZ, SR, () => b.meadow([[-3.2, -1.9], [3.2, -1.9], [3.2, 2.4], [-3.2, 2.4]], 0, 0))
  b.env([
    { sun: { az: 4.86, el: .29, color: [1, .72, .43], power: 3.1 }, sky: { power: .9 }, exposure: 1.02, shadow: [X0, Z0, 60, 60, 80, -1], volume: .0016, probe: [-135, 4, -84] },
    { sun: { az: 5.2, el: .55, power: .3 }, wet: .95, mirror: .03, exposure: 1.95, shadow: [X0, Z0, 60, 60, 80, -1], volume: .001, fog: { density: .0022 }, probe: [-154, 7, -91] },
    { sun: { az: 3.8, el: .4, power: 2, color: [1, .84, .64] }, exposure: 1.5, wet: 0, fog: { density: .001 }, shadow: [X0, Z0, -70, 20, 60, -1], volume: .002, probe: [-135, 4, -84] }
  ][era])
} }
