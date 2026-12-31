// Berechnet das indirekte Licht je Eckpunkt voraus (Himmel, Leuchten, mehrfach gestreutes
// Sonnenlicht). Aufruf: node tools/bake.mjs [ort[-zeit] ...] [--fast]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { cpus, setPriority } from 'node:os'
import { fileURLToPath } from 'node:url'
import { make, zones } from '../src/world/index.js'
import { skySun } from '../src/sky-data.js'
import { TAU, PI, max, min, abs, hypot, sqrt, floor, clamp } from '../src/math.js'

if (isMainThread) {
  setPriority(10)
  const args = process.argv.slice(2), fast = args.includes('--fast'), want = args.filter(a => !a.startsWith('-'))
  mkdirSync('public/light', { recursive: true })
  const { default: sharp } = await import('sharp')
  const sky = new Uint8Array(await sharp('public/tex/sky1.webp').resize(128, 32).removeAlpha().raw().toBuffer())
  const jobs = Object.keys(zones).flatMap(z => [0, 1, 2].map(e => [z, e])).filter(([z, e]) => !want.length || want.includes(z) || want.includes(z + '-' + e))
  const start = Date.now(), pool = Math.max(1, Math.min(jobs.length, 4, cpus().length - 2))
  await Promise.all(Array.from({ length: pool }, async () => {
    while (jobs.length) {
      const [zone, era] = jobs.shift()
      await new Promise((ok, no) => {
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { zone, era, fast, sky } })
        w.on('message', ({ data, info }) => { writeFileSync(`public/light/${zone}-${era}.bin`, data); console.log(info) }); w.on('error', no); w.on('exit', ok)
      })
    }
  }))
  console.log(`fertig in ${((Date.now() - start) / 1000).toFixed(1)} s`)
} else {
  const { zone, era, fast, sky } = workerData, t0 = Date.now()
  const w = make(zone, era), S = w.scene
  const solid = (m, M, tris, base) => { for (const c of m.chunks) if (c.pass === 0) for (let i = c.from; i < c.from + c.count; i += 3) tris.push(base + m.idx[i], base + m.idx[i + 1], base + m.idx[i + 2]) }
  // Alle Körper in eine gemeinsame Liste
  const P = Array.from(w.pos), N = Array.from({ length: w.verts * 3 }, (_, i) => w.nrm[(i / 3 | 0) * 4 + i % 3] / 127), C = Array.from({ length: w.verts * 3 }, (_, i) => (w.col[(i / 3 | 0) * 4 + i % 3] / 255) ** 2)
  const tris = []; solid(w, null, tris, 0)
  const groups = []
  const place = (m, T, keep) => {
    const base = P.length / 3
    for (let i = 0; i < m.verts; i++) {
      const [x, y, z] = m.pos.subarray(i * 3, i * 3 + 3), [a, b, c] = m.nrm.subarray(i * 4, i * 4 + 3)
      P.push(T[0] * x + T[1] * y + T[2] * z + T[3], T[4] * x + T[5] * y + T[6] * z + T[7], T[8] * x + T[9] * y + T[10] * z + T[11])
      const n = [T[0] * a + T[1] * b + T[2] * c, T[4] * a + T[5] * b + T[6] * c, T[8] * a + T[9] * b + T[10] * c], l = hypot(...n) || 1
      N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...[0, 1, 2].map(k => (m.col[i * 4 + k] / 255) ** 2))
    }
    solid(m, null, tris, base); return base
  }
  const partBase = w.parts.map(p => place(p.mesh, p.m))
  const own = P.length / 3
  for (const g of w.inst) if (g.level < 2 && g.count * (g.far || g.near).idx.length / 3 < 250000) for (let i = 0; i < g.count; i++) place(g.far || g.near, g.data.subarray(i * 12, i * 12 + 12))
  const nt = tris.length / 3, TR = new Uint32Array(tris), pos = new Float32Array(P), nor = new Float32Array(N), alb = new Float32Array(C)
  // --- BVH ---
  const cen = new Float32Array(nt * 3), lo = new Float32Array(nt * 3), hi = new Float32Array(nt * 3), ord = new Uint32Array(nt)
  for (let t = 0; t < nt; t++) { ord[t] = t; for (let k = 0; k < 3; k++) { const a = pos[TR[t * 3] * 3 + k], b = pos[TR[t * 3 + 1] * 3 + k], c = pos[TR[t * 3 + 2] * 3 + k]; lo[t * 3 + k] = min(a, b, c); hi[t * 3 + k] = max(a, b, c); cen[t * 3 + k] = (lo[t * 3 + k] + hi[t * 3 + k]) / 2 } }
  const B = new Float32Array(nt * 2 * 6 + 12), L = new Int32Array(nt * 2 * 2 + 4); let nn = 0
  const split = (from, to) => {
    const me = nn++, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], cb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for (let i = from; i < to; i++) for (let k = 0; k < 3; k++) { const o = ord[i] * 3 + k; if (lo[o] < b[k]) b[k] = lo[o]; if (hi[o] > b[k + 3]) b[k + 3] = hi[o]; if (cen[o] < cb[k]) cb[k] = cen[o]; if (cen[o] > cb[k + 3]) cb[k + 3] = cen[o] }
    B.set(b, me * 6)
    const n = to - from
    if (n > 4) {
      let bestC = 1e30, ax = -1, at = 0
      for (let k = 0; k < 3; k++) {
        const e = cb[k + 3] - cb[k]; if (e < 1e-6) continue
        const cnt = new Uint32Array(12), bb = Array.from({ length: 12 }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])
        for (let i = from; i < to; i++) { const o = ord[i] * 3, s = min(11, (cen[o + k] - cb[k]) / e * 12 | 0), q = bb[s]; cnt[s]++; for (let a = 0; a < 3; a++) { if (lo[o + a] < q[a]) q[a] = lo[o + a]; if (hi[o + a] > q[a + 3]) q[a + 3] = hi[o + a] } }
        const area = q => { const x = q[3] - q[0], y = q[4] - q[1], z = q[5] - q[2]; return x < 0 ? 0 : x * y + y * z + z * x }
        const grow = (q, r) => { for (let a = 0; a < 3; a++) { q[a] = min(q[a], r[a]); q[a + 3] = max(q[a + 3], r[a + 3]) } }
        const right = []; let r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = 0
        for (let s = 11; s > 0; s--) { grow(r, bb[s]); c += cnt[s]; right[s] = area(r) * c }
        r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; c = 0
        for (let s = 0; s < 11; s++) { grow(r, bb[s]); c += cnt[s]; const v = area(r) * c + right[s + 1]; if (c && c < n && v < bestC) { bestC = v; ax = k; at = cb[k] + e * (s + 1) / 12 } }
      }
      if (ax >= 0) {
        let i = from, j = to - 1
        while (i <= j) { if (cen[ord[i] * 3 + ax] < at) i++; else { const t = ord[i]; ord[i] = ord[j]; ord[j--] = t } }
        if (i > from && i < to) { split(from, i); L[me * 2] = -1; L[me * 2 + 1] = split(i, to); return me }
      }
    }
    L[me * 2] = from; L[me * 2 + 1] = n; return me
  }
  split(0, nt)
  // Dreiecke in Schnittreihenfolge auslegen
  const T9 = new Float32Array(nt * 9)
  for (let i = 0; i < nt; i++) { const t = ord[i] * 3; for (let k = 0; k < 3; k++) { const a = pos[TR[t] * 3 + k]; T9[i * 9 + k] = a; T9[i * 9 + 3 + k] = pos[TR[t + 1] * 3 + k] - a; T9[i * 9 + 6 + k] = pos[TR[t + 2] * 3 + k] - a } }
  const st = new Int32Array(128); let hT, hU, hV, hI, hBack
  function trace(ox, oy, oz, dx, dy, dz, far, any) {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0; hT = far; hI = -1; st[sp++] = 0
    while (sp) {
      const n = st[--sp], b = n * 6
      let a = (B[b] - ox) * ix, c = (B[b + 3] - ox) * ix, t0 = a < c ? a : c, t1 = a < c ? c : a
      a = (B[b + 1] - oy) * iy; c = (B[b + 4] - oy) * iy; t0 = max(t0, a < c ? a : c); t1 = min(t1, a < c ? c : a)
      a = (B[b + 2] - oz) * iz; c = (B[b + 5] - oz) * iz; t0 = max(t0, a < c ? a : c); t1 = min(t1, a < c ? c : a)
      if (!(t1 >= t0 && t1 >= 0 && t0 < hT)) continue
      if (L[n * 2] < 0) { st[sp++] = L[n * 2 + 1]; st[sp++] = n + 1; continue }
      for (let i = L[n * 2], e = i + L[n * 2 + 1]; i < e; i++) {
        const q = i * 9, ex = T9[q + 3], ey = T9[q + 4], ez = T9[q + 5], fx = T9[q + 6], fy = T9[q + 7], fz = T9[q + 8]
        const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz
        if (abs(det) < 1e-12) continue
        const inv = 1 / det, sx = ox - T9[q], sy = oy - T9[q + 1], sz = oz - T9[q + 2], u = (sx * px + sy * py + sz * pz) * inv
        if (u < 0 || u > 1) continue
        const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) * inv
        if (v < 0 || u + v > 1) continue
        const t = (fx * qx + fy * qy + fz * qz) * inv
        if (t > 1e-4 && t < hT) { hT = t; hU = u; hV = v; hI = ord[i]; hBack = det < 0; if (any) return true }
      }
    }
    return hI >= 0
  }
  // --- Himmel ---
  const skyC = [0, 0, 0], { tint, power, ground, night } = S.sky
  const radiance = (dx, dy, dz) => {
    if (dy <= 0) { for (let k = 0; k < 3; k++) skyC[k] = ground[k]; return }
    const u = ((Math.atan2(dx, -dz) - S.sun.az) / TAU + skySun.u + 2) % 1, v = .5 - Math.asin(min(1, dy)) / PI
    const x = min(127, u * 128 | 0), y = min(31, v * 2 * 32 | 0), o = (y * 128 + x) * 3
    for (let k = 0; k < 3; k++) { const s = (sky[o + k] / 255) ** 2; skyC[k] = min(s / (1 - min(s, .97)), 6) * tint[k] * power }
  }
  const [sx, sy, sz] = S.sunDir, sunC = S.sun.color.map(c => c * S.sun.power)
  // --- Messpunkte: eigene Ecken, je Instanz und Baum ein Punkt ---
  const cx = new Float32Array(own * 3), cn = new Uint16Array(own), edge = []
  const extra = []
  for (const g of w.inst) { const h = max(.3, ...g.near.chunks.map(c => c.b[4])), r = max(...g.near.chunks.map(c => max(c.b[3], c.b[5], -c.b[0], -c.b[2]))); for (let i = 0; i < g.count; i++) { const T = g.data.subarray(i * 12, i * 12 + 12), s = hypot(T[0], T[4], T[8]); extra.push([T[3], T[7] + h * s * .55, T[11], r * s]) } }
  for (const t of w.trees) extra.push([t.x, t.y + t.h * .6, t.z, .2])
  for (const base of [w, ...w.parts.map(p => p.mesh)]) { const off = base === w ? 0 : partBase[w.parts.findIndex(p => p.mesh === base)]; for (let i = 0; i < base.idx.length; i += 3) { const t = [base.idx[i] + off, base.idx[i + 1] + off, base.idx[i + 2] + off]; edge.push(...t); for (const a of t) { cn[a]++; for (let k = 0; k < 3; k++) cx[a * 3 + k] += (pos[t[0] * 3 + k] + pos[t[1] * 3 + k] + pos[t[2] * 3 + k]) / 3 } } }
  const total = pos.length / 3, E = new Float32Array(total * 3), D = new Float32Array(total * 3), bad = new Uint8Array(own)
  const org = new Float32Array(own * 3)
  for (let i = 0; i < own; i++) { const c = cn[i] || 1; let d = [0, 1, 2].map(k => cx[i * 3 + k] / c - pos[i * 3 + k]); const l = hypot(...d), f = l ? min(.12, .15 / l) : 0; for (let k = 0; k < 3; k++) org[i * 3 + k] = pos[i * 3 + k] + d[k] * f + nor[i * 3 + k] * .015 }
  let seed = 12345; const rnd = () => (seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9E3779B9 | 0, (seed >>> 0) / 4294967296)
  const direct = (ox, oy, oz, nx, ny, nz, o, out, full) => { // Leuchten und Sonne; Sonne nur für Rückstrahlung
    for (const l of w.lamps) {
      const s = fast ? 1 : 2, area = l.w * l.d
      for (let q = 0; q < s; q++) {
        const a = (rnd() - .5) * l.w, b = (rnd() - .5) * l.d, u = l.u, vx = l.n[1] * u[2] - l.n[2] * u[1], vy = l.n[2] * u[0] - l.n[0] * u[2], vz = l.n[0] * u[1] - l.n[1] * u[0]
        let dx = l.p[0] + u[0] * a + vx * b - ox, dy = l.p[1] + u[1] * a + vy * b - oy, dz = l.p[2] + u[2] * a + vz * b - oz
        const r2 = dx * dx + dy * dy + dz * dz, r = sqrt(r2); if (r > l.range) break
        dx /= r; dy /= r; dz /= r
        const c = full ? .35 : dx * nx + dy * ny + dz * nz, e = -(dx * l.n[0] + dy * l.n[1] + dz * l.n[2])
        if (c <= 0 || e <= 0) continue
        const g = c * e * area / (PI * max(r2, area * .3)) / s, fade = clamp((1 - r / l.range) * 4)
        if (g * fade * max(...l.color) < 2e-4) continue
        if (!trace(ox, oy, oz, dx, dy, dz, r - .08, true)) for (let k = 0; k < 3; k++) out[o + k] += l.color[k] * g * fade
      }
    }
  }
  const sun = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    const o = i * 3, j = i < own
    const x = j ? org[o] : pos[o] + nor[o] * .02, y = j ? org[o + 1] : pos[o + 1] + nor[o + 1] * .02, z = j ? org[o + 2] : pos[o + 2] + nor[o + 2] * .02
    const c = nor[o] * sx + nor[o + 1] * sy + nor[o + 2] * sz
    if (c > 0 && !trace(x, y, z, sx, sy, sz, 900, true)) sun[i] = c
    if (j || total < 400000) direct(x, y, z, nor[o], nor[o + 1], nor[o + 2], o, D)
  }
  const gather = (ox, oy, oz, nx, ny, nz, rays, a, out, full) => {
    const s = nz < 0 ? -1 : 1, q = -1 / (s + nz), b = nx * ny * q, tx = 1 + s * nx * nx * q, ty = s * b, tz = -s * nx, bx = b, by = s + ny * ny * q, bz = -ny
    const r0 = rnd(), r1 = rnd(); let r = 0, g = 0, h = 0, back = 0
    for (let i = 0; i < rays; i++) {
      const e = (i + r0) / rays, f = TAU * ((i * .618033988 + r1) % 1)
      let dx, dy, dz
      if (full) { const c = 1 - 2 * e, m = sqrt(max(0, 1 - c * c)); dx = m * Math.cos(f); dy = c; dz = m * Math.sin(f) }
      else { const m = sqrt(e), c = sqrt(1 - e), u = m * Math.cos(f), v = m * Math.sin(f); dx = tx * u + bx * v + nx * c; dy = ty * u + by * v + ny * c; dz = tz * u + bz * v + nz * c }
      if (trace(ox, oy, oz, dx, dy, dz, 1200, false)) {
        if (hBack) { back++; continue }
        const A = TR[hI * 3], B1 = TR[hI * 3 + 1], C1 = TR[hI * 3 + 2], k = 1 - hU - hV, m = A * 3, n = B1 * 3, p = C1 * 3, su = sun[A] * k + sun[B1] * hU + sun[C1] * hV
        r += (E[m] * k + E[n] * hU + E[p] * hV + D[m] * k + D[n] * hU + D[p] * hV + su * sunC[0]) * alb[m]
        g += (E[m + 1] * k + E[n + 1] * hU + E[p + 1] * hV + D[m + 1] * k + D[n + 1] * hU + D[p + 1] * hV + su * sunC[1]) * alb[m + 1]
        h += (E[m + 2] * k + E[n + 2] * hU + E[p + 2] * hV + D[m + 2] * k + D[n + 2] * hU + D[p + 2] * hV + su * sunC[2]) * alb[m + 2]
      } else { radiance(dx, dy, dz); r += skyC[0]; g += skyC[1]; h += skyC[2] }
    }
    const n = max(1, rays - back)
    out[a] = r / n; out[a + 1] = g / n; out[a + 2] = h / n; return back / rays
  }
  const passes = fast ? [12, 24] : [16, 24, 80]
  for (const [pi, rays] of passes.entries()) {
    const F = new Float32Array(own * 3)
    for (let i = 0; i < own; i++) { const o = i * 3; bad[i] = gather(org[o], org[o + 1], org[o + 2], nor[o], nor[o + 1], nor[o + 2], rays, o, F) > .35 ? 1 : 0 }
    // Verdeckte Ecken aus den Nachbarn füllen, danach leicht glätten
    for (let it = 0; it < 7; it++) {
      const a = new Float32Array(own * 3), c = new Uint16Array(own), fill = it < 5
      if (fill && !bad.includes(1)) continue
      for (let i = 0; i < edge.length; i++) { const p = edge[i], q = edge[i % 3 === 2 ? i - 2 : i + 1]; for (const [m, n] of [[p, q], [q, p]]) if (!bad[n]) { c[m]++; for (let k = 0; k < 3; k++) a[m * 3 + k] += F[n * 3 + k] } }
      for (let i = 0; i < own; i++) if (c[i]) { if (fill ? bad[i] : 1) for (let k = 0; k < 3; k++) F[i * 3 + k] = fill ? a[i * 3 + k] / c[i] : F[i * 3 + k] * .5 + a[i * 3 + k] / c[i] * .5; if (fill && bad[i]) bad[i] = 2 }
      if (fill) for (let i = 0; i < own; i++) if (bad[i] === 2) { bad[i] = 0; for (let k = 0; k < 3; k++) D[i * 3 + k] = 0 }
    }
    E.set(F)
    // Instanzen im Strahlengang erhalten eine einfache Schätzung
    if (pi === 0) for (let i = own; i < total; i++) { const o = i * 3; if (i % 3 === 0 || i === total - 1) gather(pos[o] + nor[o] * .03, pos[o + 1] + nor[o + 1] * .03, pos[o + 2] + nor[o + 2] * .03, nor[o], nor[o + 1], nor[o + 2], 8, o, E); else for (let k = 0; k < 3; k++) E[o + k] = E[o - 3 + k] }
  }
  // --- Ausgabe als sqrt(E/8), Kanäle getrennt und als Differenzen ---
  const count = own + extra.length, out = new Float32Array(count * 3)
  for (let i = 0; i < own * 3; i++) out[i] = E[i] + D[i]
  extra.forEach(([x, y, z, r], i) => {
    const o = (own + i) * 3, a = [0, 0, 0], t = [0, 0, 0]
    // Mehrere Punkte knapp außerhalb des Körpers, damit er sich nicht selbst verdunkelt
    for (let q = 0; q < 4; q++) { const f = q * PI / 2 + .4, X = x + Math.cos(f) * (r + .15), Z = z + Math.sin(f) * (r + .15); gather(X, y, Z, Math.cos(f), .5, Math.sin(f), fast ? 8 : 24, 0, t); direct(X, y, Z, 0, 1, 0, 0, t, true); for (let k = 0; k < 3; k++) a[k] += t[k] / 4 }
    out.set(a, o)
  })
  const enc = new Uint8Array(count * 3)
  for (let k = 0; k < 3; k++) { let last = 0; for (let i = 0; i < count; i++) { let v = Math.round(255 * sqrt(clamp(out[i * 3 + k] / 8))); if (k) v = v - Math.round(255 * sqrt(clamp(out[i * 3] / 8))); enc[k * count + i] = v - last & 255; last = v } }
  const head = new Uint32Array([0x4b344c31, count, w.verts, w.idx.length])
  const data = gzipSync(Buffer.concat([Buffer.from(head.buffer), enc]), { level: 9 })
  const avg = [0, 1, 2].map(k => { let s = 0; for (let i = k; i < own * 3; i += 3) s += out[i]; return (s / own).toFixed(2) })
  parentPort.postMessage({ data, info: `${zone}-${era}: ${count} Punkte, ${nt} Dreiecke, ${(data.length / 1024).toFixed(0)} KB, mittlere Helligkeit ${avg}, ${((Date.now() - t0) / 1000).toFixed(1)} s` })
}
