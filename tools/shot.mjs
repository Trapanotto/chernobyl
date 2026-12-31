// Bildschirmfotos aus dem echten Spiel. Aufruf:
// node tools/shot.mjs <ort> [--era 0,1,2] [--tier 3] [--view x,z,yaw,pitch[,y]] [--spawn name] [--size 1280x720] [--name praefix] [--dir shots]
// Mehrere --view möglich. Gibt je Bild Zeichenaufrufe, Dreiecke und Fehler aus.
import { launch } from './browser.mjs'
import { mkdirSync } from 'node:fs'
import { site, serve } from './build.mjs'
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1] }, all = n => a.flatMap((v, i) => v === '--' + n ? [a[i + 1]] : [])
const zone = a[0], eras = String(opt('era', '0,1,2')).split(',').map(Number), tier = opt('tier', '2'), [w, h] = opt('size', '1280x720').split('x').map(Number), dir = opt('dir', 'shots'), name = opt('name', zone)
const views = [...all('view').map(v => v.split(',').map(Number)), ...all('spawn')]; if (!views.length) views.push('start')
mkdirSync(dir, { recursive: true }); const out = opt('out', `/tmp/b4-${process.pid}`)
await site(out); const s = await serve(0, out), url = `http://127.0.0.1:${s.address().port}/`
const b = await launch()
try {
  await Promise.all(eras.map(async era => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const err = []; p.on('console', m => ['error', 'warning'].includes(m.type()) && err.push(m.text())); p.on('pageerror', e => err.push(String(e)))
    await p.goto(`${url}?test&fix&tier=${tier}#${zone}${['', '-nacht', '-2019'][era]}`)
    await p.waitForFunction(() => window.game && performance.getEntriesByName('fein').length, null, { timeout: 45000 }).catch(e => err.push('Start: ' + e.message.split('\n')[0]))
    for (const [i, v] of views.entries()) {
      const st = await p.evaluate(async v => { const g = window.game; if (!g) return null; const h = g.hall(); if (typeof v === 'string') g.P.place(h.w.spawns[v] || Object.values(h.w.spawns)[0]); else { g.P.place({ x: v[0], z: v[1], yaw: v[2] || 0, pitch: v[3] || 0, y: v[4] ?? 0 }); if (v[4] !== undefined) { g.P.y = v[4]; g.P.step = () => 0 } } document.querySelector('#cap').style.display = 'none'; for (let i = 0; i < 40; i++) await new Promise(r => requestAnimationFrame(r)); return { ...g.R.stats, eckpunkte: h.w.verts, gebacken: h.w.baked, bau: Math.round(h.w.ms), pos: [g.P.x, g.P.y, g.P.z].map(v => +v.toFixed(2)) } }, v)
      const f = `${dir}/${name}-${era}-${i}.png`; await p.screenshot({ path: f }); console.log(f, JSON.stringify(st))
    }
    if (err.length) console.log('FEHLER', era, [...new Set(err)].slice(0, 6).join('\n')); await p.close()
  }))
} finally { await b.close(); s.close(); (await import('node:fs')).rmSync(out, { recursive: true, force: true }) }
