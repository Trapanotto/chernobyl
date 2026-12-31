import test from 'node:test'
import assert from 'node:assert/strict'
import { Builder, inside } from '../src/world/build.js'
import { Player } from '../src/player.js'
import { Governor } from '../src/quality.js'
import { mul, invert, perspective, lookDir, frustum, seen, viewDir } from '../src/math.js'
import { site } from '../tools/build.mjs'
import { readFileSync, statSync, rmSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { tmpdir } from 'node:os'
const world = fn => { const b = new Builder('test', 0); b.bounds = [-50, -50, 50, 50]; fn(b); const w = b.finish(); w.scene = { ground: 0, ...w.scene }; return w }
const winding = w => { let bad = 0; for (let i = 0; i < w.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => w.pos.subarray(w.idx[i + k] * 3, w.idx[i + k] * 3 + 3)), u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => c[k] - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], q = w.nrm.subarray(w.idx[i] * 4, w.idx[i] * 4 + 3); if (Math.hypot(...n) > 1e-6 && n[0] * q[0] + n[1] * q[1] + n[2] * q[2] < 0) bad++ } return bad }
test('Umlaufsinn und Normale stimmen bei allen Grundformen', () => {
  const forms = { box: b => b.box(0, 0, 0, 1, 2, 3, 'plain'), wall: b => b.wall(1, 2, 8, 5, 0, 3, .3, 'plain', { holes: [{ u0: 1, u1: 2, v0: 1, v1: 2 }, { u0: 3, u1: 4, v0: 0, v1: 2.1 }] }), cyl: b => b.cyl(0, 0, 0, 2, 1, 9, 'plain'), sphere: b => b.sphere(0, 0, 0, 1, 'plain'), tube: b => b.tube([[0, 0, 0], [0, 2, 0], [2, 2, 1]], .1, 6, 'plain', { cap: true }), bar: b => b.bar([0, 0, 0], [2, 3, 1], .1, .2, 'plain'), inside: b => b.lathe(0, 0, 0, [[1, 0], [1, 2]], 8, 'plain', { inside: true }),
    poly: b => b.poly([[0, 0], [4, 0], [4, 4], [2, 1], [0, 4]], 1, 'plain'), polyR: b => b.poly([[0, 4], [2, 1], [4, 4], [4, 0], [0, 0]], 1, 'plain'), field: b => b.field([[0, 0], [9, 1], [8, 8], [3, 4], [0, 9]], 0, 'plain', { cell: 2 }), prism: b => b.prism([[0, 0], [4, 0], [4, 4], [0, 4]], 0, 3, 'plain'), stairs: b => b.stairs(0, 0, 0, .5, 1, 4, .2, .3, 'plain') }
  for (const [n, f] of Object.entries(forms)) assert.equal(winding(world(f)), 0, n)
})
test('Flächen behalten ihren Inhalt beim Unterteilen', () => {
  const w = world(b => b.field([[0, 0], [9, 1], [8, 8], [3, 4], [0, 9]], 0, 'plain', { cell: 1.7 })); let a = 0
  for (let i = 0; i < w.idx.length; i += 3) { const [p, q, r] = [0, 1, 2].map(k => w.idx[i + k] * 3); a += Math.abs((w.pos[q] - w.pos[p]) * (w.pos[r + 2] - w.pos[p + 2]) - (w.pos[q + 2] - w.pos[p + 2]) * (w.pos[r] - w.pos[p])) / 2 }
  assert.ok(Math.abs(a - 49.5) < .01, String(a))
})
test('Wände halten auf, Türen lassen durch, Stufen tragen', () => {
  const w = world(b => { b.wall(-5, 0, 5, 0, 0, 3, .3, 'plain', { holes: [{ u0: 7, u1: 8.4, v0: 0, v1: 2.2 }] }); b.stairs(0, 0, 10, 0, 2, 10, .18, .3, 'plain'); b.floor(-1, 4, 1, 7, 1.8) }), p = new Player(); p.world(w)
  p.place({ x: 0, z: 2 }); for (let i = 0; i < 200; i++) p.step(1 / 60, 0, -1, true); assert.ok(p.z > .4, 'Wand ' + p.z)
  p.place({ x: 2.7, z: 2 }); for (let i = 0; i < 120; i++) p.step(1 / 60, 0, -1, true); assert.ok(p.z < -2, 'Tür ' + p.z)
  p.place({ x: 0, z: 10.6 }); for (let i = 0; i < 110; i++) p.step(1 / 60, 0, -1); assert.ok(Math.abs(p.y - 1.8) < .1, 'Treppe ' + p.y)
})
test('Bewegung bleibt bei niedriger Bildrate gleich schnell', () => { const w = world(() => {}), d = [15, 30, 60, 120].map(f => { const p = new Player(); p.world(w); p.place({ x: 0, z: 20 }); for (let i = 0; i < f * 3; i++) p.step(1 / f, 0, -1); return p.z }); assert.ok(Math.max(...d) - Math.min(...d) < .25, d.join()) })
test('Sichtkegel und Matrizen', () => {
  const m = mul(perspective(1, 1.5, .1, 100), lookDir([1, 2, 3], viewDir(.5, .1))), i = mul(m, invert(m)); i.forEach((v, k) => assert.ok(Math.abs(v - (k % 5 ? 0 : 1)) < 1e-3)); const f = frustum(m), d = viewDir(.5, .1), at = k => [1, 2, 3].map((v, i) => v + d[i] * k), box = c => [...c.map(v => v - .1), ...c.map(v => v + .1)]
  assert.ok(seen(f, box(at(10)), 0)); assert.ok(!seen(f, box(at(-10)), 0)); assert.ok(!seen(f, box(at(200)), 0)); assert.ok(inside([[0, 0], [2, 0], [2, 2], [0, 2]], 1, 1))
})
test('Regler senkt erst die Auflösung, dann die Stufe und erholt sich', () => {
  const R = { tier: 2, scale: 1, setScale(s) { this.scale = Math.min(1, Math.max(.45, s)) } }, downs = [], g = new Governor(R, true, t => { R.tier = t; downs.push(t) })
  for (let i = 0; i < 1200; i++) g.frame(24 + (i % 5) * 5); assert.ok(downs[0] === 1, 'Stufe'); assert.ok(R.scale <= .9)
  const s = R.scale; for (let i = 0; i < 4000; i++) g.frame(16.6); assert.ok(R.scale > s, 'Erholung')
  const L = { tier: 2, scale: 1, setScale(s) { this.scale = s } }, h = new Governor(L, true, () => assert.fail('darf nicht wechseln')); for (let i = 0; i < 2000; i++) h.frame(16.7); assert.equal(L.scale, 1)
})
test('Erster Start bleibt klein', async () => {
  const out = tmpdir() + '/b4-test-' + process.pid; await site(out); const html = readFileSync(out + '/index.html', 'utf8'), kb = f => statSync(out + '/' + f).size
  const sum = gzipSync(html).length + gzipSync(readFileSync(out + '/worker.js')).length + kb('tex/start.webp') + kb('tex/sky1.webp') + kb('light/halle-0.bin'); rmSync(out, { recursive: true })
  assert.ok(sum < 330e3, sum + ' Byte bis zum ersten Bild'); assert.ok(!/https?:\/\/(?!www\.openstreetmap|github|www\.w3)/.test(html.split('<script>')[0]), 'keine fremden Quellen')
})
// Gerät nachbilden: ms(scale, tier) liefert die Bildzeit, Rückgabe nach t Sekunden
const lauf = (ms, t, start = { scale: 1, tier: 1 }) => {
  const R = { ...start, setScale(s) { this.scale = Math.min(1, Math.max(.45, s)) } }, G = new Governor(R, true, x => { R.tier = x })
  for (let z = 0; z < t * 1000;) { const d = typeof ms === 'function' ? ms(R.scale, R.tier, z) : ms; G.frame(d); z += d } return R
}
test('Regler lässt Stromsparmodus (fester 30-Hz-Takt) in Ruhe', () => { const R = lauf(33.3, 30); assert.equal(R.tier, 1); assert.ok(R.scale > .99, 'Auflösung ' + R.scale) })
test('Regler erkennt echte Überlast auch im 30-Hz-Raster', () => { const R = lauf(s => 30 * s * s > 16.6 ? 33.3 : 16.7, 60); assert.equal(R.tier, 1); assert.ok(R.scale < .8 && R.scale > .5, 'Auflösung ' + R.scale) })
test('Regler kehrt nach dem Stromsparmodus zum vollen Takt zurück', () => { const R = lauf((s, t, z) => z < 2e4 ? 33.3 : 16.7, 60); assert.equal(R.tier, 1); assert.ok(R.scale > .99) })
