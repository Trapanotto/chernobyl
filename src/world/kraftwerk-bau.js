// Die großen Bauten: Block 4 (heil und zerstört), Schornstein, Maschinenhalle, Block 3, Schutzhülle.
// Ursprung: Mitte Block 4. Maße nach INSAG-7 und GRS-121 (siehe Quellen): Dach 49,6 m, Hallendach 71,5 m, Schornstein 150 m.
import { PI, TAU, sin, cos, abs, min, max, hypot, clamp, mix, smooth, sqrt, round } from '../math.js'
import { hash, noise, coarse, front, mass, heap } from './kraftwerk-teile.js'
const f = { flat: true }, C = { wall: '#a29a8a', rib: '#b0a897', hall: '#9b9586', dark: '#827c6f', tur: '#a19a89' }
const N = 12, W = 6, F = 6.2, K = 8, X0 = -36, Z0 = -36
// Zerstörter Bereich: aufgerissen nach Norden und Westen, unten schmaler als oben
export const gone = (i, k, j) => {
  if (i < 0 || j < 0 || i >= N || j >= N || k >= K) return true; if (k < 0) return false
  const x = X0 + (i + .5) * W, z = Z0 + (j + .5) * W, y = (k + .5) * F
  if (k > 4 && z > -16 && z < 14 && x < 17 + hash(i, j, 3) * 7) return true
  return ((x + 15) / 31) ** 2 + ((z + 22) / 30) ** 2 < .16 + .98 * smooth((y + 2) / 36) + (hash(i, j, k) - .5) * .3
}
// Fenster je Feld der Nord- und Westseite, in beiden Zeiten gleich
const pane = (u, k, west) => k === 0 ? (u % 3 === 1 ? [1.2, 2.2, 4.8, 4.2] : null) : k === 7 ? [.5, 2.6, 5.5, 4] : west ? (k % 2 && u > 6 ? [.4, 1.8, 5.6, 4.2] : u % 4 === 1 ? [2.1, 2.2, 3.9, 3.8] : null) : k === 2 || k === 4 ? [.4, 1.9, 5.6, 4.1] : u % 3 === 0 ? [2.1, 2.2, 3.9, 3.8] : null
const faces = [{ x: 36, z: -36, ry: PI, n: true, at: (u, k) => [N - 1 - u, k, 0] }, { x: -36, z: -36, ry: -PI / 2, w: true, at: (u, k) => [0, k, u] }]
function skin(b, broken) {
  for (const s of faces) b.frame({ x: s.x, z: s.z, ry: s.ry }, () => {
    for (let u = 0; u < N; u++) for (let k = 0; k < K; k++) {
      const [i, , j] = s.at(u, k), x = u * W, y = k * F; if (broken && gone(i, k, j)) continue
      const near = broken && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]].some(([a, c]) => u + a >= 0 && u + a < N && k + c < K && gone(...s.at(u + a, k + c)))
      const p = pane(u, k, s.w), soot = broken ? clamp(.12 + (near ? .3 : 0) + .4 * noise(u * .7, k * .5, 2) - .2) : 0, col = broken ? [162, 154, 138].map(v => v * (1 - soot * .8)) : C.wall
      if (!broken) { const t = .92 + hash(u, k, s.w ? 31 : 32) * .13 - (k === 0 ? .06 : 0); b.quad([x, y, 0], [x + W, y, 0], [x + W, y + F, 0], [x, y + F, 0], 'panels', { color: [162 * t, 154 * t, 138 * t], uv: [x, y] }) }
      if (broken) {
        if (!near) b.quad([x, y, 0], [x + W, y, 0], [x + W, y + F, 0], [x, y + F, 0], 'panels', { color: col, uv: [x, y] })
        else for (let a = 0; a < 3; a++) for (let c = 0; c < 2; c++) { // Rand: einzelne Platten fehlen oder hängen
          const q = hash(u * 3 + a, k * 2 + c, s.w ? 5 : 6); if (q < .27) continue
          const o = { color: col, flat: true, vary: .1 }, X = x + a * 2, Y = y + c * 3.1
          if (q > .9) b.frame({ x: X + 1, y: Y + 3, z: .2, rx: .25 + q * .3 - .27, rz: (q - .95) * 5 }, () => b.box(-1, -3.1, -.15, 1, 0, .15, 'panels', o))
          else b.box(X, Y, -.3, X + 2, Y + 3.1, 0, 'panels', { ...o, faces: 'nsewt' })
        }
      }
      if (p) { const [a, c, e, g] = p
        if (broken && hash(u, k, 9) < .75) b.quad([x + a, y + c, .03], [x + e, y + c, .03], [x + e, y + g, .03], [x + a, y + g, .03], 'plain', { color: '#1a1918', flat: true })
        else b.quad([x + a, y + c, .05], [x + e, y + c, .05], [x + e, y + g, .05], [x + a, y + g, .05], 'pane', { color: '#25333a', flat: true })
        b.box(x + a - .1, y + c - .22, 0, x + e + .1, y + c, .24, 'plaster', { color: C.rib, faces: 'stb', flat: true })
        if (e - a > 3) for (let m = 1; m < 3; m++) b.box(x + mix(a, e, m / 3) - .06, y + c, .04, x + mix(a, e, m / 3) + .06, y + g, .12, 'plain', { ...f, color: '#8d8b80', faces: 'sew' })
      }
    }
    // Lisenen, bei der Ruine nur so hoch wie die Wand
    for (let u = 0; u <= N; u++) { let k = 0; if (broken) while (k < K && !gone(...s.at(min(u, N - 1), k)) && !gone(...s.at(max(0, u - 1), k))) k++; else k = K; if (k) b.box(clamp(u * W, .3, 71.7) - .3, 0, 0, clamp(u * W, .3, 71.7) + .3, k * F, .42, 'plaster', { color: C.rib, faces: 'sewt', cell: broken ? 6.2 : 12 }) }
    for (const k of [1, 3, 5, 7]) for (let u = 0; u < N; u += broken ? 1 : N) if (!broken || !gone(...s.at(u, k))) b.box(u * W, k * F - .2, 0, (broken ? u + 1 : N) * W, k * F + .2, .2, 'plaster', { color: C.rib, faces: 'stb', cell: 12 })
  })
}
export function stack(b, x, z, top, base, era, far) {
  const n = far ? 6 : 8, H = top - base, r0 = 4.6, r1 = 3.9, seg = 11, night = era === 1
  for (let i = 0; i < seg; i++) b.lathe(x, base, z, [[mix(r0, r1, i / seg), H * i / seg], [mix(r0, r1, (i + 1) / seg), H * (i + 1) / seg]], far ? 12 : 24, 'plaster', { color: i % 2 ? '#cfc8ba' : '#b0402e' })
  b.disc(x, top - 1.5, z, r1 * .92, 12, 'plain', { color: '#1c1a19' }); if (far) return
  const R = t => mix(8.2, 5.3, t), P = (i, t) => [x + sin(i / n * TAU) * R(t), base + H * t, z + cos(i / n * TAU) * R(t)], c = { color: '#a39f94', cell: 60 }, lv = 9
  for (let i = 0; i < n; i++) { b.tube([P(i, 0), P(i, .97)], .26, 4, 'steel', c); for (let k = 0; k < lv; k++) { const a = k / lv * .97, e = (k + 1) / lv * .97; b.tube([P(i, a), P(i + 1, e)], .12, 3, 'steel', c); b.tube([P(i + 1, a), P(i, e)], .12, 3, 'steel', c); b.tube([P(i, e), P(i + 1, e)], .15, 3, 'steel', c) } }
  for (const t of [.22, .47, .72, .965]) { // Umläufe
    b.lathe(x, base + H * t, z, [[R(t) - .4, 0], [R(t) + 1.1, 0], [R(t) + 1.1, .25], [R(t) - .4, .25]], 16, 'plain', { color: '#77746b' }); b.lathe(x, base + H * t, z, [[R(t) + 1.08, 1.2], [R(t) + 1.12, 1.35]], 16, 'plain', { color: '#8c887c' })
    if (night) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4, q = [x + sin(a) * (R(t) + 1.2), base + H * t + 1.4, z + cos(a) * (R(t) + 1.2)]; b.box(q[0] - .25, q[1], q[2] - .25, q[0] + .25, q[1] + .5, q[2] + .25, 'plain', { ...f, color: '#ff2a18', glow: 8 }); b.effect('halo', ...q, 2.4, { color: '#ff3018', k: .3 }) }
  }
}
const railing = (b, x0, z0, x1, z1, y) => { const l = hypot(x1 - x0, z1 - z0), n = round(l / 6); for (const h of [.6, 1.15]) b.bar([x0, y + h, z0], [x1, y + h, z1], .07, .07, 'plain', { ...f, color: '#8f8b80' }); for (let i = 0; i <= n; i++) { const t = i / n; b.box(mix(x0, x1, t) - .04, y, mix(z0, z1, t) - .04, mix(x0, x1, t) + .04, y + 1.15, mix(z0, z1, t) + .04, 'plain', { ...f, faces: 'nsew', color: '#8f8b80' }) } }
const hallTop = (b, x0, x1, o = {}) => mass(b, x0, -14, x1, 14, 49, 71.5, { color: C.hall, ribColor: C.rib, bay: 6, rib: .5, sides: 'nsw', ...o, n: { bands: [[52, 54.4], [64, 68]] }, w: { bands: [[52.5, 60, 9, 19], [64, 68, 3, 25]] } })
function twin(b, x0, x1, dark) { // Block 3, vereinfacht
  mass(b, x0, -36, x1, 36, 0, 49.6, { color: C.wall, ribColor: C.rib, sides: 'nw', rib: .45, n: { bands: [[8.1, 10.3], [14.4, 16.7, 0, 72, dark ? .5 : 0], [26.6, 28.9], [45.5, 47.5]] }, w: { bands: [[45.5, 47.5]] } })
  hallTop(b, x0 + 2, x1 - 2, { sides: 'nws' })
}
// Alles östlich und südlich des Hofs, 1986 am Tag und in der Nacht
export function plant(b, era) {
  const night = era === 1, lit = night ? .9 : 0
  coarse(b, 7, () => {
    skin(b, night)
    if (!night) {
      b.plane(-36, -36, 36, 36, 49, 'asphalt', { color: '#4a4845', cell: 14 }); hallTop(b, -34, 36)
      for (const [a, c, d, e] of [[-36, -36, 36, -36], [-36, -36, -36, 36]]) { b.box(min(a, d) - .2, 49, min(c, e) - .2, max(a, d) + .2, 50, max(c, e) + .2, 'plaster', { color: C.rib, cell: 14 }) }
      railing(b, -35.6, -35.6, 35, -35.6, 50); railing(b, -35.6, -35.6, -35.6, 35, 50); railing(b, -33.7, -13.7, 35, -13.7, 71.6); railing(b, -33.7, -13.7, -33.7, 13.7, 71.6)
      for (const [x, z, w, h] of [[-28, -26, 5, 3.4], [-14, -29, 3, 2.2], [4, -25, 6, 3], [22, -28, 4, 4], [-27, 24, 5, 3], [-8, 27, 4, 4.5]]) { b.box(x - w / 2, 49, z - 2, x + w / 2, 49 + h, z + 2, 'plaster', { color: C.dark, flat: true }); b.cyl(x + w / 2 + 1.2, 49, z, 51.6 + h, .55, 8, 'sheet', { color: '#96958c' }) }
      for (const x of [-20, 4, 26]) b.box(x - 2, 71, -4, x + 2, 73.4, 4, 'plaster', { color: C.dark, flat: true })
      b.tube([[-30, 71, 10], [-30, 84, 10]], .12, 4, 'steel')
    }
    // Lüftungsbau mit Schornsteinfuß
    mass(b, 36, -31, 52, 31, 0, 57, { color: C.dark, ribColor: C.rib, sides: 'nsw', rib: .4, bay: 5, n: { bands: [[30, 32], [44, 46, 0, 99, lit]] } })
    b.lathe(44, 57, -2, [[7.4, 0], [6.2, 5]], 16, 'concrete', { color: C.dark }); stack(b, 44, -2, 150, 57, era)
    twin(b, 52, 124, night)
    // Zwischenbau und Maschinenhalle
    mass(b, -72, 36, 130, 53, 0, 39, { color: C.wall, ribColor: C.rib, sides: 'nws', rib: .4, n: { bands: [[12, 14.4, 0, 202], [22, 24.4], [32, 34.4, 0, 202, lit * .6]] }, w: { bands: [[12, 14.4], [22, 24.4], [32, 34.4]] } })
    mass(b, -72, 53, 640, 104, 0, 32.7, { color: C.tur, ribColor: C.rib, sides: 'w', rib: .55, bay: 6.4, w: { bands: [[10, 17, 2, 49, lit], [21.5, 28.5, 2, 49, lit * .7]], extra: () => { b.box(19, 0, 0, 32, 8.2, .3, 'sheet', { color: '#5d7480', faces: 'sewt', cell: 7 }); b.box(18.4, 8.2, 0, 32.6, 8.8, .9, 'plaster', { color: C.rib, flat: true }) } } })
    for (let i = 0; i < 12; i++) b.box(-60 + i * 18, 32, 60, -48 + i * 18, 35.4, 97, 'pane', { color: '#3a474b', flat: true, faces: 'nsewt' })
    railing(b, -72, 53, -72, 104, 32.8)
    // Westlicher Vorbau und Nordanbau
    mass(b, -50, 6, -36, 36, 0, 19, { color: C.dark, ribColor: C.rib, sides: 'nsw', rib: .35, bay: 5, w: { bands: [[3, 5.2], [9.5, 11.8, 0, 99, lit * .4], [15, 17]] } })
    mass(b, night ? 18 : -14, -58, 120, -36, 0, 14, { color: C.tur, ribColor: C.rib, sides: 'nw', rib: .35, bay: 6, n: { bands: [[2.4, 4.6, 0, 99, lit * .5], [8.6, 11.2]] }, w: { bands: [[8.6, 11.2]] } })
    if (!night) { b.box(-32, 0, -42, -20, 7, -36, 'plaster', { color: C.dark }); b.box(-29.5, 0, -42.06, -22.5, 5.4, -42, 'sheet', { ...f, color: '#53656a' }) }
    // Behälter vor der Westseite
    for (const z of [-24, -14, -4]) if (!night || z > -10) { b.cyl(-46, 0, z, 11.5, 3.9, 20, 'sheet', { color: '#b3b1a6' }); b.lathe(-46, 11.5, z, [[4.1, 0], [3.9, .3], [0, 1.4]], 20, 'sheet', { color: '#a2a096' }); b.lathe(-46, 9.6, z, [[3.93, 0], [3.93, .5]], 20, 'gloss', { color: '#a13c2c' }) }
    // Rohre und Leitern an der Westwand
    if (!night) { for (const z of [-30, -29]) b.tube([[-37, 0, z], [-37, 47, z], [-35, 50.5, z]], .35, 8, 'sheet', { color: '#a5a49a', cell: 30 }); for (const s of [-.35, .35]) b.box(-37, 1, 2 + s, -36.9, 51, 2.08 + s, 'plain', { ...f, color: '#77746b' }); for (let i = 0; i < 9; i++) b.box(-37.6, 5 + i * 5.2, 1.2, -36, 5.12 + i * 5.2, 3, 'tread', { ...f, color: '#77746b' }) }
  })
}
// Trümmerkegel an der Nordwestecke
export const pile = (x, z) => {
  const c = (a, d, h, r) => h * max(0, 1 - hypot(x - a, (z - d) * .95) / r) ** 1.25
  const v = max(c(-12, -20, 21, 40), c(-2, -42, 13, 34), c(-40, -20, 12, 30), c(-26, -44, 9, 34))
  return v <= 0 ? 0 : max(0, v * (.72 + .5 * noise(x * .16, z * .16, 4)) + (noise(x * .5, z * .5, 5) - .5) * 1.6 * min(1, v * .5) - .15)
}
export function ruin(b) {
  coarse(b, 6.2, () => {
    // Offene Räume: Decken, Rückwände und Stützen neben der Lücke
    const wall = ['#8f8a7c', '#7d8876', '#98907f', '#6f7674'], soot = (x, y, z, c) => { const d = clamp(1.25 - hypot(x + 14, y - 34, z + 14) / 46), v = parseInt(c.slice(1), 16), t = 1 - d * .6; return [(v >> 16) * t, (v >> 8 & 255) * t, (v & 255) * t] }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < K; k++) {
      if (gone(i, k, j)) continue
      const x = X0 + i * W, z = Z0 + j * W, y = k * F, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, c]) => i + a >= 0 && j + c >= 0 && i + a < N && j + c < N && gone(i + a, k, j + c)), up = gone(i, k + 1, j)
      if (up) b.box(x, y + F - .4, z, x + W, y + F, z + W, 'concrete', { color: soot(x, y, z, '#857f73'), faces: k === K - 1 ? 't' : 'nsewtb', cell: 6.2 })
      if (!dirs.length) continue
      const e = hash(i, j, k + 20) * 2.2, q = o => { const [a, c] = dirs[0]; return [x + max(0, a) * o - (a < 0 ? o : 0), z + max(0, c) * o - (c < 0 ? o : 0)] }, [dx, dz] = q(e)
      b.box(dx, y - .4, dz, dx + W, y, dz + W, 'concrete', { color: soot(x, y, z, '#8b8578') }) // ragt unregelmäßig in die Lücke
      for (const [a, c] of dirs) {
        const col = soot(x, y, z, wall[hash(i, k, j) * 4 | 0])
        if (hash(i, j, k + 40) < .8) a ? b.quad(...(a > 0 ? [[x + .2, y, z + W], [x + .2, y, z], [x + .2, y + F, z], [x + .2, y + F, z + W]] : [[x + W - .2, y, z], [x + W - .2, y, z + W], [x + W - .2, y + F, z + W], [x + W - .2, y + F, z]]), 'peel', { color: col }) : b.quad(...(c > 0 ? [[x, y, z + .2], [x + W, y, z + .2], [x + W, y + F, z + .2], [x, y + F, z + .2]] : [[x + W, y, z + W - .2], [x, y, z + W - .2], [x, y + F, z + W - .2], [x + W, y + F, z + W - .2]]), 'peel', { color: col })
        for (const s of [0, 1]) { const px = a ? x + max(0, a) * W : x + s * W, pz = c ? z + max(0, c) * W : z + s * W; b.box(px - .35, y - .4, pz - .35, px + .35, y + F - .4 - (hash(i + s, j, k) < .2 ? 3 : 0), pz + .35, 'concrete', { color: soot(x, y, z, '#99927f'), faces: 'nsew', cell: 6.2 }) }
        if (hash(i, j, k + 60) < .5) b.detail(1, () => { for (let r = 0; r < 4; r++) { const h = hash(i * 4 + r, j, k), px = a ? x + max(0, a) * W + a * e : x + (r + h) * 1.4, pz = c ? z + max(0, c) * W + c * e : z + (r + h) * 1.4, l = 1.2 + h * 2.5; b.tube([[px, y - .2, pz], [px + a * l * .6, y - .3 - h, pz + c * l * .6], [px + a * l * .8, y - .8 - h * 2, pz + c * l * .8]], .06, 3, 'rust', { color: '#4a3328' }) } })
      }
    }
    // Reste der Halle: Ostwand, einzelne Stützen, gestürzte Binder
    for (let j = 0; j < 14; j++) for (let k = 0; k < 7; k++) if (hash(j, k, 71) > .12 + max(0, k - 3 - noise(j * .4, 0, 8) * 4) * .5) b.box(35.4, 49.6 + k * 3.1, -14 + j * 2, 35.9, 52.7 + k * 3.1, -12 + j * 2, 'panels', { flat: true, vary: .15, color: '#7a7365' })
    for (let i = 0; i < 6; i++) { const h = 3 + hash(i, 3, 80) * 13; b.bar([-10 + i * 8, 49.4, 14], [-10 + i * 8 + (hash(i, 1, 81) - .5) * 5, 49.6 + h, 13 - hash(i, 2, 82) * 4], .8, .6, 'concrete', { color: '#6e685d', flat: true }) }
    for (const [a, c] of [[[34, 58, -8], [-6, 27, -20]], [[32, 53, 4], [-14, 24, 2]], [[14, 48, 12], [-24, 21, -8]], [[-34, 38, 10], [-22, 14, -24]]]) b.truss(a, c, 2.6, 10, 'rust', { t: .34, color: '#3f2f28', flat: true })
    // Reaktorschacht und innere Wände als dunkle Masse
    b.box(-6, 0, -9, 12, 26, 9, 'concrete', { color: '#5a544b' }); b.box(-24, 0, 8, 12, 33, 14, 'concrete', { color: '#6a6458' }); b.box(12, 0, -20, 18, 37, 14, 'concrete', { color: '#625c51' })
    b.frame({ x: 4, y: 28, z: 0, rz: 1.25, rx: .1 }, () => b.cyl(0, -1.2, 0, 1.4, 8.4, 24, 'rust', { color: '#4b3a30' })) // hochkant stehender Reaktordeckel
    b.finer(4, () => heap(b, -72, -80, 34, 24, 3.2, pile, 'debris', { color: '#837b6d' }))
  })
  // Glut im Inneren
  const R = (a, c) => b.range(a, c); b.chunk = 1e5
  for (let i = 0; i < 46; i++) { const x = R(-22, 8), z = R(-26, 8), y = max(pile(x, z), abs(z) < 9 && x > -6 ? 26 : 0); b.block(x, y - .3, z, R(.6, 2.6), R(.4, 1.3), R(.6, 2.4), 'debris', { flat: true, ry: R(0, 3), rx: R(-.4, .4), color: b.pick(['#ff5a16', '#ff7a22', '#d83a0c']), glow: R(2, 7) }) }
  b.chunk = 64
  // Brocken: groß und überall sichtbar, klein nur in der Nähe
  const col = ['#a8a090', '#8c8475', '#6d665b', '#b5ad9d', '#544e46', '#7a4a34'], put = (n, r0, r1, wide) => { const l = []; let g = 0; while (l.length < n && g++ < n * 9) { const x = R(-76, 30), z = R(-84, 16), h = pile(x, z); if (h < (wide ? -1 : .2) || wide && (h > 3 || hypot(x + 24, z + 30) > R(30, 68))) continue; const s = R(r0, r1); l.push([x, h + s * .1, z, R(0, TAU), s, b.pick(col)]) } return l }
  const slab = v => m => m.frame({ rx: [.35, -.5, .8, .15][v], rz: [.3, -.4, .2, -.7][v] }, () => { const o = { flat: true, color: '#ffffff' }
    if (v === 0) { m.box(-1.5, -.15, -1, 1.5, .15, 1, 'panels', o); m.tube([[1.4, 0, .5], [2, .1, .6], [2.3, .5, .5]], .035, 3, 'rust', { color: '#5a3a2a' }) }
    if (v === 1) { m.box(-.9, -.4, -.6, .5, .4, .6, 'debris', o); m.box(.2, -.3, -.4, 1.1, .3, .7, 'debris', o) }
    if (v === 2) m.box(-2.1, -.22, -.22, 2.1, .22, .22, 'concrete', o)
    if (v === 3) { m.box(-1, -.1, -1.4, 1, .1, 1.1, 'panels', o); m.box(-.95, .1, .4, -.4, .4, .9, 'debris', o) } })
  for (let v = 0; v < 3; v++) b.instance('brocken' + v, slab(v), put(110, .9, 2.4), { solid: false }); b.detail(1, () => { for (const v of [0, 1]) b.instance('schutt' + v, slab(v), [...put(190, .3, .9), ...put(80, .2, .8, true)], { solid: false }) })
}
// Neue Schutzhülle: 257 m Spannweite, 162 m lang, 108 m hoch. Westwand bei x = -82.
export const HX = -82
export function arch(b) {
  const zc = 6, A = 128.5, H = 108, L = 162, prof = t => { const a = PI * t, c = cos(a), s = sin(a); return [zc - A * Math.sign(c) * abs(c) ** .92, H * max(0, s) ** .9] }, top = z => { const c = clamp(abs(z - zc) / A) ** (1 / .92); return H * sqrt(max(0, 1 - c * c)) ** .9 }
  const rib = '#57646d'
  coarse(b, 14, () => {
    // Stirnwand: Kassetten zwischen senkrechten Trägern
    const n = 40, w = 2 * A / n, rows = 12
    for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) {
      const e0 = i % 4 ? .18 : .32, e1 = (i + 1) % 4 ? .18 : .32, z0 = zc - A + i * w + e0, z1 = zc - A + (i + 1) * w - e1, y = j ? j * rows + .32 : 2.62, Y = (j + 1) * rows - .32, a = max(y + .02, min(Y, top(z0))), c = max(y + .02, min(Y, top(z1))); if (max(a, c) <= y + .05) continue // Eckpunkte liegen frei neben den Trägern, sonst bliebe das gebackene Licht schwarz
      const t = 1 + (hash(i, j, 90) - .5) * .2, C1 = [140 * t, 156 * t, 168 * t]
      b.quad([HX, y, z0], [HX, y, z1], [HX, max(y, c), z1], [HX, max(y, a), z0], 'plain', { color: C1, cell: 3.2 })
    }
    for (let i = 0; i < n; i++) { const z0 = zc - A + i * w, z1 = z0 + w, X = HX + .1; b.quad([X, 2.6, z0], [X, 2.6, z1], [X, max(2.62, top(z1)), z1], [X, max(2.62, top(z0)), z0], 'plain', { color: '#8c9ca8', cell: 9 }) } // Rückblech schließt die Zwickel am Bogen
    for (let i = 1; i < n; i++) { const z = zc - A + i * w, h = top(z); b.box(HX - (i % 4 ? .35 : .8), 0, z - (i % 4 ? .16 : .3), HX, h - .4, z + (i % 4 ? .16 : .3), 'plain', { color: rib, faces: 'nsw', cell: 18 }) }
    for (let j = 1; j < 9; j++) { const h = j * rows; let q = zc; while (top(q) > h) q += .5; const d = q - zc - .8; b.box(HX - .6, h - .3, zc - d, HX, h + .3, zc + d, 'plain', { color: rib, faces: 'wtb', cell: 18 }) }
    b.detail(3, () => { for (let i = 1; i < n * 4; i++) if (i % 4) { const z = zc - A + i * w / 4; b.box(HX - .09, 2.6, z - .09, HX, top(z) - .5, z + .09, 'plain', { color: '#8494a0', faces: 'nsw', flat: true }) } }) // Stehfalze
    // Mantel mit Nähten, dazu der kräftige Rand
    const m = 44, R = Array.from({ length: m + 1 }, (_, i) => prof(i / m))
    for (let i = 0; i < m; i++) { const [z0, y0] = R[i], [z1, y1] = R[i + 1]; if (i < 26) for (let k = 0; k < 7; k++) { const t = 1 + (hash(i, k, 91) - .5) * .1; b.quad([HX + L * (k + 1) / 7, y0, z0], [HX + L * k / 7, y0, z0], [HX + L * k / 7, y1, z1], [HX + L * (k + 1) / 7, y1, z1], 'plain', { color: [142 * t, 157 * t, 168 * t], cell: 24 }) }
      const nz = (z0 + z1) / 2 - zc, ny = (y0 + y1) / 2, l = hypot(nz, ny * 1.3), o = 1.3, e = ([z, y], s) => [z + (z - zc) / hypot(z - zc, y * 1.3) * s, y + y * 1.3 / hypot(z - zc, y * 1.3) * s], a = e(R[i], o), c = e(R[i + 1], o), d = R[i], g = R[i + 1], p = { color: '#94a2ab', flat: true }
      b.quad([HX - 3.2, d[1], d[0]], [HX - 3.2, g[1], g[0]], [HX - 3.2, c[1], c[0]], [HX - 3.2, a[1], a[0]], 'plain', { ...p, double: true }); b.quad([HX, a[1], a[0]], [HX - 3.2, a[1], a[0]], [HX - 3.2, c[1], c[0]], [HX, c[1], c[0]], 'plain', p); b.quad([HX - 3.2, d[1], d[0]], [HX, d[1], d[0]], [HX, g[1], g[0]], [HX - 3.2, g[1], g[0]], 'plain', { ...p, color: '#6f7a80' })
    }
    // Fuß: Betonbalken und Fahrwerk
    b.box(HX - 5, 0, -126, 82, 2.2, -119, 'concrete', { color: '#a5a298', solid: true }); b.box(HX - 5, 0, 131, 82, 2.2, 138, 'concrete', { color: '#a5a298' })
    b.box(HX - .5, 0, -118, HX, 2.6, 130, 'concrete', { color: '#9b988e', faces: 'wt' })
  })
}
