import { createRenderer, TIERS } from './gl/renderer.js'
import { guess, Governor } from './quality.js'
import { Player } from './player.js'
import { input } from './input.js'
import { audio } from './audio.js'
import { places, traces, total } from './story.js'
import { textured } from './materials.js'
import { ERAS } from './world/eras.js'
import { clamp, hypot, viewDir, smooth } from './math.js'

const $ = s => document.querySelector(s), V = window.V || '', base = new URL('./', location.href).href
const q = new URLSearchParams(location.search), test = q.has('test')
const canvas = $('canvas'), R = createRenderer(canvas)
const store = (() => { const k = 'block4', d = { found: [], sound: true, tier: 'auto' }; let v; try { v = { ...d, ...JSON.parse(localStorage[k] || '{}') } } catch { v = d } return { v, save() { if (!test) try { localStorage[k] = JSON.stringify(v) } catch {} } } })()
const mark = n => performance.mark(n)
if (!R) { $('#veil p').textContent = 'Dieser Browser unterstützt kein WebGL 2.'; document.body.classList.add('fail'); throw Error('WebGL2') }

// --- Ortswahl: Adresse vor Spielstand. Alte Verweise führen zum passenden Ort. ---
const alias = { leitwarte: 'warte', block: 'kraftwerk', gelaende: 'kraftwerk', schutzhuelle: 'kraftwerk-2019', unfallnacht: 'kraftwerk-nacht', riesenrad: 'prypjat', zentrum: 'prypjat', stadtplan: 'prypjat', hotel: 'prypjat', evakuierung: 'prypjat-nacht' }
function parse(h) {
  try { h = decodeURIComponent(h || '').replace(/^#/, '') } catch { return null } if (!h) return null
  let [z, e] = [h.split('-')[0], h.split('-').pop()]; const old = !places[z]
  if (old) { if (!/^[\w=.,-]+$/.test(h)) return null; const a = alias[z] || 'prypjat';[z, e] = [a.split('-')[0], a.split('-')[1] || e] }
  const era = Math.max(0, ERAS.findIndex(x => x.key === e)); return { zone: z, era }
}
const from = parse(location.hash), at = store.v.at, saved = at && places[at.zone] && ERAS[at.era] && [at.x, at.y, at.z].every(Number.isFinite) ? at : null
const first = from || saved || { zone: 'halle', era: 0 }

// --- Worker und Vorräte ---
const jobs = new Map(); let jid = 0, loadedTex = 0, loadedRelief = 0, texBusy = null
const early = window.L || {}, take = k => { const p = early[k]; delete early[k]; return p } // schon im Kopf der Seite angestoßen
const worker = window.W && !window.WE ? window.W : new Worker(base + 'worker.js?' + V, { name: V })
worker.onmessage = ({ data: d }) => { const j = jobs.get(d.id); jobs.delete(d.id); d.error ? j[1](Error(d.error)) : j[0](d.data) }
worker.onerror = e => { for (const j of jobs.values()) j[1](Error(e.message || 'Worker')); jobs.clear() }
const ask = (zone, era) => new Promise((a, b) => { jobs.set(++jid, [a, b]); const id = jid; worker.postMessage({ id, zone, era })
  if (zone !== 'flora') (async () => { const r = await (take(zone + era) || get(`light/${zone}-${era}.bin`)); return r.ok ? r.arrayBuffer() : null })().catch(() => null).then(light => worker.postMessage({ id, light }, light ? [light] : [])) })
const cache = new Map(), floraAsked = [null, null]
const needFlora = era => { const i = era === 2 ? 1 : 0, leaf = leafStart().catch(() => {}); return floraAsked[i] ||= Promise.all([ask('flora', era).then(l => R.setFloraMeshes(era === 2, l)), leaf]).catch(e => { floraAsked[i] = null; throw e }) }
const need = (zone, era) => { const k = zone + era; let p = cache.get(k); if (!p) { cache.set(k, p = Promise.all([ask(zone, era), places[zone].out && needFlora(era)]).then(([w]) => { const h = R.upload(w); p.h = h; return h })); p.catch(() => cache.delete(k)) } return p }
const tidy = zone => { for (const [k, p] of cache) if (!k.startsWith(zone)) { cache.delete(k); p.then(h => R.free(h), () => {}) } }
let leaves; const leafStart = () => leaves ||= (take('f') || get('tex/flora.webp')).then(r => r.ok ? r.blob() : Promise.reject(Error('flora'))).then(b => bitmap(b)).then(i => loadedTex || R.setFlora(i)).catch(e => { leaves = null; throw e })
const get = u => fetch(base + u + '?' + V).then(r => { if (!r.ok) throw Error(u); return r })
const bitmap = (b, o) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o })
const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 120 }) : setTimeout(r, 24))

