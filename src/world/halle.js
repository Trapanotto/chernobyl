// Reaktorhalle von Block 4: 24 m breit, 80 m lang, 35 m hoch. Boden y = 0, Deckelmitte im Ursprung.
import { sin, cos, PI, TAU, random, round } from '../math.js'
import { X, S, N, H, BAYS, W, G, PIT, DOOR, E, shade, onWall, seg, palette, ladder, valve, cabinets, floorRing, annulus, lid, machine, bridge } from './halle-teile.js'
import { ruin, damage } from './halle-ruine.js'

const bays = fn => { for (let i = 0; i < BAYS; i++) for (const side of [-1, 1]) fn(side, S - W * (i + .5), i) }

function floor(b, P, era) {
  const m = era === 2 ? 'concrete' : 'hangar', o = { color: P.floor }
  floorRing(b, PIT, 9, m, P.floor)
  for (const s of [-1, 1]) b.plane(Math.min(s * 9, s * X), -9, Math.max(s * 9, s * X), 9, 0, m, { ...o, uv: [Math.min(s * 9, s * X), -9] })
  b.plane(-X, 9, X, S, 0, m, { ...o, uv: [-X, -S] }); b.plane(-X, N, X, -9, 0, m, { ...o, uv: [-X, 9] })
  const line = (x0, z0, x1, z1, c = '#c4961f') => b.plane(x0, z0, x1, z1, .008, 'plain', { color: shade(c, era ? .55 : 1), cell: 4 })
  for (const s of [-1, 1]) line(s * 8.72 - .07, N + 1, s * 8.72 + .07, S - .4)
  if (era) return
  for (const z of [-9.4, 9.2]) line(-8.6, z - .07, 8.6, z + .07)
  // Schienen der Schwerlastspur zum Tor
  for (const s of [-1.6, 1.6]) { b.box(s - .05, 0, N, s + .05, .03, -9.6, 'steel', { color: '#85857f', faces: 'tew', cell: 5 }); b.plane(s - .16, N, s + .16, -9.6, .004, 'plain', { color: '#34373a', cell: 5 }) }
}

