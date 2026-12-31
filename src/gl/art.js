import halle from './art/halle.js'
import warte from './art/warte.js'
import kraftwerk from './art/kraftwerk.js'
import prypjat from './art/prypjat.js'
// Gezeichnete Flächen für b.sign({art:'name'}). Orte ergänzen hier ihre eigenen.
export const art = {
  ...halle, ...warte, ...kraftwerk, ...prypjat,
  // Rundinstrument mit Zeiger. v: 0..1
  dial(g, w, h, { v = .4, bg = '#e9e6d8', fg = '#1c1c1a' }) {
    g.fillStyle = '#20231f'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(w * .07, h * .07, w * .86, h * .86); g.strokeStyle = fg; g.lineWidth = Math.max(1, w * .02)
    const x = w / 2, y = h * .78, r = w * .36, A = t => Math.PI * (1.2 + .6 * t)
    for (let i = 0; i <= 10; i++) { const a = A(i / 10), k = i % 5 ? .88 : .78; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); g.stroke() }
    g.strokeStyle = '#a5291c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(A(v)) * r * .95, y + Math.sin(A(v)) * r * .95); g.stroke()
  },
  radiation(g, w, h) {
    g.fillStyle = '#e8b923'; g.beginPath(); g.moveTo(w / 2, h * .04); g.lineTo(w * .98, h * .94); g.lineTo(w * .02, h * .94); g.fill(); g.strokeStyle = g.fillStyle = '#15130c'; g.lineWidth = w * .04; g.stroke()
    const x = w / 2, y = h * .64, r = w * .2; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill()
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3 + Math.PI / 3; g.beginPath(); g.arc(x, y, r, a - .52, a + .52); g.arc(x, y, r * .3, a + .52, a - .52, true); g.fill() }
  }
}
