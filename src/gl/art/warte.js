// Gezeichnete Flächen dieses Ortes: name(g, breite, höhe, spec)
import { random } from '../../math.js'
const T = Math.PI * 2, F = '"Arial Narrow","Roboto Condensed",Arial,sans-serif'
const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, T); g.fill() }
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.stroke() }
const text = (g, c, s, x, y, h, max, al = 'center') => { g.fillStyle = c; g.font = `700 ${h}px ${F}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y, max) }
const dirt = (g, w, h, r, n, c = '60,48,30') => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = (.05 + r() * .25) * w, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(${c},${.1 + r() * .25})`); q.addColorStop(1, `rgba(${c},0)`); rect(g, q, 0, 0, w, h) } }
const LAMPS = ['АЗ-5', 'АЗМ', 'АЗСР', 'ГЦН-11', 'ГЦН-22', 'БРУ-К', 'БРУ-Б', 'АР-1', 'АР-2', 'ЛАР', 'ПК-ВС', 'УРОВЕНЬ БС', 'РАСХОД', 'ДАВЛ. БС', 'ТГ-7', 'ТГ-8', 'САОР', 'ПЭН-3', 'АПЭН', 'СРВ', 'ВАКУУМ', 'СУЗ', 'КГО', 'РЗК', 'СТОП', 'МПА', 'НЕИСПР.', 'ПЕРИОД']
export default {
  // Mnemotabelle der Kanäle: rund, quadratisches Raster. s: 0 ruhig, 1 Alarm, 2 ausgeräumt
  kanaele(g, w, h, { s = 0 }) {
    const r = random(41), q = random(9 + s), n = 49, c = w / (n + 1.6), m = w / 2
    disc(g, s === 2 ? '#4a463c' : '#22282a', m, m, m)
    const K = s === 2 ? ['#7d4036', '#4e6650', '#8b7a48', '#4d5f70'] : ['#c23a26', '#2f8f58', '#e2b13c', '#3c7fb4']
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i - 24, v = j - 24, a = r(), e = q(); if (Math.hypot(u, v) > 24.45) continue
      const rod = ((u % 4) + 4) % 4 === 0 && ((v % 4) + 4) % 4 === 2 || ((u % 4) + 4) % 4 === 2 && ((v % 4) + 4) % 4 === 0
      let f = rod ? K[a < .62 ? 0 : a < .8 ? 1 : a < .92 ? 2 : 3] : a < .5 ? '#b3b49c' : '#a5a993'
      if (s === 1) { const o = [Math.floor((u + 25) / 12.5), Math.floor((v + 25) / 12.5)].join(''); if (['12', '30', '21', '03'].includes(o) || e < .04) f = rod ? '#4a211a' : '#3f433e'; else if (e > .93) f = '#ff4a24' }
      if (s === 2) { if (e < .13 || Math.hypot(u - 7, v + 5) + e * 4 < 7) { rect(g, '#14130f', m + (u - .46) * c, m + (v - .46) * c, c * .94, c * .94); continue } if (!rod) f = e > .6 ? '#a39b82' : '#938c75' }
      const x = m + (u - .44) * c, y = m + (v - .44) * c, z = c * .86
      rect(g, f, x, y, z, z); rect(g, 'rgba(255,255,255,.28)', x, y, z, z * .16); rect(g, 'rgba(0,0,0,.3)', x, y + z * .84, z, z * .16)
      if (rod) rect(g, 'rgba(0,0,0,.45)', x + z * .32, y + z * .32, z * .36, z * .36)
    }
    for (const t of [-1, 0, 1]) { line(g, '#1a1d1c', c * .22, m + t * 12.5 * c, c, m + t * 12.5 * c, w - c); line(g, '#1a1d1c', c * .22, c, m + t * 12.5 * c, w - c, m + t * 12.5 * c) }
    if (s === 2) dirt(g, w, h, q, 14)
  },
  // Stellungsanzeiger: runde Skala mit Zeiger
  stellung(g, w, h, { v = 0, c = '#e6e3d2', a }) {
    const m = w / 2, r = m * .98; disc(g, '#17191a', m, m, r); disc(g, c, m, m, r * .84)
    for (let i = 0; i < 16; i++) { const t = i / 16 * T, k = i % 4 ? .7 : .56; line(g, '#26282a', w * (i % 4 ? .018 : .035), m + Math.cos(t) * r * .8, m + Math.sin(t) * r * .8, m + Math.cos(t) * r * k, m + Math.sin(t) * r * k) }
    const t = v * T - 1.57; line(g, a || '#b3261a', w * .065, m - Math.cos(t) * r * .25, m - Math.sin(t) * r * .25, m + Math.cos(t) * r * .7, m + Math.sin(t) * r * .7); disc(g, '#202224', m, m, r * .13)
    const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); disc(g, q, m, m, r * .84)
  },
  // Rechteckinstrument mit Bogenskala
  messer(g, w, h, { v = .4, u = '%', c = '#e9e6d6' }) {
    rect(g, '#1b1d1d', 0, 0, w, h); rect(g, c, w * .08, h * .08, w * .84, h * .7)
    const x = w / 2, y = h * .82, r = h * .58, A = t => Math.PI * (1.2 + .6 * t)
    g.strokeStyle = '#232526'; g.lineWidth = w * .015; g.beginPath(); g.arc(x, y, r, A(0), A(1)); g.stroke()
    g.strokeStyle = '#b3261a'; g.lineWidth = w * .03; g.beginPath(); g.arc(x, y, r * 1.05, A(.8), A(1)); g.stroke()
    for (let i = 0; i <= 20; i++) { const a = A(i / 20), k = i % 5 ? .92 : .82; line(g, '#232526', w * (i % 5 ? .009 : .018), x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); if (i % 5 === 0) text(g, '#232526', String(i * 5), x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, h * .08) }
    text(g, '#232526', u, x, h * .56, h * .11); line(g, '#101010', w * .02, x, y, x + Math.cos(A(v)) * r * .98, y + Math.sin(A(v)) * r * .98)
    rect(g, '#26292a', w * .08, h * .76, w * .84, h * .17); rect(g, '#c9c6b4', w * .3, h * .8, w * .4, h * .09)
  },
  // Schmales Profilinstrument
  profil(g, w, h, { v = .5, n = 1 }) {
    rect(g, '#1b1d1d', 0, 0, w, h); rect(g, '#e8e5d4', w * .16, h * .06, w * .68, h * .8)
    for (let i = 0; i <= 20; i++) { const y = h * (.1 + i * .036), l = i % 5 ? .2 : .34; rect(g, '#26282a', w * .2, y, w * l, h * .005 + .4); if (i % 5 === 0) text(g, '#26282a', String(100 - i * 5), w * .7, y, w * .19) }
    const y = h * (.82 - v * .72); rect(g, '#b3261a', w * .16, y - h * .008, w * .68, h * .016); rect(g, '#c9c6b4', w * .22, h * .895, w * .56, h * .05); text(g, '#333', String(n), w * .5, h * .92, h * .045)
  },
  // Streifenschreiber
  schreiber(g, w, h, { n = 0, s = 0 }) {
    const r = random(70 + n), x0 = w * .09, y0 = h * .09, a = w * .66, b = h * .74
    rect(g, '#1c1e1f', 0, 0, w, h); rect(g, s === 2 ? '#b7a77f' : '#e4e6d4', x0, y0, a, b)
    for (let i = 0; i <= 12; i++) rect(g, 'rgba(60,120,90,.35)', x0 + a * i / 12, y0, 1, b); for (let i = 0; i <= 14; i++) rect(g, 'rgba(60,120,90,.35)', x0, y0 + b * i / 14, a, 1)
    for (const c of ['#b3261a', '#23508a', '#2f6b45'].slice(0, 2 + n % 2)) {
      let v = .2 + r() * .6; g.strokeStyle = c; g.lineWidth = Math.max(1, w * .009); g.beginPath()
      for (let i = 0; i <= 60; i++) { v += (r() - .5) * .025; if (s === 1 && i < 9) v += (r() - .42) * .3; v = Math.min(.96, Math.max(.04, v)); g.lineTo(x0 + a * v, y0 + b * i / 60) } g.stroke()
    }
    rect(g, '#8f9492', x0, y0 + b * .02, a, h * .012); rect(g, '#e8e5d4', w * .8, y0, w * .12, b); for (let i = 0; i <= 20; i++) rect(g, '#26282a', w * .8, y0 + b * i / 20, w * (i % 5 ? .04 : .075), 1)
    rect(g, '#b3261a', w * .8, y0 + b * (.2 + r() * .6), w * .12, h * .014); rect(g, '#c9c6b4', w * .3, h * .88, w * .4, h * .055)
  },
  // Feld aus Leuchtschildern. on: Anteil leuchtender Felder
  tablo(g, w, h, { n = 0, c = 8, r: rows = 3, on = .1, s = 0 }) {
    const r = random(300 + n), a = w / c, b = h / rows; rect(g, '#191b1b', 0, 0, w, h)
    for (let j = 0; j < rows; j++) for (let i = 0; i < c; i++) {
      const t = LAMPS[r() * LAMPS.length | 0], q = r(), k = r(), lit = q < on, x = i * a + a * .06, y = j * b + b * .09, ww = a * .88, hh = b * .82
      if (s === 2 && q > .72) { rect(g, '#0c0c0a', x, y, ww, hh); continue }
      const f = s === 2 ? (k < .5 ? '#837b65' : '#6f6a58') : lit ? (s === 1 ? (k < .45 ? '#ff4a24' : k < .85 ? '#ffb340' : '#fff0c4') : k < .45 ? '#d8f0a8' : k < .8 ? '#fff0c4' : '#ffc860') : ['#6e6e62', '#67685d', '#74705f'][k * 3 | 0]
      rect(g, f, x, y, ww, hh); const L = t.split(' '); L.forEach((z, l) => text(g, s === 2 ? '#38342a' : '#1b1712', z, x + ww / 2, y + hh * (l + .53) / L.length, hh * (L.length > 1 ? .4 : .5), ww * .9))
    }
  },
  // Beschriftungsleiste unter Tastenreihen
  leiste(g, w, h, { n = 0, c = 8, s = 0 }) { const r = random(500 + n), a = w / c; for (let i = 0; i < c; i++) { const q = r(); if (s === 2 && q < .35) continue; rect(g, s === 2 ? '#a89f86' : '#e2dfcd', i * a + a * .12, h * .1, a * .76, h * .8); text(g, '#2a2a28', LAMPS[r() * LAMPS.length | 0].split(' ')[0], (i + .5) * a, h * .54, h * .6, a * .68) } },
  // Fließbild der Turbinenseite oder des Eigenbedarfs
  mimik(g, w, h, { k = 'dampf', s = 0 }) {
    const f = c => s === 2 ? { '#c03a28': '#7b4438', '#2f6fa8': '#4f6270', '#3a8a56': '#58695a', '#d9a032': '#8a7747' }[c] : c, R = '#c03a28', B = '#2f6fa8', G = '#3a8a56', Y = '#d9a032', L = (c, ...p) => line(g, f(c), h * .02, ...p.map((v, i) => v * (i % 2 ? h : w)))
    rect(g, s === 2 ? '#9a927b' : '#d3d5c5', 0, 0, w, h); g.lineJoin = 'round'
    const ink = '#2b2e2c', valve = (x, y, c, d) => { x *= w; y *= h; const a = h * .025; g.fillStyle = f(c); g.beginPath(); if (d) { g.moveTo(x - a, y - a); g.lineTo(x + a, y - a); g.lineTo(x - a, y + a); g.lineTo(x + a, y + a) } else { g.moveTo(x - a, y - a); g.lineTo(x - a, y + a); g.lineTo(x + a, y - a); g.lineTo(x + a, y + a) } g.fill(); g.strokeStyle = ink; g.lineWidth = 1; g.stroke() }
    const pump = (x, y, t) => { disc(g, ink, x * w, y * h, h * .04); disc(g, s === 2 ? '#a39b84' : '#ecebdd', x * w, y * h, h * .032); text(g, ink, t, x * w, y * h, h * .03) }
    const tank = (x, y, a, b, t, c) => { rect(g, ink, x * w - 2, y * h - 2, a * w + 4, b * h + 4); rect(g, s === 2 ? '#a39b84' : '#ecebdd', x * w, y * h, a * w, b * h); rect(g, f(c), x * w, (y + b * .55) * h, a * w, b * h * .45); text(g, ink, t, (x + a / 2) * w, (y + b * .3) * h, h * .045, a * w * .9) }
    if (k === 'dampf') {
      L(R, .12, .2, .12, .1, .9, .1); L(R, .3, .1, .3, .3); L(R, .7, .1, .7, .3); L(R, .5, .1, .5, .24); L(B, .3, .52, .3, .74, .16, .74, .16, .34); L(B, .7, .52, .7, .74, .84, .74, .84, .34); L(B, .3, .86, .7, .86); L(B, .5, .74, .5, .94); L(G, .08, .62, .24, .62); L(G, .76, .62, .92, .62); L(Y, .38, .38, .44, .38); L(Y, .56, .38, .62, .38)
      for (const [x, t] of [[.3, 'ТГ-7'], [.7, 'ТГ-8']]) { g.fillStyle = s === 2 ? '#a39b84' : '#ecebdd'; g.beginPath(); g.moveTo((x - .07) * w, h * .34); g.lineTo((x + .07) * w, h * .28); g.lineTo((x + .07) * w, h * .5); g.lineTo((x - .07) * w, h * .44); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); text(g, ink, t, x * w, h * .39, h * .06); valve(x, .2, R, 1); valve(x, .66, B, 1) }
      tank(.09, .2, .09, .14, 'БС-1', B); tank(.82, .2, .09, .14, 'БС-2', B); tank(.44, .24, .12, .2, 'Д-7', B); for (const [x, y, t] of [[.16, .55, '1'], [.84, .55, '2'], [.42, .86, '3'], [.58, .86, '4'], [.5, .66, 'К'], [.24, .74, '5'], [.76, .74, '6']]) pump(x, y, t); for (const x of [.2, .4, .6, .8]) valve(x, .1, R); valve(.36, .86, B); valve(.64, .86, B)
    } else {
      L(R, .06, .16, .94, .16); L(Y, .06, .52, .46, .52); L(Y, .54, .52, .94, .52); L(G, .06, .82, .94, .82)
      for (let i = 0; i < 6; i++) { const x = .11 + i * .156; L(i % 3 ? Y : R, x, .16, x, .52); L(G, x, .52, x, .82); for (const y of [.24, .44, .6, .75]) { rect(g, ink, x * w - h * .024, y * h - h * .024, h * .048, h * .048); rect(g, f(i % 2 ? G : R), x * w - h * .016, y * h - h * .016, h * .032, h * .032) } for (const d of [-.022, .022]) { g.strokeStyle = ink; g.lineWidth = h * .01; g.beginPath(); g.arc(x * w, (.34 + d) * h, h * .032, 0, T); g.stroke() } text(g, ink, (i + 1) + 'Т', x * w + h * .075, h * .34, h * .035) }
      text(g, ink, '330 кВ', w * .5, h * .09, h * .05); text(g, ink, '6 кВ', w * .5, h * .47, h * .045); text(g, ink, '0,4 кВ', w * .5, h * .89, h * .045)
    }
    if (s === 2) dirt(g, w, h, random(5), 12)
  },
  uhr(g, w, h, { a = 16, m = 20 }) { const c = w / 2; disc(g, '#e9e7da', c, c, c); for (let i = 0; i < 60; i++) { const t = i / 60 * T, k = i % 5 ? .93 : .84; line(g, '#1d1e1e', w * (i % 5 ? .006 : .02), c + Math.cos(t) * c * .97, c + Math.sin(t) * c * .97, c + Math.cos(t) * c * k, c + Math.sin(t) * c * k) } for (let i = 1; i < 13; i++) { const t = i / 12 * T - 1.571; text(g, '#1d1e1e', String(i), c + Math.cos(t) * c * .7, c + Math.sin(t) * c * .7, w * .11) } for (const [t, l, d] of [[(a % 12 + m / 60) / 12, .5, .035], [m / 60, .78, .024]]) { const q = t * T - 1.571; line(g, '#1d1e1e', w * d, c - Math.cos(q) * c * .1, c - Math.sin(q) * c * .1, c + Math.cos(q) * c * l, c + Math.sin(q) * c * l) } disc(g, '#1d1e1e', c, c, w * .03) },
  // Papier: 0 Tabelle, 1 Schreibmaschine, 2 Schreiberstreifen, 3 Heft offen
  blatt(g, w, h, { n = 0, s = 0 }) {
    const r = random(800 + n), bg = s === 2 ? '#a99a74' : '#dedbc8', ink = 'rgba(40,46,70,.75)'; rect(g, bg, 0, 0, w, h)
    if (n === 2) { for (let i = 0; i < 40; i++) rect(g, 'rgba(60,120,90,.3)', 0, h * i / 40, w, 1); for (const c of ['#b3261a', '#23508a']) { let v = .3 + r() * .4; g.strokeStyle = c; g.lineWidth = Math.max(1, w * .02); g.beginPath(); for (let i = 0; i < 90; i++) { v += (r() - .5) * .1; v = Math.min(.95, Math.max(.05, v)); g.lineTo(v * w, h * i / 90) } g.stroke() } }
    else if (n === 3) { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(.4, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(60,45,20,.5)'); q.addColorStop(.6, 'rgba(0,0,0,0)'); rect(g, q, 0, 0, w, h); for (const o of [.05, .55]) { rect(g, '#b85a4a', w * (o + .07), 0, 1, h); for (let j = 0; j < 17; j++) { const y = h * (.1 + j * .05); rect(g, 'rgba(70,100,140,.35)', w * o, y, w * .4, 1); if (j < (o < .5 ? 16 : 9)) { if (j % 3 === 0) { rect(g, ink, w * o, y - h * .022, w * .05, h * .014) } let x = o + .09; while (x < o + .3 + r() * .08) { const l = .015 + r() * .035; g.strokeStyle = ink; g.lineWidth = Math.max(1, h * .006); g.beginPath(); for (let t = 0; t < 6; t++) g.lineTo((x + l * t / 5) * w, y - h * (.008 + (t % 2) * .014 * r())); g.stroke(); x += l + .008 } } } } text(g, '#2a3048', '25.04.86', w * .16, h * .05, h * .045) }
    else { text(g, '#2a2a30', n ? 'ПРОГРАММА' : 'ОПЕРАТИВНЫЕ ДАННЫЕ', w / 2, h * .08, h * .045, w * .8); for (let j = 0; j < 24; j++) { const y = h * (.15 + j * .033); if (n) rect(g, ink, w * .1, y, w * (.5 + r() * .3), h * .008); else for (let i = 0; i < 6; i++) if (r() < .85) rect(g, ink, w * (.08 + i * .145), y, w * (.05 + r() * .05), h * .01) } if (!n) for (let i = 0; i < 7; i++) rect(g, ink, w * (.065 + i * .145), h * .13, 1, h * .82) }
    if (s) dirt(g, w, h, r, 6)
  },
  wahl(g, w, h) { const m = w / 2; disc(g, '#c8c4b2', m, m, m); for (let i = 0; i < 10; i++) { const a = i * .52 - .3; disc(g, '#191a1a', m + Math.cos(a) * m * .7, m + Math.sin(a) * m * .7, m * .15) } disc(g, '#e6e2d0', m, m, m * .4) },
  // Leere Öffnung im Blech, innen Kabelreste
  loch(g, w, h, { n = 0, o = 0 }) {
    const r = random(900 + n), p = Math.min(w, h) * .06
    if (o) { disc(g, '#8b8168', w / 2, h / 2, w / 2); disc(g, '#0e0d0b', w / 2, h / 2, w * .42); g.beginPath(); g.arc(w / 2, h / 2, w * .42, 0, T); g.clip(); disc(g, '#2a261d', w / 2, h * .62, w * .36); disc(g, '#0e0d0b', w / 2, h * .5, w * .36) }
    else { rect(g, '#a0967b', 0, 0, w, h); rect(g, '#0d0c0a', p, p, w - p * 2, h - p * 2); rect(g, '#322d23', p, h - p * 2.6, w - p * 2, p * 1.6); rect(g, '#1c1914', p, p, p * 1.2, h - p * 2) }
    for (let i = 0; i < 4 + r() * 5; i++) { g.strokeStyle = ['#6b2a20', '#2c4a63', '#8b8468', '#3a3a34', '#6e5a24'][r() * 5 | 0]; g.lineWidth = Math.max(1, p * .5); g.beginPath(); const x = w * (.2 + r() * .6); g.moveTo(x, h * .1); g.bezierCurveTo(x + w * (r() - .5) * .5, h * .4, x + w * (r() - .5) * .6, h * .6, w * (.2 + r() * .6), h * (.5 + r() * .42)); g.stroke() }
  },
  // Alterungsauflagen: 0 Rostläufer, 1 abgeplatzte Farbe, 2 Schmutzrand, 3 Folienrest
  spur(g, w, h, { n = 0, k = 0 }) {
    const r = random(1000 + n * 7 + k)
    if (k === 0) for (let i = 0; i < 16; i++) { const x = w * (.05 + r() * .9), l = h * (.2 + r() * .75), q = g.createLinearGradient(0, 0, 0, l), a = .2 + r() * .45; q.addColorStop(0, `rgba(96,52,24,${a})`); q.addColorStop(1, 'rgba(96,60,30,0)'); rect(g, q, x, 0, w * (.006 + r() * .035), l) }
    if (k === 1) for (let i = 0; i < 26; i++) { const x = w * (.12 + r() * .76), y = h * (.12 + r() * .76), s = w * (.015 + r() * r() * .13), P = o => { g.beginPath(); const q = random(i * 31 + n); for (let t = 0; t < 11; t++) { const a = t / 11 * T, d = s * (.55 + q() * .6); g.lineTo(x + Math.cos(a) * d + o, y + Math.sin(a) * d * 1.3 + o) } g.closePath(); g.fill() }; g.fillStyle = 'rgba(205,196,172,.55)'; P(-w * .004); g.fillStyle = 'rgba(30,24,16,.45)'; P(w * .003); g.fillStyle = r() < .35 ? '#574636' : r() < .6 ? '#7c7462' : '#8a8371'; P(0) }
    if (k === 2) { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(48,38,24,.75)'); q.addColorStop(.5, 'rgba(58,46,30,.25)'); q.addColorStop(1, 'rgba(58,46,30,0)'); rect(g, q, 0, 0, w, h) }
    if (k === 3) { // Reste der Dekontaminationsfolie: weiche Lappen mit hellem Rand und Falten
      const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6, P = f => { g.beginPath(); for (let t = 0; t <= 120; t++) { const a = t / 120 * T, d = (.33 + .07 * Math.sin(a * 3 + p1) + .045 * Math.sin(a * 5 + p2) + .02 * Math.sin(a * 11 + p3) + .008 * Math.sin(a * 29)) * f; g.lineTo(w * (.5 + Math.cos(a) * d), h * (.5 + Math.sin(a) * d * .8)) } g.closePath() }
      g.fillStyle = 'rgba(30,22,16,.4)'; P(1.02); g.fill(); g.fillStyle = 'rgba(168,136,118,.93)'; P(1); g.fill(); g.strokeStyle = 'rgba(190,160,140,.55)'; g.lineWidth = w * .003; g.stroke(); g.clip()
      for (let i = 0; i < 26; i++) { const x = w * r(), y = h * r(), a = r() * 6, l = w * (.1 + r() * .3), u = Math.cos(a) * l, v = Math.sin(a) * l; for (const [o, c] of [[0, 'rgba(84,60,48,.35)'], [w * .007, 'rgba(222,196,176,.4)']]) { g.strokeStyle = c; g.lineWidth = w * .006; g.beginPath(); g.moveTo(x + o, y + o); g.quadraticCurveTo(x + u * .5 + v * .25, y + v * .5 - u * .25, x + u + o, y + v + o); g.stroke() } } dirt(g, w, h, r, 9)
    }
    if (k === 4) { for (let i = 0; i < 90; i++) disc(g, `rgba(${r() < .5 ? '40,34,26' : '120,108,86'},${.2 + r() * .5})`, w * (.5 + (r() - .5) * r()), h * (.5 + (r() - .5) * r()), w * (.002 + r() * .012)) }
    if (k === 5) { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(18,16,14,.62)'); q.addColorStop(.6, 'rgba(18,16,14,.35)'); q.addColorStop(1, 'rgba(18,16,14,0)'); rect(g, q, 0, 0, w, h) }
  },
  // Steckschrank mit Einschüben
  schrank(g, w, h, { n = 0, s = 0 }) {
    const r = random(1200 + n); rect(g, s === 2 ? '#857d68' : '#8d9690', 0, 0, w, h)
    for (let j = 0; j < 9; j++) { const y = h * (.03 + j * .106), b = h * .096, t = r(), miss = s === 2 && r() < .45; rect(g, miss ? '#100f0d' : s === 2 ? '#766f5c' : '#59625e', w * .06, y, w * .88, b); if (miss) continue
      if (t < .3) for (let i = 0; i < 9; i++) rect(g, '#22282a', w * (.1 + i * .09), y + b * .2, w * .06, b * .6); else if (t < .6) for (let i = 0; i < 24; i++) { const on = r() < .3 && s < 2; disc(g, on ? (r() < .3 ? '#ff7a3c' : '#9df08c') : '#30362f', w * (.12 + (i % 12) * .068), y + b * (.32 + (i / 12 | 0) * .36), w * .013) } else { rect(g, '#e2dfcd', w * .12, y + b * .2, w * .22, b * .6); rect(g, '#b3261a', w * .22, y + b * .2, w * .012, b * .6); for (let i = 0; i < 5; i++) disc(g, '#1d1f1f', w * (.44 + i * .1), y + b * .5, w * .03) }
      rect(g, 'rgba(255,255,255,.2)', w * .06, y, w * .88, 1.5) }
  },
  plan(g, w, h, { s = 0 }) { rect(g, s === 2 ? '#a99a74' : '#e0ddca', 0, 0, w, h); text(g, '#9c2a1c', 'ПЛАН ЭВАКУАЦИИ', w / 2, h * .1, h * .08); g.strokeStyle = '#30343a'; g.lineWidth = w * .008; g.beginPath(); g.arc(w * .5, h * .62, w * .28, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.strokeRect(w * .14, h * .22, w * .72, h * .64); for (const a of [-1, 0, 1]) { g.beginPath(); g.arc(w * .5, h * .62, w * .17, -1.57 + a * .9 - .36, -1.57 + a * .9 + .36); g.stroke() } line(g, '#2f7a4a', w * .012, w * .5, h * .7, w * .66, h * .7, w * .66, h * .84); if (s === 2) dirt(g, w, h, random(3), 8) },
  // Furnier: dichte, sich nicht kreuzende Fasern mit gemeinsamer Krümmung
  maser(g, w, h, { n = 0, s = 0 }) {
    const r = random(1300 + n), c = .3 + r() * .4, p = r() * 6, B = (x, y) => { const d = (x - c) / .16; return x + .05 * Math.exp(-d * d) * d * Math.cos((y - .4) * 4) + .008 * Math.sin(y * 7 + x * 5 + p) }
    for (let i = 0; i < 150; i++) { const x = r(), t = r(); g.strokeStyle = t < .65 ? `rgba(44,22,8,${.05 + r() * .13})` : `rgba(226,176,116,${(.04 + r() * .08) * (s ? .3 : 1)})`; g.lineWidth = Math.max(.7, w * (.001 + r() ** 3 * .022)); g.beginPath(); for (let y = 0; y <= 14; y++) g.lineTo(B(x, y / 14) * w, h * y / 14); g.stroke() }
    if (s) dirt(g, w, h, r, 8, '40,34,24')
  }
}