function walls(b, P, era) {
  const big = era === 2 ? 'peel' : 'plaster', col = era === 2 ? 'concrete' : 'plaster', e = W / 2 - .37, q = (y0, y1, mat, color, o) => b.quad([-e, y0, 0], [e, y0, 0], [e, y1, 0], [-e, y1, 0], mat, { uv: [.37, y0], color, ...o }) // nur bis zur Stütze, damit kein Messpunkt im Beton steckt
  bays((side, z, i) => onWall(b, side, z, () => {
    const soot = era === 1 ? .55 + .45 * Math.min(1, Math.abs(z + 1) / 26) : 1, wall = shade(P.wall, soot), door = side > 0 && i === 6, L = -W / 2, R = W / 2
    // Sockel, Anstrich, Putz
    if (door) for (const [a, c] of [[-e, -1.33], [1.33, e]]) { b.quad([a, 0, 0], [c, 0, 0], [c, 2.7, 0], [a, 2.7, 0], big, { uv: [a, 0], color: shade(P.dado, soot) }) } else q(.16, 2.7, big, shade(P.dado, soot))
    b.box(L, 2.7, 0, R, 2.78, .03, 'plain', { color: P.dark, flat: true, faces: 'st' }); if (!door) b.box(L, 0, 0, R, .16, .04, 'plain', { color: P.dark, flat: true, faces: 'st' })
    q(2.78, 8.6, big, wall)
    if (side < 0) { // hohe Fensterreihe
      b.quad([L, 8.6, 0], [R, 8.6, 0], [R, 8.6, -.5], [L, 8.6, -.5], 'concrete', { color: P.post }); b.quad([R, 21, 0], [L, 21, 0], [L, 21, -.5], [R, 21, -.5], 'concrete', { color: P.post })
      b.box(L, 8.5, 0, R, 8.68, .2, 'concrete', { color: P.post, faces: 'stb', cell: 3 })
    } else q(8.6, 21, 'block', wall)
    if (side > 0 || !era) for (const y of side > 0 ? [8.6, 11.7, 14.8, 17.9, 21, 24.5, 28] : [21, 24.5, 28]) b.box(L, y - .025, 0, R, y + .025, .012, 'plain', { color: shade(wall, .45), flat: true, faces: 's' })
    if (!era) q(21, H, 'block', shade(wall, .95))
    else damage(b, side, i, z, P, wall)
    // Stütze am Jochrand
    const pc = shade(P.post, soot)
    b.box(L - .36, 0, 0, L + .36, H, .62, col, { color: pc, faces: 'sew', cell: 2.6 }); b.solid(L - .36, 0, 0, L + .36, 6, .62)
    b.box(L - .42, 0, 0, L + .42, .5, .68, 'plain', { color: P.dark, flat: true, faces: 'sewt' })
    b.box(L - .3, 13.5, .6, L + .3, 14.1, 1.25, 'concrete', { color: pc, flat: true })
    b.quad([L - .3, 12.7, .6], [L + .3, 12.7, .6], [L + .3, 13.5, 1.25], [L - .3, 13.5, 1.25], 'concrete', { color: pc, flat: true })
    // Kabelbühne und Rohrhalter
    for (const x of [-1.55, 1.55]) b.box(x - .04, 5.7, 0, x + .04, 5.78, .95, 'plain', { color: P.steel, flat: true, faces: 'sewtb' }), b.bar([x, 5.1, 0], [x, 5.7, .8], .05, .05, 'plain', { color: P.steel, flat: true })
    if (i % 2 === 0) { // Leuchte unter der Bühne
      const on = era === 0; b.box(-1.1, 4.92, .5, 1.1, 5.08, .86, 'plain', { color: P.steel, flat: true })
      if (on) b.lamp(0, 4.84, .68, { w: 2.1, d: .22, power: 30, color: side < 0 ? '#ffe3b4' : '#e4f0e6', range: 22, halo: .55 })
      else if (era === 2) b.box(-1, 4.86, .58, 1, 4.92, .78, 'plain', { color: '#6f706a', flat: true, faces: 'sewb' })
    }
    // Kleinteile, die man aus der Nähe sieht
    if (!door && !(side > 0 && i < 3)) b.detail(1, () => {
      const k = (i * 3 + (side > 0)) % 4
      if (k === 0) { b.box(-.5, 1.1, 0, .2, 2.1, .22, 'plain', { color: P.cab, flat: true }); b.sign(-.15, 1.75, .225, .34, .3, { art: 'h_strahlung' }); b.tube([[-.15, 2.1, .1], [-.15, 5.6, .1]], .03, 5, 'plain', { color: P.dark }) }
      if (k === 1) { b.tube([[-1.4, .1, .22], [-1.4, 1.5, .22], [-.7, 1.7, .22], [.8, 1.7, .22], [.8, 5, .22]], .07, 7, 'gloss', { color: era ? P.pipe : '#3e7487' }); valve(b, -.2, 1.7, .5, .2) }
      if (k === 2) { b.box(-.35, .7, 0, .45, 1.7, .26, 'gloss', { color: era === 2 ? '#7c4436' : '#a8321f', flat: true }); b.sign(.05, 1.2, .265, .5, .5, { text: 'ПК', fg: '#f2eddc', bg: null }) }
      if (k === 3) for (const x of [-.9, -.3, .3]) { b.box(x - .16, 1.3, 0, x + .16, 1.75, .14, 'plain', { color: P.cab, flat: true }); b.tube([[x, 1.75, .07], [x, 5.7, .07]], .02, 4, 'plain', { color: P.dark }) }
    })
  }))
  // Leerrohre, Schrauben und Klemmen: nur auf starken Geräten
  const fine = m => {
    for (const s of [-1, 1]) for (const y of [1.2, 3.4, 5.4, 9.4]) for (const u of [-.24, .24]) m.box(-W / 2 + u - .025, y + s * .12 - .025, .62, -W / 2 + u + .025, y + s * .12 + .025, .645, 'steel', { flat: true, faces: 'sewtb', color: P.pipe })
    for (let k = 0; k < 3; k++) m.tube([[-2.4 + k * .09, 2.8, .04], [-2.4 + k * .09, 5.4, .04], [-2.4 + k * .09, 5.62, .2], [-2.4 + k * .09, 7.1, .3]], .022, 6, 'plain', { color: k ? P.dark : P.pipe })
    for (let y = 3.2; y < 5.4; y += .7) m.box(-2.46, y, 0, -2.16, y + .04, .075, 'steel', { flat: true, faces: 'sewt' })
  }
  const all = []; bays((side, z) => all.push([side * X, 0, z, -side * E])); b.detail(3, () => b.instance('leerrohr', fine, all))
  // Durchlaufende Trassen entlang beider Längswände
  const cut = era ? [[S, -2], [-22, N]] : [[S, N]], n = l => Math.max(1, round(Math.abs(l[0] - l[1]) / 5))
  for (const side of [-1, 1]) for (const l of cut) {
    const run = (d, y, r, c, m = 'plain', k = 6) => b.tube(seg([side * (X - d), y, l[0]], [side * (X - d), y, l[1]], n(l)), r, k, m, { color: c, cap: !!era })
    run(.4, 6.02, .17, P.pipe, 'steel', 8); run(.75, 5.92, .08, era ? P.steel : '#a4402c'); run(.3, 6.5, .11, era ? P.pipe : '#3e7487')
    b.box(side * (X - .15), 7.1, l[0], side * (X - .8), 7.16, l[1], 'plain', { color: P.steel, cell: 5 }); for (const d of [.15, .8]) b.box(side * (X - d) - .02, 7.1, l[0], side * (X - d) + .02, 7.24, l[1], 'plain', { color: P.steel, cell: 5 })
    for (let i = 0; i < 4; i++) run(.28 + i * .13, 7.21 + (i & 1) * .03, .045, i === 2 ? '#5b3b2a' : P.dark, 'plain', 4)
    b.box(side * (X - .7), 14.1, l[0], side * (X - 1.2), 14.9, l[1], 'plain', { color: P.steel, cell: 3 }); b.box(side * (X - .5), 14.9, l[0], side * (X - 1.4), 15, l[1], 'plain', { color: shade(P.steel, 1.2), cell: 3 })
    b.box(side * (X - .9), 15, l[0], side * (X - 1), 15.1, l[1], 'steel', { cell: 6, faces: 'ewt' })
    b.box(side * X, 23, l[0], side * (X - 1), 24, l[1], 'plain', { color: P.steel, cell: 3 })
  }
  for (const side of [-1, 1]) if (side > 0 || era) { b.box(X - .1, 17.9, era ? -24 : S, X - 1.1, 19.4, N, 'steel', { color: P.pipe, cell: 3 }); break } // Lüftungskanal Ost
  // Stirnwände
  for (const [z, ry] of [[S, PI], [N, 0]]) b.at(0, 0, z, ry, () => {
    const soot = era === 1 && ry ? .75 : 1, w = shade(P.wall, soot), t = (y0, y1, m, c) => b.quad([-X, y0, 0], [X, y0, 0], [X, y1, 0], [-X, y1, 0], m, { uv: [0, y0], color: c })
    t(0, 2.7, big, shade(P.dado, soot)); if (ry) { t(2.7, G - .55, big, w); t(G + .01, 21, big, w) } else t(2.7, 21, big, w); t(21, H, 'block', shade(w, .95)); b.box(-X, 2.68, 0, X, 2.78, .03, 'plain', { color: P.dark, flat: true })
    for (const x of [-7.2, 7.2]) b.box(x - .4, ry ? G : 0, 0, x + .4, H, .5, col, { color: shade(P.post, soot), faces: 'sew', cell: 2.6 })
    for (const y of [13.6, 23, 31]) b.box(-X, y, 0, X, y + .5, .35, 'plain', { color: P.steel, cell: 4, faces: 'stb' })
  })
}

