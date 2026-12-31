// Gezeichnete Flächen dieses Ortes: name(g, breite, höhe, spec)
const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const R = (g, c, ...r) => { g.fillStyle = c; g.fillRect(...r) }
const T = (g, s, x, y, h, c, w = 800, max) => { g.font = `${w} ${h}px "Arial Narrow","Roboto Condensed",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y, max) }
const flecken = (g, w, h, n, r, c) => { for (let i = 0; i < n; i++) R(g, c, r() * w, r() * h, r() * w * .04 + 1, r() * h * .3) }
export default {
  // Ein Geschoss eines Plattenbaus, vier Achsen breit. Glas bleibt durchsichtig, dahinter liegt spiegelndes Material.
  platte(g, w, h, { v = 0, era = 0, typ = 0 }) {
    const r = zufall(v * 97 + typ * 13 + 5), alt = era === 2, b = w / 4
    R(g, '#d9d5cb', 0, 0, w, h)
    for (let i = 0; i < 260; i++) R(g, r() < .5 ? 'rgba(90,84,74,.10)' : 'rgba(255,255,255,.12)', r() * w, r() * h, 2, 2)
    for (let i = 0; i < 4; i++) {
      const x = i * b, breit = typ === 1 ? .62 : i % 2 ? .62 : .42, fw = b * breit, fx = x + (b - fw) / 2, fy = h * .17, fh = h * .5, loggia = typ === 0 && i === 1 + v % 2
      R(g, 'rgba(60,55,48,.45)', x, 0, 1.5, h) // Plattenfuge
      if (typ === 2) continue
      if (loggia) { R(g, '#6b675f', x + b * .06, h * .06, b * .88, h * .86); R(g, 'rgba(0,0,0,.35)', x + b * .06, h * .06, b * .88, h * .16) }
      if (alt) { const q = g.createLinearGradient(0, fy + fh, 0, h); q.addColorStop(0, 'rgba(70,60,46,.55)'); q.addColorStop(1, 'rgba(70,60,46,0)'); g.fillStyle = q; g.fillRect(fx, fy + fh, fw, h - fy - fh) }
      const fl = breit > .5 ? 3 : 2, rahmen = alt ? '#8a8475' : '#e6e3da', sp = h * .028
      R(g, rahmen, fx, fy, fw, fh)
      for (let k = 0; k < fl; k++) {
        const s = fw / fl, X = fx + k * s + sp, W = s - sp * 1.6, Y = fy + sp, H = fh - sp * 2; g.clearRect(X, Y, W, H)
        const z = r()
        if (alt) { if (z < .72) R(g, `rgba(14,16,17,${.86 + r() * .12})`, X, Y, W, H); if (z > .3 && z < .5) { g.fillStyle = 'rgba(120,132,130,.75)'; g.beginPath(); g.moveTo(X, Y + H); g.lineTo(X + W, Y + H); g.lineTo(X + W * r(), Y + H * .4); g.lineTo(X, Y + H * .65); g.fill() } }
        else { R(g, 'rgba(16,22,26,.35)', X, Y, W, H); if (z < .62) { const c = ['rgba(226,221,206,.72)', 'rgba(206,190,150,.72)', 'rgba(188,120,86,.6)', 'rgba(150,172,160,.6)'][(v + i) % 4]; if (k !== 1 || z < .2) R(g, c, k === fl - 1 ? X + W * .3 : X, Y, W * .7, H); R(g, 'rgba(230,226,214,.5)', X, Y, W, H * .22) } }
      }
      R(g, 'rgba(0,0,0,.3)', fx, fy - 1.5, fw, 2.5); R(g, alt ? '#8b8576' : '#b9b5aa', fx - 2, fy + fh, fw + 4, Math.max(2, h * .025))
      if (loggia) { const c = ['#8fb0b4', '#d8c390', '#b9cdb0', '#cfa58c'][v % 4]; R(g, alt ? '#9a9584' : c, x + b * .04, h * .6, b * .92, h * .33); for (let k = 0; k < 9; k++) R(g, 'rgba(0,0,0,.14)', x + b * (.04 + k * .102), h * .6, 1.5, h * .33); R(g, 'rgba(255,255,255,.35)', x + b * .04, h * .59, b * .92, 2) }
    }
    R(g, 'rgba(60,55,48,.5)', 0, h - 2, w, 2); R(g, 'rgba(255,255,255,.2)', 0, 0, w, 1)
    if (alt) { flecken(g, w, h, 26, r, 'rgba(62,54,42,.16)'); flecken(g, w, h, 10, r, 'rgba(74,86,44,.22)') }
  },
  licht(g, w, h, { v = 0 }) { // erleuchtetes Fenster
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, ['#fff0cf', '#ffd9a0', '#ffe2c4', '#d9ecff'][v]); q.addColorStop(1, ['#e8a95a', '#c9803a', '#d08a5c', '#7fa6c8'][v]); g.fillStyle = q; g.fillRect(0, 0, w, h)
    R(g, ['rgba(160,70,30,.5)', 'rgba(120,80,20,.45)', 'rgba(190,120,60,.5)', 'rgba(60,90,120,.45)'][v], 0, 0, w * .24, h); R(g, 'rgba(150,80,40,.45)', w * .8, 0, w * .2, h); g.strokeStyle = 'rgba(40,26,16,.9)'; g.lineWidth = w * .05; g.strokeRect(0, 0, w, h); R(g, 'rgba(40,26,16,.9)', w * .48, 0, w * .045, h)
    if (v === 1) { g.fillStyle = 'rgba(60,34,20,.7)'; g.beginPath(); g.ellipse(w * .66, h * .86, w * .09, h * .2, 0, 0, 7); g.fill() }
  },
  hochfenster(g, w, h, { era = 0, v = 0 }) { // hohe Fensterfelder des Kulturpalasts
    const r = zufall(v * 31 + 3), n = 4; R(g, era === 2 ? '#8b8576' : '#cfcabd', 0, 0, w, h)
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const x = w * (i + .12) / n, y = h * (.05 + j * .31), a = w * .8 / n, b = h * .28; g.clearRect(x, y, a, b); if (era === 2 && r() < .7) R(g, 'rgba(14,16,17,.92)', x, y, a, b); else R(g, `rgba(20,30,36,${.1 + r() * .3})`, x, y, a, b) }
  },
  plakat(g, w, h, { era = 0 }) {
    if (era === 2) { // Holzplatte mit Resten von verblichenem Papier
      R(g, '#6f6653', 0, 0, w, h); const r = zufall(8); for (let i = 0; i < 90; i++) R(g, r() < .5 ? 'rgba(40,34,26,.14)' : 'rgba(150,140,115,.12)', r() * w, 0, 1 + r() * w * .02, h)
      const fetzen = (x, y, a, b, c) => { g.beginPath(); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283, k = .72 + r() * .34, C = Math.cos(t), S = Math.sin(t), q = 1 / Math.max(Math.abs(C), Math.abs(S)) * k; g.lineTo(x + C * q * a, y + S * q * b) } g.closePath(); g.save(); g.clip(); R(g, c, 0, 0, w, h); return () => g.restore() }
      let zu = fetzen(w * .43, h * .23, w * .4, h * .24, '#8d5a4a'); T(g, '1 МАЯ', w / 2, h * .25, h * .34, '#b5a88e'); zu(); zu = fetzen(w * .68, h * .6, w * .3, h * .16, '#a89e86'); T(g, 'ОТКРЫТИЕ ПАРКА', w / 2, h * .57, h * .115, '#6b6c68', 800, w * .9); zu(); fetzen(w * .2, h * .86, w * .17, h * .11, '#a0967e')()
      for (let i = 0; i < 60; i++) R(g, 'rgba(58,48,34,.2)', r() * w, r() * h, r() * w * .012 + 1, r() * h * .25); return }
    R(g, '#e6ddc4', 0, 0, w, h); R(g, '#b02a20', 0, 0, w, h * .46); T(g, '1 МАЯ', w / 2, h * .25, h * .34, '#f4e9cc')
    T(g, 'ОТКРЫТИЕ ПАРКА', w / 2, h * .57, h * .115, '#2b3a4a', 800, w * .9)
    g.strokeStyle = '#c4901e'; g.lineWidth = h * .012; g.beginPath(); g.arc(w * .5, h * .81, h * .135, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = w * .5 + Math.cos(a) * h * .135, y = h * .81 + Math.sin(a) * h * .135; g.beginPath(); g.moveTo(w * .5, h * .81); g.lineTo(x, y); g.stroke(); R(g, '#c4901e', x - h * .014, y, h * .028, h * .034) }
    g.strokeStyle = '#a5321f'; g.lineWidth = h * .02; g.beginPath(); g.moveTo(w * .4, h * .97); g.lineTo(w * .5, h * .81); g.lineTo(w * .6, h * .97); g.stroke(); T(g, 'КАРУСЕЛИ', w * .19, h * .82, h * .06, '#2b3a4a'); T(g, 'АВТОДРОМ', w * .81, h * .82, h * .06, '#2b3a4a')
  },
  mosaik(g, w, h, { era = 0 }) { // Fliesenbild an der Haltestelle: Fluss, Sonne, Wald
    const n = 30, m = Math.round(n * h / w), r = zufall(21)
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = i / n, y = j / m, d = Math.hypot((x - .7) * 1.8, y - .35); let c = y > .68 + .06 * Math.sin(x * 9) ? ['#2f6f8c', '#3d86a0', '#28607c'] : d < .2 ? ['#d9a52c', '#e2b84a'] : d < .28 ? ['#c4642c'] : y > .5 - .12 * Math.sin(x * 5 + 1) ? ['#4d7a44', '#5f8c4e'] : ['#cfc6a8', '#c2ba9c']; if (era === 2 && r() < .16) c = ['#9a958a']; R(g, c[r() * c.length | 0], i * w / n + .6, j * h / m + .6, w / n - .9, h / m - .9) }
  },
  fahrplan(g, w, h, { era = 0 }) {
    R(g, era === 2 ? '#a09a86' : '#e4e0cf', 0, 0, w, h); T(g, 'РАСПИСАНИЕ', w / 2, h * .1, h * .09, '#2c4252', 800, w * .9); const r = zufall(4)
    g.globalAlpha = era === 2 ? .35 : 1; for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) T(g, `${6 + j + i}:${['05', '20', '35', '50'][r() * 4 | 0]}`, w * (.17 + i * .22), h * (.24 + j * .08), h * .055, '#333', 500); g.globalAlpha = 1
  },
  kreide(g, w, h) { // Hüpfkästchen
    const r = zufall(12), k = h / 7.4; g.strokeStyle = 'rgba(236,232,220,.8)'; g.lineWidth = w * .022; g.lineCap = 'round'; let n = 1
    const kasten = (x, y) => { for (const [a, b, c, d] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) { g.beginPath(); g.moveTo(x + a * k + r() * 3, y + b * k + r() * 3); g.lineTo(x + c * k - r() * 3, y + d * k + r() * 3); g.stroke() } T(g, String(n++), x + k / 2, y + k / 2, k * .5, 'rgba(236,232,220,.75)', 500) }
    let y = h - k * 1.05; for (const z of [1, 1, 2, 1, 2, 1]) { for (let i = 0; i < z; i++) kasten(w / 2 - k * z / 2 + i * k, y); y -= k }
    g.beginPath(); g.arc(w / 2, y + k, k * .75, Math.PI, 0); g.stroke()
    const o = g.globalCompositeOperation; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 500; i++) R(g, 'rgba(0,0,0,.8)', r() * w, r() * h, 2 + r() * 3, 1.5); g.globalCompositeOperation = o
  },
  // Bodenflecken, zum Rand hin auslaufend
  riss(g, w, h, { v = 0, era = 0 }) {
    const r = zufall(v * 17 + 40), alt = era === 2; g.lineCap = 'round'; g.lineJoin = 'round'
    const zweig = (x, y, a, l, d) => { const P = [[x, y]]; for (let i = 0; i < l; i++) { const k = a + (r() - .5) * 1.7; a += (r() - .5) * .5; x += Math.cos(k) * w * .019; y += Math.sin(k) * w * .019; P.push([x, y]); if (d > 1 && r() < .11) zweig(x, y, a + (r() < .5 ? 1 : -1) * (.6 + r() * .6), l * .45 | 0, d - 1) } for (const [c, b] of alt ? [['rgba(78,82,44,.2)', 3], ['rgba(34,31,26,.62)', .7]] : [['rgba(50,44,36,.4)', .6]]) { g.strokeStyle = c; g.lineWidth = b * d * w / 260; g.beginPath(); P.forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.stroke() } }
    zweig(w * .08, h * (.3 + r() * .4), 0, 44, 2)
  },
  fleck(g, w, h, { v = 0 }) { const r = zufall(v + 70); for (let i = 0; i < 14; i++) { const x = w * (.3 + r() * .4), y = h * (.3 + r() * .4), q = w * (.08 + r() * .2), k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(44,38,32,.05)'); k.addColorStop(1, 'rgba(44,38,32,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h) } },
  moosfleck(g, w, h, { v = 0 }) { const r = zufall(v * 5 + 90); for (let i = 0; i < 900; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * r() ** .3 * w * .44 * (.7 + .3 * Math.sin(a * 3 + v * 2)), s = w * (.008 + r() * .02) * (1.15 - d / w); g.fillStyle = ['rgba(86,98,38,.5)', 'rgba(66,78,30,.5)', 'rgba(108,112,48,.45)', 'rgba(52,58,26,.45)'][r() * 4 | 0]; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, s, 0, 7); g.fill() } },
  laub(g, w, h, { v = 0 }) {
    const r = zufall(v * 9 + 120)
    for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = r() ** .75 * w * .46, s = w * (.009 + r() * .011); g.save(); g.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); g.rotate(r() * 6.28); g.fillStyle = 'rgba(20,16,10,.35)'; g.beginPath(); g.ellipse(s * .3, s * .3, s, s * .62, 0, 0, 7); g.fill(); g.fillStyle = ['#a5802e', '#8c6428', '#b5963a', '#6f4d24', '#93702c', '#7d5a30', '#a8622a'][r() * 7 | 0]; g.beginPath(); g.moveTo(-s * 1.2, 0); g.quadraticCurveTo(0, -s * (.7 + r() * .3), s * 1.2, 0); g.quadraticCurveTo(0, s * (.7 + r() * .3), -s * 1.2, 0); g.fill(); g.restore() }
  },
  blitz(g, w, h) { g.fillStyle = '#e0b62a'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#1c1a16'; g.beginPath(); g.moveTo(w * .56, h * .3); g.lineTo(w * .4, h * .66); g.lineTo(w * .52, h * .64); g.lineTo(w * .44, h * .92); g.lineTo(w * .64, h * .56); g.lineTo(w * .51, h * .58); g.fill() },
  blech(g, w, h) { g.fillStyle = '#8b8778'; g.beginPath(); g.moveTo(w / 2, h * .04); g.lineTo(w * .98, h * .94); g.lineTo(w * .02, h * .94); g.fill() }
}
