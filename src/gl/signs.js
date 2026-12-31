// Zeichnet alle Schilder und Instrumente eines Ortes in einen gemeinsamen Atlas.
import { id } from '../materials.js'
import { art } from './art.js'
export function drawSigns(w, size) {
  if (!w.signs.length) return null
  const c = document.createElement('canvas'), g = c.getContext('2d')
  // Auflösung je Schild nach Größe, dann gemeinsam einpassen
  const want = w.signs.map(({ spec, w: a, h }) => { const k = Math.min(spec.px || 110 / Math.sqrt(Math.max(.02, Math.min(a, h))), 640 / Math.max(a, h)); return [Math.max(12, a * k), Math.max(12, h * k)] })
  let k = size / 1536, place
  for (let n = 0; n < 24; n++, k *= .88) {
    const ord = want.map((s, i) => [i, Math.ceil(s[0] * k), Math.ceil(s[1] * k)]).sort((a, b) => b[2] - a[2]); let x = 2, y = 2, row = 0; place = []
    for (const [i, a, b] of ord) { if (x + a + 4 > size) { x = 2; y += row + 4; row = 0 } place[i] = [x, y, a, b]; x += a + 4; row = Math.max(row, b) }
    if (y + row + 2 <= size) break
  }
  c.width = size; c.height = Math.min(size, 2 ** Math.ceil(Math.log2(Math.max(...place.map(p => p[1] + p[3])) + 2)))
  w.signs.forEach(({ spec }, i) => {
    const [x, y, a, b] = place[i]; g.save(); g.translate(x, y); g.beginPath(); g.rect(-1, -1, a + 2, b + 2); g.clip()
    if (spec.art) art[spec.art]?.(g, a, b, spec)
    else {
      if (spec.bg) { g.fillStyle = spec.bg; g.fillRect(-1, -1, a + 2, b + 2) }
      if (spec.border) { g.strokeStyle = spec.border; g.lineWidth = Math.max(1.5, b * .05); g.strokeRect(b * .06, b * .06, a - b * .12, b - b * .12) }
      const L = String(spec.text || '').split('\n'), pad = spec.pad ?? .12, lh = b * (1 - pad * 2) / L.length; g.fillStyle = spec.fg || '#fff'; g.textBaseline = 'middle'; g.textAlign = spec.align || 'center'
      L.forEach((s, j) => { g.font = `${spec.weight || 700} ${lh * .86}px ${spec.font || '"Arial Narrow","Roboto Condensed",Arial,sans-serif'}`; g.fillText(s, spec.align === 'left' ? b * pad : a / 2, b * pad + lh * (j + .54), a * .92) })
    }
    g.restore()
  })
  for (let i = 0; i < w.verts; i++) if (w.nrm[i * 4 + 3] === id.sign) {
    const s = Math.floor(w.uv[i * 2] / 4 + .001), u = w.uv[i * 2] - s * 4, [x, y, a, b] = place[s]
    w.uv[i * 2] = (x + u * a) / c.width; w.uv[i * 2 + 1] = (y + (1 - w.uv[i * 2 + 1]) * b) / c.height
  }
  return c
}
