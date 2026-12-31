// Kleinteile des Parks: Kassen, Bänke, Laternen, Fahrzeuge, Haltestelle.
import { sin, cos, PI, TAU, abs } from '../math.js'
import { lack, oval } from './prypjat-park.js'

// Prisma entlang z über einem Querschnitt [[x,y],...] gegen den Uhrzeiger (von vorn gesehen)
export function strang(b, q, z0, z1, mat, o = {}) {
  q.forEach((a, i) => { const c = q[(i + 1) % q.length]; b.quad([a[0], a[1], z1], [a[0], a[1], z0], [c[0], c[1], z0], [c[0], c[1], z1], mat, o) })
  for (const [z, s] of [[z1, 1], [z0, -1]]) { const P = q.map(p => b.point(p[0], p[1], z)), I = []; for (let i = 1; i < q.length - 1; i++) s > 0 ? I.push(0, i, i + 1) : I.push(0, i + 1, i); b.emit(P, [b.dir(0, 0, s)], q, I, mat, o) }
}
const rad = (b, x, y, z, r, w, felge = '#8d8a82') => b.frame({ x, y, z, rz: -PI / 2 }, () => { b.lathe(0, 0, 0, [[r * .6, -w / 2], [r * .95, -w / 2], [r, -w * .3], [r, w * .3], [r * .95, w / 2], [r * .6, w / 2]], 16, 'plain', { color: '#1d1e1f' }); for (const s of [-1, 1]) b.disc(0, s * w * .42, 0, r * .62, 12, 'plain', { color: felge, down: s < 0 }) })

export function kasse(b, era) {
  const [m, blau] = lack(era, '#2f7a80', '#4b6a66'), w = 1.1, d = .9, h = 2.45
  b.box(-w - .08, 0, -d - .08, w + .08, .12, d + .08, 'concrete', { color: '#7f7a70', flat: true })
  const loch = { u0: .45, u1: 1.75, v0: .95, v1: 1.85, ...(era < 2 ? { pane: 'glass' } : {}) }
  b.finer(.9, () => {
    b.wall(-w, d, w, d, .12, h, .06, m, { ...blau, holes: [loch], back: 'plain', backColor: '#b9ae93' }); b.wall(w, d, w, -d, .12, h, .06, m, { ...blau, back: 'plain', backColor: '#b9ae93' }); b.wall(w, -d, -w, -d, .12, h, .06, m, { ...blau, back: 'plain', backColor: '#b9ae93', holes: era === 2 ? [{ u0: .6, u1: 1.5, v0: .02, v1: 2 }] : [] }); b.wall(-w, -d, -w, d, .12, h, .06, m, { ...blau, back: 'plain', backColor: '#b9ae93' })
    b.box(-w - .28, h, -d - .28, w + .28, h + .16, d + .34, 'plain', { color: era === 2 ? '#8a7b66' : '#cfc7b0' }); b.plane(-w, -d, w, d, .13, 'plain', { color: '#5c5248' })
  })
  b.box(-.75, 1, d + .02, .75, 1.05, d + .3, 'plain', { color: era === 2 ? '#7a6a56' : '#d2c9b2', flat: true })
  b.sign(0, 2.18, d + .04, 1.3, .34, { text: 'КАССА', fg: era === 2 ? '#b9b39f' : '#f3ead2', weight: 800, pad: .04 })
  for (let i = -5; i <= 5; i++) if (i) for (const s of [-1, 1]) b.detail(2, () => b.box(s * (w + .03) - .012, .14, i * .16 - .012, s * (w + .03) + .012, h, i * .16 + .012, m, { ...blau, flat: true }))
  if (era < 2) { b.box(-.8, .9, .2, .8, .95, .8, 'plain', { color: '#8c6a48', flat: true }); b.detail(2, () => b.box(-.3, .95, .4, 0, 1.15, .7, 'plain', { color: '#5a6a60', flat: true })) }
  if (era === 1) b.lamp(0, 2.35, 0, { w: .5, d: .3, power: 5, color: '#ffcf8a', halo: 0 })
  b.solid(-w - .05, 0, -d - .05, w + .05, h, d + .05)
}

