// Verpackt die CC0-Texturen und den Himmel. Quelle: Ordner mit den Originalen
// (Standard: quellen/, siehe QUELLEN.md). Aufruf: node tools/textures.mjs <ordner>
import sharp from 'sharp'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { setPriority } from 'node:os'
import { list, textured, LAYERS } from '../src/materials.js'
import { TAU } from '../src/math.js'
setPriority(10); sharp.concurrency(2) // andere Programme nicht ausbremsen
const nur = process.argv[3] // z. B. 'flora', um nur einen Teil neu zu packen
const src = process.argv[2] || 'quellen', out = 'public/tex'
mkdirSync(out, { recursive: true })
const raw = async (file, size) => sharp(`${src}/${file}`).resize(size, size, { kernel: 'lanczos3' }).removeAlpha().toColourspace('srgb').raw().toBuffer()
const enc = (data, w, h, c, q) => sharp(data, { raw: { width: w, height: h, channels: c } }).webp({ quality: q, smartSubsample: true, effort: 4, alphaQuality: 80 }).toBuffer()
function neutral(d, soft = 1) { // Mittelwert je Kanal auf 128
  const m = [0, 0, 0]
  for (let i = 0; i < d.length; i++) m[i % 3] += d[i]
  const n = d.length / 3, o = Buffer.alloc(d.length)
  // Dunkle Kanäle nicht übermäßig verstärken: Helligkeit über alle Kanäle, Farbe nur teilweise
  const g = (m[0] + m[1] + m[2]) / 3 / n
  for (let i = 0; i < d.length; i += 3) {
    const lum = (d[i] + d[i + 1] + d[i + 2]) / 3 / g
    for (let k = 0; k < 3; k++) { const own = d[i + k] / Math.max(12, m[k] / n); o[i + k] = Math.min(255, Math.max(0, 128 * (lum + (own - lum) * .55 * soft))) }
  }
  return o
}
function pack(parts) {
  let at = 0; const dir = {}
  for (const [k, b] of parts) { dir[k] = [at, b.length]; at += b.length }
  const head = Buffer.from(JSON.stringify(dir)), len = Buffer.alloc(4); len.writeUInt32LE(head.length)
  return Buffer.concat([len, head, ...parts.map(p => p[1])])
}
const flora = async (size, q) => {
  const w = size * 2, o = Buffer.alloc(w * size * 4)
  for (const [k, n] of ['twigs', 'plants'].entries()) {
    const c = await raw(`flora_${n}_Color.jpg`, size), d = await raw(`flora_${n}_Detail.jpg`, size)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3, j = (y * w + x + k * size) * 4
      o[j] = c[i]; o[j + 1] = c[i + 1]; o[j + 2] = c[i + 2]; o[j + 3] = d[i + 2]
    }
  }
  return enc(o, w, size, 4, q)
}
writeFileSync(out + '/flora.webp', await flora(256, 60))
if (nur === 'flora') process.exit()
// Startstreifen
const S = 64, strip = Buffer.alloc(S * S * LAYERS * 3, 128)
for (const [i, n] of textured.entries()) neutral(await raw(list[n][0] + '_Diffuse.jpg', S)).copy(strip, (i + 1) * S * S * 3)
writeFileSync(out + '/start.webp', await enc(strip, S, S * LAYERS, 3, 60))
await Promise.all([[512, 72, 74], [1024, 80, 80]].map(async ([size, qc, qn]) => {
  const color = [], relief = []
  await Promise.all(textured.map(async n => {
    const f = list[n][0], t = await raw(f + '_Diffuse.jpg', size)
    color.push([n, await enc(neutral(t), size, size, 3, qc)])
    const nm = await raw(f + '_nor_gl.jpg', size).catch(() => null), r = await raw(f + '_Rough.jpg', size).catch(() => null)
    if (!nm) return
    let mean = 0; if (r) { for (let i = 0; i < r.length; i += 3) mean += r[i]; mean /= r.length / 3 }
    for (let i = 0; i < nm.length; i += 3) nm[i + 2] = r ? Math.min(255, r[i] / mean * 128) : 128
    relief.push([n, await enc(nm, size, size, 3, qn)])
  }))
  const order = (a, b) => textured.indexOf(a[0]) - textured.indexOf(b[0]); color.sort(order); relief.sort(order)
  color.push(['flora', await flora(size, 78)])
  writeFileSync(`${out}/c${size}.bin`, pack(color)); writeFileSync(`${out}/n${size}.bin`, pack(relief))
}))
// Himmel: RGBE lesen, Sonne kappen, als x/(1+x) in WebP ablegen
const b = readFileSync(`${src}/evening_road_01_puresky_2k.hdr`)
let p = b.indexOf('\n\n') + 2; const e = b.indexOf('\n', p), [, H, W] = b.toString('latin1', p, e).match(/-Y (\d+) \+X (\d+)/).map(Number); p = e + 1
const px = new Float32Array(W * H * 3), row = new Uint8Array(W * 4)
for (let y = 0; y < H; y++) {
  p += 4
  for (let c = 0; c < 4; c++) for (let x = 0; x < W;) { let n = b[p++]; if (n > 128) { n -= 128; row.fill(b[p++], c * W + x, c * W + x + n); x += n } else while (n--) row[c * W + x++] = b[p++] }
  for (let x = 0; x < W; x++) { const s = row[3 * W + x] ? 2 ** (row[3 * W + x] - 136) : 0; for (let k = 0; k < 3; k++) px[(y * W + x) * 3 + k] = row[k * W + x] * s }
}
let best = 0, bi = 0, sum = 0
for (let i = 0; i < px.length; i += 3) { const l = px[i] + px[i + 1] + px[i + 2]; if (l > best) { best = l; bi = i / 3 } if (i / 3 < W * H / 2) sum += Math.min(l / 3, 8) }
const sun = { u: (bi % W + .5) / W, elevation: (.5 - ((bi / W | 0) + .5) / H) * TAU / 2 }, avg = sum / (W * H / 2)
console.log('Sonne', sun, 'Höhe', sun.elevation * 180 / Math.PI, 'Mittel', avg, 'Maximum', best / 3)
for (const [w, name, q] of [[1024, 'sky1', 72], [2048, 'sky2', 86]]) {
  const h = w / 4, f = W / w, o = Buffer.alloc(w * h * 3) // nur obere Hälfte
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
    let v = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) v += Math.min(px[((y * f + j) * W + x * f + i) * 3 + k], 40 * avg)
    v = v / f / f / avg * .5; o[(y * w + x) * 3 + k] = Math.round(255 * Math.sqrt(v / (1 + v)))
  }
  writeFileSync(`${out}/${name}.webp`, await enc(o, w, h, 3, q))
}
writeFileSync('src/sky-data.js', `// erzeugt von tools/textures.mjs\nexport const skySun = ${JSON.stringify(sun)}\n`)
