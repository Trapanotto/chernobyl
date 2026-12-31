// Gezeichnete Flächen dieses Ortes: name(g, breite, höhe, spec)
const F = '"Arial Narrow","Roboto Condensed",Arial,sans-serif'
const text = (g, s, x, y, h, c, max, w = 700, al = 'center') => { g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.font = `${w} ${h}px ${F}`; g.fillText(s, x, y, max) }
export default {
  // Maschendraht und Gittermatte, durchsichtig
  masche(g, w, h) {
    g.strokeStyle = 'rgba(150,152,146,.8)'; g.lineWidth = Math.max(1, h / 150); const s = h / 20
    for (let i = -h; i < w + h; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i, 0); g.lineTo(i - h, h); g.stroke() }
  },
  gitter(g, w, h) {
    g.strokeStyle = 'rgba(104,122,112,.95)'; g.lineWidth = Math.max(1, h / 130)
    for (let i = 0; i <= 40; i++) { g.beginPath(); g.moveTo(i / 40 * w, 0); g.lineTo(i / 40 * w, h); g.stroke() }
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i / 8 * h); g.lineTo(w, i / 8 * h); g.stroke() }
  },
  // Blechtafel mit Ansicht des Werks
  werk(g, w, h, { old }) {
    g.fillStyle = old ? '#5d6a66' : '#2f5f74'; g.fillRect(0, 0, w, h); g.fillStyle = old ? '#8d9389' : '#86aab2'; g.fillRect(0, h * .2, w, h * .46); g.fillStyle = old ? '#6c705f' : '#6d8a4c'; g.fillRect(0, h * .62, w, h * .1)
    g.fillStyle = '#e4ddc8'; g.fillRect(w * .08, h * .5, w * .84, h * .13); for (const x of [.2, .42, .56, .78]) g.fillRect(w * x, h * .36, w * .12, h * .2)
    g.fillStyle = '#34434a'; for (let i = 0; i < 26; i++) g.fillRect(w * (.1 + i * .031), h * .54, w * .022, h * .03)
    for (const x of [.355, .72]) for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#e9e4d6' : '#b8382a'; g.fillRect(w * x, h * (.24 + i * .037), w * .02, h * .038) }
    text(g, 'ЧЕРНОБЫЛЬСКАЯ АЭС', w / 2, h * .1, h * .105, '#f0ead8', w * .92); text(g, 'имени В. И. ЛЕНИНА', w / 2, h * .79, h * .07, '#f0ead8', w * .8)
    text(g, 'ЭНЕРГОБЛОКИ 1 · 2 · 3 · 4', w / 2, h * .9, h * .07, '#e7c45a', w * .86)
  },
  parole(g, w, h, { t }) { g.fillStyle = '#9c2a20'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b75c'; g.lineWidth = h * .03; g.strokeRect(h * .07, h * .07, w - h * .14, h * .86); text(g, t, w / 2, h * .53, h * .5, '#ece2c6', w * .9) },
  widmung(g, w, h) {
    g.fillStyle = '#2b2c2b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8a36a'; g.lineWidth = h * .015; g.strokeRect(h * .04, h * .04, w - h * .08, h * .92)
    ;['ГЕРОЯМ, ПРОФЕСІОНАЛАМ –', 'ТИМ, ХТО ЗАХИСТИВ СВІТ', 'ВІД ЯДЕРНОЇ БІДИ', '1986 – 2006'].forEach((s, i) => text(g, s, w / 2, h * (.2 + i * .2), h * (i === 3 ? .17 : .12), '#d8c990', w * .86))
  },
  halt(g, w, h, { old }) { g.fillStyle = old ? '#9a8a4a' : '#e0b43a'; g.fillRect(0, 0, w, h); text(g, 'А', w / 2, h * .33, h * .5, '#1b1b18', w * .8); text(g, 'ЧАЭС – ПРИПЯТЬ', w / 2, h * .7, h * .12, '#1b1b18', w * .86); text(g, 'ОСТАНОВКА', w / 2, h * .86, h * .1, '#1b1b18', w * .8) },
  rolltor(g, w, h) { for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#8e979a' : '#9ca5a8'; g.fillRect(0, i / 22 * h, w, h / 22 + 1) } g.fillStyle = '#d8b23a'; for (let i = 0; i < 12; i += 2) g.fillRect(i / 12 * w, h * .94, w / 12, h * .06) }
}
