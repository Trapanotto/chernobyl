// Baukasten für alle Orte. Läuft im Worker und beim Vorberechnen des Lichts in Node.
// Reihenfolge und Anzahl der Eckpunkte sind je Ort und Zeit fest, denn das
// gebackene Licht wird über den Eckpunktindex zugeordnet.
import { sin, cos, PI, TAU, clamp, hypot, floor, min, max, abs, norm, cross, random, mix } from '../math.js'
import { list, names, id, layerOf, passOf, hex } from '../materials.js'

const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
const compose = (a, b) => { // 3x4 zeilenweise
  const o = new Array(12)
  for (let r = 0; r < 12; r += 4) for (let c = 0; c < 4; c++)
    o[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c] + (c === 3 ? a[r + 3] : 0)
  return o
}
const pose = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }) => {
  const [a, b, c, d, e, f] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)]
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s]
  // Ry * Rx * Rz
  return [(c * e + d * b * f) * sx, (-c * f + d * b * e) * sy, d * a * sz, x,
    a * f * sx, a * e * sy, -b * sz, y,
    (-d * e + c * b * f) * sx, (d * f + c * b * e) * sy, c * a * sz, z]
}

class Bucket {
  constructor(pass, detail) {
    this.pass = pass; this.detail = detail; this.n = 0; this.i = []
    this.p = []; this.q = []; this.c = []; this.t = []
  }
}