export const bank = era => b => {
  for (const s of [-.72, .72]) { b.box(s - .05, 0, -.22, s + .05, .42, .22, 'concrete', { color: '#8c877c', flat: true }); b.bar([s, .4, -.2], [s, .86, -.32], .07, .06, 'concrete', { color: '#8c877c', flat: true }) }
  const c = era === 2 ? '#6a6150' : '#3f7d5a'
  for (let i = 0; i < 4; i++) if (era < 2 || i !== 2) b.box(-.95, .42, -.2 + i * .115, .95, .455, -.11 + i * .115, 'plain', { color: c, flat: true, faces: 'nsewtb' })
  for (let i = 0; i < 2; i++) b.box(-.95, .56 + i * .16, -.29 - i * .035, .95, .67 + i * .16, -.26 - i * .035, 'plain', { color: c, flat: true })
  b.solid(-.95, 0, -.33, .95, .5, .24)
}
export const urne = era => b => { b.lathe(0, 0, 0, [[.13, 0], [.15, .08], [.09, .16], [.2, .55], [.22, .6], [.17, .58], [.12, .3]], 10, 'plain', { color: era === 2 ? '#7b7566' : '#c9c4b4' }); b.solid(-.18, 0, -.18, .18, .6, .18) }
export const laterne = (era, an = true) => b => {
  const [m, c] = lack(era, '#4e5d58', '#5c5145')
  b.lathe(0, 0, 0, [[.2, 0], [.2, .1], [.11, .22], [.09, .9], [.055, 1], [.045, 4.1], [.09, 4.16], [.12, 4.24]], 8, m, c)
  if (an) b.frame({ y: 4.46 }, () => b.sphere(0, 0, 0, .27, 'plain', { color: era === 1 ? '#ffdca6' : era === 2 ? '#a9a797' : '#dcd8cc', glow: era === 1 ? 5 : 0, seg: 6, sides: 12 }))
  b.solid(-.12, 0, -.12, .12, 4, .12)
}
export const mast = era => b => { // Peitschenmast an den Straßen
  b.tube([[0, 0, 0], [0, 7.6, 0], [.35, 8.3, 0], [1.5, 8.6, 0]], .075, 6, 'plain', { color: era === 2 ? '#7d7262' : '#8e8f8a' }); b.box(1.3, 8.52, -.14, 2.1, 8.66, .14, 'plain', { color: era === 1 ? '#ffd79a' : '#a7a69c', glow: era === 1 ? 5 : 0, flat: true })
}
export const fahne = rot => b => {
  b.tube([[0, 0, 0], [0, 6.6, 0]], [.05, .03], 6, 'plain', { color: '#c9c6bb' }); b.sphere(0, 6.64, 0, .07, 'plain', { color: '#c79a2e', seg: 3 })
  const n = 8, X = i => i / n * 1.9, Z = i => sin(i * .95) * .16 * (i / n), Y = i => -.22 * (i / n) ** 1.5
  const P = [], N = [], T = [], I = []
  for (let i = 0; i <= n; i++) { const m = b.dir(-(Z(i + .5) - Z(i - .5)) / .24, 0, 1); for (const y of [5.35, 6.5]) { P.push(b.point(X(i) + .03, y + Y(i), Z(i))); N.push(m); T.push([X(i), y]) } if (i < n) { const e = i * 2; I.push(e, e + 2, e + 3, e, e + 3, e + 1) } }
  b.emit(P, N, T, I, 'plain', { color: rot }); b.emit(P, N.map(m => m.map(v => -v)), T, I.slice().reverse(), 'plain', { color: rot })
  b.solid(-.08, 0, -.08, .08, 4, .08)
}
export const kuebel = era => b => { // Blumenschale
  b.lathe(0, 0, 0, [[.45, 0], [.5, .06], [.78, .42], [.85, .46], [.76, .46], [.7, .36], [0, .36]], 14, 'concrete', { color: '#a09a8c' }); b.solid(-.7, 0, -.7, .7, .5, .7)
}
export const automat = b => { // Getränkeautomat für Sprudelwasser
  b.box(-.42, .08, -.34, .42, 1.78, .34, 'plain', { color: '#ffffff', cell: .9 }); b.box(-.36, 0, -.28, .36, .08, .28, 'plain', { color: '#3a3a3a', flat: true })
  b.box(-.34, 1.32, .34, .34, 1.68, .36, 'plain', { color: '#d9d4c4', flat: true }); b.box(-.3, .72, .34, .06, 1.2, .355, 'steel', { flat: true }); b.box(-.26, .76, .2, .02, 1.02, .362, 'plain', { color: '#252829', flat: true }); b.box(.16, .8, .34, .3, 1.2, .37, 'steel', { flat: true }); b.solid(-.42, 0, -.34, .42, 1.8, .34)
}