async function startTextures() {
  const b = await bitmap(await (await get('tex/start.webp')).blob()), S = b.width
  await R.setLayers('color', S, (async function* () { for (const [i, n] of textured.entries()) yield [n, await createImageBitmap(b, 0, (i + 1) * S, S, S, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })] })())
}
const startSky = async () => R.setSky(await bitmap(await (await get('tex/sky1.webp')).blob()))
async function* unpack(file, flora) {
  const b = await (await get(file)).blob(), n = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), dir = JSON.parse(await b.slice(4, 4 + n).text()), keys = Object.keys(dir)
  if (flora && dir.flora) flora(await bitmap(new Blob([b.slice(4 + n + dir.flora[0], 4 + n + dir.flora[0] + dir.flora[1])], { type: 'image/webp' })))
  for (const k of keys) if (k !== 'flora') yield [k, await bitmap(new Blob([b.slice(4 + n + dir[k][0], 4 + n + dir[k][0] + dir[k][1])], { type: 'image/webp' }), { imageOrientation: 'flipY' })]
}
let work = 0, retry = 0
addEventListener('online', () => started && refine())
async function refine() { // Feinheiten nach dem ersten Bild, passend zur Stufe
  while (texBusy) await texBusy
  work++; texBusy = (async () => {
    const T = TIERS[R.tier], save = navigator.connection?.saveData, size = save ? 512 : T.tex
    if (loadedTex < size) { if (size === 1024 && !loadedTex) await one(512); await one(size) }
    async function one(s) { await R.setLayers('color', s, unpack(`tex/c${s}.bin`, i => R.setFlora(i)), idle); loadedTex = s; gov?.reset(20) }
    if (T.relief && loadedRelief < size) { await R.setLayers('relief', size, unpack(`tex/n${size}.bin`), idle); loadedRelief = size; gov?.reset(20) }
    if (T.q > 0 && !refine.sky) { R.setSky(await bitmap(await (await get('tex/sky2.webp')).blob())); refine.sky = true }
    mark('fein'); retry = 0
  })().catch(e => { console.warn('Texturen', e); setTimeout(refine, retry = Math.min(60000, (retry || 2500) * 2)) })
  await texBusy; texBusy = null; work--
}

// --- Zustand ---
const P = new Player(), S = audio(), found = new Set(store.v.found)
let zone = first.zone, era = first.era, hall, busy = true, shiftT = 0, keep = false, fade = 1, fadeTo = 1, focus = null, gaze = 0, shown = 0, time = 0, gov, started = false, still = 0
S.set(store.v.sound)
let auto = store.v.tier === 'auto' && !q.has('tier'), startTier = q.has('tier') ? +q.get('tier') : auto ? (store.v.auto?.at > Date.now() - 2592e5 ? store.v.auto.t : guess(R)) // gemerkte Absenkung gilt drei Tage
   : store.v.tier
R.setTier(clamp(startTier | 0, 0, 3)); if (q.has('scale')) R.setScale(+q.get('scale'))
const size = () => R.resize(innerWidth, innerHeight, devicePixelRatio || 1)
addEventListener('resize', size); size()

