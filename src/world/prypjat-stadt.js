// Stadtkulisse. Grundrisse: vereinfachte Auswahl aus OpenStreetMap,
// © OpenStreetMap-Mitwirkende, ODbL 1.0. Meterraster, x Ost, z Süd.
import { hypot, PI, sin, cos, TAU, random, max, floor, round } from '../math.js'
import { flat2, signed } from './build.js'

// [Umriss, Geschosse, Typ, Ton, Dachschrift]
export const haeuser = [
  [[-122.7, -291.4, -114.1, -297.3, -99, -301, -92.8, -273.9, -104.9, -265.6], 9, 0, '#d8d2c2'],
  [[-128.6, -318.3, -116.6, -326.5, -99, -301, -114.1, -297.3], 9, 0, '#d2cdbf'],
  [[-184.1, -249.2, -190.8, -258.9, -144, -292.8, -137, -283.1], 5, 1, '#cfc4ae'],
  [[-234.4, -228.9, -241.3, -238.8, -197.7, -268.8, -190.8, -258.9], 5, 1, '#c8c2b4'],
  [[-195.4, -127.5, -200.5, -135.2, -257.8, -218, -247.4, -225.2], 5, 1, '#cfc8b6'],
  [[-256.6, -126, -267.2, -118.8, -205.2, -28, -194.6, -35.2], 9, 0, '#c4c6c0'],
  [[-198.9, 11.4, -222.2, -22.4, -210.6, -30.4, -187.3, 3.5], 16, 0, '#dcd8cc', 'wappen'],
  [[-166.9, -133.9, -150, -145.4, -118.9, -100.3, -135.8, -88.8], 3, 1, '#c9b79a'],
  [[-105.2, -.2, -55.8, -30.7, -48.5, -19.8, -98, 12], 4, 1, '#cdbfa6'],
  [[171.1, -96.3, 183, -103, 155.4, -142.8, 144.2, -135.3], 7, 1, '#cbbd9f', 'hotel'],
  [[182.7, 56.2, 223.9, 28, 231.5, 39, 190, 67], 9, 0, '#cfccc2', 'atom'],
  [[95.8, -407.6, 95.8, -451, 124, -454, 124, -407.6], 9, 0, '#d6d1c3'],
  [[154.5, -413.5, 154.5, -457, 183, -460, 183, -414], 9, 0, '#c8cbc6'],
  [[113, -468, 111.4, -526, 128, -527, 132, -468], 9, 0, '#d3cab6'],
  [[-293, -496, -302, -447, -316, -449.5, -306, -498], 9, 0, '#cdc9bd'],
  [[204.5, -118.5, 196.7, -129.9, 236.7, -157.1, 244.5, -145.8], 4, 1, '#c9c2b0'],
  [[238.7, 30.7, 232.8, 22.4, 295.3, -21, 301.1, -12.7], 5, 1, '#cbc4b2']
]
const sicht = [[-98, -316], [34, -316], [34, -124], [-98, -124]]
function stempel(b, spec, w, h) { // eine Zeichnung, beliebig oft gestreckt verwendet
  const key = 'x' + JSON.stringify(spec); let k = b.signs.findIndex(s => s.key === key); if (k < 0) k = b.signs.push({ key, spec, w, h }) - 1; return k
}
const kleben = (b, k, P, n, o = {}) => b.emit(P.map(p => b.point(...p)), [b.dir(...n)], [[k * 4, 0], [k * 4 + 1, 0], [k * 4 + 1, 1], [k * 4, 1]], [0, 1, 2, 0, 2, 3], 'sign', o)

