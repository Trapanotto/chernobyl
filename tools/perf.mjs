// Misst Startzeit unter Drosselung und Bildkosten je Stufe. node tools/perf.mjs [--url https://...] [--load] [--frames] [--zone halle]
import { launch } from './browser.mjs'
import { site, serve } from './build.mjs'
import { rmSync } from 'node:fs'
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1] }, both = !a.includes('--load') && !a.includes('--frames'), out = `/tmp/b4-perf-${process.pid}`
const line = { ms: 0, mbit: 0, bytes: 0 }
let url = opt('url'), s; if (!url) { await site(out); s = await serve(0, out, line); url = `http://127.0.0.1:${s.address().port}/` }
const b = await launch(), zones = opt('zone', 'halle,prypjat').split(',')
async function page(o, net) {
  const c = await b.newContext({ deviceScaleFactor: 2, ...o }), p = await c.newPage(), d = await c.newCDPSession(p); await d.send('Network.enable'); let bytes = 0, first = 0; d.on('Network.loadingFinished', e => bytes += e.encodedDataLength)
  if (net) { Object.assign(line, net, { bytes: 0, free: 0, warm: false, gen: (line.gen || 0) + 1 }); await d.send('Emulation.setCPUThrottlingRate', { rate: net.cpu }) }
  return { c, p, d, bytes: () => s ? line.bytes : bytes }
}
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36' }
try {
  if (both || a.includes('--load')) for (const [n, o, net] of [['Telefon, langsames 4G (1,6 Mbit/s, 150 ms, CPU ÷4)', phone, { ms: 150, mbit: 1.6, cpu: 4 }], ['Telefon, 4G (9 Mbit/s, 60 ms, CPU ÷4)', phone, { ms: 60, mbit: 9, cpu: 4 }], ['Laptop, DSL (20 Mbit/s, 25 ms, CPU ÷2)', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }, { ms: 25, mbit: 20, cpu: 2 }]]) for (const z of zones) {
    const x = await page(o, net), k = []; for (let i = 0; i < 2; i++) { const y = i ? await page(o, net) : x; await y.p.goto(url + '?test#' + z, { waitUntil: 'commit' }); await y.p.waitForFunction(() => performance.getEntriesByName('spielbar').length, null, { timeout: 60000, polling: 50 }); k.push([await y.p.evaluate(() => performance.getEntriesByName('spielbar')[0].startTime), y.bytes(), await y.p.evaluate(() => Math.round(window.game.hall().w.ms))]); await y.c.close() }
    console.log(`${n} · ${z}: spielbar nach ${k.map(v => (v[0] / 1000).toFixed(2)).join(' / ')} s, bis dahin ${(k[0][1] / 1024).toFixed(0)} KB (Ortsbau im Worker ungedrosselt ${k.map(v => v[2]).join(' / ')} ms)`)
  }
  if (both || a.includes('--frames')) for (const z of (line.mbit = 0, zones)) for (const era of [0, 1, 2]) {
    const row = []
    for (const [t, w, h, d] of [[0, 390, 844, 1], [1, 390, 844, 3], [2, 1920, 1080, 1], [3, 2560, 1440, 1.5]]) {
      const x = await page({ viewport: { width: w, height: h }, deviceScaleFactor: d }); await x.p.goto(`${url}?test&fix&tier=${t}#${z}${['', '-nacht', '-2019'][era]}`); await x.p.waitForFunction(() => performance.getEntriesByName('fein').length, null, { timeout: 60000 }); if (t < 2) await x.d.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      row.push(await x.p.evaluate(async () => { // Rundblick und Weg, synchron mit erzwungenem GPU-Abschluss
        const { R, P } = window.game, g = R.gl, px = new Uint8Array(4), T = [], J = []; let calls = 0, tris = 0; const s = { x: P.x, z: P.z, yaw: P.yaw }
        const L = []; for (let i = 0; i < 40; i++) { const a = performance.now(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.clear(g.COLOR_BUFFER_BIT); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); L.push(performance.now() - a) }
        for (let i = 0; i < 70; i++) { P.yaw = s.yaw + i * .09; P.step(1 / 30, 0, -1, true); const a = performance.now(); R.render(P.camera(), { t: 0, fade: 0, time: i / 60, dt: .016 }); const m = performance.now(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); T.push(performance.now() - a); J.push(m - a); calls = Math.max(calls, R.stats.calls); tris = Math.max(tris, R.stats.tris); if (i % 7 === 0) await new Promise(r => setTimeout(r)) }
        const q = (v, p) => v.slice(10).sort((a, b) => a - b)[Math.floor((v.length - 10) * p)].toFixed(1); return `${R.size.join('×')} ${q(T, .1)}/${q(T, .5)}/${q(T, .95)} ms (leer ${q(L, .5)}, CPU ${q(J, .5)}), ${calls} Aufrufe, ${(tris / 1000).toFixed(0)}k` })); await x.c.close()
    }
    console.log(`${z} ${era}\n  ` + row.map((r, i) => ['Sparsam', 'Mittel ', 'Hoch   ', 'Ultra  '][i] + ' ' + r).join('\n  '))
  }
} finally { await b.close(); s?.close(); rmSync(out, { recursive: true, force: true }) }
