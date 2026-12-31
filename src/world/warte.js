// Leitwarte 4. Raum in x 4..28, z 1,5..17, Bogenmitte bei (16 | 12,9). Alles liegt in einem
// 32-m-Feld, damit gleiche Teile je Bild nur einen Zeichenaufruf brauchen.
import { sin, cos, PI, hypot, random, floor } from '../math.js'
import { kit, X, Z, R, D } from './warte-geraete.js'
const CEIL = 4.7, W0 = 4.2, W1 = 27.8, S1 = 17
export const warte = { grid: { chunk: 32, cell: 1.2 }, build(b, era) {
  const k = kit(b, era), { late, night, col, put, sign, face, r0, S } = k, H = random(77)
  b.bounds = [3.6, 1, 28.4, 21.5]
  b.env({
    box: [W0, 0, 1.9, W1, CEIL, S1], probe: [16, 2.1, 10.5], closed: true, mirror: 0, wet: 0, volume: 0, sun: { power: 0 }, shadow: [4, 1, 28, 21, 5, -.2],
    fog: [{ color: [.5, .5, .46], density: .0005 }, { color: [.09, .075, .06], density: .012 }, { color: [.07, .062, .05], density: .006 }][era],
    exposure: [1.2, 2, 1.6][era], wear: [0, .1, .75][era],
    ...(!era && { grade: { sat: 1.05, contrast: 1.05, tint: [1, 1, 1] } }), ...(night && { grade: { sat: 1, contrast: 1.05, tint: [1.03, 1, .97] } }), ...(late && { grade: { sat: .95 } })
  })
  b.spawn('start', 17.3, 15.3, .12, -.06); b.spawn('von-halle', 21.5, 15.7, .5, -.02)

  // --- Boden, Decke ---
  // Belag aus Platten von 60 cm, 2019 fehlen einige bis auf den Estrich
  const ton = late ? ['#857a64', '#7a705c'] : ['#82796a', '#6e6e61']
  for (let j = 0; j < 26; j++) for (let i = 0; i < 40; i++) {
    const x = 4 + i * .6, z = 1.4 + j * .6, q = H(); if (z < 11.6 && hypot(x + .3 - X, z + .3 - Z) > R + .5) continue
    const weg = late && q < .07 + .3 * (sin(x * .9 + 1) * sin(z * .8) > .72)
    b.plane(x, z, x + .6, z + .6, 0, weg ? 'concrete' : late ? 'hangar' : 'gloss', { color: weg ? '#5f584a' : ton[(i + j) & 1], vary: .1, cell: Math.abs(x + .3 - 14.2) < 1.6 && Math.abs(z + .3 - 12.6) < 1.3 ? .3 : .6 })
  }
  const aus = (x, z) => z < 11.8 && hypot(x - X, z - Z) > R + .9, tief = (x, z) => z > 12.4 ? x > 5 && x < 27 : hypot(x - X, z - Z) < R - .75
  const decke = late ? '#968f7b' : '#d6d5cf', raster = late ? '#5c574a' : '#8d918a', LICHT = [], FALL = 11, gitter = [], hell = []
  for (let j = 0; j < 13; j++) for (let i = 0; i < 20; i++) {
    const x = 4 + i * 1.2, z = 1.4 + j * 1.2, mx = x + .6, mz = z + .6, q = H(), t = H(); if (aus(mx, mz)) continue
    const lamp = i % 3 === 1 + (i > 9 ? 0 : 0) && j % 2 === 0 && tief(mx, mz)
    if (lamp) { LICHT.push([mx, mz, q, t, i, j]); continue }
    if (late && q < .17 || night && q < .045) { b.ceiling(x, z, x + 1.2, z + 1.2, 5.25, 'concrete', { color: '#3b3830', flat: true }); for (const [a, c, e, f] of [[x, z, x + 1.2, z], [x + 1.2, z, x + 1.2, z + 1.2], [x + 1.2, z + 1.2, x, z + 1.2], [x, z + 1.2, x, z]]) b.quad([a, 5.25, c], [e, 5.25, f], [e, CEIL, f], [a, CEIL, c], 'plain', { color: '#4a463c', flat: true }); if (t < .5) b.tube([[x + .3, 5.2, z + .2], [x + .4, 4.75, z + .3], [x + .6, 4.3 - t, z + .5], [x + .7, 4.45 - t, z + .55]], .012, 4, 'gloss', { color: '#2a2925' }); continue }
    const y = late && t > .82 ? CEIL - .03 - (t - .82) * .8 : CEIL
    y < CEIL ? b.quad([x, y, z], [x + 1.2, CEIL, z], [x + 1.2, CEIL, z + 1.2], [x, y, z + 1.2], 'plaster', { color: decke, uv: [x, z] }) : b.ceiling(x, z, x + 1.2, z + 1.2, y, 'plaster', { color: decke, vary: .05 })
  }
  for (let i = 1; i < 20; i++) b.box(4 + i * 1.2 - .02, CEIL - .025, 1.6, 4 + i * 1.2 + .02, CEIL, S1, 'plain', { color: raster, cell: 5, faces: 'ewb' })
  for (let j = 1; j < 13; j++) b.box(W0, CEIL - .022, 1.4 + j * 1.2 - .02, W1, CEIL, 1.4 + j * 1.2 + .02, 'plain', { color: raster, cell: 5, faces: 'nsb' })
  const AN = night ? [1, 9, 12, 20, 27] : null
  LICHT.forEach(([x, z, q, t, i], n) => {
    const an = era === 0 || night && AN.includes(n), fall = night && n === FALL, weg = late && q < .3
    b.at(x, 0, z, 0, () => {
      const g = .52, o = { color: late ? '#6f6a5a' : '#b9bcb2', flat: true }
      for (const [a, c, e, f] of [[-g, -g, g, -g], [g, -g, g, g], [g, g, -g, g], [-g, g, -g, -g]]) b.quad([a, CEIL + .13, c], [e, CEIL + .13, f], [e, CEIL - .01, f], [a, CEIL - .01, c], 'plain', o)
      for (const [x0, z0, x1, z1] of [[-.6, -.6, .6, -g], [-.6, g, .6, .6], [-.6, -g, -g, g], [g, -g, .6, g]]) b.ceiling(x0, z0, x1, z1, CEIL - .01, 'plain', { ...o, color: raster })
      b.ceiling(-g, -g, g, g, CEIL + .13, 'plain', { color: an ? (night ? '#e4eeff' : '#fff6e6') : late ? (weg ? '#24221d' : '#77715f') : '#7c7d74', glow: an ? (night ? 3.4 : 6) : 0, flat: true })
      if (!fall && !weg) (an ? hell : gitter).push([x, CEIL - .005, z, late && t < .25 ? .08 : 0])
      if (weg && t < .6) b.tube([[.1, CEIL + .1, 0], [.12, CEIL - .3, .05], [.2, CEIL - .7 - t, .1]], .01, 4, 'gloss', { color: '#2a2925' })
      if (an) b.lamp(0, CEIL - .03, 0, { w: 1.02, d: 1.02, color: night ? '#dfeaff' : i % 2 ? '#fff8ec' : '#f6f8fb', power: night ? 20 : 24, visible: false, halo: 0 })
      if (an && night) for (const r of [0, PI / 2]) b.at(0, 0, 0, r + .4, () => b.shaft([-.6, CEIL - .05, 0], [.6, CEIL - .05, 0], [0, -1, 0], 3.6, { color: '#cfdcf6', k: .1 }))
      if (fall) b.frame({ x: .5, y: CEIL, rz: 1.15 }, () => { b.box(-1.04, -.09, -.52, 0, -.02, .52, 'plain', { color: '#9da198', flat: true }); b.frame({ x: -.52, y: -.1 }, () => { for (let q = 0; q < 6; q++) b.box(-.5, -.03, -.46 + q * .18, .5, .0, -.45 + q * .18, 'steel', { color: '#b0b4b2', flat: true }) }) })
      if (fall) b.tube([[-.4, CEIL + .1, .3], [-.3, CEIL - .3, .3], [.0, CEIL - .7, .25]], .01, 4, 'gloss', { color: '#222' })
    })
  })
  const blenden = (n, c, glow, l) => b.instance(n, m => { for (let i = -2; i <= 2; i++) { const o = { color: c, glow, flat: true, double: true }; m.quad([-.51, 0, i * .17], [.51, 0, i * .17], [.51, .05, i * .17], [-.51, .05, i * .17], 'steel', o); m.quad([i * .17, 0, .51], [i * .17, 0, -.51], [i * .17, .05, -.51], [i * .17, .05, .51], 'steel', o) } }, l)
  blenden('raster', late ? '#6b675a' : '#a9adaa', 0, gitter); blenden('rasterhell', night ? '#e8f0ff' : '#fff6e8', .9, hell)

  // --- Tafelbogen und Blende darüber ---
  const FOLGE = [['hoch', 1], ['schreiber', 1], ['messer', 1], ['schreiber', 1], ['rund', 1], ['hoch', 1], ['stellung', 3], ['messer', 1], ['kanaele', 3], ['schreiber', 1], ['mimik', 2], ['rund', 1], ['messer', 1], ['mimikS', 2], ['hoch', 1], ['schreiber', 1], ['messer', 1], ['hoch', 1], ['rund', 1], ['schreiber', 1], ['messer', 1], ['hoch', 1]]
  let at = 0; for (const [art, n] of FOLGE) { k.tafel(art, n, at); at += n }
  const w = 2 * R * sin(D / 2) + .03, blende = late ? '#9d9580' : '#cdc8b4', latte = late ? '#7f745d' : '#8f6d48'
  for (let i = 0; i < 28; i++) { const a = (i - 13.5) * D; b.at(X + (R + .1) * sin(a), 0, Z - (R + .1) * cos(a), -a, () => {
    b.quad([-w / 2, k.H, 0], [w / 2, k.H, 0], [w / 2, CEIL, 0], [-w / 2, CEIL, 0], late ? 'peel' : 'plain', { color: blende, cell: .8 })
    if (![9, 13].includes(i % 14)) for (let q = 0; q < 9; q++) { if (late && b.rnd() < .13) continue; put('latte', (q - 4) * .128, 3.98, 0, [.07, 1, 1.3], latte) }
    else { b.quad([-.46, 3.5, .01], [.46, 3.5, .01], [.46, 4.4, .01], [-.46, 4.4, .01], 'plain', { color: '#1d1f1e', flat: true }); for (let q = 0; q < 16; q++) put('schlitz', 0, 3.53 + q * .056, .012, [.92, 1, .03], late ? '#6d6755' : '#9da39a'); b.box(-.5, 3.46, 0, .5, 3.5, .04, 'plain', { color: col.rippe, flat: true }); b.box(-.5, 4.4, 0, .5, 4.44, .04, 'plain', { color: col.rippe, flat: true }) }
  }) }
  b.at(X + (R + .02) * sin(-.052), 3.97, Z - (R + .02) * cos(.052), .052, () => { // Uhr über der Kanaltafel
    b.frame({ rx: PI / 2 }, () => b.lathe(0, 0, 0, [[.36, 0], [.36, .06], [.32, .06]], 24, 'gloss', { color: late ? '#4a463b' : '#2a2f30' }))
    late ? sign(0, 0, .012, .6, .6, { art: 'loch', o: 1, n: 2 }) : sign(0, 0, .055, .64, .64, { art: 'uhr', a: era ? 1 : 16, m: era ? 25 : 20 })
  })
  for (const f of [-1, 1]) { const x = X + f * 10.9; b.box(f < 0 ? W0 - .1 : x - .06, 0, 11.7, f < 0 ? x + .06 : W1 + .1, CEIL, 11.86, late ? 'peel' : 'plain', { color: late ? '#9d9580' : '#c6c3b1', solid: true, faces: 'sew' }) }

  // --- Übrige Wände ---
  const wand = late ? '#a19a84' : '#cbc7b4', mat = late ? 'peel' : 'plaster', TX = 20.7, TW = 1.7
  b.wall(W0, 11.8, W0, S1, 0, CEIL, .2, mat, { color: wand }); b.wall(W1, S1, W1, 11.8, 0, CEIL, .2, mat, { color: wand })
  b.wall(W1, S1, W0, S1, 0, CEIL, .24, mat, { color: wand, holes: [{ u0: W1 - TX - TW, u1: W1 - TX, v0: 0, v1: 2.3 }] })
  const holz = late ? '#5a4a39' : '#7c5230', maser = (x, y, z, w, h, n = 0) => sign(x, y, z, w, h, { art: 'maser', n, ...(late && { s: 2 }) }, { color: '#ffffff' })
  const paneel = (x, z, ry, l) => b.at(x, 0, z, ry, () => {
    const n = Math.round(l / 1.15), t = l / n
    for (let i = 0; i < n; i++) for (const [y0, y1] of [[.12, 1.18], [1.2, 2.26]]) { const u = -l / 2 + (i + .5) * t; if (late && b.rnd() < .2) continue; b.box(u - t / 2 + .006, y0, 0, u + t / 2 - .006, y1, .025, 'gloss', { color: holz, vary: .14, faces: 'sewt' }); maser(u, (y0 + y1) / 2, .027, t - .014, y1 - y0 - .004, i % 3) }
    b.box(-l / 2, 0, 0, l / 2, .11, .035, 'plain', { color: col.sockel, faces: 'st' }); b.box(-l / 2, 2.27, 0, l / 2, 2.33, .05, 'plain', { color: col.rippe, faces: 'stb' })
    const m = Math.round(l / .19); for (let i = 0; i < m; i++) if (!(late && b.rnd() < .12)) put('latte', -l / 2 + (i + .5) * l / m, 3.5, 0, [.08, 1, 2.2], latte)
  })
  paneel(W0 + .1, 14.43, PI / 2, 5.1); paneel(W1 - .1, 14.43, -PI / 2, 5.1); paneel((W0 + TX) / 2 - .05, S1 - .12, PI, TX - W0 - .3); paneel((TX + TW + W1) / 2 + .05, S1 - .12, PI, W1 - TX - TW - .3)
  // Tür und Gang
  const zarge = late ? '#5e5848' : '#6f7b75'
  for (const x of [TX - .04, TX + TW - .02]) b.box(x, 0, S1 - .16, x + .06, 2.34, S1 + .16, 'plain', { color: zarge, flat: true }); b.box(TX - .04, 2.28, S1 - .16, TX + TW + .04, 2.36, S1 + .16, 'plain', { color: zarge, flat: true })
  const blatt = (x, ry, f) => b.at(x, 0, S1 + .1, ry, () => { b.box(0, .01, -.025, f * .82, 2.27, .025, late ? 'rustpaint' : 'plain', { color: late ? '#75654e' : '#98a596', solid: true }); b.box(f * .3, 1.35, -.03, f * .62, 1.95, .03, 'gloss', { color: late ? '#24282a' : '#2b3a3c', flat: true }); b.box(f * .74, 1.0, -.07, f * .77, 1.14, .07, 'steel', { flat: true }) })
  blatt(TX, -PI / 2 - .12, 1); if (!late) blatt(TX + TW, PI / 2 + .1, -1)
  // Verkleidung aus goldfarben eloxiertem Aluminium
  for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) b.plane(18.4 + i * .6, S1 + j * .6, 19 + i * .6, S1 + .6 + j * .6, 0, late ? 'hangar' : 'gloss', { color: ton[(i + j) & 1], vary: .1, flat: true }); b.ceiling(18.4, S1, 24.6, 20.4, 2.9, 'plaster', { color: decke })
  b.wall(18.4, 20.4, 24.6, 20.4, 0, 2.9, .2, mat, { color: wand }); b.wall(18.4, S1, 18.4, 20.4, 0, 2.9, .2, mat, { color: wand }); b.wall(24.6, 20.4, 24.6, S1, 0, 2.9, .2, mat, { color: wand })
  const gold = late ? '#98835a' : '#cbaf74', GX = TX + TW / 2, tafelgold = (x, z, ry, l) => b.at(x, 0, z, ry, () => {
    const n = Math.round(l / .9), t = l / n, m = Math.round(t / .09)
    b.box(-l / 2, 0, 0, l / 2, .12, .03, 'plain', { color: col.sockel, faces: 'st' }); b.box(-l / 2, 2.66, 0, l / 2, 2.72, .04, 'plain', { color: col.rippe, faces: 'stb' })
    for (let i = 0; i < n; i++) { if (late && b.rnd() < .2) continue; const u = -l / 2 + i * t; b.quad([u + .006, .12, .012], [u + t - .006, .12, .012], [u + t - .006, 2.66, .012], [u + .006, 2.66, .012], 'gloss', { color: gold, vary: .1, cell: .9 }); for (let q = 0; q < m; q++) put('latte', u + (q + .5) * t / m, 1.39, .012, [.066, .22, 2.54], gold) }
  })
  tafelgold((18.5 + GX - .62) / 2, 20.3, PI, GX - .62 - 18.5); tafelgold((24.5 + GX + .62) / 2, 20.3, PI, 24.5 - GX - .62); tafelgold(18.5, 18.71, PI / 2, 3.18); tafelgold(24.5, 18.71, -PI / 2, 3.18)
  tafelgold((18.5 + TX - .06) / 2, S1 + .12, 0, TX - .06 - 18.5); tafelgold((24.5 + TX + TW + .06) / 2, S1 + .12, 0, 24.5 - TX - TW - .06)
  b.at(GX, 0, 20.3, PI, () => { // Tür ins Treppenhaus
    for (const f of [-1, 1]) b.box(f * .52, 0, 0, f * .61, 2.24, .07, 'plain', { color: zarge, flat: true }); b.box(-.61, 2.15, 0, .61, 2.24, .07, 'plain', { color: zarge, flat: true })
    b.box(-.52, .01, 0, .52, 2.15, .03, late ? 'rustpaint' : 'plain', { color: late ? '#75654e' : '#98a596' }); b.box(-.2, 1.4, .03, .2, 1.86, .036, 'gloss', { color: late ? '#24282a' : '#2b3a3c', flat: true }); b.box(-.45, .12, .03, .45, .32, .034, 'steel', { flat: true }); b.box(.4, .98, .03, .44, 1.14, .08, 'steel', { flat: true })
    b.quad([-.61, 2.24, .008], [.61, 2.24, .008], [.61, 2.9, .008], [-.61, 2.9, .008], mat, { color: wand })
    sign(0, 2.46, .012, .86, .26, { text: late ? 'ВИХІД' : 'ВЫХОД', bg: '#2f6b48', fg: '#e8e5d4' }, { glow: night ? .9 : late ? 0 : .2 })
  })
  for (const [x, p] of [[GX, [60, 34, 34]], [GX - 2.1, [44, 0, 9]], [GX + 2.1, [44, 22, 9]]]) if (p[era]) b.lamp(x, 2.84, 18.8, { w: 1.2, d: .3, power: p[era], color: night ? '#ffc48c' : late ? '#d6e2f6' : '#fff6e8', halo: .3 })
  sign(TX + TW / 2, 2.56, S1 - .125, .9, .22, { text: 'ВЫХОД', bg: '#2f6b48', fg: '#e8e5d4' }, { ry: PI, glow: night ? 1.2 : late ? 0 : .3 })
  b.exit('halle', 'von-warte', GX, 1.3, S1 + 3.1, 3.3)

  // --- Pulte ---
  const M = 50 * PI / 180
  k.pult(-M, 5, 'СИУР', (i) => { if (i !== 2) return false
    // Reaktorpult: Schlüsselschalter, Notabschaltung unter Klappe
    k.tasten(-.3, .1, 3, 4, .072, 0, 'knebel'); k.tasten(.3, .1, 3, 4, .072, 0, 'knebel'); k.tasten(-.24, -.15, 5, 2, .066, 0, 'taste'); k.tasten(.24, -.15, 5, 2, .066, 0, 'taste')
    put('rahmen', 0, .06, 0, [.26, .5, .24], late ? '#5b3a30' : '#8f2a20'); sign(0, .155, .0125, .2, .034, { text: 'АЗ-5', bg: '#e2dfcd', fg: '#9c2018' })
    b.frame({ y: .04, z: .011, rx: PI / 2 }, () => { b.lathe(0, 0, 0, [[.062, 0], [.062, .02], [.05, .02]], 16, 'steel', { color: '#9ea2a1' }); if (!late) { const h = night ? .018 : .034; b.lathe(0, 0, 0, [[.045, .004], [.045, h], [.036, h + .008]], 16, 'gloss', { color: '#b3261a', glow: night ? .8 : 0 }); b.disc(0, h + .008, 0, .036, 16, 'gloss', { color: '#c23022', glow: night ? .8 : 0 }) } else b.disc(0, .004, 0, .05, 16, 'plain', { color: '#1a1814' }) })
    b.frame({ y: .125, z: .02, rx: night ? -1.75 : late ? -.9 : 0 }, () => { b.quad([-.075, -.16, .035], [.075, -.16, .035], [.075, 0, .035], [-.075, 0, .035], 'glass', { flat: true, double: true }); for (const x of [-.078, .072]) b.box(x, -.16, .0, x + .006, 0, .038, 'gloss', { color: '#a83226', flat: true }) })
    return true })
  k.pult(0, 5, 'СИУБ'); k.pult(M, 5, 'СИУТ')
  if (night) b.trace('az5', X + r0 * sin(-M), .98, Z - r0 * cos(M) + .05, 2.4)

  // --- Auf den Pulten ---
  const tisch = (a, u, d, ry, fn) => b.at(X + r0 * sin(a), .776, Z - r0 * cos(a), -a, () => b.at(u, 0, .33 + d, ry, fn))
  const blattPapier = (x, y, z, ry, n, w = .21, h = .297) => b.frame({ x, y, z, ry, rx: -PI / 2 }, () => sign(0, 0, .002, w, h, { art: 'blatt', n, s: late ? 2 : 0 }))
  const telefon = (c) => { b.lathe(0, 0, .01, [[.1, 0], [.085, .05], [.055, .085], [0, .09]], 4, 'gloss', { color: c, from: PI / 4, to: PI * 2.25 }); b.frame({ y: .056, z: .062, rx: -.75 }, () => sign(0, 0, .012, .09, .09, { art: 'wahl' })); b.frame({ y: .115, z: -.02 }, () => { b.box(-.085, -.01, -.015, .085, .012, .015, 'gloss', { color: c, flat: true }); for (const f of [-1, 1]) b.lathe(f * .09, -.03, 0, [[.03, 0], [.026, .02], [.012, .045]], 8, 'gloss', { color: c }) }) }
  const tee = () => { b.cyl(0, 0, 0, .06, .034, 12, 'steel', { color: late ? '#6b5a3c' : '#b9bdbd', flat: true, cap: false }); b.lathe(0, 0, 0, [[.031, .004], [.031, .068]], 12, 'gloss', { color: '#5a2a10' }); b.disc(0, .068, 0, .031, 12, 'gloss', { color: '#6b3210' }); b.lathe(0, 0, 0, [[.032, .06], [.034, .1]], 12, 'glass', {}); b.tube([[.034, .05, 0], [.062, .046, 0], [.06, .018, 0], [.034, .012, 0]], .004, 5, 'steel') }
  const journal = () => { b.box(-.22, 0, -.155, .22, .018, .155, 'gloss', { color: late ? '#4a4132' : '#2c4a3a', flat: true }); b.box(-.21, .018, -.147, .21, .03, .147, 'plain', { color: '#d2cdb8', flat: true, faces: 'nsew' }); b.frame({ y: .031, rx: -PI / 2 }, () => sign(0, 0, .001, .42, .294, { art: 'blatt', n: 3 })); b.tube([[.05, .038, .08], [.16, .038, .02]], .004, 5, 'gloss', { color: '#23508a' }) }
  if (!late) {
    tisch(S * -1, .1, .02, .12, () => { if (era === 0) journal(); else { blattPapier(0, 0, 0, .3, 0); blattPapier(.2, .001, .03, -.5, 1) } })
    tisch(0, -.28, .0, -.1, () => telefon('#8f2a20')); tisch(0, .05, 0, .1, () => telefon('#23282a')); tisch(-M + S * 1.5, 0, .02, .1, () => telefon('#c4bfa8')); tisch(M - S, .2, 0, -.1, () => telefon('#23282a'))
    tisch(S, .1, .02, .2, tee); tisch(-M - S, .1, .03, 0, tee); if (!night) tisch(M + S, 0, .04, 0, tee); else b.frame({ x: 18.4, y: .035, z: 8.1, rz: PI / 2, rx: .5 }, tee)
    for (const [a, u, r, n] of [[-M - S * 1.8, 0, .1, 0], [-M + S * .4, .1, -.2, 1], [S * 1.8, .1, .1, 0], [M, -.1, .1, 1], [M + S * 1.9, 0, -.1, 0], [S * -2, 0, 0, 1]]) tisch(a, u, 0, r, () => { blattPapier(0, 0, 0, 0, n); if (night) blattPapier(.12, .001, .05, .6, 1 - n) })
  } else { tisch(S, 0, 0, .3, () => blattPapier(0, 0, 0, 0, 0)); tisch(-M, .2, .02, -.2, () => { blattPapier(0, 0, 0, 0, 1) }) }
  if (!late) b.detail(2, () => { // Aschenbecher und Stifte
    const asche = () => { b.lathe(0, 0, 0, [[.05, 0], [.062, .026], [.054, .026], [.04, .008], [0, .008]], 14, 'gloss', { color: '#5a4a34' }); for (const a of [.6, 2.4, 4.1]) b.tube([[.03 * sin(a), .012, .03 * cos(a)], [.056 * sin(a), .029, .056 * cos(a)]], .0035, 5, 'plain', { color: '#d2ccba' }) }
    const stift = (c, a) => b.at(0, .004, 0, a, () => b.tube([[-.08, 0, 0], [.07, 0, 0], [.085, 0, 0]], [.0036, .0036, .001], 6, 'gloss', { color: c }))
    tisch(-M + S * .4, -.12, .1, 0, asche); tisch(M + S * .9, .1, .08, 0, asche); tisch(S * 1.4, .2, .1, 0, asche)
    tisch(-M - S * .2, .28, .1, .4, () => { stift('#a32a1e', 0); b.at(.02, 0, .03, .3, () => stift('#23508a', 0)) }); tisch(M - S * .3, -.3, .12, -.5, () => stift('#2f6b45', 0)); tisch(S * .5, .1, .12, .9, () => stift('#a32a1e', 0))
  })
  if (era === 0) { const a = -S; b.trace('journal', X + r0 * sin(a) + .1, .82, Z - r0 * cos(a) + .35, 2.3) }

  // Schichtleiterplatz dahinter
  const LX = 14.2, LZ = 12.5
  b.at(LX, 0, LZ, .06, () => {
    for (const [q, w] of [[-.5, .99], [.5, .99]]) b.frame({ x: q, y: .788, rx: -PI / 2 }, () => maser(0, 0, .0005, w, .89, q > 0 ? 1 : 0)); b.at(.981, .37, 0, PI / 2, () => maser(0, 0, 0, .78, .73, 2))
    const h = holz
    b.box(-1, .74, -.45, 1, .785, .45, 'gloss', { color: h, solid: false }); b.box(-.98, .12, -.38, -.5, .74, .4, 'gloss', { color: h, flat: true }); b.box(.94, 0, -.4, .98, .74, .4, 'gloss', { color: h, flat: true }); b.box(-.5, .25, -.4, .94, .74, -.37, 'gloss', { color: h, flat: true }); b.box(-.96, 0, -.34, -.52, .12, .36, 'plain', { color: col.sockel, flat: true }); b.solid(-1, 0, -.45, 1, .8, .45)
    if (!late || b.rnd() < 2) for (let q = 0; q < 3; q++) { if (late && q === 1) continue; b.box(-.95, .16 + q * .19, .4, -.53, .33 + q * .19, .415, 'gloss', { color: col.holz, flat: true }); b.box(-.8, .24 + q * .19, .415, -.68, .255 + q * .19, .435, 'steel', { flat: true }) }
    if (!late) { b.at(-.75, .788, -.12, .2, () => telefon('#c4bfa8')); b.at(-.45, .788, -.15, .1, () => telefon('#23282a')); b.at(.5, .788, .05, -.1, () => { blattPapier(0, 0, 0, 0, 0); blattPapier(.22, .001, .02, -.15, 1) }); b.at(-.02, .788, .08, .04, () => blattPapier(0, 0, 0, 0, 0, .42, .297)); b.at(.86, .788, -.15, 0, tee)
      b.at(.62, .788, -.28, 0, () => { b.cyl(0, 0, 0, .02, .085, 14, 'gloss', { color: '#23282a', flat: true }); b.tube([[0, .02, 0], [0, .3, .0], [-.05, .4, .06]], .009, 6, 'steel'); b.frame({ x: -.07, y: .36, z: .09, rx: .35, rz: .15 }, () => b.lathe(0, 0, 0, [[.12, 0], [.075, .09], [.02, .11]], 14, 'gloss', { color: '#2c5a44' })) }) }
    else { b.at(.3, .788, .05, .5, () => blattPapier(0, 0, 0, 0, 1)); b.frame({ y: .787, rx: -PI / 2 }, () => sign(0, 0, .001, 1.7, .8, { art: 'spur', k: 4, n: 1 })) }
  })

  // --- Stühle ---
  const stuhl = m => { const c = late ? '#3d2f25' : '#3f2a20'; for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.bar([0, .1, 0], [.29 * sin(a), .05, .29 * cos(a)], .035, .03, 'steel', { flat: true }); m.sphere(.29 * sin(a), .028, .29 * cos(a), .028, 'gloss', { color: '#202224', seg: 3, sides: 6 }) } m.cyl(0, .08, 0, .44, .026, 8, 'steel', { flat: true, cap: false })
    m.lathe(0, .43, 0, [[.05, 0], [.25, 0], [.275, .03], [.27, .065], [.22, .085], [.0, .08]], 8, 'plain', { color: c, from: PI / 8, to: PI * 2.125 }); m.frame({ y: .64, z: -.2, rx: -.1 }, () => { const o = { color: c, from: -.52, to: .52 }; m.lathe(0, 0, 0, [[.45, 0], [.475, .03], [.475, .3], [.45, .34]], 5, 'plain', o); m.lathe(0, 0, 0, [[.45, .34], [.415, .31], [.415, .03], [.45, 0]], 5, 'plain', o); for (const f of [-1, 1]) m.box(f * .222 - .012, .01, .36, f * .222 + .012, .33, .41, 'plain', { color: c, flat: true }) }); m.box(-.03, .42, .2, .03, .75, .26, 'steel', { flat: true }) }
  const sessel = (x, z, ry, um) => { um ? b.frame({ x, y: .25, z, rx: PI / 2 - .1, ry }, () => b.instances.push({ ...stapel, items: [{ m: b.M, tint: [255, 255, 255] }] })) : b.at(x, 0, z, ry, () => STUHL.push({ m: b.M, tint: [255, 255, 255] })); b.at(x, 0, z, ry, () => b.solid(-.24, 0, -.24, .24, um ? .5 : .9, .26)) }
  const STUHL = [], stapel = { name: 'stuhl', near: b.mesh(stuhl), far: null, lod: 60, level: 0 }, an = (a, r) => [X + r * sin(a), Z - r * cos(a)]
  const SITZ = [[-M + .02, 4.98, .1], [-.02, 4.95, -.12], [M - .05, 5.0, .15], [M + .28, 4.6, .7]]
  if (late) { sessel(18.9, 9.4, 2.1, true); sessel(...an(-M + .1, 4.4), 2.4) }
  else SITZ.forEach(([a, r, t], i) => night && i === 1 ? sessel(15.1, 9.2, 2.4, true) : sessel(...an(a, r - (night ? .35 : 0)), -a + t + (night ? .9 : 0)))
  if (late) sessel(14.6, 13.9, .8); else sessel(13.55, 13.45, .3)
  b.instances.push({ ...stapel, items: STUHL })

  // --- Rückseite: Messschränke, Regal, Löscher, Pläne ---
  for (let i = 0; i < 9; i++) { const x = 5.1 + i * .86; b.at(x, 0, S1 - .4, PI, () => { b.box(-.42, .1, -.26, .42, 2.15, .26, late ? 'peel' : 'plain', { color: col.tuer, faces: 'sewt', solid: true }); b.box(-.4, 0, -.24, .4, .1, .22, 'plain', { color: col.sockel, faces: 's' }); sign(0, 1.16, .264, .76, 1.86, { art: 'schrank', n: i % 4, s: era === 2 ? 2 : 0 }, { glow: late ? 0 : .1 }); if (late) sign(0, 1.1, .268, .82, 2, { art: 'spur', k: 0, n: i % 3 }) }) }
  b.at(W1 - .32, 0, 13.6, -PI / 2, () => { // Aktenregal
    const h = late ? '#5e4c38' : '#86592f'; b.box(-.9, 0, -.2, .9, 2.1, -.18, 'parquet', { color: h, faces: 's' }); for (const x of [-.9, .87]) b.box(x, 0, -.2, x + .03, 2.1, .18, 'parquet', { color: h }); for (let j = 0; j < 6; j++) b.box(-.88, .06 + j * .4, -.2, .88, .085 + j * .4, .18, 'parquet', { color: h, faces: 'stb' }); b.solid(-.9, 0, -.2, .9, 2.1, .2)
    b.detail(1, () => { for (let j = 0; j < 5; j++) for (let x = -.84; x < .8;) { const d = .04 + H() * .05, c = H(), e = H(); if (!(late && b.rnd() < .72)) b.box(x, .086 + j * .4, -.1 - e * .05, x + d - .004, .086 + j * .4 + .28 + e * .03, .13 - e * .03, 'plain', { color: (late ? ['#6b6450', '#5b4a3a', '#4f5648', '#7a735c'] : ['#8b2f24', '#2f5a48', '#2c4a6b', '#b7b096', '#3a3d3c'])[floor(c * (late ? 4 : 5))], flat: true, faces: 'sewt' }); x += d } })
  })
  b.at(W1 - .1, 1.55, 15.6, -PI / 2, () => sign(0, 0, .035, .84, .62, { art: 'plan', s: era }))
  b.at(23.3, 0, S1 - .13, PI, () => { b.cyl(0, .75, .12, 1.22, .075, 12, 'gloss', { color: late ? '#6d3427' : '#a82a1e', flat: true }); b.sphere(0, 1.22, .12, .075, 'gloss', { color: late ? '#6d3427' : '#a82a1e', half: true, seg: 3, sides: 12 }); b.box(-.03, 1.28, .09, .03, 1.34, .15, 'gloss', { color: '#23282a', flat: true }); b.tube([[.02, 1.3, .14], [.13, 1.22, .15], [.12, .9, .15]], .012, 5, 'gloss', { color: '#23282a' }) })
  if (!late) b.at(25.4, 0, S1 - .14, PI, () => { b.box(-.7, 1.72, 0, .7, 1.8, .03, 'parquet', { color: col.holz, flat: true }); for (let i = 0; i < 6; i++) b.tube([[-.6 + i * .24, 1.76, .03], [-.6 + i * .24, 1.74, .09], [-.6 + i * .24, 1.79, .1]], .007, 4, 'steel'); for (const [i, c] of [[1, '#d3d0c0'], [2, '#d3d0c0'], [4, '#3a4a5a']]) b.frame({ x: -.6 + i * .24, y: .78, z: .1 }, () => b.lathe(0, 0, 0, [[.17, 0], [.15, .5], [.14, .75], [.03, .97]], 9, 'plain', { color: c })) })

  // --- Zeitspuren ---
  if (night) {
    b.lamp(16, 4.45, 9, { w: 8, d: 5, color: '#a9bfe8', power: 1.9, visible: false, halo: 0 })
    b.lamp(9, 4.45, 14.4, { w: 5, d: 2, color: '#a9bfe8', power: .9, visible: false, halo: 0 })
    b.effect('dust', 16, 2.3, 9, 5.5, { k: .8, color: '#ffe0b8' })
    for (const [a, p, c] of [[-1.15, 9, '#ff5030'], [-.42, 11, '#ff4426'], [.3, 9, '#ff8c3c'], [.95, 13, '#ff5030']]) b.at(X + (R - .25) * sin(a), 2.88, Z - (R - .25) * cos(a), -a, () => b.lamp(0, 0, 0, { w: 2.4, d: .3, color: c, power: p, dir: [0, -1, .55], visible: false, halo: 0 }))
    for (let i = 0; i < 26; i++) { const a = b.range(-1.1, 1.1), r = b.range(3.2, 9.7), n = b.pick([0, 1, 0, 2]); if (r > 5.3 && r < 7) continue; blattPapier(X + r * sin(a), .004 + i * .0006, Z - r * cos(a), b.range(0, 6), n, n === 2 ? .2 : .21, n === 2 ? 1.1 : .297) }
    const [fx, fz] = [LICHT[FALL][0], LICHT[FALL][1]]
    for (let i = 0; i < 16; i++) b.block(fx + b.range(-1, 1), 0, fz + b.range(-.9, .9), b.range(.08, .4), .018, b.range(.06, .3), 'plaster', { ry: b.range(0, 3), color: '#c9c5b4', flat: true, rz: b.range(0, .12) })
    b.frame({ x: fx, y: .005, z: fz, rx: -PI / 2 }, () => sign(0, 0, .001, 3, 3, { art: 'spur', k: 4, n: 2 }))
  }
  if (late) {
    // Arbeitslampe auf Stativ
    const x = 17.1, z = 10.7
    b.at(x, 0, z, 0, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; b.tube([[0, .95, 0], [.48 * sin(a), .01, .48 * cos(a)]], .012, 5, 'gloss', { color: '#c8921e' }) } b.tube([[0, .5, 0], [0, 1.85, 0]], .014, 6, 'steel'); b.solid(-.2, 0, -.2, .2, 1.9, .2)
      b.frame({ y: 1.92, ry: .12, rx: -.03 }, () => { b.box(-.16, -.11, -.05, .16, .11, .03, 'gloss', { color: '#33352f', flat: true }); for (let i = -4; i <= 4; i++) b.box(i * .034 - .004, -.09, .03, i * .034 + .004, .09, .06, 'gloss', { color: '#2b2d29', flat: true, faces: 'sewtb' }); for (const f of [-1, 1]) b.box(f * .175 - .006, -.14, -.012, f * .175 + .006, .02, .012, 'gloss', { color: '#c8921e', flat: true }); b.box(-.18, -.15, -.012, .18, -.138, .012, 'gloss', { color: '#c8921e', flat: true }); b.tube([[-.1, .11, 0], [-.1, .17, 0], [.1, .17, 0], [.1, .11, 0]], .009, 5, 'gloss', { color: '#c8921e' }); b.quad([.14, -.09, -.052], [-.14, -.09, -.052], [-.14, .09, -.052], [.14, .09, -.052], 'plain', { color: '#fff0cc', glow: 7, flat: true }); b.lamp(0, 0, -.1, { w: .3, d: .3, color: '#ffe0ae', power: 1500, dir: [0, .02, -1], visible: false, halo: 0 }); b.effect('halo', 0, 0, -.42, .62, { color: '#ffe0ae', k: 1 }) }) })
    b.lamp(16, 4.4, 13.5, { w: 6, d: 5, color: '#b4c6e2', power: 7, visible: false, halo: 0 }); for (const x of [8.5, 23.5]) b.lamp(x, 4.4, 9.5, { w: 4, d: 4, color: '#b4c6e2', power: 6.5, visible: false, halo: 0 })
    b.lamp(8.5, 4.4, 14.4, { w: 5, d: 2, color: '#b4c6e2', power: 4, visible: false, halo: 0 })
    b.tube([[x + .1, .012, z + .2], [18.4, .012, 12.2], [18.9, .012, 14.2], [21.3, .012, 15.6], [21.5, .012, 17.6], [22.3, .012, 19]], .011, 5, 'gloss', { color: '#c8641e' })
    b.effect('dust', 16, 2, 9, 5, { k: .4, color: '#ffe6c0' })
    for (const [x, z, s, n, r] of [[13.4, 10.6, 3.4, 0, .4], [19.2, 13.6, 3, 1, 1.2], [9.6, 12.8, 2.8, 2, 2], [16.6, 4.6, 3, 0, 3], [23.6, 9, 3, 1, .3], [16.3, 10.2, 2, 2, 1]]) b.frame({ x, y: .003 + n * .0012, z, ry: r, rx: -PI / 2 }, () => sign(0, 0, .001, s, s, { art: 'spur', k: 3, n }))
    for (const [x, z, s, n] of [[11, 8, 4, 0], [20, 7.5, 4, 1], [15, 14.5, 5, 2], [24, 13, 4, 0], [7.5, 13.5, 4, 1]]) b.frame({ x, y: .008, z, rx: -PI / 2 }, () => sign(0, 0, .001, s, s, { art: 'spur', k: 4, n }))
    b.detail(1, () => { for (let i = 0; i < 70; i++) { const a = b.range(-1.5, 1.5), r = b.range(.5, 10.6), s = b.range(.03, .22); b.block(X + r * sin(a), 0, Z - r * cos(a), s, b.range(.008, .03), s * b.range(.4, 1.2), b.pick(['plaster', 'plain', 'rust']), { ry: b.range(0, 3), color: b.pick(['#a39b84', '#8a816a', '#5a4632', '#b7ae95']), flat: true, rz: b.range(0, .2) }) } })
    // Kabelbündel aus der Tafel
    for (const a of [-1.05, .62, 1.22]) b.at(X + (R - .05) * sin(a), 0, Z - (R - .05) * cos(a), -a, () => { for (let i = 0; i < 11; i++) { const u = b.range(-.25, .25), v = b.range(-.5, .5); b.tube([[u, b.range(1.2, 1.7), .0], [u + v * .2, 1.1, .16], [u + v * .5, .5, .2], [u + v, .03, b.range(.3, .5)], [u + v * 1.6, .015, b.range(.6, 1.1)]], b.range(.006, .013), 4, 'gloss', { color: b.pick(['#262522', '#6d2c22', '#34506a', '#8d876e', '#7a6428']) }) } })
    // Ein Instrument hängt an seinen Kabeln
    const a = .47; b.at(X + (R - .1) * sin(a), 0, Z - (R - .1) * cos(a), -a, () => {
      b.frame({ x: .1, y: 1.02, z: .14, rz: .22, rx: -.1 }, () => { b.box(-.12, -.11, -.12, .12, .11, 0, 'gloss', { color: '#3a3831', flat: true }); sign(0, 0, .004, .23, .21, { art: 'messer', v: .02, u: 'МПа', c: '#c4bb9d' }) })
      for (let i = 0; i < 4; i++) b.tube([[.02 + i * .03, 1.5, -.05], [.03 + i * .02, 1.44, .1], [.05 + i * .03, 1.25, .1], [.06 + i * .025, 1.12, .06]], .006, 4, 'gloss', { color: ['#6d2c22', '#34506a', '#8d876e', '#7a6428'][i] })
      b.trace('instrument', .1, 1.05, .16, 2.4)
    })
  }
  k.flush()
} }