function doorLeaf(b, P, era, text, open) { // Tür in der Wand, Front nach +z
  b.box(-1.25, 0, -.02, 1.25, 2.7, .02, 'plain', { color: '#1c1f20', flat: true, faces: 's' })
  for (const x of [-1.2, 1.2]) b.box(x - .12, 0, 0, x + .12, 2.78, .2, 'plain', { color: P.steel, cell: 2 }); b.box(-1.32, 2.6, 0, 1.32, 2.82, .2, 'plain', { color: P.steel, flat: true })
  for (const s of [-1, 1]) b.at(s * 1.08, .02, .05, s > 0 && open ? -open : 0, () => {
    const w = -s * 1.06, c = era === 2 ? '#7d7f74' : '#8da093'
    b.box(0, 0, 0, w, 2.56, .07, 'sheet', { color: c, cell: 1.3 }); b.box(w * .22, 1.35, .07, w * .78, 2.15, .085, 'pane', { flat: true }); b.box(w * .1, .15, .07, w * .9, .5, .09, 'plain', { color: shade(c, .7), flat: true })
    b.tube([[w * .88, .9, .07], [w * .88, .9, .15], [w * .88, 1.25, .15], [w * .88, 1.25, .07]], .018, 5, 'steel')
  })
  b.lamp(0, 2.5, 2.6, { w: 1.8, d: 1, dir: [0, -.25, -1], power: [3, 2.4, 6][era], color: ['#ffe6bc', '#cfdcff', '#e9edf0'][era], visible: false, halo: 0, range: 7 })
  b.box(-.75, 2.95, 0, .75, 3.4, .16, 'plain', { color: P.dark, flat: true }); b.sign(0, 3.175, .165, 1.4, .38, { text, fg: era === 2 ? '#a9a48f' : '#f6f2df', bg: era === 2 ? '#4d5b4c' : '#1f6b45' }, { glow: era === 2 ? 0 : era ? .5 : .3 })
}

