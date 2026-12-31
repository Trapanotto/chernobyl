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
  const pre = `<link rel="preload" as="fetch" crossorigin href="tex/start.webp?${v}"><link rel="preload" as="fetch" crossorigin href="tex/sky1.webp?${v}">`
  const html = readFileSync('src/index.html', 'utf8').replace('<!--preload-->', pre).replace('/*css*/', () => css.trim()).replace('/*js*/', () => `V=${JSON.stringify(v)};` + js.replaceAll('</script', '<\\/script'))
  writeFileSync(out + '/index.html', html); writeFileSync(out + '/.nojekyll', '')
  return { v, html: gzipSync(html).length, worker: gzipSync(wk).length }
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.bin': 'application/octet-stream' }
export function serve(port = 0, root = '_site') {
  return new Promise(ok => { const s = createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(root, p); if (p.includes('..') || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end() } let b = readFileSync(f); const h = { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }; if (/\.(html|js|svg)$/.test(f)) { b = gzipSync(b); h['content-encoding'] = 'gzip' } h['content-length'] = b.length; r.writeHead(200, h); r.end(b) }).listen(port, '127.0.0.1', () => ok(s)) })
}
if (process.argv[1]?.endsWith('build.mjs')) {
  const i = process.argv.indexOf('--out'), out = i > 0 ? process.argv[i + 1] : '_site', r = await site(out)
  console.log(`Fassung ${r.v}: Seite ${(r.html / 1024).toFixed(1)} KB, Worker ${(r.worker / 1024).toFixed(1)} KB (gzip)`)
  if (process.argv.includes('--serve')) { const s = await serve(+process.env.PORT || 4173, out); console.log('http://127.0.0.1:' + s.address().port) }
}
