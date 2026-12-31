// Browser runden trigonometrische Funktionen in der letzten Stelle verschieden. Das gebackene Licht hängt an der
// Eckpunktfolge, also muss sie auch mit leicht gestörter Mathematik Punkt für Punkt gleich bleiben.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
if (!isMainThread) {
  let s = 0
  if (workerData.stoerung) {
    s = workerData.stoerung; const rnd = () => (s = Math.imul(s, 1103515245) + 12345 | 0) >>> 16 & 3
    for (const k of ['sin', 'cos', 'tan', 'atan', 'atan2', 'asin', 'acos', 'hypot', 'pow', 'exp', 'log', 'sqrt', 'cbrt']) { const f = Math[k]; Math[k] = (...a) => { const v = f(...a); return k === 'sqrt' && Number.isInteger(v) ? v : v * (1 + [0, 2.3e-16, -2.3e-16, 0][rnd()]) } }
  }
  const { make } = await import('../src/world/index.js')
  for (const zone of workerData.orte) for (const era of [0, 1, 2]) { s = workerData.stoerung; const w = make(zone, era); parentPort.postMessage({ k: zone + era, n: [w.verts, w.idx.length, w.trees.length, ...w.inst.map(g => g.count), ...w.parts.map(p => p.mesh.verts)], pos: w.pos, inst: w.inst.map(g => g.data) }) }
}
const lauf = (stoerung, orte) => new Promise((ok, no) => { const o = {}, w = new Worker(new URL(import.meta.url), { workerData: { stoerung, orte } }); w.on('message', m => o[m.k] = m); w.on('error', no); w.on('exit', () => ok(o)) })
if (isMainThread) for (const ort of ['halle', 'warte', 'kraftwerk', 'prypjat']) test('rundungsfest ' + ort, async () => {
  const [a, ...rest] = await Promise.all([0, 7, 4711, 7932, 15851, 23770, 31689, 39608].map(s => lauf(s, [ort])))
  for (const b of rest) for (const k in a) {
    assert.deepEqual(b[k].n, a[k].n, k + ': Stückzahlen')
    const gleich = (x, y, was) => { for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > .002) assert.fail(`${k}: ${was} weicht ab Stelle ${i} ab (${x[i]} statt ${y[i]})`) }
    gleich(b[k].pos, a[k].pos, 'Eckpunktfolge'); b[k].inst.forEach((d, i) => gleich(d, a[k].inst[i], 'Instanz ' + i))
  }
})