export function bus(b, era) { // 1986 Linienbus, 2019 Kleinbus. Fahrtrichtung −z, Fensterband ist offen gebaut und verglast
  const alt = era < 2, L = alt ? 4.6 : 2.7, W = alt ? 1.25 : 1, H = alt ? 2.95 : 2.55, u = .42, g = alt ? 1.42 : 1.3, o = alt ? 2.35 : 2.08, F = { flat: true }
  const oben = alt ? '#cfc8b2' : '#b9bdbb', unten = alt ? '#b8842a' : '#b9bdbb', nase = .2, eng = .93
  const kasten = (q, c, cb) => { // Rumpfteil mit angeschrägtem Bug und Heck
    strang(b, q, -L, L, 'gloss', { color: c, cell: 1.6 })
    for (const s of [-1, 1]) {
      const z = s * L, z2 = s * (L + nase), k = q.map(([x, y]) => [x * eng, y])
      q.forEach((p, i) => { const j = (i + 1) % q.length, r = [[...p, z], [...q[j], z], [...k[j], z2], [...k[i], z2]]; b.quad(...(s < 0 ? r : r.reverse()), 'gloss', { color: c, flat: true }) })
      const P = k.map(p => b.point(...p, z2)), I = []; for (let i = 1; i < k.length - 1; i++) s > 0 ? I.push(0, i, i + 1) : I.push(0, i + 1, i); b.emit(P, [b.dir(0, 0, s)], k, I, 'gloss', { color: c })
    }
  }
  kasten([[W, u], [W, g], [-W, g], [-W, u]], unten); kasten([[W, o], [W * .9, H - .14], [W * .62, H], [-W * .62, H], [-W * .9, H - .14], [-W, o]], oben)
  // Innenraum: Boden, Decke, Sitzreihen, Fahrerplatz
  b.plane(-W + .02, -L - .1, W - .02, L + .1, g + .006, 'plain', { color: '#4a423a', cell: 1.4 }); b.ceiling(-W + .02, -L, W - .02, L, o - .006, 'plain', { color: era === 1 ? '#e2c79a' : '#b5ae9c', cell: 1.4, glow: era === 1 ? .35 : 0 })
  for (let z = -L + (alt ? 2.1 : 1.5); z < L - .3; z += alt ? .86 : .95) for (const s of [-1, 1]) if (!alt || s < 0 || z < .4 || z > 1.7) b.box(s * W * .3, g, z, s * W * .86, g + .34, z + .1, 'plain', { color: alt ? '#7a3f2c' : '#3f4a55', flat: true })
  b.box(-W * .75, g, -L + .85, -W * .3, g + .42, -L + .95, 'plain', { color: '#4a3128', flat: true }); b.frame({ x: -W * .52, y: g + .1, z: -L + .28, rx: .7 }, () => b.lathe(0, 0, 0, [[.2, -.015], [.225, 0], [.2, .015], [.19, 0], [.2, -.015]], 14, 'plain', { color: '#1c1c1c' })); b.box(-W * .85, g, -L - .06, W * .85, g + .1, -L + .22, 'plain', { color: '#26282a', flat: true })
  // Pfosten und Scheiben
  const n = alt ? 7 : 4, s0 = 2 * L / n, tuer = i => alt && (i === 0 || i === 4), gl = { color: '#8fa6a4', flat: true }
  for (const s of [-1, 1]) {
    const x = s * W, xe = s * W * eng, v = (za, zb, xa, xc, m, c) => s > 0 ? b.quad([xa, g, za], [xc, g, zb], [xc, o, zb], [xa, o, za], m, c) : b.quad([xc, g, zb], [xa, g, za], [xa, o, za], [xc, o, zb], m, c)
    for (let i = 0; i <= n; i++) { const z = -L + i * s0; b.box(s > 0 ? x - .06 : x, g, z - .06, s > 0 ? x : x + .06, o, z + .06, 'gloss', { color: oben, flat: true, faces: 'nsew' }) }
    for (let i = 0; i < n; i++) { const a = -L + i * s0 + .06, c = a + s0 - .12, q = x - s * .02; v(c, a, q, q, 'glass', gl); b.box(s > 0 ? x - .03 : x, o - .3, a, s > 0 ? x : x + .03, o - .27, c, 'plain', { color: '#8d8a80', ...F }) }
    v(-L, -L - nase, x, xe, 'gloss', { color: oben, flat: true }); v(L + nase, L, xe, x, 'gloss', { color: oben, flat: true })
    if (s > 0) for (let i = 0; i < n; i++) if (tuer(i)) { const a = -L + i * s0 + .08, c = a + s0 - .16; b.box(x, u + .06, a, x + .015, g + .02, c, 'plain', { color: '#8a6324', ...F }); for (const k of [0, 1]) { const p = a + (c - a) * (k * .5 + .04), r = p + (c - a) * .42; b.quad([x + .02, u + .2, r], [x + .02, u + .2, p], [x + .02, g - .04, p], [x + .02, g - .04, r], 'pane', { color: '#232c2e', ...F }) } }
  }
  // Bug und Heck: geteilte Scheibe, Leuchten, Stoßstange
  const we = W * eng
  for (const s of [-1, 1]) b.frame({ ry: s > 0 ? 0 : PI, z: s * (L + nase) }, () => {
    for (const k of [-1, 1]) { const a = k > 0 ? .035 : -we + .07, c = k > 0 ? we - .07 : -.035; b.quad([a, g + .05, -.01], [c, g + .05, -.01], [c, o - .04, -.01], [a, o - .04, -.01], 'glass', gl); b.box(k * we - k * .07, g, -.05, k * we, o, 0, 'gloss', { color: oben, ...F }) }
    b.box(-.035, g, -.04, .035, o, .012, 'plain', { color: '#3a3b3a', ...F }); b.box(-we, g - .01, -.03, we, g + .05, .015, 'plain', { color: '#3a3b3a', ...F }); b.box(-we, o - .04, -.03, we, o + .01, .015, 'plain', { color: '#3a3b3a', ...F })
    if (s < 0) for (const k of [-.55, .25]) b.bar([k * W, g + .06, .02], [k * W + .3, g + .5, .02], .018, .012, 'plain', { color: '#1c1c1c', ...F })
    b.box(-.42 * W, .74, 0, .42 * W, 1.12, .025, 'plain', { color: '#38393a', ...F }); if (s < 0) for (let i = 0; i < 5; i++) b.box(-.4 * W, .77 + i * .07, .025, .4 * W, .8 + i * .07, .04, 'steel', F)
    for (const k of [-1, 1]) b.frame({ x: k * W * .7, y: .93, rx: PI / 2 }, () => { b.lathe(0, 0, 0, [[.15, 0], [.15, .03], [.115, .045]], 16, 'steel', { color: '#a5a49e' }); b.lathe(0, 0, 0, [[.115, .035], [.08, .055], [.001, .065]], 14, s < 0 ? 'gloss' : 'plain', { color: s < 0 ? '#c9c7b8' : '#7c2119', glow: era === 1 ? s < 0 ? .7 : .5 : 0 }) })
    for (const k of [-1, 1]) b.box(k * W * .7 - .08, .66, 0, k * W * .7 + .08, .73, .03, 'plain', { color: s < 0 ? '#b8741e' : '#8a2a1c', ...F })
    b.box(-W * .97, u - .06, -.06, W * .97, u + .12, .1, alt ? 'steel' : 'plain', { color: alt ? '#8f8e88' : '#2e2f30', ...F }); b.sign(0, u + .03, .105, .5, .12, { text: alt ? '42-18 КХП' : 'АІ 3047 ВК', fg: '#1c1c1c', bg: '#d3cfc2', pad: .08 })
    if (alt) b.sign(0, o + .15, .012, 1.1, .2, { text: s < 0 ? 'СЛУЖЕБНЫЙ' : 'ПРИПЯТЬ', fg: '#e8dfc4', bg: '#22282a' }, { glow: era === 1 ? .12 : 0 })
  })
  b.box(-W * .96, .22, -L + .1, W * .96, u, L - .1, 'plain', { color: '#232322', ...F }); if (alt) b.box(-W - .008, 1.12, -L, W + .008, 1.2, L, 'plain', { color: '#9a3727', ...F, faces: 'ew' })
  const r = alt ? .48 : .36
  for (const z of alt ? [-L + 2, L - 2.6] : [-L + .8, L - 1]) for (const s of [-1, 1]) { b.frame({ x: s * (W + .004), y: r, z, rz: -s * PI / 2 }, () => b.disc(0, 0, 0, r * 1.18, 18, 'plain', { color: '#181818' })); rad(b, s * (W - .1), r, z, r, .25) }
  for (const s of [-1, 1]) { b.bar([s * W * .95, o + .02, -L - .1], [s * (W + .2), o - .06, -L - .25], .025, .025, 'plain', { color: '#2b2c2c', ...F }); b.box(s * (W + .1), 1.86, -L - .28, s * (W + .28), 2.28, -L - .22, 'plain', { color: '#2b2c2c', ...F }); b.quad([Math.max(s * (W + .11), s * (W + .27)) - .16, 1.88, -L - .215], [Math.max(s * (W + .11), s * (W + .27)), 1.88, -L - .215], [Math.max(s * (W + .11), s * (W + .27)), 2.26, -L - .215], [Math.max(s * (W + .11), s * (W + .27)) - .16, 2.26, -L - .215], 'steel', F) }
  b.solid(-W - .05, 0, -L - .3, W + .05, H, L + .3)
  if (era === 1) b.lamp(0, o - .03, .2, { w: .8, d: 6, power: 2.6, halo: 0, visible: false, color: '#ffd29a' })
}