// --- Oberfläche ---
const ui = { eras: $('#eras'), menu: $('#menu'), cap: $('#cap'), ring: $('#ring'), go: $('#go'), stick: $('#stick') }
ui.eras.innerHTML = ERAS.map((e, i) => `<button data-e="${i}" aria-label="${e.label}">${e.short}<i></i></button>`).join('')
$('#places').innerHTML = Object.entries(places).map(([k, p]) => `<button data-z="${k}">${p.name}<i></i></button>`).join('')
$('#tiers').innerHTML = ['Auto', ...TIERS.map(t => t.name)].map((n, i) => `<button data-t="${i - 1}">${n}</button>`).join('')
const left = (z, e) => Object.entries(traces).filter(([k, t]) => t.zone === z && (e === undefined || t.era === e) && !found.has(k)).length
function paint() {
  for (const b of ui.eras.children) { const e = +b.dataset.e; b.setAttribute('aria-pressed', e === era); b.lastChild.dataset.n = left(zone, e) ? '1' : '' }
  for (const b of $('#places').children) { b.setAttribute('aria-pressed', b.dataset.z === zone); b.lastChild.textContent = left(b.dataset.z) ? '·'.repeat(left(b.dataset.z)) : '' }
  for (const b of $('#tiers').children) b.setAttribute('aria-pressed', +b.dataset.t === (auto ? -1 : R.tier))
  $('#keys').textContent = I.touch ? 'Links gehen, rechts umsehen, Tür antippen' : 'WASD gehen · Umschalt laufen · E Tür · 1 – 3 Zeit · M Menü'
  $('#sound').setAttribute('aria-pressed', S.on); $('#sound').textContent = S.on ? 'Ton an' : 'Ton aus'
  $('#count').textContent = `${Object.keys(traces).filter(k => found.has(k)).length} von ${total()} Spuren`
}
const say = (t, ms = 6500) => { ui.cap.textContent = t; ui.cap.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => ui.cap.classList.remove('on'), ms) }
const menuOpen = () => document.body.classList.contains('menu')
function menu(v = !menuOpen()) { document.body.classList.toggle('menu', v); if (!v && ui.menu.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) $('#open').focus(); ui.menu.inert = !v; $('#open').setAttribute('aria-expanded', v); if (v) { document.exitPointerLock?.(); paint() } }
$('#open').onclick = () => menu(); ui.menu.onclick = e => { if (e.target === ui.menu) menu(false) }
ui.eras.onclick = e => { const b = e.target.closest('button'); b && toEra(+b.dataset.e); if (e.detail) b?.blur() }
$('#places').onclick = e => { const b = e.target.closest('button'); if (b) { menu(false); b.dataset.z !== zone ? travel(b.dataset.z) : 0 } }
$('#tiers').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = +b.dataset.t; auto = t < 0; store.v.tier = auto ? 'auto' : t; delete store.v.auto; store.save(); gov = new Governor(R, auto, lower); R.setScale(1); setTier(auto ? guess(R) : t); paint() }
$('#sound').onclick = () => { S.set(!S.on); S.start(); store.v.sound = S.on; store.save(); paint() }
ui.go.onclick = () => use()
async function setTier(t) { R.setTier(t); await R.settled(); gov?.reset(60); refine(); warmEras() }
function lower(t) { store.v.auto = { t, at: Date.now() }; store.save(); setTier(t) }

