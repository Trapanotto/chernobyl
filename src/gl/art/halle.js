// Gezeichnete Flächen dieses Ortes: name(g, breite, höhe, spec)
const zahl = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v) } // fest statt zufällig
export default {
  // Schaltschränke nebeneinander, n Felder
  h_schrank(g, w, h, { n = 1, tot = 0 }) {
    const f = w / n
    g.fillStyle = tot ? '#5b6259' : '#8f9c90'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < n; i++) {
      const x = i * f, u = f / 10, v = h / 24, z = k => zahl(i * 17 + k)
      g.strokeStyle = '#3b433d'; g.lineWidth = Math.max(1, u * .22); g.strokeRect(x + u * .3, v * .4, f - u * .6, h - v * .8)
      g.fillStyle = '#69756b'; g.fillRect(x + u, v * 1.4, u * 8, v * 9)
      for (let k = 0; k < 4; k++) { const a = x + u * (1.5 + (k % 2) * 4), b = v * (2 + (k >> 1) * 3.3); g.fillStyle = '#1b1f1c'; g.fillRect(a, b, u * 3.1, v * 2.7); g.fillStyle = tot ? '#8d8a7b' : '#e6e1cf'; g.fillRect(a + u * .25, b + v * .25, u * 2.6, v * 2.2); g.strokeStyle = '#a02b1c'; g.beginPath(); g.moveTo(a + u * 1.5, b + v * 2.2); g.lineTo(a + u * (.6 + z(k) * 1.8), b + v * .7); g.stroke() }
      for (let k = 0; k < 6; k++) { g.fillStyle = tot ? '#2b2d28' : ['#d8432b', '#e2b437', '#5fbf6b', '#e9e4d0'][Math.floor(z(k + 9) * 4)]; g.beginPath(); g.arc(x + u * (1.8 + k * 1.28), v * 9.4, u * .36, 0, 7); g.fill() }
      if (z(3) > .4) for (let k = 0; k < 8; k++) { g.fillStyle = '#20231f'; g.fillRect(x + u * (1.4 + (k % 4) * 1.9), v * (11.4 + (k >> 2) * 1.7), u * .9, v * .9) }
      else { g.fillStyle = '#c9c4ae'; g.fillRect(x + u * 2, v * 11.4, u * 6, v * 1.4) }
      g.strokeStyle = '#556057'; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x + u * 2, v * (16.5 + k * .7)); g.lineTo(x + u * 8, v * (16.5 + k * .7)); g.stroke() }
      g.fillStyle = '#2a2f2b'; g.fillRect(x + u * 8.6, v * 13.5, u * .5, v * 1.8)
    }
  },
  h_streifen(g, w, h) {
    g.fillStyle = '#d5a01c'; g.fillRect(0, 0, w, h); g.fillStyle = '#191916'
    for (let x = -h; x < w + h; x += h * 1.5) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.lineTo(x + h * 1.75, 0); g.lineTo(x + h * .75, h); g.fill() }
  },
  h_block4(g, w, h, { alt = 0 }) {
    g.globalAlpha = alt ? .45 : 1; g.strokeStyle = g.fillStyle = '#2f5f58'; g.lineWidth = w * .05; g.beginPath(); g.arc(w / 2, h / 2, w * .45, 0, 7); g.stroke()
    g.font = `800 ${h * .66}px "Arial Narrow",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4', w / 2, h * .54)
  },
  // Plan der Kanäle, wie er als Tafel an der Wand hängen könnte
  h_kanalplan(g, w, h, { alt = 0 }) {
    g.fillStyle = alt ? '#8e8874' : '#ddd6bf'; g.fillRect(0, 0, w, h); const n = 44, c = Math.min(w * .92, h * .8) / n, X = w / 2 - c * n / 2, Y = h * .14
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (Math.hypot(i - 21.5, j - 21.5) > 21.8) continue; g.fillStyle = i % 4 === 1 && j % 4 === 1 ? ['#b8402c', '#c9982a', '#2f7f7a'][(i * 3 + j) % 3] : '#b7b19c'; g.fillRect(X + i * c, Y + j * c, c * .82, c * .82) }
    g.fillStyle = '#25241d'; g.font = `700 ${h * .07}px Arial,sans-serif`; g.textAlign = 'center'; g.fillText('БЛОК № 4', w / 2, h * .09)
  },
  h_uhr(g, w, h, { tot = 0 }) {
    g.fillStyle = '#23272a'; g.beginPath(); g.arc(w / 2, h / 2, w * .5, 0, 7); g.fill(); g.fillStyle = tot ? '#77736a' : '#e9e5d8'; g.beginPath(); g.arc(w / 2, h / 2, w * .44, 0, 7); g.fill()
    g.strokeStyle = '#1b1b19'; g.lineCap = 'round'; const z = (a, l, d) => { g.lineWidth = w * d; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(a) * w * l, h / 2 - Math.cos(a) * w * l); g.stroke() }
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = w * .03; g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * w * .4, h / 2 - Math.cos(a) * w * .4); g.lineTo(w / 2 + Math.sin(a) * w * .34, h / 2 - Math.cos(a) * w * .34); g.stroke() }
    if (!tot) { z(5.06, .2, .05); z(5.24, .32, .035) }
  },
  h_strahlung(g, w, h) {
    g.fillStyle = '#dcae24'; g.beginPath(); g.moveTo(w / 2, h * .03); g.lineTo(w * .99, h * .95); g.lineTo(w * .01, h * .95); g.fill(); g.strokeStyle = g.fillStyle = '#a3261b'; g.lineWidth = w * .05; g.beginPath(); g.moveTo(w / 2, h * .09); g.lineTo(w * .94, h * .91); g.lineTo(w * .06, h * .91); g.closePath(); g.stroke()
    const x = w / 2, y = h * .64, r = w * .2; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3 + Math.PI / 3; g.beginPath(); g.arc(x, y, r, a - .52, a + .52); g.arc(x, y, r * .3, a + .52, a - .52, true); g.fill() }
  },
  h_milch(g, w, h) { // mattes Fensterglas gegen die Sonne
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,238,206,.72)'); v.addColorStop(1, 'rgba(255,218,165,.5)'); g.fillStyle = v; g.fillRect(-1, -1, w + 2, h + 2)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(${zahl(i * 9 + j) > .5 ? '255,250,235' : '190,170,140'},${zahl(i + j * 7) * .16})`; g.fillRect(i * w / 6, j * h / 8, w / 6, h / 8) }
  },
  h_kabine(g, w, h, { n = 6 }) { // erleuchtete Fenster einer Warte
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#ffdf9c'); v.addColorStop(.5, '#b98d4e'); v.addColorStop(1, '#3e3626'); g.fillStyle = v; g.fillRect(0, 0, w, h)
    g.fillStyle = '#2a251c'; for (let i = 0; i < n * 2; i++) { const a = zahl(i) * w; g.fillRect(a, h * (.62 + zahl(i + 5) * .2), w * .05, h) }
    g.fillStyle = '#22302d'; for (let i = 0; i <= n; i++) g.fillRect(i * w / n - w * .008, 0, w * .016, h)
  }
}