function gallery(b, P, era) {
  const fx = era ? -7.4 : -X, z0 = 12.6, zs = z0 - 36 * .3
  b.box(fx, G - .06, z0, X, G, S, 'tread', { color: P.tread, cell: 1.6, faces: 'tewsn' }); b.ceiling(fx, z0, X, S, G - .1, 'tread', { color: P.deck })
  for (const z of [z0 + .1, 14.8, S - .15]) b.box(fx, G - .5, z - .11, X, G - .06, z + .11, 'plain', { color: P.deck, cell: 3 })
  for (let x = -10.5; x < X; x += 3) if (x > fx) b.box(x - .07, G - .34, z0, x + .07, G - .06, S, 'plain', { color: P.deck, cell: 5, faces: 'ewb' })
  b.box(fx, G, z0, 8.9, G + .14, z0 + .03, 'plain', { color: P.rail, flat: true, faces: 'ns' })
  b.floor(fx, z0, X, S, G)
  b.rail([[fx, z0 + .06], [8.88, z0 + .06]], G, 'gloss', { color: P.rail, r: .026 }); b.rail([[11.36, z0 + .06], [X, z0 + .06]], G, 'gloss', { color: P.rail, r: .026 })
  for (const x of era ? [-6, 0, 6] : [-11, -6, 0, 6]) { b.box(x - .16, 0, z0 + .1, x + .16, G - .5, z0 + .42, 'plain', { color: P.deck, solid: !era }); for (const s of [-1, 1]) b.bar([x, G - 1.7, z0 + .26], [x + s * 1.2, G - .5, z0 + .26], .12, .12, 'plain', { color: P.deck, flat: true }) }
  // Treppe an der Ostwand
  b.stairs(10.12, 0, zs, PI, 2.3, 36, G / 36, .3, 'tread', { open: true, color: P.tread })
  b.detail(1, () => { for (let i = 0; i < 36; i++) b.box(8.98, G / 36 * (i + 1) + .001, zs + i * .3, 11.26, G / 36 * (i + 1) + .006, zs + i * .3 + .045, 'plain', { color: P.rail, flat: true, faces: 'nt' }) })
  for (const x of [8.92, 11.32]) { b.bar([x, -.15, zs - .1], [x, G - .2, z0], .07, .36, 'plain', { color: P.deck, cell: 2 }); b.rail([[x, zs, 0], [x, z0 + .06, G]], 0, 'gloss', { color: P.rail, r: .026 }) }
  for (let i = 1; i < 9; i++) b.solid(8.9, 0, zs + i * 1.2, X, G / 9 * i - .15, zs + i * 1.2 + 1.2)
  // Südwand auf Galeriehöhe: Tür zum Gang der Leitwarte
  b.at(-3, G, S, PI, () => doorLeaf(b, P, era, 'БЩУ-4', era === 1 ? .5 : 0))
  b.at(0, 0, S, PI, () => {
    b.sign(-3.4, 9.3, .03, 2.7, 2.7, { art: 'h_block4', alt: era === 2 ? 1 : 0 }); b.sign(0, 8.5, .05, .9, .9, { art: 'h_uhr', tot: era ? 1 : 0 })
    b.sign(-6.2, 8.2, .06, 1.7, 2, { art: 'h_kanalplan', alt: era === 2 ? 1 : 0 })
    if (!era) b.lamp(2.2, 10.3, .5, { w: 2, d: .25, power: 34, color: '#ffe6bc', range: 18 }), b.lamp(-5.2, 10.3, .5, { w: 2, d: .25, power: 34, color: '#ffe6bc', range: 18 })
  })
  b.at(5.6, G, 16.62, PI, () => cabinets(b, 0, 0, 0, 3, P, era))
  if (!era) for (const x of [-7, 2]) b.lamp(x, G - .62, 14, { w: 2, d: .25, power: 95, range: 18, halo: .5 })
  if (!era) for (const x of [-6.5, 6.5]) b.lamp(x, 12.6, 15.6, { w: 1.2, d: 1.2, power: 70, color: '#fff0d6', range: 24, halo: .8 })
  b.exit('warte', 'von-halle', -3, G + 1.4, S - .1, 1.8)
}