function ambience() { const o = places[zone].out, n = era === 1; S.scene({ wind: o ? [.16, .2, .3][era] : era === 0 ? .015 : .07, hum: o ? 0 : [.11, zone === 'warte' ? .09 : .02, .0][era], fire: n && zone !== 'warte' && zone !== 'prypjat' ? .3 : 0, room: o ? .04 : zone === 'halle' ? .8 : .3 }) }
function enter(h, spawn) {
  hall = h; P.world(h.w); R.show(h); if (spawn) P.place(typeof spawn === 'object' ? spawn : h.w.spawns[spawn] || h.w.spawns.start || Object.values(h.w.spawns)[0] || { x: 0, z: 0 })
  else P.settle(h.w.spawns.start || Object.values(h.w.spawns)[0])
  focus = null; gaze = 0; gov?.reset(30); ambience(); paint(); document.title = `${places[zone].name} · Block 4`; address(); remember()
}
const address = () => history.replaceState(null, '', `${location.search}#${zone}${era ? '-' + ERAS[era].key : ''}`)
const remember = () => { store.v.at = { zone, era, x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(2), pitch: +P.pitch.toFixed(2) }; store.v.found = [...found]; store.save() }
addEventListener('pagehide', () => started && remember()); setInterval(() => started && !document.hidden && remember(), 8000)
// Während des Ladens gilt die letzte Wahl und wird danach ausgeführt.
let next = null; const free = () => { busy = false; const n = next; next = null; n?.() }
async function toEra(e) {
  if (e < 0) e = (era + 1) % 3; if (busy) { next = () => toEra(e); return } if (e === era) return
  busy = true; S.start(); const p = need(zone, e); ui.eras.children[e].classList.add('wait')
  try { const h = await p; const calm = matchMedia.calm.matches; keep = !calm; await new Promise(r => afterFrame.push(r)); era = e; shiftT = calm ? 0 : .001; S.shift(); enter(h); say(ERAS[e].label, 2200); navigator.vibrate?.(12) } catch (x) { say('Dieser Zeitstand ließ sich nicht laden.'); console.error(x) }
  ui.eras.children[e].classList.remove('wait'); free()
}
async function travel(z, spawn = 'start', e = era, chosen = true) {
  if (busy) { if (chosen) next = () => z === zone ? toEra(e) : travel(z, spawn, e); return } busy = true
  const note = setTimeout(() => say(places[z].name + ' …', 9e4), 200)
  try { const h = await need(z, e); clearTimeout(note); fadeTo = 1; await new Promise(r => setTimeout(r, 380)); ui.cap.classList.remove('on'); zone = z; era = e; enter(h, spawn); tidy(z); await new Promise(r => afterFrame.push(r)); warmEras() } catch (x) { clearTimeout(note); say('Dieser Ort ließ sich nicht laden.'); console.error(x); address() }
  fadeTo = 0; free()
}
async function warmEras() { const z = zone; work++; try { for (const e of [1, 2, 0]) if (z === zone && e !== era) { await idle(); const h = await need(z, e).catch(() => 0); if (h && z === zone && !R.isReady(h)) for (const _ of R.steps(h, time)) { await idle(); if (z !== zone) return } } } finally { work-- } }
function use() { if (menuOpen()) return; if (focus?.to) travel(focus.to, focus.spawn, era, false) }
const I = input(canvas, { use, era: toEra, menu: () => menu(), menuOpen, wake: () => S.start(), stick: a => { ui.stick.hidden = !a; if (a) { ui.stick.style.transform = `translate(${a[0]}px,${a[1]}px)`; ui.stick.firstElementChild.style.transform = `translate(${a[2] - a[0]}px,${a[3] - a[1]}px)` } } })

// --- Blickziele ---
const afterFrame = []
function look(dt) {
  const d = viewDir(P.yaw, P.pitch), ex = P.x, ey = P.y + P.eye, ez = P.z; let best = null, bs = 0, close = 99
  for (const t of hall.w.traces) { const k = zone + '.' + t.name; if (found.has(k) || !traces[k]) continue; const x = t.p[0] - ex, y = t.p[1] - ey, z = t.p[2] - ez, l = hypot(x, y, z) || 1, c = (x * d[0] + y * d[1] + z * d[2]) / l; close = Math.min(close, l / t.r); if (l < t.r && c > .93 && c > bs) { bs = c; best = { key: k, p: t.p } } }
  if (!best) for (const e of hall.w.exits) { const x = e.p[0] - ex, y = e.p[1] - ey, z = e.p[2] - ez, l = hypot(x, y, z) || 1, c = (x * d[0] + y * d[1] + z * d[2]) / l; if (l < e.r + 1.2 && c > .75 && c > bs) { bs = c; best = { to: e.to, spawn: e.spawn } } }
  if (best?.key !== focus?.key || best?.to !== focus?.to) { focus = best; gaze = 0; ui.go.hidden = !best?.to; if (best?.to) ui.go.textContent = (I.touch ? '' : 'E · ') + places[best.to].name; ui.ring.classList.toggle('on', !!best?.key) }
  if (focus?.key) { gaze += dt / .9; ui.ring.style.setProperty('--g', clamp(gaze)); if (gaze >= 1) { found.add(focus.key); say(traces[focus.key].text, 9000); S.found(); focus = null; ui.ring.classList.remove('on'); paint(); remember(); if (Object.keys(traces).every(k => found.has(k))) setTimeout(() => say('Alle Spuren gefunden. Danke fürs Hinsehen.', 9000), 9500) } }
  // Zählrohr: tickt schneller, je näher die nächste Spur ist
  const rate = (era === 1 ? 2.2 : era === 2 ? .5 : .12) + clamp(1.6 - close / 3) * 14; if (Math.random() < rate * dt) S.click()
}