export function stadt(b, era) {
  const R = random(1986), H = 2.85, wand = [1, .8, .84][era]
  const ton = c => '#' + [1, 3, 5].map(i => floor(parseInt(c.slice(i, i + 2), 16) * wand).toString(16).padStart(2, '0')).join('')
  for (const [umriss, etagen, typ, farbe, schrift] of haeuser) {
    let q = flat2(umriss); if (signed(q) > 0) q = q.slice().reverse()
    const top = .7 + etagen * H + .5, c = ton(farbe), mx = q.reduce((s, p) => s + p[0], 0) / q.length, mz = q.reduce((s, p) => s + p[1], 0) / q.length
    if (mx < -80) b.solidPoly(q, 0, 4) // nur dieses Haus ist zu Fuß erreichbar
    let best = null
    q.forEach((a, i) => {
      const e = q[(i + 1) % q.length], L = hypot(e[0] - a[0], e[1] - a[1]), ux = (e[0] - a[0]) / L, uz = (e[1] - a[1]) / L, nx = -uz, nz = ux
      if (!sicht.some(p => (p[0] - a[0]) * nx + (p[1] - a[1]) * nz > 0)) return
      const at = (u, y, d = 0) => [a[0] + ux * u + nx * d, y, a[1] + uz * u + nz * d], Q = (u0, u1, y0, y1, d, m, o) => b.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), m, { cell: 14, ...o })
      if (L < 18) { // Giebel: nur Platten und Fugen
        Q(0, L, 0, top, 0, 'plain', { color: c }); if (L > 5) for (let f = 0; f < etagen; f++) { const y = .7 + f * H; kleben(b, stempel(b, { art: 'platte', v: f % 3, era, typ: 2, px: 34 }, 12.8, 2.85), [at(0, y, .04), at(L, y, .04), at(L, y + H, .04), at(0, y + H, .04)], [nx, 0, nz], { color: c }) }
        return }
      if (!best || L > best.L) best = { a, ux, uz, nx, nz, L }
      Q(0, L, 0, .7, 0, 'concrete', { color: era === 2 ? '#6d6a5e' : '#8b8578' }); Q(0, L, top - .5, top, 0, 'panels', { color: c }); Q(0, L, .7, top - .5, -.12, 'pane', { color: era === 1 ? '#11171b' : '#2a383e' })
      const n = max(1, round(L / 12.8)), w = L / n
      for (let f = 0; f < etagen; f++) for (let k = 0; k < n; k++) {
        const y = .7 + f * H, s = stempel(b, { art: 'platte', v: R() * 4 | 0, era, typ, px: 44 }, 12.8, 2.85)
        kleben(b, s, [at(k * w, y), at(k * w + w, y), at(k * w + w, y + H), at(k * w, y + H)], [nx, 0, nz], { color: c })
        if (era === 1) for (let t = 0; t < 4; t++) if (R() < .1) {
          const v = R() * 8 | 0, u = k * w + (t + .5) * w / 4, l = stempel(b, { art: 'licht', v: v > 3 ? v % 2 : v }, 1.8, 1.4), g = .55 + R() * .9
          kleben(b, l, [at(u - .85, y + .95, .05), at(u + .85, y + .95, .05), at(u + .85, y + 2.35, .05), at(u - .85, y + 2.35, .05)], [nx, 0, nz], { glow: g })
        }
      }
      // Loggien als echte Körper an den näheren Häusern, Treppenhäuser als Lisene
      if (typ === 0 && etagen < 12 && hypot(mx + 30, mz + 220) < 200) for (let k = 0; k < n; k++) for (let f = 1; f < etagen; f++) { const u = (k + .5) * w, y = .7 + f * H; b.frame({ x: at(u, 0)[0], y, z: at(u, 0)[2], ry: Math.atan2(-uz, ux) }, () => { b.box(-1.5, -.08, 0, 1.5, 0, 1, 'plain', { color: c, flat: true, faces: 'sewtb' }); b.box(-1.5, 0, .94, 1.5, .98, 1, 'plain', { color: era === 2 ? '#8f8a78' : ['#8fb0b4', '#d8c390', '#b9cdb0', '#cfa58c'][(k + f * 3) % 4], flat: true, faces: 'sewt' }); for (const s of [-1.5, 1.44]) b.box(s, 0, 0, s + .06, .98, .94, 'plain', { color: c, flat: true, faces: 'ew' }) }) }
      for (let k = 0; k < n; k++) { const u = (k + .5) * w; if (typ === 1) Q(u - .16, u + .16, 0, top + .1, .1, 'plain', { color: c }) }
    })
    b.poly(q, top, 'concrete', { color: '#77746a' })
    if (best) {
      const { a, ux, uz, nx, nz, L } = best, ry = Math.atan2(-uz, ux), at = (u, d) => [a[0] + ux * u + nx * d, a[1] + uz * u + nz * d]
      for (let k = 0; k < round(L / 26); k++) { const [x, z] = at(13 + k * 26, -5); b.block(x, top, z, 5, 2.3, 3.6, 'panels', { ry, color: c, cell: 14 }) }
      const text = (s, w, h, u, col, o = {}) => { const [x, z] = at(u, -.6); b.sign(x, top + h / 2 + .7, z, w, h, { text: s, fg: era === 2 ? '#7d5140' : col, weight: 700, pad: .02, px: 26 }, { ry, glow: era === 1 && o.neon ? .9 : 0 }); b.bar([at(u - w / 2, -.7)[0], top + .7, at(u - w / 2, -.7)[1]], [at(u + w / 2, -.7)[0], top + .7, at(u + w / 2, -.7)[1]], .14, .14, 'plain', { color: '#5b554c', flat: true }) }
      if (schrift === 'hotel') text(era === 2 ? 'ГОТЕЛЬ  ПОЛІ СЯ' : 'ГОТЕЛЬ  ПОЛІССЯ', 26, 2.6, L / 2, '#b43a28', { neon: true })
      if (schrift === 'atom') text('ХАЙ БУДЕ АТОМ РОБІТНИКОМ, А НЕ СОЛДАТОМ!', L - 4, 2.4, L / 2, '#b43a28')
      if (schrift === 'wappen') text('СЛАВА ТРУДУ', L * .8, 3, L / 2, '#b43a28')
    }
  }
  palast(b, era, seiteAn(b, era, [30, -110]))
  // Flachbau nordwestlich des Riesenrads
  const flach = [-91.6, -325.8, -75.4, -344.7, -58.1, -349.1, -45.7, -333.3, -59.1, -322.9, -83.1, -305.1]
  b.prism(flach, 0, 4.6, 'facade', { color: ['#b5ab96', '#8a8272', '#8f897a'][era], roof: 'concrete', roofColor: '#77746a', cell: 2.3, solid: true })
  const fs = seiteAn(b, era, [-68, -328], ['#b5ab96', '#8a8272', '#8f897a'][era]); fs([-45.7, -333.3], [-59.1, -322.9], 1.2, 3.4, 3.2); fs([-59.1, -322.9], [-83.1, -305.1], 1.2, 3.4, 3.2); fs([-83.1, -305.1], [-91.6, -325.8], 1.2, 3.4, 3.2)
}