// Aufhellung der Ostwand: Rückstrahlung vom Boden, die das grobe Eckpunktlicht in den Nischen sonst verliert
function fill(b, era) {
  for (const z of [9.5, 4, -2, -8, -14, -20, -26]) b.lamp(era ? 8.2 : 6.9, z > 3 ? 6 : 3.3, z, { w: 1, d: 1, dir: [1, -.12, 0], power: [42, 36, 26][era], color: era === 1 ? (z > -9 ? '#ffd2ae' : '#c4d0ee') : ['#ffeccb', '', '#dde6ec'][era], visible: false, halo: 0, range: 15 })
  if (era === 2) for (const z of [8, -3, -14]) b.lamp(-6.4, 9, z, { w: 1, d: 1, dir: [-1, -.1, 0], power: 46, color: '#cfdbe6', visible: false, halo: 0, range: 16 })
  if (era) for (const [x, y, z] of [[10.1, 10, 7.5], [5.5, 11.2, 14.6], [-3, 11.2, 14.6]]) b.lamp(x, y, z, { w: 1, d: 1, power: era === 1 ? 20 : 48, color: era === 1 ? '#ffc8a4' : '#dde6ec', visible: false, halo: 0, range: 13 })
}

export const halle = {
  grid: { chunk: 24, cell: 2 },
  build(b, era) {
    const P = palette(era)
    b.bounds = [-X, N, X, S]
    b.spawn('start', ...[[10.1, 13.1, .52, -.2], [10.1, 13.1, .54, -.2], [10.1, 13.1, .52, -.2]][era], G)
    b.spawn('von-warte', -3, 15.6, -.12, -.2, G); b.spawn('von-kraftwerk', 10.2, DOOR, 2.42, .08)
    b.env({ box: [-X, 0, N, X, H, S], edges: true, probe: [1, 9, 4], shadow: [-X - .6, N - .2, X + .2, S + .2, H + 1.5, era ? -7 : -.2] })
    // Dunkle Hülle außen, damit an den Wänden kein Himmelslicht durchsickert
    const hull = (x0, z0, x1, z1, y0, y1) => b.quad([x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], 'plain', { color: '#26282a', flat: true }), top = era ? 21 : H + 2
    hull(X + .5, S + .5, X + .5, N - .5, 0, top); hull(-X - .5, S + .5, X + .5, S + .5, 0, top); hull(X + .5, N - .5, -X - .5, N - .5, 0, top); if (!era) hull(-X - .5, N - .5, -X - .5, S + .5, 20.9, top)
    hull(-X - .32, N - .5, -X - .32, S + .5, 0, 8.55); for (let i = 0; i <= BAYS; i++) hull(-X - .4, S - W * i - .34, -X - .4, S - W * i + .34, 8.5, 21.1) // werfen Schatten, sonst sickert Sonne am dünnen Wandblatt vorbei
    floor(b, P, era); walls(b, P, era); gallery(b, P, era)
    onWall(b, 1, DOOR, () => doorLeaf(b, P, era, 'ВЫХОД', era === 1 ? .3 : 0)); b.exit('kraftwerk', 'von-halle', X - .1, 1.4, DOOR, 1.8)
    window(b, P, era); fill(b, era)
    if (era) ruin(b, era, P); else intact(b, P)
  }
}

