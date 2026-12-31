// Baut Orte und Bäume abseits des Hauptthreads und lädt das gebackene Licht dazu.
import { make } from './world/index.js'
import { flora } from './world/flora.js'
import { transfers } from './world/build.js'
async function light(url, count) {
  try {
    const r = await fetch(url); if (!r.ok) return null
    const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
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
onmessage = async ({ data: { id, zone, era, base } }) => {
  try {
    if (zone === 'flora') { const f = flora(era === 2), t = []; for (const k of f) for (const m of [k.trunk, k.leaves]) t.push(m.pos.buffer, m.nrm.buffer, m.col.buffer, m.uv.buffer, m.idx.buffer); return postMessage({ id, data: f }, t) }
    const t0 = performance.now(), w = make(zone, era), ms = performance.now() - t0
    const parts = w.parts.reduce((s, p) => s + p.mesh.verts, 0), inst = w.inst.reduce((s, g) => s + g.count, 0), n = w.verts + parts + inst + w.trees.length
    w.light = await light(`${base}light/${zone}-${era}.bin${self.name ? '?' + self.name : ''}`, { n, v: w.verts, i: w.idx.length })
    w.baked = !!w.light; w.light ||= plain(w, n)
    // Mittleres Bodenlicht für Gras und Partikel
    const g = [0, 0, 0]; let c = 0
    for (let i = 0; i < w.verts; i += 3) if (w.nrm[i * 4 + 1] > 120 && w.pos[i * 3 + 1] < .6) { c++; for (let k = 0; k < 3; k++) g[k] += (w.light[i * 3 + k] / 255) ** 2 * 8 }
    w.ground = c ? g.map(v => v / c) : w.scene.sky.tint.map(v => v * w.scene.sky.power * .5)
    w.ms = ms
    postMessage({ id, data: w }, transfers(w))
  } catch (e) { postMessage({ id, error: String(e.stack || e) }) }
}