// Fassade mit hohen Fensterfeldern; mitte: Punkt im Gebäude, danach richtet sich die Außenseite
const seiteAn = (b, era, mitte, c = era === 2 ? '#9b9484' : '#c4bba6') => (a, e, y0, y1, breit, m = mitte) => {
  if ((e[0] - a[0]) * (m[1] - a[1]) - (e[1] - a[1]) * (m[0] - a[0]) > 0) [a, e] = [e, a]
  const L = hypot(e[0] - a[0], e[1] - a[1]), ry = Math.atan2(-(e[1] - a[1]), e[0] - a[0]), n = round(L / breit)
  b.at(a[0], 0, a[1], ry, () => { for (let i = 0; i < n; i++) { const u = (i + .5) * L / n, w = L / n * .82, an = era === 1 && (i * 7) % 5 === 1
    b.quad([u - w / 2, y0, .03], [u + w / 2, y0, .03], [u + w / 2, y1, .03], [u - w / 2, y1, .03], an ? 'plain' : 'pane', an ? { color: '#e0a860', glow: .5, flat: true } : { color: '#23323a', flat: true })
    kleben(b, stempel(b, { art: 'hochfenster', era, v: i % 3 }, w, y1 - y0), [[u - w / 2, y0, .09], [u + w / 2, y0, .09], [u + w / 2, y1, .09], [u - w / 2, y1, .09]], [0, 0, 1], {})
    b.box(u + w / 2, y0 - .4, 0, u + L / n - w / 2, y1 + .5, .3, 'plain', { color: c, flat: true, faces: 'sewt' }) } b.box(0, y1 + .5, 0, L, y1 + .9, .4, 'plain', { color: c, flat: true }) })
}
function palast(b, era, seite) { // Rückseite des Kulturpalasts Energetik
  const c = era === 2 ? '#9b9484' : '#c4bba6', o = { color: c, roof: 'concrete', roofColor: '#77746a', cell: 4, solid: true }
  const saal = [33.3, -144.8, -3.3, -119.8, 8, -103.4, 44.6, -128.5], buehne = [28.4, -117.4, 38.1, -103.2, 49, -110.8, 39.3, -124.9], front = [-16.4, -65.9, 54.5, -114.6, 73.4, -87, 0, -40], anbau = [31.1, -148.1, 59.3, -167.1, 66, -157, 38.5, -137.3]
  b.prism(saal, 0, 11, 'facade', o); b.prism(buehne, 0, 19, 'panels', { ...o, solid: false }); b.prism(front, 0, 12.7, 'facade', { ...o, cell: 8, solid: false }); b.prism(anbau, 0, 6.2, 'facade', o)
  seite([33.3, -144.8], [-3.3, -119.8], 4.2, 9.2, 3.6); seite([54.5, -114.6], [-16.4, -65.9], 1.6, 10.6, 3.6, [28, -77]); seite([59.3, -167.1], [31.1, -148.1], 2, 4.8, 3.6, [48, -150]); seite([-3.3, -119.8], [8, -103.4], 4.2, 9.2, 3.6); seite([-16.4, -65.9], [0, -40], 1.6, 10.6, 3.6, [28, -77])
  // Türen der Rückseite
  b.at(33.3, 0, -144.8, Math.atan2(-25, -36.6), () => { for (const u of [6, 24]) { b.box(u, 0, 0, u + 2.4, 2.5, .12, 'plain', { color: era === 2 ? '#5d564a' : '#6e5138', cell: 1.2 }); b.box(u - .5, 2.7, 0, u + 2.9, 2.9, 1.5, 'concrete', { flat: true }); if (era === 1) b.lamp(u + 1.2, 2.66, .8, { w: .6, d: .2, power: 9, color: '#ffd9a0', halo: 1.4 }) } })
  // Schrift auf dem Dach der Platzseite, vom Park aus von hinten zu lesen
  b.sign(36, 14.6, -63.6, 44, 3, { text: 'ЭНЕРГЕТИК', fg: era === 2 ? '#7d5140' : '#b43a28', weight: 700, pad: .02, px: 22 }, { ry: Math.atan2(47, 73.4), glow: era === 1 ? .6 : 0 })
}

export function umland(b, era) {
  // Waldrand am Horizont: durchgehende Farbe, unruhige Oberkante, dahinter nur Dunst
  const R = random(33), n = 260, c = era === 2 ? '#5b5932' : '#445430', r = a => 460 + 50 * sin(a * 3 + 1) + 24 * sin(a * 7), h = a => 15 + 3 * sin(a * 5) + 2.5 * sin(a * 13 + 2)
  const P = [], T = [], I = [], N = []
  for (let i = 0; i <= n * 2; i++) { const a = i / n / 2 * TAU, q = r(a), y = h(a) + (i % 2 ? .6 + R() * 1.7 : -R()); for (const v of [0, y]) { P.push(b.point(-30 + cos(a) * q, v, -220 + sin(a) * q)); N.push([-cos(a) * .8, .6, -sin(a) * .8]); T.push([a * q, v]) } if (i < n * 2) { const e = i * 2; I.push(e, e + 2, e + 3, e, e + 3, e + 1) } }
  b.emit(P, N, T, I, 'grass', { color: c })
}