function window(b, P, era) {
  const frame = (keep, bend) => m => {
    const R = random(5), o = { color: era ? P.dark : '#4a4f4c', flat: true, faces: 'nsew' }
    for (let i = 0; i <= 6; i++) if (R() < keep) { const x = -W / 2 + i * W / 6; m.bar([x, -6.2, 0], [x + (R() - .5) * bend, 6.2, (R() - .3) * bend], i % 3 ? .06 : .12, .1, 'plain', o) }
    for (let j = 0; j <= 7; j++) if (R() < keep) { const y = -6.2 + j * 12.4 / 7; m.bar([-W / 2, y, 0], [W / 2, y + (R() - .5) * bend, (R() - .3) * bend], .07, j % 7 ? .06 : .14, 'plain', o) }
  }
  const L = Array.from({ length: BAYS }, (_, i) => [-X - .25, 14.8, S - W * (i + .5), E])
  if (!era) b.instance('fenster', frame(2, 0), L)
  else { b.instance('fensterrest', frame(.72, 1.3), L.filter((_, i) => i % 2 === 0 && i > 0)); b.instance('fensterrest2', frame(.4, 2), L.filter((_, i) => i % 2)) }
  if (!era) for (const [x, y, z] of L) b.sign(x - .1, y, z, W, 12.4, { art: 'h_milch', px: 14 }, { ry: E, glow: .5 })
}