export function sprengwagen(b) { // ZIL mit Wassertank, Fahrtrichtung −z
  const blau = { color: '#3f6f8c' }, W = 1.12
  b.box(-.45, .55, -3.2, .45, .8, 3.2, 'plain', { color: '#2b2c2c', flat: true })
  b.box(-W, .75, -2.1, W, 1.45, -.75, 'gloss', { ...blau, cell: 1 }); b.box(-.98, 1.45, -1.95, .98, 2.2, -.8, 'gloss', { ...blau, cell: 1 }); b.box(-1, 2.2, -2, 1, 2.3, -.76, 'gloss', { color: '#cfcab8', flat: true })
  b.box(-.62, .75, -3.35, .62, 1.42, -2.1, 'gloss', { color: '#cfcab8', cell: 1 }); for (const s of [-1, 1]) { b.box(s * .62, .72, -3.3, s * 1.12, 1.02, -2.1, 'gloss', { ...blau, flat: true }); b.quad(...(s > 0 ? [[.99, 1.5, -.95], [.99, 1.5, -1.85], [.99, 2.12, -1.75], [.99, 2.12, -.95]] : [[-.99, 1.5, -1.85], [-.99, 1.5, -.95], [-.99, 2.12, -.95], [-.99, 2.12, -1.75]]), 'pane', { flat: true }); b.frame({ x: s * .86, y: .87, z: -3.3, rx: -PI / 2 }, () => b.cyl(0, 0, 0, .06, .12, 12, 'plain', { color: '#ffe9bd', glow: 6 })); b.frame({ x: s * .8, y: .8, z: 3.3, rx: PI / 2 }, () => b.disc(0, 0, 0, .09, 8, 'plain', { color: '#a02418', glow: 1.5 })); b.effect('halo', s * .86, .87, -3.45, 1.1, { color: '#ffe2b0', k: .7 }) }
  b.quad([.86, 1.52, -1.97], [-.86, 1.52, -1.97], [-.86, 2.12, -1.97], [.86, 2.12, -1.97], 'pane', { flat: true }); b.box(-.52, .82, -3.38, .52, 1.25, -3.34, 'plain', { color: '#5d6664', flat: true }); b.box(-1.1, .5, -3.6, 1.1, .68, -3.42, 'plain', { color: '#c8c4b4', flat: true })
  b.frame({ y: 1.72, z: 1.35, rx: PI / 2, s: [1.12, 1, .82] }, () => { b.lathe(0, 0, 0, [[.02, -1.98], [.6, -1.95], [.93, -1.8], [1, -1.6], [1, 0], [1, 1.6], [.93, 1.8], [.6, 1.95], [.02, 1.98]], 18, 'gloss', { color: '#c67a24' }) })
  b.box(-1.1, .8, -.5, 1.1, .95, 3.2, 'plain', { color: '#3b3c3b', flat: true }); b.sign(1.135, 1.72, 1.35, 1.9, .5, { text: 'ВОДА', fg: '#f0e6cc', weight: 800, pad: .05 }, { ry: PI / 2 }); b.sign(-1.135, 1.72, 1.35, 1.9, .5, { text: 'ВОДА', fg: '#f0e6cc', weight: 800, pad: .05 }, { ry: -PI / 2 })
  for (const z of [-2.65, 1.2, 2.4]) for (const s of [-1, 1]) rad(b, s * .93, .5, z, .5, .3, '#4f6b78')
  b.tube([[-1, .45, -3.55], [1, .45, -3.55]], .05, 6, 'steel')
  for (const s of [-1, 1]) for (const k of [0, 1]) b.effect('steam', s * (1.5 + k * 1.1), .02, -3.9 - k * .7, 1.1, { color: '#c9d4dd', k: .6 })
  b.solid(-1.15, 0, -3.6, 1.15, 2.6, 3.4); b.lamp(0, .9, -4.4, { w: 1.6, d: .4, power: 9, dir: [0, -.45, -1], visible: false, halo: 0, color: '#ffe6bd' })
}