export class Builder {
  constructor(zone, era, { chunk = 24, cell = 2 } = {}) {
    this.zone = zone; this.era = era; this.chunk = chunk; this.cell = cell
    this.rnd = random(zone.length * 7919 + zone.charCodeAt(0) * 31 + era * 101 + 7)
    this.M = IDENT; this.level = 0; this.buckets = new Map(); this.target = null
    this.solids = []; this.ramps = []; this.lamps = []; this.fx = []; this.signs = []
    this.traces = []; this.exits = []; this.spawns = {}; this.instances = []; this.parts = []
    this.trees = []; this.meadows = []; this.scene = { box: null, mirror: null }
    this.bounds = [-100, -100, 100, 100]
  }
  // --- Zustand ---
  at(x, y, z, ry, fn) { return this.frame({ x, y, z, ry }, fn) }
  frame(p, fn) { const k = this.M; this.M = compose(k, pose(p)); try { return fn(this) } finally { this.M = k } }
  detail(level, fn) { const k = this.level; this.level = level; try { return fn(this) } finally { this.level = k } }
  finer(cell, fn) { const k = this.cell; this.cell = cell; try { return fn(this) } finally { this.cell = k } }
  pick(a) { return a[floor(this.rnd() * a.length)] }
  range(a, b) { return a + (b - a) * this.rnd() }
  point(x, y, z) { const m = this.M; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]] }
  dir(x, y, z) { const m = this.M; return norm([m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]) }

  // --- Ausgabe: Punkte (Weltkoordinaten), Normale, uv und Dreiecke eines Flächenstücks ---
  emit(points, normals, uvs, tris, mat, o = {}) {
    const m = id[mat]
    if (m === undefined) throw Error('Unbekanntes Material ' + mat)
    let cx = 0, cz = 0
    for (const p of points) { cx += p[0]; cz += p[2] }
    cx = floor(cx / points.length / this.chunk); cz = floor(cz / points.length / this.chunk)
    const map = this.target || this.buckets, key = this.target ? passOf[m] + '' : passOf[m] + '|' + this.level + '|' + cx + '|' + cz
    let b = map.get(key)
    if (!b) map.set(key, b = new Bucket(passOf[m], this.level))
    const col = hex(o.color || list[mat][5]), glow = floor(clamp((o.glow || 0) / 8) * 255 + .5), base = b.n
    const jitter = o.vary ? 1 + (this.rnd() - .5) * o.vary : 1
    const C = col.map(v => clamp(v * jitter, 0, 255) | 0)
    points.forEach((p, i) => {
      const n = normals.length === 1 ? normals[0] : normals[i], uv = uvs ? uvs[i] : [0, 0]
      b.p.push(p[0], p[1], p[2])
      b.q.push(n[0] * 127, n[1] * 127, n[2] * 127, m)
      b.c.push(C[0], C[1], C[2], glow)
      b.t.push(uv[0], uv[1])
    })
    for (const t of tris) b.i.push(base + t)
    b.n += points.length
  }
  // Viereck a→b (u) und a→d (v), Normale u×v. Wird für das Licht unterteilt.
  quad(a, b, c, d, mat, o = {}) {
    const A = this.point(...a), B = this.point(...b), C = this.point(...c), D = this.point(...d)
    const U = B.map((v, i) => v - A[i]), V = D.map((v, i) => v - A[i])
    const lu = max(hypot(...U), hypot(...C.map((v, i) => v - D[i]))), lv = max(hypot(...V), hypot(...C.map((v, i) => v - B[i])))
    if (lu < 1e-5 || lv < 1e-5) return
    const cell = o.cell || this.cell, nu = o.flat ? 1 : clamp(Math.round(lu / cell), 1, 64), nv = o.flat ? 1 : clamp(Math.round(lv / cell), 1, 64)
    let n = norm(cross(U, V))
    if (!(hypot(...n) > .5)) n = norm(cross(C.map((v, i) => v - B[i]), C.map((v, i) => v - D[i])))
    const [u0, v0] = o.uv || [0, 0], [us, vs] = o.uvSize || [lu, lv]
    const P = [], T = [], I = []
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv
      P.push(A.map((_, k) => mix(mix(A[k], B[k], s), mix(D[k], C[k], s), t)))
      T.push([u0 + us * s, v0 + vs * t])
      if (i < nu && j < nv) { const e = j * (nu + 1) + i; I.push(e, e + 1, e + nu + 2, e, e + nu + 2, e + nu + 1) }
    }
    this.emit(P, [n], T, I, mat, o)
    if (o.double) { this.emit(P, [n.map(v => -v)], T, I.slice().reverse(), mat, o) }
  }
  // Quader zwischen zwei Ecken. faces: Auswahl aus 'nsewtb' (Nord −z, Süd +z, Ost +x, West −x, oben, unten).
  box(x0, y0, z0, x1, y1, z1, mat, o = {}) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0]
    const f = o.faces || 'nsewtb', top = o.top || mat, q = (a, b, c, d, uv, m = mat) => this.quad(a, b, c, d, m, { ...o, uv, ...(m !== mat && o.topColor ? { color: o.topColor } : m !== mat ? { color: undefined } : {}) })
    if (f.includes('s')) q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0])
    if (f.includes('n')) q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [-x1, y0])
    if (f.includes('e')) q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [-z1, y0])
    if (f.includes('w')) q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [z0, y0])
    if (f.includes('t')) q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [x0, -z1], top)
    if (f.includes('b')) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, z0])
    if (o.solid) this.solid(x0, y0, z0, x1, y1, z1)
  }
  // Quader über Mittelpunkt der Grundfläche, optional gedreht.
  block(x, y, z, w, h, d, mat, o = {}) { this.frame({ x, y, z, ry: o.ry || 0, rx: o.rx || 0, rz: o.rz || 0 }, () => this.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, mat, o)) }
  plane(x0, z0, x1, z1, y, mat, o = {}) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], mat, { uv: [x0, -z1], ...o }) }
  ceiling(x0, z0, x1, z1, y, mat, o = {}) { this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], mat, { uv: [x0, z0], ...o }) }
  // Wand von (x0,z0) nach (x1,z1), Dicke t nach beiden Seiten. holes: [{u0,u1,v0,v1}] in Metern
  // entlang der Wand und absoluter Höhe über y0. Laibungen entstehen automatisch.
  // Öffnungen ab dem Boden und höher als 1,9 m sind begehbar.
  wall(x0, z0, x1, z1, y0, y1, t, mat, o = {}) {
    const len = hypot(x1 - x0, z1 - z0), H = y1 - y0
    if (len < 1e-4) return
    this.frame({ x: x0, y: y0, z: z0, ry: Math.atan2(-(z1 - z0), x1 - x0) }, () => {
      const holes = (o.holes || []).map(h => ({ ...h, u0: clamp(h.u0, 0, len), u1: clamp(h.u1, 0, len), v0: clamp(h.v0, 0, H), v1: clamp(h.v1, 0, H) })).filter(h => h.u1 - h.u0 > .01 && h.v1 - h.v0 > .01)
      const U = [...new Set([0, len, ...holes.flatMap(h => [h.u0, h.u1])])].sort((a, b) => a - b)
      const h2 = t / 2, back = o.back || mat, bo = { ...o, color: o.backColor || (o.back ? undefined : o.color) }
      const panel = (u0, u1, v0, v1) => {
        this.quad([u0, v0, h2], [u1, v0, h2], [u1, v1, h2], [u0, v1, h2], mat, { ...o, uv: [u0, v0 + y0] })
        this.quad([u1, v0, -h2], [u0, v0, -h2], [u0, v1, -h2], [u1, v1, -h2], back, { ...bo, uv: [-u1, v0 + y0] })
      }
      // Spalten mit gleicher Lochbelegung zusammenfassen
      const cols = []
      for (let i = 0; i + 1 < U.length; i++) {
        const a = U[i], b = U[i + 1], mid = (a + b) / 2
        const cut = holes.filter(h => h.u0 <= mid && h.u1 >= mid).sort((p, q) => p.v0 - q.v0), sig = cut.map(h => h.v0 + ':' + h.v1).join()
        const last = cols.at(-1)
        if (last && last.sig === sig && !sig) last.b = b; else cols.push({ a, b, cut, sig })
      }
      for (const { a, b, cut } of cols) {
        let v = 0
        for (const h of cut) { if (h.v0 > v + 1e-4) panel(a, b, v, h.v0); v = max(v, h.v1) }
        if (v < H - 1e-4) panel(a, b, v, H)
        if (o.solid !== false) { const open = cut.find(h => h.v0 < .35 && h.v1 - h.v0 > 1.9); if (open) { if (open.v1 < H) this.solid(a, open.v1, -h2, b, H, h2) } else this.solid(a, 0, -h2, b, H, h2) }
      }
      const rm = o.reveal || mat, ro = { ...o, flat: true, color: o.revealColor || (o.reveal ? undefined : o.color) }
      for (const h of holes) {
        const { u0, u1, v0, v1 } = h
        this.quad([u0, v0, h2], [u0, v0, -h2], [u0, v1, -h2], [u0, v1, h2], rm, ro)
        this.quad([u1, v0, -h2], [u1, v0, h2], [u1, v1, h2], [u1, v1, -h2], rm, ro)
        if (v0 > .01) this.quad([u0, v0, h2], [u1, v0, h2], [u1, v0, -h2], [u0, v0, -h2], rm, ro)
        if (v1 < H - .01) this.quad([u0, v1, -h2], [u1, v1, -h2], [u1, v1, h2], [u0, v1, h2], rm, ro)
        if (h.pane) { this.quad([u0, v0, 0], [u1, v0, 0], [u1, v1, 0], [u0, v1, 0], h.pane, { color: h.paneColor, flat: true, double: true }); if (o.solid !== false && v0 < 1.5) this.solid(u0, v0, -.05, u1, v1, .05) }
      }
      if (!o.noTop) this.quad([0, H, h2], [len, H, h2], [len, H, -h2], [0, H, -h2], mat, { ...o, uv: [0, 0] })
      this.quad([0, 0, -h2], [0, 0, h2], [0, H, h2], [0, H, -h2], mat, { ...o, uv: [0, y0] })
      this.quad([len, 0, h2], [len, 0, -h2], [len, H, -h2], [len, H, h2], mat, { ...o, uv: [0, y0] })
    })
  }
  // Drehkörper um y: profile [[r,y],...] von unten nach oben.
  lathe(x, y, z, profile, sides, mat, o = {}) {
    const P = [], N = [], T = [], I = [], a0 = o.from || 0, a1 = o.to ?? TAU, w = sides + 1
    let run = 0
    profile.forEach(([r, h], j) => {
      const p = profile[max(0, j - 1)], q = profile[min(profile.length - 1, j + 1)]
      const nx = q[1] - p[1], ny = p[0] - q[0], l = hypot(nx, ny) || 1
      if (j) run += hypot(r - p[0], h - p[1])
      for (let i = 0; i <= sides; i++) {
        const a = a0 + (a1 - a0) * i / sides, s = sin(a), c = cos(a)
        P.push(this.point(x + s * r, y + h, z + c * r)); N.push(this.dir(s * nx / l, ny / l, c * nx / l)); T.push([a * max(r, .2), run])
        if (i < sides && j < profile.length - 1) { const e = j * w + i; I.push(e, e + 1, e + w + 1, e, e + w + 1, e + w) }
      }
    })
    this.emit(P, o.inside ? N.map(n => n.map(v => -v)) : N, T, o.inside ? I.reverse() : I, mat, o)
  }
  cyl(x, y0, z, y1, r, sides, mat, o = {}) {
    const r1 = o.r1 ?? r, h = y1 - y0, seg = o.flat ? 1 : clamp(Math.round(h / (o.cell || this.cell * 2)), 1, 24)
    this.lathe(x, y0, z, Array.from({ length: seg + 1 }, (_, i) => [mix(r, r1, i / seg), h * i / seg]), sides, mat, o)
    if (o.cap !== false) this.disc(x, y1, z, r1, sides, mat, o)
    if (o.solid) this.solid(x - r * .9, y0, z - r * .9, x + r * .9, y1, z + r * .9)
  }
  disc(x, y, z, r, sides, mat, o = {}) {
    const P = [this.point(x, y, z)], T = [[0, 0]], I = [], s = o.down ? -1 : 1
    for (let i = 0; i <= sides; i++) { const a = i / sides * TAU; P.push(this.point(x + sin(a) * r, y, z + cos(a) * r)); T.push([sin(a) * r, cos(a) * r]); if (i < sides) o.down ? I.push(0, i + 2, i + 1) : I.push(0, i + 1, i + 2) }
    this.emit(P, [this.dir(0, s, 0)], T, I, mat, o)
  }
  sphere(x, y, z, r, mat, o = {}) {
    const n = o.seg || 6, from = o.half ? 0 : -PI / 2, Q = []
    for (let i = 0; i <= n; i++) { const a = mix(from, PI / 2, i / n); Q.push([cos(a) * r, sin(a) * r * (o.flatten || 1)]) }
    this.lathe(x, y, z, Q, o.sides || n * 2, mat, o)
  }
  // Rohr entlang von Punkten. Ecken werden auf Gehrung verbunden.
  tube(pts, r, sides, mat, o = {}) {
    const W = pts.map(p => this.point(...p)), P = [], N = [], T = [], I = [], w = sides + 1
    const D = W.map((p, i) => norm((W[i + 1] || p).map((v, k) => v - (W[i - 1] || p)[k])))
    let up = abs(D[0][1]) > .9 ? [1, 0, 0] : [0, 1, 0], run = 0
    W.forEach((p, j) => {
      const d = D[j], a = norm(cross(up, d)), b = cross(d, a); up = b
      let k = 1
      if (j && j < W.length - 1) { const e = norm(p.map((v, i) => v - W[j - 1][i])); k = min(2.5, 1 / max(.3, abs(e[0] * d[0] + e[1] * d[1] + e[2] * d[2]))) }
      if (j) run += hypot(...p.map((v, i) => v - W[j - 1][i]))
      const R = (Array.isArray(r) ? r[j] : r) * (k > 1.05 ? 1 + (k - 1) * .6 : 1)
      for (let i = 0; i <= sides; i++) {
        const t = i / sides * TAU, n = a.map((v, q) => v * cos(t) + b[q] * sin(t))
        P.push(p.map((v, q) => v + n[q] * R)); N.push(n); T.push([t * max(R, .05), run])
        if (i < sides && j < W.length - 1) { const e = j * w + i; I.push(e, e + 1, e + w + 1, e, e + w + 1, e + w) }
      }
    })
    this.emit(P, N, T, I, mat, o)
    if (o.cap) for (const e of [0, W.length - 1]) {
      const n = D[e].map(v => e ? v : -v), Q = [W[e]], t = [[0, 0]], J = []
      for (let i = 0; i <= sides; i++) { Q.push(P[e * w + i]); t.push([0, 0]); if (i < sides) e ? J.push(0, i + 1, i + 2) : J.push(0, i + 2, i + 1) }
      this.emit(Q, [n], t, J, mat, o)
    }
  }
  bar(a, b, w, h, mat, o = {}) { // Kantholz oder Träger zwischen zwei Punkten
    const d = b.map((v, i) => v - a[i]), l = hypot(...d)
    this.frame({ x: a[0], y: a[1], z: a[2], ry: Math.atan2(d[0], d[2]), rx: -Math.asin(clamp(d[1] / l, -1, 1)) }, () => this.box(-w / 2, -h / 2, 0, w / 2, h / 2, l, mat, o))
  }
  // Fachwerkträger mit Diagonalen.
  truss(a, b, h, n, mat, o = {}) {
    const t = o.t || .12, L = (p, k) => p.map((v, i) => v + (b[i] - a[i]) * k), up = p => [p[0], p[1] + h, p[2]]
    this.bar(a, b, t, t, mat, o); this.bar(up(a), up(b), t, t, mat, o)
    for (let i = 0; i < n; i++) { const p = L(a, i / n), q = L(a, (i + 1) / n); i & 1 ? this.bar(up(p), q, t * .7, t * .7, mat, { flat: true, ...o }) : this.bar(p, up(q), t * .7, t * .7, mat, { flat: true, ...o }) }
  }
  // Vieleck [x,z,...] oder [[x,z],...] in der Ebene, beliebige Umlaufrichtung, auch nicht konvex.
  poly(pts, y, mat, o = {}) {
    const q = flat2(pts), I = earcut(q), P = q.map(p => this.point(p[0], y, p[1]))
    if (!o.down) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]
    this.emit(P, [this.dir(0, o.down ? -1 : 1, 0)], q.map(p => [p[0], -p[1]]), I, mat, o)
  }
  // Wie poly, aber gleichmäßig unterteilt. Für große Böden mit gebackenem Licht.
  field(pts, y, mat, o = {}) {
    const q = flat2(pts), xs = q.map(p => p[0]), zs = q.map(p => p[1]), c = o.cell || this.cell * 2
    const x0 = min(...xs), x1 = max(...xs), z0 = min(...zs), z1 = max(...zs), nx = max(1, Math.ceil((x1 - x0) / c)), nz = max(1, Math.ceil((z1 - z0) / c))
    const dx = (x1 - x0) / nx, dz = (z1 - z0) / nz
    // Streifenweise ausgeben, damit die Kacheln zu ihren Abschnitten passen
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const cell = clip(q, x0 + i * dx, z0 + j * dz, x0 + (i + 1) * dx, z0 + (j + 1) * dz)
      if (cell.length < 3) continue
      const I = cell.length === 4 ? [0, 1, 2, 0, 2, 3] : earcut(cell)
      const P = cell.map(p => this.point(p[0], y + (o.bump ? o.bump(p[0], p[1]) : 0), p[1]))
      const area = signed(cell) ; const T = []
      if (cell.length === 4) { for (let k = 0; k < 6; k += 3) area > 0 ? T.push(I[k], I[k + 2], I[k + 1]) : T.push(I[k], I[k + 1], I[k + 2]) }
      else for (let k = 0; k < I.length; k += 3) T.push(I[k], I[k + 2], I[k + 1])
      this.emit(P, [this.dir(0, 1, 0)], cell.map(p => [p[0], -p[1]]), T, mat, o)
    }
  }
  // Senkrechtes Prisma über einem Grundriss. skin(i, a, b, len) kann die Wand ersetzen.
  prism(pts, y0, y1, mat, o = {}) {
    let q = flat2(pts); if (signed(q) > 0) q = q.slice().reverse()
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], len = hypot(b[0] - a[0], b[1] - a[1])
      if (len < .05) return
      if (!o.skin || o.skin(i, a, b, len) !== true) this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat, { ...o, uv: [0, y0] })
    })
    if (o.roof !== false) this.poly(q, y1, o.roof || mat, { ...o, color: o.roofColor || (o.roof ? undefined : o.color) })
    if (o.solid) this.solidPoly(q, y0, y1)
  }
  // Treppe von (x,z) in Blickrichtung ry (0 = nach −z) mit n Stufen; liefert die Oberkante.
  stairs(x, y, z, ry, w, n, rise, run, mat, o = {}) {
    this.at(x, y, z, ry, () => {
      for (let i = 0; i < n; i++) o.open ? this.box(-w / 2, rise * (i + 1) - .05, -run * (i + 1), w / 2, rise * (i + 1), -run * i, mat, { flat: true, ...o, solid: false })
        : this.box(-w / 2, 0, -run * (i + 1), w / 2, rise * (i + 1), -run * i, mat, { flat: true, ...o, faces: 'sewt', solid: false })
      this.ramp(-w / 2, 0, w / 2, -run * n, 0, rise * n)
    })
    return y + n * rise
  }
  // Geländer entlang eines Linienzugs auf Höhe y.
  rail(pts, y, mat, o = {}) {
    const h = o.h || 1.05, r = o.r || .022, step = o.step || 1.6, c = { color: o.color }, sides = o.sides || 5
    const top = pts.map(p => [p[0], (p[2] ?? y) + h, p[1]])
    this.tube(top, r * 1.25, sides, mat, c); this.tube(top.map(p => [p[0], p[1] - h * .48, p[2]]), r * .8, 4, mat, c)
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / step))
      for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, Y = mix(a[2] ?? y, b[2] ?? y, t), X = mix(a[0], b[0], t), Z = mix(a[1], b[1], t); this.tube([[X, Y, Z], [X, Y + h, Z]], r, 4, mat, c) }
      if (o.solid !== false) this.frame({ x: a[0], z: a[1], ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }, () => this.solid(0, min(a[2] ?? y, b[2] ?? y), -.06, l, max(a[2] ?? y, b[2] ?? y) + h, .06))
    }
  }
  // Haufen aus kantigen Brocken. shape(x,z) -> Höhe des Haufens.
  rubble(x, z, r, n, o = {}) {
    const mats = o.mats || ['debris', 'concrete', 'panels'], y0 = o.y || 0
    for (let i = 0; i < n; i++) {
      const a = this.rnd() * TAU, k = Math.sqrt(this.rnd()), X = x + cos(a) * k * r, Z = z + sin(a) * k * r * (o.aspect || 1)
      const h = o.shape ? o.shape(X, Z) : (o.h || 0) * (1 - k * k), s = this.range(o.min || .15, o.max || .9) * (1 - k * .35)
      this.frame({ x: X, y: y0 + h - s * .15, z: Z, rx: this.range(-.6, .6), ry: this.rnd() * TAU, rz: this.range(-.6, .6) }, () => {
        const w = s, d = s * this.range(.5, 1.6), t = s * this.range(.15, .6)
        this.box(-w / 2, -t / 2, -d / 2, w / 2, t / 2, d / 2, this.pick(mats), { flat: true, vary: .3, color: o.color && this.pick([].concat(o.color)) })
      })
    }
  }

  // --- Begehen ---
  solid(x0, y0, z0, x1, y1, z1) { // gedrehter Quader in Weltkoordinaten
    const c = this.point((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m = this.M, s = hypot(m[0], m[4], m[8]) || 1
    this.solids.push(c[0], c[2], abs(x1 - x0) / 2 * s, abs(z1 - z0) / 2 * s, Math.atan2(-m[8], m[0]), c[1] - abs(y1 - y0) / 2 * s, c[1] + abs(y1 - y0) / 2 * s)
  }
  solidPoly(q, y0, y1) { // Außenkanten als dünne Wände, Oberseite über Hüllquader
    q = flat2(q)
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l > .05) this.frame({ x: a[0], z: a[1], ry: Math.atan2(-(b[1] - a[1]), b[0] - a[0]) }, () => this.solid(0, y0, -.15, l, y1, .15)) })
  }
  // Schräge oder ebene Lauffläche: Höhe y0 bei z0 bis y1 bei z1 (lokale Achsen).
  ramp(x0, z0, x1, z1, y0, y1) {
    const c = this.point((x0 + x1) / 2, 0, (z0 + z1) / 2), m = this.M
    this.ramps.push(c[0], c[2], abs(x1 - x0) / 2, abs(z1 - z0) / 2, Math.atan2(-m[8], m[0]), c[1] + (z1 > z0 ? y0 : y1), c[1] + (z1 > z0 ? y1 : y0))
  }
  floor(x0, z0, x1, z1, y) { this.ramp(x0, z0, x1, z1, y, y) }

  // --- Licht, Effekte, Beschriftung ---
  // Rechteckleuchte, strahlt nach unten (oder dir). power = Leuchtdichte der Fläche, ~2..14.
  lamp(x, y, z, o = {}) {
    const { w = 1.2, d = .3, color = '#ffe9c8', power = 6, halo = .6, dir = [0, -1, 0], visible = true, range = 40 } = o
    this.lamps.push({ p: this.point(x, y, z), n: this.dir(...dir), u: this.dir(1, 0, 0), w, d, color: hex(color).map(v => (v / 255) ** 2 * power), range })
    if (visible) this.box(x - w / 2, y, z - d / 2, x + w / 2, y + .06, z + d / 2, 'plain', { color, glow: min(8, power * .7), flat: true })
    if (halo) this.fx.push({ kind: 0, p: this.point(x, y - .05, z), size: halo * max(w, d, .6) * 1.6, color: hex(color), k: min(1, power / 10) })
  }
  // kind: 'halo' | 'fire' | 'smoke' | 'steam' | 'dust' | 'ember' | 'leaf' | 'snow'
  effect(kind, x, y, z, size, o = {}) { this.fx.push({ kind: ['halo', 'fire', 'smoke', 'steam', 'dust', 'ember', 'leaf', 'snow'].indexOf(kind), p: this.point(x, y, z), size, color: hex(o.color || '#ffffff'), k: o.k ?? 1 }) }
  // Schild: Mittelpunkt, Breite × Höhe, Blick nach +z des lokalen Rahmens (ry dreht).
  // spec: {text, fg, bg, font, weight, border, align, lines} oder {art:'name', ...}
  sign(x, y, z, w, h, spec, o = {}) {
    const key = JSON.stringify([spec, Math.round(w / h * 20)])
    let k = this.signs.findIndex(s => s.key === key)
    if (k < 0) k = this.signs.push({ key, spec, w, h }) - 1
    this.frame({ x, y, z, ry: o.ry || 0, rx: o.rx || 0, rz: o.rz || 0 }, () => {
      // u trägt den Schildindex im ganzzahligen Teil, die Atlaslage kennt nur der Hauptthread
      const A = [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]].map(p => this.point(...p))
      this.emit(A, [this.dir(0, 0, 1)], [[k * 4, 0], [k * 4 + 1, 0], [k * 4 + 1, 1], [k * 4, 1]], [0, 1, 2, 0, 2, 3], 'sign', { glow: o.glow || 0, color: o.color || '#ffffff' })
    })
  }
  // Lichtstrahl als additive Fläche (für Stufen ohne Volumenlicht). a,b Oberkante, dir Richtung, len Länge.
  shaft(a, b, dir, len, o = {}) {
    const e = p => p.map((v, i) => v + dir[i] * len)
    const P = [a, b, e(b), e(a)].map(p => this.point(...p))
    this.emit(P, [norm(cross(P[1].map((v, i) => v - P[0][i]), P[3].map((v, i) => v - P[0][i])))], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 2, 0, 2, 3], 'shaft', { color: o.color || '#ffd9a0', glow: o.k ?? .5 })
  }

  // --- Wiederholtes und Bewegtes ---
  mesh(fn) { // eigenständiges Netz in lokalen Koordinaten
    const keep = [this.target, this.M, this.level], map = this.target = new Map(); this.M = IDENT; this.level = 0
    try { fn(this) } finally { [this.target, this.M, this.level] = keep }
    return [...map.values()]
  }
  // list: [[x,y,z,ry,scale,tint?], ...] im aktuellen Rahmen. far: vereinfachtes Netz ab o.lod Metern.
  instance(name, fn, list, o = {}) {
    if (!list.length) return
    const solids = this.solids, add = []
    this.solids = []; const near = this.mesh(fn), own = this.solids; this.solids = []
    const far = o.far ? this.mesh(o.far) : null; this.solids = solids
    const items = list.map(([x, y, z, ry = 0, s = 1, tint = '#ffffff']) => {
      const m = compose(this.M, pose({ x, y, z, ry, s }))
      if (o.solid !== false) for (let i = 0; i < own.length; i += 7) { const k = this.M; this.M = m; const [cx, cz, hx, hz, r, y0, y1] = own.slice(i, i + 7); this.frame({ x: cx, z: cz, ry: r }, () => this.solid(-hx, y0, -hz, hx, y1, hz)); this.M = k }
      return { m, tint: hex(tint) }
    })
    this.instances.push({ name, near, far, lod: o.lod || 60, level: this.level, items })
  }
  // Bewegliches Teil. anim: {kind:'spin'|'sway'|'door', axis:[x,y,z], speed, amp, phase}
  part(name, x, y, z, fn, anim = {}) { this.parts.push({ name, m: compose(this.M, pose({ x, y, z, ry: anim.ry || 0 })), mesh: this.mesh(fn), anim }) }

  // --- Pflanzen ---
  tree(x, z, kind, h, o = {}) { const p = this.point(x, o.y || 0, z); this.trees.push({ kind, x: p[0], y: p[1], z: p[2], h, ry: this.rnd() * TAU, tint: o.tint ?? this.rnd(), v: floor(this.rnd() * 2) }); if (h > 3 && o.solid !== false) this.solid(x - .18, 0, z - .18, x + .18, 3, z + .18) }
  // Bewuchs: pts Vieleck, h Halmhöhe m, d Dichte 0..1, kind 0 Rasen, 1 hohes Gras, 2 Kräuter, 3 Schilf. d=0 räumt frei.
  meadow(pts, h, d, kind = 0) { this.meadows.push({ q: flat2(pts).map(p => { const w = this.point(p[0], 0, p[1]); return [w[0], w[2]] }), h, d, kind }) }

  // --- Spiel ---
  spawn(name, x, z, yaw = 0, pitch = 0, y) { this.spawns[name] = { x, z, y: y ?? 0, yaw, pitch } }
  trace(name, x, y, z, r = 2.2) { this.traces.push({ name, p: this.point(x, y, z), r }) }
  exit(to, spawn, x, y, z, r = 1.6) { this.exits.push({ to, spawn, p: this.point(x, y, z), r }) }
  env(o) { Object.assign(this.scene, o) }

  finishMesh(list) { return pack(list) }
  finish() {
    const order = [...this.buckets.values()].sort((a, b) => a.pass - b.pass || a.detail - b.detail)
    const out = pack(order)
    const inst = this.instances.map(g => {
      // Räumlich sortieren, damit ganze Gruppen außerhalb des Bildes entfallen
      const cell = 32, key = i => floor(i.m[3] / cell) * 4096 + floor(i.m[11] / cell)
      const items = g.items.map((v, i) => [key(v), i, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const near = pack(g.near), far = g.far && pack(g.far), R = max(1, ...radius(near))
      const data = new Float32Array(items.length * 12), tint = new Uint8Array(items.length * 4), runs = []
      items.forEach(([k, , v], i) => {
        data.set(v.m, i * 12); tint.set([...v.tint, 255], i * 4)
        const s = hypot(v.m[0], v.m[4], v.m[8]) * R, [x, y, z] = [v.m[3], v.m[7], v.m[11]]
        let r = runs.at(-1)
        if (!r || r.k !== k) runs.push(r = { k, from: i, n: 0, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] })
        r.n++;[x, y, z].forEach((c, a) => { r.b[a] = min(r.b[a], c - s); r.b[a + 3] = max(r.b[a + 3], c + s) })
      })
      return { name: g.name, near, far, lod: g.lod, level: g.level, count: items.length, data, tint, runs }
    })
    const parts = this.parts.map(p => ({ name: p.name, m: new Float32Array(p.m), anim: p.anim, mesh: pack(p.mesh) }))
    return {
      zone: this.zone, era: this.era, bounds: this.bounds, scene: this.scene, ...out, inst, parts, trees: this.trees,
      grass: mask(this.meadows, this.bounds), solids: new Float32Array(this.solids), ramps: new Float32Array(this.ramps),
      lamps: this.lamps, fx: this.fx, signs: this.signs.map(({ spec, w, h }) => ({ spec, w, h })), traces: this.traces, exits: this.exits, spawns: this.spawns
    }
  }
}
const radius = m => m.chunks.map(c => hypot(...[0, 1, 2].map(i => max(abs(c.b[i]), abs(c.b[i + 3])))))
function pack(list) {
  let nv = 0, ni = 0
  for (const b of list) { nv += b.n; ni += b.i.length }
  const pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni), chunks = []
  let v = 0, k = 0
  for (const b of list) {
    pos.set(b.p, v * 3); col.set(b.c, v * 4); uv.set(b.t, v * 2)
    for (let i = 0; i < b.q.length; i++) nrm[v * 4 + i] = Math.round(b.q[i])
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for (let i = 0; i < b.p.length; i++) { const a = i % 3, c = b.p[i]; if (c < box[a]) box[a] = c; if (c > box[a + 3]) box[a + 3] = c }
    for (let i = 0; i < b.i.length; i++) idx[k + i] = b.i[i] + v
    chunks.push({ pass: b.pass, detail: b.detail, from: k, count: b.i.length, v0: v, vn: b.n, b: box })
    v += b.n; k += b.i.length
  }
  return { pos, nrm, col, uv, idx, chunks, verts: nv }
}
export const flat2 = p => typeof p[0] === 'number' ? Array.from({ length: p.length >> 1 }, (_, i) => [p[i * 2], p[i * 2 + 1]]) : p
export const signed = q => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2
export const inside = (q, x, z) => { let k = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [c, d] = q[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) k = !k } return k }
function clip(q, x0, z0, x1, z1) {
  for (const [a, s, v] of [[0, 1, x0], [0, -1, x1], [1, 1, z0], [1, -1, z1]]) {
    const o = []
    q.forEach((p, i) => {
      const n = q[(i + 1) % q.length], dp = (p[a] - v) * s, dn = (n[a] - v) * s
      if (dp >= -1e-9) o.push(p)
      if (dp > 1e-9 && dn < -1e-9 || dp < -1e-9 && dn > 1e-9) { const t = dp / (dp - dn); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]) }
    })
    q = o; if (q.length < 3) return []
  }
  return q.filter((p, i) => { const n = q[(i + 1) % q.length]; return abs(p[0] - n[0]) + abs(p[1] - n[1]) > 1e-5 })
}
function earcut(q) { // schlicht, reicht für Grundrisse mit wenigen hundert Punkten; Ergebnis gegen den Uhrzeiger in x,z
  let I = q.map((_, i) => i); if (signed(q) < 0) I.reverse()
  const o = [], area = (a, b, c) => (q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[c][0] - q[a][0])
  let guard = I.length * I.length
  while (I.length > 3 && guard-- > 0) {
    let done = false
    for (let i = 0; i < I.length; i++) {
      const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length], s = area(a, b, c)
      if (s < -1e-9) continue
      if (s > 1e-9 && I.some(p => p !== a && p !== b && p !== c && area(a, b, p) >= 0 && area(b, c, p) >= 0 && area(c, a, p) >= 0)) continue
      if (s > 1e-9) o.push(a, b, c)
      I.splice(i, 1); done = true; break
    }
    if (!done) break
  }
  if (I.length === 3) o.push(...I)
  return o
}
// Bewuchsmaske über das Gelände: Dichte, Höhe/3 m, Art, Bodenlicht (setzt der Worker; 128 = Mittelwert).
function mask(list, [x0, z0, x1, z1]) {
  if (!list.some(m => m.d > 0)) return null
  const n = 256, data = new Uint8Array(n * n * 4), sx = (x1 - x0) / n, sz = (z1 - z0) / n
  for (const { q, h, d, kind } of list) {
    const px = [d * 255, clamp(h / 3) * 255, kind * 60, 128], xs = q.map(p => p[0]), zs = q.map(p => p[1])
    const i0 = clamp(floor((min(...xs) - x0) / sx), 0, n), i1 = clamp(Math.ceil((max(...xs) - x0) / sx), 0, n), j0 = clamp(floor((min(...zs) - z0) / sz), 0, n), j1 = clamp(Math.ceil((max(...zs) - z0) / sz), 0, n)
    for (let j = j0; j < j1; j++) { // Zeilenweise füllen: Schnittpunkte einmal je Zeile
      const z = z0 + (j + .5) * sz, X = []
      for (let a = 0, b = q.length - 1; a < q.length; b = a++) { const [ax, az] = q[a], [bx, bz] = q[b]; if (az > z !== bz > z) X.push((bx - ax) * (z - az) / (bz - az) + ax) }
      X.sort((a, b) => a - b)
      for (let k = 0; k + 1 < X.length; k += 2) for (let i = max(i0, Math.ceil((X[k] - x0) / sx - .5)), e = min(i1, Math.ceil((X[k + 1] - x0) / sx - .5)); i < e; i++) data.set(px, (j * n + i) * 4)
    }
  }
  return { n, data }
}
export function transfers(w) {
  const s = new Set(), add = m => m && [m.pos, m.nrm, m.col, m.uv, m.idx].forEach(a => s.add(a.buffer))
  add(w); w.inst.forEach(g => { add(g.near); add(g.far); s.add(g.data.buffer); s.add(g.tint.buffer) }); w.parts.forEach(p => { add(p.mesh); s.add(p.m.buffer) })
  s.add(w.solids.buffer); s.add(w.ramps.buffer); if (w.grass) s.add(w.grass.data.buffer)
  if (w.light) s.add(w.light.buffer)
  return [...s]
}
