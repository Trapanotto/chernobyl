// Baut Orte und Bäume abseits des Hauptthreads und setzt das gebackene Licht ein.
import { make } from './world/index.js'
import { flora } from './world/flora.js'
import { transfers } from './world/build.js'
async function light(data, count, url) {
  try {
    if (!data) return null
    const b = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    const h = new Uint32Array(b.buffer, 0, 4)
    if (h[1] !== count.n || h[2] !== count.v || h[3] !== count.i) { console.warn('Gebackenes Licht passt nicht zum Ort, bitte npm run bake', url); return null }
    const o = new Uint8Array(count.n * 3), d = b.subarray(16)
    for (let k = 0; k < 3; k++) for (let i = 0, a = 0, n = count.n; i < n; i++) { a = a + d[k * n + i] & 255; o[i * 3 + k] = k ? a + o[i * 3] & 255 : a }
    return o
  } catch (e) { console.warn('Licht nicht geladen', String(e)); return null }
}
// Ohne gebackenes Licht: schlichte Halbkugel, damit der Ort begehbar bleibt.
function plain(w, n) {
  const o = new Uint8Array(n * 3), s = w.scene, a = s.sky.tint.map(c => c * s.sky.power * .5 + (s.box ? .12 : 0))
  let at = 0
  const put = (m, i) => { const y = m.nrm[i * 4 + 1] / 127; for (let k = 0; k < 3; k++) o[at++] = 255 * Math.sqrt(Math.min(1, a[k] * (.6 + .4 * y) / 8)) }
  for (let i = 0; i < w.verts; i++) put(w, i)
  const rest = n - w.verts
  for (let i = 0; i < rest; i++) for (let k = 0; k < 3; k++) o[at++] = 255 * Math.sqrt(a[k] / 8)
  return o
}
// Örtliches Bodenlicht im Verhältnis zum Mittel in die Bewuchsmaske schreiben, damit Gras im Schatten und unter Lampen passt.
function groundLight(w) {
  const { n, data } = w.grass, [x0, z0, x1, z1] = w.bounds, sx = n / (x1 - x0), sz = n / (z1 - z0), P = w.pos, I = w.idx, m = w.ground[0] + w.ground[1] + w.ground[2] || 1
  const E = v => { let s = 0; for (let k = 0; k < 3; k++) s += (w.light[v * 3 + k] / 255) ** 2 * 8; return s / m }
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2]
    if (w.nrm[a * 4 + 1] < 120 || P[a * 3 + 1] > .3 || P[a * 3 + 1] < -.3) continue
    const ax = (P[a * 3] - x0) * sx - .5, az = (P[a * 3 + 2] - z0) * sz - .5, bx = (P[b * 3] - x0) * sx - .5, bz = (P[b * 3 + 2] - z0) * sz - .5, cx = (P[c * 3] - x0) * sx - .5, cz = (P[c * 3 + 2] - z0) * sz - .5
    const D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(D) < .5) continue
    const la = E(a), lb = E(b), lc = E(c)
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))), je = Math.min(n - 1, Math.max(az, bz, cz)); j <= je; j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), ie = Math.min(n - 1, Math.max(ax, bx, cx)); i <= ie; i++) {
      const o = (j * n + i) * 4; if (!data[o]) continue
      const u = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / D, v = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / D
      if (u >= -.001 && v >= -.001 && u + v <= 1.001) data[o + 3] = Math.min(255, Math.max(24, Math.sqrt((la + (lb - la) * u + (lc - la) * v) / 4) * 255))
    }
  }
}
const lights = new Map() // Licht kommt vom Hauptthread, sobald es geladen ist
onmessage = async ({ data: { id, zone, era, light: L } }) => {
  if (L !== undefined) { lights.get(id)?.(L); lights.delete(id); return }
  const lit = zone === 'flora' || new Promise(r => lights.set(id, r))
  try {
    if (zone === 'flora') { const f = flora(era === 2), t = []; for (const k of f) for (const m of [k.trunk, k.leaves]) t.push(m.pos.buffer, m.nrm.buffer, m.col.buffer, m.uv.buffer, m.idx.buffer); return postMessage({ id, data: f }, t) }
    const t0 = performance.now(), w = make(zone, era), ms = performance.now() - t0
    const parts = w.parts.reduce((s, p) => s + p.mesh.verts, 0), inst = w.inst.reduce((s, g) => s + g.count, 0), n = w.verts + parts + inst + w.trees.length
    w.light = await light(await lit, { n, v: w.verts, i: w.idx.length }, zone + era)
    w.baked = !!w.light; w.light ||= plain(w, n)
    // Mittleres Bodenlicht für Gras und Partikel
    const g = [0, 0, 0]; let c = 0
    for (let i = 0; i < w.verts; i += 3) if (w.nrm[i * 4 + 1] > 120 && w.pos[i * 3 + 1] < .6) { c++; for (let k = 0; k < 3; k++) g[k] += (w.light[i * 3 + k] / 255) ** 2 * 8 }
    w.ground = c ? g.map(v => v / c) : w.scene.sky.tint.map(v => v * w.scene.sky.power * .5)
    if (w.grass) groundLight(w)
    w.ms = ms
    postMessage({ id, data: w }, transfers(w))
  } catch (e) { postMessage({ id, error: String(e.stack || e) }) }
}