export function kwas(b) { // Anhänger mit Kwas, Verkauf aus dem gelben Fass
  b.frame({ y: 1.18, rx: PI / 2 }, () => b.lathe(0, 0, 0, [[.02, -1.12], [.5, -1.08], [.62, -.95], [.64, -.8], [.64, .8], [.62, .95], [.5, 1.08], [.02, 1.12]], 18, 'gloss', { color: '#d99a1e' }))
  b.sign(.65, 1.2, 0, 1.1, .42, { text: 'КВАС', fg: '#7a1f16', weight: 800, pad: .05 }, { ry: PI / 2 }); b.sign(-.65, 1.2, 0, 1.1, .42, { text: 'КВАС', fg: '#7a1f16', weight: 800, pad: .05 }, { ry: -PI / 2 })
  b.box(-.5, .5, -1, .5, .6, 1, 'plain', { color: '#4c4a45', flat: true }); for (const s of [-1, 1]) rad(b, s * .62, .33, .1, .33, .18); b.tube([[0, .52, -1], [0, .5, -2.1]], .04, 5, 'plain', { color: '#4c4a45' }); b.tube([[0, .5, -1.9], [0, 0, -1.9]], .03, 5, 'plain', { color: '#4c4a45' })
  b.box(-.35, .75, 1.12, .35, .8, 1.45, 'steel', { flat: true }); b.tube([[0, 1, 1.1], [0, 1, 1.25], [0, .9, 1.28]], .025, 6, 'steel'); b.solid(-.7, 0, -1.2, .7, 1.9, 1.45); b.solid(-.1, 0, -2.1, .1, .6, -1.2)
}
export function kinderwagen(b) {
  const c = { color: '#3c6c94' }
  b.frame({ y: .62 }, () => { oval(b, .24, .42, [[.55, -.12], [.9, -.02], [1, .2], [.97, .21], [.85, .02], [0, 0]], 14, 'plain', c) }); b.frame({ y: .8, z: .12, rx: .1 }, () => { b.lathe(0, 0, 0, [[.25, 0], [.24, .12], [.17, .24], [.02, .3]], 12, 'plain', { color: '#31597b', from: -PI * .5, to: PI * .5 }); b.lathe(0, 0, 0, [[.24, 0], [.23, .12], [.16, .23], [.02, .29]], 12, 'plain', { color: '#e0d8c4', from: -PI * .5, to: PI * .5, inside: true }) })
  for (const s of [-1, 1]) { b.tube([[s * .2, .2, -.3], [s * .2, .5, .1], [s * .2, 1, .62]], .012, 5, 'steel'); b.tube([[s * .2, .2, .3], [s * .2, .5, -.1], [s * .2, .6, -.25]], .012, 5, 'steel'); for (const z of [-.3, .3]) rad(b, s * .24, .16, z, .16, .035, '#c9c6bc') } b.tube([[-.2, 1, .62], [.2, 1, .62]], .016, 6, 'plain', { color: '#ded8c8' }); b.solid(-.28, 0, -.5, .28, .95, .6)
}
export function rennrad(b, farbe = '#a23a2a') { // schlichtes Fahrrad, Fahrtrichtung −z
  const T = (p, r = .016, c = farbe, m = 'gloss') => b.tube(p, r, 5, m, { color: c })
  for (const z of [-.54, .5]) b.frame({ y: .34, z, rz: PI / 2 }, () => { b.lathe(0, 0, 0, [[.325, -.017], [.35, 0], [.325, .017], [.318, 0], [.325, -.017]], 22, 'plain', { color: '#202020' }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI; b.bar([sin(a) * .32, 0, cos(a) * .32], [-sin(a) * .32, 0, -cos(a) * .32], .004, .004, 'steel', { flat: true, faces: 'ewtb' }) } })
  T([[0, .34, .5], [0, .32, .06], [0, .84, .2], [0, .34, .5]]); T([[0, .32, .06], [0, .78, -.36], [0, .8, .18]]); T([[0, .95, -.33], [0, .72, -.38], [0, .34, -.54]]); T([[-.24, .98, -.24], [-.1, 1, -.33], [.1, 1, -.33], [.24, .98, -.24]], .013, '#b9b6ae', 'steel'); b.block(0, .86, .21, .13, .05, .24, 'plain', { color: '#4a3024', flat: true }); T([[0, .84, .2], [0, .88, .21]], .013, '#b9b6ae', 'steel')
}
export function dreirad(b) { // Spur 1986, Nacht: vorn großes Rad
  const rot = { color: '#b2332a' }, T = (p, r = .014, o = rot) => b.tube(p, r, 7, 'gloss', o)
  rad(b, 0, .19, -.3, .19, .04, '#c7c0ae'); for (const s of [-1, 1]) { rad(b, s * .2, .11, .22, .11, .035, '#c7c0ae'); T([[s * .045, .19, -.3], [s * .045, .36, -.27], [0, .44, -.24]], .01); T([[s * .06, .19, -.3], [s * .1, .19 + s * .07, -.3]], .008, { color: '#8f8c84' }); b.block(s * .13, .165 + s * .07, -.3, .08, .025, .05, 'plain', { color: '#242424', flat: true }) }
  T([[0, .42, -.25], [0, .24, -.02], [0, .2, .22]], .018); T([[-.2, .11, .22], [0, .2, .22], [.2, .11, .22]], .012); T([[0, .42, -.25], [0, .56, -.21]], .012, { color: '#a9a69e' }); T([[-.16, .57, -.15], [-.06, .58, -.21], [.06, .58, -.21], [.16, .57, -.15]], .011, { color: '#a9a69e' }); for (const s of [-1, 1]) T([[s * .13, .57, -.17], [s * .19, .565, -.13]], .017, { color: '#e0d8c4' })
  b.frame({ y: .31, z: .1 }, () => oval(b, .1, .12, [[.8, -.02], [1, 0], [.9, .025], [0, .02]], 14, 'plain', { color: '#e0d8c4' })); T([[0, .22, .08], [0, .3, .1]], .012)
}

