// Prüft jeden Ort in jeder Zeit: Aufbau, Budgets, Licht, Wege und Spuren.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { make, zones } from '../src/world/index.js'
import { Player } from '../src/player.js'
import { traces, places } from '../src/story.js'
import { names } from '../src/materials.js'
const LIMIT = { halle: 70000, warte: 50000, kraftwerk: 110000, prypjat: 130000 }
const only = process.env.ORT, list = Object.keys(zones).filter(z => !only || z === only)
// Begehbare Fläche: Rasterflutung mit derselben Kollision wie im Spiel.
export function reach(w, from) {
  const p = new Player(); p.world(w); p.place(from); const g = .5, seen = new Map(), key = (x, z, y) => Math.round(x / g) + ',' + Math.round(z / g) + ',' + Math.round(y / 1.5), q = [[p.x, p.z, p.y]]; seen.set(key(...q[0]), q[0])
  while (q.length && seen.size < 200000) {
    const [x, z, y] = q.pop()
    for (const [a, b] of [[g, 0], [-g, 0], [0, g], [0, -g]]) {
      p.x = x; p.z = z; p.y = y; p.vx = p.vz = p.vy = 0
      for (let i = 0; i < 2; i++) { p.x += a / 2; p.z += b / 2; p.push(); const h = p.ground(p.x, p.z, p.y); if (h < p.y - 1.2 && w.scene.edges) { p.x = x; p.z = z; break } p.y = h }
      const B = w.bounds; if (p.x < B[0] + .5 || p.x > B[2] - .5 || p.z < B[1] + .5 || p.z > B[3] - .5 || !Number.isFinite(p.y)) continue
      if (Math.hypot(p.x - x, p.z - z) < g * .4) continue
      const k = key(p.x, p.z, p.y); if (!seen.has(k)) { const v = [p.x, p.z, p.y]; seen.set(k, v); q.push(v) }
    }
  }
  return [...seen.values()]
}
for (const zone of list) for (const era of [0, 1, 2]) {
  test(`${zone} ${era}`, async t => {
    const w = make(zone, era), again = make(zone, era)
    await t.test('Netz ist gültig und wiederholbar', () => {
      assert.ok(w.verts > 500 && w.verts <= LIMIT[zone], `${w.verts} Eckpunkte`)
      assert.ok(w.pos.every(Number.isFinite), 'Position'); assert.ok(w.uv.every(Number.isFinite), 'uv'); assert.ok(w.idx.every(i => i < w.verts), 'Index')
      for (let i = 0; i < w.verts; i++) assert.ok(w.nrm[i * 4 + 3] >= 0 && w.nrm[i * 4 + 3] < names.length)
      assert.equal(again.verts, w.verts); assert.deepEqual(Buffer.from(again.pos.buffer), Buffer.from(w.pos.buffer)); assert.equal(again.idx.length, w.idx.length)
      assert.equal(again.trees.length, w.trees.length)
    })
    await t.test('Licht passt zum Netz', () => {
      const f = `public/light/${zone}-${era}.bin`; assert.ok(existsSync(f), 'fehlt, npm run bake'); assert.ok(statSync(f).size < 190e3, statSync(f).size + ' Byte')
      const b = gunzipSync(readFileSync(f)), h = new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + 16)), n = w.verts + w.parts.reduce((s, p) => s + p.mesh.verts, 0) + w.inst.reduce((s, g) => s + g.count, 0) + w.trees.length
      assert.deepEqual([...h.slice(1)], [n, w.verts, w.idx.length], 'veraltet, npm run bake ' + zone)
    })
    await t.test('Einstiege, Ausgänge und Spuren sind erreichbar', () => {
      assert.ok(w.spawns.start, 'start'); const flood = reach(w, w.spawns.start); assert.ok(flood.length > 40, 'eingesperrt: ' + flood.length)
      const near = (p, r) => flood.some(([x, z, y]) => Math.hypot(p[0] - x, p[1] - y - 1.68, p[2] - z) < r)
      assert.ok(w.exits.length); for (const e of w.exits) { assert.ok(places[e.to], e.to); assert.ok(near(e.p, e.r + 1), 'Ausgang ' + e.to); assert.ok(w.spawns['von-' + e.to], 'von-' + e.to) }
      for (const [n, s] of Object.entries(w.spawns)) { const p = new Player(); p.world(w); p.place(s); assert.ok(near([p.x, p.y + 1.68, p.z], 1.2), 'Einstieg ' + n + ' abgeschnitten') }
      const mine = Object.entries(traces).filter(([, t]) => t.zone === zone && t.era === era); assert.equal(mine.length, 1, 'genau eine Spur je Zeit')
      for (const [k, t] of mine) { const p = w.traces.find(t => zone + '.' + t.name === k); assert.ok(p, k + ' fehlt im Ort'); assert.ok(near(p.p, p.r), k + ' unerreichbar'); assert.ok(t.text.length < 190 && !/[—–]/.test(t.text), 'Text') }
    })
  })
}
