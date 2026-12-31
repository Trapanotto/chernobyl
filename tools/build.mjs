// Baut _site: eine HTML-Datei mit eingebettetem Hauptprogramm, dazu Worker, Texturen und Licht.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { createServer } from 'node:http'
import { join, extname } from 'node:path'
export async function site(out = '_site') {
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true }); cpSync('public', out, { recursive: true })
  const glsl = { name: 'glsl', setup(b) { b.onLoad({ filter: /shaders\.js$/ }, a => ({ contents: readFileSync(a.path, 'utf8').replace(/ \/\/ [^\n`]*$/gm, '').replace(/^ +/gm, ''), loader: 'js' })) } }
  const o = { bundle: true, minify: true, write: false, target: ['es2022', 'safari16.4'], charset: 'utf8', legalComments: 'none', plugins: [glsl], logLevel: 'warning' }
  const [m, w, c] = await Promise.all([build({ ...o, entryPoints: ['src/main.js'], format: 'iife' }), build({ ...o, entryPoints: ['src/worker.js'], format: 'iife' }), build({ ...o, entryPoints: ['src/style.css'] })])
  const js = m.outputFiles[0].text, wk = w.outputFiles[0].contents, css = c.outputFiles[0].text, h = createHash('sha256').update(js).update(wk)
  const walk = d => readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]); for (const f of walk('public')) h.update(readFileSync(f))
  const v = h.digest('hex').slice(0, 10); writeFileSync(out + '/worker.js', wk); cpSync('src/sw.js', out + '/sw.js')
  // Worker, Licht und Laub laufen schon an, während das Hauptprogramm noch lädt
  const early = `V="${v}";try{W=new Worker("worker.js?"+V,{name:V});W.onerror=function(){WE=1};L={};(function(h){if(!h[0]){try{var a=JSON.parse(localStorage.block4).at;h=[a.zone,["1986","nacht","2019"][a.era]]}catch(e){h=["halle"]}}var e=Math.max(0,["1986","nacht","2019"].indexOf(h[1])),z=h[0];if(/^(halle|warte|kraftwerk|prypjat)$/.test(z)){L[z+e]=fetch("light/"+z+"-"+e+".bin?"+V);L[z+e].catch(function(){});if(/^[kp]/.test(z)){L.f=fetch("tex/flora.webp?"+V);L.f.catch(function(){})}}})(location.hash.slice(1).split("-"))}catch(e){}`
  const pre = `<script>${early}</script><link rel="preload" as="fetch" crossorigin href="tex/start.webp?${v}"><link rel="preload" as="fetch" crossorigin href="tex/sky1.webp?${v}">`
  const html = readFileSync('src/index.html', 'utf8').replace('<!--preload-->', pre).replace('/*css*/', () => css.trim()).replace('/*js*/', () => js.replaceAll('</script', '<\\/script'))
  writeFileSync(out + '/index.html', html); writeFileSync(out + '/.nojekyll', '')
  return { v, html: gzipSync(html).length, worker: gzipSync(wk).length }
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.bin': 'application/octet-stream' }
// net (optional): { ms, mbit, bytes } drosselt alle Antworten über eine gemeinsame Leitung, auch die des Workers.
export function serve(port = 0, root = '_site', net = null) {
  let line = Promise.resolve(); const wait = ms => new Promise(r => setTimeout(r, ms))
  return new Promise(ok => { const s = createServer(async (q, r) => { const gen = net?.gen; let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(root, p); if (p.includes('..') || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end() } let b = readFileSync(f); const h = { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }; if (/\.(html|js|svg)$/.test(f)) { b = gzipSync(b); h['content-encoding'] = 'gzip' } h['content-length'] = b.length; if (net?.mbit) {
      const fresh = !net.warm; net.warm = true; await wait(net.ms * (fresh ? 3 : 1)) // erste Anfrage: TCP und TLS dazu, danach eine Verbindung wie bei HTTP/2
      r.writeHead(200, h)
      for (let i = 0; i < b.length; i += 8192) { if (gen !== net.gen || r.destroyed) return r.destroy(); const c = b.subarray(i, i + 8192); await (line = line.then(async () => { if (gen !== net.gen) return; const t = net.free = Math.max(net.free || 0, performance.now()) + c.length / (net.mbit * 125); const d = t - performance.now(); if (d > 1) await wait(d) })); net.bytes += c.length; r.write(c) }
      return r.end()
    }
    r.writeHead(200, h); r.end(b) }).listen(port, '127.0.0.1', () => ok(s)) })
}
if (process.argv[1]?.endsWith('build.mjs')) {
  const i = process.argv.indexOf('--out'), out = i > 0 ? process.argv[i + 1] : '_site', r = await site(out)
  console.log(`Fassung ${r.v}: Seite ${(r.html / 1024).toFixed(1)} KB, Worker ${(r.worker / 1024).toFixed(1)} KB (gzip)`)
  if (process.argv.includes('--serve')) { const s = await serve(+process.env.PORT || 4173, out); console.log('http://127.0.0.1:' + s.address().port) }
}