export function haltestelle(b, era) {
  const c = era === 2 ? '#8d897c' : '#b4ad9c'
  b.box(-3.2, 0, -1.4, 3.2, .1, 1.5, 'concrete', { color: '#7f7b72', cell: 1.6 }); b.box(-3, .1, -1.3, 3, 2.5, -1.12, 'facade', { color: c, cell: .75, solid: true })
  for (const s of [-1, 1]) b.box(s * 3 - .09, .1, -1.12, s * 3 + .09, 2.5, .5, 'facade', { color: c, cell: .75, solid: true })
  b.box(-3.3, 2.5, -1.5, 3.3, 2.68, 1.2, 'concrete', { color: era === 2 ? '#7f7c70' : '#a59e90', cell: .9 }); b.box(-2.4, .5, -1.05, 2.4, .56, -.65, 'parquet', { color: era === 2 ? '#665a47' : '#8f6b46', flat: true }); for (const x of [-2, 0, 2]) b.box(x - .06, .1, -1.05, x + .06, .5, -.7, 'concrete', { flat: true }); b.solid(-2.4, .1, -1.1, 2.4, .56, -.62)
  b.sign(0, 2.6, 1.22, 4.6, .3, { text: 'ПРИПЯТЬ · АВТОСТАНЦІЯ', fg: era === 2 ? '#7f7468' : '#2f4b5c', pad: .02 })
  b.sign(-1.2, 1.65, -1.1, 1.5, .85, { art: 'mosaik', era }); b.sign(1.5, 1.6, -1.1, .62, .85, { art: 'fahrplan', era })
  b.at(4.1, 0, 1.1, 0, () => { b.tube([[0, 0, 0], [0, 2.75, 0]], .035, 6, ...(era === 2 ? ['rust', { color: '#7a5f48' }] : ['plain', { color: '#c4c0b4' }])); b.box(-.27, 2.2, -.04, .27, 2.75, .04, 'plain', { color: '#d8cf9c', flat: true }); for (const s of [0, PI]) b.sign(0, 2.475, s ? -.046 : .046, .52, .52, { text: 'А', fg: '#1c1c1c', bg: era === 2 ? '#a99a5c' : '#e2bd3a', border: '#1c1c1c', weight: 800 }, { ry: s }); b.solid(-.08, 0, -.08, .08, 2.7, .08) })
  if (era === 1) b.lamp(0, 2.46, -.2, { w: 2.4, d: .3, power: 15, color: '#ffe0ac', halo: .2 })
}
export function plakatwand(b, era) { // Spur: Ankündigung der Eröffnung
  const [m, c] = lack(era, '#7f8b8a', '#6e5646')
  for (const s of [-1, 1]) { b.tube([[s * .8, 0, 0], [s * .8, 2.25, 0]], .035, 6, m, c); b.box(s * .8 - .14, 0, -.14, s * .8 + .14, .1, .14, 'concrete', { flat: true }) } b.box(-.8, .75, -.03, .8, 2.2, .03, era === 2 ? 'rust' : 'plain', { color: era === 2 ? '#8a7f6c' : '#6b4a38', cell: .8 }); b.box(-.9, 2.2, -.12, .9, 2.26, .16, m, { ...c, flat: true })
  b.sign(0, 1.475, .04, 1.5, 1.36, { art: 'plakat', era }); b.solid(-.9, 0, -.12, .9, 2.2, .12)
}
export function warnpfahl(b) { // Spur 2019: Strahlenwarnzeichen im Moos
  b.tube([[0, -.1, 0], [.03, 1.15, 0]], .022, 6, 'rust', { color: '#8a6a50' }); b.frame({ x: .03, y: 1.12, z: .03, rz: -.07 }, () => { for (const s of [1, -1]) b.emit([[-.205, -.172, 0], [.205, -.172, 0], [0, .182, 0]].map(p => b.point(...p)), [b.dir(0, 0, s)], [[0, 0], [1, 0], [1, 1]], s > 0 ? [0, 1, 2] : [0, 2, 1], 'plain', { color: '#8b8778' }); b.sign(0, 0, .012, .44, .4, { art: 'radiation' }) })
  const moos = ['#5c6829', '#6b7530', '#4f5c26']; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .06 + i * .045; b.frame({ x: cos(a) * r, y: -.02, z: sin(a) * r, ry: i, s: [1.3, .3 - i * .011, .9] }, () => b.sphere(0, 0, 0, .3 - i * .007, 'grass', { color: moos[i % 3], half: true, seg: 4, sides: 9 })) }
}
export function trafo(b, era) { // kleines Trafohaus am Ostweg
  const alt = era === 2, c = ['#b8a98c', '#93886f', '#8f8570'][era], [m, blau] = lack(era, '#4d6a72', '#66604c')
  b.at(24, 0, -188.7, .11, () => {
    b.prism([[-4, -4.4], [4, -4.4], [4, 4.4], [-4, 4.4]], 0, 5.2, 'facade', { color: c, roof: 'concrete', roofColor: '#77746a', cell: 2.2 }); b.solid(-4, 0, -4.4, 4, 5.2, 4.4); b.box(-4.25, 5.2, -4.65, 4.25, 5.42, 4.65, 'concrete', { color: '#8f897c', cell: 3 })
    for (const z of [-2.4, .6]) { b.box(-4.06, .1, z, -3.98, 2.5, z + 1.8, m, { ...blau, cell: 1.2 }); for (let i = 0; i < 5; i++) b.box(-4.1, 1.7 + i * .12, z + .3, -4.05, 1.75 + i * .12, z + 1.5, 'plain', { color: '#3a4240', flat: true }) }
    b.sign(-4.08, 3.1, -.1, 1.1, .4, { text: 'ТП-12', fg: '#2c2a26', bg: alt ? '#a39b82' : '#d8d1ba' }, { ry: -PI / 2 }); b.sign(-4.11, 1.35, 1.5, .3, .28, { art: 'blitz' }, { ry: -PI / 2 })
    for (const x of [-2, 2]) b.box(x - .8, 3.4, 4.38, x + .8, 4.3, 4.44, 'pane', { color: '#1c2427', flat: true })
  })
}