function intact(b, P) {
  lid(b)
  // Dach mit Bindern
  b.ceiling(-X - .4, N - .4, X + .4, S + .4, H, 'block', { color: P.roof, cell: 3.5 })
  b.ceiling(-X - 1, N - 1, X + 1, S + 1, H + .4, 'plain', { color: P.roof, flat: true }) // hält Sonne am Dachrand ab
  b.instance('binder', m => { m.truss([-X, 0, 0], [X, 0, 0], 4.8, 8, 'plain', { t: .22, color: P.steel, flat: true }); for (const x of [-6, 0, 6]) m.box(x - .06, 0, -.06, x + .06, 4.8, .06, 'plain', { color: P.steel, flat: true, faces: 'nsew' }) }, Array.from({ length: BAYS + 1 }, (_, i) => [0, 30, S - W * i + (i ? i === BAYS ? .3 : 0 : -.3)]))
  for (const x of [-7.5, 0, 7.5]) b.box(x - .12, 30.1, N, x + .12, 30.4, S, 'plain', { color: P.steel, cell: 5, faces: 'ewb' })
  for (let i = 0; i < 6; i++) for (const x of [-7.5, 0, 7.5]) { const z = 11 - i * 13; b.lamp(x, 29.4, z, { w: 1.3, d: 1.3, power: 115, color: i & 1 ? '#fff0d4' : '#eaf2ee', range: 48, halo: 1.1 }); b.box(x - .5, 29.46, z - .5, x + .5, 30.1, z + .5, 'plain', { color: P.dark, flat: true }) }
  // Lademaschine auf ihrer Brücke, dahinter der Hallenkran
  b.at(-4.6, 0, -10.6, 0, () => { machine(b, P, true); b.solid(-2.1, 0, -2.1, 2.1, 3, 2.1) })
  b.at(0, 0, -10.6, 0, () => bridge(b, P, 15.42, 10.6, 3.1, 1.35, 'РАЗГРУЗОЧНО-ЗАГРУЗОЧНАЯ МАШИНА'))
  b.at(0, 0, -31, 0, () => {
    bridge(b, { ...P, mach: '#b8661a' }, 24.5, 10.6, 1.7, 1.7, 'г/п 50/10 т')
    b.box(-8, 26.2, -2.1, -4, 27.3, 2.1, 'sheet', { color: P.cab, cell: 2 }); for (let i = 0; i < 4; i++) b.tube([[-6.3 + i * .2, 26, 0], [-6.3 + i * .2, 14, 0]], .035, 4, 'plain', { color: P.dark })
    b.box(-6.7, 12.7, -.35, -5.3, 14, .35, 'gloss', { color: '#c9971c', cell: 2 }); b.tube([[-6, 12.7, 0], [-6, 12.2, 0], [-5.65, 11.9, 0], [-5.7, 11.45, 0], [-6.1, 11.35, 0], [-6.35, 11.6, 0]], .1, 7, 'steel')
  })
  // Westwand: Behälter und Steigleitungen
  for (let i = 0; i < 4; i++) {
    const z = 10 - i * 1.55, x = -X + .95; b.cyl(x, .1, z, 13.4, .5, 14, 'steel', { color: '#8d9796', solid: true, cell: 2 })
    for (const y of [.1, 2.5, 5, 7.5, 10]) b.cyl(x, y, z, y + .16, .57, 14, 'plain', { color: P.steel, flat: true }); b.cyl(x, 3.4, z, 3.8, .53, 14, 'gloss', { color: ['#a53423', '#c9971c'][i & 1], cap: false, flat: true })
    b.at(x, 0, z, E, () => { valve(b, 0, 1.35, .8, .27); b.sign(0, 2.05, .52, .42, .28, { text: 'ВД-' + (i + 1), fg: '#1d1d1a', bg: '#d8d2bd' }) })
  }
  cabinets(b, -X + .42, -2.4, E, 6, P); cabinets(b, -X + .42, -31, E, 5, P)
  // Warte der Lademaschine an der Ostwand
  onWall(b, 1, -11, () => {
    b.box(-4.2, 8.2, 0, 4.2, 11.6, 1.7, 'sheet', { color: '#37584f', cell: 2 }); b.box(-4.4, 11.6, 0, 4.4, 11.8, 1.95, 'plain', { color: P.dark, cell: 3 }); b.box(-4.4, 8, 0, 4.4, 8.2, 1.95, 'plain', { color: P.dark, cell: 3 })
    b.sign(0, 10.25, 1.715, 7.8, 1.6, { art: 'h_kabine', n: 8 }, { glow: .42 }); b.sign(0, 8.85, 1.715, 4.6, .6, { text: 'УПРАВЛЕНИЕ РЗМ', fg: '#e8e2cc', bg: null })
    b.box(-3.9, 9.4, 1.7, 3.9, 9.46, 1.85, 'plain', { color: P.rail, flat: true }); for (const x of [-3.5, 0, 3.5]) b.bar([x, 6.6, 0], [x, 8, 1.6], .16, .16, 'plain', { color: P.dark, flat: true })
    b.lamp(0, 7.94, 1.1, { w: 5, d: .25, power: 22, color: '#ffdca4', range: 18, halo: .3 })
  })
  // Lager für frische Kassetten: Gestelle an beiden Längswänden
  const rod = m => { m.cyl(0, -5.4, 0, 1.2, .1, 8, 'steel', { color: '#a5aaa8', flat: true }); for (const y of [-5, -2, 1]) m.cyl(0, y, 0, y + .25, .14, 8, 'plain', { color: '#5c6a6e', flat: true }) }
  b.instance('kassette', rod, [-1, 1].flatMap(s => Array.from({ length: 24 }, (_, i) => [s * 10.6, 6.6, -39 - i * .62, 0, 1, i % 6 ? '#ffffff' : '#d89a4a'])))
  for (const s of [-1, 1]) { b.box(s * 10.1, 7.8, -54, s * 11.9, 8.1, -38.4, 'plain', { color: P.steel, cell: 3 }); b.box(s * 10.2, .6, -54, s * 11, .9, -38.4, 'plain', { color: P.steel, cell: 3 }); for (const z of [-54, -46.2, -38.4]) b.box(s * 10.2, 0, z - .12, s * 10.45, 8, z + .12, 'plain', { color: P.steel }); b.solid(s * 10, 0, -54.2, s * X, 8, -38.2) }
  // Abdeckungen der Becken
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
    const z = -26 - j * 7.4; b.box(s * 2.4, 0, z - 3.3, s * 7.8, .16, z + 3.3, 'tread', { color: '#6b6d68', cell: 2.4, faces: 'nsewt' })
    for (let k = 0; k < 6; k++) b.box(s * (2.5 + k * .88), .16, z - 3.2, s * (3.33 + k * .88), .2, z + 3.2, 'sheet', { color: shade('#7d827f', .85 + b.rnd() * .3), cell: 3.4, faces: 'nsewt' })
    b.rail([[s * 2.45, z - 3.2], [s * 7.75, z - 3.2]], .2, 'gloss', { color: P.rail })
  }
  // Transportbehälter
  b.at(4.9, .2, -41, 0, () => { b.cyl(0, .1, 0, 4.6, .95, 20, 'gloss', { color: P.mach, solid: true, cell: 1.5 }); for (let y = .5; y < 4.4; y += .5) b.cyl(0, y, 0, y + .1, 1.06, 20, 'plain', { color: shade(P.mach, .7), flat: true }); b.cyl(0, 4.6, 0, 4.9, 1.05, 20, 'plain', { color: P.dark, flat: true }); b.sign(0, 2.6, 1.08, .9, .9, { art: 'h_strahlung' }) })
  // Nordwand: Tor, Kennzeichen
  b.at(0, 0, N, 0, () => {
    b.box(-3.6, 0, 0, 3.6, 7.2, .25, 'sheet', { color: '#5f7d78', cell: 2 }); for (let i = -3; i <= 3; i++) b.box(i * 1.05 - .06, .3, .25, i * 1.05 + .06, 7, .36, 'plain', { color: '#41585a', flat: true, faces: 'sew' })
    for (const s of [-1, 1]) { b.box(s * 3.6, 0, 0, s * 4, 7.5, .5, 'plain', { color: P.steel, cell: 3 }); b.sign(s * 3.8, 1.9, .51, .36, 3.6, { art: 'h_streifen' }) } b.box(-4, 7.2, 0, 4, 7.7, .5, 'plain', { color: P.steel, cell: 3 }); b.sign(0, 7.45, .51, 7.2, .4, { art: 'h_streifen' })
    b.sign(0, 10.7, .03, 4.2, 4.2, { art: 'h_block4' })
    b.sign(0, 15.6, .05, 15, 1.5, { text: 'ЦЕНТРАЛЬНЫЙ ЗАЛ', fg: '#34504a', bg: null }); for (const x of [-6.5, 6.5]) b.lamp(x, 8.4, 1, { w: 3, d: .4, power: 40, range: 30 })
  })
  cabinets(b, -8.6, N + .4, 0, 4, P); cabinets(b, 8.6, N + .4, 0, 4, P)
  // Spur: herausgehobener Block neben seinem Kanal
  b.at(9.55, 0, -4.4, .35, () => {
    b.box(-.5, .1, -.38, .5, .16, .38, 'tread', { color: '#56615f', flat: true }); for (const x of [-.4, .4]) for (const z of [-.3, .3]) b.frame({ x, y: .07, z, rz: E }, () => b.cyl(0, -.03, 0, .03, .07, 10, 'plain', { color: '#222', flat: true }))
    b.tube([[-.5, .14, -.3], [-.72, .85, -.3], [-.72, .85, .3], [-.5, .14, .3]], .02, 6, 'gloss', { color: P.rail })
    b.box(-.125, .16, -.125, .125, .5, .125, 'concrete', { color: '#8d897e', flat: true }); b.box(-.13, .5, -.13, .13, .56, .13, 'steel', { color: '#8b3428', flat: true }); b.box(-.05, .561, -.014, .05, .562, .014, 'plain', { color: '#222', flat: true })
    b.tube([[-.05, .56, 0], [-.05, .66, 0], [.05, .66, 0], [.05, .56, 0]], .012, 5, 'steel'); b.solid(-.55, 0, -.4, .55, .7, .4)
  })
  b.trace('kanaldeckel', 9.55, .5, -4.4, 3)
  b.plane(5.88, -2.37, 6.12, -2.13, -.02, 'plain', { color: '#181818', flat: true })
  // Werkbank unter der Galerie
  b.box(-6, .82, 16, -2.5, .9, 16.8, 'parquet', { color: '#8a6a45', cell: 1.5 }); b.solid(-6, 0, 16, -2.5, .9, 16.8); for (const x of [-5.9, -2.65]) b.box(x, 0, 16.05, x + .1, .82, 16.75, 'plain', { color: P.deck, flat: true })
  cabinets(b, 2.6, 16.66, PI, 5, P)
  b.env({ sun: { az: 4.28, el: .66, power: 5.4, color: [1, .77, .48] }, fog: { color: [.4, .33, .24], density: .0035, height: 80, sun: .3 }, exposure: .8, volume: .0085, mirror: 0, wet: .3 })
  const d = [.717, -.613, -.331] // Gegenrichtung der Sonne
  for (let i = 0; i < 9; i++) { const z = S - W * (i + .5); for (const k of [-1.5, 1.5]) b.shaft([-11.7, 20.6, z + k + 1.4], [-11.7, 9, z + k + 1.4], d, 26, { k: .1, color: '#ffc985' }) }
  b.effect('dust', 1, 7, 8, 9, { color: '#ffdca6', k: .5 }); b.effect('dust', 0, 6, -12, 12, { color: '#ffdca6', k: .4 })
}