let last = 0, stepAt = 0, frames = 0
function frame(now) {
  requestAnimationFrame(frame); if (R.lost() || !hall) return
  const ms = now - last; last = now; const dt = clamp(ms / 1000, .001, .05)
  if (document.hidden) return
  time += dt; const i = I.poll(dt)
  if (!menuOpen() && fadeTo < 1) { P.yaw += i.yaw; P.pitch = clamp(P.pitch + i.pitch, -1.45, 1.45); P.step(dt, i.mx, i.mz, i.run); if (P.walked - stepAt > (i.run ? 1.05 : .78)) { stepAt = P.walked; S.step(places[zone].out && P.y < .02 && era > 0, i.run) } if (started) look(dt) }
  if (P.walked > 2) store.v.seen = 1
  if (shiftT > 0) { shiftT += dt / 1.15; if (shiftT >= 1) shiftT = 0 }
  fade += clamp(fadeTo - fade, -dt * 2.6, dt * 3.2)
  const ok = R.render(P.camera(matchMedia.calm.matches), { t: shiftT, fade: smooth(fade), time, dt, keep }); keep = false
  if (ok) { frames++; while (afterFrame.length) afterFrame.shift()() }
  if (frames % 20 === 0) S.tick(time); if (gov && !busy && !shiftT && !work) gov.frame(ms); if (!store.v.hint && P.walked > 14 && !ui.cap.classList.contains('on') && !shiftT) hint()
}
matchMedia.calm = matchMedia('(prefers-reduced-motion:reduce)')
function hint() { store.v.hint = 1; if (!found.size) say('Ein oranger Punkt heißt: Hier gibt es noch etwas zu entdecken. Geh nah heran und sieh hin.', 8000) }

// --- Start ---
const bar = v => $('#veil i').style.transform = `scaleX(${v})`
;(async () => {
  let n = 0; const step = p => p.then(v => (bar(.15 + .8 * ++n / 4), v)); bar(.15)
  const [h] = await Promise.all([step(need(zone, era)), step(startTextures().catch(e => console.warn(e))), step(startSky().catch(e => console.warn(e))), step((async () => { while (!R.ready()) await new Promise(r => setTimeout(r, 12)) })())])
  enter(h, saved && saved.zone === zone && saved.era === era ? { ...saved } : 'start'); if (test) window.game = { R, P, S, hall: () => hall, toEra, travel, traces, found, refine, set: o => Object.assign(P, o), get era() { return era }, get zone() { return zone }, get gov() { return gov }, get busy() { return busy } }
  requestAnimationFrame(t => { last = t; frame(t) }); await new Promise(r => afterFrame.push(r)); mark('spielbar')
  document.body.classList.add('ready'); fadeTo = 0; busy = false; started = true
  if (!store.v.seen) setTimeout(() => say(I.touch ? 'Links gehen, rechts umsehen. Unten die Zeit wechseln.' : 'Klicken zum Umsehen, WASD zum Gehen, 1 – 3 für die Zeit.', 7000), 700)
  gov = new Governor(R, auto && !q.has('fix'), lower); if (q.has('fix')) gov.frame = () => {}
  await refine(); R.readyAll(); await warmEras(); mark('alles')
  if (!test && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js?' + V).catch(() => {})
})().catch(e => { console.error(e); $('#veil p').textContent = 'Das Spiel konnte nicht starten. Bitte neu laden.'; document.body.classList.add('fail') })
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (started) remember(); setTimeout(() => { if (!R.lost()) return; $('#veil p').textContent = 'Die Grafik wurde unterbrochen. Tippen zum Neuladen.'; document.body.classList.remove('ready'); document.body.classList.add('fail'); $('#veil').onclick = () => location.reload() }, 3000) }); canvas.addEventListener('webglcontextrestored', () => location.reload())
addEventListener('hashchange', () => { const h = parse(location.hash); if (h) h.zone !== zone ? travel(h.zone, 'start', h.era) : toEra(h.era) })