// Wimpelkette zwischen zwei Masten, 2019 hängt nur noch das Seil mit Resten
export function wimpel(b, [ax, ay, az], [ex, ey, ez], era) {
  const l = Math.hypot(ex - ax, ez - az), n = Math.max(6, l * 2.2 | 0), alt = era === 2, d = alt ? .22 : .07, at = t => [ax + (ex - ax) * t, ay + (ey - ay) * t - 4 * d * l * .5 * t * (1 - t), az + (ez - az) * t], ux = (ex - ax) / l, uz = (ez - az) / l
  b.tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), .009, 3, 'plain', { color: '#5a554c' })
  for (let i = 0; i < n; i++) {
    if (alt && i * 7 % 5) continue
    const p = at((i + .5) / n), k = sin(i * 2.1) * .07, q = [[p[0] - ux * .13, p[1], p[2] - uz * .13], [p[0] + k * uz, p[1] - (alt ? .2 : .34), p[2] - k * ux], [p[0] + ux * .13, p[1], p[2] + uz * .13]].map(v => b.point(...v)), c = { color: alt ? '#8b8270' : ['#b8281e', '#d9ab2a', '#2f6d9a', '#cfc9b8', '#3f8a4a'][i % 5] }
    b.emit(q, [b.dir(-uz, 0, ux)], null, [0, 1, 2], 'plain', c); b.emit(q, [b.dir(uz, 0, -ux)], null, [0, 2, 1], 'plain', c)
  }
}
export const taube = b => {
  b.frame({ y: .13, rx: -.25, s: [.62, .6, 1.15] }, () => b.sphere(0, 0, 0, .11, 'plain', { color: '#8d9197', seg: 5, sides: 9 })); b.frame({ y: .245, z: -.11, s: [1, 1.1, 1.15] }, () => b.sphere(0, 0, 0, .038, 'plain', { color: '#4d5f66', seg: 4, sides: 7 }))
  b.bar([0, .17, -.075], [0, .23, -.11], .05, .05, 'plain', { color: '#5a6f6d', flat: true }); b.bar([0, .245, -.145], [0, .235, -.175], .012, .01, 'plain', { color: '#3a3632', flat: true }); b.box(-.03, .085, .1, .03, .1, .23, 'plain', { color: '#5b6066', flat: true }); for (const s of [-1, 1]) b.box(s * .025 - .004, 0, -.005, s * .025 + .004, .08, .005, 'plain', { color: '#a5523f', flat: true })
}
// Spielplatz auf der Ostwiese: Kletterkuppel, Rutsche, Sandkasten
export function spielplatz(b, era) {
  const alt = era === 2, [m, rot] = lack(era, '#a8321f', '#74432f'), [, blau] = lack(era, '#2f6d9a', '#4f6470'), [, gelb] = lack(era, '#d2a024', '#8d6c30')
  b.plane(-6.5, -4.5, 6.5, 4.5, .02, 'path', { color: alt ? '#77704f' : '#b09a70', cell: 2.5 })
  b.at(-3.4, 0, .4, .3, () => { // Kuppel aus Rohren
    const R = 1.75, p = (i, j) => { const a = i / 8 * TAU + j * PI / 8, e = j / 3 * PI / 2 * .93; return [sin(a) * cos(e) * R, sin(e) * R, cos(a) * cos(e) * R] }, c = [rot, gelb, blau]
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { b.tube([p(i, j), p(i, j + 1)], .02, 5, m, c[j]); b.tube([p(i + 1, j), p(i, j + 1)], .02, 5, m, c[j]); b.tube([p(i, j + 1), p(i + 1, j + 1)], .02, 5, m, c[(j + 1) % 3]) } b.solid(-1.5, 0, -1.5, 1.5, 1.8, 1.5)
  })
  b.at(2.6, 0, -1.4, -.5, () => { // Rutsche
    for (const s of [-1, 1]) { b.tube([[s * .28, 0, -1.5], [s * .28, 1.9, -.9], [s * .28, 2.7, -.8]], .025, 5, m, rot); b.tube([[s * .28, 0, -.2], [s * .28, 1.85, -.35], [s * .28, 2.7, -.45], [s * .28, 2.7, -.8]], .025, 5, m, rot); b.bar([s * .27, 2, -.3], [s * .27, .5, 2.5], .03, .16, m, blau) }
    for (let i = 1; i < 7; i++) b.bar([-.28, i * .27, -1.5 + i * .085], [.28, i * .27, -1.5 + i * .085], .03, .03, m, { ...rot, flat: true }); b.box(-.3, 1.84, -.92, .3, 1.88, -.3, 'parquet', { color: '#7a6044', flat: true })
    b.quad([-.27, .32, 2.95], [.27, .32, 2.95], [.27, .45, 2.5], [-.27, .45, 2.5], 'steel', { color: alt ? '#6f6a60' : '#a9aaa6', double: true }); b.quad([-.27, .45, 2.5], [.27, .45, 2.5], [.27, 1.9, -.3], [-.27, 1.9, -.3], 'steel', { color: alt ? '#6f6a60' : '#a9aaa6', double: true, cell: 1 }); b.solid(-.34, 0, -1.55, .34, 2, 2.95)
  })
  b.at(3, 0, 2.9, .1, () => { for (const [x, z, w, d] of [[0, -1.2, 1.3, .08], [0, 1.2, 1.3, .08], [-1.22, 0, .08, 1.12], [1.22, 0, .08, 1.12]]) b.box(x - w, 0, z - d, x + w, .28, z + d, 'parquet', { color: alt ? '#665a47' : '#9c7a4e', cell: 1.2 }); b.plane(-1.14, -1.12, 1.14, 1.12, .16, 'path', { color: alt ? '#7b7354' : '#c9b083', cell: 1.2 }); b.floor(-1.3, -1.3, 1.3, 1.3, .2); if (era < 2) { b.lathe(.3, .16, .2, [[.07, 0], [.095, .16], [.085, .16], [.06, .02]], 10, 'plain', { color: '#b8332a' }); b.lathe(-.35, .15, -.1, [[.2, 0], [.15, .07], [.1, .13], [.01, .15]], 10, 'path', { color: '#c9b083' }) } })
}
export function strahler(b, z = 0) { // Baustrahler, leuchtet nachts das Riesenrad an
  b.box(-.2, 0, -.16, .2, .05, .16, 'plain', { color: '#3a3b3a', flat: true }); for (const s of [-1, 1]) b.box(s * .24 - .015, 0, -.03, s * .24 + .015, .3, .03, 'plain', { color: '#3a3b3a', flat: true })
  b.frame({ y: .3, rx: -.35 }, () => { b.box(-.22, -.12, -.15, .22, .13, .15, 'plain', { color: '#4d524f', flat: true }); if (z) b.plane(-.19, -.12, .19, .12, .135, 'plain', { color: '#ffe2b0', glow: 7, flat: true }) })
}
